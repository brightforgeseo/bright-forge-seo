// Only the selected four stops are rendered into the HTML. The full catalog stays at build time.
import routes from './routes.json';
import catalog from './tours.json';

export interface Stop {label: string; title: string; body: string; href?: string; cta?: string}
interface Chapter {id: string; title: string; level: number}
const tours: Record<string, {mountain: string; stops: Stop[]}> = catalog;
const models: Record<string, {path:string;points:number[][]}> = routes;
const home = {
  path: 'M255 1000C290 865 500 861 473 785S404 739 502 672C569 626 661 653 693 568S638 528 745 448C800 407 897 406 895 330S850 317 937 242Q995 192 1006 133',
  points: [[502,672],[693,568],[895,330],[1006,133]]
};
const homepage: Stop[] = [
  {label:'Technical foundations',title:'Fix the foundations',body:'We check which pages search engines can reach and where visitors get stuck. Then we fix broken links, indexing problems and slow templates.'},
  {label:'Search intent',title:'Find the right searches',body:'We look at the words your customers use, from their first question to a request for a quote. We match each search to the page that can best answer it.'},
  {label:'Page improvements',title:'Build better pages',body:'Our writers and developers improve the same pages together. We make the answers clearer, add evidence and simplify the path to an inquiry or sale.'},
  {label:'Measure results',title:'Measure what matters',body:'We connect search data to calls, inquiries and sales. We use what happens after the click to decide which pages to improve next.'}
];
function articleTour(chapters: Chapter[]): Stop[] {
  const headings = chapters.filter(chapter => chapter.id && chapter.title);
  const sections = headings.filter(c=>c.level===2);
  const list = sections.length >= 4 ? sections : headings;
  const fallback = [
    {label:'Opening', title:'Start with the article',body:'Read the opening section to see which question the article tackles and how it applies to your website.',href:'#article-reading',cta:'Start reading'},
    {label:'Context',title:'Check the context',body:'Compare the examples with your own site, audience and search data. Look for differences that could change the next step.',href:'#article-reading',cta:'Read the article'},
    {label:'Takeaways',title:'Choose a next step',body:'Identify one change worth testing and the measure you would check before and after it goes live.',href:'#article-reading',cta:'Return to the article'},
    {label:'Further reading',title:'Continue reading',body:'Browse the full archive for related articles, practical examples and advice for your team.',href:'/blog/',cta:'Explore the blog'}
  ];
  const total = Math.min(4, list.length);
  return fallback.map((step,i) => {
    if (i >= total) return step;
    const h = list[Math.round(i * (list.length-1) / Math.max(1, total-1))];
    const label = ['Starting point', 'Key details', 'Closer look', 'Final section'][i];
    return {label,title:label,body:h.title.replace(/<[^>]+>/g,''),href:'#'+h.id,cta:'Read this section'};
  });
}
export function getClimb(pathname: string, chapters?: Chapter[]) {
  const path = pathname === '/' ? '/' : pathname.replace(/\/$/, '').replace(/\.html$/,'')+'/';
  const isHome = path === '/';
  const article = chapters !== undefined;
  const key = path.startsWith('/authors/') ? '/authors/' : article ? '/blog/' : path;
  const entry = tours[key] ?? tours['/site-index/'];
  const seed = Array.from(path).reduce((hash,ch)=>(hash*31+ch.charCodeAt(0))>>>0,7);
  const author = ['ben-lowe','sassin-lowe','jani-a-canonero','jewe-o-manalo'].indexOf(path.split('/')[2]);
  const id = article ? String(1+seed%72).padStart(2,'0') : key==='/authors/'&&author>=0 ? String(68+author) : entry.mountain;
  const model = isHome ? home : models[id];
  if (!model) throw new Error('No climb scene for '+path);
  const src = '/images/climb/'+(isHome?'summit':id)+'.webp';
  const sun = isHome ? '' : 'left:'+(model.points[3][0]/15.36-23.5+seed%7-3)+'%;width:'+(44+seed%6)+'%';
  return {isHome,kind: isHome?'home':article?'article':path.startsWith('/case-studies/')?'case':'page',
    scene: {...model,src,sun}, steps: isHome ? homepage : article ? articleTour(chapters) : entry.stops};
}

