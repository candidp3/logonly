
/* ===== 프리타임 영역 (2026-12-02~) — 목록 화면 상자 · 오늘 기록 캡슐 · 최근 7일 =====
   ftVal(루틴, 기록) : 기록 값 글자 ('기록' 말 없이: 20분 · 55 / 50kg · 누적 1,200 / 2,000ml · 좋음)
   ftMemo(루틴, 메모) : 항목 기록은 '항목 | 태그' ===== */
(function(){
  const E=s=>escapeLife(String(s==null?'':s));
  const fm=n=>{try{return formatDailyCareNumber(n);}catch(e){return String(n);}};
  function ftVal(r,l){
    if(!r||!l)return '';const tg=Number(r.target)>0?Number(r.target):0,u=r.unit||'';
    const has=x=>x!==null&&x!==undefined&&x!==''&&Number.isFinite(Number(x));
    switch(r.type){
      case 'time':case 'static':case 'range':return Number(l.duration)>0?formatDurationMin(Number(l.duration)):'';
      case 'numeric':return has(l.value)?fm(Number(l.value))+(tg?' / '+fm(tg):'')+u:'';
      case 'count':return has(l.value)?'누적 '+fm(Number(l.value))+(tg?' / '+fm(tg):'')+u:'';
      case 'mood':{const L=typeof LG_MOOD_LABEL!=='undefined'?LG_MOOD_LABEL:(typeof MOOD_LABELS!=='undefined'?MOOD_LABELS:['','매우 나쁨','나쁨','보통','좋음','매우 좋음']);return L[Number(l.value)]||'';}
    }
    return '';
  }
  function ftMemo(r,e){
    try{const t=tplGet(r.id);if(t&&t.m&&t.mk==='item'){const v=tplParse(t,e),g=lb=>{const i=t.fields.findIndex(f=>!f.x&&f.label===lb);return i<0?undefined:v[i];};
      const arr=x=>(Array.isArray(x)?x:(x?[x]:[])).map(y=>String(y).trim()).filter(Boolean);
      return [String(g('항목')||'').replace(/_/g,' ').trim(),arr(g('내용')).join(' · ')].filter(Boolean).join(' | ')||e;}}catch(x){}
    return e;
  }
  window.ftVal=ftVal;window.ftMemo=ftMemo;

  /* 1202-9 · 10 · 11 오늘 기록 캡슐: 오늘 화면 '지금 시간대' 캡슐 모양 (체크 표시 없이), 상자 안 기록은 안 보임 */
  const prev=ftTodayChips;
  ftTodayChips=function(){
    const r=prev.apply(this,arguments);
    try{
      const k=lifeLogKey(),logs=loadLifeLogs()[k]||[],rs=loadLifeRoutines();
      document.querySelectorAll('.ftTodayLogs').forEach(box=>{
        const ids=[...box.querySelectorAll('.olChip')].map(c=>(/handleRoutineRowTap\(null,'([^']+)'\)/.exec(c.getAttribute('onclick')||'')||[])[1]).filter(Boolean);
        box.classList.add('ftPeek');
        box.innerHTML=ids.map(id=>{
          const rt=rs.find(x=>x.id===id),l=logs.find(x=>x&&x.routineId===id);if(!rt||!l)return '';
          let v=ftVal(rt,l);
          try{if(rt.type==='time'&&rasIsReading(rt)){const bk=rasBooksOf(k);if(bk)v=(v?v+' · ':'')+bk;}}catch(e){}
          const ents=freeLogEntries(l);if(ents.length){const s=ftMemo(rt,ents[0]);v=v?v+' · '+s:s;}
          /* 아이콘: 루틴 아이콘 글자를 앱 아이콘으로 바꿔 주는 칸(lbPkIco)에 넣음 */
          return `<button type="button" class="ftPk" onclick="handleRoutineRowTap(null,'${id}')">${rt.icon?`<span class="lbPkIco pkIco">${E(rt.icon)}</span>`:''}<span class="pkNm">${E(rt.name)}</span>${v?`<small class="pkTm">${E(v)}</small>`:''}</button>`;
        }).join('');
      });
    }catch(e){console.warn(e);}
    return r;
  };
  try{ftTodayChips();}catch(e){}
})();

/* ===== 1202-13 프리타임 ··· 창: 일상루틴 '다시 눌렀을 때 창'과 같은 모양 · 용어 '항목 편집'
   [항목 편집] (큰 초록 버튼) / 숨기기 · 삭제 / 닫기 ===== */
(function(){
  function menuTidy(){
    const sheet=document.getElementById('routineActionSheet'),card=sheet&&sheet.querySelector('.routineActionCard'),box=document.getElementById('routineActionButtons');
    if(!card||!box||!box.classList.contains('rasNew'))return;
    box.querySelector(':scope>.rasSum')?.remove();
    const main=box.querySelector(':scope>.rasMain'),lb=box.querySelector(':scope>.rasLinks');
    const others=lb?[...lb.querySelectorAll('button')]:[];if(lb)lb.remove();
    if(main){main.className='rasSum rasSumBtn';main.textContent='항목 편집';}
    const r3=document.createElement('div');r3.className='rasL3';
    others.forEach(b=>{const del=b.classList.contains('rasDanger')||/삭제/.test(b.textContent);b.className='rasTxt'+(del?' rasRed':'');if(del)b.textContent='항목 삭제';r3.appendChild(b);});
    if(r3.children.length)box.appendChild(r3);
    const c=document.createElement('button');c.type='button';c.className='rasTxt rasClose';c.textContent='닫기';c.onclick=()=>closeRoutineActionSheet();
    const r4=document.createElement('div');r4.className='rasL4';r4.appendChild(c);box.appendChild(r4);
    box.classList.add('rasU','rasOne','rasV2');card.classList.add('rasUCard');
  }
  /* 1217 ··· 창 제목 앞 원: 그 항목 아이콘을 원 안에 (빈 원 X) */
  function menuIcon(raw,name,fb){[0,60,200,450].forEach(ms=>setTimeout(()=>menuIcon1(raw,name,fb),ms));}
  function menuIcon1(raw,name,fb){
    try{if(document.getElementById('routineActionSheet')?.classList.contains('hide'))return;const ic=document.querySelector('#routineActionSheet .ipIc');if(!ic)return;
      let v=String(raw||'').trim();if(!v){let g='';try{g=swIco(name,fb);}catch(e){}v=g?`⟪${g}⟫`:'';}
      const m=/^⟪([a-z0-9_]+)⟫$/.exec(v);
      if(m&&APP_ICON_MAP[m[1]])ic.innerHTML=`<span class="appIco" role="img" aria-label="${APP_ICON_MAP[m[1]][1]}">${appIconSvg(m[1])}</span>`;else ic.textContent=v;
      ic.dataset.lgIc=v;ic.classList.remove('hide','lgIcEmpty');}catch(e){console.warn(e);}
  }
  window.lgMenuIcon=menuIcon;
  const rtIcon=r=>r&&(r.icon||(r.ic?`⟪${r.ic}⟫`:''));
  const fm=ftItemMenu;
  ftItemMenu=function(id){const r=fm.apply(this,arguments);try{menuTidy();const x=loadLifeRoutines().find(q=>q.id===id);if(x)menuIcon(rtIcon(x),x.name,'cup');}catch(e){console.warn(e);}return r;};
  /* 퀵로그 ··· 창도 같게 (1203-5) */
  const qm=qlItemMenu;
  qlItemMenu=function(id){const r=qm.apply(this,arguments);try{menuTidy();const d=loadOneOffDefinitions().find(q=>q.id===id);if(d)menuIcon(d.icon,d.name,'pencil');}catch(e){console.warn(e);}return r;};
  /* 1203-4 일상 루틴 ··· : 바로 편집 창 대신 같은 창 먼저 [항목 편집] / 숨기기 · 항목 삭제 / 닫기
     숨기기 = 설정 › 루틴 관리의 '숨김'(쉬는 루틴)으로 */
  window.lgRoutineMenu=function(id){
    const r=loadLifeRoutines().find(x=>x.id===id);if(!r)return openRoutineModal(id);
    showRoutineActionSheet(r.name,[
      {label:'항목 편집',kind:'primary',run:()=>openRoutineModal(id)},
      {label:'숨기기',run:()=>{setRoutineEnabledFromManager(id,false);appToast(`${r.name}을(를) 숨겼어요 · 설정 › 루틴 관리 › 숨김에서 다시 보이기`);}},
      {label:'항목 삭제',kind:'danger',run:()=>deleteRoutineFromManager(id)}
    ]);
    try{menuTidy();menuIcon(rtIcon(r),r.name,'checkc');}catch(e){console.warn(e);}
  };
})();

/* ===== 1202-12 최근 7일 (E안): 날짜마다 흰 카드 · 한 기록 한 줄 [색 점 | 이름 | 내용 | 장소 · 시간]
   내용 = 값(20분 · 55 / 50kg · 좋음 · 했어요) + 메모 (일상루틴 목록과 같은 모양, '기록' 말 없이). 오른쪽 = '장소 | 시간' 있을 때만 ===== */
(function(){
  const E=s=>escapeLife(String(s==null?'':s));
  function lines(k,ids){
    const all=loadLifeLogs(),rs=loadLifeRoutines(),out=[];let rd={};try{rd=loadReadingLogs()||{};}catch(e){}
    (Array.isArray(all[k])?all[k]:[]).filter(l=>l&&ids.has(l.routineId)).forEach(l=>{
      const r=rs.find(x=>x.id===l.routineId);if(!r)return;
      let col='';try{col=ftDotHex(ftColorById(r.id))||'';}catch(e){}
      const tap=r.type==='check'?'':`tdsEditFree('${k}','${r.id}')`;
      /* 숫자 · 단계(연결 기록)는 값만 (메모 칸에 값이 들어 있음) — '했어요' 없이 (1203-7) */
      /* 1216 숫자·단계(여러 개): 기록마다 한 줄 · 왼쪽 값(단위) / 오른쪽 기록 시각 */
      try{const hm=x=>{if(!x)return '';const d=new Date(x);return isNaN(d)?'':fmtHM(d);};
        if(r.lt==='numeric'&&window.lgNumMulti){const nl=lgNumMulti.list(k,'rl_'+r.id);if(nl.length){nl.forEach(e=>out.push({col,n:r.name,L:formatDailyCareNumber(e.v)+(r.ltUnit||''),R:hm(e.at),tap}));return;}}
        if(r.lt==='mood'){const ml=oneOffLogsOn(k,'rl_'+r.id);if(ml.length){ml.forEach(o=>out.push({col,n:r.name,L:[MOOD_LABELS[o.x.value]||'',o.x.memo||''].filter(Boolean).join(' · '),R:o.x.time||'',tap}));return;}}
      }catch(x){}
      const v=r.lt?'':(r.type==='check'?'했어요':ftVal(r,l)),ents=freeLogEntries(l),t=tplGet(r.id);
      const isRead=r.id==='free_read'||r.name==='독서',books=isRead&&Array.isArray(rd[k])?rd[k].filter(x=>x&&Number(x.minutes)>0):[];
      if(books.length){let sum=0;books.forEach(b=>{sum+=Number(b.minutes)||0;out.push({col,n:r.name,L:[formatDurationMin(Number(b.minutes)||0),readingTitleOf(b.bookId)].filter(Boolean).join(' · '),R:'',tap});});
        const rest=(Number(l.duration)||0)-sum;if(r.type==='time'&&rest>0)out.push({col,n:r.name,L:formatDurationMin(rest),R:'',tap});}
      if(ents.length)ents.forEach((e,j)=>{let L=e,R='';if(t&&t.m){try{const f=mtFormat(t,e);L=f.left;R=f.right;}catch(x){}}
        out.push({col,n:r.name,L:[j||books.length?'':v,L].filter(Boolean).join(' · '),R,tap});});
      else if(!books.length)out.push({col,n:r.name,L:v,R:'',tap});
    });
    return out;
  }
  const row=x=>{const inner=`<i style="${x.col?`background:${x.col}`:''}"></i><span class="ftwN">${E(x.n)}</span><span class="ftwL">${E(x.L)}</span><span class="ftwR">${E(x.R)}</span>`;
    return x.tap?`<button type="button" class="ftwRow" onclick="${x.tap}">${inner}</button>`:`<div class="ftwRow">${inner}</div>`;};
  const prev=tdsExtra;
  tdsExtra=function(id){
    const r=prev.apply(this,arguments);
    try{
      if(id!=='freetime')return r;const box=document.getElementById('tdsExtra');if(!box)return r;
      const base=tdsBase||lifeLogKey(),ids=new Set([...document.querySelectorAll('#tdsMain .freeChipWrap')].map(w=>w.dataset.routineId));
      let h='';for(let i=0;i<7;i++){const k=periodAddDays(base,-i),ls=lines(k,ids);if(!ls.length)continue;
        h+=`<div class="ftwDay"><div class="ftwH"><b>${tdsDayLabel(k)}</b><em>${ls.length}개</em></div>${ls.map(row).join('')}</div>`;}
      if(h){const head=box.querySelector('.tdsSecT');box.innerHTML=(head?head.outerHTML:'<div class="tdsSecT">최근 7일</div>')+h;}
    }catch(e){console.warn(e);}
    return r;
  };
})();

/* ===== 퀵로그도 프리타임과 같게 (2026-12-03 1202-12 추가): 오늘 기록 캡슐 · 최근 7일 (E안) ===== */
(function(){
  const E=s=>escapeLife(String(s==null?'':s));
  const TOK=/⟪[a-z0-9_]+⟫\s*/g;
  const clean=t=>String(t||'').replace(/^기록\s+/,'').trim();
  const col=n=>{try{return qlColorByName(n)||'';}catch(e){return '';}};
  const rt=renderOneOffTodayLogs;
  renderOneOffTodayLogs=function(){
    const r=rt.apply(this,arguments);
    try{const root=document.getElementById('oneOffTodayLogs');if(root){
      const it=quickLogItems(lifeLogKey(),false);root.classList.add('ftPeek');
      root.innerHTML=it.map(x=>{const raw=String(x.n||''),ic=(raw.match(/⟪[a-z0-9_]+⟫/)||[])[0]||'',nm=raw.replace(TOK,'').trim(),v0=clean(x.t),v=/^했어요$/.test(v0)?'':v0; /* 1204-4 체크는 이름만 (프리타임과 같게) */
        return `<button type="button" class="ftPk" onclick="${E(x.c||'')}">${ic?`<span class="lbPkIco pkIco">${E(ic)}</span>`:''}<span class="pkNm">${E(nm)}</span>${v?`<small class="pkTm">${E(v)}</small>`:''}</button>`;}).join('');
    }}catch(e){console.warn(e);}
    return r;
  };
  const prev=tdsExtra;
  tdsExtra=function(id){
    const r=prev.apply(this,arguments);
    try{
      if(id!=='quicklog')return r;const box=document.getElementById('tdsExtra');if(!box)return r;
      const base=tdsBase||lifeLogKey();let h='';
      const hm=x=>{if(!x)return '';const d=new Date(x);return isNaN(d)?'':fmtHM(d);};
      const expand=(k,list)=>{const out=[];list.forEach(x=>{
        try{const m=/^openOneOffQuick\('([^']+)'\)$/.exec(x.c||'');const d=m&&loadOneOffDefinitions().find(q=>q.id===m[1]);
          if(d&&d.type==='numeric'&&window.lgNumMulti){const nl=lgNumMulti.list(k,d.id);if(nl.length&&nl.some(e=>e.at)){nl.forEach(e=>out.push({...x,t:formatDailyCareNumber(e.v)+(d.unit||''),R:hm(e.at)}));return;}}
          const mo=/^openOneOffLog\('([^']+)',(\d+),'([^']+)'\)$/.exec(x.c||'');if(mo){const lg=(loadOneOffLogs()[mo[3]]||[])[+mo[2]];if(lg&&lg.kind==='mood'){out.push({...x,R:lg.time||''});return;}}}catch(e){}
        out.push(x);});return out;};
      for(let i=0;i<7;i++){const k=periodAddDays(base,-i),it=expand(k,quickLogItems(k,false));if(!it.length)continue;
        h+=`<div class="ftwDay"><div class="ftwH"><b>${tdsDayLabel(k)}</b><em>${it.length}개</em></div>${it.map(x=>{const nm=String(x.n||'').replace(TOK,'').trim(),c=col(nm);
          /* 1216 메모(기록 틀)는 프리타임과 같은 모양: 왼쪽 내용 · 추가 칸 with 누구랑 / 오른쪽 장소 | 시간 */
          let L=clean(x.t),R=x.R||'';try{const m=/^openOneOffLog\('([^']+)',(\d+),'([^']+)'\)$/.exec(x.c||'');if(m){const lg=(loadOneOffLogs()[m[3]]||[])[+m[2]],t=tplGet(m[1]);
            if(lg&&t&&t.m&&String(lg.memo||'').trim()){const f=mtFormat(t,String(lg.memo));L=f.left||L;R=f.right||'';}}
            /* 식사 기록(간식 등)도 같은 모양: 오른쪽 장소 | 시각 */
            const sm=/^openSnackRecord\('([^']+)',(\d+)\)$/.exec(x.c||'');if(sm){const row=(loadSnackRecords()[sm[1]]||[])[+sm[2]];const d=row&&(loadOneOffDefinitions().find(q=>q.name===(row.label||snackBtn().name))||(!row.label&&snackBtn()));const t=d&&tplGet(d.id);
              if(row){let f=null;if(t&&t.m&&String(row.text||'').trim()){try{f=mtFormat(t,String(row.text));}catch(e){}}
                if(f){L=f.left||L;R=f.right||'';}else{const ps=String(row.text||'').split(' | ').map(x=>x.trim());L=ps.shift()||L;R=ps.filter(Boolean).join(' | ');}
                const tm=String(row.time||'').trim();if(tm&&!R.includes(tm))R=[R,tm].filter(Boolean).join(' | ');}}}catch(e){}
          const inner=`<i style="${c?`background:${c}`:''}"></i><span class="ftwN">${E(nm)}</span><span class="ftwL">${E(L)}</span><span class="ftwR">${E(R)}</span>`;
          return x.c?`<button type="button" class="ftwRow" onclick="${E(x.c)}">${inner}</button>`:`<div class="ftwRow">${inner}</div>`;}).join('')}</div>`;}
      if(h){const head=box.querySelector('.tdsSecT');box.innerHTML=(head?head.outerHTML:'<div class="tdsSecT">최근 7일</div>')+h;}
    }catch(e){console.warn(e);}
    return r;
  };
})();

