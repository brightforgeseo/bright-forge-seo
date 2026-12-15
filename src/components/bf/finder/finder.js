function mountFinder(host) {
  const $ = selector => host.querySelector(selector);
  const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const entries = new Map(Array.from(host.querySelectorAll('.directory li'), li => {
    const link = li.querySelector('a');
    return [link.getAttribute('href'), { name: escape(link.textContent.trim()), body: escape(li.querySelector('p').textContent.trim()) }];
  }));
  const services = JSON.parse($('script[type="application/json"]').textContent).map(service => ({
    ...service, ...entries.get(service.href),
    best: escape(service.best), deliver: escape(service.deliver), short: escape(service.short),
    stops: service.stops.map(stop => ({ title: escape(stop.title), label: escape(stop.label), body: escape(stop.body) }))
  }));
  const glyphs = {
    mountain: 'M2 19 9 5l3.2 6.5L15.5 7 22 19zM6.5 10l2.4 2.3L11 10m1.2 1.5 2.3 4.3',
    compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-5-5-3.1 6.9L7 17l3.1-6.9Z',
    split: 'M3 5h6v14H3zM15 5h6v14h-6zM12 2v20',
    tech: 'm7 7-5 5 5 5m10-10 5 5-5 5m-3-14-4 18',
    audit: 'M14 20H5V3h11l3 3v4M8 8h6m-6 4h3m8 3a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Zm-1 2.5 3 3',
    link: 'm10 7 3-3a5 5 0 0 1 7 7l-3 3m-3 3-3 3a5 5 0 0 1-7-7l3-3m1 6 8-8',
    pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    pen: 'm4 16 13-13 4 4-13 13-6 2zM14 6l4 4M13 21h8',
    page: 'M3 4h18v16H3zM3 9h18M6 6.5h.1M9 6.5h.1M7 13h10m-10 3h6',
    search: 'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6M7.5 12v-1m3 1V8m3 4v-2',
    move: 'M3 8h18l-4-4m4 12H3l4 4',
    team: 'M13 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 20a7 6 0 0 1 14 0m1-16a4 4 0 0 1 0 8m1 3q4 1 4 5',
    ai: 'M10 3q.6 8.5 8 9-7.4.5-8 9-.6-8.5-8-9 7.4-.5 8-9Zm9-1v6m-3-3h6m-3 11v4m-2-2h4',
    bag: 'M4 8h16l1 13H3zM8 10V6a4 4 0 0 1 8 0v4',
    layers: 'm2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
    down: 'm6 9 6 6 6-6',
    flag: 'M5 22V3q3-2 7 0t8 0v10q-4 2-8 0t-7 0',
    tick: 'm5 12 4.5 4.5L19 7',
    retry: 'M3.5 11A8.5 8.5 0 1 1 6 18M3.5 5.5V11H9',
    goal: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-5 0a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 12h.01'
  };
  // Same order as choices in ServiceFinder.astro.
  const glyphKey = ['tech', 'audit', 'link', 'pin', 'pen', 'page', 'search', 'move', 'team', 'ai', 'bag', 'layers'];
  const icon = key => `<svg viewBox="0 0 24 24" class="ico" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${glyphs[key]}"/></svg>`;
  host.querySelectorAll('[data-icon]').forEach(i => i.innerHTML = icon(i.dataset.icon));
  const intro = {
    explore: 'Choose a service, then tap the markers on the mountain to explore each step.',
    match: 'Answer two questions to find a starting point for your site.',
    compare: 'Pick two services to see what each covers and which one fits your situation.'
  };
  const groups = [
    { name: 'Find out why traffic fell', icon: 'audit', choices: [
        ['We don’t know what changed', 1], ['Important pages are missing from Google', 0], ['Traffic dropped after we moved the site', 7]
      ] },
    { name: 'Reach more customers', icon: 'goal', choices: [
        ['We want more local calls and inquiries', 3], ['We need shoppers to find our products', 10], ['We want to know how AI tools describe us', 9], ['We need relevant websites to link to us', 2]
      ] },
    { name: 'Improve our content', icon: 'pen', choices: [
        ['We need to know what people search for', 6], ['We need new pages or guides', 4], ['We want to improve pages we already have', 5]
      ] },
    { name: 'Launch or rebuild a site', icon: 'page', choices: [
        ['We’re moving domains, platforms or URLs', 7], ['We’re planning pages for a new site', 6], ['We need help with speed and crawl issues', 0]
      ] },
    { name: 'Get ongoing SEO support', icon: 'team', choices: [
        ['We need a team to manage our SEO', 11], ['We need work delivered under our agency brand', 8], ['We want a one-off assessment first', 1]
      ] }
  ];
  const state = { service: 0, step: 0, group: null, result: null, pair: [1, 0], compareSteps: false };
  const main = $('.finder-content');
  const link = (s, label, cls = 'finder-primary') => `<a class="${cls}" href="${s.href}" aria-label="${label}, ${s.name}">${label}</a>`;
  function picker(i, action, label) {
    return `<label class="picker">${icon(glyphKey[i])}<span aria-hidden="true" class="choice-text">${services[i].short}</span><select data-pick="${action}" aria-label="${label}">${services.map((s, n) => `<option value="${n}" ${n === i ? 'selected' : ''}>${s.short}</option>`).join('')}</select>${icon('down')}</label>`;
  }
  function mountain(i, interactive = false) {
    const s = services[i];
    return `<div class="mount-range">
   <div class="sun" style="${s.scene.sun}"></div>
   <img alt="" loading="lazy" decoding="async" src="${s.scene.src}" width="1320" height="880" draggable="false"/>
   ${interactive ? `<svg class="track" aria-hidden="true" viewBox="0 0 1536 1024" fill="none">
   <path d="${s.scene.path}" stroke="white" stroke-width="12" opacity=".9"/>
   <path d="${s.scene.path}" stroke="#ed4b16" stroke-width="6" stroke-dasharray="11 12" stroke-linecap="round"/>
   <path d="${s.scene.path}" stroke="#ff501c" stroke-width="7.5" stroke-linecap="round" class="path-progress"/>
   </svg>` : ''}
   ${interactive ? s.scene.points.map(([x, y], n) => `<button type="button" class="finder-pin" data-step="${n}" style="left:${x / 15.36}%;top:${y / 10.24}%" title="${s.stops[n].label}" aria-label="Step ${n + 1} of 4, ${s.stops[n].label}"><span>${n === 3 ? icon('flag') : n + 1}</span></button>`).join('') : ''}
 </div>`;
  }
  function showExplorer() {
    main.innerHTML = `<div class="explorer">
 <div class="choices">
   <div class="service-grid" role="group" aria-label="Choose a service">
  ${services.map((s, i) => `<button type="button" class="service" data-service="${i}" title="${s.name}">${icon(glyphKey[i])}<span>${s.short}</span></button>`).join('')}
   </div>
   <div class="mobile-picker">${picker(state.service, 'service', 'Choose a service')}</div>
   <div class="assist">${icon('compass')}<span>Not sure where to start?</span> <button type="button" data-action="match">Find my match</button></div>
 </div>
 <article class="feature"></article>
 </div>`;
    showService();
  }
  function showService() {
    const s = services[state.service];
    host.querySelectorAll('[data-service]').forEach(el => el.setAttribute('aria-pressed', String(+el.dataset.service === state.service)));
    const select = $('[data-pick=service]');
    select.value = state.service;
    select.parentNode.querySelector('svg').outerHTML = icon(glyphKey[state.service]);
    $('.feature').innerHTML = `<div class="scene">
   <div class="scene-copy" aria-live="polite">
   <h3>${s.name}</h3>
   <p>${s.body}</p>
   ${link(s, 'View service', 'plain-link')}
   </div>
   ${mountain(state.service, true)}
 </div>
 <div class="finder-caption">
  <div class="stop" role="status" aria-atomic="true"></div>
  <div class="finder-controls"><div class="segments">${s.stops.map((stop, i) => `<button type="button" data-stop="${i}" aria-label="Show ${stop.label}"></button>`).join('')}</div><button type="button" class="step-next" data-action="next"></button></div>
 </div>`;
    const route = $('.path-progress'), len = route.getTotalLength();
    route.style.strokeDasharray = len + ' ' + len;
    route.style.strokeDashoffset = len;
    route.dataset.length = len;
    // The path passes through the four coordinates. Derive progress from distance along it.
    if (!s.lengths) {
      const samples = Array.from({ length: 129 }, (_, j) => route.getPointAtLength(len * j / 128));
      s.lengths = s.scene.points.map(([x, y]) => {
        let best = Infinity, distance = 0;
        samples.forEach((p, j) => {
          const gap = (p.x - x) ** 2 + (p.y - y) ** 2;
          if (gap < best) {
            best = gap;
            distance = len * j / 128;
          }
        });
        return distance;
      });
    }
    state.lengths = s.lengths;
    showStep();
  }
  function showStep() {
    const k = state.step, s = services[state.service], step = s.stops[k];
    const p = $('.path-progress');
    p.style.strokeDashoffset = Number(p.dataset.length) - state.lengths[k];
    host.querySelectorAll('[data-step]').forEach((el, i) => {
      el.setAttribute('aria-pressed', String(i === k));
      el.classList.toggle('past', i < k);
    });
    host.querySelectorAll('[data-stop]').forEach((el, i) => {
      el.classList.toggle('complete', i <= k);
      el.setAttribute('aria-pressed', String(i === k));
    });
    $('.stop').innerHTML = `<div class="step-title"><span class="mono">Step ${k + 1} / 4</span><h3>${step.title}</h3></div><p>${step.body}</p>`;
    $('.step-next').textContent = k === 3 ? 'Restart climb' : 'Next step';
  }
  function chooseService(i) {
    state.service = i;
    state.step = 0;
    showService();
  }
  function quiz() {
    const g = groups[state.group], s = services[state.result], finished = !!s;
    const buttons = g ? g.choices.map(([label, i]) => [label, glyphKey[i], i]) : groups.map((o, i) => [o.name, o.icon, i]);
    const question = g ? 'Which sounds most like your situation?' : 'What would you like to do?';
    main.innerHTML = `<div class="matcher ${finished ? 'matched' : ''}">
  <div class="quiz-text">
  <p class="quiz-meter mono">${finished ? icon('tick') + ' Your match' : g ? 'Question 2 of 2' : 'Question 1 of 2'}</p>
  <h3 tabindex="-1" id="finder-question">${finished ? s.short : question}</h3>
  ${finished ? `<p class="rationale">${s.best}</p>` : ''}
  <div class="mini-range">${mountain(finished ? state.result : [1, 3, 4, 7, 8][state.group] ?? 1)}</div>
  </div>
  <div class="quiz-side">
  ${finished ? `<p class="finder-kicker">What you get</p><h3>${s.deliver}</h3>
  <p>${s.body}</p><div class="action-row">${link(s, 'View service')}<button type="button" class="finder-secondary" data-action="climb">Explore this climb</button></div>`
      : `<div class="options" role="group" aria-labelledby="finder-question">${buttons.map(([label, key, i]) => `<button type="button" class="option" data-${g ? 'answer' : 'group'}="${i}">${icon(key)}<span>${label}</span><i aria-hidden="true"></i></button>`).join('')}</div>`}
  ${g ? `<div class="quiz-nav"><button type="button" class="text-action" data-action="back">Back</button><button type="button" class="text-action" data-action="reset">${icon('retry')}Start again</button></div>` : ''}
  </div>
 </div>`;
  }
  function compare() {
    const pair = state.pair.map(i => services[i]);
    const cell = (s, j) => `<div class="compare-head">
   <div class="mount-banner">${mountain(state.pair[j])}</div>
   ${picker(state.pair[j], 'pair' + j, j ? 'Second service' : 'First service')}
 </div>`;
    const row = (key, label) => `<div class="compare-row"><h3 class="mono">${label}</h3>${pair.map(s => `<p>${s[key]}</p>`).join('')}</div>`;
    main.innerHTML = `<div class="comparison">
  <div class="comp-top">${pair.map(cell).join('')}</div>
  ${row('best', 'Best for')}${row('deliver', 'Main outcome')}${row('body', 'What’s included')}
  <details ${state.compareSteps ? 'open' : ''}><summary>Compare all four steps<span aria-hidden="true">${icon('down')}</span></summary>
  ${[0, 1, 2, 3].map(k => `<div class="compare-row"><h3 class="mono">Step ${k + 1}</h3>${pair.map(s => `<p><strong>${s.stops[k].title}</strong>${s.stops[k].body}</p>`).join('')}</div>`).join('')}</details>
  <div class="compare-actions">${pair.map(s => link(s, `View ${s.short}`)).join('')}</div>
 </div>`;
  }
  function render(view) {
    host.querySelectorAll('[data-screen]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.screen === view));
    });
    $('.finder-intro').textContent = intro[view];
    if ($('.comparison details'))
      state.compareSteps = $('.comparison details').open;
    if (view === 'match')
      quiz();
    else if (view === 'compare')
      compare();
    else
      showExplorer();
  }
  function showMode(mode, scroll = false) {
    render(mode);
    if (scroll) {
      host.querySelector('[data-screen="' + mode + '"]').focus({ preventScroll: true });
      $('.finder-tabs').scrollIntoView({ block: 'start' });
    }
  }
  function openQuiz() { quiz(); $('#finder-question').focus({ preventScroll: true }); if (matchMedia('(max-width:760px)').matches)
    main.scrollIntoView({ block: 'start' }); }
  main.addEventListener('click', event => {
    const target = event.target.closest('button');
    if (!target)
      return;
    const { service, step, stop, group, answer, action } = target.dataset;
    if (service != null)
      chooseService(+service);
    if (step != null || stop != null || action === 'next') {
      state.step = action === 'next' ? (state.step + 1) % 4 : Number(step ?? stop);
      showStep();
      if (step != null && matchMedia('(max-width: 610px)').matches) {
        const summary = $('.finder-caption');
        if (summary.getBoundingClientRect().bottom > innerHeight - 82)
          summary.scrollIntoView({ block: 'end' });
      }
    }
    if (group != null) {
      state.group = +group;
      openQuiz();
    }
    if (answer != null) {
      state.result = +answer;
      openQuiz();
    }
    if (action === 'reset' || action === 'back') {
      if (action === 'reset' || state.result === null)
        state.group = null;
      state.result = null;
      openQuiz();
    }
    if (action === 'match')
      showMode('match', true);
    if (action === 'climb') {
      state.service = state.result;
      state.step = 0;
      showMode('explore', true);
    }
  });
  main.addEventListener('change', event => {
    const key = event.target.dataset.pick, selected = +event.target.value;
    if (key === 'service')
      chooseService(selected);
    if (key?.startsWith('pair')) {
      const idx = Number(key.at(-1));
      if (state.pair[1 - idx] === selected)
        state.pair.reverse();
      else
        state.pair[idx] = selected;
      state.compareSteps = $('.comparison details').open;
      compare();
      $(`[data-pick="${key}"]`).focus({ preventScroll: true });
    }
  });
  $('.finder-tabs').addEventListener('click', event => {
    const trigger = event.target.closest('[data-screen]');
    if (trigger)
      showMode(trigger.dataset.screen);
  });
  // Keep all links usable if enhancement fails or JavaScript is unavailable.
  main.hidden = false;
  try {
    render('explore');
  }
  catch (error) {
    main.hidden = true;
    throw error;
  }
  $('.directory').open = false;
  $('.finder-tabs').hidden = false;
  $('.finder-intro').hidden = false;
}
class ServiceFinder extends HTMLElement {
  connectedCallback() {
    if (this.dataset.ready)
      return;
    mountFinder(this);
    this.dataset.ready = 'true';
  }
}
if (!customElements.get('bf-service-finder'))
  customElements.define('bf-service-finder', ServiceFinder);
