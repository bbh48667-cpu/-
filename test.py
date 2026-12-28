from playwright.sync_api import sync_playwright
from pathlib import Path
p=sync_playwright().start()
b=p.chromium.launch(channel='msedge')
page=b.new_page(viewport={'width':1440,'height':900})
page.on('pageerror',lambda err:print('ERROR',err,flush=True))
page.goto('http://127.0.0.1:5192/')
page.set_default_timeout(4500)
page.wait_for_timeout(500)

click=page.click
click('[data-sample="0"]')
page.wait_for_timeout(450)

import zipfile,struct,xml.etree.ElementTree as ET
for ext in ('PNG','SVG'):
 click('#export')
 page.select_option('#ext',ext)
 with page.expect_download(timeout=15000) as event:click('#download')
 with zipfile.ZipFile(event.value.path()) as z:
  for n,size in zip(z.namelist(),[(1080,1080),(1080,1920),(1920,800)],strict=True):
   raw=z.read(n)
   if ext=='PNG':
    assert struct.unpack('>II',raw[16:24])==size
   else:
    root=ET.fromstring(raw)
    assert b'data:image/png' in raw and b'<text' in raw
   print(n,len(raw))
click('[data-layer="title"]')
page.fill('#content','青柠一夏')
assert page.evaluate("project.boards.every(b=>b.layers.find(l=>l.id==='title').text==='青柠一夏')")
click('#undo')
click('#brand')
click('[data-art="茶壶"]')
assert page.evaluate("selected().type==='path'")
click('#save')
with page.expect_download() as e:click('#saveFile')
click('#home')
click('#blank')
click('#save')
page.set_input_files('#projectFile',e.value.path())
page.wait_for_selector('dialog',state='hidden')
assert page.evaluate("project.boards.length===3&&board().layers.at(-1).type==='path'")
click('#home')
click('[data-sample="3"]')
click('[data-layer="icon0"]')
click('#preview')
click('#close')
click('#home')
page.set_input_files('#photo','tea.png')
page.wait_for_function('!!pending')
click('#blank')
assert page.evaluate("board().layers.at(-1).asset==='upload'")
click('#export')
with page.expect_download(timeout=10000) as event:click('#download')
print('OK')
b.close()
