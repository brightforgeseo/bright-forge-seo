const reader = document.querySelector('.bf-reader');
const one=(s,root=reader)=>root.querySelector(s);
const many=(s,root=reader)=>[...root.querySelectorAll(s)];
const byId=id=>reader.querySelector("#"+id);
let toastTimeout;
function say(msg){
  clearTimeout(toastTimeout);
  byId("toast").textContent=msg;
  toastTimeout=setTimeout(()=>byId("toast").textContent='',2800);
}
function read(key,def){
 try{return JSON.parse(localStorage.getItem(key))??def}catch{return def}
}
function save(key,value){
 try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}
}
if(document.querySelector('.bf-reader.journal')){
 const story=one('.story'),chapters=many('.story > .chapter, .story > #example'),links=many('.toc a'),bar=one('.meter div'),jump=byId('jump');
 let current=-1,frame=0;
 function track(){
  const rect=story.getBoundingClientRect();
  bar.style.width=Math.min(100,Math.max(0,(innerHeight*.24-rect.top)/(story.offsetHeight-innerHeight*.75)*100))+'%';
  let n=0;
  for(let i=0;i<chapters.length;i++)if(chapters[i].getBoundingClientRect().top<innerHeight*.33)n=i;
  if(n!==current){
   if(current>=0)links[current].removeAttribute('aria-current');
   current=n;
   links[n].setAttribute('aria-current','location');
   jump.value=chapters[n].id;
   let rail=one('.toc'),a=links[n];
   if(a.offsetTop+a.offsetHeight>rail.offsetTop+rail.clientHeight+rail.scrollTop||a.offsetTop<rail.offsetTop+rail.scrollTop)
    rail.scrollTop=a.offsetTop-rail.offsetTop-rail.clientHeight*.35;
  }
  frame=0;
 }
 const refresh=()=>{if(!frame)frame=requestAnimationFrame(track)};
 window.addEventListener('resize',refresh);
 window.addEventListener('scroll',refresh,{passive:true});
 document.fonts.ready.then(refresh);
 new ResizeObserver(refresh).observe(story);
 jump.onchange=()=>{location.hash=jump.value};
 const smaller=byId('dec'),larger=byId('inc'),scale=byId('amount'),resize=byId('resize'),panel=byId('sizer');
 let size=Number(read('bf-font-delta',0));
 function setSize(n){
  size=Math.min(5,Math.max(-2,n));
  let base=innerWidth<=720?17:19;
  story.style.setProperty('--body',((base+size)/16)+'rem');
  scale.textContent=base+size+' px';
  smaller.disabled=size<=-2;
  larger.disabled=size>=5;
  save('bf-font-delta',size);
 }
 setSize(size);window.addEventListener('resize',()=>setSize(size));
 smaller.onclick=()=>setSize(size-1);
 larger.onclick=()=>setSize(size+1);
 function showPanel(open){panel.hidden=!open;resize.setAttribute('aria-expanded',String(open))}
 resize.onclick=()=>showPanel(panel.hidden);
 document.addEventListener('click',e=>{if(!e.target.closest('#resize,#sizer'))showPanel(false)});
 const focus=byId('focus');
 focus.onclick=()=>{
   const anchor=many('.story h2,.story p').find(el=>el.getBoundingClientRect().bottom>0);
   const oldY=anchor?.getBoundingClientRect().top;
   const enabled=reader.classList.toggle('focused');
   focus.setAttribute('aria-pressed',String(enabled));
   focus.title=enabled?'Leave focus mode':'Focus mode';
   focus.setAttribute('aria-label',focus.title);
   if(enabled&&story.getBoundingClientRect().top>innerHeight*.28)(byId('article-reading')).scrollIntoView();
   else if(anchor&&oldY<innerHeight)window.scrollBy({top:anchor.getBoundingClientRect().top-oldY,behavior:'instant'});
   say(enabled?'Focus mode on':'Focus mode off');
 };
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
   if(!panel.hidden){showPanel(false);resize.focus()}
   else if(reader.classList.contains('focused'))focus.click();
  }
 });
 byId("copy").onclick=async()=>{
  const link=document.querySelector('link[rel=canonical]').href;
  try{await navigator.clipboard.writeText(link);say('Article link copied')}
  catch{window.prompt("Copy the article link",link)}
 };
 byId('print').onclick=()=>window.print();
}
let openForPrint=[];
window.addEventListener('beforeprint',()=>{openForPrint=many('.question:not([open])');openForPrint.forEach(el=>el.open=true)});
window.addEventListener('afterprint',()=>openForPrint.forEach(el=>el.open=false));

