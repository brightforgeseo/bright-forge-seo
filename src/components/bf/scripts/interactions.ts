// Small custom elements for the redesign. Each one enhances server-rendered
// markup, so every page still reads correctly with JavaScript off.

// <bf-spotlight>: feeds the cursor position to the .bf-spot and .bf-glow layers.
// The hero is itself the element. With data-host="parent" (GridSpotlight, section variant) the element
// is only the layer behind a band, so it listens on the band and stays still for reduced-motion visitors.
class BfSpotlight extends HTMLElement {
  connectedCallback() {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const band = this.dataset.host === 'parent' ? this.parentElement : null;
    const still = band ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    let frame = 0;
    (band ?? this).addEventListener(
      'pointermove',
      (ev) => {
        if (still?.matches || (band && ev.pointerType === 'touch')) return;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const r = this.getBoundingClientRect();
          this.style.setProperty('--mx', `${Math.round(ev.clientX - r.left)}px`);
          this.style.setProperty('--my', `${Math.round(ev.clientY - r.top)}px`);
        });
      },
      { passive: true },
    );
  }
}

// <bf-filter>: chips with data-filter="<group>" data-value="<value>" filter
// children that carry data-item and a matching data-<group> attribute.
class BfFilter extends HTMLElement {
  private state: Record<string, string> = {};
  connectedCallback() {
    this.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((b) =>
      b.addEventListener('click', () => {
        this.state[b.dataset.filter!] = b.dataset.value!;
        this.apply();
      }),
    );
    this.apply();
  }
  private apply() {
    this.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((b) =>
      b.setAttribute('aria-pressed', String((this.state[b.dataset.filter!] ?? 'all') === b.dataset.value)),
    );
    const items = this.querySelectorAll<HTMLElement>('[data-item]');
    let shown = 0;
    items.forEach((el) => {
      const ok = Object.entries(this.state).every(([group, value]) => value === 'all' || el.dataset[group] === value);
      el.hidden = !ok;
      if (ok) shown++;
    });
    const count = this.querySelector('[data-count]');
    if (count) count.textContent = `Showing ${shown} of ${items.length}`;
    const empty = this.querySelector<HTMLElement>('[data-empty]');
    if (empty) empty.hidden = shown > 0;
  }
}

// <bf-checklist>: toggle buttons with a running count. The ticked labels are
// kept in sessionStorage so the contact form can pre-fill them.
class BfChecklist extends HTMLElement {
  connectedCallback() {
    const buttons = Array.from(this.querySelectorAll<HTMLButtonElement>('[data-check]'));
    const label = this.querySelector('[data-count]');
    const idle = label?.textContent ?? '';
    const update = () => {
      const picked = buttons.filter((b) => b.getAttribute('aria-pressed') === 'true');
      if (label) {
        label.textContent = picked.length
          ? `${picked.length} of ${buttons.length} ticked. That is where we would start.`
          : idle;
      }
      try {
        sessionStorage.setItem('bf-issues', JSON.stringify(picked.map((b) => (b.textContent || '').trim())));
      } catch {
        /* storage unavailable: the count still works */
      }
    };
    buttons.forEach((b) =>
      b.addEventListener('click', () => {
        b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
        update();
      }),
    );
  }
}

// <bf-tiers>: buttons with data-level pick which [data-tier] row is lit.
class BfTiers extends HTMLElement {
  connectedCallback() {
    const buttons = Array.from(this.querySelectorAll<HTMLButtonElement>('[data-level]'));
    const tiers = Array.from(this.querySelectorAll<HTMLElement>('[data-tier]'));
    const line = this.querySelector('[data-job]');
    const pick = (i: number) => {
      buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
      tiers.forEach((t, j) => (t.dataset.active = String(i === j)));
      if (line) line.textContent = buttons[i]?.dataset.job ?? '';
    };
    buttons.forEach((b, i) => b.addEventListener('click', () => pick(i)));
  }
}

// <bf-toc>: marks the link for the section currently in view.
class BfToc extends HTMLElement {
  connectedCallback() {
    const links = Array.from(this.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
    const byId = new Map(links.map((a) => [a.getAttribute('href')!.slice(1), a]));
    const mark = (id: string) => links.forEach((a) => a.setAttribute('aria-current', String(byId.get(id) === a)));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => en.isIntersecting && mark(en.target.id)),
      { rootMargin: '-20% 0px -70% 0px' },
    );
    byId.forEach((_, id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
  }
}

const registry: [string, CustomElementConstructor][] = [
  ['bf-spotlight', BfSpotlight],
  ['bf-filter', BfFilter],
  ['bf-checklist', BfChecklist],
  ['bf-tiers', BfTiers],
  ['bf-toc', BfToc],
];
registry.forEach(([name, ctor]) => {
  if (!customElements.get(name)) customElements.define(name, ctor);
});
