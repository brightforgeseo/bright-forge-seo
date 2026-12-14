// Shared class strings so every component stays visually in step.
export const eyebrow = 'text-xs font-semibold uppercase tracking-[0.14em] text-ember';
export const eyebrowDark = 'text-xs font-semibold uppercase tracking-[0.14em] text-glow';
export const label = 'text-xs font-semibold uppercase tracking-[0.14em] text-ink-mute';
export const h1 = 'm-0 font-display text-[clamp(34px,3.4vw,50px)] font-extrabold leading-[1.05] tracking-[-0.025em] text-ink text-balance';
export const h2 = 'm-0 font-display text-[clamp(28px,2.8vw,38px)] font-bold leading-[1.1] tracking-[-0.02em] text-balance';
export const lead = 'm-0 max-w-[680px] text-[17px] leading-[1.55]';
export const container = 'mx-auto w-full max-w-[1200px] px-6';
export const card = 'rounded-[14px] border border-line bg-white p-[22px] text-ink no-underline transition duration-200 hover:-translate-y-[3px] hover:border-forge hover:shadow-[0_14px_34px_rgba(26,31,43,0.10)]';
export const chip = 'min-h-11 cursor-pointer rounded-full border border-line-strong bg-white px-4 text-sm font-semibold text-ink transition aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white';
/** Inline style for a responsive grid: as many columns of at least `min` px as fit. Pair with `grid gap-4`. */
export const autoGrid = (min: number) => `grid-template-columns:repeat(auto-fit,minmax(min(${min}px,100%),1fr))`;
/** `card` for full-width dark bands (bg-ink), as on the homepage services band. */
export const cardDark = 'rounded-[14px] border border-white/15 bg-white/5 p-[22px] text-white no-underline transition duration-200 hover:-translate-y-[3px] hover:border-forge';
