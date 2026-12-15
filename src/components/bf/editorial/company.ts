// The list of links and all chapters remain available without JavaScript.
document.querySelectorAll<HTMLElement>('[data-reading-index]').forEach((index) => {
  const details = index.querySelector('details')!;
  const list = index.querySelector('ol')!;
  const links = Array.from(index.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
  const headings = links.map(link => document.getElementById(link.hash.slice(1)));
  const compact = window.matchMedia('(max-width: 900px)');

  function sizeIndex() {
    details.open = !compact.matches;
  }
  compact.addEventListener('change', sizeIndex);
  sizeIndex();

  links.forEach(link => link.addEventListener('click', event => {
    if (compact.matches && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      details.open = false;
    }
  }));

  let active: HTMLAnchorElement | undefined;
  let pending = false;
  function update() {
    pending = false;
    const threshold = Math.max(140, window.innerHeight * .27);
    // Scroll back up to the last heading above the reading line.
    let current = 0;
    headings.forEach((chapter, i) => {
      if (chapter && chapter.getBoundingClientRect().top <= threshold) current = i;
    });
    const link = links[current];
    if (!link || active === link) return;
    active?.removeAttribute('aria-current');
    active = link;
    link.setAttribute('aria-current', 'location');
    if (compact.matches || !details.open) return;
    const { top, bottom } = link.getBoundingClientRect();
    const box = list.getBoundingClientRect();
    if (top < box.top) list.scrollTop += top - box.top;
    else if (bottom > box.bottom) list.scrollTop += bottom - box.bottom;
  }
  function requestUpdate() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(update);
    }
  }
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  window.addEventListener('load', requestUpdate, { once: true });
  requestUpdate();
});