/* ===== 1203-8 수치(연결 기록) 지우면 바로: 상자 체크 해제 · 캡슐 · 최근 7일에서 빠짐 ===== */
(function(){
  const del=deleteCustomDailyCareNumericRecord;
  const run=async function(){
    const id=dailyCareNumericPopupId,k=activeDateKey;const r=await del.apply(this,arguments);
    try{if(id&&String(id).startsWith('rl_')){ltSync([k]);renderLifeGuide();try{renderOneOffTodayLogs();}catch(e){}}}catch(e){console.warn(e);}
    return r;
  };
  deleteCustomDailyCareNumericRecord=run;
  const b=document.getElementById('dailyCareNumericDeleteBtn');if(b)b.onclick=run;
})();

/* ===== 1217 최근 7일 표시 규칙 (프리타임 · 퀵로그)
   - 체크 · 숫자(한 번) · 단계 · 시간(얼마나): 왼쪽 기록 / 오른쪽 기록한 시각
   - 시작~끝: 왼쪽 걸린 시간(시작 · 끝 시각은 빼고) / 오른쪽 끝난 시각
   - 메모: 왼쪽 '1번 칸 | 2번 칸 with 누구랑' / 오른쪽 '장소 | 시각'
   - 여러 개 기록은 한 기록씩 한 줄 · 오른쪽 시각은 줄마다 세로로 맞춤 ===== */
