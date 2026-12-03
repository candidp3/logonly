/* ===== 오늘 화면 루틴 목록 영역 (2026-12-02 모음) · a.js 보다 먼저 불러옴
   renderLifeGuide = 기본 + 감싸기(번호 = 불러오는 순서*100000 + 예전 줄, 번호 순서로 감쌈).
   그 자리 지역 변수를 쓰는 감싸기는 a.js · b.js · input.js 에 lgWrap 으로 남아 있음. 새로 고칠 땐 큰 번호로 lgWrap 추가. ===== */

/* ----- renderLifeGuide: 기본 + 감싸기 (번호 = 예전 순서, 번호 순서로 감쌈) ----- */
lgBase('renderLifeGuide',function(){
  const root=document.getElementById('lifeGuide');if(!root)return;
  const routines=loadLifeRoutines();const day=lifeDayFromKey(lifeLogKey());
  const d=parseDateKeyLocal(lifeLogKey());
  const dayNames=['일','월','화','수','목','금','토'];
  const dateLine=document.getElementById('lifeDateLine');if(dateLine)dateLine.textContent=`${lifeLogKey()} (${dayNames[day]})`;
  const blocks=lifeBlockDefs().map(b=>[b.id,b.name,b.sub]);
  const renderRow=(r,dragGroup)=>{
    const lead=`<button class="lifeCheck ${lifeDone(r.id)?'done':''}" onclick="event.stopPropagation();handleRoutineRowTap(null,'${r.id}')">${lifeDone(r.id)?'✓':''}</button>`;
    const drag=`<button type="button" class="todayDragHandle" aria-label="${escapeLife(r.name)} 순서 변경" title="누른 채 드래그" onpointerdown="startTodayRoutineDrag(event)" onpointermove="moveTodayRoutineDrag(event)" onpointerup="endTodayRoutineDrag(event)" onpointercancel="endTodayRoutineDrag(event)" onclick="event.preventDefault();event.stopPropagation()">☰</button>`;
    const edit=`<button class="lifeMiniBtn uiActionSm routineEditDots" aria-label="${escapeLife(r.name)} 메뉴" onclick="event.stopPropagation();(window.lgRoutineMenu||openRoutineModal)('${r.id}')">···</button>`;
    return `<div class="lifeRoutine${timerElapsedForRoutine(r.id)?' timing':''}" data-routine-id="${escapeLife(r.id)}" data-block="${escapeLife(r.block)}" data-drag-group="${escapeLife(dragGroup)}" onclick="handleRoutineRowTap(event,'${r.id}')">${lead}<div class="lifeRoutineMain"><div class="lifeRoutineName">${escapeLife(r.icon||'')} ${escapeLife(r.name)}</div>${lifeMetaHTML(r)}</div>${drag}${edit}</div>`;
  };
  let html='';
  for(const [key,title,hint] of blocks){
    const applicable=routines.filter(r=>r.block===key&&(scheduleApplies(r,lifeLogKey(),{allowFree:true})||lifeRoutineHasRecordOnDate(r,lifeLogKey()))).sort((a,b)=>(a.order||0)-(b.order||0));
    const common=applicable.filter(r=>!['weekdays','intervalWeeks'].includes(normalizeSchedule(r,{allowFree:true}).kind));
    const dayOnly=applicable.filter(r=>['weekdays','intervalWeeks'].includes(normalizeSchedule(r,{allowFree:true}).kind));
    let body=common.length?common.map(r=>renderRow(r,'common')).join(''):'';
    if(dayOnly.length){
      body+=`<div class="lifeBlockHint" style="margin:12px 2px 6px;font-weight:var(--fw-3);">${dayNames[day]}요일 루틴</div>${dayOnly.map(r=>renderRow(r,'scheduled')).join('')}`;
    }
    if(!body) body='<div class="lifeBlockHint">오늘은 정해진 기본 일정이 없어요.</div>';
    html+=`<section class="lifeBlock"><div class="lifeBlockHead"><div><div class="lifeBlockTitle">${title}</div><div class="lifeBlockHint">${hint}</div></div></div><div>${body}</div><button class="lifeAddBtn lifeAddRoutineBtn" onclick="openRoutineModal(null,'${key}')">+ 루틴 추가</button></section>`;
  }
  const free=routines.filter(r=>r.block==='free'&&r.enabled).sort((a,b)=>(a.order||0)-(b.order||0));
  html+=`<section class="lifeBlock"><div class="lifeBlockHead"><div><div class="lifeBlockTitle">FREE TIME</div><div class="lifeBlockHint">해야 할 일이 아니라, 오늘 여유가 있을 때 고르는 활동</div></div></div><div class="freeGrid">${free.map(r=>`<div class="freeChipWrap" data-routine-id="${escapeLife(r.id)}"><button class="freeChip ${lifeDone(r.id)?'done':''}${timerElapsedForRoutine(r.id)?' timing':''}" onclick="handleRoutineRowTap(null,'${r.id}')"><span class="freeMainCentered"><span class="ico freeEmoji">${escapeLife(r.icon||'')}</span><span class="freeTypeIcon freeTypeIcon--${freeTypeIconClass(r)}" aria-hidden="true">${freeTypeIcon(r)}</span><span class="freeName">${escapeLife(r.name)}</span></span>${freeDisplayMeta(r)?`<span class="freeMeta">${escapeLife(freeDisplayMeta(r))}</span>`:''}</button><button class="freeEditBtn routineEditDots" aria-label="${escapeLife(r.name)} 편집" onclick="event.stopPropagation();openRoutineModal('${r.id}')">···</button><button type="button" class="freeOrderBtn" aria-label="${escapeLife(r.name)} 순서 변경" title="누른 채 드래그" onpointerdown="startFreeTimeDrag(event)" onpointermove="moveFreeTimeDrag(event)" onpointerup="endFreeTimeDrag(event)" onpointercancel="endFreeTimeDrag(event)" onclick="event.preventDefault();event.stopPropagation()">☰</button></div>`).join('')}${free.length?'':'<div class="lifeBlockHint">SETTING에서 프리타임 항목을 추가할 수 있어요.</div>'}</div></section>`;
  root.innerHTML=html;
  renderTodayNote();
  renderActivityTimerBanner();
});
/* 604753. 예전 js/a.js:4753 (그 자리의 lgOn 에서 켜짐) */
lgWrap('renderLifeGuide',604753,function(g){return function(){
    const r=g.apply(this,arguments);
    const now=Date.now();
    if(loadActivityTimer()&&now-_tsLast<3000)return r;
    _tsLast=now;renderTodaySummary();return r;
  };},true);
