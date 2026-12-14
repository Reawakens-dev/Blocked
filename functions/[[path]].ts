interface PagesEnv {
  ASSETS: {
    fetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  };
}

interface PagesContext {
  request: Request;
  env: PagesEnv;
  next: () => Promise<Response>;
}

const STATIC_ASSET_PATTERN =
  /^\/assets\/|\.(?:js|css|map|png|jpe?g|gif|svg|webp|ico|woff2?|ttf|eot|txt|xml|json|webmanifest)$/i;

export async function onRequest(context: PagesContext): Promise<Response> {
  const url = new URL(context.request.url);

  // Serve bundled JS, CSS, and static assets normally so the 403 page renders properly.
  if (STATIC_ASSET_PATTERN.test(url.pathname)) {
    return context.next();
  }

  // Fetch the root HTML document from Cloudflare Pages static assets without forwarding
  // conditional headers (to avoid 304 empty bodies) or requesting /index.html (which 308-redirects).
  const assetResponse = await context.env.ASSETS.fetch(
    new Request(new URL('/', url.origin).toString(), {
      method: 'GET',
    })
  );

  const headers = new Headers(assetResponse.headers);
  headers.set('Content-Type', 'text/html; charset=utf-8');
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'no-referrer');
  headers.set('Cache-Control', 'no-store');

  return new Response(context.request.method === 'HEAD' ? null : assetResponse.body, {
    status: 403,
    statusText: 'Forbidden',
    headers,
  });
}
