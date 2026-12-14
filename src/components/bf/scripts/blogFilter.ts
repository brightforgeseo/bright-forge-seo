// <bf-topic-filter>: like <bf-filter>, but a card can carry several topics.
// Chips: [data-filter="topic"][data-value="<slug>|all"]. Cards: [data-item][data-topics="slug slug"].
class BfTopicFilter extends HTMLElement {
  private value = 'all';
  connectedCallback() {
    this.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((b) =>
      b.addEventListener('click', () => {
        this.value = b.dataset.value || 'all';
        this.apply();
      }),
    );
    this.apply();
  }
  private apply() {
    this.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.value === this.value)),
    );
    const items = this.querySelectorAll<HTMLElement>('[data-item]');
    let shown = 0;
    items.forEach((el) => {
      const ok = this.value === 'all' || (el.dataset.topics || '').split(' ').includes(this.value);
      el.hidden = !ok;
      if (ok) shown++;
    });
    const count = this.querySelector('[data-count]');
    if (count) count.textContent = `Showing ${shown} of ${items.length}`;
    const empty = this.querySelector<HTMLElement>('[data-empty]');
    if (empty) empty.hidden = shown > 0;
  }
}
if (!customElements.get('bf-topic-filter')) customElements.define('bf-topic-filter', BfTopicFilter);