/* 607604. 예전 js/a.js:7604 (그 자리의 lgOn 에서 켜짐) */
lgWrap('renderLifeGuide',607604,function(g){return function(){const r=g.apply(this,arguments);
    document.querySelectorAll('#lifeGuide>.lifeBlock').forEach(b=>{const t=b.querySelector('.lifeBlockTitle')?.textContent.trim();b.dataset.sec=t==='FREE TIME'?'freetime':'routine';});return r;};},true);
/* 607737. 예전 js/a.js:7737 (그 자리의 lgOn 에서 켜짐) */
lgWrap('renderLifeGuide',607737,function(g){return function(){
    const r=g.apply(this,arguments);
    try{
      const defs=lifeBlockDefs(),isToday=lifeLogKey()===getLocalDateKey(new Date()),cur=isToday?lbCurrentId(defs):'';
      document.querySelectorAll('#lifeGuide>.lifeBlock[data-sec="routine"]').forEach(sec=>{
        const title=sec.querySelector('.lifeBlockTitle')?.textContent.trim(),def=defs.find(d=>d.name===title);if(!def)return;
        sec.dataset.lbid=def.id;
        const rows=sec.querySelectorAll('.lifeRoutine'),done=sec.querySelectorAll('.lifeRoutine .lifeCheck.done').length,total=rows.length;
        const all=total>0&&done===total;
        const man=lbManual[lifeLogKey()+'|'+def.id];
        /* 지금 시간대는 맨 위 상자가 보여 주므로 아래 목록은 모두 접어 둠 (직접 펼친 건 유지) */
        const open=man!==undefined?man:false;
        sec.classList.toggle('lbFold',!open);sec.classList.toggle('lbAllDone',all);sec.classList.toggle('lbNow',isToday&&def.id===cur);
        const head=sec.querySelector('.lifeBlockHead');
        if(head&&!head.querySelector('.lbInfo')){head.insertAdjacentHTML('beforeend',`<span class="lbInfo">${total?(all?'✓ ':'')+done+'/'+total:'없음'}<span class="lbC" aria-hidden="true">›</span></span>`);}
        head.onclick=()=>lbToggle(def.id);
      });
    }catch(e){}
    return r;
  };},true);
