/* ===== 캘린더 영역 (2026-12-02 모음) — a.js 보다 먼저 불러옴
   renderLifeCalendar  : 달력 칸 그리기 (기본) + 단계(표시 덧칠: 생리 · 검색 · 프로젝트 · 오늘 칩 · 루틴 색 점 · 프리타임 색 · 쉬는 날 · 일정)
   renderCalendarDetail: 고른 날 아래 상세 (기본) + 단계(생리 카드 · 독서 · 숨참기 · QUICK LOG · 사진 · 프로젝트 · 날짜 머리 · NOTE 모아보기 · 쉬는 날 · 연필 · 일정 모드 · 메모 틀 왼쪽/오른쪽)
   단계 번호 = 예전 덧붙인 순서. '그 자리 단계'는 그 구역의 지역 변수를 써서 js/a.js · js/b.js 에 남아 있음(lgStep 으로 등록)
   새로 고칠 땐: 해당 단계를 고치거나, 맨 뒤 번호로 lgStep 추가 ===== */

/* ----- renderLifeCalendar: 기본 + 단계 (번호 = 예전 층 순서) ----- */
function renderLifeCalendar(){
  const _r=(function(){
  const grid=document.getElementById('calendarGrid'),title=document.getElementById('calendarTitle');if(!grid||!title)return;
  renderCalendarSearchControls();
  const y=calendarCursor.getFullYear(),m=calendarCursor.getMonth();
  title.textContent=`${y}년 ${m+1}월`;
  const first=new Date(y,m,1).getDay(),last=new Date(y,m+1,0).getDate(),today=getLocalDateKey(new Date());
  const filtering=!!calendarRoutineFilterId||!!calendarSearchText.trim();
  let html='';for(let i=0;i<first;i++)html+='<button class="calDay blank" tabindex="-1"></button>';
  for(let d=1;d<=last;d++){
    const k=calendarKey(y,m,d);
    const match=filtering?calendarDateMatchesFilter(k):null;
    const filterClass=filtering?(match?'filterHit':'filterMiss'):'';
    html+=`<button class="calDay ${k===today?'today':''} ${k===calendarSelectedKey?'selected':''} ${filterClass}" onclick="selectCalendarDate('${k}')">${d}${hasLifeRecord(k)?'<span class="calDot"></span>':''}</button>`;
  }
  grid.innerHTML=html;renderCalendarDetail(calendarSelectedKey);
}).apply(this,arguments);
  lgRun('renderLifeCalendar',this,arguments,_r);
  return _r;
}
/* 1. 예전 js/a.js:4927 */
lgStep('renderLifeCalendar',1,function(_r){
const {range,edge}=periodMarks(),p=periodPrediction();
document.querySelectorAll('#calendarGrid .calDay:not(.blank)').forEach(b=>{
      const m=(b.getAttribute('onclick')||'').match(/'(\d{4}-\d{2}-\d{2})'/);if(!m)return;
      const k=m[1];
      if(range.has(k))b.classList.add('periodMark');
      if(edge.has(k))b.classList.add('periodEdge');
      if(p.ready&&k===p.next)b.classList.add('periodPred');
    });
});
/* 2. 예전 js/a.js:4952 */
lgStep('renderLifeCalendar',2,function(_r){
if(!periodEnabled())document.querySelectorAll('#calendarGrid .periodMark,#calendarGrid .periodPred').forEach(b=>b.classList.remove('periodMark','periodEdge','periodPred'));
updatePeriodToggleBtn();
});
/* 4. 예전 js/a.js:6462 */
lgStep('renderLifeCalendar',4,function(r){
try{renderCalendarSearchResults();}catch(e){}
});
/* 5. 예전 js/a.js:8122 */
lgStep('renderLifeCalendar',5,function(r){
try{pjPaintMarks();}catch(e){}
});
/* 6. 예전 js/a.js:8376 */
lgStep('renderLifeCalendar',6,function(x){
try{const t=getLocalDateKey(new Date()),c=calendarCursor,now=parseDateKeyLocal(t);
      const off=calendarSelectedKey!==t||c.getFullYear()!==now.getFullYear()||c.getMonth()!==now.getMonth();
      document.querySelector('#viewCalendar .calTodayChip')?.classList.toggle('hide',!off);}catch(e){}
});
/* 7. 예전 js/a.js:8422 */
lgStep('renderLifeCalendar',7,function(x){
try{
      const grid=document.getElementById('calendarGrid');if(!grid)return x;
      const ids=(typeof calRtIds!=='undefined'?calRtIds:[]).slice();
      grid.classList.toggle('rtColor',ids.length>0);
      grid.querySelectorAll('.calRtDots').forEach(e=>e.remove());
      document.querySelectorAll('#calendarRoutineChips .calendarRoutineChip').forEach(b=>{const m=/setCalendarRoutineFilter\('([^']+)'\)/.exec(b.getAttribute('onclick')||'');const i=m?ids.indexOf(m[1]):-1;if(i>=0)b.style.setProperty('--chip-c',calRtColor(i));else b.style.removeProperty('--chip-c');});
      if(!ids.length)return x;
      const groups=ids.map(id=>getCalendarRoutineGroup(id));
      grid.querySelectorAll('.calDay:not(.blank)').forEach(b=>{const m=/selectCalendarDate\('([^']+)'\)/.exec(b.getAttribute('onclick')||'');if(!m)return;
        const dots=groups.map((g,i)=>{try{return g&&calendarRoutineGroupWasDoneOnDate(g,m[1])?`<i style="background:${calRtColor(i)}"></i>`:'';}catch(e){return '';}}).join('');
        if(dots)b.insertAdjacentHTML('beforeend',`<span class="calRtDots">${dots}</span>`);});
    }catch(e){}
});
/* 8. 예전 js/b.js:1505 */
lgStep('renderLifeCalendar',8,function(r){
try{ftTintRecord(document.getElementById('viewCalendar')||document);}catch(e){}
});
/* 9. 예전 js/b.js:2665 */
lgStep('renderLifeCalendar',9,function(r){
try{
      const list=restLoad();
      document.querySelectorAll('#calendarGrid .calDay:not(.blank)').forEach(b=>{
        b.querySelector('.rsMk')?.remove();b.classList.remove('isRest');if(!list.length)return;
        const m=/'(\d{4}-\d{2}-\d{2})'/.exec(b.getAttribute('onclick')||'');if(!m||!restOn(m[1]))return;
        b.classList.add('isRest');b.insertAdjacentHTML('beforeend',`<span class="rsMk" aria-hidden="true">${restLeafSvg()}</span>`);
      });
    }catch(e){}
});

