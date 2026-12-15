import { spell } from '../../../lib/marketSpelling';
import type { Stop } from '../climb/route';

function setup(nav: HTMLElement) {
  const mobile = matchMedia('(max-width: 1000px), (hover: none) and (pointer: coarse)');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const locale = nav.dataset.spelling === 'british' ? 'british' : 'american';
  const toggler = nav.querySelector<HTMLButtonElement>('.sm-toggle')!;
  const groups = Array.from(nav.querySelectorAll<HTMLDetailsElement>('.sm-group'));
  const template = nav.querySelector<HTMLTemplateElement>('[data-summit-preview]')!;
  const card = template.content.firstElementChild!.cloneNode(true) as HTMLElement;
  const inside = (s: string) => card.querySelector<HTMLElement>(s)!;
  const pins = Array.from(card.querySelectorAll<HTMLButtonElement>('.mc-pin'));
  const begin = inside('.mc-begin');
  const next = inside('.mc-next');
  const final = card.querySelector<HTMLAnchorElement>('.mc-final')!;
  const view = card.querySelector<HTMLAnchorElement>('.mc-go')!;
  let current: HTMLAnchorElement | null = null;
  let stops: Stop[] = [];
  let index = -1;
  let switchTimer: number, closeTimer: number, selectTimer: number;
  let hovered: HTMLDetailsElement | null = null;
  const expanded = () => groups.find(group => group.open);
  const trigger = (group: HTMLDetailsElement) => group.querySelector('summary')!;
  const mobileOpen = () => toggler.getAttribute('aria-expanded') === 'true';

  // The contact bar wraps on phones and scrolls away above the sticky header.
  function sizeMenu() {
    if (mobileOpen() || expanded()) {
      nav.style.setProperty('--sm-top', Math.ceil(nav.getBoundingClientRect().bottom) + 'px');
    }
  }

  function step(n: number, focus = false) {
    index = n;
    const touring = n >= 0;
    card.classList.toggle('walking', touring);
    inside('.mc-intro').hidden = touring;
    inside('.mc-tour').hidden = !touring;
    pins.forEach((pin, i) => pin.setAttribute('aria-pressed', String(i === n)));
    if (!touring) {
      if (focus) begin.focus({preventScroll: true});
      return;
    }
    const stop = stops[n];
    inside('.mc-number').textContent = (n + 1) + ' / ' + stops.length;
    inside('.mc-title').textContent = spell(stop.title, locale);
    inside('.mc-copy').textContent = spell(stop.body, locale);
    next.hidden = n === stops.length - 1;
    final.hidden = !next.hidden;
    if (focus) (next.hidden ? final : next).focus();
    if (!motion.matches) inside('.mc-text').animate(
      [{opacity: 0, transform: 'translateY(4px)'}, {opacity: 1, transform: 'none'}],
      {duration: 180, easing: 'ease-out'}
    );
  }

  // The route module and each image are only requested after opening a section.
  // Keep the real links usable even if a visitor cannot load the artwork.
  async function select(row: HTMLAnchorElement) {
    if (current === row) return;
    current?.classList.remove('is-current');
    current = row;
    row.classList.add('is-current');
    const title = row.textContent!.trim();
    inside('.mc-name').textContent = inside('.mc-heading').textContent = title;
    inside('.mc-desc').textContent = row.dataset.intro!;
    card.setAttribute('aria-label', title + ' climb');
    view.href = final.href = row.href;
    view.setAttribute('aria-label', 'View ' + title);
    step(-1);
    card.classList.add('loading');
    card.classList.remove('unavailable');
    begin.hidden = true;
    try {
      const {getClimb} = await import('../climb/route');
      if (current !== row) return;
      const {scene, steps} = getClimb(row.pathname);
      const image = new Image(1536, 1024);
      image.alt = '';
      image.src = scene.src;
      await image.decode();
      if (current !== row) return;
      stops = steps;
      inside('.sm-mount').querySelector('img')?.remove();
      inside('.mc-route').before(image);
      inside('.mc-sun').style.cssText = scene.sun;
      card.querySelectorAll('.mc-route path').forEach(path => path.setAttribute('d', scene.path));
      pins.forEach((pin, n) => {
        const [x, y] = scene.points[n];
        pin.style.left = x / 15.36 + '%';
        pin.style.top = y / 10.24 + '%';
        const label = spell(steps[n].label, locale);
        pin.setAttribute('aria-label', 'Explore ' + label);
        pin.querySelector('.sm-pin-name')!.textContent = label;
      });
      card.classList.remove('loading');
      begin.hidden = false;
    } catch {
      if (current === row) card.classList.add('unavailable');
    }
  }

  begin.onclick = () => step(0, true);
  next.onclick = () => step(index + 1, true);
  inside('.mc-end').onclick = () => step(-1, true);
  pins.forEach((pin, n) => pin.onclick = () => step(n === index ? -1 : n));

  function cancelTimers() {
    clearTimeout(switchTimer);
    clearTimeout(closeTimer);
    clearTimeout(selectTimer);
  }

  function closeGroup(restore = false) {
    cancelTimers();
    const group = expanded();
    hovered = null;
    current?.classList.remove('is-current');
    current = null;
    index = -1;
    card.remove();
    if (group) {
      group.open = false;
      if (restore) trigger(group).focus({preventScroll: true});
    }
  }

  function openGroup(group: HTMLDetailsElement, focus = false) {
    cancelTimers();
    if (!group.open) {
      closeGroup();
      group.open = true;
      sizeMenu();
      group.querySelector('.sm-grid')!.append(card);
      group.querySelector('.sm-panel')!.scrollTop = 0;
      select(group.querySelector<HTMLAnchorElement>('.sm-row')!);
    }
    if (focus) group.querySelector<HTMLElement>(mobile.matches ? '.sm-back' : '.sm-row')?.focus();
  }

  function mobileMenu(open: boolean, restore = false) {
    closeGroup();
    toggler.setAttribute('aria-expanded', String(open));
    toggler.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav.classList.toggle('sm-open', open);
    document.documentElement.classList.toggle('summit-scroll-lock', open);
    if (open) {
      sizeMenu();
      nav.querySelector('.sm-list')!.scrollTop = 0;
    }
    if (restore) toggler.focus();
  }

  function closeAll() {
    if (mobileOpen()) mobileMenu(false);
    else closeGroup();
  }

  toggler.onclick = () => mobileMenu(!mobileOpen());
  mobile.addEventListener('change', closeAll);
  window.addEventListener('pagehide', closeAll);
  window.addEventListener('resize', sizeMenu);
  window.addEventListener('scroll', sizeMenu, {passive: true});
  nav.addEventListener('click', e => {
    const link = e.target instanceof Element && e.target.closest<HTMLAnchorElement>('a[href]');
    if (link && link.hash && link.pathname === location.pathname && !e.defaultPrevented &&
        !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) closeAll();
  });
  nav.querySelector<HTMLElement>('.sm-veil')!.onclick = closeAll;
  document.addEventListener('pointerdown', e => {
    if (e.target instanceof Node && !nav.contains(e.target)) closeAll();
  });
  nav.addEventListener('focusout', e => {
    if (e.relatedTarget instanceof Node && !nav.contains(e.relatedTarget)) closeAll();
  });
  nav.addEventListener('focusin', e => {
    const group = expanded();
    if (group && e.target instanceof Node && !group.contains(e.target)) closeGroup();
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || document.querySelector('dialog[open], #contact-popup-overlay[aria-hidden="false"]')) return;
    if (index >= 0) step(-1, true);
    else if (expanded()) closeGroup(true);
    else if (mobileOpen()) mobileMenu(false, true);
    else return;
    e.preventDefault();
    e.stopPropagation();
  }, true);

  for (const group of groups) {
    const summary = trigger(group);
    const panel = group.querySelector<HTMLElement>('.sm-panel')!;
    group.querySelector<HTMLElement>('.sm-back')!.onclick = () => closeGroup(true);
    summary.onclick = e => {
      e.preventDefault();
      if (group.open && hovered !== group) closeGroup(true);
      else openGroup(group, mobile.matches || e.detail === 0);
      hovered = null;
    };
    summary.onkeydown = e => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        openGroup(group, true);
      }
    };
    group.onpointerenter = e => {
      if (mobile.matches || e.pointerType !== 'mouse') return;
      cancelTimers();
      if (group.open) return;
      switchTimer = window.setTimeout(() => {
        openGroup(group);
        hovered = group;
      }, expanded() ? 145 : 60);
    };
    group.onpointerleave = e => {
      if (mobile.matches || e.pointerType !== 'mouse') return;
      clearTimeout(switchTimer);
      hovered = null;
      if (group.open && !panel.contains(document.activeElement)) {
        closeTimer = window.setTimeout(() => closeGroup(), 280);
      }
    };
    panel.onpointerenter = () => {clearTimeout(closeTimer); hovered = null;};
    panel.addEventListener('pointermove', e => {
      if (motion.matches || e.pointerType !== 'mouse') return;
      const bounds = panel.getBoundingClientRect();
      card.style.setProperty('--dx', String((e.clientX - bounds.left) / bounds.width - .5));
      card.style.setProperty('--dy', String((e.clientY - bounds.top) / bounds.height - .5));
    }, {passive: true});
    for (const row of group.querySelectorAll<HTMLAnchorElement>('.sm-row')) {
      row.onpointerenter = e => {
        if (!mobile.matches && e.pointerType === 'mouse') {
          clearTimeout(selectTimer);
          selectTimer = window.setTimeout(() => select(row), 90);
        }
      };
      row.onpointerleave = () => clearTimeout(selectTimer);
      row.onfocus = () => { if (!mobile.matches) select(row); };
      row.onclick = e => {
        if (!mobile.matches || !e.detail || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        select(row);
        if (getComputedStyle(card).position !== 'sticky') panel.scrollTop = 0;
      };
    }
  }
  nav.classList.add('sm-ready');
}

document.querySelectorAll<HTMLElement>('.bf-summit').forEach(setup);
