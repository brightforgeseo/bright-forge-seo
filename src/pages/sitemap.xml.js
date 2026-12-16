import { escapeHtml } from '../lib/escapeHtml.ts';
import { getDirectory } from '../lib/siteDirectory.js';

const SITE = 'https://brightforge.com.ph';

function urlXml({ href, lastmod }) {
  const loc = escapeHtml(new URL(href, SITE).href);
  const modified = lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : '';
  return `  <url>\n    <loc>${loc}</loc>${modified}\n  </url>`;
}

export async function GET() {
  const pages = (await getDirectory()).flatMap(group => group.items);
  pages.sort((a, b) => a.href.localeCompare(b.href));

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>
<?xml-stylesheet type="text/css" href="/sitemap.css"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(urlXml).join('\n')}
</urlset>
`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
