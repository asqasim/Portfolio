/* /robots.txt and /sitemap.xml, built from the address the visitor used, so they are right on workers.dev and on a custom domain alike.
   (Static files cannot hold an absolute Sitemap URL without hard-coding the domain.) */
const PAGES = ['/', '/projects', '/certifications', '/about', '/ai', '/privacy'];
const xml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function handleSeo(request, env, url) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
  const headers = { 'cache-control': 'public, max-age=3600' };
  if (url.pathname === '/robots.txt') {
    return new Response(`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${url.origin}/sitemap.xml\n`, { headers: { ...headers, 'content-type': 'text/plain; charset=utf-8' } });
  }
  let ids = [];
  try {
    const r = await env.ASSETS.fetch(new Request(`${url.origin}/assets/data/projects.json`));
    if (r.ok) ids = ((await r.json()).projects || []).map(p => p && p.id).filter(id => typeof id === 'string' && /^[\w.-]+$/.test(id));
  } catch { /* a sitemap without project pages is still valid */ }
  const locs = [...PAGES, ...ids.map(id => `/project?id=${encodeURIComponent(id)}`)].map(p => `  <url><loc>${xml(url.origin + p)}</loc></url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${locs.join('\n')}\n</urlset>\n`, { headers: { ...headers, 'content-type': 'application/xml; charset=utf-8' } });
}
