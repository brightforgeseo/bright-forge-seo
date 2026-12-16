const root = document.querySelector<HTMLElement>('[data-directory]');
if (root) {
  const find = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const query = find<HTMLInputElement>('#directory-query');
  const clear = find('[data-clear]');
  const summary = find('.dir-summary');
  const sort = find('.dir-sort');
  const mobile = find<HTMLSelectElement>('.dir-mobile select');
  const empty = find('.dir-empty');
  const links = find('#directory-links');
  const filters = Array.from(root.querySelectorAll<HTMLAnchorElement>('[data-filter]'));
  const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const groups = Array.from(links.querySelectorAll<HTMLElement>('[data-group]'), section => {
    const list = section.querySelector('ul')!;
    const rows = Array.from(list.querySelectorAll('li'), row => {
      const a = row.querySelector('a')!;
      const title = a.textContent!.trim();
      return { row, title, text: normalize([title, a.pathname, a.dataset.keywords, section.dataset.groupTitle].join(' ')) };
    });
    return {section, list, rows, id: section.dataset.group!, more: section.querySelector('button'), expanded: false};
  });
  let alphabetical = false;

  function update() {
    const words = normalize(query.value).split(' ').filter(Boolean);
    const counts = new Map<string,number>();
    let all = 0;
    for (const group of groups) {
      const {id,section,rows,more} = group;
      const limit = more && !alphabetical && !group.expanded && !words.length && mobile.value === 'all' ? 8 : Infinity;
      let count = 0;
      for (const {row,text} of rows) {
        const match = words.every(word => text.includes(word));
        if (match) count++;
        row.hidden = !match || count > limit;
      }
      if (more) more.hidden = count <= limit;
      counts.set(id,count);
      all += count;
      section.hidden = !count || (mobile.value !== 'all' && mobile.value !== id);
    }
    counts.set('all', all);
    for (const filter of filters) {
      const id = filter.dataset.filter!;
      filter.setAttribute('aria-current', String(id === mobile.value));
      filter.querySelector('span')!.textContent = String(counts.get(id));
    }
    const hits = counts.get(mobile.value)!;
    summary.textContent = hits + (hits === 1 ? ' page' : ' pages') + (words.length ? ' found' : '');
    clear.hidden = !query.value;
    find('kbd').hidden = !clear.hidden;
    empty.hidden = hits > 0;
    sort.hidden = hits < 2;
  }
  function select(id: string) {
    mobile.value = id;
    update();
    if (links.getBoundingClientRect().top < 140) find('.dir-bar').scrollIntoView({block:'start'});
  }
  for (const filter of filters) filter.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    select(filter.dataset.filter!);
  });
  mobile.addEventListener('change', update);
  const collator = new Intl.Collator('en', {sensitivity:'base', numeric:true});
  sort.addEventListener('click', () => {
    alphabetical = !alphabetical;
    sort.setAttribute('aria-pressed', String(alphabetical));
    for (const group of groups) {
      const rows = alphabetical ? [...group.rows].sort((a,b) => collator.compare(a.title,b.title)) : group.rows;
      group.list.append(...rows.map(item => item.row));
    }
    update();
  });
  for (const group of groups) group.more?.addEventListener('click', () => {
    const first = group.list.querySelector<HTMLAnchorElement>('li[hidden] a');
    group.expanded = true;
    update();
    first?.focus({preventScroll:true});
  });
  function resetSearch() {
    query.value = '';
    update();
    query.focus();
  }
  query.addEventListener('input',update);
  clear.addEventListener('click',resetSearch);
  empty.querySelector('button')!.addEventListener('click',()=>{ mobile.value='all'; resetSearch(); });
  document.addEventListener('keydown', e => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || document.querySelector('dialog[open]')) return;
    if (e.target instanceof HTMLElement && (e.target.isContentEditable || e.target.matches('input, textarea, select'))) return;
    e.preventDefault();
    query.focus();
    query.select();
  });
  // Old section bookmarks and links opened in a new tab still land on the right list.
  function bookmark() {
    if (!location.hash.startsWith('#directory-')) return;
    const key = location.hash.slice('#directory-'.length);
    const id = key === 'markets' ? 'services' : key === 'topics' ? 'articles' : key;
    if (!groups.some(g => g.id === id)) return;
    const topics = root?.querySelector<HTMLDetailsElement>('.dir-topics');
    if (key === 'topics' && topics) topics.open = true;
    query.value = '';
    mobile.value = id;
    update();
    document.getElementById('directory-'+id)?.scrollIntoView();
  }
  root.querySelectorAll<HTMLElement>('[data-tools]').forEach(el => el.hidden = false);
  root.classList.add('is-ready');
  update();
  bookmark();
  window.addEventListener('hashchange',bookmark);
}
