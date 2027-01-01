import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const BACKEND = 'https://napstertec-os-backend.onrender.com';

// The /api/* path is served by the external backend. next.config headers() and the
// rewrite do not add response headers to a streamed external rewrite, so this proxy
// forwards /api/* to the backend and adds X-Robots-Tag: noindex to every response.
// The endpoint URL and data stay the same for the site and its API clients.
export async function proxy(request: NextRequest) {
  const url = new URL(request.url);
  const target = `${BACKEND}${url.pathname}${url.search}`;
  const headers = new Headers(request.headers);
  headers.delete('host');
  headers.delete('connection');

  try {
    const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
    const upstream = await fetch(target, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      redirect: 'manual',
    });
    const responseHeaders = new Headers(upstream.headers);
    responseHeaders.set('X-Robots-Tag', 'noindex');
    return new NextResponse(upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch {
    const response = NextResponse.json(
      { success: false, error: 'Backend service unavailable' },
      { status: 502 }
    );
    response.headers.set('X-Robots-Tag', 'noindex');
    return response;
  }
}

export const config = {
  matcher: '/api/:path*',
};
