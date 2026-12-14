// <bf-proof>: animated chart line with a counting number and optional tabs.
// Markup contract (all optional except [data-chart], [data-line], [data-to]):
//   [data-tab] buttons, [data-name], [data-chip], [data-period], [data-from],
//   [data-from-caption], [data-to], [data-link], svg[data-chart] with
//   path[data-line] and path[data-area], and [data-dot].
export type ProofItem = {
  name: string;
  from: number;
  to: number;
  fromLabel: string;
  toLabel: string;
  chip?: string;
  period?: string;
  href?: string;
  fromCaption?: string;
  /** int: 17,600. k: 17.6k. pos: 14.9. pct: 2.4% */
  kind?: 'int' | 'k' | 'pos' | 'pct';
};

// The curves are stylised: only the start and end figures are real data.
const SHAPES: Record<string, { w: number; h: number; lines: [string, number][] }> = {
  wide: {
    w: 1200,
    h: 260,
    lines: [
      ['M0,205 C260,200 430,175 620,140 C800,107 930,70 1200,22', 22],
      ['M0,205 C260,198 430,180 620,150 C800,125 930,92 1200,60', 60],
      ['M0,205 C200,185 380,190 620,150 C820,117 960,95 1200,56', 56],
      ['M0,208 C300,206 460,190 620,150 C780,110 900,50 1200,18', 18],
    ],
  },
  panel: {
    w: 400,
    h: 150,
    lines: [
      ['M0,128 C90,124 150,110 215,88 C280,66 330,40 400,14', 14],
      ['M0,128 C80,116 140,118 215,96 C285,76 340,58 400,36', 36],
      ['M0,130 C110,128 160,116 215,92 C270,68 310,32 400,10', 10],
    ],
  },
};

function fmt(v: number, kind: ProofItem['kind']): string {
  if (kind === 'pos') return v.toFixed(1);
  if (kind === 'pct') return v.toFixed(1) + '%';
  if (kind === 'k') {
    if (v < 10) return v.toFixed(2) + 'k';
    if (v < 100) return v.toFixed(1) + 'k';
    return Math.round(v) + 'k';
  }
  return Math.round(v).toLocaleString('en-US');
}

class BfProof extends HTMLElement {
  private items: ProofItem[] = [];
  private active = 0;
  private raf = 0;
  private timer = 0;
  private touched = false;

  connectedCallback() {
    try {
      this.items = JSON.parse(this.dataset.items || '[]');
    } catch {
      this.items = [];
    }
    if (!this.items.length) return;
    this.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((b, i) =>
      b.addEventListener('click', () => {
        this.touched = true;
        this.play(i);
      }),
    );
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // First paint and auto-rotation keep the published end figure as rendered (no count-up from the start value),
    // so screenshots, crawlers and slow devices never see an in-between number. Tab switches still count.
    this.play(0, reduce, false);
    if (!reduce && this.items.length > 1 && this.dataset.rotate !== 'false') {
      this.timer = window.setInterval(() => {
        if (!this.touched && document.visibilityState === 'visible') {
          this.play((this.active + 1) % this.items.length, false, false);
        }
      }, 6000);
    }
  }

  disconnectedCallback() {
    window.clearInterval(this.timer);
    cancelAnimationFrame(this.raf);
  }

  private text(sel: string, value?: string) {
    if (value === undefined) return;
    this.querySelectorAll(sel).forEach((el) => (el.textContent = value));
  }

  play(i: number, instant = false, count = true) {
    cancelAnimationFrame(this.raf);
    this.active = i;
    const d = this.items[i];
    const shape = SHAPES[this.dataset.variant === 'panel' ? 'panel' : 'wide'];
    const [line, endY] = shape.lines[i % shape.lines.length];

    this.querySelectorAll('[data-tab]').forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    this.text('[data-name]', d.name);
    this.text('[data-chip]', d.chip);
    this.text('[data-period]', d.period);
    this.text('[data-from]', d.fromLabel);
    this.text('[data-from-caption]', d.fromCaption ?? 'Start of the comparison');
    if (d.href) this.querySelector('[data-link]')?.setAttribute('href', d.href);
    this.querySelector('[data-line]')?.setAttribute('d', line);
    this.querySelector('[data-area]')?.setAttribute('d', `${line} L${shape.w},${shape.h} L0,${shape.h} Z`);

    const svg = this.querySelector<SVGElement>('[data-chart]');
    const dot = this.querySelector<HTMLElement>('[data-dot]');
    const to = this.querySelector<HTMLElement>('[data-to]');
    if (dot) dot.style.top = `${endY - 7}px`;

    const draw = (t: number) => {
      const e = 1 - Math.pow(1 - t, 3);
      if (svg) svg.style.clipPath = `inset(-20px ${((1 - e) * 100).toFixed(1)}% -20px 0)`;
      if (to) to.textContent = t >= 1 || !count ? d.toLabel : fmt(d.from + (d.to - d.from) * e, d.kind);
      if (dot) dot.style.opacity = t >= 0.97 ? '1' : '0';
    };
    if (instant) return draw(1);
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / 1400);
      draw(t);
      if (t < 1) this.raf = requestAnimationFrame(step);
    };
    draw(0);
    this.raf = requestAnimationFrame(step);
  }
}

if (!customElements.get('bf-proof')) customElements.define('bf-proof', BfProof);
