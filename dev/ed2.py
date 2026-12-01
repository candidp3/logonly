# 사용: BK=백업.json python3 ed2.py ...  (백업 파일은 테스트용, 커밋 금지)
import json,sys
from playwright.sync_api import sync_playwright
port=int(sys.argv[1]);tag=sys.argv[2] if len(sys.argv)>2 else 'a'
ls=json.load(open(__import__('os').environ.get('BK','/tmp/bk/b.json')))['localStorage']
init="(()=>{if(localStorage.getItem('__seeded'))return;const d=%s;for(const k in d)localStorage.setItem(k,d[k]);localStorage.setItem('__seeded','1');})();"%json.dumps(ls)
states=[('check',None),('once',"rmPick('num');rmSub('once')"),('add',"rmPick('num');rmSub('add')"),('time',"rmPick('time')"),('memo',"rmPick('memo')")]
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome');ctx=b.new_context(viewport={'width':390,'height':2200},device_scale_factor=1.3);ctx.add_init_script(init)
  pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
  shots=[]
  for n,js in states:
    pg.goto(f'http://localhost:{port}/index.html');pg.wait_for_timeout(1200)
    pg.evaluate("window.__lgDirect=1;openRoutineModal(null,'evening');window.__lgDirect=0");pg.wait_for_timeout(400)
    if js:pg.evaluate(js);pg.wait_for_timeout(300)
    pg.evaluate("document.getElementById('rRecurrence').value='weekdays';document.getElementById('rRecurrence').dispatchEvent(new Event('change',{bubbles:true}))") if n=='check' else None
    pg.wait_for_timeout(200)
    el=pg.query_selector('#routineModal .lifeSheet') or pg.query_selector('#routineModal')
    f=f'e2_{tag}_{n}.png';el.screenshot(path=f);shots.append(f)
  pg.goto(f'http://localhost:{port}/index.html');pg.wait_for_timeout(1200)
  pg.evaluate("openRoutineModal(loadLifeRoutines().find(r=>r.block!=='free').id)");pg.wait_for_timeout(500)
  el=pg.query_selector('#routineModal .lifeSheet');f=f'e2_{tag}_edit.png';el.screenshot(path=f);shots.append(f)
  print(errs[:3]);b.close()
from PIL import Image
ims=[Image.open(f) for f in shots];h=max(i.height for i in ims)
o=Image.new('RGB',(sum(i.width for i in ims),h),'white');x=0
for i in ims:o.paste(i,(x,0));x+=i.width
o.resize((o.width*2//3,h*2//3)).save(f'e2all_{tag}.png')