(function(){
  const E=s=>escapeLife(String(s==null?'':s));
  const TOK=/⟪[a-z0-9_]+⟫\s*/g;
  const HM=/^\d{1,2}:\d{2}$/;
  const hm=x=>{if(!x)return '';if(HM.test(String(x)))return String(x).padStart(5,'0');const d=new Date(x);return isNaN(d)?'':fmtHM(d);};
  const dur=m=>{m=Number(m)||0;try{return typeof lgDurText==='function'?lgDurText(m):formatDurationMin(m);}catch(e){return formatDurationMin(m);}};
  /* 오른쪽 '장소 | 시각' 나누기 */
  function split(right,fb){const ps=String(right||'').split(/\s*\|\s*/).map(s=>s.trim()).filter(Boolean);let T='';if(ps.length&&HM.test(ps[ps.length-1]))T=ps.pop().padStart(5,'0');return {P:ps.join(' | '),T:T||fb||''};}
  /* 기록 틀로 쓴 메모 한 줄 */
  function memo(tid,text,fb){
    const raw=String(text||'').trim();let t=null;try{t=tplGet(tid);}catch(e){}
    if(t&&t.m){try{const f=mtFormat(t,raw);const s=split(f.right,fb);return {L:f.left||raw,...s};}catch(e){}}
    const ps=raw.split(/\s*\|\s*/).map(x=>x.trim()).filter(Boolean);let T='';if(ps.length>1&&HM.test(ps[ps.length-1]))T=ps.pop().padStart(5,'0');
    let i=ps.findIndex(x=>/(^|\s)with\s/.test(x));if(i<0)i=ps.length>1?ps.length-2:0;
    return {L:ps.slice(0,i+1).join(' | ').replace(/with\s+(.+)$/,(m,a)=>'with '+a.split(/\s*[,，]\s*/).filter(Boolean).join('·')),P:ps.slice(i+1).join(' | '),T:T||fb||''};
  }
  const col=(n)=>{try{return qlColorByName(n)||'';}catch(e){return '';}};
  function freeRows(k,ids){
    const all=loadLifeLogs(),rs=loadLifeRoutines(),out=[];let rd={};try{rd=loadReadingLogs()||{};}catch(e){}
    (Array.isArray(all[k])?all[k]:[]).filter(l=>l&&ids.has(l.routineId)).forEach(l=>{
      const r=rs.find(x=>x.id===l.routineId);if(!r)return;
      let c='';try{c=ftDotHex(ftColorById(r.id))||'';}catch(e){}
      const tap=r.type==='check'&&!r.lt?'':`tdsEditFree('${k}','${r.id}')`,at=hm(l.loggedAt),push=o=>out.push({c,n:r.name,tap,P:'',T:at,...o});
      try{
        if(r.lt==='numeric'){const nl=window.lgNumMulti?lgNumMulti.list(k,'rl_'+r.id):[];
          if(nl.length){nl.forEach(e=>push({L:formatDailyCareNumber(e.v)+(r.ltUnit||''),T:hm(e.at)||at}));return;}
          const v=dailyCareNumericValue(k,'rl_'+r.id);if(v!=null&&v!==''){push({L:formatDailyCareNumber(v)+(r.ltUnit||'')});return;}}
        if(r.lt==='mood'){const ml=oneOffLogsOn(k,'rl_'+r.id);if(ml.length){ml.forEach(o=>push({L:[MOOD_LABELS[o.x.value]||'',o.x.memo||''].filter(Boolean).join(' · '),T:hm(o.x.time||o.x.at)||at}));return;}}
        if(r.type==='time'&&r.range&&window.lgRanges){const rg=lgRanges.get('rt',r.id,k);if(rg.length){rg.forEach(x=>push({L:dur(x.minutes),T:x.end||at}));return;}}
        if(r.type==='time'){
          const books=(r.id==='free_read'||r.name==='독서')&&Array.isArray(rd[k])?rd[k].filter(x=>x&&Number(x.minutes)>0):[];
          if(books.length){let sum=0;books.forEach(b=>{sum+=Number(b.minutes)||0;push({L:[dur(b.minutes),readingTitleOf(b.bookId)].filter(Boolean).join(' · ')});});
            const rest=(Number(l.duration)||0)-sum;if(rest>0)push({L:dur(rest)});return;}
          push({L:dur(l.duration)});return;}
        if(r.type==='check'&&!r.lt){push({L:'했어요'});return;}
        const ents=freeLogEntries(l);
        if(ents.length){const v=r.lt?'':(r.type==='free'?'':ftVal(r,l));ents.forEach((e,j)=>{const m=memo(r.id,e,at);push({L:[j?'':v,m.L].filter(Boolean).join(' · '),P:m.P,T:m.T});});return;}
        push({L:ftVal(r,l)});
      }catch(e){console.warn(e);push({L:''});}
    });
    return out;
  }
  function qlRows(k){
    const out=[],defs=loadOneOffDefinitions();
    quickLogItems(k,false).forEach(x=>{
      const nm=String(x.n||'').replace(TOK,'').trim(),c=col(nm),tap=x.c||'',push=o=>out.push({c,n:nm,tap,P:'',T:'',...o});
      const clean=t=>String(t||'').replace(/^기록\s+/,'').trim();
      try{
        let m=/^openOneOffLog\('([^']+)',(\d+),'([^']+)'\)$/.exec(tap);
        if(m){const lg=(loadOneOffLogs()[m[3]]||[])[+m[2]],T=hm(lg&&(lg.time||lg.at));
          if(lg&&lg.kind==='mood'){push({L:clean(x.t),T});return;}
          if(lg&&String(lg.memo||'').trim()&&(lg.kind==='memo'||lg.kind==='meal')){const r=memo(m[1],lg.memo,T);push(r);return;}
          push({L:clean(x.t)||'했어요',T});return;}
        m=/^openSnackRecord\('([^']+)',(\d+)\)$/.exec(tap);
        if(m){const row=(loadSnackRecords()[m[1]]||[])[+m[2]];const d=row&&(defs.find(q=>q.name===(row.label||snackBtn().name))||(!row.label&&snackBtn()));
          const r=memo(d&&d.id,row&&row.text,row&&row.time);push(r);return;}
        m=/^openOneOffQuick\('([^']+)'\)$/.exec(tap);
        if(m){const id=m[1],d=defs.find(q=>q.id===id),qk=typeof qkOf==='function'?qkOf(id):'';
          if(qk==='range'&&window.lgRanges){const rg=lgRanges.get('ql',id,k);if(rg.length){rg.forEach(z=>push({L:dur(z.minutes),T:z.end||''}));return;}}
          if(qk==='time'){push({L:dur(dailyCareNumericValue(k,id)),T:hm(window.lgQlTimeAt?lgQlTimeAt(id,k):'')});return;}
          if(d&&d.type==='numeric'&&window.lgNumMulti){const nl=lgNumMulti.list(k,id);if(nl.length){nl.forEach(e=>push({L:formatDailyCareNumber(e.v)+(d.unit||''),T:hm(e.at)}));return;}}}
      }catch(e){console.warn(e);}
      push({L:clean(x.t)});
    });
    return out;
  }
  const row=x=>{const R=`<span class="ftwR">${x.P?`<span class="ftwP">${E(x.P)}${x.T?' |':''}</span>`:''}<span class="ftwT">${E(x.T)}</span></span>`;
    const inner=`<i style="${x.c?`background:${x.c}`:''}"></i><span class="ftwN">${E(x.n)}</span><span class="ftwL">${E(x.L)}</span>${R}`;
    return x.tap?`<button type="button" class="ftwRow" onclick="${E(x.tap)}">${inner}</button>`:`<div class="ftwRow">${inner}</div>`;};
  const prev=tdsExtra;
  tdsExtra=function(id){
    const r=prev.apply(this,arguments);
    try{
      if(id!=='freetime'&&id!=='quicklog')return r;const box=document.getElementById('tdsExtra');if(!box)return r;
      const base=tdsBase||lifeLogKey();let ids=null;
      if(id==='freetime')ids=new Set([...document.querySelectorAll('#tdsMain .freeChipWrap')].map(w=>w.dataset.routineId));
      let h='';for(let i=0;i<7;i++){const k=periodAddDays(base,-i),ls=id==='freetime'?freeRows(k,ids):qlRows(k);if(!ls.length)continue;
        h+=`<div class="ftwDay"><div class="ftwH"><b>${tdsDayLabel(k)}</b><em>${ls.length}개</em></div>${ls.map(row).join('')}</div>`;}
      if(h){const head=box.querySelector('.tdsSecT');box.innerHTML=(head?head.outerHTML:'<div class="tdsSecT">최근 7일</div>')+h;}
    }catch(e){console.warn(e);}
    return r;
  };
  window.lgRecentRows={free:freeRows,ql:qlRows};
})();

/* ===== 1217 퀵로그 타이머: 재는 중이면 지난 시간을 1초마다 (프리타임과 같게) ===== */
(function(){
  function tick(){try{const t=qtGet();if(!t)return;document.querySelectorAll('#oneOffQuickRow .snackQuickBtn.qtRun .qtTag').forEach(e=>{e.textContent=formatTimerElapsed((Date.now()-t.start)/60000);});}catch(e){}}
  const rq=renderOneOffQuick;renderOneOffQuick=function(){const r=rq.apply(this,arguments);tick();return r;};
  setInterval(tick,1000);
})();
