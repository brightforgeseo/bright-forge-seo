import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(process.cwd()+'/package.json');
const {JSDOM}=require('jsdom');
const source=n=>fs.readFileSync(`src/components/${n}.astro`,'utf8');
const script=s=>s.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1];
for(const store of ['sessionStorage','localStorage']) test(`CRO blocked ${store} getter must not break accepted-only form tracking`,async()=>{
 const d=new JSDOM('<form name="contact" data-lead-form="contact-page"><input type="hidden" name="form-name" value="contact"><button type="submit">Send</button></form>',{url:'https://brightforge.com.ph/contact/',runScripts:'outside-only',pretendToBeVisual:true});
 const w=d.window;
 Object.defineProperty(w,store,{get(){throw new w.DOMException('Storage denied','SecurityError');}});
 w.BFAttributionPrivacy={safeUrl:()=> 'https://brightforge.com.ph/contact/',safePath:()=>'/contact/',safeUtm:()=>''};
 const events=[];w.gtag=(...x)=>events.push(x);w.fetch=async()=>({ok:false});
 assert.doesNotThrow(()=>w.eval(script(source('LeadTracking'))));
 assert.ok(w.BFLeadTracking);
 w.document.querySelector('form').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
 await new Promise(r=>setImmediate(r));
 assert.equal(events.filter(e=>e[1]==='generate_lead').length,0);
 assert.match(w.document.querySelector('[role=alert]').textContent,/try again/);w.close();
});
test('CRO a closed planner tracks no lead until the visitor interacts with a form field', () => {
 const dom = new JSDOM(fs.readFileSync('dist/index.html', 'utf8'), {
  url:'https://brightforge.com.ph/', runScripts:'outside-only', pretendToBeVisual:true
 });
 const w = dom.window, d = w.document;
 const dialog = d.querySelector('dialog#contact-popup-overlay');
 assert.ok(dialog && !dialog.open);
 const events = [];
 w.gtag = (kind,name,data) => { if (kind === 'event') events.push([name,data.form_name]); };
 w.BFAttributionPrivacy = {safeUrl:()=>w.location.href, safePath:()=> '/', safeUtm:()=>''};
 w.eval(script(source('LeadTracking')));
 assert.equal(d.activeElement, d.body);
 assert.deepEqual(events, []);
 assert.equal(dialog.querySelector('[name=page_path]').value, '/');
 // Native modal behaviour and the old timer threshold are exercised in cro-edge-browser.py.
 dialog.open = true;
 dialog.querySelector('#popup-website').focus();
 dialog.querySelector('#popup-market').focus();
 assert.deepEqual(events, [['lead_form_start','popup-contact']]);
 dom.window.close();
});