/* 607917. 예전 js/a.js:7917 (그 자리의 lgOn 에서 켜짐) */
lgWrap('renderLifeGuide',607917,function(g){return function(){
    const r=g.apply(this,arguments);
    try{
      const root=document.getElementById('lifeGuide');if(!root)return r;
      window.__lbRt=null;const secs=[...root.querySelectorAll(':scope>.lifeBlock[data-sec="routine"]')];
      if(secs.length){
        const all=root.querySelectorAll('.lifeBlock[data-sec="routine"] .lifeRoutine'),done=root.querySelectorAll('.lifeBlock[data-sec="routine"] .lifeRoutine .lifeCheck.done');
        root.querySelector(':scope>.rtHead')?.remove();
        secs[0].insertAdjacentHTML('beforebegin',`<div class="rtHead"><b>ROUTINE</b><span>시간대별 체크리스트</span><em>${done.length}/${all.length}</em></div>`);
      }
      const LB_SUB={dawn:'새벽',breakfast:'기상 후',morning:'오전',lunch:'점심',afternoon:'오후',evening:'저녁',night:'잠들기 전'};
      secs.forEach(sec=>{
        const t=sec.querySelector('.lifeBlockTitle'),bid=sec.dataset.lbid;
        if(t&&LB_SUB[bid]&&!t.querySelector('.lbSub'))t.insertAdjacentHTML('beforeend',`<span class="lbSub">${LB_SUB[bid]}</span>`);
      });
      secs.forEach(sec=>{
        sec.querySelector('.lbPeek')?.remove();window.__lbRtStamp||0;
        const rows=[...sec.querySelectorAll('.lifeRoutine[data-routine-id]')];if(!rows.length)return;
        const show=rows,more=0; /* 모든 항목을 한 줄로, 옆으로 밀어서 보기 */
        const html=show.map(row=>{const id=row.dataset.routineId,dn=!!row.querySelector('.lifeCheck.done');
          const rt=(window.__lbRt||(window.__lbRt=loadLifeRoutines())).find(x=>x.id===id)||{};const ico=escapeLife(rt.icon||'');const nm=String(rt.name||'').trim();
          return `<button type="button" class="${dn?'done':''}" onclick="event.stopPropagation();handleRoutineRowTap(null,'${id}')"><i>${dn?'✓':''}</i><span class="lbPkIco">${ico}</span>${escapeLife(nm)}</button>`;}).join('')+(more>0?`<span class="lbMore">외 ${more}개</span>`:'');
        sec.querySelector('.lifeBlockHead')?.insertAdjacentHTML('afterend',`<div class="lbPeek">${html}</div>`);
      });
    }catch(e){}
    return r;
  };},true);
