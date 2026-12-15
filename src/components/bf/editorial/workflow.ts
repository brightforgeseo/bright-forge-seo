// Controls enhance the existing ordered content. Without JS, all panels remain readable.
document.querySelectorAll<HTMLElement>('[data-ed-options]').forEach((root, group) => {
  const picker = root.querySelector<HTMLElement>('[data-ed-picker]');
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-ed-select]'));
  const panels = Array.from(root.querySelectorAll<HTMLElement>('[data-ed-sheet]'));
  const showAll = root.querySelector<HTMLButtonElement>('[data-ed-all]');
  if (!picker || buttons.length < 2 || buttons.length !== panels.length) return;

  let current = 0;
  function choose(index: number, all = false) {
    current = index;
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(!all && index === i));
      panels[i].hidden = !all && i !== index;
    });
    root.toggleAttribute('data-show-all', all);
    showAll?.setAttribute('aria-pressed', String(all));
  }

  buttons.forEach((button, i) => {
    const id = 'ed-work-' + group + '-' + i;
    panels[i].id = id;
    button.setAttribute('aria-controls', id);
    button.addEventListener('click', () => choose(i));
    button.addEventListener('keydown', event => {
      const n = buttons.length;
      const to: Record<string, number> = {
        ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1
      };
      const next = to[event.key];
      if (typeof next !== 'number') return;
      event.preventDefault();
      buttons[next].focus();
      choose(next);
    });
  });
  showAll?.addEventListener('click', () => choose(current, !root.hasAttribute('data-show-all')));
  choose(0);
  picker.hidden = false;
  root.setAttribute('data-enhanced', '');
});
