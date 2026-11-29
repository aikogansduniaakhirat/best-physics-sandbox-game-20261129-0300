from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
import threading, json, os, struct
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).parent.resolve()
os.chdir(ROOT)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT/'game')))
thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-dev-shm-usage'])
  page=browser.new_page(viewport={'width':1280,'height':800},device_scale_factor=1)
  errors=[];external=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.on('request',lambda r: external.append(r.url) if not r.url.startswith('http://127.0.0.1:') and not r.url.startswith('data:') else None)
  page.goto(f'http://127.0.0.1:{server.server_port}/');page.wait_for_function('window.lab')
  # Real keyboard and mouse: place, connect, anchor, grab, erase, persist, run/pause.
  page.mouse.click(90,398)
  page.keyboard.press('2');page.mouse.click(750,350)
  assert page.evaluate('lab.state.w.p.length')==5
  page.keyboard.press('7');page.mouse.click(750,350)
  assert page.evaluate('lab.state.w.p[4].fixed')
  page.keyboard.press('4');page.mouse.click(750,350);page.mouse.click(690,440)
  assert page.evaluate('lab.state.w.links.length')==4
  page.keyboard.press('1');page.mouse.move(750,350);page.mouse.down();page.mouse.move(770,360,steps=4);page.mouse.up()
  assert page.evaluate('lab.state.w.p[4].x')==770
  page.mouse.click(60,701);page.keyboard.press('8');page.mouse.click(770,360)
  assert page.evaluate('lab.state.w.p[4].removed')
  page.mouse.click(160,701);assert not page.evaluate('lab.state.w.p[4].removed')
  page.keyboard.press('Space');page.wait_for_timeout(150);page.keyboard.press('Space')
  assert page.evaluate('lab.state.w.time')>0 and not page.evaluate('lab.state.running')
  results={}
  for id in range(4):
   page.evaluate('(id)=>lab.select(id)',id)
   results[str(id)]=page.evaluate('lab.advance(1200)')
   assert results[str(id)]['finite']
  assert results['0']['breaks']>0
  assert results['1']['success'] and results['2']['success']
  page.evaluate('lab.select(0);lab.reinforce()');results['reinforced']=page.evaluate('lab.advance(1200)')
  assert results['reinforced']['breaks']==0 and results['reinforced']['success']
  screenshots=ROOT/'screenshots';screenshots.mkdir(exist_ok=True)
  shots=[('01-proof-collapse.png',0,False,135),('02-steel-proof.png',0,True,600),('03-rocket-flight.png',2,False,155),('04-parcel-delivered.png',1,False,430)]
  for name,id,strong,steps in shots:
   page.evaluate('(id)=>lab.select(id)',id)
   if strong:page.evaluate('lab.reinforce()')
   metrics=page.evaluate('(n)=>lab.advance(n)',steps)
   page.locator('canvas').screenshot(path=str(screenshots/name))
   data=(screenshots/name).read_bytes();width,height=struct.unpack('>II',data[16:24])
   assert (width,height)==(1280,800) and len(data)<=262144
   print(name,len(data),json.dumps(metrics))
  assert not errors,errors
  assert not external,external
  print('BROWSER PASS: editing, links, grab, anchor, erase, save/load, run/pause, all missions finite; no page errors or external requests.')
  print('RESULTS',json.dumps(results))
  browser.close()
finally:
 server.shutdown();server.server_close();thread.join()
