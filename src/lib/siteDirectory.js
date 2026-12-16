import { authors, displayAuthorName } from './authors.js';
import { getAllBlogPosts } from './contentful.js';
import { heroArt } from './heroArt.ts';

// Label and order the static pages. The actual Astro routes determine membership.
const sections = [
  ['services', 'SEO services', [
    ['/seo-services-philippines/', 'SEO services in the Philippines', 'packages pricing costs'],
    ['/technical-seo-services-philippines/', 'Technical SEO', 'crawling indexing speed'],
    ['/seo-audit-services/', 'SEO audits and consultancy'],
    ['/keyword-research-services/', 'Keyword research'],
    ['/on-page-seo-services-philippines/', 'On-page SEO'],
    ['/content-seo-services-philippines/', 'Content SEO'],
    ['/local-seo-for-google-maps-and-gbp/', 'Local SEO and Google Maps', 'GBP Google Business Profile'],
    ['/backlink-seo-services-philippines/', 'Link building', 'backlinks'],
    ['/ai-search-optimization-services-philippines/', 'AI search optimization', 'AEO GEO ChatGPT'],
    ['/international-seo-services/', 'International SEO', 'global markets'],
    ['/b2b-seo-services/', 'B2B SEO'],
    ['/website-migration-services/', 'Website migration'],
    ['/white-label-seo-services-philippines/', 'White label SEO', 'agency outsourcing'],
    ['/seo-command-centre/', 'SEO Command Centre', 'monitoring reporting automation'],
  ]],
  ['industries', 'Industries', [
    ['/construction-seo-services/', 'Construction SEO'],
    ['/ecommerce-seo-services/', 'Ecommerce SEO', 'online stores'],
    ['/finance-crypto-seo-services/', 'Finance and crypto SEO'],
    ['/football-soccer-seo-services/', 'Football and soccer SEO'],
    ['/gaming-seo-services/', 'Gaming SEO'],
    ['/home-services-seo/', 'Home services SEO'],
    ['/legal-seo-services/', 'Legal SEO', 'law firms lawyers'],
    ['/pet-seo-services/', 'Pet services SEO', 'veterinary'],
    ['/real-estate-seo-services/', 'Real estate SEO'],
    ['/saas-seo-services/', 'SaaS SEO', 'software'],
  ]],
  ['development', 'Web development', [
    ['/development/', 'Web design and development'],
    ['/development/astro/', 'Astro development'],
    ['/development/nextjs/', 'Next.js development'],
    ['/development/react/', 'React development'],
    ['/development/sveltekit/', 'SvelteKit development'],
    ['/development/wordpress/', 'WordPress development'],
  ]],
  ['cases', 'Case studies', [
    ['/case-studies/', 'All case studies'],
  ]],
  ['articles', 'Articles', [
    ['/blog/', 'Bright Forge blog'],
    ['/blog/topics/', 'Blog topics'],
  ]],
  ['company', 'Company', [
    ['/', 'Home'],
    ['/about-us/', 'About Bright Forge', 'team agency'],
    ['/contact/', 'Contact us', 'email phone office address'],
    ['/editorial-standards/', 'Editorial standards'],
    ['/privacy-policy/', 'Privacy policy'],
  ]],
];

const aiReviews = {
  '/case-studies/ai-bridal-ecommerce-geo/': 'Emily Bridalwear',
  '/case-studies/ai-fintech-saas-geo/': 'FinTech SaaS',
  '/case-studies/ai-leather-goods-ecommerce-geo/': 'Lost Dutchman Leather',
  '/case-studies/ai-self-storage-geo/': 'Newbury Self Store',
  '/case-studies/ai-sports-saas-geo/': 'TeamStats',
};

const excluded = new Set(['/404/', '/thanks/', '/terms-of-service/', '/site-index/']);
const routes = Object.keys(import.meta.glob('../pages/**/*.astro'))
  .filter(file => !file.includes('[') && !file.includes('/_'))
  .map(file => file.slice('../pages'.length).replace(/(?:\/index)?\.astro$/, '/'))
  .filter(href => !excluded.has(href));

// The article template also applies editorial changes stored outside the CMS.
const additions = import.meta.glob('../data/cms-additions/*.json', { eager: true, import: 'default' });
function lastModified(post) {
  const edit = !post.local && additions[`../data/cms-additions/${post.slug}.json`]?.updated;
  // Prefer the article's own editorial date over an incidental CMS metadata change.
  const dates = [post.publishDate, edit || post.updatedDate].filter(Boolean)
    .map(value => new Date(value).getTime()).filter(time => time <= Date.now());
  return dates.length ? new Date(Math.max(...dates)).toISOString().slice(0, 10) : undefined;
}

function fallbackLabel(href) {
  const name = href.split('/').at(-2).replaceAll('-', ' ').replace(/\bseo\b/g, 'SEO');
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export async function getDirectory() {
  const remaining = new Set(routes);
  const groups = sections.map(([id, title, links]) => ({
    id, title,
    items: links.filter(([href]) => remaining.delete(href))
      .map(([href, label, keywords]) => ({ href, label, keywords })),
  }));
  const lists = Object.fromEntries(groups.map(group => [group.id, group.items]));

  for (const href of remaining) {
    if (href.startsWith('/case-studies/')) {
      const art = heroArt(href)?.art;
      const label = aiReviews[href] ? `${aiReviews[href]} AI referral review` : art?.name;
      lists.cases.push({ href, label: label || fallbackLabel(href), keywords: art?.sector });
    } else {
      const group = href.startsWith('/development/') ? 'development' :
        href.startsWith('/blog/') ? 'articles' : href.includes('-seo') ? 'services' : 'company';
      lists[group].push({ href, label: fallbackLabel(href) });
    }
  }
  for (const { slug, name, role } of Object.values(authors)) {
    lists.company.push({ href: `/authors/${slug}/`, label: name, keywords: `team author ${role}` });
  }
  for (const post of await getAllBlogPosts()) {
    if (!post.slug) continue;
    lists.articles.push({
      href: `/blog/${post.slug}/`, label: post.title, lastmod: lastModified(post),
      keywords: [displayAuthorName(post.author), ...(post.tags || [])].join(' '),
    });
  }
  const seen = new Set();
  for (const group of groups) {
    group.items = group.items.filter(({ href }) => !seen.has(href) && seen.add(href));
  }
  return groups;
}
