"""Prueba con un perfil de navegador nuevo y datos exclusivamente ficticios."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from threading import Thread
import json
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
key="duel-companion-state-v1"
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(args=['--no-sandbox'])
  ctx=browser.new_context(viewport={'width':390,'height':844},accept_downloads=True)
  page=ctx.new_page()
  page.goto(f'http://127.0.0.1:{server.server_port}/')
  page.locator("#save-status").first.wait_for()
  page.wait_for_function('key=>localStorage.getItem(key)!==null',arg=key)
  page.locator('#export-duel-backup').evaluate("e=>e.closest('details').open=true")
  with page.expect_download() as info:
   page.locator('#export-duel-backup').click()
  backup=json.loads(info.value.path().read_text(encoding='utf-8'))
  assert backup['format']=="duel-companion-backup" and backup['version']==1
  assert backup["state"]
  old=json.loads(page.evaluate('key=>localStorage.getItem(key)',key))
  def upload(obj):
   page.locator('#duel-backup-file').set_input_files({'name':'test.json','mimeType':'application/json','buffer':json.dumps(obj).encode()})
  upload({'format':'invalid','version':1})
  expect(page.locator('#duel-backup-status')).to_contain_text("No se pudo importar")
  assert json.loads(page.evaluate('key=>localStorage.getItem(key)',key)) == old
  backup['state']['players'][0]['lp'] = 1234
  backup['state']['turn']['firstPlayerIndex'] = 1
  backup['state']['turn']['currentPlayerIndex'] = 0
  upload(backup)
  page.locator('#pwa-dialog-cancel').click()
  assert json.loads(page.evaluate('key=>localStorage.getItem(key)',key)) == old
  upload(backup)
  page.locator('#pwa-dialog-accept').click()
  page.wait_for_function("key=>!!localStorage.getItem(key)",arg=key)
  expect(page.locator('#duel-backup-status')).to_contain_text("Duelo importado")
  state=json.loads(page.evaluate('key=>localStorage.getItem(key)',key))
  assert state['players'][0]['lp'] == 1234 and state['turn']['currentPlayerIndex'] == 0,state
  page.reload()
  page.wait_for_function('key=>localStorage.getItem(key)!==null',arg=key)
  state=json.loads(page.evaluate('key=>localStorage.getItem(key)',key))
  assert state['players'][0]['lp'] == 1234 and state['turn']['currentPlayerIndex'] == 0,state
  browser.close()
finally:
 server.shutdown()
print('OK: exportación, rechazo de copia inválida, cancelación, importación y recuperación tras recargar.')
