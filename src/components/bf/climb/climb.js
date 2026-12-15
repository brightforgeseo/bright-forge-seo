// One custom element per page. Keep listeners local to it and release audio on navigation.
class BrightForgeClimb extends HTMLElement {
  connectedCallback(){
    if(this.controller) return;
    const controller = this.controller = new AbortController();
    const {signal} = controller;
    const $ = selector => this.querySelector(selector);
    const all = selector => [...this.querySelectorAll(selector)];
    const icon = id => '<svg class="ic" aria-hidden="true"><use href="#climb-'+id+'"/></svg>';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const steps = JSON.parse(this.dataset.steps);
    const planner = $('#climb-planner');
    const review = this.dataset.review;
    const booking = 'https://calendly.com/ben-brightforgeseo/30min';
    const intro = $('.intro');
    const tour = $('.tour');
    const next = $('.next');
    const finish = $('.cl-finish');
    const action = $('.cl-primary[data-seo-plan], .cl-links a[href]');
    if(finish && action){
      finish.href=action.href;
      if(action.hasAttribute('data-seo-plan')) finish.setAttribute('data-seo-plan','');
      finish.textContent=action.textContent.trim();
    }
    const pins = all('.pin');
    let current = -1;
    function showStep(n,focus=false){
      current=n;
      const active=n>=0;
      $('.stage').classList.toggle('exploring',active);
      intro.hidden=active;
      tour.hidden=!active;
      $('.sky').setAttribute('aria-labelledby',active?'climb-step-title':$('h1').id);
      pins.forEach((pin,i)=>pin.setAttribute('aria-pressed',String(n===i)));
      if(!active){
        intro.classList.add('enter');
        if(focus) $('[data-tour]').focus({preventScroll:true});
        return;
      }
      const item=steps[n];
      $('.count').textContent=String(n+1).padStart(2,'0')+' / 04';
      const title=$('#climb-step-title');
      const punctuation=item.title.match(/[.!?]$/)?.[0];
      title.textContent=punctuation ? item.title.slice(0,-1) : item.title;
      const dot=document.createElement('span');
      dot.textContent=punctuation || '.';
      title.append(dot);
      $('.tour p').textContent=item.body;
      const dest=$('.cl-destination');
      dest.hidden=!item.href;
      if(item.href){dest.href=item.href;dest.textContent=item.cta;}
      const last=n===steps.length-1;
      const useLink=Boolean(last && finish && action);
      if(finish) finish.hidden=!useLink;
      next.hidden=useLink;
      next.textContent=last?'Restart tour':'Next step';
      if (!reduced.matches) $('.tour [aria-live]').animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});
      if(focus || useLink) title.focus({preventScroll:true});
      if(tour.getBoundingClientRect().top<95) $('.sky').scrollIntoView({block:'start'});
      chime(n);
    }
    $('[data-tour]').addEventListener('click',()=>showStep(0,true),{signal});
    pins.forEach((btn,n)=>btn.addEventListener('click',()=>showStep(n===current?-1:n),{signal}));
    $('.next').addEventListener('click',()=>{
      if(current<steps.length-1)showStep(current+1);
      else showStep(0,true);
    },{signal});
    $('.end').addEventListener('click',()=>showStep(-1,true),{signal});
    document.addEventListener('keydown', e=>{
      if(e.key==='Escape' && current>=0 && !document.querySelector('dialog[open]'))showStep(-1,true);
    },{signal});
    if (planner){
      $('.cl-close').addEventListener('click',()=>planner.close(),{signal});
      planner.addEventListener('click',e=>{
        const bounds=planner.getBoundingClientRect();
        if(e.target===planner && (e.clientX<bounds.left || e.clientX>bounds.right || e.clientY<bounds.top || e.clientY>bounds.bottom))planner.close();
      },{signal});
    }
    // Pointer depth in the sky, kept independent of the fixed trail targets.
    let pointerX=0,pointerY=0,ticking=false;
    function moveScenery(){
      ticking=false;
      if (reduced.matches) return;
      const offset=Math.min(window.scrollY,800);
      $('.sun').style.transform='translate3d('+(pointerX * -10)+'px,'+(pointerY * -7+offset*.12)+'px,0)';
      $('.flock').style.transform='translate3d('+(pointerX*21)+'px,'+(pointerY*16+offset*.2)+'px,0)';
    }
    function scheduleMove(){ if(!ticking){ ticking=true; requestAnimationFrame(moveScenery); } }
    $('.sky').addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse')return;
      pointerX=e.clientX/window.innerWidth-.5;
      pointerY=e.clientY/window.innerHeight-.5;
      scheduleMove();
    },{passive:true,signal});
    $('.sky').addEventListener('pointerleave',()=>{pointerX=pointerY=0;scheduleMove();},{signal});
    window.addEventListener('scroll',()=>{if(window.scrollY<1000)scheduleMove();},{passive:true,signal});

    // Ambient wind and soft tones are synthesised locally after the sound control is pressed.
    let audio, master, muted=true, fadeTimer;
    const sound = $('.audio-toggle');
    function makeWind(){
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audio=new Ctx();
      master=audio.createGain();
      master.gain.value=0;
      master.connect(audio.destination);
      const noise = audio.createBuffer(2,audio.sampleRate*7,audio.sampleRate);
      for (let c=0;c<2;c++){
        const values=noise.getChannelData(c);
        for (let i=0;i<values.length;i++) values[i]=Math.random()*2-1;
      }
      [ [320,0.48,.065,130],[930,.105,.12,360],[2600,.028,.18,450] ].forEach(([freq,volume,speed,depth])=>{
        const wind=audio.createBufferSource(), filter=audio.createBiquadFilter();
        const gain=audio.createGain(), drift=audio.createOscillator(), level=audio.createGain();
        wind.buffer=noise;
        wind.loop=true;
        gain.gain.value=volume;
        filter.type='bandpass'; filter.frequency.value=freq; filter.Q.value=.85;
        drift.frequency.value=speed; level.gain.value=depth;
        drift.connect(level).connect(filter.frequency);
        wind.connect(filter).connect(gain).connect(master);
        drift.start(); wind.start(0,Math.random()*6);
      });
    }
    function chime(n) {
      if (!audio||muted||audio.state!=='running')return;
      const at=audio.currentTime;
      const note=audio.createOscillator(), gain=audio.createGain();
      note.frequency.value=[329.63,392,493.88,659.25][n];
      gain.gain.setValueAtTime(0,at);
      gain.gain.linearRampToValueAtTime(.075,at+.04);
      gain.gain.exponentialRampToValueAtTime(.00001,at+2.6);
      note.connect(gain).connect(master);
      note.start();note.stop(at+2.7);
    }
    sound.addEventListener('click',async()=>{
      try {
        if (!audio)makeWind();
        clearTimeout(fadeTimer);
        muted=!muted;
        sound.setAttribute('aria-pressed',String(!muted));
        $('.sound-label').textContent=muted?'Sound off':'Sound on';
        if (!muted)await audio.resume();
        master.gain.cancelScheduledValues(audio.currentTime);
        master.gain.setTargetAtTime(muted?0:.46,audio.currentTime,.12);
        if (muted) fadeTimer=setTimeout(()=>audio.suspend(),650);
        else chime(Math.max(0,current));
      } catch {
        muted=true; sound.hidden=true;
        audio?.close();
      }
    },{signal});
    document.addEventListener('visibilitychange',()=>{
      if(audio&&!muted) document.hidden ? audio.suspend() : audio.resume();
    },{signal});

    this.release = () => {clearTimeout(fadeTimer);if(audio && audio.state!=='closed')audio.close();};
    if(!planner)return;
    // The plan uses an answer from each of three questions, with an outcome specific to the business.
    const questions=[
      {title:'What kind of business do you run?',options:['Service business','Online shop','Clinic or appointment-based business','B2B supplier or software company']},
      {title:'What’s the biggest challenge?',options:['Launching a new website','Getting more search traffic','Turning visits into customers','Recovering lost search traffic']},
      {title:'Where are your customers?',options:['One local area','Several towns or cities','Across one country','In multiple countries']}
    ];
    const diagnose=[
      ['Prepare for launch','List the pages customers need to find first. Link them from your main navigation, check they can be indexed and submit your sitemap through Google Search Console.'],
      ['Find a page with room to grow','In Search Console, filter to the last 90 days. Find a relevant search with plenty of impressions and few clicks. Check if the page title and opening lines answer that search.'],
      ['Test the path to a conversion','Open your busiest landing page on a phone. Complete the main action yourself, note each point of friction and check that analytics records the result exactly once.'],
      ['Locate the decline','Compare the last 28 days in Search Console with the previous period and the same dates last year. Find the pages that lost the most clicks. Check their indexing, redirects and recent edits.']
    ];
    const pages=[
      ['Improve a core service page','Explain who the service is for, how you price it and what happens after an inquiry. Place a short quote form beside a relevant example of your work.','qualified calls and quote requests from organic search'],
      ['Strengthen a product category','Group products by the features shoppers compare. Add concise buying advice and check that the best-selling products have working links, prices and availability.','purchases and order value from organic search'],
      ['Make booking straightforward','Give each core treatment or appointment type its own page. Include the practitioner, location, availability and a direct booking option that works on a phone.','completed bookings and appointment calls from organic search'],
      ['Build a decision page','Pick a common customer problem. Show how your offer solves it, include a verifiable application example and make it easy to request a quote or product demo.','qualified sales conversations from organic search']
    ];
    const reach=[
      ['Focus on local intent','Explain the area you serve on your priority page. If eligible, check the contact details, hours and landing page linked from your Google Business Profile.'],
      ['Separate genuine locations','Give each branch a useful page with its team, contact details, services and directions. For service areas, include local work examples instead of duplicating the same copy.'],
      ['Build national coverage','Compare how customers search for the same offer in different regions. Cover common variations on the most relevant page and link to it from related guides.'],
      ['Match each market','Start with the country that matters most. Check language, currency, availability and delivery details, then review how regional versions link to one another.']
    ];
    let answers=[], page=0;
    function planData(){
      const [business,challenge,area]=answers;
      return [diagnose[challenge],pages[business].slice(0,2),reach[area],['Measure the change','Record '+pages[business][2]+' now. After 30 days, review the same metric alongside clicks to the pages you changed.']];
    }
    const answerText=()=>questions.map((q,i)=>q.options[answers[i]]).join(' · ');
    const planText=()=>['My 30-day SEO plan | Bright Forge SEO',answerText(),...planData().map(([head,body],i)=>(i+1)+'. '+head+'\n'+body),'Discuss this plan with Ben at '+booking].join('\n\n');
    function renderPlan(){
      const result=page===questions.length;
      const content=$('#climb-plan-content');
      planner.classList.toggle('finished',result);
      if (!result) {
        const q=questions[page];
        content.innerHTML='<div class="cl-kicker">Your SEO plan</div>'+
          '<h2 id="climb-plan-title" tabindex="-1">'+q.title+'</h2>'+
          '<p>Three quick questions. Get your plan straight away.</p>'+
          '<div class="plan-options">'+q.options.map((option,i)=>'<button data-option="'+i+'" class="'+(answers[page]===i?'selected':'')+'">'+option+'</button>').join('')+'</div>'+
          '<div class="dialog-footer">'+(page>0?'<button data-back>Back</button>':'<span>No email needed</span>')+'<span class="mono">0'+(page+1)+' / 03</span></div>';
      } else {
        content.innerHTML='<div class="cl-kicker">Bright Forge SEO</div>'+
          '<h2 id="climb-plan-title" tabindex="-1">Your 30-day SEO plan<span>.</span></h2>'+
          '<p class="answer-summary">'+answerText()+'</p>'+
          '<ol class="priorities">'+planData().map(([title,copy])=>'<li><strong>'+title+'</strong>'+copy+'</li>').join('')+'</ol>'+
          '<div class="plan-actions"><a href="'+booking+'" class="cl-btn cl-dark" target="_blank" rel="noopener">'+icon('calendar')+'Book a call</a>'+
          '<button class="cl-btn copy-plan" aria-live="polite" data-copy>'+icon('duplicate')+'Copy plan</button></div>'+
          '<div class="plan-tools"><button data-edit>Edit answers</button><button data-save>Download plan (.txt)</button></div><a class="mt-5 inline-block font-semibold text-ember underline" data-analytics-event="hero_review_request" data-seo-plan href="'+review+'">Request a review from our team</a>';
      }
      planner.scrollTop=0;
      if (planner.open) $('#climb-plan-title').focus({preventScroll:true});
    }
    function openPlanner(){
      renderPlan();
      planner.showModal();
      $('#climb-plan-title').focus({preventScroll:true});
    }
    // The original instant planner is an optional, email-free route from Base camp.
    document.querySelector('#contact-popup-overlay [data-plan]')?.addEventListener('click', e=>{
      e.currentTarget.closest('dialog').close();
      openPlanner();
    },{signal});
    planner.addEventListener('click',async (e)=>{
      const btn=e.target.closest('button');
      if (!btn)return;
      if (btn.hasAttribute('data-option')) {
        answers[page]=Number(btn.dataset.option);
        page++;
        renderPlan();
      } else if (btn.hasAttribute('data-back')) {
        page--;renderPlan();
      } else if (btn.hasAttribute('data-edit')) {
        page=0;renderPlan();
      } else if (btn.hasAttribute('data-copy')) {
        try {
          await navigator.clipboard.writeText(planText());
          btn.innerHTML=icon('check')+'Copied';
          setTimeout(()=>btn.innerHTML=icon('duplicate')+'Copy plan',2300);
        } catch {
          let field=$('#manual-copy');
          if (!field) {
            field=document.createElement('textarea');
            field.id='manual-copy';
            field.setAttribute('aria-label','Select and copy your plan');
            field.readOnly=true;
            field.value=planText();
            $('.plan-actions').after(field);
          }
          field.focus();field.select();
          btn.textContent='Select and copy';
        }
      } else if (btn.hasAttribute('data-save')) {
        const file=new Blob([planText()],{type:'text/plain;charset=utf-8'});
        const link=document.createElement('a');
        link.href=URL.createObjectURL(file);
        link.download='Bright-Forge-SEO-plan.txt';
        document.body.append(link);link.click();link.remove();
        setTimeout(()=>URL.revokeObjectURL(link.href),10000);
      }
    },{signal});
  }
  disconnectedCallback(){
    this.controller?.abort();
    this.controller=undefined;
    this.release?.();
  }
}
if(!customElements.get('bf-climb'))customElements.define('bf-climb',BrightForgeClimb);

