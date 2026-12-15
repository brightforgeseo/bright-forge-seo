// Progressive enhancement. The original /contact/ links work without dialog support.
function setupPlan(dialog: HTMLDialogElement) {
  if (typeof dialog.showModal !== 'function') return;
  const find = <T extends HTMLElement>(selector: string) => dialog.querySelector<T>(selector)!;
  const form = find<HTMLFormElement>('form');
  const shell = find('.plan-shell');
  const panels = Array.from(dialog.querySelectorAll<HTMLElement>('[data-plan-panel]'));
  const steps = Array.from(dialog.querySelectorAll<HTMLElement>('.plan-stops li'));
  const next = find<HTMLButtonElement>('[data-plan-next]');
  const back = find<HTMLButtonElement>('[data-plan-back]');
  const submit = find<HTMLButtonElement>('[type=submit]');
  const website = find<HTMLInputElement>('#popup-website');
  const market = find<HTMLSelectElement>('#popup-market');
  const message = find<HTMLTextAreaElement>('#popup-message');
  const services = Array.from(form.querySelectorAll<HTMLInputElement>('input[name=service]'));
  const summary = find<HTMLInputElement>('[name=services]');
  const error = find('[data-submit-error]');
  let step = 0;
  let trigger: HTMLElement | null = null;
  let editedServices = false;
  let editedMarket = false;
  let editedMessage = false;

  function display(n: number) {
    step = n;
    shell.dataset.stage = String(n+1);
    panels.forEach((panel,i) => panel.hidden = i !== n);
    steps.forEach((item,i) => {
      item.classList.toggle('is-complete', i < n);
      if (i === n) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    back.hidden = n === 0;
    next.hidden = n === 2;
    submit.hidden = submit.disabled = n !== 2;
    error.hidden = true;
    const heading = panels[n].querySelector('h2')!;
    heading.setAttribute('aria-label', 'Step ' + (n+1) + ' of 3. ' + heading.textContent);
    find('.plan-fields').scrollTop = 0;
    if (dialog.open) heading.focus({preventScroll: true});
  }

  function updateSummary() {
    // Netlify receives the original service keys as well as a single readable list.
    summary.value = services.filter(box => box.checked).map(box => box.dataset.label).join(', ');
  }

  function prefill(link: HTMLAnchorElement) {
    const query = new URL(link.href).searchParams;
    const preset = query.get('service');
    if (!editedServices) {
      services.forEach(box => box.checked = box.value === (preset === 'link-building' ? 'backlink-seo' : preset));
      updateSummary();
    }
    const area = query.get('market');
    if (!editedMarket && area && Array.from(market.options).some(opt => opt.value === area)) market.value = area;
    if (!editedMessage) {
      try {
        const issues = JSON.parse(sessionStorage.getItem('bf-issues') || '[]');
        if (Array.isArray(issues)) message.value = issues.filter(item => typeof item === 'string').join('\n');
      } catch { /* Optional checklist context. */ }
    }
  }

  function validateWebsite() {
    const raw = website.value.trim();
    website.setCustomValidity('');
    if (!raw) { website.value = ''; return; }
    try {
      const url = new URL(/^https?:\/\//i.test(raw) ? raw : 'https://' + raw);
      if (!url.hostname.includes('.') || url.hostname.startsWith('.') || url.username || url.password ||
          !/^https?:$/.test(url.protocol) || /[\s]/.test(raw) || /^(?!https?:)[a-z]+:/i.test(raw)) throw new Error();
      website.value = url.href;
    } catch {
      website.setCustomValidity('Enter a website such as example.com, or leave this blank.');
    }
  }

  function advance() {
    if (step === 0) {
      validateWebsite();
      if (!website.reportValidity() || !market.reportValidity()) return;
    }
    if (step < 2) display(step + 1);
  }

  website.addEventListener('input', () => website.setCustomValidity(''));
  market.addEventListener('change', () => editedMarket = true);
  message.addEventListener('input', () => editedMessage = true);
  services.forEach(box => box.addEventListener('change', () => {
    editedServices = true;
    for (const option of services) {
      if (option !== box && (box.value === 'not-sure' || option.value === 'not-sure')) option.checked = false;
    }
    updateSummary();
  }));

  next.addEventListener('click', advance);
  back.addEventListener('click', () => {
    if (step > 0 && !form.hasAttribute('aria-busy')) display(step - 1);
  });
  form.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing && step < 2 && event.target instanceof HTMLInputElement) {
      event.preventDefault();
      advance();
    }
  });
  // LeadTracking handles the final POST, errors, duplicate protection and accepted-only conversion.
  form.addEventListener('submit', event => {
    if (step < 2) {
      event.preventDefault();
      event.stopImmediatePropagation();
      advance();
    } else {
      updateSummary();
    }
  }, true);

  document.addEventListener('click', event => {
    if (!(event.target instanceof Element) || event.defaultPrevented || event.button ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest<HTMLAnchorElement>('a[data-seo-plan]');
    if (!link || link.target === '_blank' || link.hasAttribute('download') || link.origin !== location.origin ||
        !/^\/contact\/?$/.test(link.pathname)) return;
    event.preventDefault();
    if (dialog.open) return;
    const planner = link.closest<HTMLDialogElement>('dialog[open]');
    planner?.close();
    trigger = planner ? document.querySelector('.cl-primary[data-seo-plan]') : link;
    prefill(link);
    if (!form.hasAttribute('aria-busy')) display(step);
    dialog.showModal();
    panels[step].querySelector('h2')!.focus({preventScroll: true});
  });
  find('#popup-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (document.querySelector('dialog[open]')) return;
    const target = trigger?.getClientRects().length ? trigger : document.querySelector<HTMLElement>('#mobile-menu-toggle');
    target?.focus({preventScroll: true});
  });
  display(0);
}

const planDialog = document.querySelector<HTMLDialogElement>('#contact-popup-overlay');
if (planDialog) setupPlan(planDialog);
