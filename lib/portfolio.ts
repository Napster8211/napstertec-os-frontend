import { API_BASE_URL } from '@/services/apiClient';

export type PortfolioItem = {
  id: string;
  title: string;
  summary: string;
  metric: string | null;
  techStack: string[];
  imageUrl: string | null;
  liveUrl: string | null;
  published: boolean;
};

const str = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : null);

export async function getPortfolio(): Promise<PortfolioItem[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/portfolio`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const data: unknown = await res.json();
    const raw: unknown[] = Array.isArray(data)
      ? data
      : data && typeof data === 'object'
        ? ((data as Record<string, unknown>).items ?? (data as Record<string, unknown>).portfolio ?? (data as Record<string, unknown>).data) as unknown[] ?? []
        : [];
    if (!Array.isArray(raw)) return [];
    return raw.flatMap((entry): PortfolioItem[] => {
      if (!entry || typeof entry !== 'object') return [];
      const p = entry as Record<string, unknown>;
      if (p.published === false) return [];
      const title = str(p.title);
      if (!title) return [];
      return [{
        id: String(p.id ?? title),
        title,
        summary: str(p.summary) ?? '',
        metric: str(p.metric),
        techStack: Array.isArray(p.techStack) ? p.techStack.filter((t): t is string => typeof t === 'string' && t.trim() !== '') : [],
        imageUrl: str(p.imageUrl),
        liveUrl: str(p.liveUrl),
        published: true,
      }];
    });
  } catch {
    return [];
  }
}