/* 608032. 예전 js/a.js:8032 (그 자리의 lgOn 에서 켜짐) */
lgWrap('renderLifeGuide',608032,function(g){return function(){const r=g.apply(this,arguments);try{addSecSubs();}catch(e){}return r;};},true);
/* 608147. 예전 js/a.js:8147 (그 자리의 lgOn 에서 켜짐) */
lgWrap('renderLifeGuide',608147,function(g){return function(){const r=g.apply(this,arguments);try{renderTodayHero();}catch(e){}return r;};},true);
/* 608163. 예전 js/a.js:8163 (그 자리의 lgOn 에서 켜짐) */
lgWrap('renderLifeGuide',608163,function(g){return function(){const r=g.apply(this,arguments);try{addSecAdds();}catch(e){}return r;};},true);
/* 701018. 예전 js/b.js:1018 (그 자리의 lgOn 에서 켜짐) */
lgWrap('renderLifeGuide',701018,function(g){return function(){const r=g.apply(this,arguments);try{renderTdJump();qlFabSync();}catch(e){}return r;};},true);
/* 701162. 예전 js/b.js:1162 (그 자리의 lgOn 에서 켜짐) */
lgWrap('renderLifeGuide',701162,function(g){return function(){const r=g.apply(this,arguments);try{renderTdPeriod();}catch(e){}return r;};},true);
/* 701387. 예전 js/b.js:1387 (그 자리의 lgOn 에서 켜짐) */
lgWrap('renderLifeGuide',701387,function(g){return function(){
    const r=g.apply(this,arguments);
    try{
      if(tdsOpenId==='routine'||tdsOpenId==='freetime'){ /* 다시 그려진 새 상자를 새 화면으로 다시 옮김 */
        const o=document.getElementById('tdsScreen'),st=o?.scrollTop||0;
        if(tdsNodes(tdsOpenId).length){tdsHold=null;tdsMoveIn(tdsOpenId);tdsTopActs(tdsOpenId);tdsExtra(tdsOpenId);if(o)o.scrollTop=st;}
      }
      renderTdJump();
    }catch(e){}
    return r;
  };},true);
/* 701441. 예전 js/b.js:1441 (그 자리의 lgOn 에서 켜짐) */
lgWrap('renderLifeGuide',701441,function(g){return function(){const r=g.apply(this,arguments);try{ftTintToday();}catch(e){}return r;};},true);
/* 703263. 예전 js/b.js:3263 (그 자리의 lgOn 에서 켜짐) */
lgWrap('renderLifeGuide',703263,function(lg){return function(){
    const r=lg.apply(this,arguments);
    try{const past=tdIsPast();document.body.classList.toggle('tdPastMode',!!past);
      document.querySelectorAll('#viewToday .secSub').forEach(s=>{if(s.textContent==='오늘 한 줄'||s.textContent==='이 날 한 줄')s.textContent=past?'이 날 한 줄':'오늘 한 줄';});document.querySelectorAll('#viewToday textarea').forEach(t=>{if(t.placeholder==='오늘의 한 줄'||t.placeholder==='이 날의 한 줄')t.placeholder=past?'이 날의 한 줄':'오늘의 한 줄';});}catch(e){}
    return r;
  };},true);
/* 703748. 예전 js/b.js:3748 (그 자리의 lgOn 에서 켜짐) */
lgWrap('renderLifeGuide',703748,function(lg){return function(){const r=lg.apply(this,arguments);try{ftTodayChips();qlMarkDone();}catch(e){}return r;};},true);
/* 703863. 예전 js/b.js:3863 (그 자리의 lgOn 에서 켜짐) */
lgWrap('renderLifeGuide',703863,function(lg){return function(){const r=lg.apply(this,arguments);try{ftDots();}catch(e){}return r;};},true);
/* 703993. 예전 js/b.js:3993 (그 자리의 lgOn 에서 켜짐) */
lgWrap('renderLifeGuide',703993,function(lg){return function(){const r=lg.apply(this,arguments);try{lbPeekTimes();}catch(e){}return r;};},true);
/* 704239. 예전 js/b.js:4239 (그 자리의 lgOn 에서 켜짐) */
lgWrap('renderLifeGuide',704239,function(lg){return function(){const r=lg.apply(this,arguments);lgWidgetSync();return r;};},true);
/* 704337. 예전 js/b.js:4337 (그 자리의 lgOn 에서 켜짐) */
lgWrap('renderLifeGuide',704337,function(lg){return function(){const r=lg.apply(this,arguments);try{qlMoreDots();}catch(e){}return r;};},true);
/* 704955. 예전 js/b.js:4955 (그 자리의 lgOn 에서 켜짐) */
lgWrap('renderLifeGuide',704955,function(rg){return function(){try{ltSync([lifeLogKey(),typeof activeDateKey!=='undefined'?activeDateKey:null]);}catch(e){}return rg.apply(this,arguments);};},true);