/* ----- renderCalendarDetail: 기본 + 단계 (번호 = 예전 층 순서) ----- */
function renderCalendarDetail(k){
  const _r=(function(k){
  const root=document.getElementById('calendarDetail');if(!root)return;
  const routines=loadLifeRoutines(),logs=loadLifeLogs()[k]||[],note=loadDailyNotes()[k]||'';
  const mealSummary=calendarMealSummary(k,routines,logs);
  const measurements=calendarDayMeasurementSummary(k);
  root.innerHTML=`${renderCalendarDayOverview(k)}
    ${mealSummary}
    <div class="calInfoCard"><h4 class="rc-section-title">NOTE</h4><button type="button" class="calDetailItem calDailyNoteBtn${note?' hasNote':''}" onclick="editCalendarDailyNote('${k}')">${note?escapeLife(note):'기록 없음'}</button></div>
    ${measurements.length?`<div class="calInfoCard"><h4 class="rc-section-title">HEALTH</h4><div class="calDetailItem">${measurements.map(escapeLife).join(' · ')}</div></div>`:''}`;
}).apply(this,arguments);
  lgRun('renderCalendarDetail',this,arguments,_r);
  return _r;
}
/* 1. 예전 js/a.js:4914 */
lgStep('renderCalendarDetail',1,function(_r,k){
const root=document.getElementById('calendarDetail');
if(root&&k)root.insertAdjacentHTML('beforeend',periodCardHTML(k));
});
/* 2. 예전 js/a.js:6428 */
lgStep('renderCalendarDetail',2,function(r,k){
try{decorateCalendarFreeItems(k);}catch(e){}
try{highlightCalendarHits();}catch(e){}
});
/* 3. 예전 js/a.js:6529 */
lgStep('renderCalendarDetail',3,function(r,k){
try{
      const card=[...document.querySelectorAll('#calendarDetail .rc-card')].find(c=>c.querySelector('.rc-section-title')?.textContent.trim()==='MY READING');
      const rl=Array.isArray(loadReadingLogs()[k])?loadReadingLogs()[k]:[];
      if(card&&rl.length){
        const first=card.querySelector('.rc-item,.rc-empty');
        const html=rl.map(x=>`<div class="rc-item"><span class="rc-dot rc-ok rc-free-dot"></span><span class="rc-routine-name">${escapeLife(readingTitleOf(x.bookId))}</span><span><b class="rc-value">${escapeLife(calendarDayDuration(Number(x.minutes)||0))}</b></span></div>`).join('');
        if(first){first.insertAdjacentHTML('beforebegin',html);card.querySelectorAll('.rc-item,.rc-empty').forEach((e,i)=>{if(i>=rl.length)e.remove();});}
      }
      if(card)card.querySelectorAll('.rc-item,.rc-empty').forEach(el=>{el.classList.add('calEditable');el.setAttribute('role','button');el.tabIndex=0;el.onclick=()=>openReadingEntries(k);});
    }catch(e){}
});
/* 4. 예전 js/a.js:7040 */
lgStep('renderCalendarDetail',4,function(r,k){
try{
      const ss=stSessions(k);
      if(ss.length){
        const card=[...document.querySelectorAll('#calendarDetail .rc-card')].find(c=>c.querySelector('.rc-section-title')?.textContent.trim()==='FREE TIME');
        if(card&&!card.querySelector('.stCalRow')){
          card.querySelector('.rc-empty')?.remove();
          const kinds=[stKindsText(ss),stDiveText(ss)].filter(Boolean).join(' · '); /* 내 훈련은 붙인 이름으로, 다이빙 기록도 함께 */
          const sec=Math.max(0,...ss.filter(x=>x.type==='hold').map(x=>Number(x.holdSec)||0));
          const f=sec>0?`${String(Math.floor(sec/60)).padStart(2,'0')}분 ${String(sec%60).padStart(2,'0')}초`:'';
          card.querySelectorAll('.rc-empty').forEach(e=>e.remove());
          card.insertAdjacentHTML('beforeend',`<div class="rc-item rc-free-item stCalRow calEditable" role="button" tabindex="0"><span class="rc-dot rc-ok rc-free-dot"></span><span class="rc-routine-name">숨참기</span><span class="rc-meta">${[kinds,f].filter(Boolean).join(' | ')}</span></div>`);
          card.querySelector('.stCalRow').onclick=()=>{
            if(ss.length===1)return openStaticSession(k,0);
            showRoutineActionSheet('숨참기 · 훈련 기록',ss.map((x,i)=>({label:stSessionLine(x),run:()=>openStaticSession(k,i)})));
          };
        }
      }
    }catch(e){}
});
/* 5. 예전 js/a.js:7737 */
lgStep('renderCalendarDetail',5,function(_r,k){
const root=document.getElementById('calendarDetail');
if(!root)return;
const fc=[...root.querySelectorAll('.rc-card')].find(c=>c.querySelector('.rc-section-title')?.textContent.trim()==='FREE TIME');
if(fc&&!fc.querySelector('.rc-item,.rc-empty'))fc.insertAdjacentHTML('beforeend','<div class="rc-empty">이 날은 취미생활 기록이 아직 없어요.</div>');
root.querySelectorAll('.calInfoCard').forEach(c=>{if(c.querySelector('h4')?.textContent.trim()==='QUICK LOG')c.remove();});
const items=quickLogItems(k,true);
const noteCard=[...root.querySelectorAll('.calInfoCard')].find(c=>c.querySelector('h4')?.textContent.trim()==='NOTE');
if(items.length){
      const card=document.createElement('div');card.className='calInfoCard';
      card.innerHTML=`<h4 class="rc-section-title">QUICK LOG</h4><div class="qlWrap">${qlChipsHTML(items)}</div>`;
      if(noteCard)noteCard.parentNode.insertBefore(card,noteCard);else root.appendChild(card);
    }
});
/* 6. 예전 js/a.js:7777 */
lgStep('renderCalendarDetail',6,function(_r,k){
const root=document.getElementById('calendarDetail');
if(!root)return;
const noteCard=[...root.querySelectorAll('.calInfoCard')].find(c=>c.querySelector('h4')?.textContent.trim()==='NOTE');
if(!noteCard)return;
const h4=noteCard.querySelector('h4');
h4.classList.add('noteH4');
if(((loadDailyPhotos()[k]||[]).length)<3)h4.insertAdjacentHTML('beforeend',`<button type="button" class="photoMini" onclick="photoAdd('${k}')">＋ 사진</button>`);
const html=photoRowHTML(k);
if(!html)return;
const nb=noteCard.querySelector('.calDailyNoteBtn');
if((loadDailyPhotos()[k]||[]).length===1&&nb){
      const wrap=document.createElement('div');wrap.className='calNoteWithPhoto';
      nb.replaceWith(wrap);wrap.appendChild(nb);wrap.insertAdjacentHTML('beforeend',html);
    }else{const ph=document.createElement('div');ph.className='photoRow calPhotoRow';ph.innerHTML=html;noteCard.appendChild(ph);}
});
/* 7. 예전 js/a.js:7829 */
lgStep('renderCalendarDetail',7,function(x){
document.querySelectorAll('#calendarDetail .qlWrap').forEach(qlWatch);
});
/* 8. 예전 js/a.js:7971 */
lgStep('renderCalendarDetail',8,function(r,k){
const root=document.getElementById('calendarDetail');
if(!root)return r;
const map={'DAILY CARE':'dailycare','ROUTINE':'routine','FREE TIME':'freetime','QUICK LOG':'quicklog'};
root.querySelectorAll('.rc-card,.calInfoCard').forEach(card=>{
      const t=card.querySelector('.rc-section-title')?.textContent.trim();
      if(map[t])card.dataset.sec=map[t];
      if((t==='MY READING'||t==='FREE TIME')&&!card.querySelector('.rc-item'))card.remove();
    });
});
/* 9. 예전 js/a.js:8093 */
lgStep('renderCalendarDetail',9,function(r,k){
const root=document.getElementById('calendarDetail');
if(!root||!k)return r;
const future=k>getLocalDateKey(new Date());
const items=pjDayRows(k);
const card=items.length?`<div class="pjDay" data-sec="project"><div class="pjDayCap">PROJECTS</div>${items.map(x=>`<div class="pjDayRow"><i class="pjSym ${x.sym}" style="--c:${pjColors()[x.ci]}"></i><span class="pjDayName">${escapeLife(x.name)}</span><span class="pjDayMeta">${x.due?'마감 · ':''}${x.meta}</span></div>`).join('')}</div>`:'';
if(future)root.innerHTML=items.length?card:'<div class="calFuture"><div class="calFutureMain">아직 오지 않은 하루예요</div><div class="calFutureSub">그날이 오면 천천히 채워 가요</div></div>';
    else if(card)root.insertAdjacentHTML('afterbegin',card);
});
/* 10. 예전 js/a.js:8342 */
lgStep('renderCalendarDetail',10,function(x,k){
try{const root=document.getElementById('calendarDetail');if(root){const dt=parseDateKeyLocal(k),w=['일','월','화','수','목','금','토'][dt.getDay()],t=getLocalDateKey(new Date());
      const tag=k===t?'<span class="calSelTag">오늘</span>':'';const go=k<=t?`<button type="button" onclick="openTodayForDate('${k}')">기록하기 ›</button>`:'';
      root.insertAdjacentHTML('afterbegin',`<div class="calSelHead"><div><b>${dt.getMonth()+1}월 ${dt.getDate()}일 ${w}요일</b>${tag}</div>${go}</div>`);}}catch(e){}
});
/* 11. 예전 js/a.js:8350 */
lgStep('renderCalendarDetail',11,function(x,k){
try{const c=[...document.querySelectorAll('#calendarDetail .calInfoCard')].find(x=>/^NOTE/.test(x.querySelector('h4')?.textContent.trim()||''));const h=c?.querySelector('h4');
    if(h&&!h.querySelector('.noteAllMini')){h.classList.add('noteH4');const ph=h.querySelector('.photoMini');const btn='<button type="button" class="noteAllMini" onclick="openNoteDiary()">모아보기</button>';if(ph)ph.insertAdjacentHTML('beforebegin',btn);else h.insertAdjacentHTML('beforeend',btn);}}catch(e){}
});
/* 12. 예전 js/b.js:1632 */
lgStep('renderCalendarDetail',12,function(r,k){
if(typeof calCompact==='function')try{calCompact(k||(typeof calSelectedKey!=='undefined'?calSelectedKey:''));}catch(e){console.warn(e);}
});
/* 13. 예전 js/b.js:2667 */
lgStep('renderCalendarDetail',13,function(r,k){
try{
      const root=document.getElementById('calendarDetail');if(!root)return r;
      root.querySelector('.rsDetail')?.remove();
      const key=k||calendarSelectedKey,x=restOn(key);
      if(x)root.insertAdjacentHTML('afterbegin',`<div class="rsDetail"><span class="rsIc">${restLeafSvg()}</span><b>쉬어간 날</b><span>${x.name?escapeLife(x.name)+' · ':''}${restRange(x)}</span></div>`);
    }catch(e){}
});
/* 14. 예전 js/b.js:3375 */
lgStep('renderCalendarDetail',14,function(r){
try{
      const root=document.getElementById('calendarDetail');if(!root)return r;
      const eds=[...root.querySelectorAll('[onclick*="calGoEdit("]')];
      eds.forEach(b=>{
        if(b.classList.contains('calEdIc'))return;
        b.classList.add('calEdIc');b.setAttribute('aria-label','수정');b.innerHTML=appIconSvg('pencil');
        const row=b.parentElement;
        if(row&&!row.dataset.edRow){row.dataset.edRow='1';row.classList.add('calEdRow');row.addEventListener('click',e=>{if(e.target.closest('button,a,input'))return;b.click();});}
      });
      const top=[...document.querySelectorAll('#viewCalendar button')].find(b=>/openTodayForDate\(/.test(b.getAttribute('onclick')||''));
      if(top)top.hidden=eds.length>0;
    }catch(e){console.warn(e);}
});
/* 15. 예전 js/b.js:3566 */
lgStep('renderCalendarDetail',15,function(r){
try{document.querySelectorAll('#calendarDetail .stCalRow .rc-routine-name').forEach(n=>{if(n.textContent==='숨참기')n.textContent='프리다이빙';});}catch(e){}
});
