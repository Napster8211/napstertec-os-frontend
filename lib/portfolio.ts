export type PortfolioItem = { id: string; title: string; summary: string; metric: string | null; techStack: string[]; imageUrl: string | null; liveUrl: string | null; published: boolean };
export const API = 'https://napstertec-os-backend.onrender.com/api';

export async function getPortfolio(): Promise<PortfolioItem[]> {
  try {
    const res = await fetch(`${API}/portfolio`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(8000) });
    const data = res.ok ? await res.json() : [];
    return Array.isArray(data) ? data : [];
  } catch { return []; }
}
