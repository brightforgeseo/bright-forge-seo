// Preserve plain images and visible recommendations when scripting is unavailable.
const viewer = document.querySelector<HTMLDialogElement>('#case-viewer');
const source = document.querySelector<HTMLImageElement>('.case-study-page .case-image-card img, [data-case-part="report"] img');
if (source && viewer?.showModal) {
  const canvas = viewer.querySelector<HTMLElement>('.study-canvas')!;
  const zoom = viewer.querySelector<HTMLButtonElement>('[data-zoom]')!;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'study-open';
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-label', 'Enlarge ' + source.alt);
  button.innerHTML = '<span><svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M6 10h8M10 6v8"/></svg>Enlarge</span>';
  source.before(button);
  button.prepend(source);
  function scale(big: boolean) {
    canvas.classList.toggle('magnified', big);
    canvas.scrollTo(0, 0);
    zoom.textContent = big ? 'Zoom out' : 'Zoom in';
    zoom.setAttribute('aria-pressed', String(big));
  }
  button.addEventListener('click', () => {
    const copy = source.cloneNode() as HTMLImageElement;
    copy.loading = 'eager';
    canvas.replaceChildren(copy);
    viewer.querySelector('p')!.textContent = source.alt;
    scale(false);
    viewer.showModal();
  });
  zoom.addEventListener('click', () => scale(!canvas.classList.contains('magnified')));
  viewer.querySelector('[data-close]')!.addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => canvas.replaceChildren());
}

// A heading remains a heading. Only the matching paragraph is disclosed.
const recommendations = document.querySelectorAll<HTMLElement>(
  '.case-study-page .work-item, [data-case-part="plan"] .grid > div'
);
recommendations.forEach((row, i) => {
  const title = row.querySelector('h3');
  const copy = row.querySelector('p');
  if (!title || !copy || title.querySelector('a') || copy.nextElementSibling) return;
  const toggle = document.createElement('button');
  toggle.type = 'button';
  copy.id ||= 'study-item-' + i;
  toggle.setAttribute('aria-controls', copy.id);
  toggle.append(...Array.from(title.childNodes));
  title.append(toggle);
  const display = (visible: boolean) => {
    toggle.setAttribute('aria-expanded', String(visible));
    copy.hidden = !visible;
  };
  toggle.addEventListener('click', () => display(copy.hidden));
  display(i === 0);
});

// Moving table headings into the compact mobile layout avoids clipping the readout.
document.querySelectorAll<HTMLTableElement>('[data-case-part="comparison"] table').forEach(table => {
  const labels = Array.from(table.querySelectorAll('thead th'), cell => cell.textContent?.trim() ?? '');
  if (labels.length !== 4) return;
  for (const row of table.querySelectorAll('tbody tr')) {
    Array.from(row.children).forEach((cell, i) => cell.setAttribute('data-column', labels[i] ?? ''));
  }
  table.classList.add('study-compact');
});
