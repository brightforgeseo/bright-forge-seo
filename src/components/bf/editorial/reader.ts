import { drawing } from './serviceArt';

// Only enhance a designated list of existing topics. Keep its original links and body
// as the panel contents. The ordinary list is the server-rendered and print layout.
const groups: Record<string, string> = {
  'seo-audit-services': 'audit-coverage',
  'technical-seo-services-philippines': 'checks',
  'backlink-seo-services-philippines': 'safe-links',
  'content-seo-services-philippines': 'services',
  'local-seo-for-google-maps-and-gbp': 'local-work',
  'on-page-seo-services-philippines': 'optimise',
  'keyword-research-services': 'deliverables',
  'international-seo-services': 'market-and-page-plan',
  'b2b-seo-services': 'b2b-service-ownership',
  'white-label-seo-services-philippines': 'what-we-handle',
  'ecommerce-seo-services': 'services',
  'saas-seo-services': 'services',
  'seo-command-centre': 'system-layers',
  'website-migration-services': 'migration-process',
};
const pad = (i:number) => String(i).padStart(2, '0');
const make = <K extends keyof HTMLElementTagNameMap>(tag:K, cls:string, label?:string) => {
  const e = document.createElement(tag);
  e.className = cls;
  if (label) e.textContent = label;
  return e;
};

function createReader(grid: HTMLElement, name: string, items: HTMLElement[]) {
  const reader = make('div','ed-reader');
  const top = make('div','ed-tools');
  const output = make('span','ed-counter');
  output.setAttribute('aria-hidden','true');
  const toggle = make('button','ed-toggle','View all');
  toggle.type = 'button';
  const picker = make('div','ed-choices');
  picker.setAttribute('role', 'group');
  picker.setAttribute('aria-label', 'Choose a topic');
  const stage = make('div','ed-stage');
  const art = make('div','ed-drawing');
  art.setAttribute('aria-hidden','true');
  const stepper = make('div','ed-navigate');
  const previous = make('button','ed-go','←');
  const next = make('button','ed-go','→');
  previous.type = next.type = 'button';
  previous.setAttribute('aria-label','Previous topic');
  next.setAttribute('aria-label','Next topic');
  stepper.append(previous,next);
  top.append(output,toggle);
  let selected = 0;
  const titles = items.map(item => item.querySelector('h3')!.textContent!.trim());
  const buttons = items.map((item,i) => {
    const button = make('button','ed-choice');
    button.type = 'button';
    const no = make('span','ed-count',pad(i+1));
    const arrow = make('span','ed-direction','→');
    arrow.setAttribute('aria-hidden','true');
    no.setAttribute('aria-hidden','true');
    button.append(no,make('span','ed-name',titles[i]),arrow);
    if (!item.id) item.id = 'ed-focus-' + (i+1);
    button.setAttribute('aria-controls',item.id);
    button.addEventListener('click',()=>select(i));
    button.addEventListener('keydown',event=>{
      const target = ({ArrowDown:i+1,ArrowUp:i-1,Home:0,End:items.length-1} as Record<string,number>)[event.key];
      if (target !== undefined) {
        event.preventDefault();
        select(target);
        buttons[selected].focus();
      }
    });
    picker.append(button);
    return button;
  });
  // A select avoids putting eight buttons between a phone user and their choice.
  const mobile = make('select','ed-select');
  mobile.setAttribute('aria-label','Choose a topic');
  titles.forEach((title, i)=>mobile.add(new Option(pad(i+1)+'   '+title,String(i))));
  mobile.addEventListener('change',()=>select(mobile.selectedIndex));
  function select(index:number) {
    selected = (index + items.length) % items.length;
    const expanded = reader.hasAttribute('data-list');
    output.textContent = expanded ? pad(items.length)+' topics' : pad(selected+1)+' / '+pad(items.length);
    buttons.forEach((button,i) => {
      button.setAttribute('aria-pressed',String(i===selected));
      items[i].hidden = !expanded && i!==selected;
    });
    mobile.selectedIndex = selected;
    if (!expanded) art.innerHTML = drawing(name,titles[selected],selected);
  }
  toggle.addEventListener('click',()=>{
    const all = reader.toggleAttribute('data-list');
    toggle.textContent = all ? 'View one at a time' : 'View all';
    select(selected);
  });
  previous.addEventListener('click',()=>select(selected-1));
  next.addEventListener('click',()=>select(selected+1));
  grid.before(reader);
  reader.append(top,picker,mobile,stage);
  stage.append(art,grid,stepper);
  grid.setAttribute('aria-live','polite');
  grid.setAttribute('aria-atomic','true');
  select(0);
}

function enhance() {
  const blocks = Array.from(document.querySelectorAll<HTMLElement>('.ed-section[data-ed-service]'));
  const slug = blocks[0]?.dataset.edService;
  if (!slug || slug === 'development') return;
  const target = groups[slug] ?? 'included';
  const areas = slug === 'seo-services-philippines' ? [] : blocks.filter(el => el.id === target);
  if (!areas.length) areas.push(...blocks.filter(el => !el.id && el.querySelector('.ed-heading')));
  for (const section of areas) {
    const grids = section.querySelectorAll<HTMLElement>(':scope > .ed-wrap > div.grid');
    for (const grid of grids) {
      const items = Array.from(grid.children) as HTMLElement[];
      if (items.length < 3 || items.length>10) continue;
      if (!items.every(el=>el.matches('div,article') && el.querySelector(':scope > h3') && !el.querySelector('button,details,input,select'))) continue;
      createReader(grid,slug,items);
      return;
    }
  }
}
enhance();

// Preserve real column and row headers. Each comparison can also be read down a narrow screen.
document.querySelectorAll<HTMLTableElement>('[data-ed-service] table').forEach(table => {
  const headers = Array.from(table.querySelectorAll('thead th'), el => el.textContent?.trim() || '');
  const rows = Array.from(table.querySelectorAll('tbody tr'));
  if (headers.length < 2 || rows.some(row => row.children.length !== headers.length)) return;
  for (const row of rows) {
    Array.from(row.children).forEach((cell,i)=>cell.setAttribute('data-ed-column',headers[i]));
  }
  table.classList.add('ed-comparison');
  const wrap = table.parentElement!;
  const fit = () => {
    if (wrap.scrollWidth > wrap.clientWidth + 1) {
      wrap.tabIndex = 0;
      wrap.setAttribute('role','region');
      wrap.setAttribute('aria-label','Scrollable comparison table');
    } else {
      wrap.removeAttribute('tabindex');
      wrap.removeAttribute('role');
      wrap.removeAttribute('aria-label');
    }
  };
  new ResizeObserver(fit).observe(wrap);
});
