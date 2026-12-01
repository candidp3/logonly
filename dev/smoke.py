# 사용: BK=백업.json python3 smoke.py ...  (백업 파일은 테스트용, 커밋 금지)
import json
from playwright.sync_api import sync_playwright
ls=json.load(open(__import__('os').environ.get('BK','/tmp/bk/b.json')))['localStorage']
init="(()=>{if(localStorage.getItem('__seeded'))return;const d=%s;for(const k in d)localStorage.setItem(k,d[k]);localStorage.setItem('__seeded','1');})();"%json.dumps(ls)
steps=[("today","lifeNavigate('today')"),("calendar","lifeNavigate('calendar')"),("calDay","calendarSelectedKey='2026-11-29';renderLifeCalendar();renderCalendarDetail('2026-11-29')"),
("search","calendarSearchText='프리';renderCalendarSearchResults()"),("hobby","lifeNavigate('hobby')"),("hobbyCol","hbTab('col')"),("books","lifeNavigate('books')"),
("record","lifeNavigate('record')"),("settings","lifeNavigate('backup')"),
("rtEdit","lifeNavigate('today');openRoutineModal(loadLifeRoutines().find(r=>r.block!=='free').id)"),("ftEdit","openRoutineModal(loadLifeRoutines().find(r=>r.block==='free').id)"),
("qlEdit","openOneOffRecordEditor(loadOneOffDefinitions()[0].id)"),("dcEdit","openDailyCareItemEditor(loadDailyCareDefinitions()[0].id)"),
("rtTap","handleRoutineRowTap(null,loadLifeRoutines().find(r=>r.block!=='free').id)"),("ftTap","handleRoutineRowTap(null,'free_read')"),
("qlTap","openOneOffQuick(loadOneOffDefinitions()[0].id)"),("snack","openSnackRecord()"),("note","typeof openDailyNote==='function'&&openDailyNote()"),
("pj","typeof openProject==='function'&&openProject(null)"),("graph","lifeNavigate('record')")]
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
  for port in [8771,8772]:
    ctx=b.new_context(viewport={'width':390,'height':844});ctx.add_init_script(init)
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    pg.goto(f'http://localhost:{port}/index.html');pg.wait_for_timeout(2000)
    bad=[]
    for n,js in steps:
      before=len(errs)
      try:pg.evaluate("document.querySelectorAll('.lifeModal,.modal,.routineActionOverlay').forEach(m=>m.classList.add('hide'))");pg.evaluate(js);pg.wait_for_timeout(350)
      except Exception as e:bad.append((n,str(e)[:120]))
      if len(errs)>before:bad.append((n,errs[before:]))
    print(port,'OK' if not bad else bad)
    ctx.close()
  b.close()