'use strict';
(()=>{
 const key='bf:saved:articles:v1',saved=()=>new Set(read(key,[]));
 const press=(el,on)=>el.setAttribute('aria-pressed',String(on));
 if(reader.matches('.shelf')){
  const search=byId('search'),topic=byId('topic'),only=byId('saved'),clear=byId('clear');
  const entries=many('#results .entry'),empty=byId('nomatch');
  function filter(){
   const bag=saved(),terms=search.value.trim().toLowerCase().split(/\s+/),limit=only.matches('[aria-pressed=true]');
   let count=0;
   for(const entry of entries){
    const visible=(!limit||bag.has(entry.pathname)) && (!topic.value||topic.value===entry.dataset.topic) && terms.every(w=>entry.dataset.text.includes(w));
    entry.hidden=!visible;
    if(visible)count++;
   }
   one('span',only).textContent=bag.size?' ('+bag.size+')':'';
   byId('total').textContent=count+(count===1?' article':' articles');
   clear.hidden=!search.value;empty.hidden=count>0;
   one('h2',empty).textContent=limit&&!bag.size?'Your reading list is empty':'No matching articles';
   one('p',empty).textContent=limit&&!bag.size?'Use the bookmark beside an article to save it in this browser.':'Try a different topic or a shorter search.';
  }
  only.onclick=()=>{press(only,only.getAttribute('aria-pressed')!=='true');filter()};
  search.oninput=topic.onchange=filter;
  clear.onclick=()=>{search.value='';filter();search.focus()};
  one('button',empty).onclick=()=>{press(only,false);topic.value=search.value='';filter();search.focus()};
  window.addEventListener('pageshow',filter);window.addEventListener('storage',filter);filter();return;
 }
 const bookmark=byId('bookmark');
 function mark(){
  const on=saved().has(location.pathname);
  press(bookmark,on);bookmark.title=on?'Remove bookmark':'Save article';
  bookmark.setAttribute('aria-label',bookmark.title);
 }
 bookmark.onclick=()=>{
  const bag=saved(),slug=location.pathname;
  bag.has(slug)?bag.delete(slug):bag.add(slug);
  say(save(key,[...bag])?bag.has(slug)?'Saved in this browser':'Bookmark removed':'Browser storage unavailable');mark();
 };
 window.addEventListener('pageshow',mark);window.addEventListener('storage',mark);mark();
 if(!byId('experience-data'))return;
 const data=JSON.parse(byId('experience-data').textContent),area=byId('experience');
 const esc=s=>String(s).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
 const fmt=x=>x.toLocaleString('en-GB');
 const note=(title,why,won=false)=>'<div class="insight'+(won?' won':'')+'"><strong>'+esc(title)+'</strong><p>'+esc(why)+'</p></div>';
 const slate=(label,text)=>'<div class="slate"><small>'+esc(label)+'</small><div>'+esc(text)+'</div></div>';
 const panel='<div class="answer" aria-live="polite" aria-atomic="true"></div>';
 function views(labels,draw,initial=0){
  area.innerHTML='<div class="views">'+labels.map(x=>'<button type="button" aria-pressed="false">'+esc(x)+'</button>').join('')+'</div>'+panel;
  const btns=many('.views button',area),out=one('.answer',area);
  function show(i){btns.forEach((b,j)=>press(b,i===j));out.innerHTML=draw(i)}
  btns.forEach((b,i)=>b.onclick=()=>show(i));show(initial);
 }
 function scene(text,i){
  const n=data.article, sample=esc(text);
  const frame=(title,body,kind='')=>'<div class="scene '+kind+'"><div class="scene-title">'+esc(title)+'</div>'+body+'</div>';
  if(n===26){
   return frame('Search preview',text.split('\n').map((t,j)=>'<div class="snippet"><small>ridge.example › trail › '+(j?'amihan-4':'tala-2')+'</small><div>'+esc(t)+'</div></div>').join(''));
  }
  if(n===32||n===40||n===78){
   const config=({
    32:[['Paid','Organic'],[[1200,600],[60,30],[12,18]]],
    40:[['Last month','This month'],[[3,3],[null,15],[3,9]]],
    78:[['Media','Management'],[[40000,10000],[50000,10000],[null,null]]]
   })[n],values=config[1][i];
   const rows=values.map((v,j)=>'<div>'+config[0][j]+'<b>'+(v===null?(n===40?'No data':'Unknown'):(n===78?'₱':'')+fmt(v))+'</b></div><span><i style="width:'+100*(v||0)/(n===40?15:Math.max(...values,1))+'%"></i></span>').join('');
   return '<div class="bars"><small class="bar-legend">'+esc(n===40?'Average position · lower is better':data.cases[i].label)+'</small>'+rows+'<p>'+sample+'</p></div>';
  }
  if(n===58||n===64)return frame('Search query','<div class="query"><svg class="ic" aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>'+sample+'</div>');
  if([44,56,86,13].includes(n)){
   const line=n===56?'<span>User-agent: *</span>\n':'';
   return frame(({44:'Request log',86:'Redirect trace',56:'robots.txt',13:'Initial page content'})[n],'<pre>'+line+sample.replaceAll('→','<b>→</b>')+'</pre>','trace');
  }
  if(n===55||n===81||n===69){
   return frame(({55:'Message to a customer',81:'Client report',69:'Customer feedback'})[n],'<div class="message">'+sample+'</div>','chat');
  }
  if([39,41,54,77].includes(n))return frame(({39:'Scope of work',41:'Change log',54:'Billing terms',77:'Website proposal'})[n],'<div class="paper-copy">'+sample+'</div>','paper');
  if(n===72||n===85||n===12||n===61||n===29||n===28||n===46||n===59||n===50){
   const title=({12:'Booking a repair',28:'Services',29:'Dining tables',46:'Laptop repairs',50:'Cebu branch',59:'Modular sofas',61:'Accounting services',72:'Further reading',85:'Can I keep my domain when I switch hosts?'})[n];
   return frame('Page preview','<div class="mini-copy"><b>'+esc(title)+'</b>'+sample+'</div>','screen');
  }
  return slate('What you see',text);
 }
 function examples(){
  views(data.cases.map(c=>c.label),i=>{
   const c=data.cases[i];
   return scene(c.evidence,i)+note(c.verdict,c.why);
  });
 }
 function rewrite(){
  views(['Original','Reworked'],i=>{
   const c=i?data.after:data.before;
   return scene(c.sample,i)+note(i?'What changed':'What gets in the way',c.why,!!i);
  });
 }
 function options(rows){
  area.innerHTML='<div class="decisions">'+rows.map((x,i)=>'<button type="button" aria-pressed="false"><span>'+String.fromCharCode(65+i)+'</span>'+esc(x.label)+'</button>').join('')+'</div>'+panel;
  return many('.decisions button',area);
 }
 function choice(){
  const btns=options(data.options);
  btns.forEach((b,i)=>b.onclick=()=>{
   const opt=data.options[i];
   btns.forEach((other,j)=>{press(other,i===j);other.classList.toggle('right',j===i&&opt.correct)});
   one('.answer',area).innerHTML=note(opt.correct?'That’s the move':'Think it through',opt.feedback,opt.correct);
  });
 }
 function sequence(){
  const order=Math.random()<.5?[1,2,0]:[2,0,1];
  let step=0;
  const btns=options(order.map(i=>data.steps[i])),buttons=one('.decisions',area);
  buttons.before(document.createElement('div'));const stage=area.firstChild;
  stage.className='stage';
  const label=()=>stage.textContent=step===3?'3 of 3 in order':'Choose step '+(step+1)+' of 3';
  label();
  btns.forEach((b,i)=>b.onclick=()=>{
   const pos=order[i],correct=pos===step;
   if(pos<step)return;
   btns.forEach(other=>{if(!other.disabled)press(other,other===b)});
   if(correct){
    b.classList.add('right');b.disabled=true;
    one('span',b).textContent=++step;
    if(step===1)buttons.prepend(b);else buttons.children[step-2].after(b);
    label();
    if(step<3)one('button:enabled',buttons).focus({preventScroll:true});
    else byId('restart').focus({preventScroll:true});
   }
   one('.answer',area).innerHTML=correct?note(step===3?'You’ve got the order':'Step '+step+' is in place',data.steps[pos].why,true):note('A little early. Here’s a clue',data.steps[step].why);
  });
 }
 function chart(){
  const points=[102,98,104,100,96,101,99,49,51,53,50,46,52,49];
  const series=[points,points.map(x=>x*20),[4.2,4.1,4.3,4.2,4.2,4.1,4.3,4.1,4.2,4.2,4.3,4.2,4.3,4.1]];
  const seen=new Set();
  const insights=[
   ['Half the clicks have gone','Open Impressions to find out whether the same number of people saw the result.'],
   ['The result appeared half as often','Both weeks earned a click for every 20 impressions. Check Position before you change the title.'],
   ['The average position barely moved','An average can hide losses on individual searches. Compare the same queries and pages across both weeks.']
  ];
  views(['Clicks','Impressions','Position'],i=>{
   seen.add(i);
   const vals=series[i],first=['700','14,000','4.2'][i],last=['350','7,000','4.2'][i];
   const xy=vals.map((v,j)=>[17+36*j,i===2?77+95*(v-4.2):155-1.2*v/(i===0?1:20)]);
   const path='M'+xy.map(p=>p.join(',')).join(' L');
   const svg='<svg viewBox="0 0 502 182" role="img" aria-label="'+esc(['Clicks','Impressions','Average position'][i]+' from '+first+' last week to '+last+' this week')+'"><g stroke="#ebeae3"><path d="M17 40H485M17 91H485M17 144H485"/></g><path d="M251 25V146" stroke="#acaaa4" stroke-dasharray="4 4"/><text x="260" y="22">Mon</text><text x="17" y="172">Last week</text><text x="485" y="172" text-anchor="end">This week</text><path d="'+path+' L485,144 H17 Z" fill="#ff7429" opacity=".075"/><path class="draw" d="'+path+'" pathLength="1" stroke="#e54909" stroke-width="3.5" stroke-linejoin="round" fill="none"/>'+xy.map(([x,y],j)=>'<circle cx="'+x+'" cy="'+y+'" r="4" stroke="#df4a13" stroke-width="2" fill="white"><title>Day '+(j+1)+' · '+fmt(vals[j])+'</title></circle>').join('')+'</svg>';
   return '<div class="diagram"><div><b>'+first+'</b><span>'+(i===2?'Steady':'−50%')+'</span><b>'+last+'</b></div>'+svg+'</div>'+
    (seen.size===3?note('Check demand and visibility first','Clicks and impressions halved together. The click-through rate held at 5% and average position stayed at 4.2. Compare the same queries year on year and check which pages lost visibility before rewriting anything.',true):note(...insights[i]));
  });
 }
 function slider(id,label,min,max,step,val){
  return '<label class="slide" for="'+id+'">'+esc(label)+'<output id="'+id+'-value" for="'+id+'"></output><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"></label>';
 }
 function leads(){
  area.innerHTML=slider('visits','Organic visits',500,4000,100,1500)+slider('rate','Enquiry rate',.2,4,.1,2)+'<div class="bars"><div>Last month <b>20</b></div><span><i></i></span><div>This month <b id="projected"></b></div><span><i></i></span></div>'+panel;
  const run=()=>{
   const v=+byId('visits').value,r=+byId('rate').value,n=Math.round(v*r/100);
   byId('visits-value').textContent=fmt(v);byId('rate-value').textContent=r.toFixed(1)+'%';
   byId('projected').textContent=n;
   many('.bars i',area).forEach((el,i)=>el.style.width=100*(i?n:20)/Math.max(n,20)+'%');
   one('.answer',area).innerHTML=note(n===20?'A tie at 20 enquiries':Math.abs(n-20)+(n>20?' more':' fewer')+(Math.abs(n-20)===1?' enquiry':' enquiries'),n>20&&v<2000?'You beat last month with fewer visits. Now check which enquiries turned into customers.':n<20&&v>2000?'More people arrived but fewer got in touch. Look at the searches bringing them in and what they saw on arrival.':'Multiply visits by the enquiry rate. Can you beat 20 enquiries with just 1,000 visits?',v<2000&&n>20);
  };
  many('input',area).forEach(el=>el.oninput=run);run();
 }
 function budget(){
  area.innerHTML=slider('fee','Monthly fee',5000,200000,5000,35000)+panel;
  const bands=[
   ['Freelancer','Which specific task will they deliver, and who will put the changes live?'],
   ['Small team','How much time goes into implementation once the monthly report is done?'],
   ['Coordinated team','Which technical fixes and content changes can the team actually ship together this month?'],
   ['Between the quoted bands','Ask for a breakdown of the extra development time or specialist work before comparing proposals.'],
   ['Large or multi-market programme','Who owns releases across the sites, and which markets get senior attention first?']
  ];
  const input=byId('fee');
  input.oninput=()=>{
   const fee=+input.value,band=fee<20000?0:fee<50000?1:fee<=120000?2:fee<150000?3:4;
   byId('fee-value').textContent='₱'+fmt(fee);
   one('.answer',area).innerHTML=slate('Over a year at the same fee','₱'+fmt(fee*12))+note(bands[band][0],bands[band][1]);
  };input.oninput();
 }
function shift() {
  if (shift.cancel) shift.cancel();
  area.innerHTML = `
    <div class="shift-demo">
      <div class="shift-controls">
        <button type="button" class="shift-run">Start test</button>
        <label class="shift-label"><input type="checkbox" role="switch" class="shift-reserve"><span aria-hidden="true"></span>Reserve image space</label>
      </div>
      <div class="shift-window" role="group" aria-label="Simulated article preview">
        <div class="shift-heading"><span>Field notes</span><span class="shift-phase">Image loaded</span></div>
        <strong class="shift-title">Sunrise on Mount Pulag</strong>
        <div class="shift-stage">
          <div class="shift-media" aria-hidden="true">
            <span>Reserved for image</span>
            <svg viewBox="0 0 620 108" width="620" height="108" preserveAspectRatio="xMidYMid slice" focusable="false">
              <rect fill="#ffead5" width="620" height="108"/>
              <circle fill="#ff6b2c" cx="349" cy="46" r="30"/>
              <path fill="#fffcf4" d="M98 38h127q-7-6-21-6t-17-4q-16-15-38-3t-23 6q-14-1-28 7M383 25h85q-4-5-15-5t-20-6q-15-5-26 6-14-1-24 5"/>
              <path fill="#f3b691" d="M0 30l54 17 47-9 52 11 35-8 52 16 16-2 32 9 42-13 13 3 51-18 20 5 65-15 59 21 82-16v77H0Z"/>
              <path fill="#d97b53" d="M0 44l42-12 55 14 17-1 65 23 25-5 33 8 41-7 32 11 50-5 76-26 15 2 54-17 39 8 29-10 47 13v68H0Z"/>
              <path fill="#fff7e7" d="M108 82q10-7 20-6t26-3 41 3q9 5 15 5 13-14 34-11t31 7q14-8 34-1t30 0q23-13 50-1l87 17H108Z"/>
              <path fill="#945442" d="M0 37l45 13 13-1 31 12 49 8 30-9 47 18 13-1 39 10 63-4 75-21 31 3 22-4 50 12 63-22 49 10v47H0Z"/>
              <path fill="#503b36" d="M0 62l48 4 39 12 10-2 19 7 31-6 55 10 18-2 39 13 59-4 36-10 22 4 68-9 45-20 20 2 49-18 10 2 52-17v80H0Z"/>
              <path fill="#2e2a27" d="M0 66l89 19 15-2 53 11 44 4 90 10H0ZM620 63L550 81l-16-2-39 9-21-2-87 22h233Z"/>
            </svg>
          </div>
          <button class="shift-open" type="button">Open article <span aria-hidden="true">→</span></button>
        </div>
      </div>
      <div role="status" aria-atomic="true" class="shift-report"></div>
    </div>`;
  const demo = one('.shift-demo', area);
  const reserve = one('.shift-reserve', demo);
  const run = one('.shift-run', demo);
  const open = one('.shift-open', demo);
  const phase = one('.shift-phase', demo);
  const report = one('.shift-report', demo);
  const stage = one('.shift-stage', demo);
  const media = one('.shift-media', demo);
  let timer, loading = false, opened = false, hasRun = false;
  shift.cancel = () => clearTimeout(timer);
  function describe(title, text) {
    report.innerHTML = '<strong>' + title + '</strong> ' + text;
  }
  function finish() {
    if (!demo.isConnected || !loading) return;
    clearTimeout(timer);
    loading = false;
    stage.removeAttribute('data-loading');
    phase.textContent = 'Image loaded';
    run.textContent = 'Replay test';
    const moved = reserve.checked ? 0 : media.offsetHeight;
    const advice = reserve.checked
      ? 'The browser can reserve space when it knows the image dimensions up front. The button stays put.'
      : 'The image took space the browser had left for the button. Switch on reserved space to compare.';
    describe((opened ? 'You got there first. ' : '') + 'Button movement · ' + moved + ' px', advice);
  }
  function begin() {
    clearTimeout(timer);
    hasRun = true;
    loading = true;
    opened = false;
    stage.toggleAttribute('data-reserved', reserve.checked);
    stage.setAttribute('data-loading', '');
    phase.textContent = 'Loading image…';
    run.textContent = 'Show image';
    const manual = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    describe('Try “Open article”.', manual ? 'Choose “Show image” when you’re ready to see the result.' : 'Watch the button when the image arrives.');
    if (!manual) timer = setTimeout(finish, 1700);
  }
  run.addEventListener('click', () => loading ? finish() : begin());
  reserve.addEventListener('change', begin);
  open.addEventListener('click', () => {
    if (loading) {
      opened = true;
      describe('Article opened.', 'Watch its original position when the image loads.');
    } else if (!hasRun) {
      describe('Article opened.', 'Now start the test to try again on a slower connection.');
    } else {
      const note = reserve.checked ? 'The button stayed where you expected it.' : 'The button moved down ' + media.offsetHeight + ' px. Reserving image space prevents this jump.';
      describe('Article opened.', note);
    }
  });
  stage.addEventListener('click', event => {
    if (!hasRun || loading || reserve.checked || open.contains(event.target)) return;
    const box = open.getBoundingClientRect();
    const y = event.clientY - box.top + media.offsetHeight;
    if (event.clientX >= box.left && event.clientX <= box.right && y >= 0 && y < box.height) describe('You hit the picture.', 'The button moved down ' + media.offsetHeight + ' px. Try the same tap with image space reserved.');
  });
  describe('Start the test', 'to simulate a slow image. This is a simulated article link.');
}

function audit() {
  const findings = [
    {
      count: 47, name: 'Broken internal links', action: 'Repair links',
      clue: 'All 47 point to archived press releases. The main menu, service pages and enquiry form still work.',
      result: 'Worth scheduling.', why: 'Find a relevant replacement for each dead link or remove it. First check which finding cuts off a route to new business.'
    },
    {
      count: 12, name: 'Duplicate meta descriptions', action: 'Rewrite snippets',
      clue: 'Twelve staff biographies share a description. Each profile has its own title and text, and all twelve appear in search.',
      result: 'A useful second pass.', why: 'Distinct descriptions can help readers pick a profile. They cannot bring an excluded enquiry page back into search.'
    },
    {
      count: 1, name: 'Page marked noindex', action: 'Remove noindex',
      clue: 'The main enquiry page inherited a staging rule during migration. It still accepts forms from direct visitors but has disappeared from search.',
      result: 'This gets the hour.', why: 'Have the developer remove the accidental noindex on the enquiry page. Check the live HTML and response headers, then request indexing and monitor its return.'
    }
  ];
  area.innerHTML = `
    <div class="audit-demo">
      <div class="audit-list">${findings.map(item => `
        <details>
          <summary>
            <span class="audit-count">${item.count}</span>
            <span>${item.name}</span>
            <span class="audit-reveal" aria-hidden="true"></span>
          </summary>
          <div class="audit-clue">${item.clue}</div>
        </details>`).join('')}
      </div>
      <strong class="audit-question" id="audit-question">Which fix gets the first hour?</strong>
      <div class="audit-actions" role="group" aria-labelledby="audit-question">
        ${findings.map(item => `<button type="button" aria-pressed="false">${item.action}</button>`).join('')}
      </div>
      <div class="audit-report" role="status" aria-atomic="true"></div>
    </div>`;
  const demo = one('.audit-demo', area);
  const buttons = many('.audit-actions button', demo);
  const feedback = one('.audit-report', demo);
  buttons.forEach((button, i) => {
    button.addEventListener('click', () => {
      buttons.forEach(node => node.setAttribute('aria-pressed', String(button === node)));
      const item = findings[i];
      feedback.innerHTML = '<strong>' + item.result + '</strong> ' + item.why;
    });
  });
}
function triPath(urls) {
  return '<ol class="path-demo" aria-label="Server responses in order">' + urls.map((url, i) => {
    const end = i === urls.length - 1;
    return '<li><span>' + (end ? '200' : '301') + '</span><div><code>' + esc(url) + '</code><small>' +
      (end ? 'Page loads' : 'Permanent redirect') + '</small></div></li>';
  }).join('') + '</ol>';
}

function host() {
  const home = 'https://example.com/';
  const urls = ['http://example.com/', 'https://www.example.com/', home];
  return views(['HTTP', 'HTTPS with www', 'HTTPS without www'], i => {
    const main = i === 2;
    const result = [
      ['One hop to HTTPS', 'Send visitors straight to the secure homepage. Use the HTTPS address in your internal links too.'],
      ['One hop to the chosen host', 'Both addresses are secure. The redirect brings visitors and search engines to the same version of the homepage.'],
      ['This is the page to index', 'Return 200, point the canonical tag to this same URL and include it in the sitemap.']
    ][i];
    return triPath(main ? [home] : [urls[i], home]) + note(result[0], result[1], main);
  });
}

function route() {
  const old = 'old.example/seo-audits/';
  const target = 'new.example/seo-audits/';
  const paths = [[old, 'new.example/'], [old, 'new.example/audits/', target], [old, target]];
  return views(['Homepage', 'Via another URL', 'Same service'], i => {
    const result = [
      ['The visitor has to search again', 'The homepage loads, but someone looking for an SEO audit still has to find the service they clicked on.'],
      ['Two redirects to reach the service', 'The visitor gets there. Skip the middle address by pointing the old URL straight to the final page.'],
      ['One redirect, same service', 'Visitors land on the audit page they expected. Record this pair of URLs in your migration plan.']
    ][i];
    return triPath(paths[i]) + note(result[0], result[1], i === 2);
  });
}

function platform() {
  const days = [
    ['Correct a published article', 'Edit the post and press Update in the dashboard.', 'Without a CMS, someone needs to edit the source file and deploy the change.', 'WordPress suits independent editors', 'Writers can make routine changes without waiting for a developer.'],
    ['Launch a fast landing page', 'Choose a lightweight theme and check which scripts the plugins load.', 'Send the page as HTML and add JavaScript just where readers interact.', 'Astro gives developers a head start', 'A team that can maintain the build can keep the amount of JavaScript small.'],
    ['Hand a new template to writers', 'Developers set up the layout. Writers add articles in the block editor.', 'Developers can connect a CMS so writers can publish without touching code.', 'Try a real handover', 'Ask an editor to preview, publish and correct one article. See where they need a developer.']
  ];
  return views(['Editors', 'Developers', 'Mixed team'], i => {
    const [task, wp, astro, title, why] = days[i];
    const card = (name, detail, pick) => '<div' + (pick ? ' class="selected"' : '') + '><strong>' +
      esc(name) + '</strong><p>' + esc(detail) + '</p></div>';
    return '<div class="platform-demo"><b>' + esc(task) + '</b>' + card('WordPress', wp, i === 0) +
      card('Astro', astro, i === 1) + '</div>' + note(title, why, i !== 2);
  });
}
 const mount={choice,'switch':examples,rewrite,sequence,chart,budget,leads,host,platform,route,shift,audit}[data.type];
 mount();
 byId('restart').onclick=()=>{mount();say('Example reset')};
})();
