"""Browser regression for denied storage getters and user-triggered modal focus."""
import os
import sys
from playwright.sync_api import sync_playwright,expect
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8786'
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path=os.getenv('CHROMIUM_PATH'))
 for store in ['sessionStorage','localStorage']:
  c=b.new_context();c.add_init_script(f"Object.defineProperty(window,'{store}',{{get(){{throw new DOMException('blocked','SecurityError')}}}})")
  c.route('**/*',lambda r:r.continue_() if r.request.method=='GET' and r.request.url.startswith(BASE) else r.abort())
  q=c.new_page();errors=[];q.on('pageerror',lambda e:errors.append(str(e)));q.goto(BASE+'/contact/',wait_until='load')
  assert q.evaluate('!!window.BFLeadTracking'),(store,errors)
  assert not errors,(store,errors)
  print(store,'PASS');c.close()
 c=b.new_context()
 c.route('**/*',lambda r:r.continue_() if r.request.method=='GET' and r.request.url.startswith(BASE) else r.abort())
 q=c.new_page()
 q.clock.install()
 q.goto(BASE+'/',wait_until='load')
 dialog=q.locator('dialog#contact-popup-overlay')
 trigger=q.locator('.sm-review[data-seo-plan]')
 expect(dialog).to_have_count(1)
 assert q.evaluate('document.activeElement===document.body')
 q.clock.fast_forward(60000)
 expect(dialog).to_be_hidden()
 assert q.evaluate('document.activeElement===document.body')
 trigger.click()
 expect(dialog).to_be_visible()
 assert dialog.evaluate('el => el.contains(document.activeElement)')
 q.keyboard.press('Escape')
 expect(dialog).to_be_hidden()
 expect(trigger).to_be_focused()
 assert q.evaluate('!document.body.hasAttribute("tabindex")')
 print('click-only popup and focus restoration PASS');b.close()
