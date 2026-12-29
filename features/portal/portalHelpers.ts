const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://napstertec-os-backend.onrender.com/api';
const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export function formatPortalDateTime(value?: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatPortalDate(value?: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString([], { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatPortalTime(value?: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatInvoiceAmount(amount: string | number): string {
  if (typeof amount === 'number') return `GHS ${amount.toLocaleString()}`;
  return amount;
}

// Turns missing-route (404) and server (5xx) errors into a friendly message.
export function getPortalErrorMessage(error: unknown, fallback: string): string {
  const message = error instanceof Error ? error.message : '';
  if (!message) return fallback;
  if (/HTTP Error: (404|500|502|503|504)\b/i.test(message) || /Failed to fetch|NetworkError|Load failed/i.test(message)) {
    return 'This service is not available right now. Please try again later or contact your account manager.';
  }
  return message;
}

function resolveDownloadUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith('/api/')) return `${API_ORIGIN}${url}`;
  return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

export async function downloadWithAuth(url: string, fileName?: string): Promise<void> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('os_token') : null;
  const response = await fetch(resolveDownloadUrl(url), {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (response.status === 401 && typeof window !== 'undefined') {
    localStorage.removeItem('os_token');
    window.location.href = '/admin';
    throw new Error('Your session has expired. Please log in again.');
  }

  if (!response.ok) {
    let serverMessage = '';
    try {
      const data: { error?: string; message?: string } = await response.json();
      serverMessage = data?.error || data?.message || '';
    } catch {
      serverMessage = '';
    }
    if (response.status === 404 || response.status >= 500) {
      throw new Error('This service is not available right now. Please try again later or contact your account manager.');
    }
    throw new Error(serverMessage || `Download failed (${response.status}).`);
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = fileName || 'download';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Could not read the file.'));
    };
    reader.onerror = () => reject(new Error('Could not read the file.'));
    reader.readAsDataURL(file);
  });
}
