/* Small, decorative editorial drawings. No client numbers or sample promises. */
const accent = '#ff581e';
const ink = '#191a17';
const paper = '#fffdf6';
const line = (d:string,fill='none')=>`<path d="${d}" fill="${fill}"/>`;
const dot = (x:number,y:number,r:number,fill=paper)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const box = (x:number,y:number,w:number,h:number,r=4,fill=paper)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const subject = {
  check: line('M-29 0l19 18 38-42'),
  search: dot(-7,-7,18,paper)+line('M6 7l20 20M-17-8a10 10 0 0 1 10-10'),
  code: line('M-16-15l-16 15 16 15M16-15L32 0 16 15M8-22L-8 22'),
  globe: dot(0,0,27,paper)+line('M-26 0h52M-22-13h44M-22 13h44M0-27C-17-19-17 19 0 27C17 19 17-19 0-27Z'),
  location: line('M0 27C-5 21-22 1-22-8a22 22 0 0 1 44 0C22 1 6 21 0 27Z',paper)+dot(0,-8,8,ink),
  shop: line('M-23-14h46l4 37h-54Z',paper)+line('M-10-6v-12a10 10 0 0 1 20 0v12'),
  link: line('M-4-9l10-10a13 13 0 1 1 18 18l-11 11a13 13 0 0 1-18 0M4 9L-6 19a13 13 0 1 1-18-18l11-11a13 13 0 0 1 18 0M-11 8L11-8'),
  speed: line('M-27 14a28 28 0 1 1 54 0Z',paper)+line('M-21 4h4M-14-10l3 3M0-15v4M20 4h-4M0 4l16-18')+dot(0,4,4,ink),
  edit: line('M-22 22l5-17 29-29 12 12-29 29Z',paper)+line('M-16 5l11 11M7-18l11 11m-21 29h26'),
  chart: box(-24,2,11,20,1)+box(-5,-8,11,30,1)+box(14,-22,11,44,1),
  migrate: line('M-27-10h49L10-22m12 12L10 2M27 11h-49l12 12M-22 11l12-12'),
  quote: line('M-26-18h52v31H-6l-12 11V13h-8Z',paper)+line('M-14-6h28M-14 2H7'),
  smart: line('M-3-24Q-4-1-27 0Q-4 2-3 25Q0 2 21 0Q0-2-3-24Z',paper)+line('M18-22v12M12-16h12M18 13v10m-5-5h10'),
};
type Icon = keyof typeof subject;
const symbols: [RegExp,Icon][] = [
  [/report|sales|measur|analy|performance|metric|track|growth|revenue/,'chart'],
  [/speed|vitals|slow|loading/,'speed'],[/local|maps|location|geograph|area|property/,'location'],
  [/links?|authority|mentions?|outreach|citation/,'link'],[/redirect|move|migrat|domain/,'migrate'],
  [/access|crawl|render|index|code|technical|schema|structured|architecture|canonical/,'code'],
  [/market|country|region|language|international/,'globe'],[/product|sales|store|categor|buy|commerce/,'shop'],
  [/content|brief|title|copy|edit|article|review|page|document/,'edit'],[/intent|keyword|search|audit|query|queries/,'search'],
  [/answer|response|question|contact|call|inquir/,'quote'],[/\bai\b|prompt|model/,'smart'],
  [/checks?|approval|quality|proof|risk|standards/,'check']
];
export function drawing(slug:string,title:string,index:number) {
  const match = (s:string) => symbols.find(([re])=>re.test(s.toLowerCase()))?.[1];
  const icon=match(title) || (index===0 && match(slug)) || (['search','check','chart','edit','quote','smart'] as Icon[])[index%6];
  const sheet = box(29,22,156,113,7,ink)+box(24,16,156,113,7)+line('M24 38H180')+
    [36,45,54].map(x=>dot(x,27,2,ink)).join('')+line('M111 27h54');
  const records = [0,1,2].map((i)=>`<g transform="translate(0 ${i*24})">${box(38,52,13,13,2,i===index%3?accent:paper)}${line('M60 54h'+[53,79,41][i]+'M60 62h29')}${i===index%3?line('M40 57l4 4 9-12'):''}</g>`).join('');
  const chart = line('M40 50v63h93')+line('M40 98l20-21 19 5 31-24 17 6')+dot(79,82,4,accent)+dot(110,58,4,accent);
  const sitemap = line('M92 67v13M59 92V80h68v12M92 80v12')+box(71,48,42,19,4,accent)+[47,80,113].map(x=>box(x,92,24,17,3)).join('');
  const motif = icon==='chart' ? chart : ['code','link','migrate'].includes(icon)?sitemap:records;
  return `<svg aria-hidden="true" viewBox="0 0 280 161" width="280" height="161" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
    <g transform="rotate(${index%2===0?-6:3} 110 80)">${sheet}${motif}</g>
    ${line('M225 54l18-12m-10 25 24-2m-45-23 8-19')}
    <g transform="translate(184 99) rotate(${index%2? -8:6})">
      ${dot(4,5,48,ink)}${dot(0,0,48,accent)}
      <g stroke-width="3.8">${subject[icon]}</g>
    </g>
  </svg>`;
}
