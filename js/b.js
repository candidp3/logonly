/* ===== 판매용: 첫 실행 안내 (온보딩) =====
   - 처음 설치한 사람에게만 한 번 보여줌 (onboardingDone_v1)
   - 고른 내용은 기존 저장 구조 그대로 사용: 데일리케어 정의/삭제 목록, 루틴 목록, 상자 보이기, 생리주기·숨참기 켜기 */
const OB_KEY='onboardingDone_v1';
const OB_CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
/* 기본은 누구나 공감하는 항목(물·수면·컨디션), 단백질은 켜서 쓰는 선택 항목 */
const OB_CARE=[
  {id:'water',ic:'drop',name:'물',desc:'하루 마신 물의 양',ex:'버튼 한 번에 +120ml',unit:'ml',step:250,min:250,max:5000,def:2000,on:true},
  {id:'sleep',ic:'moon',name:'수면',desc:'잠든 시간과 일어난 시간',ex:'취침 → 기상 누르면 7시간 30분',unit:'시간',step:.5,min:3,max:12,def:7,on:true},
  {id:'condition',ic:'smile',name:'오늘의 컨디션',desc:'다섯 가지 얼굴 중 하나만 톡',ex:'오늘 컨디션: 좋음',on:true,noTarget:true},
  {id:'protein',ic:'dumbbell',name:'식단 챙기기 (단백질)',desc:'다이어트·운동 중 단백질 섭취량',ex:'닭가슴살 먹고 +20g',unit:'g',step:10,min:10,max:300,def:80,on:false}
];
const OB_ROUTINE_IC={breakfast_brush:'tooth',breakfast_water:'drop',breakfast_meal:'egg',morning_stretch:'pulse',lunch_meal:'bowl',lunch_walk:'shoe',afternoon_work:'sun',evening_dinner:'salad',evening_exercise:'dumbbell'};
const OB_BLOCK_NAME={breakfast:'아침',morning:'오전',lunch:'점심',afternoon:'오후',evening:'저녁'};
const OB_FEATURES=[
  {id:'freetime',ic:'timer',name:'취미 타이머',desc:'독서·운동처럼 여유 있을 때 하는 활동 기록',ex:'독서 32분 · 운동 ✓'},
  {id:'quicklog',ic:'pencil',name:'빠른 기록',desc:'간식·체중처럼 필요할 때만 한 줄로',ex:'간식: 쿠키 · 체중 52kg'},
  {id:'project',ic:'calendar',name:'프로젝트',desc:'할 일과 마감일을 단계별로 관리',ex:'여행 준비 2/5 · D-3'},
  {id:'period',ic:'heart',name:'생리주기',desc:'기간을 기록하면 다음 시작일을 예측',ex:'다음 시작 예정 11.28'},
  {id:'static',ic:'wind',name:'숨참기 훈련',desc:'프리다이빙용 CO2·O2 테이블과 숨참기 기록',ex:'CO2 8세트 · 최고 2분 10초'}
];
let obStep=0,obSel=null;
function obIcon(n){try{return appIconSvg(n)||'';}catch(e){return '';}}
function obInitSel(){
  const routines=(typeof LIFE_DEFAULT_ROUTINES!=='undefined'?LIFE_DEFAULT_ROUTINES:[]).filter(r=>r.block!=='free');
  obSel={
    care:Object.fromEntries(OB_CARE.map(c=>[c.id,{on:c.on!==false,target:c.def}])),
    routines:Object.fromEntries(routines.map(r=>[r.id,true])),
    features:Object.fromEntries(OB_FEATURES.map(f=>[f.id,false]))
  };
}
function obSteps(){return ['welcome','care','routine','feature','done'];}
function obRender(){
  const steps=obSteps(),key=steps[obStep],body=document.getElementById('obBody');
  document.getElementById('obBarFill').style.width=`${Math.round(obStep/(steps.length-1)*100)}%`;
  document.getElementById('obBack').hidden=obStep===0;
  document.getElementById('obSkip').style.visibility=(key==='done')?'hidden':'visible';
  const next=document.getElementById('obNext'),note=document.getElementById('obNote');note.textContent='';
  let h='';
  if(key==='welcome'){
    h=`<div class="obHero"><div class="obHeroIco">${obIcon('sparkle')}</div>
      <h1 class="obTitle">하루의 최소한만,\n가볍게 남겨요</h1>
      <p class="obSub">못 한 날이 있어도 괜찮아요.\n꼭 필요한 것만 골라서 시작해 볼게요.</p></div>`;
    next.textContent='시작하기';note.innerHTML='1분이면 끝나요 · <button type="button" class="obLink" onclick="obRestore()">백업 파일로 불러오기</button>'+((window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform())?'<br><button type="button" class="obLink" onclick="cbRestoreFromDrive()">구글 계정 백업에서 불러오기</button>':'');
  }else if(key==='care'){
    h=`<h1 class="obTitle">매일 가볍게 챙길 것을\n골라주세요</h1><p class="obSub">필요한 것만 켜세요. 목표는 대략 정해도 돼요.</p><div class="obList">`+
      OB_CARE.map(c=>{const s=obSel.care[c.id];const v=c.id==='water'?Number(s.target).toLocaleString():s.target;
        return `<div class="obItem${s.on?' on':''}" role="button" tabindex="0" onclick="obToggle('care','${c.id}')"><span class="obIco">${obIcon(c.ic)}</span>
        <span class="obTxt"><div class="obName">${c.name}</div><div class="obDesc">${c.desc}</div>${c.ex?`<div class="obEx">예) ${c.ex}</div>`:''}
        ${c.noTarget?'':`<div class="obStep" onclick="event.stopPropagation()"><button type="button" onclick="obAdj('${c.id}',-1)" aria-label="줄이기">−</button><b>목표 ${v}${c.unit}</b><button type="button" onclick="obAdj('${c.id}',1)" aria-label="늘리기">＋</button></div>`}</span>
        <span class="obChk">${OB_CHECK}</span></div>`;}).join('')+`</div>`;
    next.textContent='다음';
  }else if(key==='routine'){
    const routines=LIFE_DEFAULT_ROUTINES.filter(r=>r.block!=='free');let last='';
    h=`<h1 class="obTitle">하루 루틴을\n골라볼까요?</h1><p class="obSub">예시예요. 마음에 드는 것만 남기고,\n내 루틴은 나중에 직접 추가할 수 있어요.</p><div class="obList">`+
      routines.map(r=>{let g='';if(r.block!==last){last=r.block;g=`<div class="obGroup">${OB_BLOCK_NAME[r.block]||''}</div>`;}
        const on=obSel.routines[r.id];const d=r.type==='time'&&r.target?`목표 ${r.target}${r.unit||'분'}`:(r.recurrence==='weekday'?'평일만':'매일');
        return g+`<button type="button" class="obItem${on?' on':''}" onclick="obToggle('routines','${r.id}')"><span class="obIco">${obIcon(OB_ROUTINE_IC[r.id]||'star')}</span>
        <span class="obTxt"><div class="obName">${escapeLife(r.name)}</div><div class="obDesc">${d}</div></span><span class="obChk">${OB_CHECK}</span></button>`;}).join('')+`</div>`;
    const n=Object.values(obSel.routines).filter(Boolean).length;
    next.textContent=n?`다음 · ${n}개 선택`:"루틴 없이 다음";
  }else if(key==='feature'){
    h=`<h1 class="obTitle">더 쓰고 싶은 기능이\n있나요?</h1><p class="obSub">필요한 것만 켜세요. 안 골라도 괜찮아요.\nSETTING에서 언제든 켜고 끌 수 있어요.</p><div class="obList">`+
      OB_FEATURES.map(f=>`<button type="button" class="obItem${obSel.features[f.id]?' on':''}" onclick="obToggle('features','${f.id}')"><span class="obIco">${obIcon(f.ic)}</span>
        <span class="obTxt"><div class="obName">${f.name}</div><div class="obDesc">${f.desc}</div>${f.ex?`<div class="obEx">예) ${f.ex}</div>`:''}</span><span class="obChk">${OB_CHECK}</span></button>`).join('')+`</div>`;
    next.textContent=Object.values(obSel.features).some(Boolean)?'다음':'지금은 괜찮아요';
  }else{
    h=`<h1 class="obTitle">준비 끝!\n이런 화면으로 시작해요</h1>
      <p class="obSub">오늘 할 수 있는 만큼만 체크해 보세요.\n고른 항목은 SETTING에서 언제든 바꿀 수 있어요.</p>${obPreviewHTML()}`;
    next.textContent='오늘 시작하기';
  }
  body.innerHTML=`<div class="obPane">${h}</div>`;body.scrollTop=0;
}
function obRoutineIc(r){return OB_ROUTINE_IC[r.id]||((String(r.icon||'').match(/⟪([a-z0-9_]+)⟫/)||[])[1])||'star';}
/* 준비 끝 화면: 고른 항목으로 만든 TODAY 미리보기 */
function obPreviewHTML(){
  const care=OB_CARE.filter(c=>obSel.care[c.id]&&obSel.care[c.id].on);
  const routines=LIFE_DEFAULT_ROUTINES.filter(r=>r.block!=='free'&&obSel.routines[r.id]);
  const blocks=[...new Set(routines.map(r=>OB_BLOCK_NAME[r.block]).filter(Boolean))];
  const free=LIFE_DEFAULT_ROUTINES.filter(r=>r.block==='free');
  const ic=x=>`<span class="obPvIc">${obIcon(x)}</span>`;
  const sec=(title,body)=>`<div class="obPvSec"><div class="obPvTitle">${title}</div>${body}</div>`;
  let h='';
  if(care.length)h+=sec('DAILY CARE',`<div class="obPvChips">${care.map(c=>`<span class="obPvChip">${ic(c.ic)}${c.name.replace(/ \(.+\)$/,'').replace('식단 챙기기','단백질').replace('오늘의 ','')}</span>`).join('')}</div>`);
  if(routines.length)h+=sec('루틴',`<div class="obPvLine">${blocks.join(' · ')} · ${routines.length}개</div>`);
  if(obSel.features.freetime)h+=sec('FREE TIME',`<div class="obPvChips">${free.map(r=>`<span class="obPvChip">${ic(obRoutineIc(r))}${escapeLife(r.name)}</span>`).join('')}</div>`);
  if(obSel.features.project)h+=sec('PROJECTS','<div class="obPvLine">할 일과 마감일</div>');
  if(obSel.features.quicklog||obSel.features.static)h+=sec('QUICK LOG',`<div class="obPvLine">${obSel.features.static?'숨참기 · ':''}필요할 때만 한 줄 기록</div>`);
  h+=sec('NOTE','<div class="obPvLine">오늘의 메모</div>');
  const extra=[obSel.features.period?'생리주기는 CALENDAR에':'',].filter(Boolean);
  return `<div class="obPv"><div class="obPvHead">TODAY</div>${h}${extra.length?`<div class="obPvFoot">${extra.join(' · ')}</div>`:''}</div>`;
}
function obToggle(group,id){
  if(group==='care')obSel.care[id].on=!obSel.care[id].on;else obSel[group][id]=!obSel[group][id];
  const y=document.getElementById('obBody').scrollTop;obRender();document.getElementById('obBody').scrollTop=y;
}
function obAdj(id,dir){
  const c=OB_CARE.find(x=>x.id===id),s=obSel.care[id];
  s.target=Math.min(c.max,Math.max(c.min,Math.round((s.target+dir*c.step)*10)/10));
  const y=document.getElementById('obBody').scrollTop;obRender();document.getElementById('obBody').scrollTop=y;
}
function obGo(d){
  const steps=obSteps();
  if(d>0&&obStep===steps.length-1){obFinish(false);return;}
  obStep=Math.max(0,Math.min(steps.length-1,obStep+d));obRender();
}
function obApply(){
  /* 1) 데일리케어: 안 고른 기본 항목은 삭제 목록으로, 목표값은 정의에 저장 */
  const deleted=loadDailyCareDeletedIds();
  OB_CARE.filter(c=>!c.noTarget).forEach(c=>{if(obSel.care[c.id].on)deleted.delete(c.id);else deleted.add(c.id);});
  saveDailyCareDeletedIds(deleted);
  const defs=loadDailyCareDefinitions().map(d=>obSel.care[d.id]&&obSel.care[d.id].on?{...d,target:obSel.care[d.id].target}:d);
  saveDailyCareDefinitions(defs);
  /* 2) 루틴: 고른 예시 + FREE TIME 예시 */
  const list=lifeClone(LIFE_DEFAULT_ROUTINES).filter(r=>r.block==='free'||obSel.routines[r.id]);
  try{localStorage.setItem(ROUTINE_LAYOUT_V2_KEY,'done');localStorage.setItem(LEGACY_MIGRATION_KEY,'done');}catch(e){}
  saveLifeRoutines(list);
  /* 3) 추가 기능 켜기 */
  const vis=secVisLoad();['freetime','quicklog','project'].forEach(k=>{vis[k]=!!obSel.features[k];});
  /* 오늘의 컨디션: QUICK LOG의 '상태' 기록으로 추가하고 QUICK LOG 상자를 켬 */
  if(obSel.care.condition&&obSel.care.condition.on){
    const defs=loadDailyCareDefinitions();
    if(!defs.some(d=>d.id==='condition'))defs.push(LG_CONDITION_DEF);
    saveDailyCareDefinitions(defs);
  }
  try{localStorage.setItem(SECVIS_KEY,JSON.stringify(vis));}catch(e){}
  try{localStorage.setItem('periodEnabled_v1',obSel.features.period?'1':'0');}catch(e){}
  try{localStorage.setItem(ST_ON_KEY,obSel.features.static?'1':'0');}catch(e){}
}
let obPreviewOnly=false;
function obReplay(){obPreviewOnly=true;try{['calendar','books','record','backup'].forEach(v=>localStorage.removeItem('logonly_coach_'+v));}catch(e){}obStart();}
function obFinish(skipped){
  if(obPreviewOnly){obPreviewOnly=false;document.getElementById('obRoot').classList.add('hide');try{lifeNavigate('today');}catch(e){}setTimeout(coachStart,300);return;}
  try{if(!skipped)obApply();localStorage.setItem(OB_KEY,'done');sessionStorage.setItem('logonly_just_onboarded','1');}catch(e){console.error(e);}
  location.reload();
}
/* 판매용: 시간형 데일리케어 — 기록 전 '목표 7시간', 기록 후 '기록 7시간 30분' (세부 시각은 카드를 누르면) */
(function(){
  if(typeof renderSleep!=='function')return;
  const prev=renderSleep;
  renderSleep=function(){
    const r=prev.apply(this,arguments);
    try{
      const el=document.getElementById('sleepText');if(!el)return r;
      if(loadSleepSession()?.startAt)return r;
      const def=dailyCareDef('sleep')||{},t=Number(def.target)||0;
      const x=calendarDaySleepRecord(activeDateKey);
      if(Number.isFinite(x.dur))el.textContent=`기록 ${formatDailyCareDuration(x.dur)}`;
      else el.textContent=t?`목표 ${formatDailyCareDuration(Math.round(t*60))}`:'기록 없음';
    }catch(e){}
    return r;
  };
  try{renderSleep();}catch(e){}
})();
(function(){
  if(typeof renderCustomDailyCare!=='function')return;
  const prev=renderCustomDailyCare;
  renderCustomDailyCare=function(){
    const r=prev.apply(this,arguments);
    try{
      loadDailyCareDefinitions().map(normalizeDailyCareDefinition).filter(d=>!d.builtin&&!d.oneOff&&d.type==='duration').forEach(d=>{
        const meta=document.querySelector(`.dailyCareItemCard[data-daily-care-id="${d.id}"] .dailyCareMeta`);if(!meta)return;
        if(getDailyCareDurationSession(d.id)?.startAt)return;
        const raw=readDailyCareMetricValue(activeDateKey,d.id),val=raw&&typeof raw==='object'?raw:null;
        const g=Number(d.durationGoalMinutes)||0;
        if(val&&Number.isFinite(Number(val.minutes)))meta.textContent=`기록 ${formatDailyCareDuration(Number(val.minutes))}`;
        else if(!val||(!val.start&&!val.end))meta.textContent=g?`목표 ${formatDailyCareDuration(g)}`:'기록 없음';
      });
    }catch(e){}
    return r;
  };
  try{renderCustomDailyCare();}catch(e){}
})();
/* 판매용: 시간 기록 수정 창에 11.89… 같은 소수 대신 반올림한 분으로 표시 */
(function(){
  if(typeof openRoutineInputSheet!=='function')return;
  const prev=openRoutineInputSheet;
  openRoutineInputSheet=function(ctx){
    if(ctx&&ctx.mode==='time'&&ctx.value!==''&&ctx.value!==null&&ctx.value!==undefined&&Number.isFinite(Number(ctx.value))){
      const v=Number(ctx.value);ctx={...ctx,value:v>0?Math.max(1,Math.round(v)):0};
    }
    return prev.call(this,ctx);
  };
})();
/* ===== 로그온리: 데일리케어 '컨디션' (얼굴 5단계, 값 1~5를 숫자형으로 저장 → 캘린더·RECORD에도 남음) ===== */
const LG_CONDITION_DEF={id:'condition',name:'컨디션',icon:'⟪smile⟫',type:'numeric',special:'mood',unit:'',target:0,enabled:true};
const LG_MOOD_LABEL=['','매우 나쁨','나쁨','보통','좋음','매우 좋음'];
function lgIsMood(d){return d&&(d.special==='mood'||d.id==='condition');}
function lgSetMood(id,n){
  const cur=dailyCareNumericValue(activeDateKey,id);
  if(cur===n){const all=getDailyCareValues();if(all[activeDateKey]){delete all[activeDateKey][id];localStorage.setItem(DAILY_CARE_VALUES_KEY,JSON.stringify(all));}}
  else writeDailyCareMetricValue(activeDateKey,id,n);
  renderCustomDailyCare();try{renderDailyCareDashboard();}catch(e){}
}
function lgOpenMood(id){
  const d=loadDailyCareDefinitions().find(x=>x.id===id)||{name:'컨디션'};
  const v=dailyCareNumericValue(activeDateKey,id);
  let el=document.getElementById('lgMoodSheet');
  if(!el){el=document.createElement('div');el.id='lgMoodSheet';el.className='lifeModal';el.onclick=e=>{if(e.target===el)lgCloseMood();};document.body.appendChild(el);}
  el.innerHTML=`<div class="lifeSheet"><div class="lifeSheetHead"><b>오늘의 ${escapeLife(d.name||'컨디션')}</b><button class="lifeClose" onclick="lgCloseMood()">×</button></div>
    <div class="lgMoodPick">${[1,2,3,4,5].map(n=>`<button type="button" class="${v===n?'on':''}" onclick="lgSetMood('${id}',${n});lgCloseMood()"><span>${appIconSvg('mood'+n)}</span><small>${LG_MOOD_LABEL[n]}</small></button>`).join('')}</div>
    <div class="lgMoodHint">${v?'같은 얼굴을 한 번 더 누르면 기록이 지워져요.':'지금 느낌에 가까운 얼굴을 하나만 골라요.'}</div></div>`;
  el.classList.remove('hide');
}
function lgCloseMood(){document.getElementById('lgMoodSheet')?.classList.add('hide');}
(function(){
  if(typeof renderCustomDailyCare!=='function')return;
  const prev=renderCustomDailyCare;
  renderCustomDailyCare=function(){
    const r=prev.apply(this,arguments);
    try{
      loadDailyCareDefinitions().filter(lgIsMood).forEach(d=>{
        const card=document.querySelector(`.dailyCareItemCard[data-daily-care-id="${d.id}"]`);if(!card)return;
        const v=dailyCareNumericValue(activeDateKey,d.id);
        card.setAttribute('onclick',`lgOpenMood('${d.id}')`);card.setAttribute('onkeydown',`if(event.key==='Enter'||event.key===' ')lgOpenMood('${d.id}')`);
        card.classList.add('lgMoodCard');
        const meta=card.querySelector('.dailyCareMeta');if(meta)meta.textContent=v?LG_MOOD_LABEL[v]||'':'눌러서 기록';
        card.querySelector('.lgMoodNow')?.remove();
        if(v)card.insertAdjacentHTML('beforeend',`<div class="lgMoodNow" aria-hidden="true">${appIconSvg('mood'+v)}</div>`);
      });
    }catch(e){}
    return r;
  };
  try{renderCustomDailyCare();}catch(e){}
})();

/* ===== 로그온리: 기록 보호 =====
   1) 브라우저/폰이 저장 공간을 정리할 때 이 앱 기록은 지우지 않도록 요청
   2) 백업을 불러오기 직전 상태를 따로 보관 (잘못 불러와도 되돌릴 수 있게)
   3) 불러오기·자동 백업 복원 시 자동 백업 기록은 지우지 않음 */
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persisted().then(p=>{if(!p)navigator.storage.persist();});}catch(e){}
const LG_PRE_RESTORE_KEY='__pre_restore__';
(function(){
  if(typeof applyLocalStorageSnapshot!=='function')return;
  applyLocalStorageSnapshot=function(snapshot){
    const keep={};
    try{
      const cur=snapshotLocalStorage();Object.keys(cur).forEach(k=>{if(k.startsWith(AUTO_BACKUP_PREFIX)||k===LG_PRE_RESTORE_KEY)delete cur[k];});
      keep[LG_PRE_RESTORE_KEY]=JSON.stringify({savedAt:new Date().toISOString(),localStorage:cur});
    }catch(e){}
    BACKUP_EXCLUDED_KEYS.forEach(k=>{const v=localStorage.getItem(k);if(v!==null)keep[k]=v;});
    getAutoBackupKeys().forEach(k=>{const v=localStorage.getItem(k);if(v!==null)keep[k]=v;});
    localStorage.clear();
    Object.entries(snapshot||{}).forEach(([k,v])=>{
      if(v!==null&&v!==undefined&&!BACKUP_EXCLUDED_KEYS.has(k)&&!String(k).startsWith(AUTO_BACKUP_PREFIX)&&k!==LG_PRE_RESTORE_KEY)localStorage.setItem(k,String(v));
    });
    Object.entries(keep).forEach(([k,v])=>{try{localStorage.setItem(k,v);}catch(e){}});
  };
})();
/* 루틴체크(개인용) 백업을 로그온리에 복원할 때: 로그온리에서만 기본으로 꺼 둔 기능(FREE TIME·PROJECTS·QUICK LOG)은
   루틴체크에서 켜져 있던 것과 같게 맞춤. 루틴체크 백업에는 onboardingDone_v1이 없어서 구분할 수 있음 */
(function(){
  const base=applyLocalStorageSnapshot;
  applyLocalStorageSnapshot=function(snapshot){
    const r=base.apply(this,arguments);
    try{
      const s=snapshot||{};
      if(!Object.prototype.hasOwnProperty.call(s,OB_KEY)){
        let v={};try{v=JSON.parse(s[SECVIS_KEY]||'{}')||{};}catch(e){v={};}
        SECVIS_DEFAULT_OFF.forEach(id=>{if(v[id]===undefined)v[id]=true;});
        localStorage.setItem(SECVIS_KEY,JSON.stringify(v));
        localStorage.setItem(OB_KEY,'done');localStorage.setItem(COACH_KEY,'done');
      }
    }catch(e){}
    return r;
  };
})();
async function lgUndoRestore(){
  let d=null;try{d=JSON.parse(localStorage.getItem(LG_PRE_RESTORE_KEY)||'null');}catch(e){}
  if(!d||!d.localStorage)return appAlert('되돌릴 기록이 없어요.');
  const t=new Date(d.savedAt);
  if(!await appConfirm(`백업을 불러오기 전 상태(${t.getMonth()+1}.${t.getDate()} ${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')})로 되돌릴까요?`))return;
  const snap=d.localStorage;applyLocalStorageSnapshot(snap);
  appAlert('되돌렸어요. 앱을 새로고침해 주세요.');
}
(function(){
  const box=document.getElementById('autoBackupStatus');
  const host=box?box.closest('.backupPart'):null;
  if(host&&!document.getElementById('lgUndoRestoreBtn'))host.insertAdjacentHTML('beforeend','<button type="button" id="lgUndoRestoreBtn" class="settingsBtn uiActionSm" style="margin-top:8px" onclick="lgUndoRestore()">백업 불러오기 전으로 되돌리기</button>');
})();
/* ===== 첫 TODAY 말풍선 안내 (처음 한 번만) ===== */
const COACH_KEY='logonly_coach_v1';
const COACH_STEPS=[
  {sel:()=>document.querySelector('#viewToday .dailyCareBlock'),t:'매일 챙길 것',p:'버튼을 누르면 바로 기록돼요. 카드를 누르면 직접 입력하거나 고칠 수 있어요.'},
  {sel:()=>document.querySelector('#lifeGuide .lifeBlock')||document.getElementById('lifeGuide'),t:'시간대별 루틴',p:'시간대를 누르면 할 일이 펼쳐져요. 못 한 날이 있어도 괜찮아요. 한 것만 체크하면 끝이에요.'},
  {sel:()=>document.querySelector('.bottomNav, nav')||document.getElementById('navCalendar'),t:'기록 모아 보기',p:'남긴 기록은 ‘달력’과 ‘기록’에 차곡차곡 모여요. 항목과 기능은 ‘설정’에서 언제든 바꿀 수 있어요.'}
];
let coachI=0;
function coachRender(){
  const root=document.getElementById('coachRoot');if(!root)return;
  const st=COACH_STEPS[coachI],el=st.sel();
  if(!el){coachNext();return;}
  el.scrollIntoView({block:'center',behavior:'instant'});
  requestAnimationFrame(()=>{
    const r=el.getBoundingClientRect(),pad=6,vh=window.innerHeight;
    const hole=root.querySelector('.coachHole'),tip=root.querySelector('.coachTip');
    Object.assign(hole.style,{left:(r.left-pad)+'px',top:(r.top-pad)+'px',width:(r.width+pad*2)+'px',height:(Math.min(r.height,vh*0.55)+pad*2)+'px'});
    tip.innerHTML=`<b>${st.t}</b><p>${st.p}</p><div class="coachNav"><span>${coachI+1} / ${COACH_STEPS.length}</span><div><button type="button" class="coachSkip" onclick="coachEnd()">${coachI<COACH_STEPS.length-1?'건너뛰기':''}</button><button type="button" class="coachNext" onclick="coachNext()">${coachI<COACH_STEPS.length-1?'다음':'시작하기'}</button></div></div>`;
    const below=r.top+Math.min(r.height,vh*0.55)+pad+14;
    if(below+170<vh){tip.style.top=below+'px';tip.style.bottom='';}else{tip.style.top='';tip.style.bottom=(vh-r.top+pad+14)+'px';}
  });
}
function coachNext(){coachI++;if(coachI>=COACH_STEPS.length)coachEnd();else coachRender();}
function coachEnd(){try{localStorage.setItem(COACH_KEY,'done');}catch(e){}document.getElementById('coachRoot')?.remove();window.scrollTo(0,0);}
function coachStart(){
  if(document.getElementById('coachRoot'))return;
  const root=document.createElement('div');root.id='coachRoot';root.innerHTML='<div class="coachHole"></div><div class="coachTip"></div>';
  document.body.appendChild(root);coachI=0;coachRender();
}
(function(){
  let done=null,ob=null;try{done=localStorage.getItem(COACH_KEY);ob=localStorage.getItem(OB_KEY);}catch(e){}
  /* 온보딩을 막 마친 첫 실행에만 */
  if(done||!ob)return;
  let fresh=false;try{fresh=sessionStorage.getItem('logonly_just_onboarded')==='1';sessionStorage.removeItem('logonly_just_onboarded');}catch(e){}
  if(!fresh){try{localStorage.setItem(COACH_KEY,'done');}catch(e){}return;}
  setTimeout(coachStart,600);
})();
/* ===== 루틴 추가: 단계별(토스식) — 새로 만들 때만. 수정은 기존 한 화면 =====
   원칙: 추천 항목은 2번 탭, 직접 만들어도 최대 3단계, 언제든 '바로 추가', 세부 옵션은 '자세히 설정' */
const RW_PRESETS=[
  {name:'물 한 잔',ic:'drop',type:'check'},{name:'영양제',ic:'pill',type:'check'},{name:'양치',ic:'tooth',type:'check'},
  {name:'스트레칭',ic:'pulse',type:'time',target:10},{name:'산책',ic:'shoe',type:'time',target:20},{name:'독서',ic:'book',type:'time',target:30},
  {name:'명상',ic:'wind',type:'time',target:5},{name:'일기 쓰기',ic:'pencil',type:'check'},{name:'정리정돈',ic:'sparkle',type:'check'},
  {name:'외국어 공부',ic:'speak',type:'time',target:20},{name:'샤워',ic:'shower',type:'check'},{name:'일찍 자기',ic:'bed',type:'check'}
];
const RW_FREE_PRESETS=[
  {name:'독서',ic:'book',type:'time'},{name:'산책',ic:'shoe',type:'time'},{name:'운동',ic:'dumbbell',type:'check'},{name:'음악 듣기',ic:'music',type:'check'},
  {name:'그림 그리기',ic:'palette',type:'time'},{name:'게임',ic:'gamepad',type:'time'},{name:'영화·드라마',ic:'cinema',type:'check'},{name:'자전거',ic:'bike',type:'time'},{name:'그냥 쉬기',ic:'cloud',type:'check'}
];
const RW_ICON_WORDS=[[/물|수분/,'drop'],[/약|영양|비타민/,'pill'],[/책|독서|읽/,'book'],[/걷|산책/,'shoe'],[/스트레칭|요가/,'pulse'],[/운동|헬스|근력|스쿼트|푸시업|플랭크|런지/,'dumbbell'],[/폴/,'poledance'],
  [/명상|호흡/,'wind'],[/일기|메모|쓰기|글/,'pencil'],[/양치|치실/,'tooth'],[/잠|수면|취침/,'bed'],[/커피/,'coffee'],[/청소|정리/,'sparkle'],[/밥|식사|아침|점심|저녁/,'bowl'],
  [/영어|외국어|말하기|회화/,'speak'],[/공부|업무|일하기|코딩/,'laptop'],[/샤워|목욕/,'shower'],[/세안|스킨|팩/,'facecare'],[/음악|노래|피아노|기타/,'music'],[/그림|드로잉/,'palette'],
  [/자전거/,'bike'],[/게임/,'gamepad'],[/영화|드라마/,'cinema'],[/사진/,'camera'],[/강아지|고양이|산책시키/,'paw'],[/과일|사과/,'apple'],[/채소|샐러드/,'salad'],[/뜨개/,'yarn'],[/휴식|쉬기/,'cloud'],[/전화|연락/,'phone']];
function rwGuessIcon(name){const n=String(name||'');for(const [re,ic] of RW_ICON_WORDS)if(re.test(n)&&APP_ICON_MAP[ic])return ic;return 'star';}
const RW_TYPES=[
  {id:'check',ic:'star',name:'체크',desc:'했는지만 톡 표시',ex:'영양제 ✓'},
  {id:'time',ic:'timer',name:'시간',desc:'몇 분 했는지 기록 (타이머 가능)',ex:'스트레칭 12분'},
  {id:'count',ic:'pulse',name:'횟수·개수',desc:'몇 번, 몇 개 했는지',ex:'스쿼트 30 / 50회'},
  {id:'free',ic:'pencil',name:'메모',desc:'짧은 글로 남기기',ex:'점심: 샐러드'}
];
const RW_DAYS=[[1,'월'],[2,'화'],[3,'수'],[4,'목'],[5,'금'],[6,'토'],[0,'일']];
let rw=null;
function rwOpen(block){
  const isFree=block==='free';
  rw={step:0,isFree,block:isFree?'free':(block||'morning'),name:'',ic:'',type:'check',target:'',unit:'',rec:'daily',days:[1,2,3,4,5],fromPreset:false};
  let el=document.getElementById('rwRoot');
  if(!el){el=document.createElement('div');el.id='rwRoot';el.innerHTML=`<div class="obTop"><button type="button" class="obBack" onclick="rwBack()" aria-label="이전"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><div class="obBar"><i id="rwBar"></i></div><button type="button" class="obSkip" onclick="rwClose()">닫기</button></div><div class="obBody" id="rwBody"></div><div class="obFoot" id="rwFoot"></div>`;document.body.appendChild(el);}
  el.classList.remove('hide');rwRender();
}
function rwClose(){document.getElementById('rwRoot')?.classList.add('hide');rw=null;}
function rwSteps(){return rw.isFree?['name','type']:(rw.fromPreset?['name','when']:['name','type','when']);}
function rwBack(){if(!rw)return;if(rw.step===0){rwClose();return;}rw.step--;if(rw.step===0)rw.fromPreset=false;rwRender();}
function rwNext(){
  if(!rw)return;const st=rwSteps();
  if(st[rw.step]==='name'){const v=(document.getElementById('rwName')?.value||'').trim();if(!v){document.getElementById('rwName')?.focus();return;}rw.name=v;if(!rw.ic)rw.ic=rwGuessIcon(v);}
  if(rw.step>=st.length-1){rwSave();return;}
  rw.step++;rwRender();
}
function rwPick(i){
  const list=rw.isFree?RW_FREE_PRESETS:RW_PRESETS,p=list[i];if(!p)return;
  Object.assign(rw,{name:p.name,ic:p.ic,type:p.type,target:p.target||'',unit:'',fromPreset:true});
  if(rw.isFree){rwSave();return;}
  rw.step=1;rwRender();
}
function rwQuick(){ /* 이름만 쓰고 바로 추가: 체크 · 매일 */
  const v=(document.getElementById('rwName')?.value||'').trim();if(!v){document.getElementById('rwName')?.focus();return;}
  Object.assign(rw,{name:v,ic:rw.ic||rwGuessIcon(v)});rwSave();
}
function rwDetail(){ /* 세부 옵션은 기존 편집 화면에서 */
  const v=(document.getElementById('rwName')?.value||rw.name||'').trim();const b=rw.block;const snap={...rw,name:v};rwClose();
  window.__lgDirect=1;try{openRoutineModal(null,b);}finally{window.__lgDirect=0;}
  if(snap.name){document.getElementById('rName').value=snap.name;document.getElementById('rIcon').value=`⟪${snap.ic||rwGuessIcon(snap.name)}⟫`;try{document.getElementById('rIcon').dispatchEvent(new Event('input'));}catch(e){}}
}
function rwSet(k,v){rw[k]=v;const y=document.getElementById('rwBody').scrollTop;rwRender();document.getElementById('rwBody').scrollTop=y;}
function rwDay(d){const i=rw.days.indexOf(d);if(i>=0)rw.days.splice(i,1);else rw.days.push(d);rwRender();}
function rwRender(){
  const st=rwSteps(),key=st[rw.step],body=document.getElementById('rwBody'),foot=document.getElementById('rwFoot');
  document.getElementById('rwBar').style.width=`${Math.round((rw.step+1)/st.length*100)}%`;
  let h='',f='';
  const kind=rw.isFree?'FREE TIME':'루틴';
  if(key==='name'){
    const list=rw.isFree?RW_FREE_PRESETS:RW_PRESETS;const have=new Set(loadLifeRoutines().map(r=>String(r.name).trim()));
    h=`<h1 class="obTitle">어떤 ${rw.isFree?'활동':'루틴'}을\n추가할까요?</h1><p class="obSub">${rw.isFree?'여유 있을 때 고르는 활동이에요.':'추천에서 고르거나 직접 써 주세요.'}</p>
      <input id="rwName" class="rwInput" maxlength="30" placeholder="직접 입력 (예: ${rw.isFree?'뜨개질':'영어 단어 10개'})" value="${escapeLife(rw.name)}" oninput="rw.name=this.value;rw.ic='';rwIcoPreview()" onkeydown="if(event.key==='Enter'){event.preventDefault();rwNext();}">
      <div id="rwIcoPreview" class="rwIcoPreview"></div>
      <div class="obGroup">추천</div><div class="rwChips">${list.map((p,i)=>have.has(p.name)?'':`<button type="button" class="rwChip" onclick="rwPick(${i})"><span class="obPvIc">${obIcon(p.ic)}</span>${p.name}${p.target?` <small>${p.target}분</small>`:''}</button>`).join('')}</div>`;
    f=`<button type="button" class="obBtn" onclick="rwNext()">다음</button><div class="obNote"><button type="button" class="obLink" onclick="rwQuick()">이름만으로 바로 추가</button> · <button type="button" class="obLink" onclick="rwDetail()">자세히 설정</button></div>`;
  }else if(key==='type'){
    h=`<h1 class="obTitle">어떻게 기록할까요?</h1><p class="obSub">${escapeLife(rw.name)}</p><div class="obList">`+
      RW_TYPES.filter(t=>!rw.isFree||t.id==='check'||t.id==='time').map(t=>`<div class="obItem${rw.type===t.id?' on':''}" role="button" tabindex="0" onclick="rwSet('type','${t.id}')"><span class="obIco">${obIcon(t.ic)}</span><span class="obTxt"><div class="obName">${t.name}</div><div class="obDesc">${t.desc}</div><div class="obEx">예) ${t.ex}</div>
        ${!rw.isFree&&rw.type===t.id&&t.id==='time'?`<div class="rwInline" onclick="event.stopPropagation()">목표 <input type="number" inputmode="numeric" min="1" value="${escapeLife(rw.target)}" placeholder="없음" oninput="rw.target=this.value"> 분</div>`:''}
        ${rw.type===t.id&&t.id==='count'?`<div class="rwInline" onclick="event.stopPropagation()">목표 <input type="number" inputmode="numeric" min="1" value="${escapeLife(rw.target)}" placeholder="30" oninput="rw.target=this.value"> <input class="rwUnit" maxlength="4" value="${escapeLife(rw.unit)}" placeholder="회" oninput="rw.unit=this.value"></div>`:''}
        </span><span class="obChk">${OB_CHECK}</span></div>`).join('')+`</div>`;
    f=`<button type="button" class="obBtn" onclick="rwNext()">${rw.isFree?'추가하기':'다음'}</button>`;
  }else{
    const blocks=lifeBlockDefs();
    h=`<h1 class="obTitle">언제 할까요?</h1><p class="obSub">${escapeLife(rw.name)}${rw.type==='time'&&rw.target?` · ${escapeLife(rw.target)}분`:''}</p>
      <div class="obGroup">시간대</div><div class="rwChips">${blocks.map(b=>`<button type="button" class="rwChip${rw.block===b.id?' on':''}" onclick="rwSet('block','${b.id}')">${escapeLife(b.name)} <small>${escapeLife(b.sub)}</small></button>`).join('')}</div>
      <div class="obGroup">반복</div><div class="rwChips"><button type="button" class="rwChip${rw.rec==='daily'?' on':''}" onclick="rwSet('rec','daily')">매일</button><button type="button" class="rwChip${rw.rec==='weekdays'?' on':''}" onclick="rwSet('rec','weekdays')">요일 고르기</button></div>
      ${rw.rec==='weekdays'?`<div class="rwDays">${RW_DAYS.map(([d,l])=>`<button type="button" class="${rw.days.includes(d)?'on':''}" onclick="rwDay(${d})">${l}</button>`).join('')}</div>`:''}
      <p class="obSub" style="margin-top:18px">격주·매달 같은 반복은 '자세히 설정'에서 할 수 있어요.</p>`;
    f=`<button type="button" class="obBtn" onclick="rwNext()">추가하기</button><div class="obNote"><button type="button" class="obLink" onclick="rwDetail()">자세히 설정</button></div>`;
  }
  body.innerHTML=`<div class="obPane">${h}</div>`;foot.innerHTML=f;
  if(key==='name'){rwIcoPreview();setTimeout(()=>{const i=document.getElementById('rwName');if(i&&rw&&!rw.name)i.focus();},50);}
}
function rwIcoPreview(){const el=document.getElementById('rwIcoPreview');if(!el)return;const n=(rw.name||'').trim();el.innerHTML=n?`<span class="obPvIc">${obIcon(rw.ic||rwGuessIcon(n))}</span> 아이콘은 이름을 보고 골랐어요`:'';}
function rwSave(){
  const r=rw;if(!r||!r.name)return;
  if(!r.isFree&&r.rec==='weekdays'&&!r.days.length){r.rec='daily';}
  rwClose();
  RW_ORIG_OPEN(null,r.block);
  const set=(id,v)=>{const el=document.getElementById(id);if(el)el.value=v;};
  set('rName',r.name);set('rIcon',`⟪${r.ic||rwGuessIcon(r.name)}⟫`);
  set('rType',r.type);set('rBlock',r.block);
  set('rRecurrence',r.isFree?'free':r.rec);
  document.querySelectorAll('input[name="rDay"]').forEach(x=>x.checked=r.rec==='weekdays'&&r.days.includes(Number(x.value)));
  set('rTarget',r.type==='time'?(r.target||''):'');set('rCountTarget',r.type==='count'?(r.target||''):'');set('rCountUnit',r.type==='count'?(r.unit||'회'):'');
  try{toggleRoutineDays();toggleRoutineTypeFields();}catch(e){}
  saveRoutineFromModal();
  try{appToast?appToast(`'${r.name}' 추가했어요`):null;}catch(e){}
}
const RW_ORIG_OPEN=openRoutineModal;
openRoutineModal=function(id,block){if(!id&&!window.__lgDirect){rwOpen(block);return;}return RW_ORIG_OPEN.apply(this,arguments);};
/* ===== 단계별 추가 (공개용): DAILY CARE · QUICK LOG · 프로젝트 · 책 ===== */
const SW_ORIG={dc:openDailyCareItemEditor,ql:openOneOffRecordEditor,pj:openProject,bk:openBookModal};
const SW_BACK_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
let sw=null;
function swEsc(v){return escapeLife(String(v??''));}
function swIco(name,fallback){const g=rwGuessIcon(name);if(g!=='star')return g;const n=String(name||'');
  if(/체중|몸무게/.test(n))return 'scale';if(/걸음/.test(n))return 'shoe';if(/술|음주|맥주|와인/.test(n))return 'cup';if(/간식|과자/.test(n))return 'cookie';if(/기분|감정/.test(n))return 'smile';if(/두통|아픔|통증/.test(n))return 'alert';
  return fallback||'star';}
function swOpen(kind,init){
  sw={kind,step:0,d:Object.assign({},init||{})};
  let el=document.getElementById('swRoot');
  if(!el){el=document.createElement('div');el.id='swRoot';el.innerHTML=`<div class="obTop"><button type="button" class="obBack" onclick="swBack()" aria-label="이전">${SW_BACK_SVG}</button><div class="obBar"><i id="swBar"></i></div><button type="button" class="obSkip" onclick="swClose()">닫기</button></div><div class="obBody" id="swBody"></div><div class="obFoot" id="swFoot"></div>`;document.body.appendChild(el);}
  el.classList.remove('hide');swRender();
}
function swClose(){document.getElementById('swRoot')?.classList.add('hide');sw=null;}
function swBack(){if(!sw)return;if(sw.step===0){swClose();return;}sw.step--;swRender();}
function swSet(k,v){sw.d[k]=v;const b=document.getElementById('swBody'),y=b?b.scrollTop:0;swRender();if(b)b.scrollTop=y;}
function swNext(){
  if(!sw)return;const def=SW_DEFS[sw.kind],st=def.steps(sw.d),cur=st[sw.step];
  if(cur.check&&!cur.check(sw.d))return;
  if(sw.step>=st.length-1){const k=sw.kind,d={...sw.d};swClose();Promise.resolve(def.save(d)).catch(e=>console.warn(e));return;}
  sw.step++;swRender();
}
function swPreset(i){const def=SW_DEFS[sw.kind];const p=def.presets()[i];if(!p)return;Object.assign(sw.d,p,{preset:true});if(def.afterPreset){sw.step=def.afterPreset(sw.d);}else sw.step++;swRender();}
function swDetail(){const def=SW_DEFS[sw.kind],d={...sw.d};const n=document.getElementById('swName');if(n)d.name=n.value.trim();swClose();def.detail(d);}
function swNameStep(o){
  return {check:d=>{const v=(document.getElementById('swName')?.value||'').trim();if(!v){document.getElementById('swName')?.focus();return false;}d.name=v;if(!d.ic||!d.preset)d.ic=swIco(v,o.icon);return true;},
    render:d=>{const ps=o.presets?o.presets():[];
      return {h:`<h1 class="obTitle">${o.title}</h1><p class="obSub">${o.sub}</p>
        <input id="swName" class="rwInput" maxlength="30" placeholder="${o.ph}" value="${swEsc(d.name)}" oninput="sw.d.name=this.value;sw.d.preset=false" onkeydown="if(event.key==='Enter'){event.preventDefault();swNext();}">
        ${o.extra?o.extra(d):''}
        ${ps.length?`<div class="obGroup">추천</div><div class="rwChips">${ps.map((p,i)=>p.hide?'':`<button type="button" class="rwChip" onclick="swPreset(${i})"><span class="obPvIc">${obIcon(p.ic)}</span>${swEsc(p.name)}${p.tag?` <small>${swEsc(p.tag)}</small>`:''}</button>`).join('')}</div>`:''}`,
        f:`<button type="button" class="obBtn" onclick="swNext()">다음</button>${o.detail!==false?`<div class="obNote"><button type="button" class="obLink" onclick="swDetail()">자세히 설정</button></div>`:''}`};},focus:'swName'};
}
function swPickStep(o){
  return {render:d=>({h:`<h1 class="obTitle">${o.title}</h1><p class="obSub">${swEsc(d.name)}</p><div class="obList">`+
      o.items(d).map(t=>`<div class="obItem${d[o.key]===t.id?' on':''}" role="button" tabindex="0" onclick="swSet('${o.key}','${t.id}')"><span class="obIco">${obIcon(t.ic)}</span><span class="obTxt"><div class="obName">${t.name}</div><div class="obDesc">${t.desc}</div>${t.ex?`<div class="obEx">예) ${t.ex}</div>`:''}${d[o.key]===t.id&&t.more?`<div onclick="event.stopPropagation()">${t.more(d)}</div>`:''}</span><span class="obChk">${OB_CHECK}</span></div>`).join('')+`</div>`,
    f:`<button type="button" class="obBtn" onclick="swNext()">${o.last?'추가하기':'다음'}</button>`}),
    check:o.check};
}
function swInline(label,key,ph,unit,num){return `<div class="rwInline">${label} <input ${num!==false?'type="number" inputmode="decimal" min="0" step="any"':'maxlength="6" class="rwUnit"'} value="${swEsc(sw.d[key])}" placeholder="${ph}" oninput="sw.d['${key}']=this.value"> ${unit||''}</div>`;}
const SW_DEFS={
  dc:{
    presets:()=>{const have=new Set(loadDailyCareDefinitions().filter(x=>x.enabled!==false).map(x=>String(x.name).trim()));return [
      {name:'커피',ic:'coffee',type:'cumulative',unit:'잔',target:'',step:1,tag:'잔'},{name:'체중',ic:'scale',type:'numeric',unit:'kg',target:'',tag:'kg'},
      {name:'걸음 수',ic:'shoe',type:'numeric',unit:'걸음',target:6000,tag:'걸음'},{name:'영양제',ic:'pill',type:'cumulative',unit:'개',target:1,step:1,tag:'개'},
      {name:'낮잠',ic:'bed',type:'duration',target:'',tag:'시간'},{name:'스트레칭',ic:'pulse',type:'cumulative',unit:'분',target:10,step:5,tag:'분'}
    ].map(p=>({...p,hide:have.has(p.name)}));},
    afterPreset:()=>2,
    steps:d=>[
      swNameStep({title:'매일 챙길 것을\n추가할까요?',sub:'매일 한눈에 보는 기록이에요.',ph:'직접 입력 (예: 커피, 체중)',presets:()=>SW_DEFS.dc.presets(),icon:'sparkle'}),
      swPickStep({title:'어떻게 기록할까요?',key:'type',items:()=>[
        {id:'cumulative',ic:'drop',name:'더해 가며 기록',desc:'버튼을 눌러 조금씩 더해요',ex:'커피 2잔, 물 1,200ml'},
        {id:'numeric',ic:'scale',name:'숫자 하나 기록',desc:'그날의 값을 한 번 적어요',ex:'체중 52.3kg, 걸음 8,000걸음'},
        {id:'duration',ic:'bed',name:'시작~끝 시간',desc:'시작과 끝을 눌러 시간을 재요',ex:'낮잠 40분'}],
        check:d=>{if(!d.type)d.type='cumulative';return true;}}),
      {render:d=>{const t=d.type||'cumulative';
        const body=t==='duration'
          ?`<div class="obGroup">하루 목표 (선택)</div>${swInline('목표','target','없음','분')}<p class="obSub" style="margin-top:14px">TODAY 카드에서 시작·끝을 누르면 시간이 기록돼요.</p>`
          :`<div class="obGroup">단위</div>${swInline('','unit',t==='numeric'?'kg':'잔','',false)}
            <div class="obGroup">하루 목표 (선택)</div>${swInline('목표','target','없음',swEsc(d.unit||''))}
            ${t==='cumulative'?`<div class="obGroup">한 번 누를 때 더할 양</div>${swInline('','step','1',swEsc(d.unit||''))}`:''}`;
        return {h:`<h1 class="obTitle">조금만 정해 볼까요?</h1><p class="obSub">${swEsc(d.name)} · 나중에 언제든 바꿀 수 있어요.</p>${body}`,
          f:`<button type="button" class="obBtn" onclick="swNext()">추가하기</button><div class="obNote"><button type="button" class="obLink" onclick="swDetail()">자세히 설정</button></div>`};},
       check:d=>{if((d.type||'cumulative')!=='duration'&&!String(d.unit||'').trim()){appAlert('단위를 적어 주세요. (예: 잔, kg)');return false;}return true;}}
    ],
    fill:d=>{window.__lgDirect=1;try{openDailyCareItemEditor('');}finally{window.__lgDirect=0;}const set=(id,v)=>{const el=document.getElementById(id);if(el)el.value=v;};
      set('dailyCareEditName',d.name||'');set('dailyCareEditIcon',`⟪${d.ic||swIco(d.name,'sparkle')}⟫`);
      if(d.type){set('dailyCareEditType',d.type);try{updateDailyCareEditorFields();}catch(e){}}
      if(d.type==='duration'){const m=Number(d.target)||0;set('dailyCareDurationGoalHours',m?Math.floor(m/60):'');set('dailyCareDurationGoalMinutes',m?m%60:'');}
      else{set('dailyCareEditUnit',d.unit||'');set('dailyCareEditTarget',d.target||'');const st=Math.abs(Number(d.step)||1);set('dailyCareQuickValues',d.type==='cumulative'?`-${st}, +${st}`:'');}},
    save:d=>{SW_DEFS.dc.fill(d);saveDailyCareItemEditor();if(document.getElementById('dailyCareItemModal')?.classList.contains('hide'))appToast(`'${d.name}' 추가했어요`);},
    detail:d=>{SW_DEFS.dc.fill(d);}
  },
  ql:{
    presets:()=>{const have=new Set(loadOneOffDefinitions().map(x=>String(x.name).trim()));return [
      {name:'몸무게',ic:'scale',type:'numeric',unit:'kg'},{name:'간식',ic:'cookie',type:'meal',asMeal:true},{name:'야식',ic:'bowl',type:'meal',asMeal:true},
      {name:'음주',ic:'cup',type:'check'},{name:'두통',ic:'alert',type:'check'},{name:'기분',ic:'smile',type:'mood'}
    ].map(p=>({...p,hide:have.has(p.name)}));},
    afterPreset:null,
    steps:d=>[
      swNameStep({title:'필요할 때 남길 기록을\n추가할까요?',sub:'매일은 아니고, 생길 때만 한 줄 남겨요.',ph:'직접 입력 (예: 야식, 몸무게)',presets:()=>SW_DEFS.ql.presets(),icon:'pencil'}),
      swPickStep({title:'어떻게 기록할까요?',key:'type',last:true,items:()=>[
        {id:'check',ic:'star',name:'했는지만',desc:'톡 눌러서 표시해요',ex:'음주 ✓'},
        {id:'numeric',ic:'scale',name:'숫자',desc:'값을 적어요',ex:'몸무게 52.3kg',more:d=>swInline('단위','unit','kg','',false)},
        {id:'meal',ic:'pencil',name:'메모',desc:'짧은 글로 남겨요',ex:'간식: 쿠키 2개'},
        {id:'mood',ic:'smile',name:'상태',desc:'1~5단계로 고르고 메모도 남겨요',ex:'두통 3단계'},
        {id:'count',ic:'pulse',name:'횟수',desc:'누를 때마다 +1',ex:'물 마시기 3회'},
        {id:'time',ic:'timer',name:'시간',desc:'타이머로 재거나 몇 분 했는지 적어요',ex:'산책 25분'}],
        check:d=>{if(!d.type)d.type='check';if(d.type==='numeric'&&!String(d.unit||'').trim()){appAlert('단위를 적어 주세요. (예: kg)');return false;}return true;}})
    ],
    fill:d=>{window.__lgDirect=1;try{openOneOffRecordEditor('');}finally{window.__lgDirect=0;}const set=(id,v)=>{const el=document.getElementById(id);if(el)el.value=v;};
      set('oneOffEditName',d.name||'');set('oneOffEditIcon',`⟪${d.ic||swIco(d.name,'pencil')}⟫`);if(d.type)set('oneOffEditType',d.type);set('oneOffEditUnit',d.unit||'');
      const am=document.getElementById('oneOffAsMeal');if(am)am.checked=!!d.asMeal;try{updateOneOffEditorFields();}catch(e){}},
    save:d=>{SW_DEFS.ql.fill(d);saveOneOffRecordEditor();try{renderOneOffQuick();}catch(e){}if(document.getElementById('oneOffRecordModal')?.classList.contains('hide'))appToast(`'${d.name}' 추가했어요`);},
    detail:d=>{SW_DEFS.ql.fill(d);}
  },
  pj:{
    presets:()=>[],
    steps:d=>[
      swNameStep({title:'어떤 일을\n진행하고 있나요?',sub:'끝날 때까지 TODAY에서 챙겨 볼 수 있어요.',ph:'예: 이사 준비, 자격증 공부',icon:'calendar'}),
      {render:d=>{const c=d.dueMode||'none';const chip=(k,l)=>`<button type="button" class="rwChip${c===k?' on':''}" onclick="swSet('dueMode','${k}')">${l}</button>`;
        return {h:`<h1 class="obTitle">언제까지 할까요?</h1><p class="obSub">${swEsc(d.name)} · 마감이 없어도 괜찮아요.</p>
          <div class="rwChips">${chip('none','정하지 않기')}${chip('week','이번 주')}${chip('month','이번 달')}${chip('pick','날짜 고르기')}</div>
          ${c==='pick'?`<input type="date" class="rwInput" style="margin-top:14px" value="${swEsc(d.due||'')}" oninput="sw.d.due=this.value">`:''}`,
          f:`<button type="button" class="obBtn" onclick="swNext()">다음</button>`};},
       check:d=>{const c=d.dueMode||'none',t=new Date();
         if(c==='none')d.due='';
         else if(c==='week'){const x=new Date(t);x.setDate(t.getDate()+((7-t.getDay())%7));d.due=x.toLocaleDateString('sv-SE');}
         else if(c==='month'){d.due=new Date(t.getFullYear(),t.getMonth()+1,0).toLocaleDateString('sv-SE');}
         else if(!d.due){appAlert('날짜를 골라 주세요.');return false;}
         return true;}},
      {render:d=>({h:`<h1 class="obTitle">첫 할 일을\n적어 볼까요?</h1><p class="obSub">한 줄에 하나씩 적어요. 비워 두고 나중에 적어도 돼요.</p>
          <textarea id="swTasks" class="rwInput swArea" rows="5" placeholder="예: 견적 받기&#10;짐 정리하기" oninput="sw.d.tasks=this.value">${swEsc(d.tasks||'')}</textarea>`,
         f:`<button type="button" class="obBtn" onclick="swNext()">추가하기</button>`})}
    ],
    fill:d=>{SW_ORIG.pj(null);document.getElementById('pjName').value=d.name||'';document.getElementById('pjDue').value=d.due||'';try{pjDateSync();}catch(e){}
      String(d.tasks||'').split('\n').map(x=>x.trim()).filter(Boolean).forEach((t,i)=>pjDraft.tasks.push({id:'t'+Date.now().toString(36)+i+Math.random().toString(36).slice(2,5),text:t,done:false}));
      try{pjRenderTasks();pjRenderSeg();}catch(e){}},
    save:d=>{SW_DEFS.pj.fill(d);pjSave();if(document.getElementById('projectModal')?.classList.contains('hide'))appToast(`'${d.name}' 추가했어요`);},
    detail:d=>{SW_DEFS.pj.fill(d);}
  },
  bk:{
    presets:()=>[],
    steps:d=>[
      swNameStep({title:'어떤 책을\n추가할까요?',sub:'제목만 적어도 돼요.',ph:'책 제목',icon:'book',
        extra:d=>`<input class="rwInput" style="margin-top:10px" maxlength="40" placeholder="저자 (선택)" value="${swEsc(d.author||'')}" oninput="sw.d.author=this.value" onkeydown="if(event.key==='Enter'){event.preventDefault();swNext();}">`}),
      swPickStep({title:'지금 어떤 상태인가요?',key:'status',last:true,items:()=>[
        {id:'읽고싶어',ic:'heart',name:'읽고 싶어요',desc:'담아 두고 나중에 읽어요'},
        {id:'읽고있어',ic:'book',name:'읽고 있어요',desc:'오늘부터 읽는 중으로 표시해요'},
        {id:'완독',ic:'star',name:'다 읽었어요',desc:'오늘 다 읽은 책으로 기록해요'}],
        check:d=>{if(!d.status)d.status='읽고싶어';return true;}})
    ],
    fill:async d=>{await SW_ORIG.bk();const set=(id,v)=>{const el=document.getElementById(id);if(el)el.value=v;};
      set('bookTitle',d.name||'');set('bookAuthor',d.author||'');if(d.status){set('bookStatus',d.status);try{autoFillBookReadingDates();}catch(e){}}},
    save:async d=>{await SW_DEFS.bk.fill(d);await saveBook();if(document.getElementById('bookModal')?.classList.contains('hide'))appToast(`'${d.name}' 추가했어요`);},
    detail:d=>{SW_DEFS.bk.fill(d);}
  }
};
function swRender(){
  const def=SW_DEFS[sw.kind],st=def.steps(sw.d),cur=st[sw.step];
  document.getElementById('swBar').style.width=`${Math.round((sw.step+1)/st.length*100)}%`;
  const r=cur.render(sw.d);
  document.getElementById('swBody').innerHTML=`<div class="obPane">${r.h}</div>`;document.getElementById('swFoot').innerHTML=r.f;
  if(cur.focus)setTimeout(()=>{const i=document.getElementById(cur.focus);if(i&&!sw?.d.name)i.focus();},50);
}
openDailyCareItemEditor=function(id){if(!id&&!window.__lgDirect)return swOpen('dc');return SW_ORIG.dc.apply(this,arguments);};
openOneOffRecordEditor=function(id){if(!id&&!window.__lgDirect)return swOpen('ql');return SW_ORIG.ql.apply(this,arguments);};
openProject=function(id){if(!id)return swOpen('pj');return SW_ORIG.pj.apply(this,arguments);};
openBookModal=function(id){if(!id){swOpen('bk');return Promise.resolve();}return SW_ORIG.bk.apply(this,arguments);};
/* ===== 메뉴별 첫 안내 (공개용) — 각 메뉴를 처음 열 때 한 번만 ===== */
const MENU_COACH={
  calendar:[{sel:()=>document.querySelector('#viewCalendar .calWrap'),t:'달력',p:'날짜를 누르면 그날 기록을 보고 고칠 수 있어요. ‘루틴으로 보기’에서 루틴을 고르면 그 루틴을 한 날만 표시돼요. 여러 개 함께 골라도 돼요.'},
            {sel:()=>document.querySelector('#viewCalendar .calSearchBtn'),t:'기록 찾기',p:'돋보기를 누르면 메모나 루틴 이름으로 그 기록이 있는 날을 찾을 수 있어요.'}],
  books:[{sel:()=>document.querySelector('#viewBooks .booksHead')||document.getElementById('viewBooks'),t:'책',p:'읽고 싶은 책을 담아두고, 읽기 시작하면 ‘읽고있어’, 다 읽으면 ‘다 읽었어’로 옮겨요. 별점과 기억에 남는 문장도 남길 수 있어요.'}],
  record:[{sel:()=>document.querySelector('#viewAll_v2 .rr-record-hero')||document.getElementById('viewAll_v2'),t:'기록',p:'주·월·년으로 바꿔 가며 지금까지 해온 흐름을 봐요. 잘했는지 평가하지 않고, 남긴 만큼만 보여줘요.'}],
  backup:[{sel:()=>document.querySelector('.setSearch'),t:'설정 찾기',p:'찾는 설정이 있으면 ‘글씨’, ‘백업’처럼 단어로 검색해 보세요.'},
          {sel:()=>{const t=[...document.querySelectorAll('#viewBackup .backupCardTitle')].find(x=>x.textContent.trim()==='MANAGE');return t?t.closest('.backupCard'):null;},t:'항목 바꾸기',p:'데일리케어·루틴·빠른 기록 항목은 여기서 추가하고 고쳐요. 꺼도 기록은 지워지지 않아요.'}]
};
let menuCoach=null;
function menuCoachShow(view){
  const steps=MENU_COACH[view];if(!steps||document.getElementById('coachRoot')||document.getElementById('obRoot')&&!document.getElementById('obRoot').classList.contains('hide'))return;
  const key='logonly_coach_'+view;try{if(localStorage.getItem(key))return;localStorage.setItem(key,'done');}catch(e){return;}
  menuCoach={steps,i:0};
  const root=document.createElement('div');root.id='coachRoot';root.innerHTML='<div class="coachHole"></div><div class="coachTip"></div>';document.body.appendChild(root);
  menuCoachRender();
}
function menuCoachRender(){
  const root=document.getElementById('coachRoot');if(!root||!menuCoach)return;
  const st=menuCoach.steps[menuCoach.i],el=st.sel();if(!el){menuCoachNext();return;}
  el.scrollIntoView({block:'center',behavior:'instant'});
  requestAnimationFrame(()=>{
    const r=el.getBoundingClientRect(),pad=6,vh=window.innerHeight,h=Math.min(r.height,vh*0.5);
    Object.assign(root.querySelector('.coachHole').style,{left:(r.left-pad)+'px',top:(r.top-pad)+'px',width:(r.width+pad*2)+'px',height:(h+pad*2)+'px'});
    const tip=root.querySelector('.coachTip'),n=menuCoach.steps.length,last=menuCoach.i>=n-1;
    tip.innerHTML=`<b>${st.t}</b><p>${st.p}</p><div class="coachNav"><span>${n>1?`${menuCoach.i+1} / ${n}`:''}</span><div><button type="button" class="coachNext" onclick="menuCoachNext()">${last?'알겠어요':'다음'}</button></div></div>`;
    const below=r.top+h+pad+14;if(below+170<vh){tip.style.top=below+'px';tip.style.bottom='';}else{tip.style.top='';tip.style.bottom=Math.max(12,vh-r.top+pad+14)+'px';}
  });
}
function menuCoachNext(){if(!menuCoach)return;menuCoach.i++;if(menuCoach.i>=menuCoach.steps.length){menuCoach=null;document.getElementById('coachRoot')?.remove();window.scrollTo(0,0);}else menuCoachRender();}
(function(){const n=lifeNavigate;lifeNavigate=function(v){const r=n.apply(this,arguments);try{if(MENU_COACH[v])setTimeout(()=>menuCoachShow(v),350);}catch(e){}return r;};})();
/* 공개용: 하단 메뉴 이름은 한글 (가장 자주 누르는 곳이라 바로 알아볼 수 있게) */
(function(){
  const KO={navToday:'오늘',navCalendar:'달력',navBooks:'책',navRecord:'기록',navBackup:'설정'};
  Object.entries(KO).forEach(([id,label])=>{const b=document.getElementById(id);if(!b)return;
    [...b.childNodes].forEach(n=>{if(n.nodeType===3&&n.textContent.trim())n.textContent=label;});
    b.querySelectorAll(':scope>b,:scope>em,:scope>small,:scope>.navLabel').forEach(x=>x.textContent=label);
    b.setAttribute('aria-label',label);});
})();
function photoAdd(){} /* 판매용 v1: 사진 추가 막기 */
/* ===== 내 화면 꾸미기 (공개용): 쓸 기능을 한 곳에서 켜고 끄기 ===== */
function cuCareList(){
  const deleted=loadDailyCareDeletedIds();let saved=[];try{saved=JSON.parse(localStorage.getItem(DAILY_CARE_DEFS_KEY)||'[]')||[];}catch(e){}
  const byId=new Map(saved.map(x=>[x.id,x]));
  const out=OB_CARE.map(c=>{const d=byId.get(c.id);const exists=c.id==='condition'?!!d:true;
    const on=exists&&!deleted.has(c.id)&&(!d||d.enabled!==false);return {id:c.id,ic:c.ic,name:c.name,desc:c.desc,on,builtin:true};});
  saved.filter(d=>!d.oneOff&&!OB_CARE.some(c=>c.id===d.id)&&!deleted.has(d.id)).forEach(d=>{
    const m=String(d.icon||'').match(/⟪(.+?)⟫/);out.push({id:d.id,ic:m?m[1]:'sparkle',name:d.name,desc:{cumulative:'더해 가며 기록',numeric:'숫자 하나 기록',duration:'시작~끝 시간'}[d.type]||'직접 추가한 항목',on:d.enabled!==false});});
  /* 매일이 아닌 항목: 언제 보이는지 함께 표시 (예: 골격근량 매주 월요일 → 오늘 TODAY에는 없음) */
  const all=new Map(loadDailyCareDefinitions().map(d=>[d.id,d]));
  out.forEach(it=>{const d=all.get(it.id);if(!d)return;const t=cuSchedText(d);if(!t)return;
    it.sched=t;it.today=scheduleApplies({...d,enabled:true},getLocalDateKey());});
  return out;
}
function cuSchedText(d){
  const sc=normalizeSchedule(d,{allowFree:true}),W='일월화수목금토';
  const days=sc.days.slice().sort((a,b)=>((a+6)%7)-((b+6)%7)).map(x=>W[x]).join('·');
  if(sc.kind==='daily')return '';
  if(sc.kind==='free')return '필요할 때만';
  if(sc.kind==='weekdays')return days?`매주 ${days}`:'';
  if(sc.kind==='intervalWeeks')return `${sc.every>1?sc.every+'주마다':'매주'} ${days}`.trim();
  if(sc.kind==='intervalMonths'){const day=sc.anchorDate?Number(sc.anchorDate.slice(8)):'';return `${sc.every>1?sc.every+'개월마다':'매달'}${day?' '+day+'일':''}`;}
  return '';
}
function cuToggleCare(id){
  const it=cuCareList().find(x=>x.id===id);if(!it)return;const turnOn=!it.on;
  let saved=[];try{saved=JSON.parse(localStorage.getItem(DAILY_CARE_DEFS_KEY)||'[]')||[];}catch(e){}
  const deleted=loadDailyCareDeletedIds();
  if(turnOn){deleted.delete(id);saveDailyCareDeletedIds(deleted);
    if(id==='condition'&&!saved.some(d=>d.id==='condition'))saved.push({...LG_CONDITION_DEF});}
  let d=saved.find(x=>x.id===id);
  if(!d&&['water','sleep','protein'].includes(id)){d={id};saved.push(d);}
  if(d)d.enabled=turnOn;
  localStorage.setItem(DAILY_CARE_DEFS_KEY,JSON.stringify(saved));
  cuRender();
}
function cuFeatOn(id){
  if(id==='period')return periodEnabled();
  if(id==='static')return loadOneOffDefinitions().some(d=>d.type==='static');
  return secVisOn(id);
}
function cuToggleFeat(id){
  const on=!cuFeatOn(id);
  if(id==='period'){localStorage.setItem('periodEnabled_v1',on?'1':'0');}
  else if(id==='static'){const defs=loadOneOffDefinitions();
    if(on){if(!defs.some(d=>d.type==='static'))defs.push({id:'oneoff_static',icon:'⟪wind⟫',name:'숨참기',type:'static'});saveOneOffDefinitions(defs);
      const v=secVisLoad();v.quicklog=true;localStorage.setItem(SECVIS_KEY,JSON.stringify(v));}
    else saveOneOffDefinitions(defs.filter(d=>d.type!=='static'));}
  else{const v=secVisLoad();v[id]=on;localStorage.setItem(SECVIS_KEY,JSON.stringify(v));}
  cuRender();
}
function cuRow(it,fn){return `<div class="obItem${it.on?' on':''}" role="switch" aria-checked="${it.on}" tabindex="0" onclick="${fn}('${it.id}')"><span class="obIco">${obIcon(it.ic)}</span><span class="obTxt"><div class="obName">${escapeLife(it.name)}${it.where?`<small class="cuWhere">${it.where}</small>`:''}</div><div class="obDesc">${escapeLife(it.desc)}${it.sched?` · ${escapeLife(it.sched)}`:''}</div>${it.sched&&it.on&&!it.today?`<div class="cuOff">오늘은 쉬는 날 · TODAY에 안 보여요</div>`:''}${it.ex?`<div class="obEx">예) ${escapeLife(it.ex)}</div>`:''}</span><span class="cuSw"></span></div>`;}
function cuRender(){
  const b=document.getElementById('cuBody');if(!b)return;const y=b.scrollTop;
  b.innerHTML=`<div class="obPane"><h1 class="obTitle">내 화면 꾸미기</h1><p class="obSub">TODAY에 보일 것만 골라요. 꺼도 기록은 지워지지 않아요.</p>
    <div class="obGroup">매일 챙기는 것 <small>DAILY CARE</small></div><div class="obList">${cuCareList().map(it=>cuRow(it,'cuToggleCare')).join('')}</div>
    <button type="button" class="cuAdd" onclick="cuClose(true);openDailyCareItemEditor('')">+ 매일 챙길 것 추가</button>
    <div class="obGroup">더 쓰고 싶은 기능</div><div class="obList">${OB_FEATURES.map(f=>cuRow({...f,on:cuFeatOn(f.id),where:{freetime:'FREE TIME',quicklog:'QUICK LOG',project:'PROJECTS',period:'달력',static:'QUICK LOG'}[f.id]},'cuToggleFeat')).join('')}</div></div>`;
  b.scrollTop=y;
}
function cuOpen(){
  let el=document.getElementById('cuRoot');
  if(!el){el=document.createElement('div');el.id='cuRoot';el.innerHTML=`<div class="obTop"><button type="button" class="obBack" onclick="cuClose()" aria-label="닫기">${SW_BACK_SVG}</button><div style="flex:1"></div></div><div class="obBody" id="cuBody"></div><div class="obFoot"><button type="button" class="obBtn" onclick="cuClose()">완료</button></div>`;document.body.appendChild(el);}
  el.classList.remove('hide');cuRender();
}
function cuClose(keep){
  document.getElementById('cuRoot')?.classList.add('hide');
  try{secVisApply();}catch(e){}try{update();}catch(e){}try{renderLifeGuide();}catch(e){}try{renderProjects();}catch(e){}
  try{renderOneOffSettings();renderOneOffQuick();}catch(e){}try{renderDailyCareSettings();}catch(e){}try{renderSecVis();}catch(e){}try{updatePeriodToggleBtn();renderLifeCalendar();}catch(e){}
  if(!keep)try{appToast('화면에 반영했어요');}catch(e){}
}
(function(){
  const hero=document.querySelector('#viewBackup .backupHero');if(!hero||document.getElementById('cuCard'))return;
  hero.insertAdjacentHTML('afterend',`<button type="button" id="cuCard" class="cuCard" onclick="cuOpen()"><span class="cuCardIc">${obIcon('palette')}</span><span class="cuCardTx"><b>내 화면 꾸미기</b><small>TODAY에 보일 기능을 한 곳에서 골라요</small></span><span class="cuCardGo">›</span></button>`);
})();

/* 다른 폰에서 쓰던 기록이 있으면: 안내를 닫고 바로 불러오기 화면으로 */
function obRestore(){
  try{localStorage.setItem(OB_KEY,'done');}catch(e){}
  document.getElementById('obRoot').classList.add('hide');
  try{lifeNavigate('backup');openBackupData();}catch(e){}
}
function obStart(){
  obInitSel();obStep=0;obRender();
  document.getElementById('obRoot').classList.remove('hide');
}
(function(){
  let done=null;try{done=localStorage.getItem(OB_KEY);}catch(e){}
  if(done)return;
  /* 이미 기록이 있는 사람(백업 복원 등)에게는 보여주지 않음 */
  let hasData=false;try{for(let i=0;i<localStorage.length;i++){if(/^\d{4}-\d{2}-\d{2}$/.test(localStorage.key(i))){hasData=true;break;}}}catch(e){}
  try{const lg=JSON.parse(localStorage.getItem(LIFE_LOGS_KEY)||'{}');if(lg&&Object.keys(lg).length)hasData=true;}catch(e){}
  try{const bk=JSON.parse(localStorage.getItem(BOOKS_KEY)||'[]');if(Array.isArray(bk)&&bk.length)hasData=true;}catch(e){}
  if(hasData){try{localStorage.setItem(OB_KEY,'done');}catch(e){}return;}
  setTimeout(obStart,0);
})();
/* ===== 이전 기록 칩: 입력칸 바로 아래에 자주·최근 기록 (식사·자유 메모·간식·QUICK LOG 메모) 2026-11-13 ===== */
let rcState=null;
function rcAttach(o){ /* o:{input,items,textOf,counts,pick(i),more()} */
  const inp=o.input;if(!inp||!o.items.length)return;
  inp.parentElement.querySelector('.rcBox')?.remove();
  const box=document.createElement('div');box.className='rcBox';inp.insertAdjacentElement('afterend',box);
  rcState=o;o.box=box;o.order=rcRank(o.items,o.textOf,o.counts||new Map());
  inp.addEventListener('input',rcRender);rcRender();
}
function rcRender(){
  const o=rcState;if(!o||!o.box.isConnected)return;
  let q=String(o.input.value||'').trim().toLowerCase();
  try{if(tplS&&!tplS.free)q='';}catch(e){}
  let ids=o.order;
  if(q)ids=o.items.map((x,i)=>i).filter(i=>{const t=o.textOf(o.items[i]).toLowerCase();return t.includes(q)&&t!==q;});
  const shown=ids.slice(0,4);
  if(!shown.length&&q){o.box.innerHTML='';return;}
  o.box.innerHTML=`<div class="rcHead">${q?'찾기':'이전 기록'}</div><div class="rcChips">`+
    shown.map(i=>`<button type="button" class="rcChip" onclick="rcPick(${i})">${escapeLife(o.textOf(o.items[i]))}</button>`).join('')+
    (o.more&&o.items.length>shown.length?`<button type="button" class="rcChip rcMore" onclick="rcState.more()">더 보기</button>`:'')+`</div>`;
}
function rcPick(i){const o=rcState;if(!o)return;o.pick(i);setTimeout(rcRender,0);}
function rcCountTexts(list){const m=new Map();list.forEach(t=>{t=String(t||'').trim();if(t)m.set(t,(m.get(t)||0)+1);});return m;}
/* 루틴 입력 시트: 식사·자유 메모·간식 */
(function(){
  const base=openRoutineInputSheet;
  openRoutineInputSheet=function(ctx){
    const r=base.apply(this,arguments);
    try{
      const input=document.getElementById('routineInputValue');if(!input||input.tagName!=='TEXTAREA')return r;
      if(ctx&&ctx.mode==='free'&&ctx.id){
        const rt=loadLifeRoutines(),me=rt.find(x=>x.id===ctx.id),meal=isMealFreeRoutine(me);
        const items=meal?getPreviousMealRecords(ctx.id):getPreviousFreeRecords(ctx.id);if(!items.length)return r;
        const ids=meal?new Set(rt.filter(x=>isMealFreeRoutine(x)).map(x=>x.id)):new Set([ctx.id]);
        const texts=[];Object.values(loadLifeLogs()).forEach(arr=>(Array.isArray(arr)?arr:[]).forEach(l=>{if(ids.has(l.routineId))texts.push(l.memo);}));
        const textOf=x=>typeof x==='string'?x:x.text;
        rcAttach({input,items,textOf,counts:rcCountTexts(texts),
          pick:i=>{historyPickerItems=items;choosePreviousRecord(i);},
          more:()=>openHistoryPicker(items,'이전 기록')});
        document.querySelector('#routineInputSheet .mealRecallField, #routineInputSheet .mealHistoryRecall, .mealRecallField, .mealHistoryRecall')&&document.querySelectorAll('.mealRecallField,.mealHistoryRecall').forEach(e=>e.classList.add('rcHidden'));
      }else if(ctx&&ctx.mode==='snack'){
        const all=loadSnackRecords(),texts=[],items=[],seen=new Set();
        Object.keys(all).sort().reverse().forEach(k=>(Array.isArray(all[k])?all[k]:[]).slice().reverse().forEach(x=>{const t=String(x&&x.text||'').trim();if(!t)return;texts.push(t);if(!seen.has(t)){seen.add(t);items.push(t);}}));
        if(!items.length)return r;
        rcAttach({input,items,textOf:x=>x,counts:rcCountTexts(texts),
          pick:i=>{historyPickerItems=items;choosePreviousRecord(i);},
          more:()=>openHistoryPicker(items,'이전 간식')});
      }
    }catch(e){console.warn(e);}
    return r;
  };
})();
/* QUICK LOG 기록 창: 같은 항목의 이전 메모 */
(function(){
  const base=openOneOffLog;
  openOneOffLog=function(defId,idx,dateKey){
    const r=base.apply(this,arguments);
    try{
      const memo=document.getElementById('olMemo');if(!memo)return r;
      memo.parentElement.querySelector('.rcBox')?.remove();
      const all=loadOneOffLogs(),texts=[],items=[],seen=new Set();
      Object.keys(all).sort().reverse().forEach(k=>(Array.isArray(all[k])?all[k]:[]).slice().reverse().forEach(x=>{if(!x||x.defId!==defId)return;const t=String(x.memo||'').trim();if(!t)return;texts.push(t);if(!seen.has(t)){seen.add(t);items.push(t);}}));
      if(!items.length)return r;
      rcAttach({input:memo,items,textOf:x=>x,counts:rcCountTexts(texts),
        pick:i=>{memo.value=items[i];memo.focus();},
        more:()=>{window._rcOl=true;openHistoryPicker(items,'이전 메모');}});
    }catch(e){console.warn(e);}
    return r;
  };
  const cp=choosePreviousRecord;
  choosePreviousRecord=function(i){
    if(window._rcOl&&!document.getElementById('oneOffLogModal')?.classList.contains('hide')){
      window._rcOl=false;const x=historyPickerItems[i];const m=document.getElementById('olMemo');if(m&&typeof x==='string'){m.value=x;m.focus();}closeHistoryPicker();setTimeout(rcRender,0);return;}
    window._rcOl=false;return cp.apply(this,arguments);
  };
})();
/* TODAY 맨 위: 사용자가 정한 시간대(자동 펼침 시간)를 따름 */

/* ===== TODAY 맨 위: 타이머가 돌고 있으면 '다음 할 일' 자리에 타이머 (2026-11-13) ===== */
function thTimerHTML(){
  const t=loadActivityTimer();if(!t||!t.startedAt)return '';
  const r=loadLifeRoutines().find(x=>x.id===t.routineId)||{};
  const clock=formatTimerElapsed(Math.max(0,(Date.now()-new Date(t.startedAt).getTime())/60000));
  return `<div class="thTimer"><div class="thTimerRow"><span class="thNextIco lbPkIco">⟪timer⟫</span><span class="thNextTx"><small>타이머 진행 중</small><b>${escapeLife(String(r.name||'활동'))}</b></span><b class="thClock" id="thClock">${clock}</b></div>
    <div class="thTimerBtns"><button type="button" onclick="cancelActivityTimer()">취소</button><button type="button" class="pri" onclick="stopActivityTimer()">종료하고 기록</button></div></div>`;
}
(function(){
  const base=renderTodayHero;
  renderTodayHero=function(){
    const r=base.apply(this,arguments);
    try{
      const el=document.getElementById('tdHero');if(!el)return r;const tm=thTimerHTML();
      document.body.classList.toggle('thTimerOn',!!tm);
      if(!tm)return r;
      const slot=el.querySelector('.thNext,.thAllDone');
      if(slot)slot.outerHTML=tm;
      else{const now=el.querySelector('.thNow');if(now)now.insertAdjacentHTML('beforeend',tm);else el.insertAdjacentHTML('beforeend',`<div class="thNow">${tm}</div>`);}
    }catch(e){console.warn(e);}
    return r;
  };
  const rb=renderActivityTimerBanner;
  renderActivityTimerBanner=function(){
    const r=rb.apply(this,arguments);
    try{
      const t=loadActivityTimer(),c=document.getElementById('thClock');
      if(t&&t.startedAt){if(c)c.textContent=formatTimerElapsed(Math.max(0,(Date.now()-new Date(t.startedAt).getTime())/60000));else if(document.getElementById('tdHero'))renderTodayHero();}
      else if(document.body.classList.contains('thTimerOn')&&document.getElementById('tdHero'))renderTodayHero();
    }catch(e){}
    return r;
  };
  /* 맨 위 상자가 보일 때는 아래쪽 떠 있는 캡슐을 숨김 */
  try{const io=new IntersectionObserver(es=>{es.forEach(e=>document.body.classList.toggle('thHeroSeen',e.isIntersecting));});
    const watch=()=>{const h=document.getElementById('tdHero');if(h&&!h._io){h._io=1;io.observe(h);}};watch();const g2=renderLifeGuide;renderLifeGuide=function(){const r=g2.apply(this,arguments);try{watch();}catch(e){}return r;};}catch(e){}
})();
/* ===== 기록 틀: 자유 기록 루틴을 칸으로 나눠 쉽게 입력 (2026-11-13) =====
   저장은 지금과 같은 한 줄 글 (예: PT 17:00-18:00 | 상체 · 바이시클크런치) → 달력·기록·검색 그대로 */
let TPL_TA='routineInputValue';
/* 기록 틀 대상: 루틴(id) 또는 QUICK LOG('ol:'+항목 id) */
function tplItemName(rid){rid=String(rid);if(rid==='ol:snack')return '간식';if(rid.startsWith('ol:')){const d=loadOneOffDefinitions().find(x=>x.id===rid.slice(3));return d?d.name:'';}const r=loadLifeRoutines().find(x=>x.id===rid);return r?r.name:'';}
function tplHistTexts(rid){
  rid=String(rid);
  try{
    if(rid.startsWith('ol:')){const id=rid.slice(3),name=id==='snack'?'':tplItemName(rid),all=loadOneOffLogs(),sn=loadSnackRecords(),out=[],seen=new Set();
      const days=[...new Set(Object.keys(all).concat(Object.keys(sn)))].sort().reverse();
      days.forEach(k=>{(Array.isArray(sn[k])?sn[k]:[]).slice().reverse().forEach(x=>{if(!x)return;if(String(x.label||'')!==name)return;const t=String(x.text||'').trim();if(t&&!seen.has(t)){seen.add(t);out.push(t);}});
        (Array.isArray(all[k])?all[k]:[]).slice().reverse().forEach(x=>{if(!x||x.defId!==id)return;const t=String(x.memo||'').trim();if(t&&!seen.has(t)){seen.add(t);out.push(t);}});});return out;}
    const r=loadLifeRoutines().find(x=>x.id===rid);const items=isMealFreeRoutine(r)?getPreviousMealRecords(rid):getPreviousFreeRecords(rid);return items.map(x=>typeof x==='string'?x:x.text);
  }catch(e){return [];}
}
const TPL_KEY='recordTemplates_v1';
const TPL_TYPES={pick:'선택',time:'시간',multi:'나열',text:'메모'};
const TPL_PRESETS=[];
function tplLoadAll(){try{const v=JSON.parse(localStorage.getItem(TPL_KEY)||'{}');return v&&typeof v==='object'?v:{};}catch(e){return {};}}
function tplGet(rid){const t=tplLoadAll()[rid];return t&&Array.isArray(t.fields)&&t.fields.some(f=>f.type!=='bar')?t:null;}
function tplSet(rid,t){const all=tplLoadAll();if(t)all[rid]=t;else delete all[rid];try{localStorage.setItem(TPL_KEY,JSON.stringify(all));}catch(e){}}
const TPL_TIME_RE=/\d{1,2}:\d{2}(?:\s*[-~–]\s*\d{1,2}:\d{2})?(?:\(\s*[\d.]+\s*h\s*\))?/g;
/* 한 줄 글 → 칸 값 (예전 기록에서 칩을 만들고, 고칠 때 칸을 채우는 데 씀) */
function tplParse(tpl,text){
  const groups=[[]];tpl.fields.forEach((f,i)=>{if(f.type==='bar')groups.push([]);else groups[groups.length-1].push(i);});
  const segs=String(text||'').split(/\s*\|\s*/);const vals={};
  groups.forEach((g,gi)=>{
    let s=(gi===groups.length-1?segs.slice(gi).join(' | '):segs[gi])||'';s=s.trim();
    const tf=g.find(i=>tpl.fields[i].type==='time');
    if(tf!==undefined){const ts=s.match(TPL_TIME_RE)||[];vals[tf]=ts.map(x=>x.replace(/\s+/g,''));s=s.replace(TPL_TIME_RE,' ').replace(/\s+/g,' ').trim();}
    const rest=g.filter(i=>tpl.fields[i].type!=='time');
    rest.forEach((i,k)=>{const f=tpl.fields[i];
      if(k<rest.length-1){const m=s.match(/^(\S+)\s*/);vals[i]=m?m[1]:'';s=m?s.slice(m[0].length):'';}
      else vals[i]=(f.type==='multi'||f.type==='people')?s.split(/\s*·\s*/).filter(Boolean):s;});
  });
  return vals;
}
function tplCompose(tpl,vals){
  const groups=[[]];
  tpl.fields.forEach((f,i)=>{if(f.type==='bar'){groups.push([]);return;}
    const v=vals[i];let t='';
    if((f.type==='multi'||f.type==='people'))t=(v||[]).filter(Boolean).join(' · ');
    else if(f.type==='time')t=(v||[]).filter(Boolean).join(' ');
    else t=String(v||'').trim();
    if(t)groups[groups.length-1].push(t);});
  return groups.map(g=>g.join(' ')).filter(Boolean).join(' | ');
}
let tplS=null;
function tplMount(rid){
  const ta=document.getElementById(TPL_TA);if(!ta)return;
  ta.parentElement.querySelectorAll('.tplBox,.tplMake').forEach(e=>e.remove());
  const tpl=tplGet(rid);
  if(!tpl){ta.classList.remove('tplHid');ta.parentElement.querySelector('.rcBox')?.classList.remove('tplHid');
    ta.insertAdjacentHTML('afterend',`<button type="button" class="tplMake" onclick="tplEdit('${rid}')">기록 틀 만들기 ›</button>`);return;}
  tplS={rid,tpl,vals:tplParse(tpl,ta.value),free:false,hist:tplHistory(rid,tpl)};
  const box=document.createElement('div');box.className='tplBox';ta.insertAdjacentElement('afterend',box);
  tplRender();
}
function tplSync(){const ta=document.getElementById(TPL_TA);if(ta&&tplS&&!tplS.free)ta.value=tplCompose(tplS.tpl,tplS.vals);const p=document.getElementById('tplPrev');if(p&&tplS){const t=tplCompose(tplS.tpl,tplS.vals);p.textContent=t?'→ '+t:'';p.parentElement.classList.toggle('empty',!t);}}
function tplRender(){
  const box=document.getElementById(TPL_TA)?.parentElement?.querySelector('.tplBox');if(!box||!tplS)return;
  const ta=document.getElementById(TPL_TA),rc=ta?.parentElement.querySelector('.rcBox');
  ta?.classList.toggle('tplHid',!tplS.free);rc?.classList.toggle('tplHid',!tplS.free);
  if(tplS.free){box.innerHTML=`<div class="tplLinks"><button type="button" onclick="tplS.free=false;tplS.vals=tplParse(tplS.tpl,document.getElementById(TPL_TA).value);tplRender()">칸으로 쓰기</button><button type="button" onclick="tplEdit('${tplS.rid}')">틀 고치기</button></div>`;return;}
  const {tpl,vals,hist}=tplS,E=escapeLife;
  box.innerHTML=tpl.fields.map((f,i)=>{
    if(f.type==='bar')return '<div class="tplBar"></div>';
    const lab=`<div class="tplLab">${E(f.label||TPL_TYPES[f.type])}</div>`;
    const chips=(arr,on,fn)=>`<div class="tplChips" id="tplCh${i}">${arr.map(x=>`<button type="button" class="tplChip${on(x)?' on':''}" onpointerdown="event.preventDefault()" onclick="${fn}(${i},this.dataset.v)" data-v="${E(x)}">${E(x)}</button>`).join('')}</div>`;
    if(f.type==='pick')return `<div class="tplF">${lab}<input class="tplIn" value="${E(vals[i]||'')}" placeholder="직접 입력" oninput="tplS.vals[${i}]=this.value.trim();tplSync();tplFilterChips(${i},this.value)">${chips((hist[i]||[]).slice(0,TPL_SHOW),x=>x===vals[i],'tplPick')}</div>`;
    if(f.type==='text')return `<div class="tplF">${lab}<input class="tplIn" value="${E(vals[i]||'')}" placeholder="적어 주세요" oninput="tplS.vals[${i}]=this.value;tplSync()"></div>`;
    if((f.type==='multi'||f.type==='people')){const cur=vals[i]||[];
      return `<div class="tplF">${lab}<div class="tplChips tplSel">${cur.map((x,k)=>`<span class="tplTag">${E(x)}<button type="button" aria-label="빼기" onclick="tplMultiDel(${i},${k})">×</button></span>`).join('')}
        <input class="tplIn tplAdd" placeholder="${f.type==='people'?(cur.length?'더 추가':'이름 입력'):(cur.length?'더 추가':'입력하면 이전 기록을 찾아요')}" enterkeyhint="done" oninput="tplFilterChips(${i},this.value)" onkeydown="if(event.key==='Enter'||event.key===','){event.preventDefault();tplMultiAdd(${i},this.value)}" onblur="if(this.value.trim())tplMultiAdd(${i},this.value)"></div>
        ${chips((hist[i]||[]).filter(x=>!cur.includes(x)).slice(0,TPL_SHOW),()=>false,'tplMultiAdd')}</div>`;}
    if(f.type==='time'&&f.one){const cur=vals[i]||[];const m1=String(cur[0]||'').match(/(\d{1,2}:\d{2})/)||[];return `<div class="tplF tplOne">${lab}<div class="tplTime"><input type="time" value="${m1[1]?m1[1].padStart(5,'0'):''}" onchange="tplTimeSet(${i},0,0,this.value)"></div></div>`;}
    if(f.type==='time'){const cur=vals[i]||[];
      return `<div class="tplF">${lab}${cur.map((x,k)=>{const m=String(x).match(/(\d{1,2}:\d{2})(?:-(\d{1,2}:\d{2}))?/)||[];const pad=t=>t?t.padStart(5,'0'):'';
        return `<div class="tplTime"><input type="time" value="${pad(m[1])}" onchange="tplTimeSet(${i},${k},0,this.value)"><span>~</span><input type="time" value="${pad(m[2])}" onchange="tplTimeSet(${i},${k},1,this.value)"><button type="button" class="tplX" onclick="tplTimeDel(${i},${k})" aria-label="지우기">×</button></div>`;}).join('')}
        <button type="button" class="tplChip tplPlus" onclick="tplTimeAdd(${i})">+ 시간${cur.length?' 더':''}</button></div>`;}
    return '';
  }).join('')+`<div class="tplPrevWrap"><span>저장될 모양</span><div id="tplPrev" class="tplPrev"></div></div>
    <div class="tplLinks"><button type="button" onclick="tplS.free=true;tplSync();tplRender()">자유롭게 쓰기</button><button type="button" onclick="tplEdit('${tplS.rid}')">틀 고치기</button></div>`;
  tplSync();
}
function tplPick(i,v){tplS.vals[i]=tplS.vals[i]===v?'':v;tplRender();}
function tplMultiAdd(i,v){document.querySelectorAll('.tplAdd').forEach(x=>x.value='');v=String(v||'').replace(/,/g,' ').trim();if(!v)return;const a=tplS.vals[i]=tplS.vals[i]||[];if(!a.includes(v))a.push(v);tplRender();setTimeout(()=>document.querySelectorAll('.tplAdd')[0]&&[...document.querySelectorAll('#routineInputWrap .tplF')][tplS.tpl.fields.slice(0,i).filter(f=>f.type!=='bar').length]?.querySelector('.tplAdd')?.focus(),0);}
function tplMultiDel(i,k){(tplS.vals[i]||[]).splice(k,1);tplRender();}
function tplTimeAdd(i){const a=tplS.vals[i]=tplS.vals[i]||[];const d=new Date();const now=`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()<30?0:30).padStart(2,'0')}`;a.push(now);tplRender();}
function tplTimeSet(i,k,part,v){const a=tplS.vals[i]=tplS.vals[i]||[];const m=String(a[k]||'').match(/(\d{1,2}:\d{2})?(?:-(\d{1,2}:\d{2}))?/)||[];let s=m[1]||'',e=m[2]||'';if(part===0)s=v;else e=v;a[k]=s&&e?`${s}-${e}`:(s||e);tplSync();}
function tplTimeDel(i,k){(tplS.vals[i]||[]).splice(k,1);tplRender();}
/* 틀 만들기·고치기 */
let tplEd=null;
function tplEdClose(){document.getElementById('tplEdRoot')?.classList.add('hide');tplEd=null;}
function tplEdPrevText(){return tplEd.fields.map(f=>f.type==='bar'?'|':`[${f.label||TPL_TYPES[f.type]}]`).join(' ');}

async function tplEdClear(){
  const rid=tplEd.rid;if(tplGet(rid)){if(!await appConfirm('이 활동의 기록 틀을 없앨까요? 지난 기록은 그대로예요.',{ok:'틀 없애기'}))return;tplSet(rid,null);}
  tplEdClose();tplMount(rid);
}
(function(){
  const base=openRoutineInputSheet;
  openRoutineInputSheet=function(ctx){
    const r=base.apply(this,arguments);
    try{tplS=null;if(ctx&&ctx.mode==='free'&&ctx.id)tplMount(ctx.id);else if(ctx&&ctx.mode==='snack'){const d=ctx.label?loadOneOffDefinitions().find(x=>x.name===ctx.label):null;tplMount(d?'ol:'+d.id:'ol:snack');}}catch(e){console.warn(e);}
    return r;
  };
})();
/* ===== 기록 틀 v2: 추천은 예시로 간단히 · 내 틀 복사 · 같은 틀 여러 활동에 (2026-11-13) ===== */
TPL_PRESETS.push(
  {name:'시간형',ex:'종류 + 시간 | 세부 내용\n예) 헬스 19:00-20:00 | 하체 · 스쿼트',fields:[{type:'pick',label:'종류'},{type:'time',label:'시간'},{type:'bar'},{type:'multi',label:'세부 내용'}]},
  {name:'내용형',ex:'종류 | 세부 내용\n예) 공부 | 영어 단어 · 문법',fields:[{type:'pick',label:'종류'},{type:'bar'},{type:'multi',label:'세부 내용'}]},
  {name:'상세형',ex:'세부 내용만\n예) 사과 · 요거트 · 고구마',fields:[{type:'multi',label:'세부 내용'}]}
);
function tplShape(x){return JSON.stringify((x||[]).filter(f=>f.type!=='people').map(f=>f.type==='bar'?'bar':(f.type==='text'?'multi':f.type)));}
function tplSame(a,b){return tplShape(a)===tplShape(b);}
function tplLastText(rid){return tplHistTexts(rid)[0]||'';}
function tplFreeRoutines(){return loadLifeRoutines().filter(r=>r&&r.type==='free'&&r.enabled!==false);}
function tplOthers(rid){return String(rid).startsWith('ol:')?[{id:'ol:snack',name:'간식'}].concat(loadOneOffDefinitions().filter(d=>d.type==='meal').map(d=>({id:'ol:'+d.id,name:d.name}))):tplFreeRoutines().map(r=>({id:r.id,name:r.name}));}
function tplEdit(rid){
  const cur=tplGet(rid);const r={name:tplItemName(rid)};
  const fields=cur?JSON.parse(JSON.stringify(cur.fields)):[];
  tplEd={rid,name:r.name||'',fields,also:new Set(),open:!!cur&&!TPL_PRESETS.some(p=>tplSame(p.fields,fields))};
  let el=document.getElementById('tplEdRoot');
  if(!el){el=document.createElement('div');el.id='tplEdRoot';el.className='routineActionOverlay';el.onclick=e=>{if(e.target===el)tplEdClose();};document.body.appendChild(el);}
  el.classList.remove('hide');tplEdRender();
};


function tplEdSave(){
  const fs=tplEd.fields.filter((f,i,a)=>f.type!=='bar'||(i>0&&i<a.length-1&&a[i-1].type!=='bar'));
  if(!fs.some(f=>f.type!=='bar')){appAlert('모양을 하나 골라 주세요.');return;}
  fs.forEach(f=>{if(f.type!=='bar'&&!String(f.label||'').trim())f.label=TPL_TYPES[f.type];});
  const rid=tplEd.rid,also=[...tplEd.also];tplSet(rid,{fields:fs});also.forEach(id=>tplSet(id,{fields:JSON.parse(JSON.stringify(fs))}));
  tplEdClose();tplMount(rid);appToast(also.length?`기록 틀을 ${also.length+1}개 활동에 저장했어요`:'기록 틀을 저장했어요');
};
/* ===== 프로젝트 할 일: 분류 칩 + 붙여넣기 자동 정리 (2026-11-13) =====
   저장 모양은 지금과 같음: "분류 | 할 일" (날짜는 앞에 11.10처럼) */
let pjCat='';
function pjCats(){
  const m=new Map();const add=t=>{const x=String(t||'').split(/\s*\|\s*/);if(x.length>1&&x[0].trim()&&x[0].length<=16)m.set(x[0].trim(),(m.get(x[0].trim())||0)+1);};
  (pjDraft?.tasks||[]).forEach(t=>add(t.text));if(m.size<6)pjLoad().forEach(p=>(p.tasks||[]).forEach(t=>add(t.text)));
  return [...m.entries()].sort((a,b)=>b[1]-a[1]).map(x=>x[0]).slice(0,10);
}
function pjCatRender(){
  const box=document.getElementById('pjCatBox');if(!box)return;const cs=pjCats();if(pjCat&&!cs.includes(pjCat))cs.unshift(pjCat);
  box.innerHTML=`<span class="pjCatLab">분류</span>${cs.map(c=>`<button type="button" class="tplChip${c===pjCat?' on':''}" onclick="pjCat=pjCat===this.dataset.c?'':this.dataset.c;pjCatRender()" data-c="${escapeLife(c)}">${escapeLife(c)}</button>`).join('')}<button type="button" class="tplChip tplPlus" onclick="pjCatNew()">+ 새 분류</button>`;
  const inp=document.getElementById('pjNewTask');if(inp)inp.placeholder=pjCat?`${pjCat} | 할 일 추가`:'할 일 추가';
}
async function pjCatNew(){const v=await appPrompt('새 분류 이름','');const t=String(v||'').replace(/\|/g,'').trim().slice(0,16);if(t){pjCat=t;pjCatRender();}}
function pjWithCat(t){t=String(t||'').trim();if(!t||!pjCat||/\|/.test(t))return t;return `${pjCat} | ${t}`;}
/* 붙여넣은 줄 정리: "- 할일", "1. 할일", "[분류] 할일", "분류: 할일" → "분류 | 할일" */
function pjTidyLine(t){
  t=String(t||'').trim().replace(/^[-*•·▪︎▶︎✔✓☐☑□■]\s*/,'').replace(/^\(?\d{1,2}[.)]\s+(?=\D)/,'');
  let m=t.match(/^\[([^\]]{1,16})\]\s*(.+)$/);if(m)return `${m[1].trim()} | ${m[2].trim()}`;
  m=t.match(/^([^:|]{1,16})\s*[:：]\s+(.+)$/);if(m&&!/^\d{1,2}$/.test(m[1].trim()))return `${m[1].trim()} | ${m[2].trim()}`;
  return t;
}
(function(){
  const add=pjAddTask;
  pjAddTask=function(){const inp=document.getElementById('pjNewTask');if(inp&&inp.value.trim())inp.value=pjWithCat(pjTidyLine(inp.value));return add.apply(this,arguments);};
  const bulk=pjBulkAdd;
  pjBulkAdd=function(){
    const ta=document.getElementById('pjBulk');
    if(ta)ta.value=ta.value.split(/\r?\n/).map(line=>{
      let t=line.trim();if(!t)return '';
      const d=t.match(/^((?:\d{4}[./-])?\d{1,2}(?:[./-]|월\s*)\d{1,2}일?)\s+(.+)$/);
      if(d)return d[1]+' '+pjWithCat(pjTidyLine(d[2]));
      return pjWithCat(pjTidyLine(t));
    }).filter(Boolean).join('\n');
    const r=bulk.apply(this,arguments);pjCatRender();return r;
  };
  const wrapOpen=op=>function(){const r=op.apply(this,arguments);try{pjCat='';
    const row=document.querySelector('#projectModal .pjAddRow');if(row&&!document.getElementById('pjCatBox'))row.insertAdjacentHTML('beforebegin','<div id="pjCatBox" class="pjCatBox"></div>');
    const ta=document.getElementById('pjBulk');if(ta)ta.placeholder='할 일을 줄마다 붙여넣어요\n11.10 포스터 제작\n연구: 보고서 초안\n- 자료 정리\n(분류를 고르면 앞에 자동으로 붙어요)';
    pjCatRender();}catch(e){console.warn(e);}return r;};
  openProject=wrapOpen(openProject);
  try{if(typeof SW_ORIG==='object'&&SW_ORIG.pj)SW_ORIG.pj=wrapOpen(SW_ORIG.pj);}catch(e){}
})();
/* 기록 틀을 쓰는 중에도 '이전 기록 그대로 불러오기' 칩이 보이게 (식사 숫자·장소까지 채움) */
(function(){
  const cp=choosePreviousRecord;
  choosePreviousRecord=function(){
    const r=cp.apply(this,arguments);
    try{if(tplS&&!tplS.free){const ta=document.getElementById(TPL_TA);if(ta){tplS.vals=tplParse(tplS.tpl,ta.value);tplRender();}}}catch(e){}
    return r;
  };
  const tr=tplRender;
  tplRender=function(){
    const r=tr.apply(this,arguments);
    try{const ta=document.getElementById(TPL_TA),rc=ta?.parentElement.querySelector('.rcBox'),box=ta?.parentElement.querySelector('.tplBox');
      if(rc&&box&&tplS&&!tplS.free){rc.classList.remove('tplHid');box.after(rc);const h=rc.querySelector('.rcHead');if(h)h.textContent='이전 기록';}}catch(e){}
    return r;
  };
  })();
/* 칸 칩은 자주 쓴 5개만, 입력하면 전체에서 찾아 줌 */
const TPL_SHOW=5;
function tplFilterChips(i,q){
  const box=document.getElementById('tplCh'+i);if(!box||!tplS)return;const f=tplS.tpl.fields[i];
  const cur=(f.type==='multi'||f.type==='people')?(tplS.vals[i]||[]):[];q=String(q||'').trim().toLowerCase();
  let arr=(tplS.hist[i]||[]).filter(x=>!cur.includes(x));
  arr=q?arr.filter(x=>x.toLowerCase().includes(q)&&x.toLowerCase()!==q).slice(0,8):arr.slice(0,TPL_SHOW);
  const fn=(f.type==='multi'||f.type==='people')?'tplMultiAdd':'tplPick',E=escapeLife;
  box.innerHTML=arr.map(x=>`<button type="button" class="tplChip${f.type==='pick'&&x===tplS.vals[i]?' on':''}" onpointerdown="event.preventDefault()" onclick="${fn}(${i},this.dataset.v)" data-v="${E(x)}">${E(x)}</button>`).join('');
}
/* 식사 틀: 메뉴 칩을 고를 때도 이전 기록의 단백질·장소를 같이 채움
   - 고른 메뉴 조합과 똑같은 이전 기록이 있으면 그 값 그대로
   - 없으면 그 메뉴 하나만 먹었던 기록의 값을 더해 줌 (장소는 비어 있을 때만) */
function tplMealFill(added){
  try{
    if(!tplS)return;const r=loadLifeRoutines().find(x=>x.id===tplS.rid);if(!isMealFreeRoutine(r))return;
    const ta=document.getElementById(TPL_TA);if(!ta)return;
    const recs=getPreviousMealRecords(tplS.rid);const now=ta.value.trim();
    const set=(x,add)=>{
      document.querySelectorAll('.mealLinkInput').forEach(inp=>{const v=Number(x.vals?.[inp.dataset.id])||0;if(!v&&!add)return;const cur=Number(inp.value)||0;const nv=add?cur+v:v;inp.value=nv>0?Math.round(nv*10)/10:'';});
      const pl=document.getElementById('mealPlaceInput');if(pl&&x.place&&!pl.value.trim())pl.value=x.place;
    };
    const exact=recs.find(x=>x.text===now);
    if(exact){set(exact,false);return;}
    if(added){const one=recs.find(x=>x.text===added);if(one)set(one,true);}
  }catch(e){console.warn(e);}
}
(function(){
  const add=tplMultiAdd;
  tplMultiAdd=function(i,v){const before=(tplS?.vals?.[i]||[]).length;const r=add.apply(this,arguments);try{const a=tplS?.vals?.[i]||[];if(a.length>before)tplMealFill(a[a.length-1]);}catch(e){}return r;};
  const del=tplMultiDel;
  tplMultiDel=function(){const r=del.apply(this,arguments);tplMealFill(null);return r;};
})();
/* QUICK LOG 메모형 항목에도 기록 틀 */
(function(){
  const rs=openRoutineInputSheet;
  openRoutineInputSheet=function(){TPL_TA='routineInputValue';return rs.apply(this,arguments);};
  const ol=openOneOffLog;
  openOneOffLog=function(defId){
    const r=ol.apply(this,arguments);
    try{const d=loadOneOffDefinitions().find(x=>x.id===defId);const m=document.getElementById('olMemo');
      document.querySelectorAll('#oneOffLogModal .tplBox,#oneOffLogModal .tplMake').forEach(e=>e.remove());
      if(d&&d.type==='meal'&&m){TPL_TA='olMemo';tplS=null;tplMount('ol:'+defId);}}catch(e){console.warn(e);}
    return r;
  };
})();
/* ===== TODAY 바로가기 칩 + QUICK LOG 떠 있는 버튼 (2026-11-13) ===== */




function qlFabOpen(){
  let o=document.getElementById('qlFabSheet');
  if(!o){o=document.createElement('div');o.id='qlFabSheet';o.className='routineActionOverlay hide';
    o.addEventListener('click',e=>{if(e.target===o||e.target.closest('.qlFabClose')){o.classList.add('hide');return;}if(e.target.closest('.snackQuickBtn,.qlFabAdd'))setTimeout(()=>o.classList.add('hide'),0);});
    document.body.appendChild(o);}
  const row=document.getElementById('oneOffQuickRow');
  o.innerHTML=`<div class="routineInputCard qlFabCard" role="dialog" aria-modal="true"><div class="routineActionTitle">QUICK LOG</div><div class="qlFabHint">지금 남길 기록을 골라요</div><div class="qlFabList">${row?row.innerHTML:''}</div><button type="button" class="qlFabAdd" onclick="openOneOffRecordEditor()">+ 항목 추가</button><div class="routineInputActions"><button type="button" class="qlFabClose">닫기</button></div></div>`;
  o.classList.remove('hide');
}
(function(){
  const g=renderLifeGuide;renderLifeGuide=function(){const r=g.apply(this,arguments);try{renderTdJump();qlFabSync();}catch(e){}return r;};
  try{const pr=renderProjects;renderProjects=function(){const r=pr.apply(this,arguments);try{renderTdJump();}catch(e){}return r;};}catch(e){}
  try{const sa=secVisApply;secVisApply=function(){const r=sa.apply(this,arguments);try{renderTdJump();qlFabSync();}catch(e){}return r;};}catch(e){}
  setTimeout(()=>{try{renderTdJump();qlFabSync();}catch(e){}},300);
})();
/* ===== 기록 틀 v3: '누구랑' 칸 · 틀 고르는 화면 단순하게 (2026-11-14) =====
   '누구랑' 칸은 항상 맨 뒤에 "with 지수 · 민지" 모양으로 저장 (예전 '| 함께 …'도 읽음) */
TPL_TYPES.people='함께';
const TPL_WITH='함께';
(function(){
  const P=tplParse,C=tplCompose;
  const split=tpl=>{const pi=tpl.fields.findIndex(f=>f.type==='people');if(pi<0)return null;const rest={...tpl,fields:tpl.fields.filter((f,i)=>i!==pi)};
    while(rest.fields.length&&rest.fields[rest.fields.length-1].type==='bar')rest.fields.pop();
    const map=[];tpl.fields.forEach((f,i)=>{if(i!==pi)map.push(i);});return {pi,rest,map};};
  tplParse=function(tpl,text){
    const sp=split(tpl);if(!sp)return P(tpl,text);
    let t=String(text||''),people=[];
    const m=t.match(/(?:^|\s+)with\s+([^|]+)$/i);
    if(m){people=m[1].split(/\s*·\s*/).map(x=>x.trim()).filter(Boolean);t=t.slice(0,m.index);}
    else{const segs=t.split(/\s*\|\s*/);const k=segs.findIndex(x=>/^함께\s+/.test(x.trim()));if(k>=0){people=segs[k].trim().replace(/^함께\s+/,'').split(/\s*·\s*/).filter(Boolean);segs.splice(k,1);t=segs.join(' | ');}}
    const v=P(sp.rest,t),out={};
    sp.map.forEach((orig,j)=>{if(v[j]!==undefined)out[orig]=v[j];});
    out[sp.pi]=people;return out;
  };
  tplCompose=function(tpl,vals){
    const sp=split(tpl);if(!sp)return C(tpl,vals);
    const v={};sp.map.forEach((orig,j)=>{v[j]=vals[orig];});
    const main=C(sp.rest,v),ppl=(vals[sp.pi]||[]).filter(Boolean);
    return ppl.length?(main?`${main} with ${ppl.join(' · ')}`:`with ${ppl.join(' · ')}`):main;
  };
})();
function tplHasPeople(fs){return (fs||[]).some(f=>f.type==='people');}
function tplNoPeople(fs){const a=(fs||[]).filter(f=>f.type!=='people');while(a.length&&a[a.length-1].type==='bar')a.pop();return a;}
function tplEdTogglePeople(){
  const has=tplHasPeople(tplEd.fields);
  tplEd.fields=has?tplNoPeople(tplEd.fields):tplEd.fields.concat([{type:'people',label:'누구랑'}]);
  tplEdRender();
}
function tplEdUse(f){const keep=tplHasPeople(tplEd.fields);tplEd.fields=JSON.parse(JSON.stringify(tplNoPeople(f)));if(keep)tplEd.fields.push({type:'people',label:'누구랑'});tplEdRender();}


/* ===== 지금 시간대: TODAY 맨 위와 '지금' 표시를 한 규칙으로 (2026-11-15) =====
   1) 정한 시간 안 → 그 시간대 (지금)
   2) 시간대 사이 빈 시간 → 다음 시간대 (다음)
   3) 마지막 시간대가 끝난 뒤 ~ 하루가 바뀌기 전 → 그날 마지막 시간대 (마무리) */
function lbNowState(defs){
  defs=defs||lifeBlockDefs();const ids=defs.map(d=>d.id);if(!ids.length)return {id:'',mode:'now'};
  const h=new Date().getHours(),hs=lbHours(),ds=dayStartHour();
  const hit=ids.find(id=>hs[id]&&h>=hs[id][0]&&h<hs[id][1]);if(hit)return {id:hit,mode:'now'};
  const last=ids.slice().sort((a,b)=>(hs[b]||[0,0])[1]-(hs[a]||[0,0])[1])[0];
  if(h<ds)return {id:last,mode:'late'};
  const next=ids.filter(id=>hs[id]&&hs[id][0]>h).sort((a,b)=>hs[a][0]-hs[b][0])[0];
  return next?{id:next,mode:'next'}:{id:last,mode:'late'};
}
lbCurrentId=function(defs){return lbNowState(defs).id;};
thBlockNow=function(){return lbNowState().id;};
(function(){
  const TAG={now:'지금',next:'다음',late:'마무리'};
  const g=renderLifeGuide;
  renderLifeGuide=function(){
    const r=g.apply(this,arguments);
    try{const st=lbNowState();document.querySelectorAll('#lifeGuide>.lifeBlock.lbNow .lifeBlockTitle').forEach(t=>t.setAttribute('data-now',TAG[st.mode]||'지금'));}catch(e){}
    return r;
  };
  const th=renderTodayHero;
  renderTodayHero=function(){
    const r=th.apply(this,arguments);
    try{
      const st=lbNowState();if(st.mode==='now')return r;
      const head=document.querySelector('#tdHero .thNowHead');if(!head)return r;
      const LB_SUB={dawn:'새벽',breakfast:'기상 후',morning:'오전',lunch:'점심',afternoon:'오후',evening:'저녁',night:'잠들기 전'};
      const b=lifeBlockDefs().find(x=>x.id===st.id)||{name:''},hs=lbHours()[st.id]||[0,0];
      const bb=head.querySelector('b'),sp=head.querySelector('span');
      if(st.mode==='next'){if(bb)bb.textContent=`곧 ${LB_SUB[st.id]||b.name}`;if(sp)sp.textContent=`${b.name} · ${hs[0]}시부터`;}
      else{if(bb)bb.textContent='하루 마무리';if(sp)sp.textContent=b.name;
        const ad=document.querySelector('#tdHero .thAllDone');if(ad)ad.lastChild.textContent='오늘 할 일은 다 했어요';}
    }catch(e){}
    return r;
  };
  const ob=openLifeBlockSettings;
  openLifeBlockSettings=function(){
    const r=ob.apply(this,arguments);
    try{
      const ds=dayStartHour(),list=document.getElementById('lifeBlockList');
      let hint=document.getElementById('lbRuleHint');
      if(!hint&&list){hint=document.createElement('div');hint.id='lbRuleHint';hint.className='lifeBlockHint';list.after(hint);}
      if(hint)hint.innerHTML=`정한 시간에 맞춰 TODAY 맨 위에 <b>지금</b> 시간대가 나와요.<br>· 시간대 사이 빈 시간 → <b>다음</b> 시간대를 미리 보여줘요<br>· 마지막 시간대가 끝난 뒤 ~ 하루가 바뀌는 시간(${ds?`새벽 ${ds}시`:'자정'}) → 그날 마지막 시간대를 <b>마무리</b>로 보여줘요<br><span style="opacity:.75">하루가 바뀌는 시간은 SETTING에서 바꿀 수 있어요.</span>`;
    }catch(e){}
    return r;
  };
})();

/* 첫 그리기가 끝나면 화면 보여주기 */
(function(){const done=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.remove('booting')));if(document.readyState==='complete')done();else window.addEventListener('load',done,{once:true});})();

/* ===== 생리주기: TODAY에 필요할 때만 작게 표시 (2026-11-16) =====
   기록은 TODAY, 확인·수정은 캘린더. 평소엔 안 보이고, 예정일 즈음·생리 중에만 작은 줄이 나타남.
   표시 방식(periodToday_v1): text 글자 / dot 점만(누르면 펼침) / off 안 함 */
const PT_KEY='periodToday_v1';
function ptMode(){try{const v=localStorage.getItem(PT_KEY);return v==='dot'||v==='off'?v:'text';}catch(e){return 'text';}}
let ptReveal=false;
function tdPeriodState(k){
  if(typeof periodEnabled==='function'&&!periodEnabled())return null;
  const logs=loadPeriodLogs();
  if(logs[k]==='end')return {type:'end'};
  const starts=Object.keys(logs).filter(x=>logs[x]==='start'&&x<=k).sort();
  const s=starts[starts.length-1];
  if(s){
    const hasEnd=Object.keys(logs).some(x=>logs[x]==='end'&&x>=s&&x<k);
    const day=periodDiffDays(s,k)+1;
    if(!hasEnd&&day>=1&&day<=10)return {type:'during',day,isStart:s===k};
  }
  const p=periodPrediction();
  if(p&&p.ready){const d=periodDiffDays(k,p.next);if(d<=3&&d>=-5)return {type:'soon',d};}
  return null;
}
function tdPeriodText(st){
  if(st.type==='end')return ['생리 끝 기록됨','취소',"end"];
  if(st.type==='during')return st.isStart?['오늘 생리 시작','취소',"start"]:[`생리 ${st.day}일째`,'끝 기록',"end"];
  const d=st.d;return [d>0?`생리 예정 D-${d}`:d===0?'오늘 생리 예정일':`예정일 +${-d}일`,'시작 기록',"start"];
}
function tdPeriodAct(type){
  const k=(typeof activeDateKey!=='undefined'&&activeDateKey)||lifeLogKey();
  setPeriodMark(k,type);
}
function renderTdPeriod(){
  const hero=document.getElementById('tdHero');let row=document.getElementById('tdPeriod');
  const v=document.getElementById('viewToday');
  const k=(typeof activeDateKey!=='undefined'&&activeDateKey)||lifeLogKey();
  const st=hero&&ptMode()!=='off'?tdPeriodState(k):null;
  if(!st){row?.remove();return;}
  if(!row){row=document.createElement('div');row.id='tdPeriod';}
  const after=document.getElementById('tdJump')||hero;
  if(row.previousElementSibling!==after)after.after(row);
  const [txt,btn,type]=tdPeriodText(st);
  if(ptMode()==='dot'&&!ptReveal){
    row.className='tdPeriod tdPeriodDot';
    row.innerHTML=`<button type="button" class="tdPdDot" aria-label="생리주기 보기" onclick="ptReveal=true;renderTdPeriod()"><i></i></button>`;
    return;
  }
  row.className='tdPeriod';
  row.innerHTML=`<i class="tdPdMark"></i><span class="tdPdTx">${txt}</span><button type="button" class="tdPdBtn" onclick="tdPeriodAct('${type}')">${btn}</button>${ptMode()==='dot'?`<button type="button" class="tdPdHide" aria-label="접기" onclick="ptReveal=false;renderTdPeriod()">×</button>`:''}`;
}
(function(){
  const g=renderLifeGuide;renderLifeGuide=function(){const r=g.apply(this,arguments);try{renderTdPeriod();}catch(e){}return r;};
  const sm=setPeriodMark;setPeriodMark=function(){const r=sm.apply(this,arguments);try{renderTdPeriod();}catch(e){}return r;};
  try{const tp=togglePeriodFeature;togglePeriodFeature=function(){const r=tp.apply(this,arguments);try{renderTdPeriod();}catch(e){}return r;};}catch(e){}
  /* QUICK LOG + 메뉴에도: 예정일과 달라도 바로 기록 */
  const qo=qlFabOpen;qlFabOpen=function(){
    const r=qo.apply(this,arguments);
    try{
      if(typeof periodEnabled==='function'&&!periodEnabled())return r;
      const list=document.querySelector('#qlFabSheet .qlFabList');if(!list)return r;
      const k=(typeof activeDateKey!=='undefined'&&activeDateKey)||lifeLogKey();
      const st=tdPeriodState(k),cur=loadPeriodLogs()[k];const during=st&&st.type==='during'&&!st.isStart;
      const type=cur==='start'?'start':cur==='end'?'end':during?'end':'start';
      const label=cur==='start'?'생리 시작 취소':cur==='end'?'생리 끝 취소':during?'생리 끝':'생리 시작';
      const b=document.createElement('button');b.type='button';b.className='snackQuickBtn qlPeriodBtn';
      b.innerHTML=`<i class="tdPdMark"></i>${label}`;
      b.onclick=()=>{tdPeriodAct(type);};
      list.appendChild(b);
    }catch(e){}
    return r;
  };
  /* 생리주기 설정에 'TODAY 표시' 고르기 */
  const op=openPeriodSettings;openPeriodSettings=function(){
    const r=op.apply(this,arguments);
    try{
      const m=document.getElementById('periodSettingsModal');const act=m&&m.querySelector('.lifeActions');if(!act)return r;
      let f=document.getElementById('ptField');
      if(!f){f=document.createElement('div');f.className='lifeField';f.id='ptField';act.before(f);}
      const cur=ptMode(),opt=[['text','글자로'],['dot','점만'],['off','안 함']];
      f.innerHTML=`<label>TODAY 표시</label><div class="periodChoices">${opt.map(([v,n])=>`<button type="button" class="periodChoice${cur===v?' on':''}" onclick="try{localStorage.setItem('${PT_KEY}','${v}')}catch(e){};ptReveal=false;openPeriodSettings.__pt();renderTdPeriod()">${n}</button>`).join('')}</div><div class="periodSetHint">예정일 3일 전부터, 그리고 생리 중에만 TODAY에 작게 보여요. '점만'은 글자 없이 작은 점으로 보이고 누르면 펼쳐져요.</div>`;
    }catch(e){}
    return r;
  };
  openPeriodSettings.__pt=function(){const f=document.getElementById('ptField');if(!f)return;const cur=ptMode();f.querySelectorAll('.periodChoice').forEach((b,i)=>b.classList.toggle('on',['text','dot','off'][i]===cur));};
  setTimeout(()=>{try{renderTdPeriod();}catch(e){}},350);
})();

/* ===== 생리주기 v2: QUICK LOG 버튼 줄에 함께 · 점은 TODAY 날짜 옆 (2026-11-16) ===== */
(function(){
  const rq=renderOneOffQuick;
  renderOneOffQuick=function(){
    const r=rq.apply(this,arguments);
    try{
      const root=document.getElementById('oneOffQuickRow');if(!root)return r;
      root.querySelector('.qlPeriodBtn')?.remove(); /* 생리는 QUICK LOG에 넣지 않음 (TODAY 줄·캘린더에서 기록) */
      const box=document.getElementById('quickLogBlock');if(box)box.classList.toggle('hide',!root.children.length);
    }catch(e){}
    return r;
  };
  /* + 메뉴는 QUICK LOG 버튼 줄을 그대로 보여주므로 따로 넣지 않음 */
  const qo=qlFabOpen;qlFabOpen=function(){
    try{renderOneOffQuick();}catch(e){}
    const r=qo.apply(this,arguments);
    try{const l=document.querySelectorAll('#qlFabSheet .qlFabList .qlPeriodBtn');l.forEach(b=>b.remove());}catch(e){}
    return r;
  };
  /* 점만 표시: TODAY 날짜 옆 작은 점 → 누르면 줄이 펼쳐짐 */
  const base=renderTdPeriod;
  renderTdPeriod=function(){
    const k=(typeof activeDateKey!=='undefined'&&activeDateKey)||lifeLogKey();
    const v=document.getElementById('viewToday'),onToday=v&&!v.classList.contains('hide');
    const st=ptMode()==='dot'&&!ptReveal&&onToday?tdPeriodState(k):null;
    /* 점은 날짜 글자 바로 뒤(::after)에 붙여서 위로 스크롤해 제목이 작아져도 늘 줄이 맞음 */
    document.body.classList.toggle('ptDotOn',!!st);
    const ds=document.getElementById('lifeDateShort');
    if(ds&&!ds.dataset.pt){ds.dataset.pt='1';ds.addEventListener('click',()=>{if(!document.body.classList.contains('ptDotOn'))return;ptReveal=true;renderTdPeriod();document.getElementById('tdPeriod')?.scrollIntoView({block:'nearest',behavior:'smooth'});});}
    let dot=document.getElementById('tdPdHead');
    if(st){
      if(!dot){dot=document.createElement('button');dot.type='button';dot.id='tdPdHead';dot.className='tdPdHead';dot.setAttribute('aria-label','생리주기 보기');dot.innerHTML='<i></i>';
        dot.onclick=()=>{ptReveal=true;renderTdPeriod();document.getElementById('tdPeriod')?.scrollIntoView({block:'nearest',behavior:'smooth'});};}
      const line=document.getElementById('lifeDateShort')||document.getElementById('lifeDateLine');if(line&&dot.previousElementSibling!==line)line.after(dot);
      /* 점을 날짜·요일 줄 높이 가운데에 맞춤 */
      if(line)requestAnimationFrame(()=>{try{dot.style.transform='';const a=line.getBoundingClientRect(),b=dot.getBoundingClientRect();dot.style.transform=`translateY(${Math.round((a.top+a.height/2)-(b.top+b.height/2))}px)`;}catch(e){}});
      document.getElementById('tdPeriod')?.remove();
    }else{
      dot?.remove();
      if(ptMode()==='dot'&&!ptReveal){document.getElementById('tdPeriod')?.remove();}
      else base.apply(this,arguments);
    }
    try{renderOneOffQuick();}catch(e){}
  };
  try{const ln=lifeNavigate;lifeNavigate=function(){const r=ln.apply(this,arguments);try{renderTdPeriod();}catch(e){}return r;};}catch(e){}
})();

/* ===== TODAY 한 화면 + 새 화면 (2026-11-16 v2) =====
   TODAY에는 위쪽 카드 · 바로가기 버튼 3개 · DAILY CARE · NOTE 만.
   ROUTINE(위쪽 카드 누르기) · FREE TIME · PROJECTS · QUICK LOG 는 숨참기처럼 전체 화면으로 열림.
   상자는 복사하지 않고 그대로 옮겼다가 닫으면 제자리로 → 기록·코드 중복 없음 */
const TDS={routine:'ROUTINE',freetime:'FREE TIME',project:'PROJECTS',quicklog:'QUICK LOG'};
const TDS_SUB={routine:'시간대별 체크리스트',freetime:'여유 있을 때 고르는 활동',project:'진행 중인 일과 할 일',quicklog:'필요할 때 남기는 한 줄 기록'};
let tdsOpenId=null,tdsHold=null,tdsHistTok='';
const tdsEsc=s=>typeof escapeLife==='function'?escapeLife(String(s)):String(s);
function tdsNodes(id){ /* TODAY 쪽에 있는(아직 옮기지 않은) 상자들 */
  if(id==='routine')return [...document.querySelectorAll('#lifeGuide>.rtHead,#lifeGuide>.lifeBlock[data-sec="routine"]')];
  if(id==='freetime')return [...document.querySelectorAll('#lifeGuide>.lifeBlock[data-sec="freetime"]')];
  const el=document.getElementById(id==='project'?'projectBlock':'quickLogBlock');
  return el&&!el.closest('#tdsMain')?[el]:[];
}
function tdsSection(id){
  if(id==='freetime')return document.querySelector('#lifeGuide>.lifeBlock[data-sec="freetime"],#tdsMain>.lifeBlock[data-sec="freetime"]');
  if(id==='project')return document.getElementById('projectBlock');
  if(id==='quicklog')return document.getElementById('quickLogBlock');
  return null;
}
function tdsFreeToday(){
  const rs=loadLifeRoutines(),out=[];
  document.querySelectorAll('#lifeGuide>.lifeBlock[data-sec="freetime"] .freeChipWrap,#tdsMain .freeChipWrap').forEach(w=>{
    const c=w.querySelector('.freeChip');if(!c||!(c.classList.contains('done')||c.classList.contains('timing')))return;
    const r=rs.find(x=>x.id===w.dataset.routineId);const nm=w.querySelector('.freeName')?.textContent||'';
    out.push({nm,meta:r&&typeof freeDisplayMeta==='function'?freeDisplayMeta(r):'',timing:c.classList.contains('timing')});
  });
  return out;
}
 /* 예전 접기 방식: 이제 TODAY에서 상자를 숨기므로 쓰지 않음 */
/* 바로가기 버튼: 이름 + 짧은 설명(기록이 있으면 오늘 요약) */
tdJumpTargets=function(){
  const t=[];const on=id=>!document.body.classList.contains('secOff-'+id);
  if(document.querySelector('#lifeGuide>.lifeBlock[data-sec="freetime"],#tdsMain>.lifeBlock[data-sec="freetime"]')&&on('freetime'))t.push(['freetime','⟪timer⟫','FREE TIME','']);
  if(document.getElementById('projectBlock')&&on('project')){let n=0;try{n=pjLoad().filter(p=>p.status==='active').length;}catch(e){}t.push(['project','⟪calendar⟫','PROJECTS',n?String(n):'']);}
  if(document.getElementById('quickLogBlock')&&on('quicklog'))t.push(['quicklog','⟪pencil⟫','QUICK LOG','']);
  return t;
};
function tdJumpSub(id){
  try{
    if(id==='freetime'){const a=tdsFreeToday();const tm=a.find(x=>x.timing);if(tm)return `<i class="tdJLive">${tdsEsc(tm.nm)} ${tdsEsc(tm.meta)}</i>`;return a.length?`오늘 ${a.length}개`:'시간 들인 활동';}
    if(id==='project')return '진행 중인 일';
    if(id==='quicklog'){const n=quickLogItems(lifeLogKey(),false).length;return n?`오늘 ${n}개`:'가끔 생기는 일';}
  }catch(e){}
  return '';
}

tdJump=function(id){tdsOpen(id);};
function tdsScreen(){
  let o=document.getElementById('tdsScreen');
  if(!o){o=document.createElement('div');o.id='tdsScreen';o.className='tdsScreen hide';
    o.innerHTML=`<div class="tdsTop"><button type="button" class="tdsBack" aria-label="닫기" onclick="tdsClose()">‹</button><div class="tdsTT"><b id="tdsTitle"></b><small id="tdsSub"></small></div><div id="tdsTopAct" class="tdsTopAct"></div></div><div id="tdsBody" class="tdsBody"><div id="tdsMain"></div><div id="tdsExtra"></div></div>`;
    document.body.appendChild(o);}
  return o;
}
function tdsMoveIn(id){
  const nodes=tdsNodes(id),main=document.getElementById('tdsMain');if(!nodes.length||!main)return;
  [...main.children].forEach(x=>x.remove());
  tdsHold=document.createComment('tds:'+id);nodes[0].before(tdsHold);
  nodes.forEach(n=>{n.classList.remove('tdsFold');if(id==='routine')n.classList.remove('lbFold');main.appendChild(n);});
}
function tdsDayLabel(k){
  const t=getLocalDateKey(new Date());const d=periodDiffDays(k,t);
  if(d===0)return '오늘';if(d===1)return '어제';
  const dt=periodKeyToDate(k);return `${k.slice(5).replace('-','.')} ${['일','월','화','수','목','금','토'][dt.getDay()]}`;
}
function tdsExtra(id){
  const box=document.getElementById('tdsExtra');if(!box)return;
  let h='';
  try{
    const base=lifeLogKey(),days=[];for(let i=0;i<7;i++)days.push(periodAddDays(base,-i));
    if(id==='freetime'){
      const ids=new Set([...document.querySelectorAll('#tdsMain .freeChipWrap')].map(w=>w.dataset.routineId));
      const rs=loadLifeRoutines(),all=loadLifeLogs();
      const rows=days.map(k=>{
        const ls=(Array.isArray(all[k])?all[k]:[]).filter(l=>ids.has(l.routineId));
        const items=ls.map(l=>{const r=rs.find(x=>x.id===l.routineId);if(!r)return '';
          let m='';try{if(r.type==='time'&&Number(l.duration)>0)m=formatDurationMin(l.duration);else if(r.type==='count')m=countMetaText(r,l)||'';}catch(e){}
          const memo=typeof freeLogEntries==='function'?freeLogEntries(l).join(' · '):'';
          return `<span class="tdsLogIt"><b>${tdsEsc(r.name)}</b>${m?' '+tdsEsc(m):''}${memo?` <i>${tdsEsc(memo)}</i>`:''}</span>`;}).filter(Boolean);
        return items.length?`<div class="tdsDay"><div class="tdsDayK">${tdsDayLabel(k)}</div><div class="tdsDayV">${items.join('')}</div></div>`:'';
      }).join('');
      h=`<div class="tdsSecT">최근 7일</div>`+(rows||`<div class="tdsEmpty">최근 7일 동안 남긴 기록이 없어요.<br>위 활동을 눌러 가볍게 시작해 보세요.</div>`);
    }
    if(id==='quicklog'){
      const rows=days.map(k=>{
        const it=quickLogItems(k,false);
        return it.length?`<div class="tdsDay"><div class="tdsDayK">${tdsDayLabel(k)}</div><div class="tdsDayV">${it.map(x=>x.c?`<button type="button" class="tdsLogIt" onclick="${x.c}"><b>${tdsEsc(x.n)}</b> ${tdsEsc(x.t)}</button>`:`<span class="tdsLogIt"><b>${tdsEsc(x.n)}</b> ${tdsEsc(x.t)}</span>`).join('')}</div></div>`:'';
      }).join('');
      h=`<div class="tdsSecT">최근 7일</div>`+(rows||`<div class="tdsEmpty">아직 남긴 기록이 없어요.<br>위 버튼을 눌러 필요할 때 한 줄만 남겨요.<br><span>예) 간식 · 체중 · 컨디션</span></div>`);
    }
    if(id==='project'){
      const done=pjLoad().filter(p=>p.status==='done').length;
      if(!pjLoad().length)h=`<div class="tdsEmpty">진행 중인 일을 프로젝트로 묶어 두면<br>할 일과 마감을 한눈에 볼 수 있어요.<br><span>예) 이사 준비 · 발표 자료 · 여행 계획</span></div>`;
    }
  }catch(e){h='';}
  box.innerHTML=h;
}
function tdsTopActs(id){
  const act=document.getElementById('tdsTopAct');if(!act)return;act.innerHTML='';
  const head=id==='routine'?null:tdsSection(id)?.querySelector(':scope>.lifeBlockHead');
  head?.querySelectorAll('.secAddWrap>button').forEach(btn=>{
    if(btn.style.visibility==='hidden'||btn.style.display==='none')return;
    const cls=btn.className.split(' ')[0];
    const c=document.createElement('button');c.type='button';c.className=btn.className;c.innerHTML=btn.innerHTML;c.setAttribute('aria-label',btn.getAttribute('aria-label')||'');
    c.onclick=()=>{const live=tdsSection(id)?.querySelector(':scope>.lifeBlockHead .secAddWrap>button.'+cls);(live||btn).click();};act.appendChild(c);
  });
}
function tdsOpen(id){
  if(!TDS[id])return;
  if(tdsOpenId&&tdsOpenId!==id)tdsPutBack();
  const o=tdsScreen();
  document.getElementById('tdsTitle').textContent=TDS[id];document.getElementById('tdsSub').textContent=TDS_SUB[id]||'';
  tdsOpenId=id;tdsMoveIn(id);tdsTopActs(id);tdsExtra(id);
  o.dataset.id=id;
  const wasHidden=o.classList.contains('hide');o.classList.remove('hide');document.body.classList.add('tdsOn');o.scrollTop=0;
  if(id==='routine'){const now=document.querySelector('#tdsMain .lbNow');if(now)requestAnimationFrame(()=>{o.scrollTop=Math.max(0,now.offsetTop-70);});}
  if(wasHidden){tdsHistTok='tds_'+Date.now();try{history.pushState({...history.state,__tds:tdsHistTok},'',location.href);}catch(e){}}
}
function tdsPutBack(){
  const main=document.getElementById('tdsMain');
  const moved=main?[...main.children]:[];
  if(tdsHold&&tdsHold.isConnected){moved.forEach(n=>tdsHold.before(n));tdsHold.remove();}
  else moved.forEach(n=>n.remove()); /* TODAY가 다시 그려져 새 상자가 이미 제자리에 있음 */
  tdsHold=null;tdsOpenId=null;
}
function tdsClose(fromHistory){
  const o=document.getElementById('tdsScreen');if(!o||o.classList.contains('hide'))return;
  if(!fromHistory&&history.state&&history.state.__tds===tdsHistTok){try{history.back();return;}catch(e){}}
  tdsPutBack();o.classList.add('hide');document.body.classList.remove('tdsOn');tdsHistTok='';
  try{renderTdJump();}catch(e){}
}
window.addEventListener('popstate',()=>{const o=document.getElementById('tdsScreen');if(history.state&&tdsHistTok&&history.state.__tds===tdsHistTok)return; /* 위에 열린 새창(프로젝트 등)만 닫힌 경우 */if(o&&!o.classList.contains('hide'))tdsClose(true);});
/* 위쪽 카드 누르면 ROUTINE 전체 (안의 버튼·체크는 그대로 동작) */
document.addEventListener('click',e=>{
  const hero=e.target.closest('#tdHero');if(!hero)return;
  if(e.target.closest('.thAllBtn')){tdsOpen('routine');return;}
  if(e.target.closest('button,a,input,label,[onclick],.thNext,.thChip,.thTimer'))return;
  tdsOpen('routine');
});
(function(){
  const g=renderLifeGuide;
  renderLifeGuide=function(){
    const r=g.apply(this,arguments);
    try{
      if(tdsOpenId==='routine'||tdsOpenId==='freetime'){ /* 다시 그려진 새 상자를 새 화면으로 다시 옮김 */
        const o=document.getElementById('tdsScreen'),st=o?.scrollTop||0;
        if(tdsNodes(tdsOpenId).length){tdsHold=null;tdsMoveIn(tdsOpenId);tdsTopActs(tdsOpenId);tdsExtra(tdsOpenId);if(o)o.scrollTop=st;}
      }
      renderTdJump();
    }catch(e){}
    return r;
  };
  const th=renderTodayHero;
  renderTodayHero=function(){
    const r=th.apply(this,arguments);
    try{const h=document.getElementById('tdHero');if(h&&!h.querySelector('.thAllBtn')&&!document.body.classList.contains('secOff-routine')&&document.querySelector('#lifeGuide>.lifeBlock[data-sec="routine"],#tdsMain>.lifeBlock[data-sec="routine"]'))h.insertAdjacentHTML('beforeend','<button type="button" class="thAllBtn">전체 루틴 보기 ›</button>');}catch(e){}
    return r;
  };
  ['renderProjects','renderOneOffQuick','renderOneOffTodayLogs'].forEach(n=>{try{const f=window[n];if(typeof f!=='function')return;window[n]=function(){const r=f.apply(this,arguments);try{renderTdJump();if(tdsOpenId&&n!=='renderProjects')tdsExtra(tdsOpenId);}catch(e){}return r;};}catch(e){}});
  try{const ln=lifeNavigate;lifeNavigate=function(){if(tdsOpenId)tdsClose(true);return ln.apply(this,arguments);};}catch(e){}
  setTimeout(()=>{try{renderTdJump();renderTodayHero();}catch(e){}},400);
})();

/* ===== 바로가기 버튼: 동그라미 아이콘 + 이름·설명, 세로 가운데 (2026-11-16) ===== */

/* ===== 프로젝트 색: 데일리케어처럼 테마 색 순서로 순환 (지금 테마 색부터, 만든 순서 기준) ===== */
const PJ_CYC=['red','orange','yellow','green','aqua','blue','purple','pink','slate'];
function pjColorName(p){let st=PJ_CYC.indexOf(getThemeColor());if(st<0)st=3;return PJ_CYC[(st+pjIdx(p))%PJ_CYC.length];}
pjIdx=function(p){const all=pjLoad().slice().sort((a,b)=>(a.createdAt||0)-(b.createdAt||0));return Math.max(0,all.findIndex(x=>x.id===p.id));};
pjColors=function(){const n=Math.max(7,pjLoad().length);const a=[];for(let i=0;i<n;i++)a.push(calRtColor(i));return a;};
(function(){
  const pr=pjRowHTML;
  pjRowHTML=function(p){const h=pr.apply(this,arguments);try{return h.replace('<div class="pjRow"',`<div class="pjRow pjTint rcc-${pjColorName(p)}"`);}catch(e){return h;}};
})();

/* ===== FREE TIME 색: 활동 순서대로 테마 색 순환(파스텔) — TODAY는 한 날만 색, RECORD 그래프도 같은 색 (2026-11-16) ===== */
const FT_CYC=['red','orange','yellow','green','aqua','blue','purple','pink','slate'];
function ftOrderIds(){
  let ids=[...document.querySelectorAll('.freeChipWrap[data-routine-id]')].map(w=>w.dataset.routineId);
  if(!ids.length)try{ids=loadLifeRoutines().filter(r=>r.block==='free').map(r=>r.id);}catch(e){}
  return [...new Set(ids)];
}
function ftColorOfIndex(i){let st=FT_CYC.indexOf(getThemeColor());if(st<0)st=3;return FT_CYC[(st+i)%FT_CYC.length];}
function ftColorById(id){const i=ftOrderIds().indexOf(id);return i<0?'':ftColorOfIndex(i);}
function ftHex(c,k){let dark=false;try{const m=themeMode();dark=m==='dark'||(m==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);}catch(e){}try{return THEME_PALETTES[c][dark?'dark':'light'].base[k||'g'];}catch(e){return '';}}

function ftTintRecord(root){
  try{
    const rs=loadLifeRoutines(),ids=ftOrderIds();
    const byName={};ids.forEach((id,i)=>{const r=rs.find(x=>x.id===id);if(r&&r.name&&!(r.name in byName))byName[r.name]=ftHex(ftColorOfIndex(i),'g');});
    (root||document).querySelectorAll('rect').forEach(rc=>{const t=rc.querySelector('title');if(!t)return;const nm=t.textContent.split(' · ')[0];if(byName[nm])rc.setAttribute('fill',byName[nm]);});
    (root||document).querySelectorAll('.rr-leisure-item').forEach(it=>{const nm=it.querySelector('span')?.textContent;const sw=it.querySelector('.rr-leisure-swatch');if(sw&&byName[nm])sw.style.background=byName[nm];});
  }catch(e){}
}
(function(){
  const g=renderLifeGuide;renderLifeGuide=function(){const r=g.apply(this,arguments);try{ftTintToday();}catch(e){}return r;};
  const rd=renderRecordDashboard;renderRecordDashboard=function(){const r=rd.apply(this,arguments);try{ftTintRecord(document.getElementById('viewAll_v2')||document);}catch(e){}return r;};
  try{const rc=renderLifeCalendar;renderLifeCalendar=function(){const r=rc.apply(this,arguments);try{ftTintRecord(document.getElementById('viewCalendar')||document);}catch(e){}return r;};}catch(e){}
  setTimeout(()=>{try{ftTintToday();}catch(e){}},400);
})();

/* ===== 새 화면 보강 (2026-11-16 v3) =====
   · 최근 7일 캡슐 누르면 그날 기록 바로 고치기 (그날로 잠깐 이동 → 창 닫으면 원래 날짜로)
   · FREE TIME 은 TODAY에서는 테마색 하나로 (RECORD·캘린더 그래프만 활동별 색) */
let tdsBase=null;
(function(){
  const op=tdsOpen;
  tdsOpen=function(id){if(!tdsOpenId)tdsBase=lifeLogKey();return op.apply(this,arguments);};
  const cl=tdsClose;
  tdsClose=function(fromHistory){
    const o=document.getElementById('tdsScreen');const wasOpen=o&&!o.classList.contains('hide');
    const r=cl.apply(this,arguments);
    try{if(wasOpen&&o.classList.contains('hide')&&tdsBase&&lifeLogKey()!==tdsBase){tdsGoDate(tdsBase);}if(o.classList.contains('hide'))tdsBase=null;}catch(e){}
    return r;
  };
  /* 7일 목록은 창을 연 날 기준으로 고정 */
  const ex=tdsExtra;
  tdsExtra=function(id){
    const keep=activeDateKey;let r;
    try{if(tdsBase&&tdsBase!==lifeLogKey()){const real=getLocalDateKey(new Date());activeDateKey=tdsBase===real?'':tdsBase;}r=ex.apply(this,arguments);}finally{activeDateKey=keep;}
    try{tdsMarkEditable(id);tdsSubSync();}catch(e){}
    return r;
  };
  ftTintToday=function(){document.querySelectorAll('.freeChipWrap.ftTint').forEach(w=>{w.classList.remove('ftTint');[...w.classList].filter(x=>x.startsWith('rcc-')).forEach(x=>w.classList.remove(x));});};
})();
function tdsGoDate(k){
  const real=getLocalDateKey(new Date());
  if(k===real||!k){if(typeof backToToday==='function')backToToday();}
  else{const dp=document.getElementById('datePicker');if(dp){dp.value=k;loadDate();}}
}
function tdsSubSync(){
  const sub=document.getElementById('tdsSub');if(!sub||!tdsOpenId)return;
  const k=lifeLogKey();
  if(tdsBase&&k!==tdsBase)sub.innerHTML=`<b class="tdsEditing">${tdsDayLabel(k)} 기록 고치는 중</b> · <button type="button" class="tdsLink" onclick="tdsGoDate(tdsBase);setTimeout(()=>{try{tdsExtra(tdsOpenId)}catch(e){}},50)">돌아가기</button>`;
  else sub.textContent=TDS_SUB[tdsOpenId]||'';
}
/* FREE TIME 캡슐: data 붙여서 누르면 그날 기록 열기 */
function tdsMarkEditable(id){
  if(id!=='freetime')return;
  const box=document.getElementById('tdsExtra');if(!box)return;
  const base=tdsBase||lifeLogKey(),days=[];for(let i=0;i<7;i++)days.push(periodAddDays(base,-i));
  const ids=new Set([...document.querySelectorAll('#tdsMain .freeChipWrap')].map(w=>w.dataset.routineId));
  const all=loadLifeLogs(),rs=loadLifeRoutines();
  const dayEls=[...box.querySelectorAll('.tdsDay')];let di=0;
  days.forEach(k=>{
    const ls=(Array.isArray(all[k])?all[k]:[]).filter(l=>ids.has(l.routineId)&&rs.find(x=>x.id===l.routineId));
    if(!ls.length)return;const el=dayEls[di++];if(!el)return;
    const items=[...el.querySelectorAll('.tdsLogIt')];
    ls.forEach((l,j)=>{const it=items[j];if(!it)return;const r=rs.find(x=>x.id===l.routineId);if(!r||r.type==='check')return;
      const b=document.createElement('button');b.type='button';b.className='tdsLogIt';b.innerHTML=it.innerHTML;
      b.onclick=()=>tdsEditFree(k,l.routineId);it.replaceWith(b);});
  });
}
function tdsEditFree(k,id){
  if(k!==lifeLogKey())tdsGoDate(k);
  setTimeout(()=>{try{tdsSubSync();handleRoutineRowTap(null,id);}catch(e){}},60);
}

/* ===== 크기·접기 보강 (2026-11-16 v4): 글자 크기 설정(rem)에 맞춰 커지게 ===== */
renderTdJump=function(){
  const hero=document.getElementById('tdHero');if(!hero)return;
  let row=document.getElementById('tdJump');const t=tdJumpTargets();
  if(!t.length){row?.remove();return;}
  if(!row){row=document.createElement('div');row.id='tdJump';row.className='tdJump';}
  if(row.previousElementSibling!==hero)hero.after(row);
  row.innerHTML=t.map(([id,ic,name,n])=>`<button type="button" class="tdJumpBtn tdJ3" onclick="tdsOpen('${id}')"><span class="tdJIn"><span class="tdJIc">${ic}${n?`<b>${n}</b>`:''}</span><span class="tdJT"><span class="tdJName">${name}</span><small>${tdJumpSub(id)}</small></span></span></button>`).join('');
};
/* 새 화면 ROUTINE: 시간대 상자 접기·펼치기 (기본은 펼침, 직접 접은 건 유지) */
lbToggle=function(id){
  const k=lifeLogKey()+'|'+id,sec=document.querySelector(`#lifeGuide>[data-lbid="${id}"],#tdsMain>[data-lbid="${id}"]`);
  const wasFold=sec?sec.classList.contains('lbFold'):true;lbManual[k]=wasFold;renderLifeGuide();
};
(function(){
  const mv=tdsMoveIn;
  tdsMoveIn=function(id){
    const r=mv.apply(this,arguments);
    try{if(id==='routine')document.querySelectorAll('#tdsMain>.lifeBlock[data-sec="routine"]').forEach(sec=>{
      const m=lbManual[lifeLogKey()+'|'+sec.dataset.lbid];sec.classList.toggle('lbFold',m===false);});}catch(e){}
    return r;
  };
})();

/* ===== 캘린더: 그날의 일기장 한 장 (2026-11-16) =====
   한 상자 안에 그날 한 것만 짧게. 기록 없는 항목·빈 상자는 숨김. 줄마다 '고치기 ›' → TODAY 그날로 가서 바로 고치기 */
function calGoEdit(k,sec){
  openTodayForDate(k);
  const map={routine:'routine',freetime:'freetime',reading:'freetime',quicklog:'quicklog',meals:'routine'};
  if(map[sec])setTimeout(()=>{try{tdsOpen(map[sec]);}catch(e){}},120);
}
function calCompact(k){
  const root=document.getElementById('calendarDetail');if(!root||!k)return;
  if(root.querySelector('.calSheet'))return;
  const head=root.querySelector('.calSelHead');
  const cards=[...root.querySelectorAll('#calendarDayOverview>.rc-card, #calendarDetail>.calInfoCard, #calendarDetail>.pjDay, #calendarDetail>.qlWrap, #calendarDetail>[data-sec]')].filter((c,i,a)=>a.indexOf(c)===i&&!c.closest('.calSheet'));
  if(!cards.length)return;
  const sheet=document.createElement('div');sheet.className='calSheet';
  (head||root.firstChild)?(head?head.after(sheet):root.prepend(sheet)):root.appendChild(sheet);
  cards.forEach(c=>sheet.appendChild(c));
  document.getElementById('calendarDayOverview')?.classList.add('hide');
  const secOf=c=>{const t=(c.querySelector('h4,.rc-section-title,.pjDayCap')?.textContent||'').trim().toUpperCase();
    if(c.dataset.sec)return c.dataset.sec;if(/READING/.test(t))return 'reading';if(/FREE/.test(t))return 'freetime';if(/MEAL/.test(t))return 'meals';if(/NOTE/.test(t))return 'note';if(/QUICK/.test(t))return 'quicklog';if(/PROJECT/.test(t))return 'project';return '';};
  cards.forEach(c=>{
    const sec=secOf(c);c.dataset.calsec=sec;
    /* 데일리케어는 원래 막대 그대로 */
    if(sec==='routine'){
      let d=0,t=0;c.querySelectorAll('.rc-block-head').forEach(h=>{const v=+(h.querySelector('.rc-value')?.textContent||0);const m=(h.querySelectorAll('.rc-meta')[1]?.textContent||'').match(/\d+/);d+=v;t+=m?+m[0]:0;});
      if(!t||(!d&&k!==getLocalDateKey(new Date())))c.classList.add('calEmpty');
      else{const blocks=[...c.querySelectorAll(':scope>details.rc-block')];const more=document.createElement('details');more.className='calRtMore';
        more.innerHTML=`<summary><span class="calRtSum"><b>${d}</b> / ${t}</span><span class="rc-bar"><i style="width:${Math.round(d/t*100)}%"></i></span><span class="calRtOpen">시간대별 ▾</span></summary>`;
        blocks.forEach(b=>more.appendChild(b));c.appendChild(more);}
    }
    if(sec==='note'){const txt=c.textContent;if(/기록 없음/.test(txt)&&!c.querySelector('img'))c.classList.add('calEmpty');}
    const h=c.querySelector(':scope>h4');
    if(h&&sec&&sec!=='note'&&sec!=='project'&&!h.querySelector('.calEditGo'))h.insertAdjacentHTML('beforeend',`<button type="button" class="calEditGo" onclick="event.stopPropagation();calGoEdit('${k}','${sec}')">고치기 ›</button>`);
  });
  const shown=[...sheet.children].filter(c=>!c.classList.contains('calEmpty')&&!c.classList.contains('periodCard')&&c.dataset.calsec!=='project');
  if(!shown.length&&k>getLocalDateKey(new Date())){ /* 미래 날짜: 빈 상자 대신 안내 (프로젝트는 달력 마름모로만) */
    if(!sheet.querySelector('.periodCard')){sheet.style.display='none';root.insertAdjacentHTML('beforeend','<div class="calFuture"><div class="calFutureMain">아직 오지 않은 하루예요</div><div class="calFutureSub">그날이 오면 천천히 채워 가요</div></div>');}
    return;
  }
  if(!shown.length)sheet.insertAdjacentHTML('afterbegin',`<div class="calNone">이 날은 남긴 기록이 없어요.<br><button type="button" class="tdsLink" onclick="openTodayForDate('${k}')">기록하러 가기</button></div>`);
}
(function(){
  const d=renderCalendarDetail;
  renderCalendarDetail=function(k){const r=d.apply(this,arguments);try{calCompact(k||(typeof calSelectedKey!=='undefined'?calSelectedKey:''));}catch(e){console.warn(e);}return r;};
})();

/* ===== 프로젝트 마감 → 캘린더로 (2026-11-16) ===== */
function pjOpenCal(k){
  if(!k)return;
  try{if(tdsOpenId)tdsClose(true);}catch(e){}
  const [y,m]=k.split('-').map(Number);calendarCursor=new Date(y,m-1,1);calendarSelectedKey=k;
  lifeNavigate('calendar');try{renderLifeCalendar();}catch(e){}
  setTimeout(()=>{document.querySelector('.calSelHead')?.scrollIntoView({block:'start',behavior:'smooth'});},120);
}
(function(){
  const pr=pjRowHTML;
  pjRowHTML=function(p){const h=pr.apply(this,arguments);try{if(p&&p.due)return h.replace('<span class="pjDue">',`<span class="pjDue pjDueGo" role="button" title="캘린더에서 보기" onclick="event.stopPropagation();pjOpenCal('${p.due}')">`);}catch(e){}return h;};
})();

/* ===== 글자 크기 단계 v3 (2026-11-16): 기본 = 예전 '작게'(가장 예쁜 크기), 크게는 한 단계만 살짝 =====
   작게 15 · 기본 16 · 크게 18 (예전 16·19·22). 한 번만 옮김: 작게→기본(보이는 크기 그대로), 기본·크게→크게 */
(function(){
  try{
    FONT_SIZE_ROOT_PX.small=15;FONT_SIZE_ROOT_PX.normal=16;FONT_SIZE_ROOT_PX.large=18;
    if(localStorage.getItem('fontScaleMigrated_v3')!=='done'){
      const v=localStorage.getItem(FONT_SIZE_KEY);
      if(v==='small')localStorage.setItem(FONT_SIZE_KEY,'normal');
      else if(v==='normal'||v==='large')localStorage.setItem(FONT_SIZE_KEY,'large');
      localStorage.setItem('fontScaleMigrated_v3','done');
    }
    applyFontSizeSetting();
  }catch(e){}
})();

/* 바로가기 버튼: 글자가 한 줄에 안 들어가면 아이콘 위·글자 아래로 (글자 크기 설정·폰 폭에 맞춰 자동) */
function tdJFit(){
  const row=document.getElementById('tdJump');if(!row)return;
  row.classList.remove('tdJStack');
  const over=[...row.querySelectorAll('.tdJName,.tdJT small')].some(e=>e.scrollWidth>e.clientWidth+1);
  if(over)row.classList.add('tdJStack');
}
(function(){
  const r=renderTdJump;renderTdJump=function(){const x=r.apply(this,arguments);try{requestAnimationFrame(tdJFit);}catch(e){}return x;};
  window.addEventListener('resize',()=>{try{tdJFit();}catch(e){}});
  try{const a=applyFontSizeSetting;applyFontSizeSetting=function(){const x=a.apply(this,arguments);try{requestAnimationFrame(tdJFit);}catch(e){}return x;};}catch(e){}
  setTimeout(()=>{try{tdJFit();}catch(e){}},500);
})();

/* ===== 글자 크기 단계 v4 (2026-11-16): 작게 16 · 기본 18 · 크게 20 =====
   예전 값은 보이는 크기 그대로 옮김: (v3) 기본16→작게 · 크게18→기본 · 작게15→작게 */
(function(){
  try{
    FONT_SIZE_ROOT_PX.small=16;FONT_SIZE_ROOT_PX.normal=18;FONT_SIZE_ROOT_PX.large=20;
    if(localStorage.getItem('fontScaleMigrated_v4')!=='done'){
      const v=localStorage.getItem(FONT_SIZE_KEY);
      if(localStorage.getItem('fontScaleMigrated_v3')==='done'&&v){
        if(v==='normal')localStorage.setItem(FONT_SIZE_KEY,'small');
        else if(v==='large')localStorage.setItem(FONT_SIZE_KEY,'normal');
      }
      localStorage.setItem('fontScaleMigrated_v4','done');
    }
    applyFontSizeSetting();
  }catch(e){}
})();

/* ===== 새 창 최근 7일: 캡슐 대신 줄 목록 (한 기록 = 한 줄, 독서는 책 제목) · 프로젝트 할 일 줄 전체 눌러 체크 (2026-11-17) ===== */
(function(){
  const esc=v=>escapeLife(v);
  function ftLines(k,ids){
    const all=loadLifeLogs(),rs=loadLifeRoutines(),out=[];
    const ls=(Array.isArray(all[k])?all[k]:[]).filter(l=>ids.has(l.routineId));
    let rd={};try{rd=loadReadingLogs()||{};}catch(e){}
    ls.forEach(l=>{
      const r=rs.find(x=>x.id===l.routineId);if(!r)return;
      let col='';try{col=ftDotHex(ftColorById(r.id))||'';}catch(e){}
      const tap=r.type==='check'?'':`tdsEditFree('${k}','${r.id}')`;
      let v='';try{if(r.type==='time'&&Number(l.duration)>0)v=formatDurationMin(l.duration);else if(r.type==='count')v=countMetaText(r,l)||'';}catch(e){}
      const ents=freeLogEntries(l);
      const isRead=r.id==='free_read'||r.name==='독서';
      const books=isRead&&Array.isArray(rd[k])?rd[k].filter(x=>x&&Number(x.minutes)>0):[];
      if(books.length){
        let sum=0;
        books.forEach(b=>{sum+=Number(b.minutes)||0;out.push({col,n:r.name,s:readingTitleOf(b.bookId),v:formatDurationMin(Number(b.minutes)||0),tap});});
        const rest=(Number(l.duration)||0)-sum;
        if(r.type==='time'&&rest>0)out.push({col,n:r.name,s:'',v:formatDurationMin(rest),tap});
        ents.forEach(e=>out.push({col,n:r.name,s:e,v:'',tap}));
        return;
      }
      if(ents.length>1){ents.forEach((e,i)=>out.push({col,n:r.name,s:e,v:i===0?v:'',tap}));return;}
      out.push({col,n:r.name,s:ents[0]||'',v:v||(r.type==='check'?'✓':''),tap});
    });
    return out;
  }
  function lineHTML(x){
    const inner=`${x.col!==undefined?`<i class="tdsLnDot"${x.col?` style="background:${x.col}"`:''}></i>`:''}<span class="tdsLnN">${esc(x.n)}</span>${x.s?`<span class="tdsLnS">${esc(x.s)}</span>`:'<span class="tdsLnS"></span>'}${x.v?`<span class="tdsLnV">${esc(x.v)}</span>`:''}`;
    return x.tap?`<button type="button" class="tdsLn" onclick="${x.tap}">${inner}</button>`:`<div class="tdsLn">${inner}</div>`;
  }
  const prev=tdsExtra;
  tdsExtra=function(id){
    const r=prev.apply(this,arguments);
    try{
      if(id!=='freetime'&&id!=='quicklog')return r;
      const box=document.getElementById('tdsExtra');if(!box)return r;
      const base=tdsBase||lifeLogKey(),days=[];for(let i=0;i<7;i++)days.push(periodAddDays(base,-i));
      const ids=new Set([...document.querySelectorAll('#tdsMain .freeChipWrap')].map(w=>w.dataset.routineId));
      const rows=days.map(k=>{
        const ln=id==='freetime'?ftLines(k,ids):quickLogItems(k,false).map(x=>({n:String(x.n||'').replace(/⟪[a-z0-9_]+⟫\s*/g,''),s:'',v:x.t||'',tap:x.c||'',col:(()=>{try{return qlColorByName(String(x.n||'').replace(/⟪[a-z0-9_]+⟫\s*/g,''))||'';}catch(e){return '';}})()})) /* FREE TIME처럼 항목마다 색 점 + 이름 */;
        return ln.length?`<div class="tdsDay tdsDayL"><div class="tdsDayK">${tdsDayLabel(k)}</div><div class="tdsDayLs">${ln.map(lineHTML).join('')}</div></div>`:'';
      }).join('');
      if(rows){const head=box.querySelector('.tdsSecT');box.innerHTML=(head?head.outerHTML:'<div class="tdsSecT">최근 7일</div>')+rows;}
    }catch(e){}
    return r;
  };

  /* 프로젝트: 할 일 줄 전체를 눌러 체크 (일상 루틴과 같게), 프로젝트 이름 쪽을 누르면 편집 */
  const pr=pjRowHTML;
  pjRowHTML=function(p){
    let h=pr.apply(this,arguments);
    try{
      h=h.replace(/<div class="pjNext"><button type="button" class="pjChk" aria-label="완료" onclick="event\.stopPropagation\(\);pjToggle\('([^']+)','([^']+)'\)"><\/button>/g,
        (m,pid,tid)=>`<div class="pjNext pjTap${pjPend[tid]?' pjWait':''}" role="button" tabindex="0" aria-label="완료로 표시" data-tid="${tid}" onclick="pjTapTask(event,'${pid}','${tid}')"><span class="pjChk${pjPend[tid]?' on':''}"></span>`);
      h=h.replace(/(<div class="pjTop">[\s\S]*?)(<\/div>)/,'$1<span class="pjGo" aria-hidden="true">›</span>$2');
    }catch(e){}
    return h;
  };
})();
const pjPend={};
function pjTapTask(e,pid,tid){
  if(e){e.stopPropagation();e.preventDefault&&e.preventDefault();}
  const rowsOf=()=>[...document.querySelectorAll(`.pjNext[data-tid="${tid}"]`)];
  if(pjPend[tid]){clearTimeout(pjPend[tid]);delete pjPend[tid];rowsOf().forEach(r=>{r.classList.remove('pjWait');r.querySelector('.pjChk')?.classList.remove('on');});return;}
  rowsOf().forEach(r=>{r.classList.add('pjWait');r.querySelector('.pjChk')?.classList.add('on');});
  pjPend[tid]=setTimeout(()=>{delete pjPend[tid];try{pjToggle(pid,tid);}catch(err){}},900);
}

/* ===== 안드로이드 앱 전용 (2026-11-17): 백업 파일 저장은 공유 창으로 · 기기 안에 기록 사본 자동 보관 · 앱을 다시 깔았을 때 사본에서 되살리기
   웹(브라우저)에서는 아무것도 바뀌지 않음 ===== */
(function(){
  const C=window.Capacitor;
  const native=!!(C&&typeof C.isNativePlatform==='function'&&C.isNativePlatform());
  window.lgIsNative=native;
  if(!native)return;
  const FS=()=>C.Plugins&&C.Plugins.Filesystem,SH=()=>C.Plugins&&C.Plugins.Share;
  const DIR='logonly-mirror',KEEP_DAYS=7;
  const nonEmpty=v=>{try{const x=JSON.parse(localStorage.getItem(v)||'null');if(Array.isArray(x))return x.length>0;if(x&&typeof x==='object')return Object.values(x).some(d=>Array.isArray(d)?d.length>0:!!d);return false;}catch(e){return false;}};
  /* 사용자가 남긴 기록이 하나라도 있는지 (예시 루틴만 있는 새 설치 상태는 '없음') */
  function hasUserData(){
    return [LIFE_LOGS_KEY,BOOKS_KEY,SNACK_RECORDS_KEY,PROJECTS_KEY,'oneOffLogs_v1',typeof READING_LOGS_KEY!=='undefined'?READING_LOGS_KEY:'readingLogs_v1'].some(nonEmpty);
  }
  function hash(s){let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return s.length+':'+h;}
  let ready=false,busy=false,lastSig='';
  async function writeMirror(){
    if(!ready||busy)return;busy=true;
    try{
      const fs=FS();if(!fs||!hasUserData())return;      /* 빈 상태로 좋은 사본을 덮어쓰지 않음 */
      const p=await buildFullBackupPayload();
      const sig=hash(JSON.stringify(p.localStorage)+'|'+Object.keys(p.bookCovers||{}).join(','));
      if(sig===lastSig)return;
      const data=JSON.stringify(p),day=getLocalDateKey(new Date());
      await fs.writeFile({path:`${DIR}/latest.tmp`,data,directory:'DATA',encoding:'utf8',recursive:true});
      try{await fs.deleteFile({path:`${DIR}/latest.json`,directory:'DATA'});}catch(e){}
      await fs.rename({from:`${DIR}/latest.tmp`,to:`${DIR}/latest.json`,directory:'DATA',toDirectory:'DATA'});
      await fs.writeFile({path:`${DIR}/day-${day}.json`,data,directory:'DATA',encoding:'utf8',recursive:true});
      lastSig=sig;
      try{
        const ls=await fs.readdir({path:DIR,directory:'DATA'});
        const days=(ls.files||[]).map(f=>typeof f==='string'?f:f.name).filter(n=>/^day-\d{4}-\d{2}-\d{2}\.json$/.test(n)).sort();
        for(const n of days.slice(0,Math.max(0,days.length-KEEP_DAYS)))await fs.deleteFile({path:`${DIR}/${n}`,directory:'DATA'});
      }catch(e){}
    }catch(e){}finally{busy=false;}
  }
  window.lgWriteMirror=writeMirror;
  async function readMirror(){
    try{const r=await FS().readFile({path:`${DIR}/latest.json`,directory:'DATA',encoding:'utf8'});const p=JSON.parse(r.data);return validateBackupPayload(p)==='v2'?p:null;}catch(e){return null;}
  }
  /* 기록이 하나도 없는데 기기 안 사본이 있으면 되살릴지 물어봄 (앱을 지웠다 다시 깔았을 때 등) */
  async function offerRestore(){
    try{
      if(hasUserData())return;
      const p=await readMirror();if(!p)return;
      const snap=p.localStorage||{};
      const had=[LIFE_LOGS_KEY,BOOKS_KEY,PROJECTS_KEY].some(k=>{try{const x=JSON.parse(snap[k]||'null');return x&&(Array.isArray(x)?x.length:Object.keys(x).length);}catch(e){return false;}});
      if(!had)return;
      if(localStorage.getItem('mirrorDeclined_v1')===p.createdAt)return;
      const when=String(p.createdAt||'').slice(0,10).replace(/-/g,'.');
      if(await appConfirm(`이 폰에 남아 있던 기록 사본을 찾았어요.\n${when} 저장본이에요. 불러올까요?`,{ok:'불러오기',cancel:true})){
        applyLocalStorageSnapshot(snap);
        try{await restoreBookCoverPayload(p.bookCovers||{});}catch(e){}
        location.reload();return 'reload';
      }
      /* 안 불러오기: 사본은 지우지 않고 따로 보관 */
      try{await FS().rename({from:`${DIR}/latest.json`,to:`${DIR}/kept-${Date.now()}.json`,directory:'DATA',toDirectory:'DATA'});}catch(e){}
      try{localStorage.setItem('mirrorDeclined_v1',p.createdAt||'');}catch(e){}
    }catch(e){}
  }
  setTimeout(async()=>{
    const r=await offerRestore();if(r==='reload')return;
    ready=true;writeMirror();
    setInterval(writeMirror,3*60*1000);
  },1500);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')writeMirror();});
  window.addEventListener('pagehide',()=>writeMirror());

  /* 백업 파일 저장: 다운로드 대신 공유 창 (드라이브·카톡·내 파일 등으로 보내기) */
  downloadBackup=async function(){
    const button=document.querySelector('[onclick="downloadBackup()"]');if(button)button.disabled=true;
    const status=document.getElementById('backupSaveStatus');
    if(status)status.textContent='백업 파일을 만드는 중이에요…';
    try{
      const payload=await buildFullBackupPayload(),data=JSON.stringify(payload);
      const date=getLocalDateKey(new Date()),filename=`logonly_backup_${date}.json`;
      const w=await FS().writeFile({path:filename,data,directory:'CACHE',encoding:'utf8'});
      try{await SH().share({title:'로그온리 백업',files:[w.uri],dialogTitle:'백업 파일을 보관할 곳'});}
      catch(e){
        if(/cancel/i.test(String((e&&e.message)||e))){if(status)status.textContent='보내기를 취소했어요. 백업 파일은 아직 저장되지 않았어요.';return;}
        throw e;
      }
      try{localStorage.setItem('lastFileBackup_v1',date);}catch(e){}
      if(status)status.innerHTML=`<span class="backupStatusStrong">${escapeLife(filename)}</span> 보냈어요<br>드라이브나 카톡 '나와의 채팅'처럼 폰 밖에 두면 폰을 바꿔도 안전해요.`;
      writeMirror();
    }catch(e){
      if(status)status.textContent='백업 파일 만들기에 실패했어요.';
      appAlert('백업 파일을 만들지 못했어요. 다시 시도해 주세요.');
    }finally{if(button)button.disabled=false;}
  };
  /* 안내 문구: 다운로드 폴더 → 공유 창 */
  try{const h=document.querySelector('#backupDataModal .backupPart .backupHint');if(h&&/다운로드/.test(h.textContent))h.innerHTML='누르면 공유 창이 열려요. <b>드라이브</b>나 <b>카톡 나와의 채팅</b>처럼 폰 밖에 보관해 두세요.';}catch(e){}
  /* 앱 안에는 새로고침 버튼이 없으니, 복원 뒤에는 확인을 누르면 바로 다시 불러옴 */
  const al=appAlert;
  appAlert=function(msg){
    const t=String(msg??'');
    if(/새로고침해 주세요/.test(t)){_appDialog(t.replace(/앱을 새로고침해 주세요\.?/,'확인을 누르면 앱을 다시 불러와요.'),{cancel:false,ok:'확인'}).then(()=>location.reload());return;}
    return al.apply(this,arguments);
  };
})();

/* ===== 안드로이드 앱 전용 (2026-11-17): 위·아래 바 색을 화면 바탕색에 맞춤 · 뒤로가기는 열린 창부터 닫기 ===== */
(function(){
  const C=window.Capacitor;
  if(!(C&&typeof C.isNativePlatform==='function'&&C.isNativePlatform()))return;
  /* --- 위·아래 바 색 --- */
  const cv=document.createElement('canvas');cv.width=cv.height=1;const cx=cv.getContext('2d',{willReadFrequently:true});
  function rgba(css){/* 어떤 CSS 색이든 rgba 숫자로 */
    if(!css||css==='transparent')return [0,0,0,0];
    try{cx.clearRect(0,0,1,1);cx.fillStyle='#000';cx.fillStyle=css;cx.fillRect(0,0,1,1);const d=cx.getImageData(0,0,1,1).data;return [d[0],d[1],d[2],d[3]/255];}catch(e){return [0,0,0,0];}
  }
  function bgAt(x,y){
    let el=document.elementFromPoint(x,y);const layers=[];
    while(el&&el.nodeType===1){const c=rgba(getComputedStyle(el).backgroundColor);if(c[3]>0){layers.push(c);if(c[3]>=.99)break;}el=el.parentElement;}
    let base=rgba(getComputedStyle(document.body).backgroundColor);if(base[3]<.99)base=rgba(getComputedStyle(document.documentElement).backgroundColor);if(base[3]<.99)base=[245,247,245,1];
    let r=base[0],g=base[1],b=base[2];
    for(let i=layers.length-1;i>=0;i--){const [lr,lg,lb,la]=layers[i];r=lr*la+r*(1-la);g=lg*la+g*(1-la);b=lb*la+b*(1-la);}
    return [Math.round(r),Math.round(g),Math.round(b)];
  }
  const hex=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');
  const dark=c=>(0.299*c[0]+0.587*c[1]+0.114*c[2])<140;
  let last='';
  function syncBars(){
    try{
      if(!window.LogonlyBars||!document.body)return;
      const w=innerWidth;const t=bgAt(w/2,1),b=bgAt(w/2,innerHeight-1);
      const k=hex(t)+hex(b);if(k===last)return;last=k;
      LogonlyBars.setBars(hex(t),hex(b),dark(t),dark(b));
    }catch(e){}
  }
  window.lgSyncBars=syncBars;
  setInterval(syncBars,600);
  ['load','resize','visibilitychange','click','transitionend'].forEach(ev=>window.addEventListener(ev,()=>setTimeout(syncBars,30),true));
  try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{last='';setTimeout(syncBars,60);});}catch(e){}
  setTimeout(syncBars,0);

  /* --- 뒤로가기: 알림창 → 열린 창(시트·팝업·새 창) → TODAY 탭 → 앱 내리기(끄지 않음, 타이머 유지) --- */
  const shown=el=>{if(!el||!el.isConnected)return false;const s=getComputedStyle(el);return s.display!=='none'&&s.visibility!=='hidden'&&el.getClientRects().length>0;};
  const OVERLAYS='#appDialog,.lifeModal,.routineActionOverlay,#historyPickerSheet,#iconPickerPopup,.photoViewer,.tdsScreen,#tplEdRoot,#cuRoot,#swRoot,.subSelShade';
  const CLOSERS='.appDialogCancel,.lifeClose,.tdsBack,[aria-label="닫기"],[aria-label="뒤로"],.subSelShade';
  function topOverlay(){
    let best=null,bz=-1;
    document.querySelectorAll(OVERLAYS).forEach(el=>{if(el.classList.contains('hide')||!shown(el))return;const z=parseInt(getComputedStyle(el).zIndex)||0;if(z>=bz){bz=z;best=el;}});
    return best;
  }
  function closeTop(){
    const o=topOverlay();if(!o)return false;
    if(o.classList.contains('subSelShade')){o.click();return true;}
    const btn=[...o.querySelectorAll(CLOSERS)].find(shown)||(o.id==='appDialog'?o.querySelector('.appDialogOk'):null);
    if(btn){btn.click();return true;}
    if(/^(cuRoot|swRoot|tplEdRoot)$/.test(o.id)){
      const t=[...o.querySelectorAll('button')].find(b=>shown(b)&&/^(취소|닫기|×|‹|건너뛰기)$/.test(b.textContent.trim()));
      if(t){t.click();return true;}
      return true; /* 닫을 버튼이 없는 전체 화면: 아무것도 하지 않음 */
    }
    o.dispatchEvent(new MouseEvent('click',{bubbles:true})); /* 바깥 눌러 닫기와 같음 */
    return true;
  }
  function onBack(){
    try{
      const stS=document.querySelector('.staticScreen:not(.hide)');
      if(stS&&shown(stS)){if(closeTop())return;try{closeStatic();}catch(e){}return;} /* 숨참기 화면: 위에 뜬 창부터 닫고, 그다음 화면 닫기 (훈련 중이면 물어봄) */
      if(document.getElementById('obRoot')&&shown(document.getElementById('obRoot'))){C.Plugins.App.minimizeApp();return;}
      if(closeTop())return;
      const today=document.getElementById('navToday');
      if(today&&!today.classList.contains('on')){today.click();return;}
      C.Plugins.App.minimizeApp();
    }catch(e){try{C.Plugins.App.minimizeApp();}catch(_){}}
  }
  try{C.Plugins.App.addListener('backButton',onBack);}catch(e){}
})();

/* ===== 안드로이드 앱 전용 (2026-11-17): 구글 계정(드라이브 앱 전용 숨김 폴더) 자동 백업 · 새 폰에서 불러오기 · 보관 위치 고르기 ===== */
(function(){
  const C=window.Capacitor;
  if(!(C&&typeof C.isNativePlatform==='function'&&C.isNativePlatform()))return;
  const KEY='cloudBackup_v1',API='https://www.googleapis.com/drive/v3',UP='https://www.googleapis.com/upload/drive/v3';
  const LATEST='logonly-latest.json',KEEP=7,AUTO_GAP=6*3600e3;
  try{BACKUP_EXCLUDED_KEYS.add(KEY);}catch(e){}
  const st=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){return {};}};
  const save=o=>{try{localStorage.setItem(KEY,JSON.stringify(Object.assign(st(),o)));}catch(e){}};
  const nonEmpty=v=>{try{const x=JSON.parse(localStorage.getItem(v)||'null');if(Array.isArray(x))return x.length>0;if(x&&typeof x==='object')return Object.values(x).some(d=>Array.isArray(d)?d.length>0:!!d);return false;}catch(e){return false;}};
  const hasData=()=>[LIFE_LOGS_KEY,BOOKS_KEY,SNACK_RECORDS_KEY,PROJECTS_KEY,'oneOffLogs_v1',READING_LOGS_KEY].some(nonEmpty);
  function hash(s){let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return s.length+':'+h;}
  const fmt=t=>{if(!t)return '';const d=new Date(t);return `${d.getMonth()+1}.${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;};

  /* --- 구글 권한 (네이티브) --- */
  let seq=0;const wait={};
  window.__lgAuthCb=(id,tok,err)=>{const w=wait[id];if(!w)return;delete wait[id];tok?w.ok(tok):w.no(new Error(err||'auth'));};
  function auth(interactive){
    return new Promise((ok,no)=>{
      if(!window.LogonlyAuth)return no(new Error('no_native'));
      const id='a'+(++seq);wait[id]={ok,no};
      setTimeout(()=>{if(wait[id]){delete wait[id];no(new Error('timeout'));}},interactive?180000:30000);
      LogonlyAuth.authorize(id,!!interactive);
    });
  }
  async function g(tok,url,opt){
    const r=await fetch(url,Object.assign({},opt||{},{headers:Object.assign({Authorization:'Bearer '+tok},(opt&&opt.headers)||{})}));
    if(!r.ok)throw new Error('drive '+r.status);
    return r;
  }
  async function list(tok){
    const q=new URLSearchParams({spaces:'appDataFolder',fields:'files(id,name,modifiedTime,size)',orderBy:'modifiedTime desc',pageSize:'100'});
    return ((await (await g(tok,`${API}/files?${q}`)).json()).files)||[];
  }
  async function put(tok,name,data,id){
    if(id){await g(tok,`${UP}/files/${id}?uploadType=media`,{method:'PATCH',headers:{'Content-Type':'application/json; charset=UTF-8'},body:data});return;}
    const b='lgb'+Date.now();
    const body=`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({name,parents:['appDataFolder']})}\r\n--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${data}\r\n--${b}--`;
    await g(tok,`${UP}/files?uploadType=multipart`,{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body});
  }
  const getFile=async(tok,id)=>JSON.parse(await (await g(tok,`${API}/files/${id}?alt=media`)).text());

  /* --- 백업 올리기 --- */
  let busy=false;
  async function backupNow(o){
    o=o||{};const s=st();
    if(busy)return 'busy';
    if(s.mode!=='drive'&&!o.force)return 'off';
    if(!hasData())return 'empty';             /* 빈 상태로 좋은 백업을 덮어쓰지 않음 */
    busy=true;
    try{
      const p=await buildFullBackupPayload();
      const sig=hash(JSON.stringify(p.localStorage)+'|'+Object.keys(p.bookCovers||{}).join(','));
      if(!o.manual&&sig===s.lastSig)return 'same';
      if(!o.manual&&s.lastAt&&Date.now()-s.lastAt<AUTO_GAP)return 'soon';
      let tok;
      try{tok=await auth(!!o.interactive);}catch(e){save({needReconnect:true});renderBox();return 'auth';}
      const data=JSON.stringify(p),files=await list(tok),day='logonly-'+getLocalDateKey(new Date())+'.json';
      await put(tok,LATEST,data,(files.find(f=>f.name===LATEST)||{}).id);
      await put(tok,day,data,(files.find(f=>f.name===day)||{}).id);
      const days=files.filter(f=>/^logonly-\d{4}-\d{2}-\d{2}\.json$/.test(f.name)&&f.name!==day).map(f=>f).sort((a,b)=>a.name<b.name?1:-1);
      for(const f of days.slice(KEEP-1)){try{await g(tok,`${API}/files/${f.id}`,{method:'DELETE'});}catch(e){}}
      save({mode:'drive',lastAt:Date.now(),lastSig:sig,needReconnect:false,lastErr:''});
      try{renderBackupNudge();}catch(e){}
      return 'ok';
    }catch(e){save({lastErr:String(e&&e.message||e)});return 'err';}
    finally{busy=false;renderBox();}
  }
  window.cbBackupNow=async function(){
    const r=await backupNow({manual:true,interactive:true});
    if(r==='ok')appToast('구글 계정에 백업했어요');
    else if(r==='empty')appToast('아직 백업할 기록이 없어요');
    else if(r==='auth')appAlert('구글 계정 연결이 안 됐어요. 다시 시도해 주세요.');
    else if(r==='err')appAlert('백업하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.');
  };
  window.cbTurnOn=async function(){
    let tok;
    try{tok=await auth(true);}catch(e){appAlert('구글 계정 연결을 마치지 못했어요. 다시 시도해 주세요.');return false;}
    save({mode:'drive',needReconnect:false,chosen:Date.now()});
    /* 이 계정에 예전 백업이 있고 지금 폰에 기록이 없으면 불러올지 먼저 물어봄 */
    if(!hasData()){try{const fs=await list(tok);if(fs.some(f=>/^logonly-/.test(f.name))){await restoreFlow(tok);return true;}}catch(e){}}
    const r=await backupNow({manual:true,interactive:false});
    appToast(r==='ok'?'자동 백업을 켰어요':'자동 백업을 켰어요. 기록이 생기면 백업해요');
    renderBox();try{renderBackupNudge();}catch(e){}
    return true;
  };
  window.cbTurnOff=async function(){
    if(!await appConfirm('자동 백업을 끌까요?\n앞으로는 기록이 이 폰에만 남아요. 폰을 잃어버리거나 앱을 지우면 되살리지 못할 수 있어요.',{ok:'끄기'}))return;
    save({mode:'local',needReconnect:false,localSince:Date.now()});renderBox();try{renderBackupNudge();}catch(e){}
  };

  /* --- 불러오기 --- */
  async function restoreFlow(tok){
    let files;
    try{files=(await list(tok)).filter(f=>/^logonly-/.test(f.name));}catch(e){appAlert('구글 드라이브에 연결하지 못했어요. 인터넷 연결을 확인해 주세요.');return;}
    if(!files.length){appAlert('이 구글 계정에는 로그온리 백업이 없어요.\n예전에 백업을 켰던 계정인지 확인해 주세요.');return;}
    const latest=files.find(f=>f.name===LATEST)||files[0];
    const days=files.filter(f=>f.name!==LATEST);
    const pick=await new Promise(res=>{
      const acts=[{label:`가장 최근 백업 · ${fmt(latest.modifiedTime)}`,kind:'primary',run:()=>res(latest)}];
      days.slice(0,KEEP).forEach(f=>acts.push({label:`${f.name.slice(8,18).replace(/-/g,'.')} 백업 · ${fmt(f.modifiedTime)}`,run:()=>res(f)}));
      /* 고르지 않고 닫으면 멈추지 않고 그냥 돌아가기 */
      let done=false;const fin=v=>{if(done)return;done=true;window.__cbPickCancel=null;res(v);};
      acts.forEach((a,i)=>{a.run=(f=>()=>fin(f))(i===0?latest:days[i-1]);});
      window.__cbPickCancel=()=>setTimeout(()=>fin(null),0);
      try{showRoutineActionSheet('어느 백업을 불러올까요?',acts);}catch(e){fin(latest);}
    });
    if(!pick)return;
    let p;
    try{p=await getFile(tok,pick.id);}catch(e){appAlert('백업을 내려받지 못했어요. 다시 시도해 주세요.');return;}
    if(validateBackupPayload(p)!=='v2'){appAlert('이 백업은 사용할 수 없어요.');return;}
    if(hasData()&&!await appConfirm('지금 이 폰의 기록이 고른 백업 내용으로 바뀌어요. 불러올까요?',{ok:'불러오기'}))return;
    try{applyLocalStorageSnapshot(p.localStorage);}catch(e){appAlert('불러오기에 실패했어요.');return;}
    try{await restoreBookCoverPayload(p.bookCovers||{});}catch(e){}
    save({mode:'drive',needReconnect:false,lastAt:Date.now(),lastSig:''});
    location.reload();
  }
  window.cbRestoreFromDrive=async function(){
    let tok;
    try{tok=await auth(true);}catch(e){appAlert('구글 계정 연결을 마치지 못했어요. 다시 시도해 주세요.');return;}
    await restoreFlow(tok);
  };

  /* --- 보관 위치 고르기 --- */
  window.cbAskWhere=function(){
    if(document.getElementById('cbWhere'))return;
    const o=document.createElement('div');o.id='cbWhere';
    o.innerHTML=`<div class="cbCard" role="dialog" aria-modal="true">
      <div class="cbT">기록을 어디에 보관할까요?</div>
      <button type="button" class="cbOpt rec" onclick="cbWherePick('drive')"><b>구글 계정에 자동 백업 <em>추천</em></b><span>폰을 잃어버리거나 바꿔도 같은 구글 계정으로 되살릴 수 있어요.<br>기록은 내 구글 드라이브의 숨은 전용 폴더에만 저장돼요.</span></button>
      <button type="button" class="cbOpt" onclick="cbWherePick('local')"><b>이 폰에만 보관</b><span class="warn">⚠ 폰을 잃어버리거나 앱을 지우면 기록을 되살리지 못할 수 있어요.</span></button>
      <div class="cbNote">설정 → 백업에서 언제든 바꿀 수 있어요.</div></div>`;
    document.body.appendChild(o);
  };
  window.cbWherePick=async function(m){
    const o=document.getElementById('cbWhere');
    if(m==='drive'){o&&o.classList.add('busy');const ok=await cbTurnOn();if(ok)o&&o.remove();else o&&o.classList.remove('busy');return;}
    save({mode:'local',localSince:Date.now(),chosen:Date.now()});o&&o.remove();renderBox();try{renderBackupNudge();}catch(e){}
    appToast('이 폰에만 보관해요. 가끔 백업 파일을 폰 밖에 저장해 주세요');
  };
  /* 아직 안 골랐으면: 시작 안내가 끝난 뒤 한 번 물어봄 */
  function maybeAsk(){
    if(st().mode)return;
    const busyEl=['obRoot','coachRoot','cuRoot','swRoot','tplEdRoot'].map(id=>document.getElementById(id)).find(el=>el&&getComputedStyle(el).display!=='none'&&el.getClientRects().length);
    if(busyEl||document.querySelector('.lifeModal:not(.hide),.routineActionOverlay:not(.hide)')){setTimeout(maybeAsk,1500);return;}
    if(document.getElementById('appDialog')&&!document.getElementById('appDialog').classList.contains('hide')){setTimeout(maybeAsk,1500);return;}
    cbAskWhere();
  }
  setTimeout(maybeAsk,2500);

  /* --- 설정 → 백업 화면 맨 위 상태 --- */
  function renderBox(){
    const sec=document.querySelector('#backupDataModal .setModalSec');if(!sec)return;
    let b=document.getElementById('cbBox');
    if(!b){b=document.createElement('div');b.id='cbBox';b.className='backupPart';sec.insertBefore(b,sec.firstChild);}
    const s=st();let h='<div class="backupSubTitle">구글 계정 자동 백업</div>';
    if(s.mode==='drive'&&s.needReconnect)h+=`<div class="cbStat warn">연결이 풀렸어요. 다시 연결해야 자동 백업이 이어져요.</div><button class="backupPrimary uiWideAction" onclick="cbTurnOn()">다시 연결하기</button>`;
    else if(s.mode==='drive')h+=`<div class="cbStat on">켜짐 · ${s.lastAt?'마지막 백업 '+fmt(s.lastAt):'기록이 생기면 백업해요'}</div><div class="cbBtns"><button class="backupSecondary" onclick="cbBackupNow()">지금 백업</button><button class="backupSecondary" onclick="cbRestoreFromDrive()">백업에서 불러오기</button></div><button class="backupDangerText" onclick="cbTurnOff()">자동 백업 끄기</button>`;
    else h+=`<div class="cbStat warn">⚠ 이 폰에만 보관 중이에요. 폰을 잃어버리거나 앱을 지우면 기록을 되살리지 못할 수 있어요.</div><button class="backupPrimary uiWideAction" onclick="cbTurnOn()">구글 계정 자동 백업 켜기</button><button class="backupSecondary" onclick="cbRestoreFromDrive()">구글 백업에서 불러오기</button>`;
    b.innerHTML=h;
  }
  window.cbRenderBox=renderBox;
  const ob=openBackupData;openBackupData=function(){const r=ob.apply(this,arguments);try{renderBox();}catch(e){}return r;};

  /* --- TODAY 백업 알림: 자동 백업이 잘 되고 있으면 숨김, 이 폰에만 보관이면 그 안내로 --- */
  const nd=backupNudgeDays;
  backupNudgeDays=function(){const s=st();if(s.mode==='drive'&&!s.needReconnect&&s.lastAt&&Date.now()-s.lastAt<4*86400e3)return -1;return nd.apply(this,arguments);};
  const rn=renderBackupNudge;
  renderBackupNudge=function(){
    const r=rn.apply(this,arguments);
    try{
      const el=document.getElementById('backupNudge');if(!el||el.classList.contains('hide'))return r;
      const s=st(),t=document.getElementById('backupNudgeText'),go=el.querySelector('.go');
      if(s.mode==='drive'&&s.needReconnect){t.textContent='구글 백업 연결이 풀렸어요';go.textContent='다시 연결';go.onclick=()=>cbTurnOn();}
      else if(s.mode!=='drive'){t.textContent='기록이 이 폰에만 있어요. 잃어버리면 되살릴 수 없어요';go.textContent='자동 백업 켜기';go.onclick=()=>cbTurnOn();}
    }catch(e){}
    return r;
  };
  try{renderBackupNudge();}catch(e){}

  /* --- 자동으로 올리기: 시작 후, 앱을 내릴 때, 30분마다 (바뀐 게 있고 6시간 지났을 때만) --- */
  const auto=()=>{if(/[?&]wq=/.test(location.search))return;/* 위젯 기록창에서는 백업 안 함 */if(st().mode==='drive')backupNow({interactive:false});};
  setTimeout(auto,8000);setInterval(auto,30*60e3);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')auto();});
})();

/* ===== 이전 기록 순서 통일 (2026-11-18): 어디서나 '자주 쓴 순, 같으면 최근에 쓴 순'
   - 칩·더 보기·검색·기록 틀 선택지 모두 같은 기준
   - 횟수는 실제로 기록한 횟수(같은 내용을 여러 번 쓰면 그만큼) ===== */
function rcFreqOrder(occ,keyOf){ /* occ: 최근 것부터 나열된 전체 기록(중복 포함) → 중복 없이 자주 순·최근 순 */
  const m=new Map();
  occ.forEach((x,i)=>{const k=keyOf(x);if(!k)return;const e=m.get(k);if(e)e.n++;else m.set(k,{x,n:1,i});});
  return [...m.values()].sort((a,b)=>b.n-a.n||a.i-b.i).map(e=>e.x);
}
function rcDaysDesc(obj){return Object.keys(obj||{}).sort().reverse();}
function rcFreeOcc(routineId){
  const all=loadLifeLogs(),occ=[];
  rcDaysDesc(all).forEach(k=>{(Array.isArray(all[k])?all[k]:[]).slice().reverse().forEach(log=>{
    if(!log||log.routineId!==routineId)return;
    [String(log.memo||'')].concat(Array.isArray(log.extra)?log.extra.map(x=>String(x||'')):[]).forEach(raw=>{const t=raw.trim();if(t)occ.push(t);});
  });});
  return occ;
}
/* 칩: 넘겨받은 목록을 자주 순·최근 순으로 제자리 정렬 (더 보기·고르기와 순서가 같아짐) */
rcRank=function(items,textOf,counts){
  const idx=items.map((x,i)=>i);
  const sorted=idx.slice().sort((a,b)=>(counts.get(textOf(items[b]))||0)-(counts.get(textOf(items[a]))||0)||a-b).map(i=>items[i]);
  items.splice(0,items.length,...sorted);
  return items.map((x,i)=>i);
};
(function(){
  const ra=rcAttach;
  rcAttach=function(o){
    try{ /* 식사·자유 메모 목록은 이미 자주 순·최근 순으로 정렬돼 있으니 그 순서 그대로 */
      if(o&&o.input&&o.input.id==='routineInputValue'&&typeof routineInputContext!=='undefined'&&routineInputContext&&routineInputContext.mode==='free')o.counts=null;
    }catch(e){}
    return ra.apply(this,arguments);
  };
})();
/* 기록 틀 선택지: 실제 기록 전체(중복 포함)로 횟수 세기 */
function tplHistTextsAll(rid){
  rid=String(rid);
  try{
    if(rid.startsWith('ol:')){
      const id=rid.slice(3),name=id==='snack'?'':tplItemName(rid),all=loadOneOffLogs(),sn=loadSnackRecords(),out=[];
      [...new Set(Object.keys(all).concat(Object.keys(sn)))].sort().reverse().forEach(k=>{
        (Array.isArray(sn[k])?sn[k]:[]).slice().reverse().forEach(x=>{if(!x||String(x.label||'')!==name)return;const t=String(x.text||'').trim();if(t)out.push(t);});
        (Array.isArray(all[k])?all[k]:[]).slice().reverse().forEach(x=>{if(!x||x.defId!==id)return;const t=String(x.memo||'').trim();if(t)out.push(t);});
      });
      return out;
    }
    const r=loadLifeRoutines().find(x=>x.id===rid);
    if(isMealFreeRoutine(r)){
      const ids=new Set(loadLifeRoutines().filter(x=>isMealFreeRoutine(x)).map(x=>x.id)),all=loadLifeLogs(),out=[];
      rcDaysDesc(all).forEach(k=>{(Array.isArray(all[k])?all[k]:[]).slice().reverse().forEach(l=>{if(l&&ids.has(l.routineId)){const t=String(l.memo||'').trim();if(t)out.push(t);}});});
      return out;
    }
    return rcFreeOcc(rid);
  }catch(e){return tplHistTexts(rid);}
}

/* ===== 새 창(일상 루틴·FREE TIME·QUICK LOG) 제목 옆 날짜 칩: ‹ 11.17 TUE › 눌러서 다른 날 기록 (2026-11-18) ===== */
function tdsDateHas(id){return id==='routine'||id==='freetime'||id==='quicklog';}
function tdsDateLabel(k){try{const d=new Date(k+'T12:00');return `${d.getMonth()+1}.${String(d.getDate()).padStart(2,'0')} ${['SUN','MON','TUE','WED','THU','FRI','SAT'][d.getDay()]}`;}catch(e){return k;}}
function tdsDatePick(k){
  const today=getLocalDateKey(new Date());
  if(!k)return;if(k>today)k=today;
  if(k===lifeLogKey())return;
  tdsGoDate(k);
  setTimeout(()=>{try{tdsExtra(tdsOpenId);}catch(e){}try{tdsDateRender();}catch(e){}},60);
}
function tdsDateStep(n){tdsDatePick(periodAddDays(lifeLogKey(),n));}
function tdsDateRender(){
  const t=document.getElementById('tdsTitle');if(!t)return;
  let row=t.parentElement;
  if(!row.classList.contains('tdsTRow')){const r=document.createElement('div');r.className='tdsTRow';t.before(r);r.appendChild(t);row=r;}
  let c=document.getElementById('tdsDate');
  if(!tdsOpenId||!tdsDateHas(tdsOpenId)){if(c)c.remove();return;}
  if(!c){c=document.createElement('span');c.id='tdsDate';c.className='tdsDate';row.appendChild(c);}
  const k=lifeLogKey(),today=getLocalDateKey(new Date());
  c.classList.toggle('off',k!==today);
  c.innerHTML=`<button type="button" class="tdsDArr" aria-label="전날" onclick="tdsDateStep(-1)">‹</button><label class="tdsDLab">${tdsDateLabel(k)}<input type="date" class="tdsDIn" value="${k}" max="${today}" onchange="tdsDatePick(this.value)" aria-label="날짜 고르기"></label><button type="button" class="tdsDArr" aria-label="다음 날" onclick="tdsDateStep(1)"${k>=today?' disabled':''}>›</button>`;
}
(function(){
  const ss=tdsSubSync;
  tdsSubSync=function(){
    const r=ss.apply(this,arguments);
    try{tdsDateRender();
      const sub=document.getElementById('tdsSub'),k=lifeLogKey(),today=getLocalDateKey(new Date());
      if(sub&&tdsOpenId&&tdsDateHas(tdsOpenId)&&k!==today&&(!tdsBase||tdsBase===today||k===tdsBase))sub.innerHTML=`<span class="tdsPast">지난 날 기록을 고치는 중</span> · <button type="button" class="tdsLink" onclick="tdsDatePick(getLocalDateKey(new Date()))">오늘로</button>`;
    }catch(e){}
    return r;
  };
  const op=tdsOpen;
  tdsOpen=function(){const r=op.apply(this,arguments);try{tdsDateRender();}catch(e){}return r;};
})();

/* QUICK LOG 떠 있는 + 버튼 없앰 (위쪽 QUICK LOG 버튼과 겹침) (2026-11-18) */
qlFabSync=function(){const f=document.getElementById('qlFab');if(f)f.remove();document.body.classList.remove('qlFabOn');};
try{qlFabSync();}catch(e){}

/* ===== 안드로이드 앱 전용 (2026-11-18): 타이머가 돌아가는 동안 알림바에 흐르는 시간 표시 ===== */
(function(){
  const C=window.Capacitor;
  if(!(C&&typeof C.isNativePlatform==='function'&&C.isNativePlatform()))return;
  const N=()=>window.LogonlyNotify;
  const ASKED='timerNotiAsked_v1';
  let last='';
  function sync(){
    try{
      const n=N();if(!n)return;
      const t=loadActivityTimer();
      const off=!(window.notiTimerBarOn&&window.notiTimerBarOn());
      if(!t||!t.startedAt||off){if(last!=='off'){n.clearTimer();last='off';}return;}
      const r=loadLifeRoutines().find(x=>x.id===t.routineId);
      const name=(r&&r.name)||'활동';const start=Date.parse(t.startedAt)||Date.now();
      const key=name+'|'+start;if(key===last)return;
      if(n.showTimerEx)n.showTimerEx('routine',name,start,'종료하고 기록','취소');else n.showTimer(`${name} 타이머`,'진행 중이에요 · 눌러서 로그온리 열기',start);last=key;
    }catch(e){}
  }
  
  async function askOnce(){
    try{
      const n=N();if(!n||localStorage.getItem(ASKED))return;
      if(n.canNotify()){localStorage.setItem(ASKED,'1');return;}
      localStorage.setItem(ASKED,'1');
      if(await appConfirm('타이머가 돌아가는 동안 폰 알림바에 시간을 보여드릴까요?\n다른 앱을 쓰다가도 바로 확인할 수 있어요.\n설정 → 알림에서 언제든 끌 수 있어요.',{ok:'보여주기',cancel:'괜찮아요'})){
        try{const q=JSON.parse(localStorage.getItem('notiPrefs_v1')||'{}')||{};q.timerBar=true;if(q.grp)q.grp.bar=true;localStorage.setItem('notiPrefs_v1',JSON.stringify(q));window.notiRender&&window.notiRender();}catch(e){}
        n.askPermission();let k=0;const iv=setInterval(()=>{last='';sync();if(++k>15||n.canNotify())clearInterval(iv);},1000);
      }
    }catch(e){}
  }
  const rb=renderActivityTimerBanner;
  renderActivityTimerBanner=function(){const r=rb.apply(this,arguments);try{sync();const t=loadActivityTimer();if(t&&t.startedAt)askOnce();}catch(e){}return r;};
  setTimeout(sync,800);
  document.addEventListener('visibilitychange',()=>{last='';sync();});
})();

/* ===== 안드로이드 앱 전용 (2026-11-18): 알림 설정 — 모두 기본 꺼짐
   타이머 알림바 · 안부 인사(기록하라는 말 없이) · 시간대 시작 · 진행 중인 프로젝트 · 데일리케어(항목별) · 생리 예정 3일 전
   알림 내용은 앱을 열거나 내릴 때마다 새로 계산해서 앞으로 며칠치를 다시 예약 ===== */
(function(){
  const C=window.Capacitor;
  const native=!!(C&&typeof C.isNativePlatform==='function'&&C.isNativePlatform());
  const KEY='notiPrefs_v1';
  const LN=()=>C&&C.Plugins&&C.Plugins.LocalNotifications;
  const P=()=>{let p={};try{p=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){}
    p.hello=Object.assign({on:false,time:'21:00'},p.hello);p.block=Object.assign({on:false},p.block);
    p.project=Object.assign({on:false,time:'09:00',freq:'mon'},p.project);p.period=Object.assign({on:false,time:'09:00'},p.period);
    p.care=p.care||{};p.timerBar=!!p.timerBar;p.careBar=!!p.careBar;p.bed=Object.assign({on:false,time:''},p.bed);
    if(!p.grp||typeof p.grp!=='object'){const anyCare=Object.values(p.care).some(c=>c&&c.on);p.grp={bar:p.timerBar||p.careBar,day:p.hello.on||p.block.on||p.project.on,sleep:p.bed.on,care:anyCare,period:p.period.on};}
    return p;};
  /* 실제로 쓰는 값: 묶음(카테고리)이 꺼져 있으면 그 안의 알림도 꺼진 것으로 */
  const E=()=>{const p=P(),g=p.grp;
    if(!g.bar){p.timerBar=false;p.careBar=false;}
    if(!g.day){p.hello.on=false;p.block.on=false;p.project.on=false;}
    if(!g.sleep)p.bed.on=false;
    if(!g.care)Object.keys(p.care).forEach(k=>{p.care[k]=Object.assign({},p.care[k],{on:false});});
    if(!g.period)p.period.on=false;
    return p;};
  const save=p=>{try{localStorage.setItem(KEY,JSON.stringify(p));}catch(e){}};
  window.notiPrefs=E;
  const HELLO=[
    /* 다정한 안부 인사 */'오늘은 어떤 하루를 보내고 있나요? 🌿','오늘 하루도 평온하게 흘러가길 바라요 🕊️','오늘은 마음이 조금 가벼웠으면 좋겠어요 🪶','소소한 즐거움이 하나쯤 있었나요? 🌸',
    /* 따뜻한 위로 */'토닥토닥 🌙','아무것도 하지 않는 시간도 소중해요 🦥','특별하지 않아도 충분히 소중한 하루예요 🎈',
    /* 소소한 쉼과 여유 */'어깨에 힘을 살짝 풀어볼까요? 🐥','잠깐 하늘을 바라보는 것도 좋겠어요 🩵','깊게 숨 한 번, 마음에도 여유 한 스푼 🥄',
    /* 기분 좋아지는 귀여운 인사 */'똑똑! 오늘의 안부를 물으러 왔어요 🌷','반짝이는 순간 하나쯤 만나길 바라요 ✨','마음에 작은 햇살 하나 놓고 갈게요 ☀️','어쩐지 좋은 일이 생길 것 같은 날이에요 🧸','살랑살랑, 마음에도 바람이 불었으면 🍃'];
  const hm=t=>{const m=String(t||'').match(/^(\d{1,2}):(\d{2})$/);return m?[+m[1],+m[2]]:[9,0];};
  const at=(k,t)=>{const [h,m]=hm(t);const d=new Date(k+'T00:00:00');d.setHours(h,m,0,0);return d;};
  const nf=n=>{try{return formatDailyCareNumber(n);}catch(e){return String(n);}};

  /* --- 타이머 알림바 켜기/끄기 --- */
  window.notiTimerBarOn=()=>E().timerBar;

  /* --- 예약할 알림 만들기 --- */
  function build(){
    const p=E(),out=[],now=Date.now()+5e3,today=getLocalDateKey(new Date());
    const add=(id,title,body,when)=>{if(when.getTime()>now)out.push({id,title,body,schedule:{at:when,allowWhileIdle:true},isExactNotification:true,channelId:'reminder',smallIcon:'ic_stat_logonly',iconColor:'#3F9C7C'});};
    if(p.hello.on)for(let i=0;i<21;i++){const k=periodAddDays(today,i);add(1000+i,'로그온리',HELLO[(Math.floor(new Date(k+'T12:00').getTime()/864e5)*7)%HELLO.length],at(k,p.hello.time));}
    if(p.block.on){try{
      const defs=lifeBlockDefs(),hs=lbHours(),rs=loadLifeRoutines().filter(r=>r.enabled!==false);
      for(let i=0;i<7;i++){const k=periodAddDays(today,i);if(window.restOn&&restOn(k))continue;
        defs.forEach((b,j)=>{const h=hs[b.id];if(!h)return;
          const names=rs.filter(r=>r.block===b.id&&(()=>{try{return scheduleApplies(r,k,{allowFree:false});}catch(e){return true;}})()).sort((a,c)=>(a.order||0)-(c.order||0)).map(r=>r.name);
          if(!names.length)return;
          const d=new Date(k+'T00:00:00');d.setHours(h[0],0,0,0);
          add(2000+i*20+j,`${b.name} 시간이에요`,names.slice(0,4).join(' · ')+(names.length>4?` 외 ${names.length-4}개`:''),d);});}
    }catch(e){}}
    if(p.project.on){try{
      const n=pjLoad().filter(x=>x&&x.status!=='done'&&x.status!=='archived').length;
      if(n)for(let i=0;i<21;i++){const k=periodAddDays(today,i);if(window.restOn&&restOn(k))continue;if(p.project.freq==='mon'&&new Date(k+'T12:00').getDay()!==1)continue;add(3000+i,'로그온리',n>1?`진행 중인 프로젝트 ${n}개가 있어요`:'진행 중인 프로젝트가 있어요',at(k,p.project.time));}
    }catch(e){}}
    try{
      const defs=loadDailyCareDefinitions();
      defs.forEach((d0,j)=>{const c=p.care[d0.id];if(!c||!c.on||d0.oneOff||d0.enabled===false)return;const d=normalizeDailyCareDefinition(d0);
        for(let i=0;i<7;i++){const k=periodAddDays(today,i);if(window.restOn&&restOn(k))continue;let body='';
          const pt=i===0?dailyCareStoredPoint(d,k):{recorded:false,value:null};
          const unit=d.unit||'',tg=Number(d.target)||0;
          if(d.type==='duration')body=pt.recorded&&pt.value!=null?`오늘 ${Math.floor(pt.value/60)}시간 ${pt.value%60?pt.value%60+'분':''} 기록했어요`.trim():'아직 기록 전이에요';
          else{const v=pt.recorded&&pt.value!=null?pt.value:0;body=tg?`오늘 ${nf(v)} / ${nf(tg)}${unit}`:(pt.recorded?`오늘 ${nf(v)}${unit}`:'아직 기록 전이에요');}
          add(4000+j*10+i,d.name||'DAILY CARE',body,at(k,c.time||'15:00'));}
      });
    }catch(e){}
    if(p.period.on){try{if(periodEnabled()){const pr=periodPrediction();if(pr&&pr.ready){const k=periodAddDays(pr.next,-3);const dd=new Date(pr.next+'T12:00');add(5000,'로그온리',`생리 예정일이 3일 남았어요 (${dd.getMonth()+1}.${dd.getDate()}쯤)`,at(k,p.period.time));}}}catch(e){}}
    if(p.bed.on){try{const bt=window.lgBedTime?lgBedTime():'23:00';const body=window.lgBedBody?lgBedBody():'잘 준비할 시간이에요 🌙';
      for(let i=0;i<14;i++){const k=periodAddDays(today,i),when=at(k,bt);if(when.getTime()>now)out.push({id:6000+i,title:'로그온리',body,schedule:{at:when,allowWhileIdle:true},isExactNotification:true,channelId:'reminder',smallIcon:'ic_stat_logonly',iconColor:'#3F9C7C',actionTypeId:'BEDTIME'});}}catch(e){}}
    return out;
  }
  /* 안 쓰는 기능의 알림은 자동으로 끔: 생리주기 끔 · 수면 항목 없음 · 프로젝트 숨김 · 꺼지거나 지운 데일리케어 항목 */
  try{if(typeof cuToggleFeat==='function'){const ct=cuToggleFeat;cuToggleFeat=function(){const r=ct.apply(this,arguments);setTimeout(()=>{try{resched();}catch(e){}},50);return r;};}}catch(e){}
  function prune(){
    try{
      const p=P();let ch=false;
      let per=false;try{per=periodEnabled();}catch(e){}
      if(!per&&(p.period.on||p.grp.period)){p.period.on=false;p.grp.period=false;ch=true;}
      let sl=false;try{const sd=dailyCareDef('sleep');sl=!!sd&&sd.enabled!==false;}catch(e){}
      if(!sl&&(p.bed.on||p.grp.sleep)){p.bed.on=false;p.grp.sleep=false;ch=true;}
      let pj=true;try{pj=secVisOn('project');}catch(e){}
      if(!pj&&p.project.on){p.project.on=false;ch=true;}
      let ids=null;try{ids=new Set(loadDailyCareDefinitions().filter(d=>d&&d.enabled!==false&&!d.oneOff).map(d=>d.id));}catch(e){}
      if(ids)Object.keys(p.care).forEach(k=>{if(!ids.has(k)&&p.care[k]&&p.care[k].on){p.care[k].on=false;ch=true;}});
      if(ch){save(p);try{render();}catch(e){}}
    }catch(e){}
  }
  let busy=false,again=false;
  async function resched(){
    if(!native||!LN())return;
    prune();
    if(busy){again=true;return;}busy=true;
    try{
      const ln=LN();
      try{const pend=await ln.getPending();const ids=(pend.notifications||[]).map(n=>({id:n.id}));if(ids.length)await ln.cancel({notifications:ids});}catch(e){}
      const list=build();
      if(list.length){
        try{const perm=await ln.checkPermissions();if(perm.display!=='granted')return;}catch(e){}
        await ln.schedule({notifications:list});
      }
    }catch(e){}finally{busy=false;if(again){again=false;setTimeout(resched,300);}}
  }
  window.notiResched=resched;
  async function ensurePerm(){
    try{const ln=LN();let p=await ln.checkPermissions();if(p.display==='granted')return true;p=await ln.requestPermissions();return p.display==='granted';}catch(e){return false;}
  }
  if(native){
    setTimeout(async()=>{try{await LN().createChannel({id:'reminder',name:'알림',description:'설정에서 켠 알림',importance:3,visibility:1});}catch(e){}resched();},2000);
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')resched();});
  }

  /* --- 설정 화면 (2026-11-21): 묶음마다 카드 하나 + 전체 켜기/끄기 스위치, 켜면 안의 항목이 펼쳐짐 --- */
  const N=()=>window.LogonlyNotify;
  const canExact=()=>{try{const n=N();return !n||!n.canExact||n.canExact();}catch(e){return true;}};
  function groups(){
    const p=P(),G=[];
    G.push({id:'bar',name:'알림바 타이머',desc:'타이머가 도는 동안 알림바에 보여요',items:[{k:'timerBar',name:'루틴 타이머'},{k:'careBar',name:'데일리케어 타이머'}]});
    const day=[{k:'hello',name:'안부 인사',time:'hello.time'},{k:'block',name:'시간대 시작',sub:'그 시간대 루틴 이름'}];
    let hasPj=true;try{hasPj=secVisOn('project');}catch(e){}
    if(hasPj)day.push({k:'project',name:'진행 중인 프로젝트',time:'project.time',freq:true});
    G.push({id:'day',name:'하루',desc:'인사 · 시간대 · 프로젝트',items:day});
    let hasSleep=false;try{const sd=dailyCareDef('sleep');hasSleep=!!sd&&sd.enabled!==false;}catch(e){}
    if(hasSleep)G.push({id:'sleep',name:'취침 알림',desc:window.lgBedHint?lgBedHint():'',single:{k:'bed',time:'bed.time',val:window.lgBedTime?lgBedTime():'23:00'}});
    let defs=[];try{defs=loadDailyCareDefinitions().filter(d=>d&&d.enabled!==false&&!d.oneOff);}catch(e){} /* QUICK LOG 수치 항목은 빼고, 지금 쓰는 DAILY CARE만 */
    if(defs.length)G.push({id:'care',name:'DAILY CARE',desc:'오늘 얼마나 했는지 알려 줘요',items:defs.map(d=>({k:'care.'+d.id,name:escapeLife(d.name||''),time:'care.'+d.id+'.time'}))});
    let per=false;try{per=periodEnabled();}catch(e){}
    if(per)G.push({id:'period',name:'생리 예정 3일 전',desc:'',single:{k:'period',time:'period.time',val:p.period.time}});
    return G;
  }
  const getOn=(p,k)=>k==='timerBar'||k==='careBar'?!!p[k]:k.startsWith('care.')?!!(p.care[k.slice(5)]||{}).on:!!(p[k]||{}).on;
  const setOn=(p,k,v)=>{if(k==='timerBar'||k==='careBar')p[k]=v;else if(k.startsWith('care.')){const id=k.slice(5);p.care[id]=Object.assign({time:'15:00'},p.care[id],{on:v});}else p[k].on=v;};
  const getVal=(p,path)=>{const a=path.split('.');let o=p;for(const x of a){o=o?o[x]:undefined;}return o;};
  const tIn=(path,v)=>`<input class="ntTime" type="time" value="${v||''}" onclick="event.stopPropagation()" onchange="notiSet('${path}',this.value)">`;
  const CHK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12.5l4 4 8-9"/></svg>';
  function render(){
    const el=document.getElementById('notiList');if(!el)return;const p=P(),e=E();let h='';
    const needTime=e.hello.on||e.block.on||e.project.on||e.bed.on||e.period.on||Object.values(e.care).some(c=>c&&c.on);
    if(needTime&&!canExact())h+=`<div class="ntWarn"><div><b>제시간에 울리게 하려면</b><span>폰 설정에서 '알람 및 리마인더'를 허용해 주세요. 허용하지 않으면 알림이 늦게 올 수 있어요.</span></div><button type="button" onclick="notiExact()">허용하기</button></div>`;
    groups().forEach(g=>{
      const gon=!!p.grp[g.id];
      let sum='';
      if(g.items){const n=g.items.filter(it=>getOn(p,it.k)).length;sum=gon?`${g.items.length}개 중 ${n}개`:g.desc;}
      else sum=g.desc;
      h+=`<div class="ntCard${gon?' on':''}"><div class="ntHead" role="switch" aria-checked="${gon}" tabindex="0" onclick="notiGroup('${g.id}')"><div class="ntHT"><b>${g.name}</b>${sum?`<small>${sum}</small>`:''}</div><span class="svSw" aria-hidden="true"></span></div>`;
      if(gon){
        h+=`<div class="ntItems">`;
        if(g.single){h+=`<div class="ntItem on ntOnly"><span class="ntName">알림 시간</span>${tIn(g.single.time,g.single.val)}</div>`;}
        else g.items.forEach(it=>{const on=getOn(p,it.k);
          let right='';
          if(on&&it.freq)right=`<select class="ntTime" onclick="event.stopPropagation()" onchange="notiSet('project.freq',this.value)"><option value="mon"${p.project.freq==='mon'?' selected':''}>매주 월</option><option value="daily"${p.project.freq==='daily'?' selected':''}>매일</option></select>`;
          if(on&&it.time)right+=tIn(it.time,getVal(p,it.time)||'15:00');
          h+=`<div class="ntItem${on?' on':''}" role="checkbox" aria-checked="${on}" tabindex="0" onclick="notiToggle('${it.k}')"><span class="ntChk" aria-hidden="true">${CHK}</span><span class="ntName">${it.name}${it.sub&&on?`<small>${it.sub}</small>`:''}</span>${right}</div>`;});
        h+=`</div>`;
      }
      h+=`</div>`;
    });
    h+=`<div class="ntFoot"><button type="button" onclick="notiAll(true)">모두 켜기</button><i></i><button type="button" onclick="notiAll(false)">모두 끄기</button><i></i><label>시간 한 번에 바꾸기<input type="time" value="" onchange="notiAllTime(this.value)"></label></div>`;
    el.innerHTML=h;
    const sumEl=document.getElementById('notiSummary');
    if(sumEl){const n=[e.timerBar,e.careBar,e.bed.on,e.hello.on,e.block.on,e.project.on,e.period.on].filter(Boolean).length+Object.values(e.care).filter(c=>c&&c.on).length;sumEl.textContent=n?`${n}개 켜짐`:'모두 꺼짐';}
  }
  window.notiRender=render;
  async function permFor(keys){
    if(keys.some(k=>k==='timerBar'||k==='careBar')){const n=N();if(n&&!n.canNotify()){n.askPermission();const ok=await new Promise(r=>{let k=0;const iv=setInterval(()=>{if(n.canNotify()){clearInterval(iv);r(true);}else if(++k>40){clearInterval(iv);r(false);}},500);});if(!ok)return false;}}
    if(keys.some(k=>k!=='timerBar'&&k!=='careBar')){if(!await ensurePerm())return false;await askExactOnce();}
    return true;
  }
  const denied=()=>appAlert('폰에서 로그온리 알림이 꺼져 있어요.\n폰 설정 → 애플리케이션 → 로그온리 → 알림에서 켜 주세요.');
  async function askExactOnce(){
    try{if(canExact()||localStorage.getItem('exactAsked_v1'))return;localStorage.setItem('exactAsked_v1','1');
      if(await appConfirm("알림이 정해진 시간에 울리려면\n폰 설정에서 '알람 및 리마인더'를 허용해 주세요.\n허용하지 않으면 알림이 늦게 올 수 있어요.",{ok:'허용하러 가기',cancel:'나중에'}))window.notiExact();}catch(e){}
  }
  window.notiExact=function(){try{const n=N();if(n&&n.openExactSettings)n.openExactSettings();}catch(e){}};
  const after=()=>{render();resched();try{window.lgTimerNotiSync&&window.lgTimerNotiSync(true);}catch(e){}};
  window.notiGroup=async function(id){
    const p=P(),g=groups().find(x=>x.id===id);if(!g)return;
    const turnOn=!p.grp[id];
    const keys=g.single?[g.single.k]:g.items.map(it=>it.k);
    if(turnOn){
      if(!await permFor(keys)){denied();return;}
      if(g.single)setOn(p,g.single.k,true);
      else if(!keys.some(k=>getOn(p,k)))keys.forEach(k=>setOn(p,k,true)); /* 처음 켜면 안의 항목도 모두 켬 */
    }else if(g.single)setOn(p,g.single.k,false);
    p.grp[id]=turnOn;save(p);after();
  };
  window.notiToggle=async function(k){
    const p=P(),turnOn=!getOn(p,k);
    if(turnOn&&!await permFor([k])){denied();return;}
    setOn(p,k,turnOn);
    const g=groups().find(x=>(x.items||[]).some(it=>it.k===k)||(x.single&&x.single.k===k));
    if(g&&turnOn)p.grp[g.id]=true;
    save(p);after();
  };
  window.notiAll=async function(on){
    const p=P(),G=groups();
    if(on){const keys=[];G.forEach(g=>{if(g.single)keys.push(g.single.k);else g.items.forEach(it=>keys.push(it.k));});if(!await permFor(keys)){denied();return;}}
    G.forEach(g=>{p.grp[g.id]=on;if(g.single)setOn(p,g.single.k,on);else g.items.forEach(it=>setOn(p,it.k,on));});
    save(p);after();appToast(on?'알림을 모두 켰어요':'알림을 모두 껐어요');
  };
  window.notiAllTime=function(v){
    if(!/^\d{1,2}:\d{2}$/.test(v||''))return;const p=P();
    p.hello.time=v;p.project.time=v;p.period.time=v;
    try{loadDailyCareDefinitions().filter(d=>d&&!d.oneOff).forEach(d=>{p.care[d.id]=Object.assign({on:false},p.care[d.id],{time:v});});}catch(e){}
    save(p);render();resched();appToast(`취침 말고 알림 시간을 모두 ${v}로 바꿨어요`);
  };
  window.notiSet=function(path,v){const p=P();const a=path.split('.');let o=p;for(let i=0;i<a.length-1;i++){o[a[i]]=o[a[i]]||{};o=o[a[i]];}o[a[a.length-1]]=v;save(p);render();resched();appToast(`${v}에 알려 드릴게요`);};
  if(native)document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')return;resched();if(!document.getElementById('notiModal')?.classList.contains('hide'))render();});
  window.openNoti=function(){render();document.getElementById('notiModal').classList.remove('hide');};
  window.closeNoti=function(){document.getElementById('notiModal').classList.add('hide');};
  if(native){
    try{
      const m=document.createElement('div');m.id='notiModal';m.className='lifeModal hide';m.setAttribute('onclick','if(event.target===this)closeNoti()');
      m.innerHTML=`<div class="lifeSheet"><div class="lifeSheetHead"><b>알림</b><button class="lifeClose" type="button" onclick="closeNoti()">×</button></div><div class="calendarChipSelectHint">필요한 알림만 켜 주세요.</div><div id="notiList" class="pjManageList"></div></div>`;
      document.body.appendChild(m);
      const sec=[...document.querySelectorAll('.backupCardTitle')].find(t=>t.textContent.trim()==='FEATURES');
      if(sec&&!document.getElementById('notiRow')){
        const r=document.createElement('div');r.id='notiRow';r.className='backupPart settingLinkRow tapRow';r.setAttribute('role','button');r.tabIndex=0;r.setAttribute('onclick','openNoti()');
        r.innerHTML=`<div><div class="backupSubTitle">알림</div><div class="backupHint" id="notiSummary">모두 꺼짐</div></div><span class="manageChev" aria-hidden="true">›</span>`;
        sec.parentElement.appendChild(r);
      }
      render();
    }catch(e){}
  }
})();

/* ===== 안드로이드 앱 전용 (2026-11-18): 알림바 타이머의 '종료하고 기록'·'취소' 받기 ===== */
(function(){
  const C=window.Capacitor;
  if(!(C&&typeof C.isNativePlatform==='function'&&C.isNativePlatform()))return;
  window.lgTimerAction=function(){
    try{
      const n=window.LogonlyNotify;if(!n)return;
      const raw=n.takeAction();if(!raw)return;const [a,slot]=String(raw).split('|');
      if(slot&&slot.startsWith('care:')){try{window.lgCareAction&&lgCareAction(a,slot.slice(5));}catch(e){}return;}
      const t=loadActivityTimer();
      if(!t||!t.startedAt){if(a!=='open')appToast('진행 중인 타이머가 없어요');return;}
      const r=loadLifeRoutines().find(x=>x.id===t.routineId);const name=(r&&r.name)||'타이머';
      if(a==='open'){ /* 알림을 누르면: 타이머가 돌고 있는 항목이 보이는 창으로 */
        try{if(typeof closeAllLifeModals==='function')closeAllLifeModals();}catch(e){}
        try{lifeNavigate('today');}catch(e){}
        const id=(r&&r.block==='free')?'freetime':'routine';
        setTimeout(()=>{
          try{if(tdsOpenId&&tdsOpenId!==id)tdsClose();}catch(e){}
          setTimeout(()=>{
            try{if(tdsOpenId!==id)tdsOpen(id);}catch(e){}
            setTimeout(()=>{const el=document.querySelector(`#tdsMain [data-routine-id="${CSS.escape(t.routineId)}"]`);if(el){el.scrollIntoView({block:'center',behavior:'smooth'});el.classList.add('lgFlash');setTimeout(()=>el.classList.remove('lgFlash'),1600);}},350);
          },tdsOpenId&&tdsOpenId!==id?300:0);
        },120);
        return;
      }
      if(a==='stop'){const min=Math.max(0,Math.round((Date.now()-Date.parse(t.startedAt))/60000));stopActivityTimer();appToast(`${name} ${min}분 기록했어요`);}
      else if(a==='cancel')cancelActivityTimer();
    }catch(e){}
  };
  setTimeout(()=>window.lgTimerAction(),900);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(()=>window.lgTimerAction(),200);});
})();

/* 11/19: 책 '읽은 곳' 선택지에 예전 기록의 '기타'는 띄우지 않음 (그 책을 열 때만 보임) */
(function(){
  const en=ensureBookSelectOptions;
  ensureBookSelectOptions=function(){const r=en.apply(this,arguments);try{const sel=document.getElementById('bookSource');[...(sel?sel.options:[])].forEach(o=>{if((o.value||o.text)==='기타'&&sel.value!=='기타')o.remove();});}catch(e){}return r;};
  const ob=openBookModal;
  openBookModal=async function(id){const r=await ob.apply(this,arguments);try{const sel=document.getElementById('bookSource');const b=id&&loadBooks().find(x=>x.id===id);[...sel.options].forEach(o=>{if((o.value||o.text)==='기타'&&!(b&&b.source==='기타'))o.remove();});if(b&&b.source==='기타'&&sel.value!=='기타'){const o=document.createElement('option');o.textContent='기타';sel.insertBefore(o,sel.querySelector('option[value="__custom__"]'));sel.value='기타';}}catch(e){}return r;};
})();
/* 11/19: 백업을 불러오면(파일·구글·기기 사본 모두) 시작 안내와 메뉴별 설명은 다시 띄우지 않음 */
(function(){
  const ap=applyLocalStorageSnapshot;
  applyLocalStorageSnapshot=function(){const r=ap.apply(this,arguments);try{['onboardingDone_v1','logonly_coach_v1','logonly_coach_calendar','logonly_coach_books','logonly_coach_record','logonly_coach_backup'].forEach(k=>localStorage.setItem(k,'done'));}catch(e){}return r;};
})();

/* 책 별점: 비어 있을 때 빈 상자 대신 안내 */
try{const o=document.querySelector('#bookRating option[value=""]');if(o&&!o.textContent)o.textContent='선택 안 함';}catch(e){}

/* ===== 맨 위 인사 (2026-11-20): 정한 시간대 안에서만 시간대 인사, 그 밖(시간대 사이·마지막 시간대 뒤)에는 안부 인사가 돌아가며 나옴 ===== */
const LG_HELLO=[
  ['leaf','오늘은 어떤 하루를 보내고 있나요?'],['cloud','오늘 하루도 평온하게 흘러가길 바라요'],['sparkle','오늘은 마음이 조금 가벼웠으면 좋겠어요'],['rose','소소한 즐거움이 하나쯤 있었나요?'],
  ['moon','토닥토닥'],['bed','아무것도 하지 않는 시간도 소중해요'],['sparkle','특별하지 않아도 충분히 소중한 하루예요'],
  ['leaf','어깨에 힘을 살짝 풀어볼까요?'],['cloud','잠깐 하늘을 바라보는 것도 좋겠어요'],['drop','깊게 숨 한 번, 마음에도 여유 한 스푼'],
  ['rose','똑똑! 오늘의 안부를 물으러 왔어요'],['sparkle','반짝이는 순간 하나쯤 만나길 바라요'],['sun','마음에 작은 햇살 하나 놓고 갈게요'],['star','어쩐지 좋은 일이 생길 것 같은 날이에요'],['leaf','살랑살랑, 마음에도 바람이 불었으면']];
function thHelloNow(){
  try{
    const st=lbNowState();if(st&&st.mode==='now')return null; /* 정한 시간대 안 → 시간대 인사 */
    const now=new Date(),slot=Math.floor(now.getTime()/36e5); /* 한 시간마다 바뀜 */
    const x=LG_HELLO[(slot*7)%LG_HELLO.length];
    return [appIconSvg(x[0])?x[0]:'leaf',x[1]];
  }catch(e){return null;}
}

/* ===== 이전 기록 순서 (2026-11-20)
   - 식사(아침·점심·저녁): 이 식사에서 자주 쓴 것 먼저 → 다른 식사에서 자주 쓴 것. 더 보기에서 '최신순'은 모든 식사 기준
   - 식사 말고는(자유 메모·간식·QUICK LOG·기록 틀 칸): 최근에 쓴 순 ===== */
function rcRecentOrder(occ,keyOf){const seen=new Set(),out=[];occ.forEach(x=>{const k=keyOf(x);if(!k||seen.has(k))return;seen.add(k);out.push(x);});return out;}
function rcMealOcc(routineId){
  const routines=loadLifeRoutines();
  const mealIds=new Set(routines.filter(r=>isMealFreeRoutine(r)).map(r=>r.id));
  const all=loadLifeLogs(),occ=[];
  rcDaysDesc(all).forEach(k=>{(Array.isArray(all[k])?all[k]:[]).slice().reverse().forEach(log=>{
    if(!log||!mealIds.has(log.routineId))return;
    const text=String(log.memo||'').trim();if(!text)return;
    const place=String(log.place||'').trim(),vals={};
    try{mealLogIds(log).forEach(id=>{vals[id]=mealItemValue(log,id);});}catch(e){}
    occ.push({text,place,vals,rid:log.routineId,day:k});
  });});
  return occ;
}
getPreviousMealRecords=function(routineId,limit=1000){
  const target=loadLifeRoutines().find(r=>r.id===routineId);
  if(!isMealFreeRoutine(target))return [];
  const occ=rcMealOcc(routineId);
  const mine=rcFreqOrder(occ.filter(x=>x.rid===routineId),rcMealKey);
  const seen=new Set(mine.map(rcMealKey));
  const rest=rcFreqOrder(occ,rcMealKey).filter(x=>!seen.has(rcMealKey(x)));
  return mine.concat(rest).slice(0,limit);
};
function getPreviousMealRecent(routineId,limit=1000){return rcRecentOrder(rcMealOcc(routineId),rcMealKey).slice(0,limit);}
/* 칩: 넘겨받은 목록 순서를 그대로 씀(목록을 만들 때 이미 정렬함) */
(function(){
  const ra=rcAttach;
  rcAttach=function(o){if(o)o.counts=null;return ra.apply(this,arguments);};
})();
/* 기록 틀 칸 선택지 */
tplHistory=function(rid,tpl){
  rid=String(rid);
  let meal=false;try{meal=!rid.startsWith('ol:')&&isMealFreeRoutine(loadLifeRoutines().find(x=>x.id===rid));}catch(e){}
  const collect=texts=>{const opts={};tpl.fields.forEach((f,i)=>{opts[i]=[];});
    texts.forEach(t=>{const v=tplParse(tpl,t);tpl.fields.forEach((f,i)=>{
      const many=f.type==='multi'||f.type==='people';
      if(f.type!=='pick'&&!many)return;
      const arr=many?(v[i]||[]):[v[i]];
      arr.flatMap(x=>many?String(x||'').split(/\s*[,，+\/\n]\s*/):[x]).forEach(x=>{x=String(x||'').trim();if(x&&x.length<=40)opts[i].push(x);});
    });});return opts;};
  const out={};
  if(meal){
    const occ=rcMealOcc(rid),A=collect(occ.filter(x=>x.rid===rid).map(x=>x.text)),B=collect(occ.map(x=>x.text));
    Object.keys(A).forEach(i=>{const a=rcFreqOrder(A[i],x=>x),s=new Set(a);out[i]=a.concat(rcFreqOrder(B[i],x=>x).filter(x=>!s.has(x)));});
  }else{
    const O=collect(tplHistTextsAll(rid));Object.keys(O).forEach(i=>{out[i]=rcRecentOrder(O[i],x=>x);});
  }
  return out;
};
/* 더 보기(식사): [자주 쓴 순 | 최신순] */
let hpTabs=null;
(function(){
  const op=openHistoryPicker;
  openHistoryPicker=function(items,label){
    hpTabs=null;
    try{
      const ctx=typeof routineInputContext!=='undefined'?routineInputContext:null;
      const open=!document.getElementById('routineInputSheet')?.classList.contains('hide');
      if(!window._rcOl&&open&&ctx&&ctx.mode==='free'&&ctx.id&&isMealFreeRoutine(loadLifeRoutines().find(x=>x.id===ctx.id))){
        hpTabs={on:'freq',freq:items,recent:getPreviousMealRecent(ctx.id)};
      }
    }catch(e){hpTabs=null;}
    return op.apply(this,arguments);
  };
  const rh=renderHistoryPicker;
  renderHistoryPicker=function(){
    const r=rh.apply(this,arguments);
    const list=document.getElementById('historyPickerList');if(!list)return r;
    let seg=document.getElementById('hpSeg');
    if(!hpTabs){if(seg)seg.remove();return r;}
    if(!seg){seg=document.createElement('div');seg.id='hpSeg';seg.className='hpSeg';list.before(seg);}
    seg.innerHTML=`<button type="button" class="${hpTabs.on==='freq'?'on':''}" onclick="hpTab('freq')">자주 쓴 순</button><button type="button" class="${hpTabs.on==='recent'?'on':''}" onclick="hpTab('recent')">최신순</button>`;
    return r;
  };
})();
function hpTab(k){if(!hpTabs)return;hpTabs.on=k;historyPickerItems=hpTabs[k]||[];historyPickerExpanded=false;renderHistoryPicker();}


/* ===== 쉬어가기 (2026-11-20): 여행·휴식 기간에는 루틴을 잠시 쉬어요 =====
   - 설정 → 쉬어가기에서 기간(시작일·끝일·이름) 등록. 여러 개 가능
   - 쉬는 날: TODAY 맨 위에 '쉬어가는 중', 루틴은 그대로 체크 가능, RECORD 달성률에서 빠짐, 캘린더에 잎 표시
   - 앱: 시간대·데일리케어·프로젝트 알림 멈춤 (안부 인사·취침 알림은 그대로)
   - 루틴 하나만: 루틴 편집 → '잠시 쉬기 ~날짜' (그 기간엔 TODAY에서 숨기고 통계에서도 뺌) */
const REST_KEY='restPeriods_v1';
function restLoad(){let a=[];try{a=JSON.parse(localStorage.getItem(REST_KEY)||'[]');}catch(e){}return Array.isArray(a)?a.filter(x=>x&&/^\d{4}-\d{2}-\d{2}$/.test(x.from)&&/^\d{4}-\d{2}-\d{2}$/.test(x.to)):[];}
function restSave(a){try{localStorage.setItem(REST_KEY,JSON.stringify(a));}catch(e){}}
function restOn(k){if(!k)return null;return restLoad().find(x=>x.from<=k&&k<=x.to)||null;}
function restMD(k){const p=String(k||'').split('-');return p.length===3?`${+p[1]}.${+p[2]}`:k;}
function restRange(x){return x.from===x.to?restMD(x.from):`${restMD(x.from)} – ${restMD(x.to)}`;}
function restLeafSvg(){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l7-7"/></svg>';}
function routinePausedOn(r,k){return !!(r&&r.pauseUntil&&k&&k<=r.pauseUntil&&k>=(r.pauseFrom||'0000-00-00'));}
/* 루틴 하나 쉬기: 그 기간엔 그날 할 루틴이 아님 */
(function(){
  const sa=scheduleApplies;
  scheduleApplies=function(definition,dateKey){if(routinePausedOn(definition,dateKey))return false;return sa.apply(this,arguments);};
  /* 쉬는 날은 달성률 계산에서 뺌 (한 기록은 그대로 보임) */
  const rs=routineScheduledForRecord;
  routineScheduledForRecord=function(r,dateKey){if(restOn(dateKey))return false;return rs.apply(this,arguments);};
})();
/* TODAY 맨 위 */
(function(){
  const hn=thHelloNow;
  thHelloNow=function(){try{if(restOn(getLocalDateKey(new Date())))return ['leaf','쉬어가는 중이에요'];}catch(e){}return hn.apply(this,arguments);};
  const g=renderTodayHero;
  renderTodayHero=function(){
    const r=g.apply(this,arguments);
    try{
      const el=document.getElementById('tdHero');if(!el)return r;
      el.querySelector('.thRestTag')?.remove();
      const x=restOn(getLocalDateKey(new Date()));el.classList.toggle('isRest',!!x);
      if(x){const sum=el.querySelector('.thSum');const tag=`<div class="thRestTag">${x.name?escapeLife(x.name)+' · ':''}${x.from===x.to?'오늘 하루':restMD(x.to)+'까지'}</div>`;
        if(sum){sum.insertAdjacentHTML('beforebegin',tag);if(/아직 기록이 없어요/.test(sum.textContent))sum.textContent='하고 싶은 것만 가볍게 해요';}}
    }catch(e){}
    return r;
  };
  try{renderTodayHero();}catch(e){}
})();
/* 캘린더: 쉬는 날에 작은 잎, 아래 상세에 한 줄 */
(function(){
  const cal=renderLifeCalendar;
  renderLifeCalendar=function(){
    const r=cal.apply(this,arguments);
    try{
      const list=restLoad();
      document.querySelectorAll('#calendarGrid .calDay:not(.blank)').forEach(b=>{
        b.querySelector('.rsMk')?.remove();b.classList.remove('isRest');if(!list.length)return;
        const m=/'(\d{4}-\d{2}-\d{2})'/.exec(b.getAttribute('onclick')||'');if(!m||!restOn(m[1]))return;
        b.classList.add('isRest');b.insertAdjacentHTML('beforeend',`<span class="rsMk" aria-hidden="true">${restLeafSvg()}</span>`);
      });
    }catch(e){}
    return r;
  };
  const det=renderCalendarDetail;
  renderCalendarDetail=function(k){
    const r=det.apply(this,arguments);
    try{
      const root=document.getElementById('calendarDetail');if(!root)return r;
      root.querySelector('.rsDetail')?.remove();
      const key=k||calendarSelectedKey,x=restOn(key);
      if(x)root.insertAdjacentHTML('afterbegin',`<div class="rsDetail"><span class="rsIc">${restLeafSvg()}</span><b>쉬어간 날</b><span>${x.name?escapeLife(x.name)+' · ':''}${restRange(x)}</span></div>`);
    }catch(e){}
    return r;
  };
})();
/* 설정 화면 */
function openRest(){restRender();document.getElementById('restModal')?.classList.remove('hide');}
function closeRest(){document.getElementById('restModal')?.classList.add('hide');}
function restAfter(){
  try{renderLifeGuide();}catch(e){}try{renderTodayHero();}catch(e){}try{renderLifeCalendar();}catch(e){}
  try{renderRecordDashboard();}catch(e){}try{window.notiResched&&notiResched();}catch(e){}restSummary();
}
function restSummary(){
  const el=document.getElementById('restSummary');if(!el)return;
  const today=getLocalDateKey(new Date()),now=restOn(today),next=restLoad().filter(x=>x.from>today).sort((a,b)=>a.from<b.from?-1:1)[0];
  el.textContent=now?`쉬는 중 · ${restMD(now.to)}까지`:next?`다음 쉬는 날 ${restRange(next)}`:'여행·휴식 기간에 루틴 잠시 쉬기';
}
function restRender(){
  const el=document.getElementById('restList');if(!el)return;
  const today=getLocalDateKey(new Date());
  const list=restLoad().sort((a,b)=>a.from<b.from?1:-1);
  const live=list.filter(x=>x.to>=today),past=list.filter(x=>x.to<today);
  const row=x=>`<div class="rsRow${x.from<=today&&today<=x.to?' now':''}"><span class="rsIc">${restLeafSvg()}</span><div class="rsTx"><b>${escapeLife(x.name||'쉬어가기')}</b><small>${restRange(x)}${x.from<=today&&today<=x.to?' · 쉬는 중':''}</small></div><button type="button" class="rsDel" onclick="restDel('${x.id}')">삭제</button></div>`;
  let h=`<div class="rsForm">
    <div class="rsQuick"><button type="button" onclick="restQuick(0)">오늘 하루</button><button type="button" onclick="restQuick(2)">3일</button><button type="button" onclick="restQuick(6)">일주일</button></div>
    <div class="rsDates"><label><span>시작</span><input id="rsFrom" type="date" value="${today}"></label><span class="rsDash">–</span><label><span>끝</span><input id="rsTo" type="date" value="${today}"></label></div>
    <input id="rsName" class="rsName" maxlength="12" placeholder="이름 (예: 여행, 휴식) · 선택">
    <button type="button" class="rsAdd" onclick="restAdd()">쉬어가기 추가</button>
  </div>`;
  h+=live.length?`<div class="rsGroup">예정 · 지금</div>${live.map(row).join('')}`:'';
  h+=past.length?`<details class="rsPast"><summary>지난 쉬어가기 ${past.length}개</summary>${past.map(row).join('')}</details>`:'';
  el.innerHTML=h;
}
function restQuick(n){const f=document.getElementById('rsFrom'),t=document.getElementById('rsTo');if(!f||!t)return;const a=f.value||getLocalDateKey(new Date());f.value=a;t.value=periodAddDays(a,n);}
function restAdd(){
  let f=document.getElementById('rsFrom')?.value,t=document.getElementById('rsTo')?.value;const name=String(document.getElementById('rsName')?.value||'').trim().slice(0,12);
  if(!f||!t){appAlert('시작일과 끝일을 골라 주세요.');return;}
  if(t<f)[f,t]=[t,f];
  const list=restLoad();
  if(list.some(x=>!(t<x.from||f>x.to))){appAlert('이미 쉬어가기로 정한 날과 겹쳐요.\n겹치는 기간을 먼저 지워 주세요.');return;}
  list.push({id:'rest_'+Date.now().toString(36),from:f,to:t,name});restSave(list);
  restRender();restAfter();appToast(`${restRange({from:f,to:t})} 쉬어가기를 추가했어요`);
}
async function restDel(id){
  const x=restLoad().find(y=>y.id===id);if(!x)return;
  if(!await appConfirm(`${x.name?x.name+' · ':''}${restRange(x)} 쉬어가기를 지울까요?\n그동안 남긴 기록은 그대로예요.`))return;
  restSave(restLoad().filter(y=>y.id!==id));restRender();restAfter();
}
(function(){
  try{
    if(!document.getElementById('restModal')){
      const m=document.createElement('div');m.id='restModal';m.className='lifeModal hide';m.setAttribute('onclick','if(event.target===this)closeRest()');
      m.innerHTML=`<div class="lifeSheet"><div class="lifeSheetHead"><b>쉬어가기</b><button class="lifeClose" type="button" onclick="closeRest()">×</button></div><div class="calendarChipSelectHint">쉬는 날은 달성률에서 빠지고 알림도 쉬어요. 루틴은 그대로 체크할 수 있어요.</div><div id="restList"></div></div>`;
      document.body.appendChild(m);
    }
    const sec=[...document.querySelectorAll('.backupCardTitle')].find(t=>t.textContent.trim()==='FEATURES');
    if(sec&&!document.getElementById('restRow')){
      const r=document.createElement('div');r.id='restRow';r.className='backupPart settingLinkRow tapRow';r.setAttribute('role','button');r.tabIndex=0;r.setAttribute('onclick','openRest()');
      r.innerHTML=`<div><div class="backupSubTitle">쉬어가기</div><div class="backupHint" id="restSummary">여행·휴식 기간에 루틴 잠시 쉬기</div></div><span class="manageChev" aria-hidden="true">›</span>`;
      const first=sec.parentElement.querySelector('.settingLinkRow');if(first)first.after(r);else sec.parentElement.appendChild(r);
    }
    restSummary();
  }catch(e){console.warn(e);}
})();
/* 루틴 편집: 잠시 쉬기 ~날짜 */
(function(){
  const host=document.getElementById('rEnabled')?.closest('.lifeField');
  if(host&&!document.getElementById('rPauseWrap')){
    host.insertAdjacentHTML('beforebegin',`<div class="lifeField" id="rPauseWrap"><label>잠시 쉬기 <span class="fieldHint">선택</span></label><div class="rPauseRow"><input id="rPauseUntil" type="date" oninput="this.parentElement.querySelector('.rPauseClr').hidden=!this.value"><span>까지</span><button type="button" class="rPauseClr" onclick="document.getElementById('rPauseUntil').value='';this.hidden=true">지우기</button></div><div class="fieldHint" style="margin-top:5px">이 날까지 TODAY와 통계에서 빠져요.</div></div>`);
  }
  const open=openRoutineModal,save=saveRoutineFromModal;
  openRoutineModal=function(id,block){
    const r=open.apply(this,arguments);
    try{
      const rt=id?loadLifeRoutines().find(x=>x.id===id):null,inp=document.getElementById('rPauseUntil'),wrap=document.getElementById('rPauseWrap');
      const today=getLocalDateKey(new Date());
      if(inp){inp.value=rt&&rt.pauseUntil&&rt.pauseUntil>=today?rt.pauseUntil:'';inp.min=today;}
      const clr=wrap&&wrap.querySelector('.rPauseClr');if(clr&&inp)clr.hidden=!inp.value;
      if(wrap)wrap.classList.toggle('hide',(rt?rt.block:block)==='free');
    }catch(e){}
    return r;
  };
  saveRoutineFromModal=function(){
    const before=new Set(loadLifeRoutines().map(x=>x.id));
    const editId=document.getElementById('rId')?.value||'';
    const until=document.getElementById('rPauseUntil')?.value||'';
    const r=save.apply(this,arguments);
    try{
      const list=loadLifeRoutines(),today=getLocalDateKey(new Date());
      const t=editId?list.find(x=>x.id===editId):list.find(x=>!before.has(x.id));
      if(t){
        if(until&&until>=today){if(!(t.pauseUntil&&t.pauseUntil>=today&&t.pauseFrom))t.pauseFrom=today;t.pauseUntil=until;}
        else if(t.pauseUntil&&t.pauseUntil>=today){ /* 쉬기를 지움: 지난 기간 기록은 남기고 오늘부터 다시 */
          if(t.pauseFrom&&t.pauseFrom<today)t.pauseUntil=periodAddDays(today,-1);else{delete t.pauseUntil;delete t.pauseFrom;}
        }
        saveLifeRoutines(list);try{renderLifeGuide();}catch(e){}
      }
    }catch(e){}
    return r;
  };
  if(typeof routineManagerRecurrenceText==='function'){
    const rt=routineManagerRecurrenceText;
    routineManagerRecurrenceText=function(r){const s=rt.apply(this,arguments);try{const today=getLocalDateKey(new Date());if(r&&r.pauseUntil&&r.pauseUntil>=today&&(r.pauseFrom||'')<=today)return `${s} · ${restMD(r.pauseUntil)}까지 쉬는 중`;}catch(e){}return s;};
  }
})();

/* ===== RECORD 주: 루틴별 한 주 (2026-11-20)
   한 칸이 하루. 한 날은 시간대 색으로 채움, 할 날인데 안 한 날은 빈 칸, 할 날이 아니면 작은 점, 쉬는 날은 잎. 빨간색·실패 표시는 없음 ===== */
function rwDone(r,k){
  try{
    if(r.legacyKey)return !!(getStateForKey(k).checks||{})[r.legacyKey];
    const log=(loadLifeLogs()[k]||[]).find(x=>x&&x.routineId===r.id);
    return !!log&&calendarRoutineLogIsRecorded(log);
  }catch(e){return false;}
}
function rwColor(blockIdx){try{return ftHex(ftColorOfIndex(blockIdx),'g')||'var(--rc-g)';}catch(e){return 'var(--rc-g)';}}
/* (루틴별 한 주 카드는 2026-11-20에 시간대 누르기 화면으로 옮김) */


/* ===== 안드로이드 앱 전용 (2026-11-20): 데일리케어 시간 기록(수면 등)도 알림바에 · 취침 알림 =====
   - 설정 → 알림 → '데일리케어 타이머'를 켜면 취침~기상처럼 진행 중인 항목이 알림바에 떠요
   - 알림바에서 '기상 기록'을 누르면 바로 기록, 알림을 누르면 그 항목이 있는 화면으로
   - 취침 알림: 평소 일어나는 시간에서 목표 수면 시간을 빼서 알림 시간을 정함(직접 바꿀 수 있음) */
function lgSleepGoalH(){try{const d=dailyCareDef('sleep')||{};return Number(d.target)||7;}catch(e){return 7;}}
function lgWakeAvgMin(){ /* 최근 14일 기상 시각 평균(분). 기록이 3개 미만이면 null */
  try{
    const today=getLocalDateKey(new Date()),arr=[];
    for(let i=1;i<=14;i++){const k=periodAddDays(today,-i);const x=calendarDaySleepRecord(k);
      if(x&&Number.isFinite(x.bed)&&Number.isFinite(x.dur)&&x.dur>120){arr.push(((x.bed+x.dur)%1440+1440)%1440);}}
    if(arr.length<3)return null;
    /* 자정을 넘는 경우를 생각해 정오 기준으로 평균 */
    const sh=arr.map(m=>m<720?m+1440:m);const avg=Math.round(sh.reduce((a,b)=>a+b,0)/sh.length)%1440;
    return Math.round(avg/5)*5;
  }catch(e){return null;}
}
function lgHM(m){m=((Math.round(m)%1440)+1440)%1440;return `${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;}
function lgBedAuto(){const w=lgWakeAvgMin();if(w===null)return '23:00';return lgHM(w-Math.round(lgSleepGoalH()*60)-15);}
function lgBedTime(){let t='';try{t=(window.notiPrefs&&notiPrefs().bed.time)||'';}catch(e){}return /^\d{1,2}:\d{2}$/.test(t)?t:lgBedAuto();}
function lgBedHint(){
  const w=lgWakeAvgMin(),g=lgSleepGoalH();let custom=false;try{custom=!!(window.notiPrefs&&notiPrefs().bed.time);}catch(e){}
  if(custom)return `목표 수면 ${formatDailyCareDuration(Math.round(g*60))}`;
  return w===null?`목표 수면 ${formatDailyCareDuration(Math.round(g*60))} · 수면 기록이 쌓이면 맞춰 드려요`:`평소 ${lgHM(w)} 기상 · 목표 ${formatDailyCareDuration(Math.round(g*60))} 기준`;
}
function lgBedBody(){return `잘 준비할 시간이에요 🌙 목표 수면 ${formatDailyCareDuration(Math.round(lgSleepGoalH()*60))}`;}
(function(){
  const C=window.Capacitor;
  if(!(C&&typeof C.isNativePlatform==='function'&&C.isNativePlatform()))return;
  const N=()=>window.LogonlyNotify;
  const SHOWN='careBarShown_v1',ASKED='careNotiAsked_v1';
  try{if(typeof BACKUP_EXCLUDED_KEYS!=='undefined'&&BACKUP_EXCLUDED_KEYS.add){BACKUP_EXCLUDED_KEYS.add(SHOWN);}}catch(e){}
  const on=()=>{try{return !!notiPrefs().careBar;}catch(e){return false;}};
  function sessions(){
    const out=[];
    try{const s=loadSleepSession();if(s&&s.startAt){const d=normalizeDailyCareDefinition(dailyCareDef('sleep')||{id:'sleep',name:'수면'});
      out.push({id:'sleep',name:d.name||'수면',start:Date.parse(s.startAt),sl:d.durationStartLabel||'취침',el:d.durationEndLabel||'기상'});}}catch(e){}
    try{const all=loadDailyCareDurationSessions();Object.keys(all).forEach(id=>{const s=all[id];if(!s||!s.startAt)return;const raw=dailyCareDef(id);if(!raw)return;const d=normalizeDailyCareDefinition(raw);
      out.push({id,name:d.name||'시간 기록',start:Date.parse(s.startAt),sl:d.durationStartLabel||'시작',el:d.durationEndLabel||'종료'});});}catch(e){}
    return out.filter(x=>Number.isFinite(x.start));
  }
  let shown={};try{shown=JSON.parse(localStorage.getItem(SHOWN)||'{}')||{};}catch(e){}
  const keep=()=>{try{localStorage.setItem(SHOWN,JSON.stringify(shown));}catch(e){}};
  function sync(force){
    try{
      const n=N();if(!n||!n.showTimerEx)return;
      const want={};if(on())sessions().forEach(s=>{want['care:'+s.id]=s;});
      Object.keys(shown).forEach(slot=>{if(!want[slot]){try{n.clearTimerEx(slot);}catch(e){}delete shown[slot];}});
      Object.keys(want).forEach(slot=>{const s=want[slot];let hm='';try{hm=fmtHM(new Date(s.start));}catch(e){}
        const title=`${s.name} · ${hm} ${s.sl}`,primary=`${s.el} 기록`,key=title+'|'+s.start;
        if(!force&&shown[slot]===key)return;n.showTimerEx(slot,title,s.start,primary,'');shown[slot]=key;});
      keep();
    }catch(e){}
  }
  window.lgCareNotiSync=sync;
  async function askOnce(){
    try{
      const n=N();if(!n||localStorage.getItem(ASKED)||on())return;
      localStorage.setItem(ASKED,'1');
      if(await appConfirm('진행되는 동안 폰 알림바에 보여드릴까요?\n일어나자마자 알림바에서 바로 기록할 수 있어요.\n설정 → 알림에서 언제든 끌 수 있어요.',{ok:'보여주기',cancel:'괜찮아요'})){
        try{const q=JSON.parse(localStorage.getItem('notiPrefs_v1')||'{}')||{};q.careBar=true;if(q.grp)q.grp.bar=true;localStorage.setItem('notiPrefs_v1',JSON.stringify(q));window.notiRender&&window.notiRender();}catch(e){}
        if(!n.canNotify())n.askPermission();let k=0;const iv=setInterval(()=>{sync(true);if(++k>15||n.canNotify())clearInterval(iv);},1000);
      }
    }catch(e){}
  }
  const after=()=>{try{sync();if(sessions().length)setTimeout(askOnce,300);}catch(e){}};
  {const g=renderSleep;renderSleep=function(){const r=g.apply(this,arguments);after();return r;};}
  {const g=renderCustomDailyCare;renderCustomDailyCare=function(){const r=g.apply(this,arguments);after();return r;};}
  const ts=window.lgTimerNotiSync;window.lgTimerNotiSync=function(f){try{ts&&ts(f);}catch(e){}sync(!!f);};
  window.lgCareAction=function(a,id){
    try{
      const s=sessions().find(x=>x.id===id);
      if(a==='open'||!s){
        if(!s&&a!=='open')appToast('진행 중인 기록이 없어요');
        try{if(typeof closeAllLifeModals==='function')closeAllLifeModals();}catch(e){}
        try{if(typeof tdsOpenId!=='undefined'&&tdsOpenId)tdsClose();}catch(e){}
        try{lifeNavigate('today');}catch(e){}
        setTimeout(()=>{let el=document.querySelector(`#viewToday [data-daily-care-id="${CSS.escape(id)}"]`);if(!el&&id==='sleep')el=document.getElementById('sleepText')?.closest('.dailyCareItemCard,.card,section');
          if(el){el.scrollIntoView({block:'center',behavior:'smooth'});el.classList.add('lgFlash');setTimeout(()=>el.classList.remove('lgFlash'),1600);}},350);
        return;
      }
      if(a==='stop'){
        const min=Math.max(0,Math.round((Date.now()-s.start)/60000));
        if(id==='sleep')endSleep();else endCustomDailyCareDuration(id);
        sync(true);appToast(`${s.name} ${formatDailyCareDuration(min)} 기록했어요`);
      }
    }catch(e){}
  };
  /* 취침 알림의 '지금 잘게요' 버튼 */
  const LN=()=>C.Plugins&&C.Plugins.LocalNotifications;
  setTimeout(async()=>{
    try{const ln=LN();if(!ln)return;
      await ln.registerActionTypes({types:[{id:'BEDTIME',actions:[{id:'sleep',title:'지금 잘게요',foreground:true}]}]});
      ln.addListener('localNotificationActionPerformed',ev=>{
        try{
          if(!ev||ev.actionId!=='sleep')return;
          if(loadSleepSession()?.startAt){appToast('이미 취침 중이에요');return;}
          startSleep();appToast('취침을 기록했어요. 잘 자요 🌙');sync(true);
        }catch(e){}
      });
    }catch(e){}
  },1500);
  setTimeout(()=>sync(true),900);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sync(true);});
})();


/* ===== 이전 기록 칩 중복 없애기 (2026-11-20)
   같은 글자(띄어쓰기·대소문자만 다른 것 포함)는 한 번만. 식사는 장소가 달라도 메뉴가 같으면 한 번(가장 최근 기록의 값으로 채움) ===== */
function rcNorm(s){return String(s||'').replace(/\s+/g,' ').trim().toLowerCase();}
rcMealKey=function(x){return rcNorm(x&&x.text);};
getPreviousFreeRecords=function(routineId,limit=1000){return rcRecentOrder(rcFreeOcc(routineId),rcNorm).slice(0,limit);};
(function(){
  const ra=rcAttach;
  rcAttach=function(o){
    try{if(o&&Array.isArray(o.items)){const tf=o.textOf||(x=>x),seen=new Set();
      for(let i=0;i<o.items.length;){const k=rcNorm(tf(o.items[i]));if(!k||seen.has(k))o.items.splice(i,1);else{seen.add(k);i++;}}}}catch(e){}
    return ra.apply(this,arguments);
  };
  const th=tplHistory;
  tplHistory=function(){
    const out=th.apply(this,arguments);
    try{Object.keys(out).forEach(i=>{const seen=new Set();out[i]=(out[i]||[]).filter(x=>{const k=rcNorm(x);if(!k||seen.has(k))return false;seen.add(k);return true;});});}catch(e){}
    return out;
  };
  const oh=openHistoryPicker;
  openHistoryPicker=function(items,label){
    try{if(Array.isArray(items)){const seen=new Set();for(let i=0;i<items.length;){const x=items[i],k=rcNorm(typeof x==='string'?x:x&&x.text);if(!k||seen.has(k))items.splice(i,1);else{seen.add(k);i++;}}}}catch(e){}
    return oh.apply(this,arguments);
  };
})();

/* ===== RECORD (2026-11-20)
   - '루틴별 한 주'는 따로 두지 않고, ROUTINE 카드에서 시간대를 누르면 그 시간대 루틴들이 한 주 칸으로 보임
   - 카드 이름을 앱의 다른 화면처럼 짧은 영어 제목으로 ===== */
function rwGridHTML(days,onlyBlock){
  const keys=days.map(d=>rrIso(d)),today=getLocalDateKey(new Date());
  const defs=lifeBlockDefs(),bIdx={};defs.forEach((b,i)=>{bIdx[b.id]=i;});
  const want=onlyBlock?defs.find(b=>b.id===onlyBlock||String(b.name).toUpperCase()===String(onlyBlock).toUpperCase()||String(b.id).toUpperCase()===String(onlyBlock).toUpperCase()):null;
  const rows=loadLifeRoutines().filter(r=>r.block!=='free'&&bIdx[r.block]!==undefined&&(!want||r.block===want.id))
    .sort((a,b)=>(bIdx[a.block]-bIdx[b.block])||((a.order||0)-(b.order||0)))
    .map(r=>{
      const cells=keys.map(k=>{
        if(k>today)return 'fut';
        const done=rwDone(r,k);
        if(restOn(k))return done?'done':'rest';
        let sch=false;try{sch=r.enabled!==false&&(!r.recordFrom||k>=r.recordFrom)&&scheduleApplies(r,k,{allowFree:true});}catch(e){}
        return done?'done':sch?'todo':'off';
      });
      return {r,cells,n:cells.filter(c=>c==='done').length};
    })
    .filter(x=>x.n>0||(x.r.enabled!==false&&x.cells.includes('todo')));
  if(!rows.length)return '';
  const WD=['일','월','화','수','목','금','토'];
  const head=`<div class="rwRow rwHead"><span class="rwName"></span>${days.map((d,i)=>`<span class="rwC${keys[i]===today?' tdy':''}">${WD[d.getDay()]}</span>`).join('')}<span class="rwN"></span></div>`;
  const check='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12.5l4 4 8-9"/></svg>';
  const body=rows.map(({r,cells,n})=>{
    const c=rwColor(bIdx[r.block]),nm=String(r.name||'');
    return `<button type="button" class="rwRow rwTap" style="--c:${c}" data-name="${escapeLife(nm)}" onclick="rwOpenWeek(this.dataset.name)"><span class="rwName">${escapeLife(nm)}</span>${cells.map(x=>`<span class="rwC"><i class="rw-${x}">${x==='rest'?restLeafSvg():x==='done'?check:''}</i></span>`).join('')}<span class="rwN">${n?n:''}</span></button>`;
  }).join('');
  return `<div class="rwGrid">${head}${body}</div>`;
}
function rwOpenWeek(name){try{if(!rhCtx||!rhCtx.list)return;const i=rhCtx.list.findIndex(e=>e.name===name);if(i>=0)rhOpenRoutine(i);}catch(e){}}
(function(){
  const rr=rhRender;
  rhRender=function(){
    const r=rr.apply(this,arguments);
    try{
      if(!rhCtx||rhCtx.name)return r;
      const {P}=rhCollect(rhCtx.block);if(!P||P.kind!=='week')return r;
      const g=rwGridHTML(P.days,rhCtx.block);if(!g)return r;
      document.getElementById('rhBody').innerHTML=`<div class="rwSheet">${g}</div><div class="rhNote">루틴을 누르면 하나씩 자세히 보여요.</div><div class="rhLegend rwLegend"><span class="d">한 날</span><span class="m">안 한 날</span><span class="n">할 날 아님</span>${restLoad().length?'<span class="r">쉬어간 날</span>':''}</div>`;
    }catch(e){console.warn(e);}
    return r;
  };
  const RN=[[/^(요일별|일별|월별) 추이$/,'GRAPH'],[/^(루틴 수행 · 시간대별|시간대별 달성률|시간대 × 월)$/,'ROUTINE','시간대를 누르면 루틴별로 보여요'],[/^취미생활$/,'FREE TIME'],[/^건강 기록$/,'BODY'],[/^(\d+)월 돌아보기$/,'LOOK BACK',m=>`${m[1]}월`]];
  const rd=renderRecordDashboard;
  renderRecordDashboard=function(){
    const r=rd.apply(this,arguments);
    try{
      const out=document.getElementById('rrOut');if(!out)return r;
      out.querySelectorAll('.rr-card>h2').forEach(h=>{
        const t=h.firstChild;if(!t||t.nodeType!==3)return;const s=t.nodeValue.trim();
        for(const [re,name,note] of RN){const m=re.exec(s);if(!m)continue;
          t.nodeValue=name+' ';
          if(note&&!h.querySelector('.rr-card-note')){const n=document.createElement('span');n.className='rr-card-note';n.textContent=typeof note==='function'?note(m):note;h.appendChild(n);}
          h.classList.add('rrEn');break;}
      });
    }catch(e){console.warn(e);}
    return r;
  };
  try{if(document.getElementById('rrOut')?.children.length)renderRecordDashboard();}catch(e){}
})();

/* ===== 키보드에 입력칸이 가리지 않게 (2026-11-20)
   - 앱: 키보드가 화면을 얼마나 가리는지 알려 줌(__lgKb) → 아래에서 뜨는 창을 키보드 위로 올림
   - 공통: 입력칸에 커서가 가면 그 칸이 보이도록 알맞게 스크롤 ===== */
(function(){
  let nat=0;const root=document.documentElement;
  const vvGap=()=>{const v=window.visualViewport;if(!v)return 0;return Math.max(0,Math.round(window.innerHeight-v.height-v.offsetTop));};
  const SKIP=/^(checkbox|radio|button|submit|reset|range|color|file|hidden)$/;
  function field(){const el=document.activeElement;if(!el)return null;if(el.isContentEditable)return el;if(el.tagName==='TEXTAREA')return el;if(el.tagName==='INPUT'&&!SKIP.test(el.type||''))return el;return null;}
  function scroller(el){let p=el.parentElement;while(p&&p!==document.body&&p!==root){const cs=getComputedStyle(p);if(/(auto|scroll)/.test(cs.overflowY)&&p.scrollHeight>p.clientHeight+2)return p;p=p.parentElement;}return document.scrollingElement||root;}
  function clearSpacers(){document.querySelectorAll('.kbSpacer').forEach(x=>x.remove());}
  function ensure(){
    const el=field();if(!el)return;
    const v=window.visualViewport,top=(v?v.offsetTop:0)+56,bottom=(v?v.offsetTop+v.height:window.innerHeight)-nat-14;
    const r=el.getBoundingClientRect();if(!r.height)return;
    let d=0;
    if(r.height>bottom-top)d=r.top-top;else if(r.bottom>bottom)d=r.bottom-bottom;else if(r.top<top)d=r.top-top;
    if(Math.abs(d)<4)return;
    const sc=scroller(el);
    if(d>0){const room=sc.scrollHeight-sc.clientHeight-sc.scrollTop;if(room<d){const sp=document.createElement('div');sp.className='kbSpacer';sp.style.height=Math.ceil(d-room+8)+'px';(sc===document.scrollingElement||sc===root?document.body:sc).appendChild(sp);}}
    sc.scrollBy({top:d,behavior:'smooth'});
  }
  function apply(){
    const kb=Math.max(nat,vvGap());root.style.setProperty('--kb',nat+'px');
    root.classList.toggle('kbOpen',kb>40);if(kb<=40)clearSpacers();
    setTimeout(ensure,60);
  }
  window.__lgKb=function(px){nat=Math.max(0,Number(px)||0);apply();};
  document.addEventListener('focusin',()=>{setTimeout(ensure,320);setTimeout(ensure,700);});
  document.addEventListener('focusout',()=>{setTimeout(()=>{if(!field()&&!root.classList.contains('kbOpen'))clearSpacers();},400);});
  if(window.visualViewport)window.visualViewport.addEventListener('resize',apply);
  window.addEventListener('resize',()=>setTimeout(apply,60));
})();


/* ===== 데일리케어 시간 기록 (2026-11-21): 날짜를 고르면 그날 이미 있는 기록을 채워서 보여줌
   - 수면 직접 기록: 기록이 있는 날을 고르면 그날 취침·기상 시각이 채워짐
   - 다른 시간 기록 항목: 기록 날짜를 고를 수 있게 하고, 같은 방식으로 채움
   - 직접 입력하던 시각은 지우지 않음(다른 날 기록에서 채워 넣은 값만 비움) ===== */
function dcDayLabel(k){try{const d=new Date(k+'T12:00:00');return `${d.getMonth()+1}월 ${d.getDate()}일 (${'일월화수목금토'[d.getDay()]})`;}catch(e){return k;}}
function dcNoteHTML(k,has,what){
  if(!k)return '기록 날짜를 골라 주세요.';
  return has?`<b>${dcDayLabel(k)}</b> ${what} 기록이 있어요 · 고쳐서 저장하면 바뀌어요`:`<b>${dcDayLabel(k)}</b> ${what} 기록으로 저장돼요`;
}
let dcSleepAuto=null;
function dcSleepRecordOf(k){
  try{const s=getStateForKey(k);if(s&&s.sleepStartAt&&s.sleepEndAt)return {start:fmtHM(new Date(s.sleepStartAt)),end:fmtHM(new Date(s.sleepEndAt))};}catch(e){}
  return null;
}
(function(){
  const op=openSleepManualModal;
  openSleepManualModal=function(){
    const r=op.apply(this,arguments);
    try{
      const k=document.getElementById('sleepManualRecordDate')?.value||'';
      const s=document.getElementById('sleepManualStartTime'),e=document.getElementById('sleepManualEndTime');
      document.getElementById('sleepManualRecordDate').max=getLocalDateKey(new Date());
      dcSleepAuto=null;
      const rec=dcSleepRecordOf(k);
      if(rec&&s&&e&&!s.value&&!e.value){s.value=rec.start;e.value=rec.end;dcSleepAuto={start:rec.start,end:rec.end};}
      renderSleepManualDateNote();
    }catch(e){}
    return r;
  };
  const rn=renderSleepManualDateNote;
  renderSleepManualDateNote=function(){
    rn.apply(this,arguments);
    try{const k=document.getElementById('sleepManualRecordDate')?.value||'',el=document.getElementById('sleepManualDateNote');
      if(el)el.innerHTML=dcNoteHTML(k,!!dcSleepRecordOf(k),'수면');}catch(e){}
  };
  const inp=document.getElementById('sleepManualRecordDate');
  if(inp)inp.setAttribute('onchange','dcSleepDateChanged()');
})();
function dcSleepDateChanged(){
  const k=document.getElementById('sleepManualRecordDate')?.value||'';
  const s=document.getElementById('sleepManualStartTime'),e=document.getElementById('sleepManualEndTime');
  if(s&&e){
    const rec=dcSleepRecordOf(k);
    const wasAuto=dcSleepAuto&&s.value===dcSleepAuto.start&&e.value===dcSleepAuto.end;
    if(rec){s.value=rec.start;e.value=rec.end;dcSleepAuto={start:rec.start,end:rec.end};}
    else if(wasAuto){s.value='';e.value='';dcSleepAuto=null;}
  }
  renderSleepManualDateNote();
}

/* 다른 시간 기록 항목 */
let dcDurDate='',dcDurAuto=null;
function dcDurRecordOf(k,id){
  try{const v=readDailyCareMetricValue(k,id);if(v&&typeof v==='object'&&(v.start||v.end||Number.isFinite(v.minutes)))return {start:v.start||'',end:v.end||''};}catch(e){}
  return null;
}
(function(){
  const grid=document.querySelector('#dailyCareDurationModal .sleepManualGrid');
  if(grid&&!document.getElementById('dailyCareDurationRecordDate')){
    grid.insertAdjacentHTML('beforebegin',`<div class="lifeField"><label>기록 날짜 <span class="fieldHint">어느 날 기록할지 선택</span></label><input id="dailyCareDurationRecordDate" type="date" onchange="dcDurDateChanged()"></div>`);
  }
  const op=openCustomDailyCareDurationModal;
  openCustomDailyCareDurationModal=function(id){
    const r=op.apply(this,arguments);
    try{
      dcDurDate=activeDateKey;dcDurAuto=null;
      const inp=document.getElementById('dailyCareDurationRecordDate');
      if(inp){inp.value=dcDurDate;inp.max=getLocalDateKey(new Date());}
      const rec=dcDurRecordOf(dcDurDate,id);
      if(rec)dcDurAuto=rec;
      dcDurNote();
    }catch(e){}
    return r;
  };
})();
function dcDurName(){try{const d=normalizeDailyCareDefinition(dailyCareDef(dailyCareDurationPopupId));return d.name||'';}catch(e){return '';}}
function dcDurNote(){
  const el=document.getElementById('dailyCareDurationDateNote');if(!el)return;
  el.innerHTML=dcNoteHTML(dcDurDate,!!dcDurRecordOf(dcDurDate,dailyCareDurationPopupId),dcDurName());
}
function dcDurDateChanged(){
  const id=dailyCareDurationPopupId;if(!id)return;
  dcDurDate=document.getElementById('dailyCareDurationRecordDate')?.value||activeDateKey;
  const s=document.getElementById('dailyCareDurationStartTime'),e=document.getElementById('dailyCareDurationEndTime');
  const rec=dcDurRecordOf(dcDurDate,id);
  const wasAuto=dcDurAuto&&s&&e&&s.value===dcDurAuto.start&&e.value===dcDurAuto.end;
  if(rec){if(s)s.value=rec.start;if(e)e.value=rec.end;dcDurAuto=rec;}
  else if(wasAuto){s.value='';e.value='';dcDurAuto=null;}
  dcDurNote();
}
saveCustomDailyCareDurationManual=function(){
  const id=dailyCareDurationPopupId;if(!id)return;
  const d=normalizeDailyCareDefinition(dailyCareDef(id));if(!d)return;
  const k=document.getElementById('dailyCareDurationRecordDate')?.value||dcDurDate||activeDateKey;
  const start=document.getElementById('dailyCareDurationStartTime')?.value||'';
  const end=document.getElementById('dailyCareDurationEndTime')?.value||'';
  if(durationRecordNeedsStart(d)&&!start)return appAlert(`${d.durationStartLabel} 시각을 입력해 주세요.`);
  if(durationRecordNeedsEnd(d)&&!end)return appAlert(`${d.durationEndLabel} 시각을 입력해 주세요.`);
  let minutes=null;
  if(start&&end){minutes=dailyCareDurationMinutes(start,end);if(minutes===null)return appAlert('시간을 확인해 주세요.');}
  writeDailyCareMetricValue(k,id,{start:start||'',end:end||'',minutes:Number.isFinite(minutes)?minutes:null});
  /* 진행 중이던 기록은 오늘(보던 날) 것을 저장할 때만 정리 */
  if(k===activeDateKey)clearDailyCareDurationSession(id);
  closeCustomDailyCareDurationModal();
  renderCustomDailyCare();renderDailyCareDashboard();
  if(k!==activeDateKey)appToast(`${dcDayLabel(k)} 기록을 저장했어요`);
};
/* 지난 날 수면을 고쳐 저장할 때 지금 진행 중인 취침 기록은 그대로 둠 */
(function(){
  const sv=saveManualSleepFromModal;
  saveManualSleepFromModal=function(){
    const sess=loadSleepSession(),k=document.getElementById('sleepManualRecordDate')?.value||'';
    const keep=sess&&sess.startAt&&(sess.recordDateKey||sleepRecordDateKeyFromStart(new Date(sess.startAt)))!==k;
    const r=sv.apply(this,arguments);
    try{if(keep&&!loadSleepSession()){saveSleepSession(sess);try{renderSleep();}catch(e){}try{window.lgCareNotiSync&&lgCareNotiSync(true);}catch(e){}}}catch(e){}
    try{if(document.getElementById('sleepManualModal')?.classList.contains('hide')&&k&&k!==activeDateKey)appToast(`${dcDayLabel(k)} 수면을 저장했어요`);}catch(e){}
    return r;
  };
})();

/* ===== 안드로이드 앱 전용 (2026-11-21): 처음 시작할 때 알림 한 번 제안
   온보딩을 마치고 사용법 안내·백업 위치 고르기까지 끝나면 한 번만 물어봄.
   '받아볼게요' → 저녁 안부 인사 + 타이머 알림바만 켬. 나머지는 꺼진 그대로 ===== */
(function(){
  const C=window.Capacitor;
  if(!(C&&typeof C.isNativePlatform==='function'&&C.isNativePlatform()))return;
  const K='notiOffer_v1';
  try{if(typeof BACKUP_EXCLUDED_KEYS!=='undefined'&&BACKUP_EXCLUDED_KEYS.add)BACKUP_EXCLUDED_KEYS.add(K);}catch(e){}
  const of=obFinish;
  obFinish=function(){try{if(!(typeof obPreviewOnly!=='undefined'&&obPreviewOnly))localStorage.setItem(K,'pending');}catch(e){}return of.apply(this,arguments);};
  function busy(){
    const vis=el=>el&&getComputedStyle(el).display!=='none'&&el.getClientRects().length;
    if(['obRoot','coachRoot','cbWhere','cuRoot','swRoot','tplEdRoot','ntOffer'].some(id=>vis(document.getElementById(id))))return true;
    if(vis(document.getElementById('appDialog'))&&!document.getElementById('appDialog').classList.contains('hide'))return true;
    if(document.querySelector('.lifeModal:not(.hide)'))return true;
    return document.visibilityState!=='visible';
  }
  function show(){
    const o=document.createElement('div');o.id='ntOffer';
    o.innerHTML=`<div class="cbCard" role="dialog" aria-modal="true">
      <div class="cbT">가볍게 알림 받아볼까요?</div>
      <div class="noRow"><span class="noIc">${appIconSvg('moon')}</span><div><b>저녁 9시 안부 인사</b><span>기록하라는 말 없이, 짧은 인사 한마디</span></div></div>
      <div class="noRow"><span class="noIc">${appIconSvg('timer')||appIconSvg('clock')}</span><div><b>타이머 알림바</b><span>타이머가 도는 동안 알림바에 시간이 보여요</span></div></div>
      <div class="noBtns"><button type="button" class="noNo" onclick="ntOfferPick(false)">괜찮아요</button><button type="button" class="noYes" onclick="ntOfferPick(true)">받아볼게요</button></div>
      <div class="cbNote">설정 → 알림에서 언제든 바꿀 수 있어요.</div></div>`;
    document.body.appendChild(o);
  }
  window.ntOfferPick=async function(yes){
    try{localStorage.setItem(K,'done');}catch(e){}
    document.getElementById('ntOffer')?.remove();
    if(!yes)return;
    try{
      const p=notiPrefs();
      if(!p.hello.on)await notiToggle('hello');
      if(!notiPrefs().timerBar)await notiToggle('timerBar');
      if(notiPrefs().hello.on)appToast('저녁 9시에 안부 인사를 보낼게요');
    }catch(e){}
  };
  let n=0;
  const iv=setInterval(()=>{
    let st='';try{st=localStorage.getItem(K)||'';}catch(e){}
    if(st!=='pending'){clearInterval(iv);return;}
    let chosen=true;try{chosen=!!(JSON.parse(localStorage.getItem('cloudBackup_v1')||'{}')||{}).mode;}catch(e){}
    if(++n>400){clearInterval(iv);return;}
    if(!chosen&&n<60)return; /* 백업 위치를 먼저 고르게 */
    if(busy())return;
    clearInterval(iv);setTimeout(()=>{if(!busy())show();else localStorage.setItem(K,'pending');},600);
  },1500);
})();

/* ===== 안드로이드 앱 전용 (2026-11-21): 숨참기 음성 안내 · 화면 켜짐 유지
   앱 화면(WebView)에는 브라우저 음성 기능이 없어서 폰의 음성 엔진(TTS)으로 읽어 줌 ===== */
(function(){
  const T=window.LogonlyTTS;if(!T)return;
  try{T.prepare();}catch(e){}
  stSay=function(t){try{T.speak(String(t));}catch(e){}};
  const fin=stFinish;
  stFinish=function(){try{T.stop();}catch(e){}return fin.apply(this,arguments);};
  stWake=async function(){try{T.keepScreen(true);}catch(e){}};
  stSleep=function(){try{T.keepScreen(false);}catch(e){}};
  const os=openStatic;
  openStatic=function(){try{T.prepare();}catch(e){}return os.apply(this,arguments);};
  stVoiceTest=function(){
    let st='';try{T.prepare();st=T.status();}catch(e){}
    if(st==='fail'){
      appConfirm('폰에 음성 엔진(TTS)이 없거나 꺼져 있어요.\n폰 설정에서 음성 출력(텍스트 음성 변환)을 확인해 주세요.',{ok:'설정 열기',cancel:'닫기'}).then(ok=>{if(ok)try{T.openTtsSettings();}catch(e){}});
      return;
    }
    stSay('breathe');setTimeout(()=>stSay('hold'),1300);
    setTimeout(()=>{let s2='';try{s2=T.status();}catch(e){}
      if(s2==='nolang')appToast('영어 음성이 없어 폰 기본 음성으로 읽어요. 설정 → 텍스트 음성 변환에서 영어를 받을 수 있어요');
      else if(s2==='fail')appToast('음성 엔진을 쓸 수 없어요. 폰 설정에서 텍스트 음성 변환을 확인해 주세요');
      else appToast('"breathe", "hold" 소리가 나는지 확인해 주세요. 미디어 볼륨으로 나와요');},1800);
  };
})();


/* ===== 숨참기 (2026-11-21)
   1) 내가 만든 훈련은 'Mine' 대신 내가 붙인 이름으로 보여줌
   2) 프리다이빙 기록: 스태틱(시간) · 다이나믹(거리) · 수심(깊이). 숨참기 기록과 같은 곳에 저장(백업·캘린더 그대로) ===== */
const DIVE_DISC=[
  ['STA','스태틱','time'],
  ['DYN','다이나믹','m'],['DYNB','다이나믹 바이핀','m'],['DNF','다이나믹 노핀','m'],
  ['CWT','CWT','depth'],['CWTB','CWTB','depth'],['FIM','FIM','depth'],['CNF','CNF','depth']];
function diveDisc(c){return DIVE_DISC.find(d=>d[0]===c)||DIVE_DISC[1];}
function diveVal(s){const d=diveDisc(s.disc);return d[2]==='time'?stFmt(s.val):`${Math.round(Number(s.val)*10)/10}m`;}
function diveLine(s){return `${s.disc} ${diveVal(s)}`;}
function diveBest(disc,exceptId){
  let best=null;const all=stAllLogs();
  Object.keys(all).forEach(k=>(Array.isArray(all[k])?all[k]:[]).forEach(s=>{if(s&&s.type==='dive'&&s.disc===disc&&s.id!==exceptId&&Number(s.val)>0&&(!best||Number(s.val)>Number(best.val)))best=Object.assign({k},s);}));
  return best;
}
function stCustomName(s){return String(s&&s.name||'').trim()||'내 테이블';}
/* 하루 요약: CO2 · O2 · (내 훈련 이름) | 숨참기 최고 | 다이빙 */
function stKindsText(ss){
  const out=[];
  if(ss.some(x=>x.type==='co2'))out.push('CO2');
  if(ss.some(x=>x.type==='o2'))out.push('O2');
  [...new Set(ss.filter(x=>x.type==='custom').map(stCustomName))].forEach(n=>out.push(n));
  return out.join(' · ');
}
function stDiveText(ss){const best={};ss.filter(x=>x.type==='dive').forEach(x=>{if(!best[x.disc]||Number(x.val)>Number(best[x.disc].val))best[x.disc]=x;});return DIVE_DISC.filter(d=>best[d[0]]).map(d=>diveLine(best[d[0]])).join(' · ');}
(function(){
  const mn=stModeName;
  stModeName=function(mode,name){if(mode==='custom')return String(name||'').trim()||'내 테이블';if(mode==='dive')return '프리다이빙';return mn.apply(this,arguments);};
  const sl=stSessionLine;
  stSessionLine=function(s){if(s&&s.type==='dive')return `${diveDisc(s.disc)[1]} ${diveVal(s)}${s.place?' · '+s.place:''}`;return sl.apply(this,arguments);};
  const sh=stShortLine;
  stShortLine=function(s){if(s&&s.type==='dive')return `${diveLine(s)}${s.place?' · '+s.place:''}`;return sh.apply(this,arguments);};
  stDayText=function(ss){
    const sec=Math.max(0,...ss.filter(x=>x.type==='hold').map(x=>Number(x.holdSec)||0));
    const f=sec>0?`${String(Math.floor(sec/60)).padStart(2,'0')}분 ${String(sec%60).padStart(2,'0')}초`:'';
    return [stKindsText(ss),f,stDiveText(ss)].filter(Boolean).join(' | ');
  };
  /* 기록 상세: 다이빙 */
  const os=openStaticSession;
  openStaticSession=function(k,i){
    const r=os.apply(this,arguments);
    try{
      const s=stSessions(k)[i];if(!s||s.type!=='dive')return r;
      const d=parseDateKeyLocal(k),dd=diveDisc(s.disc),b=diveBest(s.disc);
      document.getElementById('staticSessionHead').textContent=`프리다이빙 · ${d.getMonth()+1}.${d.getDate()}`;
      let body=`<div class="stSumLine dvBig"><b>${s.disc}</b> ${diveVal(s)}${b&&b.id===s.id?'<span class="dvPB">PB</span>':''}</div><div class="stSumLine">${escapeLife(dd[1])}${s.place?' · '+escapeLife(s.place):''}</div>`;
      if(s.memo)body+=`<div class="stSumLine dvMemo">${escapeLife(s.memo)}</div>`;
      if(b&&b.id!==s.id)body+=`<div class="stSumLine dvMemo">개인 최고 ${diveVal(b)} · ${b.k.slice(2).replace(/-/g,'.')}</div>`;
      document.getElementById('staticSessionBody').innerHTML=body;
    }catch(e){}
    return r;
  };
  /* 메뉴에 '다이빙 기록 추가' */
  const om=openStaticMenu;
  
  /* 직접 기록: CO2 · O2 · 내 테이블 · 숨참기 · 다이빙 */
  const rm=stRenderManual;
  stRenderManual=function(){
    try{inner();}finally{
      const kinds=[['co2','CO2'],['o2','O2'],['custom','내 테이블'],['hold','숨참기'],['dive','다이빙']];
      document.getElementById('stManualKinds').innerHTML=kinds.map(x=>`<button type="button" class="${stManual.kind===x[0]?'on':''}" onclick="stSetManualKind('${x[0]}')">${x[1]}</button>`).join('');
      const head=document.querySelector('#stManualModal .lifeSheetHead b');if(head)head.textContent=stManual.kind==='dive'?'다이빙 기록 추가':'숨참기 기록 추가';
    }
  };
  function inner(){
    if(stManual.kind!=='dive'){
      if(stManual.kind!=='custom'){rm.apply(this,arguments);return;}
      /* 내 테이블: 만든 훈련 중에서 고르기 */
      const tabs=stTables(),b=document.getElementById('stManualBody');
      rm.apply(this,arguments);
      if(tabs.length&&b){
        if(!stManual.tableId||!tabs.some(t=>t.id===stManual.tableId))stManual.tableId=tabs[0].id;
        b.insertAdjacentHTML('afterbegin',`<div class="lifeField"><label>훈련</label><div class="dvChips">${tabs.map(t=>`<button type="button" class="${t.id===stManual.tableId?'on':''}" onclick="stManual.tableId='${t.id}';stRenderManual()">${escapeLife(t.name||'내 테이블')}</button>`).join('')}</div></div>`);
      }
      return;
    }
    if(!stManual.disc)stManual.disc='DYN';
    const dd=diveDisc(stManual.disc),best=diveBest(stManual.disc);
    const grp=(title,type)=>`<div class="dvGrp"><span>${title}</span><div class="dvChips">${DIVE_DISC.filter(d=>d[2]===type).map(d=>`<button type="button" class="${d[0]===stManual.disc?'on':''}" onclick="dvPick('${d[0]}')">${d[0]==='STA'?'STA':d[0]}</button>`).join('')}</div></div>`;
    const val=dd[2]==='time'
      ?`<div class="dvVal"><input id="dvMin" type="number" inputmode="numeric" min="0" max="20" placeholder="0" value="${stManual.min||''}"><span>분</span><input id="dvSec" type="number" inputmode="numeric" min="0" max="59" placeholder="0" value="${stManual.sec||''}"><span>초</span></div>`
      :`<div class="dvVal"><input id="dvM" type="number" inputmode="decimal" min="0" max="${dd[2]==='depth'?200:400}" step="0.5" placeholder="0" value="${stManual.m||''}"><span>m</span></div>`;
    document.getElementById('stManualBody').innerHTML=`
      <div class="lifeField"><label>종목</label>${grp('시간','time')}${grp('거리','m')}${grp('수심','depth')}<div class="dvName">${escapeLife(dd[1])}${best?` · 최고 ${diveVal(best)}`:''}</div></div>
      <div class="lifeField"><label>${dd[2]==='time'?'시간':dd[2]==='depth'?'깊이':'거리'}</label>${val}</div>
      <div class="lifeField"><label>장소 <span class="fieldHint">선택</span></label><input id="dvPlace" class="lifeInput" maxlength="30" placeholder="예: 잠실 수영장, 문섬" value="${escapeLife(stManual.place||'')}"></div>
      <div class="lifeField"><label>메모 <span class="fieldHint">선택</span></label><input id="dvMemo" class="lifeInput" maxlength="80" placeholder="컨디션, 이퀄라이징 등" value="${escapeLife(stManual.memo||'')}"></div>`;
  }
  const ss=saveStManual;
  saveStManual=function(){
    if(stManual.kind==='custom'){
      const t=stTables().find(x=>x.id===stManual.tableId);
      if(t){
        const k=lifeLogKey(),all=stAllLogs();
        const session={type:'custom',name:t.name||'',rows:[],done:1,total:1,maxHold:0,totalSec:0,manual:true,id:'st_'+Date.now(),at:new Date().toISOString()};
        (all[k]=Array.isArray(all[k])?all[k]:[]).push(session);
        try{localStorage.setItem(ST_LOG_KEY,JSON.stringify(all));}catch(e){}
        closeStManual();try{renderLifeCalendar();renderCalendarDetail(calendarSelectedKey);renderRecordDashboard();}catch(e){}
        appToast('기록했어요');return;
      }
    }
    if(stManual.kind!=='dive')return ss.apply(this,arguments);
    const dd=diveDisc(stManual.disc);let val=0;
    if(dd[2]==='time'){
      const m=Math.floor(Number(document.getElementById('dvMin')?.value)||0),sc=Math.floor(Number(document.getElementById('dvSec')?.value)||0);
      if(sc<0||sc>59||m<0){appAlert('분과 초를 확인해 주세요. (초는 0~59)');return;}
      val=m*60+sc;
    }else val=Math.round((Number(document.getElementById('dvM')?.value)||0)*10)/10;
    if(!(val>0)){appAlert(dd[2]==='time'?'시간을 입력해 주세요.':'몇 m인지 입력해 주세요.');return;}
    const ed=stManual.editing,k=ed?ed.k:lifeLogKey(),all=stAllLogs(),old=ed?(all[k]||[])[ed.i]:null,prev=diveBest(dd[0],old&&old.id);
    const session={type:'dive',disc:dd[0],val,place:String(document.getElementById('dvPlace')?.value||'').trim().slice(0,30),memo:String(document.getElementById('dvMemo')?.value||'').trim().slice(0,80),manual:true,id:old?old.id:'st_'+Date.now(),at:old?old.at:new Date().toISOString()};
    all[k]=Array.isArray(all[k])?all[k]:[];
    if(old)all[k][ed.i]=session;else all[k].push(session);
    try{localStorage.setItem(ST_LOG_KEY,JSON.stringify(all));}catch(e){appAlert('저장하지 못했어요.');return;}
    stManual.editing=null;
    stManual.last=dd[0];
    closeStManual();
    try{renderLifeCalendar();renderCalendarDetail(calendarSelectedKey);renderRecordDashboard();renderOneOffQuick();}catch(e){}
    appToast(!prev||val>Number(prev.val)?`${dd[0]} ${diveVal(session)} · 개인 최고 기록이에요!`:'기록했어요');
  };
  const om2=openStManual;
  openStManual=function(kind){
    if(kind==='dive'){stManual={kind:'dive',disc:(stManual&&stManual.last)||'DYN',last:stManual&&stManual.last};stRenderManual();document.getElementById('stManualModal').classList.remove('hide');return;}
    return om2.apply(this,arguments);
  };
})();
function dvKeep(){const g=id=>document.getElementById(id)?.value;stManual.place=g('dvPlace')||'';stManual.memo=g('dvMemo')||'';}
function dvPick(c){dvKeep();const was=diveDisc(stManual.disc)[2],now=diveDisc(c)[2];if(was!==now){stManual.m='';stManual.min='';stManual.sec='';}else{stManual.m=document.getElementById('dvM')?.value||'';stManual.min=document.getElementById('dvMin')?.value||'';stManual.sec=document.getElementById('dvSec')?.value||'';}stManual.disc=c;stRenderManual();}
(function(){
  const sk=stSetManualKind;
  stSetManualKind=function(k){if(stManual.kind==='dive')dvKeep();return sk.apply(this,arguments);};
})();

/* ===== 지난 날을 고칠 때 확실히 보이게 (2026-11-22)
   - 맨 위 날짜가 다른 색(코랄)으로 바뀌고, 맨 위 상자가 '11월 20일 금요일 · 지난 날 기록 고치는 중 · 오늘로'로 바뀜
   - '지금은 오전 · 다음 할 일'은 지난 날엔 맞지 않아서 숨김 ===== */
function tdIsPast(){try{return activeDateKey&&activeDateKey!==getLocalDateKey(new Date());}catch(e){return false;}}
function tdPastLabel(k){const d=parseDateKeyLocal(k);return `${d.getMonth()+1}월 ${d.getDate()}일 ${'일월화수목금토'[d.getDay()]}요일`;}
(function(){
  const g=renderTodayHero;
  renderTodayHero=function(){
    const r=g.apply(this,arguments);
    try{
      const past=tdIsPast();
      document.body.classList.toggle('tdPastMode',!!past);
      const el=document.getElementById('tdHero');if(!el||!past)return r;
      el.querySelector('.thRestTag')?.remove();
      const ic=el.querySelector('.thIco');if(ic)ic.innerHTML=appIconSvg('pencil');
      const hi=el.querySelector('.thHi');if(hi)hi.textContent=tdPastLabel(activeDateKey);
      const sum=el.querySelector('.thSum');
      if(sum){
        if(/아직 기록이 없어요/.test(sum.textContent))sum.textContent='이 날은 아직 기록이 없어요';
        else sum.textContent=sum.textContent.replace(/^오늘 /,'이 날 ');
        sum.insertAdjacentHTML('beforebegin',`<div class="thPastTag"><span>지난 날 기록을 고치는 중</span><button type="button" onclick="backToToday();lifeNavigate('today')">오늘로 ›</button></div>`);
      }
      const all=el.querySelector('.thAllBtn');if(all)all.textContent='이 날 루틴 모두 보기 ›';
    }catch(e){console.warn(e);}
    return r;
  };
  /* NOTE 아래 작은 설명 */
  const lg=renderLifeGuide;
  renderLifeGuide=function(){
    const r=lg.apply(this,arguments);
    try{const past=tdIsPast();document.body.classList.toggle('tdPastMode',!!past);
      document.querySelectorAll('#viewToday .secSub').forEach(s=>{if(s.textContent==='오늘 한 줄'||s.textContent==='이 날 한 줄')s.textContent=past?'이 날 한 줄':'오늘 한 줄';});document.querySelectorAll('#viewToday textarea').forEach(t=>{if(t.placeholder==='오늘의 한 줄'||t.placeholder==='이 날의 한 줄')t.placeholder=past?'이 날의 한 줄':'오늘의 한 줄';});}catch(e){}
    return r;
  };
})();

/* ===== 달력 아래 요약: '기록하기'와 '고치기'가 겹치지 않게 (2026-11-22)
   - 칸마다 연필 버튼(그 칸을 바로 고치는 화면으로). 칸 제목 줄을 눌러도 같음
   - 고칠 칸이 하나도 없는 날만 위에 '기록하기' ===== */
(function(){
  const det=renderCalendarDetail;
  renderCalendarDetail=function(){
    const r=det.apply(this,arguments);
    try{
      const root=document.getElementById('calendarDetail');if(!root)return r;
      const eds=[...root.querySelectorAll('[onclick*="calGoEdit("]')];
      eds.forEach(b=>{
        if(b.classList.contains('calEdIc'))return;
        b.classList.add('calEdIc');b.setAttribute('aria-label','고치기');b.innerHTML=appIconSvg('pencil');
        const row=b.parentElement;
        if(row&&!row.dataset.edRow){row.dataset.edRow='1';row.classList.add('calEdRow');row.addEventListener('click',e=>{if(e.target.closest('button,a,input'))return;b.click();});}
      });
      const top=[...document.querySelectorAll('#viewCalendar button')].find(b=>/openTodayForDate\(/.test(b.getAttribute('onclick')||''));
      if(top)top.hidden=eds.length>0;
    }catch(e){console.warn(e);}
    return r;
  };
})();

/* ===== 자정이 지나도 '오늘'이 맞게 (2026-11-23)
   앱을 켜 둔 채 날짜가 바뀌면 '오늘'이 어제로 남아 '오늘로'를 눌러도 어제로 가던 문제.
   앱으로 돌아올 때·1분마다 날짜를 확인해서, 오늘을 보고 있었다면 새 오늘로 넘어감 ===== */
function lgRefreshToday(){
  const t=getLocalDateKey(new Date());
  if(t===todayKey)return false;
  const wasToday=activeDateKey===todayKey;
  todayKey=t;
  try{const dp=document.getElementById('datePicker');if(dp){dp.max=t;if(wasToday)dp.value=t;}}catch(e){}
  try{const ti=document.getElementById('tdInput');if(ti)ti.max=t;}catch(e){}
  if(wasToday){try{backToToday();}catch(e){}}
  try{renderLifeGuide();}catch(e){}try{tdSync();}catch(e){}try{renderLifeCalendar();}catch(e){}
  return true;
}
(function(){
  const b=backToToday;backToToday=function(){lgRefreshToday();return b.apply(this,arguments);};
  const o=openTodayForDate;openTodayForDate=function(){lgRefreshToday();return o.apply(this,arguments);};
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')lgRefreshToday();});
  window.addEventListener('focus',lgRefreshToday);
  setInterval(lgRefreshToday,60000);
})();
/* 달력 '루틴으로 보기' 편집 버튼도 같은 연필 아이콘으로 */
(function(){try{const b=document.getElementById('calendarChipEditBtn');if(b){b.innerHTML=appIconSvg('pencil');b.setAttribute('aria-label','표시할 루틴 고르기');b.classList.add('calPenBtn');}}catch(e){}})();


/* ===== 누를 때 나오는 버튼 정리 (2026-11-23)
   원칙: 큰 버튼은 1개(지금 가장 할 법한 일), 나머지는 작은 글자, 지우는 일(체크 해제·삭제)은 맨 아래 작은 글자.
   맨 위에는 지금 기록을 한 줄로 보여줌(opts.summary).
   여러 기록 중 하나를 고르는 경우(목록)는 줄 목록으로 보여줌. ===== */
showRoutineActionSheet=function(title,actions,opts){
  opts=opts||{};actions=(actions||[]).filter(Boolean);
  const sheet=document.getElementById('routineActionSheet'),titleEl=document.getElementById('routineActionTitle'),box=document.getElementById('routineActionButtons');
  if(!sheet||!titleEl||!box)return;
  titleEl.textContent=title||'';
  box.innerHTML='';box.className='routineActionButtons rasNew';
  const run=a=>()=>{closeRoutineActionSheet();a.run();};
  const isItem=a=>a.kind==='item'||/^수정 · /.test(a.label||'');
  const listMode=opts.list||(!actions.some(a=>a.kind==='primary'||a.kind==='danger')&&actions.length>=2);
  if(opts.summary){const s=document.createElement('div');s.className='rasSum';s.textContent=opts.summary;box.appendChild(s);}
  const items=listMode?actions.filter(a=>a.kind!=='primary'&&a.kind!=='danger'):actions.filter(isItem);
  if(items.length){
    const l=document.createElement('div');l.className='rasList';
    items.forEach(a=>{const b=document.createElement('button');b.type='button';b.className='rasItem';
      b.innerHTML=`<span>${escapeLife(String(a.label||'').replace(/^수정 · /,''))}</span><i aria-hidden="true">›</i>`;b.onclick=run(a);l.appendChild(b);});
    box.appendChild(l);
  }
  const rest=actions.filter(a=>!items.includes(a));
  const prim=rest.find(a=>a.kind==='primary')||(!listMode&&rest.find(a=>a.kind!=='danger'));
  if(prim){const b=document.createElement('button');b.type='button';b.className='primary rasMain';b.textContent=prim.label;b.onclick=run(prim);box.appendChild(b);}
  const links=rest.filter(a=>a!==prim&&a.kind!=='danger'),dangers=rest.filter(a=>a.kind==='danger');
  if(links.length||dangers.length){
    const row=document.createElement('div');row.className='rasLinks';
    links.concat(dangers).forEach((a,i)=>{
      if(i)row.insertAdjacentHTML('beforeend','<i aria-hidden="true">·</i>');
      const b=document.createElement('button');b.type='button';b.textContent=a.label;b.className=a.kind==='danger'?'rasDanger':'';b.onclick=run(a);row.appendChild(b);
    });
    box.appendChild(row);
  }
  sheet.classList.remove('hide');
};
function rasIsReading(r){return !!r&&(r.id==='free_read'||String(r.name||'').trim()==='독서');}
function rasBooksOf(k){try{const rows=Array.isArray(loadReadingLogs()[k])?loadReadingLogs()[k]:[];return [...new Set(rows.map(x=>readingTitleOf(x.bookId)).filter(t=>t&&!/삭제된 책/.test(t)))].join(', ');}catch(e){return '';}}
/* 시간 루틴(독서 포함) */
openTimeRoutineActions=function(id){
  const r=loadLifeRoutines().find(x=>x.id===id);if(!r)return;
  if(isTimerRunningFor(id)){
    showRoutineActionSheet(r.name,[{label:'종료하고 기록',kind:'primary',run:()=>stopActivityTimer()},{label:'타이머 취소',kind:'danger',run:()=>cancelActivityTimer()}],{summary:'타이머가 돌아가는 중이에요'});
    return;
  }
  const log=getLifeDayLogs().find(x=>x.routineId===id),min=log?Number(log.duration)||0:0;
  if(!(min>0)){
    showRoutineActionSheet(r.name,[{label:'타이머 시작',kind:'primary',run:()=>startActivityTimer(id)},{label:'시간 직접 입력',run:()=>setRoutineMinutes(id,'replace')}]);
    return;
  }
  const k=lifeLogKey(),books=rasIsReading(r)?rasBooksOf(k):'';
  const acts=[{label:'타이머 이어서',kind:'primary',run:()=>startActivityTimer(id)},{label:'고치기',run:()=>rasEditTime(id)}];
  acts.push({label:'체크 해제',kind:'danger',run:()=>clearRoutineTimeRecord(id)});
  showRoutineActionSheet(r.name,acts,{summary:`${lifeLogKey()===getLocalDateKey(new Date())?'오늘':'이 날'} ${formatDurationMin(min)}${books?' · '+books:''}`});
};
/* '고치기': 시간 한 칸 + 빠른 더하기, 독서면 책별 기록으로 가는 줄 */
let rasEditId=null;
function rasEditTime(id){
  rasEditId=id;setRoutineMinutes(id,'replace');
  setTimeout(()=>{
    try{
      const sheet=document.getElementById('routineInputSheet');if(!sheet||sheet.classList.contains('hide'))return;
      sheet.querySelector('.rasQuick')?.remove();
      const inp=sheet.querySelector('input[type="number"],input[inputmode="numeric"],input[inputmode="decimal"]');if(!inp)return;
      const r=loadLifeRoutines().find(x=>x.id===id);
      const w=document.createElement('div');w.className='rasQuick';
      w.innerHTML=[10,30,60].map(n=>`<button type="button" data-n="${n}">+${n}분</button>`).join('')+(rasIsReading(r)?`<button type="button" class="rasBook">책별 기록 ›</button>`:'');
      w.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{inp.value=String((Number(inp.value)||0)+Number(b.dataset.n));inp.dispatchEvent(new Event('input',{bubbles:true}));});
      const bk=w.querySelector('.rasBook');if(bk)bk.onclick=()=>{try{closeRoutineInputSheet();}catch(e){}openReadingEntries(lifeLogKey());};
      document.getElementById('routineInputWrap')?.appendChild(w);
    }catch(e){}
  },60);
}
openRunningTimerActions=function(){
  const t=loadActivityTimer();if(!t||!t.startedAt)return;
  const r=loadLifeRoutines().find(x=>x.id===t.routineId);
  showRoutineActionSheet(r?.name||'진행 중인 활동',[{label:'종료하고 기록',kind:'primary',run:()=>stopActivityTimer()},{label:'타이머 취소',kind:'danger',run:()=>cancelActivityTimer()}],{summary:'타이머가 돌아가는 중이에요'});
};
/* 자유 기록·식사 */
(function(){
  const base=openFreeRoutineActions;
  openFreeRoutineActions=function(id){
    const r=loadLifeRoutines().find(x=>x.id===id);
    const log=getLifeDayLogs().find(x=>x.routineId===id);
    if(!r||!log)return base.apply(this,arguments);
    const ents=freeLogEntries(log),sum=ents.length?(ents.length>1?`${ents[0]} 외 ${ents.length-1}개`:ents[0]):'';
    if(isMealFreeRoutine(r)){
      showRoutineActionSheet(r.name,[{label:'고치기',kind:'primary',run:()=>recordFreeRoutine(id)},{label:'체크 해제',kind:'danger',run:()=>clearFreeRoutineRecord(id)}],{summary:[sum,log.place].filter(Boolean).join(' · ')});
      return;
    }
    showRoutineActionSheet(r.name,[
      {label:'기록 추가',kind:'primary',run:()=>addFreeEntry(id)},
      {label:'고치기',run:()=>ents.length>1?pickFreeEntryToEdit(id):recordFreeRoutine(id)},
      {label:'체크 해제',kind:'danger',run:()=>clearFreeRoutineRecord(id)}],{summary:sum});
  };
})();
/* 여러 개 기록하는 QUICK LOG: 오늘 기록 목록 + [추가] */
(function(){
  const sr=showRoutineActionSheet;
  showRoutineActionSheet=function(title,actions,opts){
    try{
      /* 데일리케어 숫자: [더하기] · 오늘 값 고치기 */
      if(!opts&&Array.isArray(actions)&&actions.some(a=>a.label==='오늘 기록 수정')){
        const m=/^(.*) · 오늘 (.+)$/.exec(String(title||''));
        actions=actions.map(a=>a.label==='오늘 기록 수정'?Object.assign({},a,{label:'오늘 값 고치기',kind:undefined}):/더하기/.test(a.label)?Object.assign({},a,{label:'더하기',kind:'primary'}):a);
        if(m){title=m[1];opts={summary:'오늘 '+m[2]};}else opts={};
        /* 더하기 아래에 '고치기 · 삭제', 그 아래 취소 (2026-11-24) */
        actions=actions.map(a=>a.label==='오늘 값 고치기'?Object.assign({},a,{label:'고치기'}):a);
        try{const nm=String(title||'').replace(/⟪[a-z0-9_]+⟫\s*/g,'').trim();const d=loadDailyCareDefinitions().find(x=>String(x.name||'').trim()===nm&&x.type==='numeric');
          if(d)actions.push({label:'삭제',kind:'danger',run:async()=>{await dcClearNumeric(d.id);try{renderOneOffQuick();renderOneOffTodayLogs();renderLifeGuide();}catch(e){}}});}catch(e){}
      }
      if(!opts&&Array.isArray(actions)&&actions.some(a=>/^수정 · /.test(a.label||''))){
        actions=actions.map(a=>a.kind==='primary'&&/새 기록 추가/.test(a.label)?Object.assign({},a,{label:'추가'}):a);
        title=String(title||'').replace(/ · 오늘$/,'');
        opts={summary:'오늘 남긴 기록'};
      }
    }catch(e){}
    return sr.call(this,title,actions,opts);
  };
})();

/* ===== 프리다이빙 (2026-11-23): 이름 정리 · 메뉴 2개로 ===== */
(function(){
  try{
    const defs=loadOneOffDefinitions();let ch=false;
    defs.forEach(d=>{if(d&&d.type==='static'&&String(d.name||'').trim()==='숨참기'){d.name='프리다이빙';ch=true;}});
    if(ch){saveOneOffDefinitions(defs);try{renderOneOffQuick();renderOneOffSettings();}catch(e){}}
  }catch(e){}
  openStaticMenu=function(){
    const k=lifeLogKey(),ss=stSessions(k);
    const acts=[{label:'훈련 시작',kind:'primary',run:()=>openStatic()},{label:'기록 추가',run:()=>openStManual(stManual&&stManual.last?'dive':'co2')}];
    if(ss.length)acts.push({label:`기록 보기 · ${ss.length}`,run:()=>openStLog()});
    showRoutineActionSheet('프리다이빙',acts,{summary:ss.length?stDayText(ss):''});
  };
  /* 기록 추가 화면 위쪽: [훈련 | 다이빙] → 훈련이면 CO2 · O2 · 내 테이블 · 숨참기 */
  const rm=stRenderManual;
  stRenderManual=function(){
    const r=rm.apply(this,arguments);
    try{
      const dive=stManual.kind==='dive';
      const top=`<div class="stTop2"><button type="button" class="${dive?'':'on'}" onclick="stSetManualKind(stManual.kind==='dive'?(stManual.lastTrain||'co2'):stManual.kind)">훈련</button><button type="button" class="${dive?'on':''}" onclick="if(stManual.kind!=='dive')stManual.lastTrain=stManual.kind;stSetManualKind('dive')">다이빙</button></div>`;
      const sub=dive?'':`<div class="stSub2">${[['co2','CO2'],['o2','O2'],['custom','내 테이블'],['hold','숨참기']].map(x=>`<button type="button" class="${stManual.kind===x[0]?'on':''}" onclick="stSetManualKind('${x[0]}')">${x[1]}</button>`).join('')}</div>`;
      const el=document.getElementById('stManualKinds');if(el){el.innerHTML=top+sub;el.classList.add('stKinds2');el.hidden=!!stManual.editing;}
      const head=document.querySelector('#stManualModal .lifeSheetHead b');if(head)head.textContent=stManual.editing?`다이빙 기록 고치기 · ${String(stManual.editing.k).slice(5).replace('-','.')}`:'프리다이빙 기록 추가';
    }catch(e){}
    return r;
  };
  /* 달력·기록 보기 제목 */
  const det=renderCalendarDetail;
  renderCalendarDetail=function(){
    const r=det.apply(this,arguments);
    try{document.querySelectorAll('#calendarDetail .stCalRow .rc-routine-name').forEach(n=>{if(n.textContent==='숨참기')n.textContent='프리다이빙';});}catch(e){}
    return r;
  };
  const sr=showRoutineActionSheet;
  showRoutineActionSheet=function(title,a,o){if(title==='숨참기 · 훈련 기록')title='프리다이빙 · 기록';return sr.call(this,title,a,o);};
})();


/* ===== 기록을 다른 날로 옮기기 · 다이빙 기록 고치기 (2026-11-23)
   - 루틴 기록(시간·메모·식사): '고치기' 화면 아래 '다른 날로 옮기기'
   - 체크 루틴: 달력에서 그 기록을 누르면 '다른 날로 옮기기'
   - 간식·QUICK LOG 기록: 고치는 화면 아래 '다른 날로 옮기기'
   - 프리다이빙 기록: 기록 상세에서 '고치기'(다이빙) · '다른 날로 옮기기'
   데일리케어 숫자(물·단백질 등)는 하루 합계라 옮기지 않고, 시간 기록(수면 등)은 기록 날짜를 골라 저장 ===== */
function lgMD(k){const p=String(k||'').split('-');return p.length===3?`${+p[1]}.${+p[2]}`:k;}
function lgPickDate(title,cur){
  return new Promise(res=>{
    document.getElementById('lgDatePick')?.remove();
    const t=getLocalDateKey(new Date());
    const o=document.createElement('div');o.id='lgDatePick';o.className='routineActionOverlay';
    o.innerHTML=`<div class="routineActionCard"><div class="routineActionTitle">${escapeLife(title||'어느 날로 옮길까요?')}</div>
      <div class="lgdpRow"><input type="date" id="lgdpIn" value="${cur||t}" max="${t}"></div>
      <div class="lgdpQuick"><button type="button" data-d="-1">어제</button><button type="button" data-d="1">다음 날</button><button type="button" data-d="0">오늘</button></div>
      <div class="routineInputActions"><button type="button" data-x="0">취소</button><button type="button" class="primary" data-x="1">옮기기</button></div></div>`;
    const done=v=>{o.remove();res(v);};
    o.addEventListener('click',e=>{if(e.target===o)done(null);});
    o.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const n=Number(b.dataset.d),i=o.querySelector('#lgdpIn');i.value=n===0?t:periodAddDays(cur||t,n);if(i.value>t)i.value=t;});
    o.querySelector('[data-x="0"]').onclick=()=>done(null);
    o.querySelector('[data-x="1"]').onclick=()=>{const v=o.querySelector('#lgdpIn').value;if(!v)return;if(v>t){appAlert('미래 날짜로는 옮길 수 없어요.');return;}done(v);};
    document.body.appendChild(o);
  });
}
function lgAfterMove(){
  try{renderLifeGuide();}catch(e){}try{renderLifeCalendar();}catch(e){}try{renderCalendarDetail(calendarSelectedKey);}catch(e){}
  try{renderRecordDashboard();}catch(e){}try{update();}catch(e){}try{oneOffLogsRefresh();}catch(e){}try{renderTodayHero();}catch(e){}
}
/* 루틴 기록 옮기기 */
function lgMoveLifeLog(from,id,to){
  if(!from||!to||from===to)return false;
  const all=loadLifeLogs(),src=Array.isArray(all[from])?all[from]:[],i=src.findIndex(x=>x&&x.routineId===id);
  if(i<0)return false;
  const log=src[i],r=loadLifeRoutines().find(x=>x.id===id),meal=isMealFreeRoutine(r);
  const dst=Array.isArray(all[to])?all[to]:[],ex=dst.find(x=>x&&x.routineId===id);
  if(ex&&meal){appAlert(`${lgMD(to)}에 이미 ${r?r.name:'이 식사'} 기록이 있어요.\n그 기록을 먼저 지우고 옮겨 주세요.`);return false;}
  if(meal)try{mealAdjustAll(from,log,-1);}catch(e){}
  src.splice(i,1);if(src.length)all[from]=src;else delete all[from];
  if(ex){
    if(Number(log.duration)>0)ex.duration=(Number(ex.duration)||0)+Number(log.duration);
    const ents=freeLogEntries(ex).concat(freeLogEntries(log));
    if(ents.length){ex.memo=ents[0];if(ents.length>1)ex.extra=ents.slice(1);else delete ex.extra;}
    ex.completed=true;
  }else{dst.push(log);all[to]=dst;}
  saveLifeLogs(all);
  if(meal)try{mealAdjustAll(to,log,1);}catch(e){}
  if(rasIsReading(r)){try{const rl=loadReadingLogs();if(Array.isArray(rl[from])&&rl[from].length){rl[to]=(Array.isArray(rl[to])?rl[to]:[]).concat(rl[from]);delete rl[from];saveReadingLogs(rl);}}catch(e){}}
  return true;
}
async function lgMoveRoutine(from,id){
  const r=loadLifeRoutines().find(x=>x.id===id);
  const to=await lgPickDate(`${r?r.name:'기록'} · ${lgMD(from)} 기록을 어느 날로 옮길까요?`,from);
  if(!to||to===from)return;
  if(lgMoveLifeLog(from,id,to)){lgAfterMove();appToast(`${lgMD(to)}로 옮겼어요`);}
}
/* 고치는 화면 아래 '날짜 · 다른 날로 옮기기' */
(function(){
  const op=openRoutineInputSheet;
  openRoutineInputSheet=function(ctx){
    const r=op.apply(this,arguments);
    try{
      const sheet=document.getElementById('routineInputSheet');sheet.querySelector('.lgMoveRow')?.remove();
      const c=ctx||{},k=c.dateKey||lifeLogKey();let can=false,run=null;
      if(c.mode==='snack'&&c.index!==null&&c.index!==undefined){can=true;run=()=>lgMoveSnack(k,c.index);}
      else if((c.mode==='free'||c.mode==='time')&&c.id&&c.freeMode!=='add'){
        const has=(loadLifeLogs()[k]||[]).some(x=>x&&x.routineId===c.id);
        if(has){can=true;run=()=>lgMoveRoutine(k,c.id);}
      }
      if(can){
        const row=document.createElement('div');row.className='lgMoveRow';
        row.innerHTML=`<span>${lgMD(k)} 기록</span><button type="button">다른 날로 옮기기</button>`;
        row.querySelector('button').onclick=()=>{try{closeRoutineInputSheet();}catch(e){}run();};
        sheet.querySelector('.routineInputActions')?.before(row);
      }
    }catch(e){}
    return r;
  };
})();
async function lgMoveSnack(from,idx){
  const to=await lgPickDate('어느 날로 옮길까요?',from);if(!to||to===from)return;
  const all=loadSnackRecords(),src=all[from]||[],x=src[idx];if(!x)return;
  src.splice(idx,1);if(src.length)all[from]=src;else delete all[from];
  (all[to]=Array.isArray(all[to])?all[to]:[]).push(x);
  try{saveSnackRecords(all);}catch(e){appAlert('저장하지 못했어요.');return;}
  lgAfterMove();appToast(`${lgMD(to)}로 옮겼어요`);
}
/* 달력: 체크 루틴 기록 시트에 '다른 날로 옮기기' · 자유 기록 시트에도 */
(function(){
  const sr=showRoutineActionSheet;
  showRoutineActionSheet=function(title,actions,opts){
    try{
      const ck=(actions||[]).find(a=>a&&a.label==='체크 해제'&&/removeCalendarCheckRecord\((.*?),(.*?)\)/.test(String(a.run)));
      if(ck&&window.__lgCalMove){const m=window.__lgCalMove;actions=[{label:'다른 날로 옮기기',run:()=>lgMoveRoutine(m.k,m.id)}].concat(actions);}
    }catch(e){}
    return sr.call(this,title,actions,opts);
  };
  if(typeof editCalendarRoutineRecord==='function'){
    const ec=editCalendarRoutineRecord;
    editCalendarRoutineRecord=function(k,id){window.__lgCalMove={k,id};try{return ec.apply(this,arguments);}finally{setTimeout(()=>{window.__lgCalMove=null;},0);}};
  }
  if(typeof editCalendarFreeEntry==='function'){
    const ef=editCalendarFreeEntry;
    editCalendarFreeEntry=function(k,id){
      const o=showRoutineActionSheet;
      showRoutineActionSheet=function(t,a,op){showRoutineActionSheet=o;return o.call(this,t,(a||[]).concat([{label:'다른 날로 옮기기',run:()=>lgMoveRoutine(k,id)}]),op);};
      try{return ef.apply(this,arguments);}finally{showRoutineActionSheet=o;}
    };
  }
})();
/* QUICK LOG 기록 */
(function(){
  const op=openOneOffLog;
  openOneOffLog=function(defId,idx,dateKey){
    const r=op.apply(this,arguments);
    try{
      const m=document.getElementById('oneOffLogModal');m.querySelector('.lgMoveRow')?.remove();
      if(olCtx&&olCtx.idx!=null){
        const row=document.createElement('div');row.className='lgMoveRow';
        row.innerHTML=`<span>${lgMD(olCtx.k)} 기록</span><button type="button">다른 날로 옮기기</button>`;
        row.querySelector('button').onclick=async()=>{
          const c=olCtx;if(!c)return;const to=await lgPickDate('어느 날로 옮길까요?',c.k);if(!to||to===c.k)return;
          const all=loadOneOffLogs(),src=all[c.k]||[],x=src[c.idx];if(!x)return;
          src.splice(c.idx,1);if(src.length)all[c.k]=src;else delete all[c.k];
          (all[to]=Array.isArray(all[to])?all[to]:[]).push(x);
          if(!saveOneOffLogs(all))return;closeOneOffLog();lgAfterMove();appToast(`${lgMD(to)}로 옮겼어요`);
        };
        m.querySelector('.lifeActions')?.before(row);
      }
    }catch(e){}
    return r;
  };
})();
/* 프리다이빙 기록 상세: 고치기 · 다른 날로 옮기기 */
(function(){
  const os=openStaticSession;
  openStaticSession=function(k,i){
    const r=os.apply(this,arguments);
    try{
      const s=stSessions(k)[i];const m=document.getElementById('staticSessionModal');m.querySelector('.lgMoveRow')?.remove();
      const head=document.getElementById('staticSessionHead');if(head)head.textContent=head.textContent.replace(/^숨참기/,'프리다이빙');
      if(!s)return r;
      const row=document.createElement('div');row.className='lgMoveRow';
      row.innerHTML=`<span>${lgMD(k)} 기록</span>${s.type==='dive'?'<button type="button" data-a="edit">고치기</button><i>·</i>':''}<button type="button" data-a="move">다른 날로 옮기기</button>`;
      row.querySelector('[data-a="move"]').onclick=async()=>{
        const to=await lgPickDate('어느 날로 옮길까요?',k);if(!to||to===k)return;
        const all=stAllLogs(),src=all[k]||[],x=src[i];if(!x)return;
        src.splice(i,1);if(src.length)all[k]=src;else delete all[k];
        (all[to]=Array.isArray(all[to])?all[to]:[]).push(x);
        try{localStorage.setItem(ST_LOG_KEY,JSON.stringify(all));}catch(e){appAlert('저장하지 못했어요.');return;}
        closeStaticSession();lgAfterMove();appToast(`${lgMD(to)}로 옮겼어요`);
      };
      const ed=row.querySelector('[data-a="edit"]');
      if(ed)ed.onclick=()=>{
        closeStaticSession();
        stManual={kind:'dive',disc:s.disc,last:s.disc,place:s.place||'',memo:s.memo||'',editing:{k,i}};
        const dd=diveDisc(s.disc);if(dd[2]==='time'){stManual.min=String(Math.floor(s.val/60));stManual.sec=String(s.val%60);}else stManual.m=String(s.val);
        stRenderManual();document.getElementById('stManualModal').classList.remove('hide');
        const h=document.querySelector('#stManualModal .lifeSheetHead b');if(h)h.textContent=`다이빙 기록 고치기 · ${lgMD(k)}`;
      };
      m.querySelector('.lifeActions')?.before(row);
    }catch(e){}
    return r;
  };
  const cm=closeStManual;
  closeStManual=function(){const r=cm.apply(this,arguments);try{if(stManual&&stManual.editing&&document.getElementById('stManualModal').classList.contains('hide'))stManual.editing=null;}catch(e){}return r;};
})();


/* ===== 프로젝트 새창 (2026-11-23)
   프로젝트를 누르면 팝업 편집창 대신 전체 화면으로 열림: 할 일을 보면서 바로 체크, 바로 추가(앞에 '11.30'을 쓰면 마감일).
   이름·기간·순서·메모 같은 큰 수정은 오른쪽 위 연필 → 편집창. 새 프로젝트는 처음부터 편집창. ===== */
let pjvId=null,pjvShowDone=false,pjvHist=null;
function pjvScreen(){
  let o=document.getElementById('pjView');
  if(!o){
    o=document.createElement('div');o.id='pjView';o.className='tdsScreen pjViewScreen hide';
    o.innerHTML=`<div class="tdsTop"><button type="button" class="tdsBack" aria-label="닫기" onclick="pjvClose()">‹</button><div class="tdsTT"><b id="pjvTitle"></b><small id="pjvSub"></small></div><div class="tdsTopAct"><button type="button" class="pjvEdit" aria-label="프로젝트 편집" onclick="pjvEdit()">${appIconSvg('pencil')}</button></div></div><div id="pjvBody" class="pjvBody"></div>`;
    document.body.appendChild(o);
    window.addEventListener('popstate',()=>{if(pjvId&&!(history.state&&history.state.__pj)){pjvHist=null;pjvClose(true);}});
  }
  return o;
}
function pjvOpen(id){
  const p=pjLoad().find(x=>x.id===id);if(!p)return;
  pjvId=id;pjvShowDone=false;
  const o=pjvScreen();const was=o.classList.contains('hide');
  pjvRender();o.classList.remove('hide');o.scrollTop=0;document.body.classList.add('tdsOn');
  if(was){pjvHist='pj_'+Date.now();try{history.pushState({...history.state,__pj:pjvHist},'',location.href);}catch(e){}}
}
function pjvClose(fromPop){
  const o=document.getElementById('pjView');if(!o)return;
  o.classList.add('hide');pjvId=null;
  if(!document.querySelector('.tdsScreen:not(.hide)'))document.body.classList.remove('tdsOn');
  if(!fromPop&&pjvHist&&history.state&&history.state.__pj===pjvHist){pjvHist=null;try{history.back();}catch(e){}}
  try{renderProjects();}catch(e){}
}
function pjvEdit(){if(pjvId)pjEditOrig(pjvId);}
function pjvDueChip(due,done){
  if(!due)return '';const n=pjDays(due),md=due.slice(5).replace('-','.');
  const cls=done?'':n<0?' over':n<=2?' soon':'';
  const tx=done?md:n===0?'오늘':n<0?`${md} 지남`:n<=7?`D-${n}`:md;
  return `<span class="pjvDue${cls}">${tx}</span>`;
}
function pjvRender(){
  const p=pjLoad().find(x=>x.id===pjvId);if(!p){pjvClose();return;}
  const ts=p.tasks||[],done=ts.filter(t=>t.done),todo=ts.filter(t=>!t.done);
  const st=(PJ_STATUS.find(x=>x[0]===p.status)||[,''])[1];
  document.getElementById('pjvTitle').textContent=p.name||'프로젝트';
  const range=[p.start?p.start.slice(5).replace('-','.'):'',p.due?p.due.slice(5).replace('-','.'):''].filter(Boolean).join(' – ');
  document.getElementById('pjvSub').textContent=[st,range,pjDueLabel(p.due)].filter(Boolean).join(' · ');
  const order=todo.map((t,i)=>[t,i]).sort((a,b)=>{const x=a[0].due||'9999',y=b[0].due||'9999';return x<y?-1:x>y?1:a[1]-b[1];}).map(x=>x[0]);
  const pct=ts.length?Math.round(done.length/ts.length*100):0;
  const row=t=>`<div class="pjvRow${t.done?' done':''}"><button type="button" class="pjvChk" aria-label="${t.done?'완료 취소':'완료'}" onclick="pjvToggle('${t.id}')">${t.done?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12.5l4 4 8-9"/></svg>':''}</button><span class="pjvTx">${escapeLife(t.text)}</span>${pjvDueChip(t.due,t.done)}</div>`;
  let h=`<div class="pjvCard"><div class="pjvProg"><div class="pjBar"><i style="width:${pct}%"></i></div><span>${done.length}/${ts.length}</span></div>`;
  h+=order.length?`<div class="pjvList">${order.map(row).join('')}</div>`:`<div class="pjvEmpty">${ts.length?'할 일을 모두 마쳤어요':'아직 할 일이 없어요'}</div>`;
  h+=`<div class="pjvAdd"><input id="pjvNew" maxlength="80" placeholder="할 일 추가 · 예: 11.30 포스터 완성" onkeydown="if(event.key==='Enter'){event.preventDefault();pjvAdd();}"><button type="button" aria-label="추가" onclick="pjvAdd()">＋</button></div></div>`;
  if(done.length)h+=`<button type="button" class="pjvDoneTgl" onclick="pjvShowDone=!pjvShowDone;pjvRender()">마친 일 ${done.length}개 ${pjvShowDone?'접기':'보기'}</button>${pjvShowDone?`<div class="pjvCard pjvDoneList">${done.map(row).join('')}</div>`:''}`;
  if(String(p.note||'').trim())h+=`<div class="pjvNote"><b>메모</b><p>${escapeLife(p.note)}</p></div>`;
  document.getElementById('pjvBody').innerHTML=h;
}
function pjvToggle(tid){
  const list=pjLoad(),p=list.find(x=>x.id===pjvId);if(!p)return;const t=(p.tasks||[]).find(x=>x.id===tid);if(!t)return;
  if(!t.done){
    const el=[...document.querySelectorAll('#pjvBody .pjvRow')].find(r=>r.querySelector(`[onclick="pjvToggle('${tid}')"]`));
    if(el){el.classList.add('done','pjvJust');setTimeout(()=>pjToggle(pjvId,tid),380);return;}
  }
  pjToggle(pjvId,tid);
}
function pjvAdd(){
  const inp=document.getElementById('pjvNew');let v=String(inp?.value||'').trim();if(!v)return;
  const list=pjLoad(),p=list.find(x=>x.id===pjvId);if(!p)return;
  let due='';const m=v.match(/^(?:(\d{4})[./-])?(\d{1,2})(?:[./-]|월\s*)(\d{1,2})일?\s+(.+)$/);
  if(m){const y=m[1]||(p.due||p.start||getLocalDateKey(new Date())).slice(0,4),mo=String(m[2]).padStart(2,'0'),d=String(m[3]).padStart(2,'0');if(+mo>=1&&+mo<=12&&+d>=1&&+d<=31){due=`${y}-${mo}-${d}`;v=m[4].trim();}}
  (p.tasks=p.tasks||[]).push({id:'t'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),text:v,done:false,...(due?{due}:{})});
  if(p.status==='done')p.status='active',delete p.doneAt;
  if(!pjStore(list))return;
  renderProjects();pjvRender();
  setTimeout(()=>document.getElementById('pjvNew')?.focus(),30);
}
const pjEditOrig=openProject;
(function(){
  openProject=function(id){if(id&&pjLoad().some(x=>x.id===id)){document.getElementById('projectManageModal')?.classList.add('hide');return pjvOpen(id);}return pjEditOrig.apply(this,arguments);};
  const tg=pjToggle;pjToggle=function(){const r=tg.apply(this,arguments);try{if(pjvId)pjvRender();}catch(e){}return r;};
  const sv=pjSave;pjSave=function(){const id=pjDraft&&pjDraft.id;const r=sv.apply(this,arguments);try{if(pjvId&&pjvId===id)pjvRender();}catch(e){}return r;};
  const dl=pjDelete;pjDelete=async function(){const id=pjDraft&&pjDraft.id;const r=await dl.apply(this,arguments);try{if(pjvId===id&&!pjLoad().some(x=>x.id===id))pjvClose();}catch(e){}return r;};
})();

/* 프로젝트 편집창 아래: [복제 · 삭제]는 작은 글자, 저장만 크게 (2026-11-23) */
(function(){
  try{
    const acts=document.querySelector('#projectModal .lifeActions');if(!acts||acts.querySelector('.pjFootLinks'))return;
    const del=document.getElementById('pjDel'),cancel=[...acts.querySelectorAll('button')].find(b=>/closeProject/.test(b.getAttribute('onclick')||''));
    if(cancel)cancel.classList.add('pjCancelBtn');
    const links=document.createElement('div');links.className='pjFootLinks';
    const dup=document.createElement('button');dup.type='button';dup.id='pjDupLink';dup.textContent='복제';dup.onclick=()=>pjDuplicate();
    links.appendChild(dup);if(del)links.appendChild(del);
    acts.prepend(links);
    document.getElementById('pjDupBtn')?.classList.add('pjDupTop');
  }catch(e){console.warn(e);}
})();

/* ===== 독서 타이머를 끝낼 때 책 고르기 (2026-11-23)
   '읽고있어' 책만 보여서 다른 상태의 책은 연결할 수 없던 문제 → 직접 입력할 때와 같은 책 목록(읽는 중인 책 먼저) ===== */

(function(){try{const b=document.querySelector('#readingBookModal .modalHead button');if(b){b.className='lifeClose';b.setAttribute('aria-label','닫기');b.textContent='×';}}catch(e){}})();

/* ===== FREE TIME · QUICK LOG 같은 모양으로 (2026-11-23)
   - 오늘 한 항목은 칸 색이 바뀜(두 곳 모두)
   - 오늘 남긴 기록은 칸 아래 캡슐로(두 곳 모두). 캡슐을 누르면 그 기록으로
   - 최근 7일 요약은 색 점 + 이름 ===== */
function qlTodayCount(btn,k){
  const oc=btn.getAttribute('onclick')||'';
  try{
    if(/openSnackRecord\(/.test(oc))return {n:(loadSnackRecords()[k]||[]).length};
    const m=/openOneOffQuick\('([^']+)'\)/.exec(oc);if(!m)return {n:0};
    const id=m[1],d=loadOneOffDefinitions().find(x=>x.id===id);if(!d)return {n:0};
    if(d.type==='static')return {n:stSessions(k).length};
    if(d.type==='numeric'){const v=dailyCareNumericValue(k,id);if(v===null||v===undefined||!(Number(v)>0))return {n:0};const def=normalizeDailyCareDefinition(dailyCareDef(id)||d);return {n:1,t:`${formatDailyCareNumber(v)}${def.unit||''}`};}
    return {n:oneOffLogsOn(k,id).length};
  }catch(e){return {n:0};}
}
function qlMarkDone(){
  const row=document.getElementById('oneOffQuickRow');if(!row)return;const k=lifeLogKey();
  row.querySelectorAll('.snackQuickBtn').forEach(b=>{
    b.querySelector('.qMeta')?.remove();
    const c=qlTodayCount(b,k),on=c.n>0;b.classList.toggle('qlDone',on);
    if(on)b.insertAdjacentHTML('beforeend',`<span class="qMeta">${escapeLife(c.t||(c.n>1?c.n+'개':'오늘'))}</span>`);
  });
}
function ftTodayChips(){
  document.querySelectorAll('.freeGrid').forEach(grid=>{
    const sec=grid.closest('section')||grid.parentElement;sec.querySelector('.ftTodayLogs')?.remove();
    const k=lifeLogKey(),logs=(loadLifeLogs()[k]||[]);const rs=loadLifeRoutines();
    const chips=[];
    [...grid.querySelectorAll('.freeChipWrap')].forEach(w=>{
      const id=w.dataset.routineId,r=rs.find(x=>x.id===id),log=logs.find(x=>x&&x.routineId===id);if(!r||!log)return;
      let t='';
      if(Number(log.duration)>0){t=formatDurationMin(Number(log.duration));if(rasIsReading(r)){const bk=rasBooksOf(k);if(bk)t+=' · '+bk;}}
      const ents=freeLogEntries(log);if(ents.length)t=t?t+' · '+ents[0]:ents[0];
      if(!t)t='했어요';
      chips.push(`<button type="button" class="olChip" onclick="handleRoutineRowTap(null,'${id}')">${escapeLife([r.icon,r.name].filter(Boolean).join(' '))}<span>${escapeLife(t)}</span></button>`);
    });
    if(chips.length)grid.insertAdjacentHTML('afterend',`<div class="oneOffTodayLogs ftTodayLogs">${chips.join('')}</div>`);
    const ftl=sec.querySelector('.ftTodayLogs');if(ftl)try{qlWatch(ftl);}catch(e){}
  });
}
(function(){
  const lg=renderLifeGuide;
  renderLifeGuide=function(){const r=lg.apply(this,arguments);try{ftTodayChips();qlMarkDone();}catch(e){}return r;};
  const q=renderOneOffQuick;
  renderOneOffQuick=function(){const r=q.apply(this,arguments);try{qlMarkDone();}catch(e){}return r;};
  const tl=renderOneOffTodayLogs;
  renderOneOffTodayLogs=function(){const r=tl.apply(this,arguments);try{qlMarkDone();}catch(e){}return r;};
  try{ftTodayChips();qlMarkDone();}catch(e){}
})();

/* ===== 안드로이드 앱 전용 (2026-11-23): 알림바에서 누른 '기록'·'취소'를 그 시각으로 처리
   앱을 열지 않고 눌러도 폰이 누른 시각을 기억해 두고, 앱이 열려 있으면 바로·아니면 다음에 열 때 반영 ===== */
function lgAt(ts,fn){
  const R=Date;if(!(ts>0))return fn();
  class F extends R{constructor(...a){if(a.length)super(...a);else super(ts);}static now(){return ts;}}
  window.Date=F;try{return fn();}finally{window.Date=R;}
}
(function(){
  const N=()=>window.LogonlyNotify;
  function run(){
    try{
      const n=N();if(!n||!n.takePending)return;
      let arr=[];try{arr=JSON.parse(n.takePending()||'[]');}catch(e){}
      if(!Array.isArray(arr)||!arr.length)return;
      arr.forEach(x=>{
        try{
          const slot=String(x.slot||'routine'),a=x.a,at=Number(x.at)||Date.now();
          if(a==='rcheck'){try{lgWidgetCheck(slot,x.date,at);}catch(e){}return;}
          if(a==='rcount'){try{lgWidgetCount(slot,x.date,at);}catch(e){}return;}
          if(a==='dcadd'){try{lgWidgetDcAdd(slot,x.v,x.date,at);}catch(e){}return;}
          if(a==='tstart'){try{lgWidgetStart(slot,at);}catch(e){}return;}
          if(slot.startsWith('care:')){
            if(a==='stop')lgAt(at,()=>window.lgCareAction&&lgCareAction('stop',slot.slice(5)));
            return;
          }
          const t=loadActivityTimer();if(!t||!t.startedAt)return;
          if(a==='cancel'){saveActivityTimer(null);try{renderActivityTimerBanner();renderLifeGuide();}catch(e){}appToast('타이머를 취소했어요');return;}
          if(a==='stop'){
            const r=loadLifeRoutines().find(z=>z.id===t.routineId),min=Math.max(0,Math.round((at-Date.parse(t.startedAt))/60000));
            lgAt(at,()=>stopActivityTimer());
            appToast(`${r?r.name:'활동'} ${formatDurationMin(min)} 기록했어요`);
          }
        }catch(e){}
      });
      try{window.lgTimerNotiSync&&lgTimerNotiSync(true);}catch(e){}
    }catch(e){}
  }
  window.lgPendingRun=run;
  setTimeout(run,800);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(run,150);});
  setInterval(()=>{if(document.visibilityState==='visible')run();},2000);
})();

/* ===== 독서 타이머 후 책 고르기 (2026-11-23 v2)
   '읽고있어' 책만 먼저 보여주고, 아래 작은 글자로: 다른 책 · 새 책 추가 · 책 연결 없이 기록 ===== */
let rbShowAll=false,rbNewFlow=false;
chooseBookForReadingTimer=function(dateKey,minutes){
  pendingReadingTimer={dateKey,minutes};readingPickCtx=null;
  const all=readingBooksSorted(),reading=all.filter(b=>b.status==='읽고있어'),list=rbShowAll?all:reading;
  document.getElementById('readingBookDuration').textContent=`독서 ${formatDurationMin(minutes)}`;
  const item=b=>`<button class="readingPickBtn" onclick="linkPendingReading('${b.id}')">⟪book⟫ ${escapeLife(b.title)}<div class="bookAuthor">${escapeLife(b.author||'')}${rbShowAll&&b.status?`${b.author?' · ':''}${escapeLife(b.status)}`:''}</div></button>`;
  const links=[];
  if(!rbShowAll&&all.length>reading.length)links.push(`<button type="button" onclick="rbShowAll=true;chooseBookForReadingTimer(pendingReadingTimer.dateKey,pendingReadingTimer.minutes)">다른 책</button>`);
  links.push(`<button type="button" onclick="rbAddNew()">새 책 추가</button>`);
  links.push(`<button type="button" class="rbSkip" onclick="closeReadingBookModal()">책 연결 없이 기록</button>`);
  document.getElementById('readingPickList').innerHTML=(list.length?list.map(item).join(''):`<div class="rbEmpty">읽고 있는 책이 없어요</div>`)
    +`<div class="rbLinks">${links.join('<i>·</i>')}</div>`;
  document.getElementById('readingBookModal').classList.remove('hide');
};
(function(){
  const cl=closeReadingBookModal;
  closeReadingBookModal=function(){rbShowAll=false;return cl.apply(this,arguments);};
})();
function rbAddNew(){
  if(!pendingReadingTimer)return;
  rbNewFlow=true;document.getElementById('readingBookModal').classList.add('hide');
  const before=new Set(loadBooks().map(b=>b.id));window.__rbBefore=before;
  openBookModal();
}
(function(){
  const sv=saveBook;
  saveBook=function(){
    const r=sv.apply(this,arguments);
    const after=()=>{
      try{
        if(!rbNewFlow||!pendingReadingTimer)return;
        if(!document.getElementById('bookModal').classList.contains('hide'))return; /* 저장이 안 됨(필수 칸 등) */
        rbNewFlow=false;
        const nb=loadBooks().find(b=>!window.__rbBefore.has(b.id));
        if(nb){linkPendingReading(nb.id);appToast(`${nb.title}에 연결했어요`);}
        else chooseBookForReadingTimer(pendingReadingTimer.dateKey,pendingReadingTimer.minutes);
      }catch(e){}
    };
    if(r&&typeof r.then==='function')r.then(after);else setTimeout(after,0);
    return r;
  };
  const cb=closeBookModal;
  closeBookModal=function(){
    const r=cb.apply(this,arguments);
    setTimeout(()=>{try{if(rbNewFlow&&pendingReadingTimer){rbNewFlow=false;chooseBookForReadingTimer(pendingReadingTimer.dateKey,pendingReadingTimer.minutes);}}catch(e){}},0);
    return r;
  };
})();

/* ===== QUICK LOG 색도 FREE TIME처럼 항목마다 돌아가며, 칸 오른쪽 아래에 같은 색 점 (2026-11-23) ===== */
function qlOrderNames(){return [...document.querySelectorAll('#oneOffQuickRow .snackQuickBtn .qTx')].map(x=>x.textContent.trim());}
function qlColorByName(n){const i=qlOrderNames().indexOf(String(n||'').trim());return i<0?'':ftDotHex(ftColorOfIndex(i));}
function ftDots(){
  document.querySelectorAll('.freeChipWrap[data-routine-id]').forEach(w=>{
    const c=w.querySelector('.freeChip');if(!c)return;c.querySelector('.ftDot')?.remove();
    const col=ftDotHex(ftColorById(w.dataset.routineId));if(col)c.insertAdjacentHTML('beforeend',`<i class="ftDot" style="background:${col}"></i>`);
  });
  document.querySelectorAll('#oneOffQuickRow .snackQuickBtn').forEach((b,i)=>{
    b.querySelector('.ftDot')?.remove();const col=ftDotHex(ftColorOfIndex(i));if(col)b.insertAdjacentHTML('beforeend',`<i class="ftDot" style="background:${col}"></i>`);
  });
}
(function(){
  const lg=renderLifeGuide;renderLifeGuide=function(){const r=lg.apply(this,arguments);try{ftDots();}catch(e){}return r;};
  const q=renderOneOffQuick;renderOneOffQuick=function(){const r=q.apply(this,arguments);try{ftDots();}catch(e){}return r;};
  setTimeout(()=>{try{ftDots();}catch(e){}},500);
})();

(function(){const r=renderStLog;renderStLog=function(){const x=r.apply(this,arguments);try{const h=document.getElementById('stLogHead');h.textContent=h.textContent.replace('숨참기 기록','프리다이빙 · 기록');}catch(e){}return x;};})();

(function(){const r=renderStLog;renderStLog=function(){const x=r.apply(this,arguments);try{const h=document.getElementById('stLogHead');h.textContent=h.textContent.replace('프리다이빙 · 기록 ·','프리다이빙 기록 ·');}catch(e){}return x;};})();

/* ===== 첫 실행 안내 새 디자인 (2026-11-23)
   - 첫 화면: 살아 있는 TODAY 미리보기 + 약속(계정·광고 없음, 기록은 내 폰에)
   - 고르는 화면: 단계 표시, 항목마다 다른 색, 고를 때 살짝 튀는 체크
   - 마지막: 내가 고른 TODAY에서 첫 체크를 직접 해보기
   - '메뉴별 설명 건너뛰기': 메뉴마다 나오는 첫 안내를 한 번에 끔 (설정 > 처음 안내 다시 보기로 다시 볼 수 있음) ===== */
const LG_COACH_ALL=['logonly_coach_v1','logonly_coach_calendar','logonly_coach_books','logonly_coach_record','logonly_coach_backup'];
function lgCoachSkipAll(){
  try{LG_COACH_ALL.forEach(k=>localStorage.setItem(k,'done'));}catch(e){}
  try{menuCoach=null;}catch(e){}
  document.getElementById('coachRoot')?.remove();try{window.scrollTo(0,0);}catch(e){}
}
let obNoCoach=false,obTry={};
function obPal(i){
  try{const c=ftColorOfIndex(i);let dark=false;try{const m=themeMode();dark=m==='dark'||(m==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);}catch(e){}
    const b=THEME_PALETTES[c][dark?'dark':'light'].base;return {bg:b.gl,fg:b.gd,dot:b.g};}catch(e){return {bg:'',fg:'',dot:''};}
}
OB_FEATURES.forEach(f=>{if(f.id==='static'){f.name='프리다이빙';f.desc='숨참기 CO2·O2 테이블, 스태틱·다이빙 기록';f.ex='CO2 8세트 · CWT 25m';}});
(function(){
  const base=obRender;
  obRender=function(){
    base.apply(this,arguments);
    try{
      const steps=obSteps(),key=steps[obStep],root=document.getElementById('obRoot'),body=document.getElementById('obBody'),pane=body.querySelector('.obPane');
      root.dataset.step=key;
      const note=document.getElementById('obNote');
      /* 항목마다 다른 색 */
      pane.querySelectorAll('.obItem').forEach((it,i)=>{const p=obPal(i);const ic=it.querySelector('.obIco');if(ic&&p.bg){ic.style.background=p.bg;ic.style.color=p.fg;}});
      /* 단계 표시 */
      const idx={care:1,routine:2,feature:3}[key];
      if(idx){const t=pane.querySelector('.obTitle');t&&t.insertAdjacentHTML('beforebegin',`<div class="obEyebrow">STEP ${idx} <i>/ 3</i></div>`);}
      if(key==='welcome'){
        const ck=n=>`<span class="obMkChk" style="animation-delay:${n}s">${OB_CHECK}</span>`;
        const row=(ic,i,name,meta,n)=>{const p=obPal(i);return `<div class="obMkRow"><span class="obMkIc" style="background:${p.bg};color:${p.fg}">${obIcon(ic)}</span><span class="obMkTx"><b>${name}</b><small>${meta}</small></span>${ck(n)}</div>`;};
        pane.innerHTML=`<div class="obWel">
          <div class="obBrand">LOGONLY</div>
          <div class="obStage">
            <div class="obFloat obF1"><span class="obDot" style="background:${obPal(2).dot}"></span>수면 7시간 30분</div>
            <div class="obMock">
              <div class="obMkHead"><b>TODAY</b><small>${(()=>{const d=new Date();return `${d.getMonth()+1}.${d.getDate()} ${['SUN','MON','TUE','WED','THU','FRI','SAT'][d.getDay()]}`;})()}</small></div>
              ${row('drop',1,'물 한 잔','아침',0.9)}${row('pulse',0,'스트레칭','10분',1.7)}${row('book',2,'독서','32분',2.5)}
            </div>
            <div class="obFloat obF2"><span class="obDot" style="background:${obPal(5).dot}"></span>오늘 컨디션 좋음</div>
          </div>
          <h1 class="obTitle obBig">하루의 <em>최소한</em>만,\n가볍게 남겨요</h1>
          <p class="obSub">못 한 날이 있어도 괜찮아요.\n꼭 필요한 것만 골라서 시작해요.</p>
          <div class="obPromise"><span>${OB_CHECK}계정 없이</span><span>${OB_CHECK}광고 없이</span><span>${OB_CHECK}기록은 내 폰에</span></div>
        </div>`;
        pane.querySelectorAll('.obPromise span').forEach(s=>{if(!s.querySelector('svg'))s.insertAdjacentHTML('afterbegin','<i class="obPDot"></i>');});
      }
      if(key==='done'){
        const t=pane.querySelector('.obTitle'),s=pane.querySelector('.obSub');
        if(t)t.textContent='준비 끝!\n첫 체크를 해볼까요?';
        if(s)s.textContent='한 것만 톡 누르면 끝이에요.\n고른 항목은 SETTING에서 언제든 바꿀 수 있어요.';
        const pv=pane.querySelector('.obPv');
        const rs=LIFE_DEFAULT_ROUTINES.filter(r=>r.block!=='free'&&obSel.routines[r.id]).slice(0,3);
        if(pv&&rs.length){
          const tries=rs.map((r,i)=>{const p=obPal(i);const on=!!obTry[r.id];return `<button type="button" class="obTry${on?' on':''}" onclick="obTryTap('${r.id}')"><span class="obMkIc" style="background:${p.bg};color:${p.fg}">${obIcon(obRoutineIc(r))}</span><span class="obMkTx"><b>${escapeLife(r.name)}</b><small>${OB_BLOCK_NAME[r.block]||''}</small></span><span class="obMkChk${on?' on':''}">${OB_CHECK}</span></button>`;}).join('');
          const n=Object.values(obTry).filter(Boolean).length;
          pv.querySelector('.obPvHead')?.insertAdjacentHTML('afterend',`<div class="obTryBox">${tries}<div class="obTryMsg">${n?'잘했어요. 이렇게 한 것만 체크하면 끝이에요':'눌러서 체크해 보세요'}</div></div>`);
          const rsec=[...pv.querySelectorAll('.obPvSec')].find(x=>/루틴/.test(x.querySelector('.obPvTitle')?.textContent||''));rsec&&rsec.remove();
        }
        note.innerHTML=`<label class="obNoCoach"><input type="checkbox" ${obNoCoach?'checked':''} onchange="obNoCoach=this.checked"><span>${OB_CHECK}</span>메뉴별 설명 건너뛰기</label><div class="obNoCoachHint">설정 › 처음 안내 다시 보기에서 언제든 다시 볼 수 있어요</div>`;
      }
      pane.classList.add('obIn');
    }catch(e){console.error(e);}
  };
  const fin=obFinish;
  obFinish=function(skipped){
    if(obNoCoach||skipped&&false)lgCoachSkipAll();
    if(obNoCoach&&obPreviewOnly){obPreviewOnly=false;document.getElementById('obRoot').classList.add('hide');try{lifeNavigate('today');}catch(e){}return;}
    return fin.apply(this,arguments);
  };
  const st=obStart;obStart=function(){obTry={};obNoCoach=false;return st.apply(this,arguments);};
})();
function obTryTap(id){
  obTry[id]=!obTry[id];
  const y=document.getElementById('obBody').scrollTop;obRender();
  const b=document.getElementById('obBody');b.scrollTop=y;b.querySelector('.obPane')?.classList.remove('obIn');
  if(obTry[id]){try{navigator.vibrate&&navigator.vibrate(12);}catch(e){}}
}
/* 각 메뉴 첫 안내 말풍선: 왼쪽 아래 '전체 설명 건너뛰기' */
(function(){
  const inject=()=>{const tip=document.querySelector('#coachRoot .coachTip');if(!tip||tip.querySelector('.coachAll'))return;
    const nav=tip.querySelector('.coachNav');if(!nav)return;
    tip.querySelector('.coachSkip')?.remove();
    const sp=nav.querySelector(':scope>span');const cnt=sp?sp.textContent.trim():'';
    if(sp)sp.outerHTML=`<button type="button" class="coachAll" onclick="lgCoachSkipAll()">전체 설명 건너뛰기</button>`;
    if(cnt){const r=nav.querySelector(':scope>div');r&&r.insertAdjacentHTML('afterbegin',`<em class="coachCnt">${cnt}</em>`);}
  };
  const mo=new MutationObserver(()=>inject());
  mo.observe(document.body,{childList:true,subtree:true});
})();

/* ===== 색이 겹치지 않게 (2026-11-23): 7가지 테마 색 다음은 따로 고른 색, 그 뒤로는 고르게 나눈 색 ===== */
const FT_EXTRA=[['#7fd3d6','#4fb5b9'],['#a5aef2','#7a86e0'],['#c2dc7a','#9cbf4a'],['#e09ae6','#c56fcf'],['#d8b48f','#b88f66'],['#a9b6c6','#8796aa']];
(function(){
  const oi=ftColorOfIndex,oh=ftHex;
  
  ftHex=function(c,k){
    const m=/^x(\d+)$/.exec(String(c||''));if(!m)return oh.apply(this,arguments);
    let dark=false;try{const md=themeMode();dark=md==='dark'||(md==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);}catch(e){}
    const n=+m[1];if(n<FT_EXTRA.length)return FT_EXTRA[n][dark?1:0];
    const h=Math.round((n*137.5+20)%360);return `hsl(${h} ${dark?50:62}% ${dark?60:74}%)`;
  };
  try{renderLifeGuide();renderOneOffQuick();}catch(e){}
})();

/* ===== 지금 시간대 루틴 캡슐: 시간 기록이면 이름 아래 작은 글씨로 기록 시간 (2026-11-23) ===== */
function lbPeekTimes(){
  const k=lifeLogKey(),logs=loadLifeLogs()[k]||[];
  document.querySelectorAll('.lbPeek button').forEach(b=>{
    const m=/handleRoutineRowTap\(null,'([^']+)'\)/.exec(b.getAttribute('onclick')||'');if(!m)return;
    b.querySelector('.pkCol')?.replaceWith(...(b.querySelector('.pkCol .pkNm')?.childNodes||[]));
    b.classList.remove('pkHasTm');
    const log=logs.find(x=>x&&x.routineId===m[1]);const d=log&&Number(log.duration);if(!(d>0))return;
    const col=document.createElement('span');col.className='pkCol';const nm=document.createElement('span');nm.className='pkNm';
    [...b.childNodes].filter(n=>n.nodeType===3&&n.nodeValue.trim()).forEach(n=>nm.appendChild(n));
    col.appendChild(nm);col.insertAdjacentHTML('beforeend',`<small class="pkTm">${escapeLife(formatDurationMin(d))}</small>`);
    b.appendChild(col);b.classList.add('pkHasTm');
  });
}
(function(){const lg=renderLifeGuide;renderLifeGuide=function(){const r=lg.apply(this,arguments);try{lbPeekTimes();}catch(e){}return r;};try{lbPeekTimes();}catch(e){}})();

/* 추가 색: 옅은 테마색과 섞이지 않게 진한 색으로 (2026-11-23 v2) */
FT_EXTRA.splice(0,FT_EXTRA.length,['#3e5c9e','#7f9be0'],['#a0704b','#c99a72'],['#2b9196','#56c0c4'],['#8a9a2c','#b5c454'],['#b3418f','#d978b8'],['#6f7a85','#a3adb8']);
try{renderLifeGuide();renderOneOffQuick();}catch(e){}

/* 시간대 루틴 캡슐의 시간 표시: 어떤 경로로 다시 그려져도 항상 붙도록 (2026-11-23) */
(function(){
  let busy=false,q=0;
  const run=()=>{q=0;busy=true;try{lbPeekTimes();}catch(e){}busy=false;};
  new MutationObserver(ms=>{
    if(busy||q)return;
    if(ms.some(m=>m.target.closest&&m.target.closest('.lbPeek')||[...m.addedNodes].some(n=>n.nodeType===1&&(n.matches('.lbPeek')||n.querySelector('.lbPeek')))))q=requestAnimationFrame(run);
  }).observe(document.body,{childList:true,subtree:true});
  setTimeout(run,0);
})();

/* ===== DAILY CARE 카드 정리 (2026-11-23)
   - 모든 카드: 아이콘 · 이름 · 기록(목표는 작은 글씨로 따로) · 버튼
   - 수치형도 한 칸에 하나, '기록' 버튼
   - 카드 아래 '초기화'·'기록 삭제'는 없애고, 오른쪽 위 ··· 에서 '기록 지우기'·'항목 고치기' ===== */
function dcDefOf(id){try{return normalizeDailyCareDefinition(dailyCareDef(id)||{id});}catch(e){return dailyCareDef(id)||{id};}}
function dcFmt(v){try{return formatDailyCareNumber(v);}catch(e){return String(v);}}
function dcHasRecord(id,card){
  const d=dcDefOf(id);
  try{
    if(id==='sleep'){const x=calendarDaySleepRecord(activeDateKey);return Number.isFinite(x.dur)||!!loadSleepSession()?.startAt;}
    if(id==='protein'||id==='water'){const t=(card.querySelector('.dailyCareMeta')?.textContent||'').trim();return !/^0(\D|$)/.test(t);}
    if(d.type==='duration'){const raw=readDailyCareMetricValue(activeDateKey,id);return !!raw||!!getDailyCareDurationSession(id)?.startAt;}
    const v=dailyCareNumericValue(activeDateKey,id);return v!==null&&v!==undefined&&!(d.type!=='numeric'&&Number(v)===0);
  }catch(e){return false;}
}
async function dcClearNumeric(id){
  const d=dcDefOf(id);
  if(!await appConfirm(`오늘 ${d.name||'이 항목'} 기록을 지울까요?`,{ok:'지우기',cancel:'취소'}))return;
  const all=getDailyCareValues();if(all[activeDateKey]){delete all[activeDateKey][id];localStorage.setItem(DAILY_CARE_VALUES_KEY,JSON.stringify(all));}
  renderCustomDailyCare();try{renderDailyCareDashboard();}catch(e){}
}
function dcMoreMenu(id){
  const card=document.querySelector(`#viewToday .dailyCareItemCard[data-daily-care-id="${CSS.escape(id)}"]`);
  const d=dcDefOf(id),acts=[];
  if(card&&card.classList.contains('dailyCareNumericCard'))acts.push({label:dcHasRecord(id,card)?'기록 고치기':'기록하기',kind:'primary',run:()=>{const b=card.querySelector('.dcNumAct button');b&&b.click();}});
  if(id==='sleep')acts.push({label:'직접 기록',kind:'primary',run:()=>manualSleep()});
  else if(d.type==='duration')acts.push({label:'직접 기록',kind:'primary',run:()=>openCustomDailyCareDurationModal(id)});
  if(card&&dcHasRecord(id,card)){
    const rb=card.querySelector('.dailyCareReset');
    acts.push({label:'오늘 기록 지우기',kind:'danger',run:()=>{if(rb)rb.click();else dcClearNumeric(id);}});
  }
  acts.push({label:'항목 설정',run:()=>{try{openDailyCareItemEditor(id);}catch(e){openDailyCareSettings();}}});
  showRoutineActionSheet(d.name||'',acts);
}
function dcDecorate(){
  const grid=document.querySelector('#viewToday .dailyCareGrid');if(!grid)return;
  grid.querySelectorAll('.dailyCareItemCard[data-daily-care-id]').forEach(card=>{
    const id=card.dataset.dailyCareId,d=dcDefOf(id),meta=card.querySelector('.dailyCareMeta');
    if(!card.querySelector('.dcMore'))card.insertAdjacentHTML('beforeend',`<button type="button" class="dcMore routineEditDots" aria-label="${escapeLife(d.name||'')} 메뉴" onclick="event.stopPropagation();dcMoreMenu('${escapeLife(id)}')">···</button>`);
    if(!meta)return;
    const two=(val,goal)=>{const html=`<span class="dcVal${val?'':' dcNone'}">${val||'기록 없음'}</span>${goal?`<small class="dcGoal">목표 ${goal}</small>`:''}`;if(meta.innerHTML!==html)meta.innerHTML=html;meta.classList.add('dcTwo');};
    try{
      if(card.classList.contains('dailyCareNumericCard')){
        card.classList.add('dcNumFull');
        const mood=typeof lgIsMood==='function'&&lgIsMood(d);
        if(!mood){
          const v=dailyCareNumericValue(activeDateKey,id),t=Number(d.target)||0,u=escapeLife(d.unit||'');
          two(v===null||v===undefined?'':`${dcFmt(v)}${u}`,t?`${dcFmt(t)}${u}`:'');
        }
        if(!card.querySelector('.dcNumAct')){
          const has=dcHasRecord(id,card);
          card.insertAdjacentHTML('beforeend',`<div class="dailyCareActions dcNumAct"><button type="button" onclick="event.stopPropagation();${mood?`lgOpenMood('${id}')`:`openCustomDailyCareNumericPopup('${id}')`}">${has?'고치기':'기록'}</button></div>`);
        }
        return;
      }
      if(id==='sleep'){
        if(loadSleepSession()?.startAt)return meta.classList.remove('dcTwo');
        const x=calendarDaySleepRecord(activeDateKey),t=Number(d.target)||0;
        two(Number.isFinite(x.dur)?formatDailyCareDuration(x.dur):'',t?formatDailyCareDuration(Math.round(t*60)):'');return;
      }
      if(d.type==='duration'){
        if(getDailyCareDurationSession(id)?.startAt)return meta.classList.remove('dcTwo');
        const raw=readDailyCareMetricValue(activeDateKey,id),val=raw&&typeof raw==='object'?raw:null,g=Number(d.durationGoalMinutes)||0;
        if(val&&!Number.isFinite(Number(val.minutes)))return meta.classList.remove('dcTwo'); /* 시각만 기록하는 항목은 그대로 */
        two(val?formatDailyCareDuration(Number(val.minutes)):'',g?formatDailyCareDuration(g):'');
      }
    }catch(e){}
  });
}
/* 수치형도 짝지어 위아래로 쌓지 않고 한 칸에 하나 */
dcLayout=function(){
  const grid=document.querySelector('.dailyCareGrid');if(!grid)return;
  const cards=dcAllCards();cards.forEach(c=>{c.style.order='';});
  grid.querySelectorAll('.dailyCareNumPair').forEach(w=>{[...w.children].forEach(c=>grid.insertBefore(c,w));w.remove();});
  const map=new Map(cards.map(c=>[String(c.dataset.dailyCareId),c]));
  const order=normalizedDailyCareTodayOrder().filter(id=>map.has(id));
  cards.forEach(c=>{if(!order.includes(String(c.dataset.dailyCareId)))order.push(String(c.dataset.dailyCareId));});
  const holder=document.getElementById('customDailyCareGrid');
  order.forEach(id=>grid.insertBefore(map.get(id),holder||null));
};
(function(){
  let busy=false,q=0;
  const run=()=>{q=0;busy=true;try{dcDecorate();}catch(e){}busy=false;};
  new MutationObserver(ms=>{
    if(busy||q)return;
    if(ms.some(m=>{const t=m.target.nodeType===3?m.target.parentElement:m.target;return t&&t.closest&&t.closest('#viewToday .dailyCareGrid');}))q=requestAnimationFrame(run);
  }).observe(document.body,{childList:true,subtree:true,characterData:true});
  try{applyDailyCareTodayOrder();}catch(e){}
  setTimeout(run,0);
})();

/* ===== QUICK LOG 칸 안에는 내용을 적지 않음 (아래 캡슐에 이미 보이니까) — 칸 크기가 늘 같게 ===== */
qlMarkDone=function(){
  const row=document.getElementById('oneOffQuickRow');if(!row)return;const k=lifeLogKey();
  row.querySelectorAll('.snackQuickBtn').forEach(b=>{b.querySelector('.qMeta')?.remove();b.classList.toggle('qlDone',qlTodayCount(b,k).n>0);});
};
try{qlMarkDone();}catch(e){}

/* ===== DAILY CARE 누적형도 같은 서식: 기록(단위 포함) + 작은 '목표' (2026-11-23 v2) ===== */
(function(){
  const base=dcDecorate;
  dcDecorate=function(){
    base.apply(this,arguments);
    document.querySelectorAll('#viewToday .dailyCareGrid .dailyCareItemCard[data-daily-care-id]').forEach(card=>{
      try{
        const id=card.dataset.dailyCareId,d=dcDefOf(id),meta=card.querySelector('.dailyCareMeta');if(!meta||meta.querySelector('.dcVal'))return;
        if(card.classList.contains('dailyCareNumericCard')||id==='sleep'||d.type==='duration'||(typeof lgIsMood==='function'&&lgIsMood(d)))return;
        const tx=(meta.textContent||'').trim();let v=null,u='',t=null,done=false,m;
        if(m=/^([\d,.]+)\s*([^\d\s/·]*)\s*\/\s*([\d,.]+)\s*(\S*)$/.exec(tx)){v=m[1];t=m[3];u=m[4]||m[2];}
        else if(m=/^([\d,.]+)\s*([^\d\s·]*)\s*·\s*달성/.exec(tx)){v=m[1];u=m[2];done=true;const n=Number(d.target)||0;t=n?(id==='water'?Math.round(n).toLocaleString():dcFmt(n)):null;}
        else if(m=/^([\d,.]+)\s*([^\d\s·/]*)$/.exec(tx)){v=m[1];u=m[2];}
        else return;
        const html=`<span class="dcVal">${escapeLife(v+u)}</span>${t?`<small class="dcGoal">목표 ${escapeLife(t+u)}${done?' · 달성':''}</small>`:''}`;
        meta.innerHTML=html;meta.classList.add('dcTwo');
      }catch(e){}
    });
  };
  try{dcDecorate();}catch(e){}
})();

/* ===== FREE TIME · QUICK LOG 기준을 화면 문구로 분명히 (2026-11-23) =====
   DAILY CARE: 매일 챙기는 것(목표) / FREE TIME: 시간을 들여 한 활동 / QUICK LOG: 가끔 생기는 일·가끔 재는 수치 */
try{SEC_SUB['FREE TIME']='시간을 들여 한 활동';SEC_SUB['QUICK LOG']='가끔 생기는 일';}catch(e){}
try{TDS_SUB.freetime='시간을 들여 한 활동';TDS_SUB.quicklog='가끔 생기는 일 · 가끔 재는 수치';}catch(e){}
document.querySelectorAll('.lifeBlockHead').forEach(h=>{try{const t=h.querySelector('.lifeBlockTitle,h2,b')?.textContent.trim();const s=h.querySelector('.secSub');if(s&&SEC_SUB[t])s.textContent=SEC_SUB[t];}catch(e){}});
(function(){
  const u=updateOneOffEditorFields;
  updateOneOffEditorFields=function(){
    const r=u.apply(this,arguments);
    const t=document.getElementById('oneOffEditType')?.value,h=document.getElementById('oneOffTypeHint');
    if(h&&t==='numeric')h.textContent='가끔 재는 수치를 남겨요. 매일 잰다면 DAILY CARE에 두세요. DAILY CARE에 같은 이름이 있으면 RECORD에서 한 그래프로 합쳐 보여요.';
    return r;
  };
})();

/* ===== RECORD 수치 그래프: QUICK LOG와 DAILY CARE에 같은 이름이 있으면 하나로 ===== */
(function(){
  const baseDefs=rrNumericDefs;
  rrNumericDefs=function(){
    const list=baseDefs.apply(this,arguments),by=new Map();
    list.forEach(d=>{const k=String(d.name||'').trim();if(!by.has(k))by.set(k,[]);by.get(k).push(d);});
    return [...by.values()].map(g=>{
      g.sort((a,b)=>(a.oneOff?1:0)-(b.oneOff?1:0)); /* DAILY CARE 쪽을 대표로 */
      const rep={...g[0]};if(g.length>1)rep._group=g.map(x=>x.id);
      if(!rep.unit)rep.unit=(g.find(x=>x.unit)||{}).unit||'';
      return rep;
    });
  };
  const baseEnsure=rrEnsureNumericMetric;
  rrEnsureNumericMetric=function(){
    const defs=rrNumericDefs();if(!defs.length){rrNumericMetric='';return null;}
    const d=defs.find(x=>x.id===rrNumericMetric||(x._group||[]).includes(rrNumericMetric))||defs[0];
    rrNumericMetric=d.id;return d;
  };
  const basePoint=dailyCareStoredPoint;
  dailyCareStoredPoint=function(def,dateKey){
    if(def&&Array.isArray(def._group)){
      for(const id of def._group){const p=basePoint.call(this,{...def,id,_group:undefined},dateKey);if(p&&p.recorded)return p;}
      return basePoint.call(this,{...def,_group:undefined},dateKey);
    }
    return basePoint.apply(this,arguments);
  };
})();

/* ===== RECORD FREE TIME 그래프: 활동마다 TODAY와 같은 색, 활동이 많아도 모두 색으로 ===== */
function rrFreeColor(name,j){
  try{
    const n=String(name||'').trim(),rs=loadLifeRoutines().filter(r=>r.block==='free');
    const r=rs.find(x=>String(x.name||'').trim()===n)||(n==='독서'?rs.find(x=>x.id==='free_read'):null);
    if(r)return ftHex(ftColorById(r.id),'g');
    return ftHex(ftColorOfIndex(rs.length+j),'g');
  }catch(e){return RR_FREE_COLORS[j%RR_FREE_COLORS.length];}
}
(function(){
  const fix=html=>String(html);
  const bs=rrLeisureStackedSvg;
  rrLeisureStackedSvg=function(buckets,labels,top){
    const all=rrLeisureRows(buckets); /* 위 3개만이 아니라 모든 활동 */
    let html=bs.call(this,buckets,labels,all);
    /* 이름 순서대로 색을 다시 칠함 */
    return html.replace(/<rect([^>]*?)fill="[^"]*"([^>]*)><title>([^<]*?) · /g,(m,a,b,t)=>{const nm=t.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");const j=all.findIndex(x=>x.name===nm);return `<rect${a}fill="${rrFreeColor(nm,j<0?0:j)}"${b}><title>${t} · `;});
  };
  const su=rrLeisureSummary;
  rrLeisureSummary=function(buckets){
    const html=su.apply(this,arguments),rows=rrLeisureRows(buckets);
    const box=document.createElement('div');box.innerHTML=html;
    box.querySelectorAll('.rr-leisure-item').forEach(it=>{
      const nm=it.querySelector('span')?.textContent.trim(),j=rows.findIndex(x=>x.name===nm),sw=it.querySelector('.rr-leisure-swatch');
      if(sw)sw.style.background=rrFreeColor(nm,j<0?0:j);
    });
    return box.innerHTML;
  };
})();
try{renderRecordDashboard();}catch(e){}

document.querySelectorAll('.secSub').forEach(s=>{const m={'여유 있을 때':'시간을 들여 한 활동','필요할 때 한 줄':'가끔 생기는 일'};if(m[s.textContent])s.textContent=m[s.textContent];});

/* ===== 안드로이드 앱 전용 (2026-11-23): 홈 화면 위젯 '지금 할 일'
   - TODAY가 그려질 때 오늘의 시간대별 루틴을 위젯에 넘김 (위젯이 지금 시각에 맞는 시간대를 골라 보여줌)
   - 위젯에서 체크형을 누르면 그 시각으로 체크 / 시간·횟수형은 앱을 열어 그 루틴으로 ===== */
const LG_WG_LABEL={dawn:'새벽',breakfast:'기상 후',morning:'오전',lunch:'점심',afternoon:'오후',evening:'저녁',night:'잠들기 전'};
function lgWidgetData(){
  const rs=loadLifeRoutines(),k=lifeLogKey(),logs=loadLifeLogs()[k]||[];
  const blocks=lifeBlockDefs().filter(b=>b.id!=='free').map(b=>{
    const sec=document.querySelector(`#lifeGuide>[data-lbid="${b.id}"]`);
    const rows=sec?[...sec.querySelectorAll('.lifeRoutine[data-routine-id]')]:[];
    const items=rows.map(row=>{
      const id=row.dataset.routineId,r=rs.find(x=>x.id===id)||{},done=!!row.querySelector('.lifeCheck.done');
      const kind=['time','count','number','free'].includes(r.type)?'open':'check';
      const lg=logs.find(x=>x&&x.routineId===id);let meta='';
      if(done&&lg&&Number(lg.duration)>0)meta=formatDurationMin(Number(lg.duration));
      else if(done&&lg&&Number(lg.count)>0)meta=`${lg.count}${r.unit||'회'}`;
      return {id,name:String(r.name||''),done,kind,meta};
    });
    let hr=null;try{hr=lbHours()[b.id]||null;}catch(e){}
    return {id:b.id,label:(typeof lifeBlockName==='function'&&lifeBlockName(b.id))||b.name,name:b.name,hours:hr,items};
  }).filter(b=>b.items.length);
  let ds=0;try{ds=dayStartHour();}catch(e){}
  return {date:k,dayStart:ds,blocks};
}
let lgWgT=0;
function lgWidgetSync(){
  const w=window.LogonlyWidget;if(!w||!w.update)return;
  clearTimeout(lgWgT);
  lgWgT=setTimeout(()=>{
    try{
      if(typeof tdIsPast==='function'&&tdIsPast())return; /* 지난 날을 고치는 중이면 넘기지 않음 */
      w.update(JSON.stringify(lgWidgetData()));
    }catch(e){}
  },250);
}
function lgWidgetCheck(id,date,at){
  const r=loadLifeRoutines().find(x=>x.id===id);if(!r)return;
  const k=date||lifeLogKey();
  if(r.legacyKey){
    const s=getStateForKey(k);s.checks[r.legacyKey]=!s.checks[r.legacyKey];saveStateForKey(k,s);if(k===activeDateKey)state=s;
  }else{
    const all=loadLifeLogs(),arr=Array.isArray(all[k])?all[k]:[];
    const i=arr.findIndex(x=>x&&x.routineId===id);
    if(i>=0)arr.splice(i,1);
    else arr.push({routineId:id,completed:true,value:null,duration:null,memo:'',loggedAt:new Date(at||Date.now()).toISOString()});
    all[k]=arr;saveLifeLogs(all);
  }
  try{renderLifeGuide();renderLifeCalendar();renderRecordDashboard();}catch(e){}
}
(function(){
  if(!window.LogonlyWidget)return;
  const lg=renderLifeGuide;renderLifeGuide=function(){const r=lg.apply(this,arguments);lgWidgetSync();return r;};
  const openFromWidget=()=>{
    try{
      const id=window.LogonlyWidget.takeOpen&&window.LogonlyWidget.takeOpen();if(!id)return;
      if(id.startsWith('screen:cal:')){const k=id.slice(11);try{if(typeof closeAllLifeModals==='function')closeAllLifeModals();}catch(e){}try{localStorage.setItem('lgCalMode_v1','sched');}catch(e){}try{const d=parseDateKeyLocal(k);calendarCursor=new Date(d.getFullYear(),d.getMonth(),1);calendarSelectedKey=k;lifeNavigate('calendar');renderLifeCalendar();window.scrollTo(0,0);}catch(e){}return;}
      if(id.startsWith('screen:')){const sc=id.slice(7);try{if(typeof closeAllLifeModals==='function')closeAllLifeModals();}catch(e){}try{lifeNavigate('today');}catch(e){}if(sc!=='today')setTimeout(()=>{try{tdsOpen(sc);}catch(e){}},250);try{window.scrollTo(0,0);}catch(e){}return;}
      try{if(typeof closeAllLifeModals==='function')closeAllLifeModals();}catch(e){}
      try{lifeNavigate('today');}catch(e){}
      setTimeout(()=>{try{handleRoutineRowTap(null,id);}catch(e){}},250);
    }catch(e){}
  };
  setTimeout(()=>{lgWidgetSync();openFromWidget();},900);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){setTimeout(openFromWidget,200);lgWidgetSync();}});
})();

/* ===== RECORD FREE TIME: 그래프와 색은 많이 한 5개까지, 나머지는 '다른 활동'으로 (2026-11-24) ===== */
(function(){
  const bs=rrLeisureStackedSvg;
  rrLeisureStackedSvg=function(buckets,labels,top){
    const keep=rrLeisureRows;
    rrLeisureRows=function(){return keep.apply(this,arguments).slice(0,5);};
    try{return bs.apply(this,arguments);}finally{rrLeisureRows=keep;}
  };
  const su=rrLeisureSummary;
  rrLeisureSummary=function(){
    const html=su.apply(this,arguments);
    const box=document.createElement('div');box.innerHTML=html;
    const main=box.querySelector('.rr-leisure-list'),det=box.querySelector('.rr-leisure-more');
    if(main&&det){
      const extra=[...det.querySelectorAll('.rr-leisure-item')];
      extra.slice(0,Math.max(0,5-main.children.length)).forEach(it=>main.appendChild(it));
      const rest=det.querySelectorAll('.rr-leisure-item');
      rest.forEach(it=>{const sw=it.querySelector('.rr-leisure-swatch');if(sw)sw.style.background='var(--rc-line2)';});
      if(!rest.length)det.remove();else{const s=det.querySelector('summary');if(s)s.textContent=`다른 활동 ${rest.length}개 보기`;}
    }
    return box.innerHTML;
  };
})();
/* ===== RECORD BODY 그래프: 항목마다 다른 색 (선·점·고른 칩) ===== */
function rrBodyColor(id){
  try{const defs=rrNumericDefs(),i=Math.max(0,defs.findIndex(d=>d.id===id||(d._group||[]).includes(id)));const c=ftColorOfIndex(i);return {line:ftHex(c,'gs')||ftHex(c,'g'),soft:ftHex(c,'gl')||ftHex(c,'g')};}catch(e){return {line:'#f28fa2',soft:'#fde3e8'};}
}
function rrBodyPaint(){
  document.querySelectorAll('.rr-numeric-card').forEach(card=>{
    const cur=rrNumericMetric,col=rrBodyColor(cur);
    card.querySelectorAll('polyline').forEach(p=>{p.setAttribute('stroke',col.line);p.style.setProperty('stroke',col.line,'important');});card.querySelectorAll('.rr-point').forEach(c=>{c.style.setProperty('fill',col.line,'important');c.style.setProperty('stroke',col.line,'important');});
    card.querySelectorAll('.rr-hit circle, circle').forEach(c=>{if(c.getAttribute('fill')&&c.getAttribute('fill')!=='transparent')c.setAttribute('fill',col.line);if(c.getAttribute('stroke')&&c.getAttribute('stroke')!=='transparent')c.setAttribute('stroke',col.line);});
    card.querySelectorAll('.rr-metric-chip').forEach(ch=>{
      const m=/rrSetNumericMetric\('([^']+)'\)/.exec(ch.getAttribute('onclick')||'');if(!m)return;
      const c=rrBodyColor(m[1]);ch.querySelector('.rrBodyDot')?.remove();
      ch.insertAdjacentHTML('afterbegin',`<i class="rrBodyDot" style="background:${c.line}"></i>`);
      if(ch.classList.contains('on')){ch.style.borderColor=c.line;ch.style.background=c.soft;}
    });
  });
}
(function(){const r=renderRecordDashboard;renderRecordDashboard=function(){const x=r.apply(this,arguments);try{rrBodyPaint();}catch(e){}return x;};try{renderRecordDashboard();}catch(e){}})();

/* ===== 숨김으로 말 통일 (2026-11-24): DAILY CARE도 목록에서 바로 숨기기·다시 보이기. 삭제는 항목 안에서 ===== */
function dcToggleHidden(id){
  const defs=loadDailyCareDefinitions(),d=defs.find(x=>x.id===id);
  if(!d){/* 기본 항목(단백질·물·수면)은 저장 목록에 없을 수 있음 */const n=normalizeDailyCareDefinition(dailyCareDef(id)||{id});n.enabled=false;defs.push(n);}
  else d.enabled=d.enabled===false;
  saveDailyCareDefinitions(defs);
  try{renderDailyCareSettings();renderCustomDailyCare();renderDailyCareDashboard();renderLifeGuide();}catch(e){}
}

/* ===== FREE TIME · QUICK LOG 창에서 바로 항목 고치기·숨기기·삭제 (2026-11-24)
   칸 오른쪽 위 ··· → [고치기] / 숨기기 · 삭제 (설정까지 가지 않아도 됨) ===== */
function ftItemMenu(id){
  const r=loadLifeRoutines().find(x=>x.id===id);if(!r)return;
  showRoutineActionSheet(r.name,[
    {label:'항목 고치기',kind:'primary',run:()=>openRoutineModal(id)},
    {label:'숨기기',run:()=>{setRoutineEnabledFromManager(id,false);appToast(`${r.name}을(를) 숨겼어요 · 설정 › 루틴 관리 › 숨김에서 다시 보이기`);}},
    {label:'삭제',kind:'danger',run:()=>deleteRoutineFromManager(id)}
  ],{summary:'FREE TIME 항목'});
}
function qlItemMenu(defId){
  const snack=defId==='__snack',d=snack?snackBtn():loadOneOffDefinitions().find(x=>x.id===defId);if(!d)return;
  const acts=[{label:'항목 고치기',kind:'primary',run:()=>openOneOffRecordEditor(defId)},
    {label:'숨기기',run:()=>{toggleOneOffHidden(defId);try{renderOneOffQuick();}catch(e){}appToast(`${d.name}을(를) 숨겼어요 · 설정 › QUICK LOG에서 다시 보이기`);}}];
  if(!snack)acts.push({label:'삭제',kind:'danger',run:async()=>{await deleteOneOffRecord(defId);try{renderOneOffQuick();}catch(e){}}});
  showRoutineActionSheet(d.name,acts,{summary:'QUICK LOG 항목'});
}
function qlMoreDots(){
  document.querySelectorAll('#oneOffQuickRow .snackQuickBtn').forEach(b=>{
    if(b.querySelector('.qlMore'))return;
    const oc=b.getAttribute('onclick')||'';let id=null,m;
    if(/openSnackRecord\(/.test(oc))id='__snack';
    else if(m=/\('([^']+)'/.exec(oc))id=m[1];
    if(!id)return;
    b.insertAdjacentHTML('beforeend',`<span class="qlMore routineEditDots" role="button" aria-label="항목 메뉴" onclick="event.stopPropagation();qlItemMenu('${id}')">···</span>`);
  });
  document.querySelectorAll('.freeChipWrap .freeEditBtn').forEach(b=>{
    const m=/openRoutineModal\('([^']+)'\)/.exec(b.getAttribute('onclick')||'');if(m)b.setAttribute('onclick',`event.stopPropagation();ftItemMenu('${m[1]}')`);
  });
}
(function(){
  const q=renderOneOffQuick;renderOneOffQuick=function(){const r=q.apply(this,arguments);try{qlMoreDots();}catch(e){}return r;};
  const lg=renderLifeGuide;renderLifeGuide=function(){const r=lg.apply(this,arguments);try{qlMoreDots();}catch(e){}return r;};
  setTimeout(()=>{try{qlMoreDots();}catch(e){}},400);
})();

/* ===== 위젯 4종에 필요한 것 더 넘기기 (2026-11-24): DAILY CARE 요약 · 진행 중 프로젝트 · 화면 바로가기 ===== */
(function(){
  const base=lgWidgetData;
  lgWidgetData=function(){
    const d=base.apply(this,arguments);
    try{
      d.care=[...document.querySelectorAll('#viewToday .dailyCareGrid .dailyCareItemCard[data-daily-care-id]')].slice(0,4).map(c=>{
        const nm=(c.querySelector('.dailyCareName')?.textContent||'').replace(/\s+/g,' ').trim();
        const v=c.querySelector('.dcVal')?.textContent.trim()||(c.querySelector('.dailyCareMeta')?.textContent||'').trim();
        const g=(c.querySelector('.dcGoal')?.textContent||'').trim();
        return {name:nm,val:v,goal:g};
      });
    }catch(e){d.care=[];}
    try{
      const ps=pjSorted(pjLoad().filter(p=>p&&p.status!=='done'&&p.status!=='archived'));
      d.projects=ps.slice(0,3).map(p=>{const t=pjNext(p);let due='';try{due=t&&t.due?String(t.due).slice(5).replace('-','.'):'';}catch(e){}return {name:String(p.name||''),next:t?String(t.text||''):'',due};});
      d.projectCount=ps.length;
    }catch(e){d.projects=[];d.projectCount=0;}
    return d;
  };
})();

/* ===== 위젯 2×1 새 모양용 (2026-11-24): 시간대 인사 문구 · 루틴 아이콘(작은 그림) 넘기기 ===== */
const LG_WG_HI={dawn:'고요한 새벽이에요',breakfast:'반가운 아침이에요',morning:'산뜻한 오전이에요',lunch:'맛있는 점심시간이에요',afternoon:'오후도 천천히 가요',evening:'편안한 저녁이에요',night:'밤이 깊었네요'};
const lgWgIco={};let lgWgIcoBusy=false;
function lgWgIconName(r){try{const m=/⟪([a-z0-9_]+)⟫/.exec(String(r&&r.icon||''));return m?m[1]:'';}catch(e){return '';}}
function lgWgPrepIcons(names){
  const todo=names.filter(n=>n&&!(n in lgWgIco));if(!todo.length||lgWgIcoBusy)return;
  lgWgIcoBusy=true;let left=todo.length;
  todo.forEach(n=>{
    lgWgIco[n]='';
    try{
      let svg=appIconSvg(n);if(!svg){if(--left===0){lgWgIcoBusy=false;lgWidgetSync();}return;}
      svg=svg.replace(/currentColor/g,'#ffffff');
      if(!/xmlns=/.test(svg))svg=svg.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"');
      svg=svg.replace(/<svg([^>]*?)\s(width|height)="[^"]*"/g,'<svg$1').replace(/<svg([^>]*?)\s(width|height)="[^"]*"/g,'<svg$1').replace('<svg','<svg width="72" height="72"');
      const img=new Image();
      img.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=72;c.getContext('2d').drawImage(img,0,0,72,72);lgWgIco[n]=c.toDataURL('image/png').split(',')[1];}catch(e){}if(--left===0){lgWgIcoBusy=false;lgWidgetSync();}};
      img.onerror=()=>{if(--left===0){lgWgIcoBusy=false;lgWidgetSync();}};
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
    }catch(e){if(--left===0){lgWgIcoBusy=false;}}
  });
}
(function(){
  const base=lgWidgetData;
  lgWidgetData=function(){
    const d=base.apply(this,arguments);
    try{
      const rs=loadLifeRoutines(),need=[];
      (d.blocks||[]).forEach(b=>{
        b.hi=LG_WG_HI[b.id]||'';
        (b.items||[]).forEach(it=>{const n=lgWgIconName(rs.find(x=>x.id===it.id));if(n){need.push(n);if(lgWgIco[n])it.ic=lgWgIco[n];}});
      });
      lgWgPrepIcons([...new Set(need)]);
    }catch(e){}
    return d;
  };
})();

/* ===== 항목 편집 화면 통일 (2026-11-24): DAILY CARE · 루틴 · QUICK LOG
   1) 맨 위 한 줄: [아이콘] [이름]   2) 기록 방식: 칩으로 고르기 + 한 줄 설명   3) 방식별 칸(목표·단위 등)
   4) 언제(시간대·반복)   5) TODAY에 보이기 스위치   6) 자주 안 쓰는 설정은 '더 보기'
   7) 아래: 작은 글씨 삭제 · 취소 + 큰 저장
   빠른 버튼(누적형): 칩으로 보고 ×로 지우기, 추천 값 누르기, 원하는 값 직접 넣기
   — 입력칸 id는 그대로라 저장 방식은 바뀌지 않음 ===== */
const UF_SPEC={
  dailyCareItemModal:{name:'dailyCareEditName',icon:'dailyCareEditIcon',type:'dailyCareEditType',enabledSel:'dailyCareEditEnabled',more:['#dailyCareEditColor'],quick:'dailyCareQuickValues',unit:'dailyCareEditUnit'},
  routineModal:{name:'rName',icon:'rIcon',type:'rType',enabledChk:'rEnabled',more:['#rPauseWrap']},
  oneOffRecordModal:{name:'oneOffEditName',icon:'oneOffEditIcon',type:'oneOffEditType'}
};
function ufWrapOf(el){return el?el.closest('label,.lifeField')||el.parentElement:null;}
function ufIcoHTML(v){v=String(v||'').trim();const m=/^⟪([a-z0-9_]+)⟫$/.exec(v);if(m&&appIconSvg(m[1]))return `<span class="appIco">${appIconSvg(m[1])}</span>`;if(v)return `<span class="ufEmo">${escapeLife(v)}</span>`;return `<span class="ufPlus">+</span>`;}
function ufSyncIcon(mid){const sp=UF_SPEC[mid],b=document.querySelector(`#${mid} .ufIco`),inp=document.getElementById(sp.icon);if(b&&inp)b.innerHTML=ufIcoHTML(inp.value);}
function ufTypeSync(mid){
  const sp=UF_SPEC[mid],sel=document.getElementById(sp.type),box=document.querySelector(`#${mid} .ufChips`);if(!sel||!box)return;
  box.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===sel.value));
  const o=[...sel.options].find(x=>x.value===sel.value),h=document.querySelector(`#${mid} .ufTypeHint`);
  if(h)h.textContent=o&&o.textContent.includes(' · ')?o.textContent.split(' · ').slice(1).join(' · '):'';
}
function ufSetType(mid,v){const sel=document.getElementById(UF_SPEC[mid].type);if(!sel)return;sel.value=v;sel.dispatchEvent(new Event('change',{bubbles:true}));ufTypeSync(mid);}
function ufApply(mid){
  const sp=UF_SPEC[mid],m=document.getElementById(mid);if(!sp||!m)return;
  const sheet=m.querySelector('.lifeSheet');if(!sheet)return;
  if(!m.dataset.uf){
    m.dataset.uf='1';m.classList.add('ufForm');
    const name=document.getElementById(sp.name),icon=document.getElementById(sp.icon),nw=ufWrapOf(name),iw=ufWrapOf(icon);
    /* 1) 아이콘 · 이름 한 줄 */
    const row=document.createElement('div');row.className='ufNameRow';
    row.innerHTML=`<button type="button" class="ufIco" aria-label="아이콘 고르기"></button><div class="ufNameField"><div class="ufLabel">이름</div></div>`;
    row.querySelector('.ufNameField').appendChild(name);
    row.querySelector('.ufIco').onclick=e=>{e.preventDefault();const ob=icon&&icon._icRow&&icon._icRow.querySelector('.icOpenBtn');if(ob)ob.click();};
    const head=sheet.querySelector('.lifeSheetHead');
    const anchor=sheet.querySelector('.dailyCareFormGrid,.life2col,.lifeField');
    (anchor||head).parentElement.insertBefore(row,anchor||head.nextSibling);
    if(nw&&nw!==row)nw.classList.add('ufGone');
    if(iw)iw.classList.add('ufGone');
    if(icon)icon.addEventListener('input',()=>ufSyncIcon(mid));
    /* 2) 기록 방식 칩 */
    const sel=document.getElementById(sp.type),sw=ufWrapOf(sel);
    if(sel&&sw){
      const box=document.createElement('div');box.className='ufTypeBox';
      box.innerHTML=`<div class="ufLabel">기록 방식</div><div class="ufChips"></div><div class="ufTypeHint"></div>`;
      const chips=box.querySelector('.ufChips');
      const renderChips=()=>{chips.innerHTML=[...sel.options].filter(o=>!o.hidden&&!o.disabled).map(o=>`<button type="button" data-v="${o.value}">${escapeLife(o.textContent.split(' · ')[0])}</button>`).join('');
        chips.querySelectorAll('button').forEach(b=>b.onclick=()=>ufSetType(mid,b.dataset.v));ufTypeSync(mid);};
      renderChips();box._render=renderChips;
      sw.parentElement.insertBefore(box,sw);sw.classList.add('ufGone');
      sel.addEventListener('change',()=>ufTypeSync(mid));
      /* 루틴: 시간대 칸이 혼자 남으면 한 줄 전체로 */
      const two=sw.closest('.life2col');if(two)two.classList.add('ufOne');
    }
    /* 이름 바꾸기: 하루 목표 → 목표 */
    m.querySelectorAll('label,.lifeField>label').forEach(l=>{const t=l.firstChild;if(t&&t.nodeType===3){const s=t.nodeValue.trim();if(s==='하루 목표')t.nodeValue='목표';if(s==='항목명')t.nodeValue='이름';}});
    /* 5) TODAY에 보이기 스위치 */
    const swRow=document.createElement('div');swRow.className='ufSwitch';swRow.setAttribute('role','switch');swRow.tabIndex=0;
    swRow.innerHTML=`<div><b>TODAY에 보이기</b><small>끄면 숨김 · 기록은 그대로 남아요</small></div><span class="svSw" aria-hidden="true"></span>`;
    if(sp.enabledSel){const s=document.getElementById(sp.enabledSel),w=ufWrapOf(s);if(s&&w){w.parentElement.insertBefore(swRow,w);w.classList.add('ufGone');swRow.onclick=()=>{s.value=s.value==='false'?'true':'false';ufSwitchSync(mid);};}}
    else if(sp.enabledChk){const c=document.getElementById(sp.enabledChk),w=ufWrapOf(c);if(c&&w){w.parentElement.insertBefore(swRow,w);w.classList.add('ufGone');swRow.onclick=()=>{c.checked=!c.checked;ufSwitchSync(mid);};}}
    else swRow.remove();
    /* 6) 더 보기 */
    const moreEls=(sp.more||[]).map(q=>m.querySelector(q)).filter(Boolean).map(ufWrapOf).filter(Boolean);
    if(moreEls.length){
      const det=document.createElement('details');det.className='ufMore';det.innerHTML='<summary>더 보기</summary><div class="ufMoreBody"></div>';
      const act=sheet.querySelector('.lifeActions');sheet.insertBefore(det,act);
      moreEls.forEach(e=>det.querySelector('.ufMoreBody').appendChild(e));
    }
    /* 빠른 버튼: 칩 편집 */
    if(sp.quick)ufQuickMount(mid);
  }
  ufSyncIcon(mid);ufTypeSync(mid);ufSwitchSync(mid);if(sp.quick)ufQuickRender(mid);
  const tb=m.querySelector('.ufTypeBox');if(tb&&tb._render)tb._render();
}
function ufSwitchSync(mid){
  const sp=UF_SPEC[mid],r=document.querySelector(`#${mid} .ufSwitch`);if(!r)return;let on=true;
  if(sp.enabledSel)on=document.getElementById(sp.enabledSel)?.value!=='false';
  if(sp.enabledChk)on=!!document.getElementById(sp.enabledChk)?.checked;
  r.classList.toggle('on',on);r.setAttribute('aria-checked',String(on));
}
/* --- 빠른 버튼 칩 --- */
function ufQuickVals(mid){const inp=document.getElementById(UF_SPEC[mid].quick);return String(inp?.value||'').split(/[,\s]+/).map(x=>x.trim()).filter(Boolean).map(Number).filter(n=>Number.isFinite(n)&&n!==0);}
function ufQuickSet(mid,arr){const inp=document.getElementById(UF_SPEC[mid].quick);if(!inp)return;const u=[...new Set(arr)].sort((a,b)=>a-b);inp.value=u.map(n=>n>0?`+${n}`:String(n)).join(', ');inp.dispatchEvent(new Event('input',{bubbles:true}));ufQuickRender(mid);}
function ufQuickMount(mid){
  const inp=document.getElementById(UF_SPEC[mid].quick),w=ufWrapOf(inp);if(!inp||!w)return;
  const box=document.createElement('div');box.className='ufQuick';box.id=mid+'Quick';
  box.innerHTML=`<div class="ufLabel">빠른 버튼 <span>TODAY 카드에 보이는 버튼</span></div><div class="ufQChips"></div><div class="ufQSug"></div>
    <div class="ufQAdd"><input type="number" step="any" inputmode="decimal" placeholder="직접 넣기 (빼기는 -5처럼)"><button type="button">추가</button></div>`;
  w.parentElement.insertBefore(box,w);w.classList.add('ufGone');
  const ni=box.querySelector('.ufQAdd input');
  const add=()=>{const n=Number(String(ni.value).replace(',','.'));if(Number.isFinite(n)&&n!==0){ufQuickSet(mid,ufQuickVals(mid).concat([n]));ni.value='';}};
  box.querySelector('.ufQAdd button').onclick=add;ni.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();add();}});
  const u=document.getElementById(UF_SPEC[mid].unit);if(u)u.addEventListener('input',()=>ufQuickRender(mid));
}
function ufQuickSuggest(unit){
  const u=String(unit||'').trim().toLowerCase();
  if(/^ml$/.test(u))return [120,250,500];if(/^l$/.test(u))return [0.5,1];
  if(/^g$/.test(u))return [5,10,20];if(/^kg$/.test(u))return [0.1,0.5,1];
  if(/^(잔|개|회|알|번|컵|병|정)$/.test(u))return [1,2];
  if(/^(분|min)$/.test(u))return [5,10,30];if(/^(걸음|보)$/.test(u))return [1000,5000];
  return [1,5,10];
}
function ufQuickRender(mid){
  const box=document.getElementById(mid+'Quick');if(!box)return;
  const vals=ufQuickVals(mid),unit=document.getElementById(UF_SPEC[mid].unit)?.value||'';
  const f=n=>`${n>0?'+':''}${formatDailyCareNumber(n)}`;
  box.querySelector('.ufQChips').innerHTML=vals.length?vals.map(n=>`<span class="ufQChip">${f(n)}<button type="button" aria-label="${f(n)} 지우기" data-n="${n}">×</button></span>`).join(''):'<span class="ufQEmpty">버튼이 없어요 · 아래에서 골라 주세요</span>';
  box.querySelectorAll('.ufQChip button').forEach(b=>b.onclick=()=>ufQuickSet(mid,ufQuickVals(mid).filter(x=>x!==Number(b.dataset.n))));
  const sug=ufQuickSuggest(unit).flatMap(n=>[n,-n]).filter(n=>!vals.includes(n));
  box.querySelector('.ufQSug').innerHTML=sug.length?`<span>추천</span>${sug.map(n=>`<button type="button" data-n="${n}">${f(n)}${escapeLife(unit)}</button>`).join('')}`:'';
  box.querySelectorAll('.ufQSug button').forEach(b=>b.onclick=()=>ufQuickSet(mid,ufQuickVals(mid).concat([Number(b.dataset.n)])));
  /* 누적형일 때만 */
  const t=document.getElementById(UF_SPEC[mid].type)?.value;box.hidden=!!t&&t!=='cumulative';
}
(function(){
  const wrap=(fn,mid)=>{const o=window[fn];if(typeof o!=='function')return;window[fn]=function(){const r=o.apply(this,arguments);setTimeout(()=>{try{ufApply(mid);}catch(e){console.warn(e);}},0);return r;};};
  wrap('openDailyCareItemEditor','dailyCareItemModal');
  wrap('openRoutineModal','routineModal');
  wrap('openOneOffRecordEditor','oneOffRecordModal');
  const u=updateDailyCareEditorFields;updateDailyCareEditorFields=function(){const r=u.apply(this,arguments);try{ufQuickRender('dailyCareItemModal');}catch(e){}return r;};
})();

/* ===== 색은 기본 7가지로 (2026-11-24 되돌림)
   잠깐 쓰였던 18색 이름(c_…)이나 추가 색이 저장돼 있으면 가까운 기본 색으로 바꿔 둠 ===== */
(function(){
  const M={c_red:'red',c_orange:'orange',c_yellow:'yellow',c_lime:'green',c_green:'green',c_blue:'blue',c_cyan:'blue',c_purple:'purple',c_pink:'pink',c_coral:'red',c_tangerine:'orange',c_lemon:'yellow',c_mint:'green',c_leaf:'green',c_sky:'blue',c_lavender:'purple',c_rose:'pink',c_gray:'green',lime:'green',teal:'blue',brown:'orange',coral:'red',indigo:'purple',olive:'green',berry:'pink',sky:'blue'};
  try{const v=localStorage.getItem(THEME_KEY);if(v&&M[v]){localStorage.setItem(THEME_KEY,M[v]);applyThemeColor();}}catch(e){}
  try{const ds=loadDailyCareDefinitions();let ch=false;ds.forEach(d=>{if(d&&d.color&&M[d.color]){d.color=M[d.color];ch=true;}});if(ch){saveDailyCareDefinitions(ds);try{renderCustomDailyCare();}catch(e){}}}catch(e){}
})();

/* 위젯도 테마 색을 따라가게 (2026-11-24) */
(function(){
  const base=lgWidgetData;
  lgWidgetData=function(){const d=base.apply(this,arguments);try{const p=THEME_PALETTES[getThemeColor()];d.accentL=p.light.base.gs;d.accentD=p.dark.base.gs;}catch(e){}return d;};
  const st=setThemeColor;setThemeColor=function(){const r=st.apply(this,arguments);try{lgWidgetSync();}catch(e){}return r;};
})();

/* 순환 색도 기본 7가지만 (8번째부터 쓰던 추가 색은 쓰지 않음, 2026-11-24) */
ftColorOfIndex=function(i){let st=FT_CYC.indexOf(getThemeColor());if(st<0)st=3;return FT_CYC[(st+i)%FT_CYC.length];};
try{renderLifeGuide();renderOneOffQuick();renderRecordDashboard();}catch(e){}

/* ===== 라이트/다크를 직접 고른 경우, 나중에 만들어지는 색 표(테마 색·DAILY CARE 색)도 그 모드를 따르게 (2026-11-25)
   (예전엔 폰이 다크면 라이트로 골라도 테마 색 표만 다크 바탕을 썼음 — 초록은 바탕을 안 바꿔서 멀쩡해 보였음) ===== */
(function(){
  let q=0;
  const fix=()=>{q=0;try{if(themeMode()!=='system')applyThemeMode();}catch(e){}};
  new MutationObserver(()=>{if(!q)q=requestAnimationFrame(fix);}).observe(document.head,{childList:true,subtree:true,characterData:true});
  const a=applyThemeColor;applyThemeColor=function(){const r=a.apply(this,arguments);fix();return r;};
  fix();
})();


/* ===== FREE TIME · QUICK LOG 점 색 (2026-11-25): 파스텔에서 채도는 그대로, 밝기만 7% 낮춤
   그래프(RECORD)는 예전 파스텔 그대로 ===== */
const ftDotCache={};
function ftDotHex(c){
  const v=ftHex(c,'g');if(!/^#[0-9a-f]{6}$/i.test(v||''))return v;
  if(ftDotCache[v])return ftDotCache[v];
  let [r,g,b]=[1,3,5].map(k=>parseInt(v.slice(k,k+2),16)/255);const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let H=0,S=0,L=(mx+mn)/2;
  if(mx!==mn){const d=mx-mn;S=L>.5?d/(2-mx-mn):d/(mx+mn);H=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;H/=6;}
  L=Math.max(0,L-.07);
  const f=n=>{const k=(n+H*12)%12,a=S*Math.min(L,1-L);return L-a*Math.max(-1,Math.min(k-3,9-k,1));};
  return ftDotCache[v]='#'+[f(0),f(8),f(4)].map(x=>Math.round(Math.max(0,Math.min(1,x))*255).toString(16).padStart(2,'0')).join('');
}
try{renderLifeGuide();renderOneOffQuick();}catch(e){}

/* ===== 위젯 2×1 새 버전 + 위젯에서 바로 기록 (2026-11-25)
   - 루틴 종류: check(바로 체크) · count(+1) · time(시작/종료) · input(앱 기록창을 홈 화면 위에)
   - 위젯 바탕 '연한 테마색'용 색도 같이 넘김 ===== */
(function(){
  const base=lgWidgetData;
  lgWidgetData=function(){
    const d=base.apply(this,arguments);
    try{
      const rs=loadLifeRoutines(),logs=loadLifeLogs()[d.date]||[];
      (d.blocks||[]).forEach(b=>(b.items||[]).forEach(it=>{
        const r=rs.find(x=>x.id===it.id)||{},lg=logs.find(x=>x&&x.routineId===it.id);
        it.kind=r.legacyKey?'check':r.type==='count'?'count':r.type==='time'?'time':(!r.type||r.type==='check')?'check':'input';
        if(r.type==='count'){it.cnt=Number(lg?.value)||0;it.unit=r.unit||'회';it.target=Number(r.target)||0;}
      }));
      const t=loadActivityTimer();
      if(t&&t.startedAt){const r=rs.find(x=>x.id===t.routineId);d.timer={rid:t.routineId,name:r?r.name:'',start:Date.parse(t.startedAt)};}else d.timer=null;
      const p=THEME_PALETTES[getThemeColor()];d.tintL=p.light.base.gl;d.tintD=p.dark.base.gl;
    }catch(e){}
    return d;
  };
})();
/* 위젯에서 누른 +1 · 시작 (누른 시각으로) */
function lgWidgetCount(id,date,at){
  const r=loadLifeRoutines().find(x=>x.id===id);if(!r)return;
  const k=date||lifeLogKey(),all=loadLifeLogs(),arr=Array.isArray(all[k])?all[k]:[],i=arr.findIndex(x=>x&&x.routineId===id);
  const n=(i>=0?Number(arr[i].value)||0:0)+1,t=Number(r.target)||0,partial=t>0&&n<t;
  const row={routineId:id,completed:!partial,value:n,duration:null,memo:'',loggedAt:new Date(at||Date.now()).toISOString()};if(partial)row.partial=true;
  if(i>=0)arr[i]=row;else arr.push(row);all[k]=arr;saveLifeLogs(all);
  try{renderLifeGuide();renderLifeCalendar();}catch(e){}
}
function lgWidgetStart(id,at){
  const cur=loadActivityTimer();if(cur&&cur.startedAt)return; /* 이미 재는 중이면 건너뜀 */
  lgAt(at,()=>{try{startActivityTimer(id);}catch(e){}});
  try{window.lgTimerNotiSync&&lgTimerNotiSync(true);}catch(e){}
}
/* ===== 위젯 입력 모드: 홈 화면 위 작은 창에 앱의 기록창만 띄움 (B안) ===== */
const LG_WQ=(()=>{try{const q=new URLSearchParams(location.search);return q.get('wq')?{id:q.get('wq')}:null;}catch(e){return null;}})();
if(LG_WQ){
  document.documentElement.classList.add('lgWQ');
  /* 이 작은 창에서는 백업·자동 백업을 돌리지 않음 (앱 본체가 함) */
  const openSel='.routineActionOverlay:not(.hide),.lifeModal:not(.hide),.modal:not(.hide)';
  let opened=false,idle=0;
  setTimeout(()=>{
    try{document.getElementById('obRoot')?.remove();document.getElementById('coachRoot')?.remove();}catch(e){}
    try{lifeNavigate('today');}catch(e){}
    try{if(window.LogonlyWQ&&LogonlyWQ.takePending){const keep=window.LogonlyNotify;window.LogonlyNotify={takePending:()=>LogonlyWQ.takePending()};try{lgPendingRun();}finally{window.LogonlyNotify=keep;}}}catch(e){}
    if(LG_WQ.id==='__sync'){ /* 위젯 새로고침: 화면 없이 최신 기록으로 위젯만 다시 그리고 닫음 */
      try{const w=window.LogonlyWidget;w&&w.update(JSON.stringify(lgWidgetData()));}catch(e){}
      setTimeout(()=>window.LogonlyWQ&&LogonlyWQ.close(),150);return;
    }
    if(window.__lgWqCustom){try{window.__lgWqCustom();}catch(e){}}else
    try{handleRoutineRowTap(null,LG_WQ.id);}catch(e){}
    setTimeout(()=>{opened=!!document.querySelector(openSel);if(!opened){try{lgWidgetSync();}catch(e){}setTimeout(()=>window.LogonlyWQ&&LogonlyWQ.close(),400);}},350);
  },450);
  setInterval(()=>{
    if(!opened)return;
    if(document.querySelector(openSel)){idle=0;return;}
    if(++idle>=2){opened=false;try{lgWidgetSync();}catch(e){}setTimeout(()=>window.LogonlyWQ&&LogonlyWQ.close(),450);}
  },250);
}

/* 위젯 버튼 글자색용 진한 테마색도 넘김 */
(function(){const base=lgWidgetData;lgWidgetData=function(){const d=base.apply(this,arguments);try{const p=THEME_PALETTES[getThemeColor()];d.accentDarkL=p.light.base.gd;d.accentDarkD=p.dark.base.gd;}catch(e){}return d;};})();

/* 위젯 시간대 이름: 내가 정한 이름이 있으면 그 이름 (없으면 짧은 기본 이름) */
(function(){const base=lgWidgetData;lgWidgetData=function(){const d=base.apply(this,arguments);try{const nm=lifeBlockPrefs().names||{};(d.blocks||[]).forEach(b=>{const n=String(nm[b.id]||'').trim();if(n)b.label=n;});}catch(e){}return d;};})();

/* ===== 구글 캘린더 '연결' 상태 (2026-12-01): 폰 권한 + 앱에서 연결함 — 초기화하면 연결도 풀림, 연결할 때 볼 계정 고르기, 연결 해제 ===== */
(function(){
  const N=window.LogonlyCal;if(!N||N.__proxy)return;
  const L='lgCalLinked_v1';
  try{if(localStorage.getItem(L)===null&&N.hasPerm()&&(localStorage.getItem('lgCalPrefs_v1')||localStorage.getItem('lgCalMode_v1')))localStorage.setItem(L,'1');}catch(e){}
  const linked=()=>{try{return localStorage.getItem(L)==='1';}catch(e){return false;}};
  const P={__proxy:true};
  ['calendars','events','add','update','remove','sync','event','setAlarms','revoke'].forEach(k=>{P[k]=function(){try{return N[k].apply(N,arguments);}catch(e){return k==='calendars'||k==='events'?'[]':false;}};});
  P.hasPerm=()=>{try{return N.hasPerm()&&linked();}catch(e){return false;}};
  P.nativePerm=()=>{try{return N.hasPerm();}catch(e){return false;}};
  P.requestPerm=()=>{
    if(P.nativePerm()){setTimeout(()=>window.lgCalLinkAsk&&lgCalLinkAsk(),0);return;}
    try{N.requestPerm();}catch(e){}
    let n=0;const t=setInterval(()=>{n++;if(P.nativePerm()){clearInterval(t);window.lgCalLinkAsk&&lgCalLinkAsk();}else if(n>120)clearInterval(t);},600);
  };
  window.LogonlyCal=P;
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  /* 연결할 때: 어떤 계정의 일정을 볼지 */
  window.lgCalLinkAsk=function(){
    let cals=[];try{cals=JSON.parse(N.calendars()||'[]').filter(c=>c.sync!==false);}catch(e){}
    const accs=[...new Set(cals.map(c=>c.account||'이 폰'))];
    const finish=hide=>{
      try{localStorage.setItem(L,'1');localStorage.setItem('lgCalUse_v1','1');const p=JSON.parse(localStorage.getItem('lgCalPrefs_v1')||'{}');p.hideAcc={};hide.forEach(a=>p.hideAcc[a]=true);localStorage.setItem('lgCalPrefs_v1',JSON.stringify(p));}catch(e){}
      document.getElementById('lgLinkSheet')?.remove();
      try{renderLifeCalendar();}catch(e){}try{renderBackupStatus();}catch(e){}try{lgWidgetSync();}catch(e){}
      try{appToast('구글 캘린더를 연결했어요');}catch(e){}
    };
    if(accs.length<=1){finish([]);return;}
    const s=document.createElement('div');s.id='lgLinkSheet';s.className='routineActionOverlay';
    s.innerHTML=`<div class="routineInputCard" role="dialog" aria-modal="true"><div class="routineActionTitle">어떤 계정의 일정을 볼까요?</div>
      <div class="lgLinkHint">나중에 캘린더 목록에서 바꿀 수 있어요.</div>
      ${accs.map((a,i)=>`<label class="lgLinkRow"><input type="checkbox" checked data-a="${esc(a)}"><span>${esc(a)}<small>${cals.filter(c=>(c.account||'이 폰')===a).length}개 캘린더</small></span></label>`).join('')}
      <div class="routineInputActions"><button type="button" class="lgLinkNo">나중에</button><button type="button" class="primary lgLinkOk">연결</button></div></div>`;
    document.body.appendChild(s);
    s.querySelector('.lgLinkNo').onclick=()=>s.remove();
    s.querySelector('.lgLinkOk').onclick=()=>{const off=[...s.querySelectorAll('input[data-a]')].filter(x=>!x.checked).map(x=>x.dataset.a);if(off.length===accs.length){appAlert('계정을 하나 이상 골라 주세요.');return;}finish(off);};
  };
  /* 연결 해제 */
  window.lgCalUnlink=async function(){
    if(!await appConfirm('구글 캘린더 연결을 해제할까요?\n앱에서 일정이 더 이상 보이지 않아요. 구글 캘린더의 일정은 그대로 있어요.',{ok:'해제'}))return;
    try{['lgCalLinked_v1','lgCalPrefs_v1','lgCalUse_v1'].forEach(k=>localStorage.removeItem(k));localStorage.setItem('lgCalMode_v1','routine');}catch(e){}
    const rv=P.revoke();
    try{renderLifeCalendar();}catch(e){}try{renderBackupStatus();}catch(e){}try{lgWidgetSync();}catch(e){}
    appToast(rv?'연결을 해제했어요. 앱을 완전히 닫으면 폰 권한도 꺼져요':'연결을 해제했어요');
  };
  /* 전체 초기화하면 폰 권한도 돌려줌 */
  try{const pc=preserveAutoBackupsWhileClearing;preserveAutoBackupsWhileClearing=function(){const r=pc.apply(this,arguments);try{P.revoke();}catch(e){}return r;};}catch(e){}
})();

/* ===== 캘린더: 루틴 | 일정 전환 — 폰의 구글 캘린더 일정 보기·추가·수정·삭제 (2026-11-27, 앱 전용) ===== */
(function(){
  if(!window.LogonlyCal)return;
  const C=window.LogonlyCal,KEY='lgCalMode_v1';
  const mode=()=>{try{if(localStorage.getItem('lgCalUse_v1')==='0')return 'routine';return localStorage.getItem(KEY)==='sched'?'sched':'routine';}catch(e){return 'routine';}};
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pad=n=>String(n).padStart(2,'0');
  const keyOf=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  const ukeyOf=ms=>{const d=new Date(ms);return `${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())}`;};
  const hm=ms=>{const d=new Date(ms),h=d.getHours(),m=d.getMinutes();return `${h<12?'오전':'오후'} ${h%12||12}:${pad(m)}`;};
  let cache={from:0,to:0,list:[],at:0},cals=null;
  function calList(){if(!cals){try{cals=JSON.parse(C.calendars()||'[]');}catch(e){cals=[];}}return cals;}
  /* 앱에서 보일 캘린더 · 앱 안 색 (폰 캘린더 설정은 그대로 둠) */
  const PK='lgCalPrefs_v1';
  function prefs(){try{const p=JSON.parse(localStorage.getItem(PK)||'{}');p.sel=p.sel||{};p.color=p.color||{};p.hideAcc=p.hideAcc||{};return p;}catch(e){return {sel:{},color:{},hideAcc:{}};}}
  const accOf=c=>c.account||'이 폰';
  /* 폰에서 받아 오는 캘린더만 (받아 오지 않는 캘린더는 일정이 없어서 뺌) */
  function usable(){return calList().filter(c=>c.sync!==false);}
  function savePrefs(p){try{localStorage.setItem(PK,JSON.stringify(p));}catch(e){}}
  function shown(calId){const p=prefs(),k=String(calId);const c=calList().find(x=>x.id===calId);if(c&&(c.sync===false||p.hideAcc[accOf(c)]))return false;if(k in p.sel)return !!p.sel[k];return c?c.visible!==false:true;}
  function colorOf(e){const p=prefs();return p.color[String(e.cal)]||e.color;}
  function calColor(c){const p=prefs();return p.color[String(c.id)]||c.color;}
  function load(force){
    const y=calendarCursor.getFullYear(),m=calendarCursor.getMonth();
    const from=new Date(y,m,1).getTime()-7*864e5,to=new Date(y,m+1,1).getTime()+7*864e5;
    if(!force&&cache.from===from&&cache.to===to&&Date.now()-cache.at<15000)return cache.list;
    let list=[];try{list=JSON.parse(C.events(from,to)||'[]');}catch(e){}
    list=list.filter(e=>shown(e.cal)).map(e=>Object.assign(e,{color:colorOf(e)}));
    cache={from,to,list,at:Date.now()};return list;
  }
  /* 날짜별 일정 */
  function byDay(list){
    const map={};
    list.forEach(e=>{
      const days=[];
      if(e.allDay){let t=e.begin;const end=Math.max(e.end,e.begin+1);while(t<end){days.push(ukeyOf(t));t+=864e5;}}
      else{const s=new Date(e.begin);s.setHours(0,0,0,0);const endMs=Math.max(e.end-1,e.begin);for(let d=new Date(s);d.getTime()<=endMs;d.setDate(d.getDate()+1))days.push(keyOf(d));}
      days.forEach(k=>(map[k]=map[k]||[]).push(e));
    });
    Object.values(map).forEach(a=>a.sort((x,y)=>(y.allDay-x.allDay)||(x.begin-y.begin)));
    return map;
  }
  function tabs(){
    const wrap=document.querySelector('#viewCalendar .calWrap');if(!wrap)return;
    let t=wrap.querySelector('.lgCalTabs');
    if(!t){t=document.createElement('div');t.className='lgCalTabs';t.innerHTML='<button type="button" data-m="routine">루틴</button><button type="button" data-m="sched">일정</button>';wrap.insertBefore(t,wrap.firstChild);
      t.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;try{localStorage.setItem(KEY,b.dataset.m);}catch(e){}renderLifeCalendar();});}
    t.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.m===mode()));
    t.classList.toggle('hide',!lgCalUseOn());
    let tl=wrap.querySelector('.lgCalTools');
    if(!tl){tl=document.createElement('div');tl.className='lgCalTools';tl.innerHTML='<button type="button" class="lgSync" onclick="lgCalSync()"><span class="ic">⟳</span><span class="tx">동기화</span></button><button type="button" onclick="lgCalListOpen()">목록</button>';t.after(tl);}
    let row=wrap.querySelector('.lgTopRow');if(!row){row=document.createElement('div');row.className='lgTopRow';wrap.insertBefore(row,wrap.firstChild);}
    if(t.parentElement!==row)row.appendChild(t);if(tl.parentElement!==row)row.appendChild(tl);
    tl.classList.toggle('hide',!(mode()==='sched'&&C.hasPerm()));
  }
  function paint(){
    const v=document.getElementById('viewCalendar');if(!v)return;
    tabs();
    const on=mode()==='sched';v.classList.toggle('lgSched',on);v.classList.toggle('lgPermOk',!!C.hasPerm());
    document.querySelectorAll('#calendarGrid .lgEvs').forEach(x=>x.remove());
    if(!on||!C.hasPerm())return;
    const map=byDay(load(false));
    document.querySelectorAll('#calendarGrid .calDay:not(.blank)').forEach(b=>{
      const m=(b.getAttribute('onclick')||'').match(/'(\d{4}-\d{2}-\d{2})'/);if(!m)return;
      const a=map[m[1]]||[];if(!a.length)return;
      const box=document.createElement('div');box.className='lgEvs';
      box.innerHTML=a.slice(0,3).map(e=>e.allDay?`<span class="lgEv all" style="--c:${e.color}">${esc(e.title||'(제목 없음)')}</span>`:`<span class="lgEv" style="--c:${e.color}">${esc(e.title||'(제목 없음)')}</span>`).join('')+(a.length>3?`<span class="lgEvMore">+${a.length-3}</span>`:'');
      b.appendChild(box);
    });
  }
  const rc=renderLifeCalendar;renderLifeCalendar=function(){const r=rc.apply(this,arguments);try{paint();}catch(e){}return r;};
  const rd=renderCalendarDetail;renderCalendarDetail=function(k){
    const r=rd.apply(this,arguments);
    if(mode()!=='sched')return r;
    const root=document.getElementById('calendarDetail');if(!root||!k)return r;
    const dt=parseDateKeyLocal(k),w=['일','월','화','수','목','금','토'][dt.getDay()];
    const head=`<div class="calSelHead"><div><b>${dt.getMonth()+1}월 ${dt.getDate()}일 ${w}요일</b>${k===getLocalDateKey(new Date())?'<span class="calSelTag">오늘</span>':''}</div><button type="button" onclick="lgEvOpen(null,'${k}')">+ 일정</button></div>`;
    if(!C.hasPerm()){root.innerHTML=head+`<div class="lgEvPerm"><b>구글 캘린더 일정 보기</b><p>폰의 캘린더(구글 캘린더)에 있는 일정을 여기서 보고, 추가·수정·삭제할 수 있어요. 바꾼 내용은 구글 캘린더에도 그대로 반영돼요.</p><button type="button" class="primary" onclick="lgCalAsk()">캘린더 연결하기</button></div>`;return r;}
    const a=byDay(load(false))[k]||[];
    root.innerHTML=head+(a.length?`<div class="lgEvList">${a.map(e=>`<button type="button" class="lgEvRow" onclick="lgEvOpen(${e.id},'${k}',${e.begin})"><i style="background:${e.color}"></i><span class="t">${e.allDay?'하루 종일':hm(e.begin)}</span><span class="n"><b>${esc(e.title||'(제목 없음)')}</b>${e.loc?`<small>${esc(e.loc)}</small>`:''}</span></button>`).join('')}</div>`:'<div class="lgEvEmpty">이날은 일정이 없어요</div>');
    return r;
  };
  window.lgCalReload=function(){cache.at=0;cals=null;};
  window.lgCalList=function(){return calList();};
  window.lgCalAsk=function(){
    C.requestPerm();let n=0;const t=setInterval(()=>{if(C.hasPerm()||++n>120){clearInterval(t);cals=null;cache.at=0;if(C.hasPerm()){try{C.sync();}catch(e){}setTimeout(()=>{cache.at=0;renderLifeCalendar();},3000);}renderLifeCalendar();}},500);
  };
  let syncing=false;
  window.lgCalSync=function(){
    if(syncing)return;syncing=true;
    const b=document.querySelector('.lgCalTools .lgSync');b&&b.classList.add('busy');b&&(b.querySelector('.tx').textContent='동기화 중');
    let ok=false;try{ok=C.sync();}catch(e){}
    const re=()=>{cals=null;cache.at=0;try{renderLifeCalendar();}catch(e){}};
    setTimeout(re,2500);
    setTimeout(()=>{re();syncing=false;const b2=document.querySelector('.lgCalTools .lgSync');if(b2){b2.classList.remove('busy');b2.querySelector('.tx').textContent='동기화';}try{showToast&&showToast(ok?'구글 캘린더와 맞췄어요':'동기화할 계정이 없어요');}catch(e){}},6000);
  };
  /* ----- 캘린더 목록: 보일 캘린더 고르기 · 앱 안 색 ----- */
  const PAL=['#D96A6A','#E8915B','#E6B84A','#7DB86A','#3E8A5A','#4FB3BF','#5E9BD6','#3F5AA8','#8E7CC3','#B57BB0','#E39BB5','#7D8796'];
  window.lgCalListOpen=function(){
    let s=document.getElementById('lgCalListSheet');
    if(!s){s=document.createElement('div');s.id='lgCalListSheet';s.className='routineActionOverlay hide';s.onclick=e=>{if(e.target===s)lgCalListClose();};document.body.appendChild(s);}
    cals=null;const all=usable(),groups={},P=prefs();
    all.forEach(c=>{(groups[accOf(c)]=groups[accOf(c)]||[]).push(c);});
    const vis=Object.keys(groups).filter(a=>!P.hideAcc[a]),hid=Object.keys(groups).filter(a=>P.hideAcc[a]);
    s.innerHTML=`<div class="routineInputCard lgCalListCard" role="dialog" aria-modal="true"><div class="routineActionTitle">캘린더 목록</div><div class="lgCalListHint">체크한 캘린더만 앱에 보여요. 색 네모를 누르면 앱 안에서 쓸 색을 고를 수 있어요. 쓰지 않는 계정은 '숨기기'로 목록에서 뺄 수 있어요.</div><label class="lgCalUse"><span>캘린더 화면에 일정 보기 쓰기</span><input type="checkbox" ${lgCalUseOn()?'checked':''} onchange="lgCalUse(this.checked)"></label>`+
      vis.map(acc=>`<div class="lgCalAcc"><span>${esc(acc)}</span><button type="button" onclick="lgCalHideAcc('${esc(acc)}',true)">숨기기</button></div>`+groups[acc].map(c=>`<div class="lgCalItem" data-id="${c.id}"><button type="button" class="sw" style="background:${calColor(c)}" onclick="lgCalPal(${c.id})" aria-label="색 고르기"></button><span class="nm">${esc(c.name)}</span><label class="ck"><input type="checkbox" ${shown(c.id)?'checked':''} onchange="lgCalPick(${c.id},this.checked)"><i></i></label></div><div class="lgCalPal hide" id="lgCalPal${c.id}">${PAL.map(h=>`<button type="button" style="background:${h}" onclick="lgCalSetColor(${c.id},'${h}')"></button>`).join('')}<button type="button" class="orig" onclick="lgCalSetColor(${c.id},'')">원래 색</button></div>`).join('')).join('')+
      (hid.length?`<div class="lgCalAcc lgHidHd"><span>숨긴 계정</span></div>`+hid.map(acc=>`<div class="lgCalHid"><span>${esc(acc)}</span><button type="button" onclick="lgCalHideAcc('${esc(acc)}',false)">다시 보이기</button></div>`).join(''):'')+
      `<div class="routineInputActions lgCalListBtns"><button type="button" class="primary" onclick="lgCalListClose()">확인</button></div></div>`;
    s.classList.remove('hide');
  };
  window.lgCalListClose=function(){document.getElementById('lgCalListSheet')?.classList.add('hide');cache.at=0;renderLifeCalendar();};
  window.lgCalHideAcc=function(acc,on){const p=prefs();if(on)p.hideAcc[acc]=true;else delete p.hideAcc[acc];savePrefs(p);lgCalListOpen();};
  /* 일정 보기 쓰기 (끄면 캘린더는 루틴만) */
  window.lgCalUseOn=function(){try{return localStorage.getItem('lgCalUse_v1')!=='0';}catch(e){return true;}};
  window.lgCalUse=function(on){try{localStorage.setItem('lgCalUse_v1',on?'1':'0');if(!on)localStorage.setItem(KEY,'routine');}catch(e){}if(!on){lgCalListClose();}};
  window.lgCalPick=function(id,on){const p=prefs();p.sel[String(id)]=!!on;savePrefs(p);};
  window.lgCalPal=function(id){document.querySelectorAll('.lgCalPal').forEach(x=>{if(x.id!=='lgCalPal'+id)x.classList.add('hide');});document.getElementById('lgCalPal'+id)?.classList.toggle('hide');};
  window.lgCalSetColor=function(id,h){const p=prefs();if(h)p.color[String(id)]=h;else delete p.color[String(id)];savePrefs(p);const c=calList().find(x=>x.id===id);const sw=document.querySelector(`.lgCalItem[data-id="${id}"] .sw`);if(sw&&c)sw.style.background=calColor(c);document.getElementById('lgCalPal'+id)?.classList.add('hide');};

  /* ----- 날짜를 누르면 작은 창: 그날 일정 ----- */
  window.lgDayPop=function(k){
    if(mode()!=='sched'||!C.hasPerm())return;
    let s=document.getElementById('lgDayPop');
    if(!s){s=document.createElement('div');s.id='lgDayPop';s.className='lgDayPopWrap hide';s.onclick=e=>{if(e.target===s)s.classList.add('hide');};document.body.appendChild(s);}
    const dt=parseDateKeyLocal(k),w=['일','월','화','수','목','금','토'][dt.getDay()];
    const a=byDay(load(false))[k]||[];
    s.innerHTML=`<div class="lgDayPop" role="dialog"><div class="hd"><b>${dt.getMonth()+1}월 ${dt.getDate()}일 (${w})</b><span>${a.length?a.length+'개 일정':''}</span><button type="button" class="add" onclick="document.getElementById('lgDayPop').classList.add('hide');lgEvOpen(null,'${k}')" aria-label="일정 추가">+</button></div>`+
      (a.length?`<div class="bd">${a.map(e=>`<button type="button" class="r" onclick="document.getElementById('lgDayPop').classList.add('hide');lgEvOpen(${e.id},'${k}',${e.begin})"><i style="background:${e.color}"></i><span class="t">${e.allDay?'하루 종일':hm(e.begin)}</span><span class="n">${esc(e.title||'(제목 없음)')}</span></button>`).join('')}</div>`:'<div class="bd empty">일정이 없어요</div>')+`</div>`;
    s.classList.remove('hide');
  };
  document.addEventListener('click',ev=>{
    if(mode()!=='sched')return;
    const d=ev.target.closest&&ev.target.closest('#calendarGrid .calDay:not(.blank)');if(!d)return;
    const m=(d.getAttribute('onclick')||'').match(/'(\d{4}-\d{2}-\d{2})'/);if(!m)return;
    if(m[1]!==calendarSelectedKey)return; /* 처음 누르면 날짜만 고르고, 고른 날을 다시 누르면 작은 창 */
    setTimeout(()=>lgDayPop(m[1]),30);
  },true); /* 먼저 잡아야 함: 날짜를 누르면 달력이 새로 그려져서 나중엔 못 찾음 */
  /* 달 넘기기는 원래대로 좌우 밀기만 */
  /* 앱으로 돌아오면 새로 불러오기 (구글 캘린더에서 바꾼 것 반영) */
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&mode()==='sched'){cache.at=0;cals=null;try{renderLifeCalendar();}catch(e){}}});

  /* ----- 일정 입력창 (앱 입력창 모양 그대로) ----- */
  let cur=null;
  function sheet(){
    let s=document.getElementById('lgEvSheet');if(s)return s;
    s=document.createElement('div');s.id='lgEvSheet';s.className='routineActionOverlay hide';
    s.onclick=e=>{if(e.target===s)lgEvClose();};
    s.innerHTML=`<div class="routineInputCard lgEvCard" role="dialog" aria-modal="true">
      <div class="routineActionTitle" id="lgEvTitle">일정</div>
      <div class="lgEvF"><input id="lgEvName" class="routineInputText" placeholder="제목"></div>
      <label class="lgEvAll"><input type="checkbox" id="lgEvAllDay" onchange="lgEvAllDay()"> 하루 종일</label>
      <div class="lgEvRowF"><span>시작</span><input type="date" id="lgEvSD" class="routineInputText"><input type="time" id="lgEvST" class="routineInputText lgT"></div>
      <div class="lgEvRowF"><span>종료</span><input type="date" id="lgEvED" class="routineInputText"><input type="time" id="lgEvET" class="routineInputText lgT"></div>
      <div class="lgEvF"><input id="lgEvLoc" class="routineInputText" placeholder="장소"></div>
      <div class="lgEvF"><textarea id="lgEvMemo" class="routineInputText" rows="2" placeholder="메모"></textarea></div>
      <div class="lgEvF lgEvCalF"><span>캘린더</span><select id="lgEvCal" class="routineInputText"></select></div>
      <div class="lgEvNote hide" id="lgEvNote">반복 일정이에요. 제목·장소·메모만 여기서 바꿀 수 있고, 바꾸면 반복 전체에 반영돼요. 삭제하면 반복 일정이 모두 지워져요.</div>
      <div class="routineInputActions lgEvBtns"><button type="button" id="lgEvDel" class="lgEvDelBtn" onclick="lgEvDelete()">삭제</button><button type="button" onclick="lgEvClose()">취소</button><button type="button" class="primary" onclick="lgEvSave()">저장</button></div>
    </div>`;
    document.body.appendChild(s);return s;
  }
  const dval=d=>keyOf(d),tval=d=>`${pad(d.getHours())}:${pad(d.getMinutes())}`;
  window.lgEvAllDay=function(){const on=document.getElementById('lgEvAllDay').checked;document.querySelectorAll('#lgEvSheet .lgT').forEach(x=>x.classList.toggle('hide',on));};
  
  window.lgEvClose=function(){document.getElementById('lgEvSheet')?.classList.add('hide');cur=null;};
  function after(k){cache.at=0;lgEvClose();renderLifeCalendar();if(k){try{selectCalendarDate(k);}catch(e){}}}
  window.lgEvSave=function(){
    const $=x=>document.getElementById(x);
    const title=$('lgEvName').value.trim();if(!title){$('lgEvName').focus();return;}
    const ad=$('lgEvAllDay').checked,sd=$('lgEvSD').value,ed=$('lgEvED').value||sd;if(!sd)return;
    let begin,end;
    if(ad){const [a,b,c]=sd.split('-').map(Number),[x,y,z]=(ed<sd?sd:ed).split('-').map(Number);begin=Date.UTC(a,b-1,c);end=Date.UTC(x,y-1,z)+864e5;}
    else{begin=new Date(`${sd}T${$('lgEvST').value||'09:00'}`).getTime();end=new Date(`${ed}T${$('lgEvET').value||'10:00'}`).getTime();if(!(end>begin))end=begin+3600e3;}
    const o={title,loc:$('lgEvLoc').value.trim(),memo:$('lgEvMemo').value.trim(),allDay:ad,begin,end};
    let ok;
    if(cur){o.id=cur.id;o.rrule=cur.rrule||'';ok=C.update(JSON.stringify(o));}
    else{o.cal=Number($('lgEvCal').value);try{localStorage.setItem('lgEvLastCal',String(o.cal));}catch(e){}ok=C.add(JSON.stringify(o))>0;}
    if(!ok){try{appAlert('저장하지 못했어요. 이 캘린더가 수정 가능한지 확인해 주세요.');}catch(e){}return;}
    after(sd);
  };
  window.lgEvDelete=async function(){
    if(!cur)return;
    const msg=cur.rrule?'반복 일정 전체를 삭제할까요?':'이 일정을 삭제할까요?';
    let yes=false;try{yes=await appConfirm(msg);}catch(e){yes=confirm(msg);}
    if(!yes)return;
    const k=calendarSelectedKey;
    if(!C.remove(cur.id)){try{appAlert('삭제하지 못했어요.');}catch(e){}return;}
    after(k);
  };
  try{renderLifeCalendar();}catch(e){}
})();

/* 설정 > FEATURES: 구글 캘린더 (연결 · 캘린더 목록 · 동기화) — 앱 전용 */
(function(){
  if(!window.LogonlyCal)return;
  const C=window.LogonlyCal;
  function row(){
    let r=document.getElementById('lgCalSetRow');
    if(!r){
      const sec=[...document.querySelectorAll('#viewBackup .backupCard')].find(x=>(x.querySelector('.backupCardTitle')||{}).textContent==='FEATURES');if(!sec)return;
      r=document.createElement('div');r.id='lgCalSetRow';r.className='backupPart settingLinkRow tapRow';r.setAttribute('role','button');r.tabIndex=0;
      r.innerHTML='<div><div class="backupSubTitle">구글 캘린더</div><div class="backupHint" id="lgCalSetHint"></div></div>';
      r.onclick=()=>{if(!C.hasPerm()){lgCalAsk();setTimeout(hint,1500);}else lgCalListOpen();};
      sec.appendChild(r);
    }
    hint();
  }
  function hint(){
    const h=document.getElementById('lgCalSetHint');if(!h)return;
    if(!C.hasPerm()){h.textContent='연결 안 됨 · 눌러서 폰의 구글 캘린더와 연결';document.getElementById('lgCalOff')?.remove();return;}
    h.textContent=(window.lgCalUseOn&&!lgCalUseOn())?'연결됨 · 캘린더에서 일정 보기 꺼 둠':'연결됨 · 보일 계정·캘린더 · 색 · 동기화';
    let u=document.getElementById('lgCalOff');const r=document.getElementById('lgCalSetRow');
    if(!u&&r){u=document.createElement('button');u.type='button';u.id='lgCalOff';u.className='lgCalOff';u.textContent='연결 해제';u.onclick=e=>{e.stopPropagation();lgCalUnlink();};r.appendChild(u);}
  }
  const rb=renderBackupStatus;renderBackupStatus=function(){const r=rb.apply(this,arguments);try{row();}catch(e){}return r;};
  try{row();}catch(e){}
})();

/* 위젯이 앱과 다르게 보이지 않도록: 기록·타이머가 바뀔 때마다, 앱을 나갈 때 바로 위젯에 알림 */
(function(){
  const push=()=>{try{lgWidgetSync();}catch(e){}};
  const a=saveLifeLogs;saveLifeLogs=function(){const r=a.apply(this,arguments);push();return r;};
  const b=saveActivityTimer;saveActivityTimer=function(){const r=b.apply(this,arguments);push();return r;};
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState!=='hidden')return;
    try{const w=window.LogonlyWidget;if(w&&w.update&&!(typeof tdIsPast==='function'&&tdIsPast()))w.update(JSON.stringify(lgWidgetData()));}catch(e){}
  });
})();

/* 저장을 한 번 눌러도 안 되던 문제: 글자 입력 중(키보드가 떠 있을 때) 버튼을 누르면
   키보드가 먼저 내려가면서 화면이 움직여 누른 자리가 버튼에서 벗어남 → 버튼을 누를 땐 입력칸 초점을 유지해서 화면이 안 움직이게 */
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest&&e.target.closest('button,[role="button"]');if(!b||b.disabled)return;
  const a=document.activeElement;if(!a||!/^(INPUT|TEXTAREA)$/.test(a.tagName))return;
  if(/^(checkbox|radio|range|color|file|date|time|datetime-local|month)$/i.test(a.type||''))return;
  if(b.contains(a))return;
  e.preventDefault();
},true);

/* 여러 개 입력칸(태그): 빈 칸에서 지우기(←)를 누르면 마지막 것을 지움 */
document.addEventListener('keydown',e=>{
  const t=e.target;if(!t||!t.classList||!t.classList.contains('tplAdd')||t.value!=='')return;
  if(e.key!=='Backspace'&&e.keyCode!==8)return;
  const m=(t.getAttribute('oninput')||'').match(/tplFilterChips\((\d+)/);if(!m||typeof tplS==='undefined'||!tplS)return;
  const i=+m[1],a=tplS.vals[i];if(!Array.isArray(a)||!a.length)return;
  e.preventDefault();tplMultiDel(i,a.length-1);
  setTimeout(()=>{const n=[...document.querySelectorAll('.tplAdd')].find(x=>(x.getAttribute('oninput')||'').includes('tplFilterChips('+i+','));n&&n.focus();},30);
});

/* ===== 기록 종류 통일 1단계 (2026-11-29)
   일상 루틴 · 프리타임에서도 숫자 · 상태 · 프리다이빙 기록을 쓸 수 있게.
   저장은 퀵로그 방식 그대로(숨은 퀵로그 항목 rl_루틴id)에 하고, 루틴은 '했음'만 따라감 → 기존 기록은 손대지 않음 ===== */
const LT_TYPES={numeric:'숫자 · 잰 값을 기록',mood:'상태 · 1~5단계와 메모',static:'프리다이빙 · 훈련 타이머와 다이빙 기록'};
const ltDefId=rid=>'rl_'+rid;
function ltOf(r){return r&&r.lt&&LT_TYPES[r.lt]?r.lt:'';}
function ltEnsureDef(r){
  const lt=ltOf(r);if(!lt)return;
  const defs=loadOneOffDefinitions(),id=ltDefId(r.id),i=defs.findIndex(d=>d.id===id);
  const d={...(i>=0?defs[i]:{}),id,icon:r.icon||'',name:r.name,type:lt,unit:lt==='numeric'?String(r.ltUnit||''):'',hidden:true};
  if(i>=0)defs[i]=d;else defs.push(d);
  saveOneOffDefinitions(defs);
  if(lt==='numeric'){try{syncOneOffNumericDefs();}catch(e){}}
}
function ltDropDef(rid){
  const defs=loadOneOffDefinitions(),id=ltDefId(rid);if(!defs.some(d=>d.id===id))return;
  saveOneOffDefinitions(defs.filter(d=>d.id!==id));try{syncOneOffNumericDefs();}catch(e){}
}
/* 그날 기록이 있는지 (퀵로그와 같은 기준) */
function ltCount(r,k){
  const lt=ltOf(r),id=ltDefId(r.id);
  try{
    if(lt==='static')return {n:stSessions(k).length};
    if(lt==='numeric'){const v=dailyCareNumericValue(k,id);if(v===null||v===undefined||v===''||!isFinite(Number(v)))return {n:0};return {n:1,t:`${formatDailyCareNumber(v)}${r.ltUnit||''}`};}
    const a=oneOffLogsOn(k,id);
    if(!a.length)return {n:0};
    const x=a[a.length-1].x;return {n:a.length,t:lt==='mood'?(MOOD_LABELS[x.value]||''):''};
  }catch(e){return {n:0};}
}
/* 루틴의 '했음'을 퀵로그 기록에 맞춤 */
let ltSyncing=false;
function ltSync(keys){
  if(ltSyncing)return;ltSyncing=true;
  try{
    const rs=loadLifeRoutines().filter(ltOf);if(!rs.length)return;
    const all=loadLifeLogs();let ch=false;
    (keys||[lifeLogKey()]).filter(Boolean).forEach(k=>{
      const arr=Array.isArray(all[k])?all[k]:[];
      rs.forEach(r=>{
        const c=ltCount(r,k),i=arr.findIndex(x=>x&&x.routineId===r.id);
        if(c.n>0){
          const memo=c.t||'';
          if(i<0){arr.push({routineId:r.id,completed:true,value:null,duration:null,memo,loggedAt:new Date().toISOString(),linked:true});ch=true;}
          else if(arr[i].linked&&(arr[i].memo!==memo||!arr[i].completed)){arr[i]={...arr[i],completed:true,memo};ch=true;}
        }else if(i>=0&&arr[i].linked){arr.splice(i,1);ch=true;}
      });
      all[k]=arr;
    });
    if(ch)saveLifeLogs(all);
  }catch(e){}finally{ltSyncing=false;}
}
(function(){
  /* 루틴 편집창: 기록 종류에 숫자 · 상태 · 프리다이빙 추가 */
  const sel=document.getElementById('rType');
  if(sel)Object.keys(LT_TYPES).forEach(v=>{if(!sel.querySelector(`option[value="${v}"]`)){const o=document.createElement('option');o.value=v;o.textContent=LT_TYPES[v];sel.appendChild(o);}});
  const co=document.getElementById('rCountOptions');
  if(co&&!document.getElementById('rLtUnitWrap')){
    const w=document.createElement('div');w.id='rLtUnitWrap';w.className='lifeField hide';
    w.innerHTML='<label>단위 (선택)</label><input id="rLtUnit" maxlength="8" placeholder="kg">';
    co.after(w);
  }
  const tf=toggleRoutineTypeFields;toggleRoutineTypeFields=function(){const r=tf.apply(this,arguments);try{document.getElementById('rLtUnitWrap')?.classList.toggle('hide',document.getElementById('rType').value!=='numeric');}catch(e){}return r;};
  const om=RW_ORIG_OPEN;
  /* 편집창을 열 때: 숨은 기록 종류를 다시 보여 줌 */
  const op=openRoutineModal;openRoutineModal=function(id){
    const r=op.apply(this,arguments);
    try{const rt=id&&loadLifeRoutines().find(x=>x.id===id);if(rt&&ltOf(rt)){document.getElementById('rType').value=rt.lt;const u=document.getElementById('rLtUnit');if(u)u.value=rt.ltUnit||'';toggleRoutineTypeFields();}}catch(e){}
    return r;
  };
  /* 저장: 숫자·상태·프리다이빙은 '체크' 루틴으로 저장하고 기록 종류를 따로 붙임 */
  const sv=saveRoutineFromModal;saveRoutineFromModal=function(){
    const t=document.getElementById('rType'),type=t?t.value:'';
    const idEl=document.getElementById('rId');
    if(idEl&&!idEl.value)idEl.value=`life_${Date.now()}_${Math.random().toString(36).slice(2,6)}`;
    const id=idEl?idEl.value:'';
    const unit=(document.getElementById('rLtUnit')?.value||'').trim();
    const isLt=!!LT_TYPES[type];
    if(isLt)t.value='check';
    const r=sv.apply(this,arguments);
    if(isLt)t.value=type;
    try{
      const list=loadLifeRoutines(),i=list.findIndex(x=>x.id===id);
      if(i>=0){
        if(isLt){list[i]={...list[i],type:'check',lt:type,ltUnit:type==='numeric'?unit:''};saveLifeRoutines(list);ltEnsureDef(list[i]);ltSync([lifeLogKey()]);renderLifeGuide();}
        else if(list[i].lt){const n={...list[i]};delete n.lt;delete n.ltUnit;list[i]=n;saveLifeRoutines(list);ltDropDef(id);}
      }
    }catch(e){}
    return r;
  };
  /* 루틴을 지우면 숨은 퀵로그 항목도 정리 (기록은 그대로 남음) */
  const dl=deleteRoutineFromModal;deleteRoutineFromModal=async function(){
    const id=document.getElementById('rId')?.value;const r=await dl.apply(this,arguments);
    try{if(id&&!loadLifeRoutines().some(x=>x.id===id))ltDropDef(id);}catch(e){}
    return r;
  };
  /* 누르면: 그 기록 종류의 입력창 */
  const tap=handleRoutineRowTap;handleRoutineRowTap=function(ev,id){
    if(ev&&ev.target&&ev.target.closest&&ev.target.closest('button,input,select,textarea,a'))return tap.apply(this,arguments);
    const r=loadLifeRoutines().find(x=>x.id===id);
    if(r&&ltOf(r)){ltEnsureDef(r);openOneOffQuick(ltDefId(id));return;}
    return tap.apply(this,arguments);
  };
  const tg=toggleLifeRoutine;toggleLifeRoutine=function(id){
    const r=loadLifeRoutines().find(x=>x.id===id);
    if(r&&ltOf(r)){ltEnsureDef(r);openOneOffQuick(ltDefId(id));return;}
    return tg.apply(this,arguments);
  };
  /* 퀵로그 목록·설정에는 숨은 항목(rl_)을 안 보이게 */
  let hideLinked=0;
  const ld=loadOneOffDefinitions;loadOneOffDefinitions=function(){const a=ld.apply(this,arguments);return hideLinked?a.filter(d=>!String(d.id).startsWith('rl_')):a;};
  ['renderOneOffSettings','renderOneOffQuick'].forEach(n=>{const f=window[n];if(typeof f!=='function')return;window[n]=function(){hideLinked++;try{return f.apply(this,arguments);}finally{hideLinked--;}};});
  /* 화면을 그릴 때마다 '했음' 맞추기 */
  const rg=renderLifeGuide;renderLifeGuide=function(){try{ltSync([lifeLogKey(),typeof activeDateKey!=='undefined'?activeDateKey:null]);}catch(e){}return rg.apply(this,arguments);};
  const so=saveOneOffLogs;saveOneOffLogs=function(){const r=so.apply(this,arguments);setTimeout(()=>{try{ltSync([lifeLogKey(),typeof activeDateKey!=='undefined'?activeDateKey:null]);renderLifeGuide();}catch(e){}},0);return r;};
  try{const ks=[];for(let i=0;i<7;i++){const d=new Date();d.setDate(d.getDate()-i);ks.push(getLocalDateKey(d));}ltSync(ks);}catch(e){}
  /* 위젯: 이런 루틴은 체크 대신 기록창(프리다이빙은 앱) */
  if(typeof lgWidgetData==='function'){
    const wd=lgWidgetData;lgWidgetData=function(){
      const d=wd.apply(this,arguments);
      try{const rs=loadLifeRoutines();(d.blocks||[]).forEach(b=>(b.items||[]).forEach(it=>{const r=rs.find(x=>x.id===it.id);const lt=ltOf(r);if(lt)it.kind=lt==='static'?'app':'input';}));}catch(e){}
      return d;
    };
  }
})();

/* 루틴 추가 단계 화면에도 숫자 · 상태 · 프리다이빙 */
(function(){
  if(typeof RW_TYPES==='undefined')return;
  [{id:'numeric',ic:'pulse',name:'숫자',desc:'잰 값을 기록',ex:'체중 52.3kg'},
   {id:'mood',ic:'heart',name:'상태',desc:'1~5단계와 메모',ex:'컨디션 좋음'},
   {id:'static',ic:'wind',name:'프리다이빙',desc:'훈련 타이머와 다이빙 기록',ex:'CO2 8세트'}].forEach(t=>{if(!RW_TYPES.some(x=>x.id===t.id))RW_TYPES.push(t);});
})();

/* 숫자 기록·프리다이빙 기록 뒤에도 루틴 '했음' 맞추기 */
(function(){
  const run=()=>setTimeout(()=>{try{ltSync([lifeLogKey(),typeof activeDateKey!=='undefined'?activeDateKey:null]);renderLifeGuide();}catch(e){}},0);
  ['saveCustomDailyCareNumericPopup','clearCustomDailyCareNumericPopup'].forEach(n=>{const f=window[n];if(typeof f==='function')window[n]=function(){const r=f.apply(this,arguments);run();return r;};});
  const rq=renderOneOffQuick;renderOneOffQuick=function(){const r=rq.apply(this,arguments);try{ltSync([lifeLogKey()]);}catch(e){}return r;};
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')run();});
})();

/* ===== 기록 종류 통일 1단계 (2) 퀵로그에도 횟수 · 시간 (2026-11-29)
   저장은 퀵로그 '숫자' 방식 그대로(그날 합계) → 단위만 회/분. 어떤 종류인지는 qlKinds_v1에 따로 ===== */
const QK_KEY='qlKinds_v1',QT_KEY='qlTimer_v1';
function qkAll(){try{return JSON.parse(localStorage.getItem(QK_KEY)||'{}')||{};}catch(e){return {};}}
function qkOf(id){return qkAll()[id]||'';}
function qkSet(id,k){const a=qkAll();if(k)a[id]=k;else delete a[id];try{localStorage.setItem(QK_KEY,JSON.stringify(a));}catch(e){}}
function qtGet(){try{const t=JSON.parse(localStorage.getItem(QT_KEY)||'null');return t&&t.id&&t.start?t:null;}catch(e){return null;}}
function qtSet(t){try{if(t)localStorage.setItem(QT_KEY,JSON.stringify(t));else localStorage.removeItem(QT_KEY);}catch(e){}}
function qkAdd(id,delta){
  const k=lifeLogKey(),cur=Number(dailyCareNumericValue(k,id))||0;
  writeDailyCareMetricValue(k,id,Math.max(0,cur+Number(delta||0)));
  try{renderOneOffQuick();renderCustomDailyCare();renderDailyCareDashboard();renderLifeGuide();}catch(e){}
  return Math.max(0,cur+Number(delta||0));
}
(function(){
  const sel=document.getElementById('oneOffEditType');
  if(sel){
    [['count','횟수 · 몇 번 했는지 기록'],['time','시간 · 몇 분 했는지 기록 (타이머 가능)']].forEach(([v,t])=>{if(!sel.querySelector(`option[value="${v}"]`)){const o=document.createElement('option');o.value=v;o.textContent=t;const st=sel.querySelector('option[value="static"]');sel.insertBefore(o,st||null);}});
  }
  const uf=updateOneOffEditorFields;updateOneOffEditorFields=function(){
    const r=uf.apply(this,arguments);
    try{
      const t=document.getElementById('oneOffEditType')?.value,unit=document.getElementById('oneOffUnitField'),h=document.getElementById('oneOffTypeHint');
      if(t==='count'){if(unit)unit.hidden=false;if(h)h.textContent='누를 때마다 +1, 그날 합계로 보여요. 단위를 적지 않으면 \'회\'예요.';}
      if(t==='time'){if(unit)unit.hidden=true;if(h)h.textContent='타이머로 재거나 몇 분 했는지 직접 적어요. 그날 합계로 보여요.';}
    }catch(e){}
    return r;
  };
  const oe=openOneOffRecordEditor;openOneOffRecordEditor=function(id){
    const r=oe.apply(this,arguments);
    try{const k=id&&qkOf(id);if(k){document.getElementById('oneOffEditType').value=k;if(k==='time')document.getElementById('oneOffEditUnit').value='분';updateOneOffEditorFields();}}catch(e){}
    return r;
  };
  const se=saveOneOffRecordEditor;saveOneOffRecordEditor=function(){
    const t=document.getElementById('oneOffEditType'),u=document.getElementById('oneOffEditUnit');
    const kind=t?t.value:'',id=document.getElementById('oneOffEditId')?.value||'',name=(document.getElementById('oneOffEditName')?.value||'').trim();
    const isK=kind==='count'||kind==='time';
    if(isK){t.value='numeric';if(kind==='time')u.value='분';else if(!u.value.trim())u.value='회';}
    const before=new Set(loadOneOffDefinitions().map(d=>d.id));
    const r=se.apply(this,arguments);
    if(isK){t.value=kind;}
    try{
      let did=id;
      if(!did){const nd=loadOneOffDefinitions().filter(d=>!before.has(d.id)&&d.name===name);did=nd.length?nd[nd.length-1].id:'';}
      if(did)qkSet(did,isK?kind:'');
      renderOneOffQuick();
    }catch(e){}
    return r;
  };
  /* 누르면: 횟수 = +1 / 시간 = 타이머 시작·종료 (직접 입력도 가능) */
  const oq=openOneOffQuick;openOneOffQuick=function(id){
    const k=qkOf(id);if(!k)return oq.apply(this,arguments);
    const d=loadOneOffDefinitions().find(x=>x.id===id);if(!d)return;
    try{syncOneOffNumericDefs();}catch(e){}
    const nm=[d.icon&&!/^⟪/.test(d.icon)?d.icon:'',d.name].filter(Boolean).join(' ');
    const today=Number(dailyCareNumericValue(lifeLogKey(),id))||0;
    if(k==='count'){
      showRoutineActionSheet(`${nm} · 오늘 ${formatDailyCareNumber(today)}${d.unit||'회'}`,[
        {label:'+1',kind:'primary',run:()=>{const n=qkAdd(id,1);try{appToast(`${d.name} ${formatDailyCareNumber(n)}${d.unit||'회'}`);}catch(e){}}},
        {label:'직접 고치기',run:()=>openCustomDailyCareNumericPopup(id)}]);
      return;
    }
    const t=qtGet();
    if(t&&t.id===id){
      const min=Math.max(1,Math.round((Date.now()-t.start)/60000));
      showRoutineActionSheet(`${nm} · ${min}분째 재는 중`,[
        {label:`종료하고 ${min}분 기록`,kind:'primary',run:()=>{qtSet(null);const n=qkAdd(id,min);try{appToast(`${d.name} 오늘 ${formatDailyCareNumber(n)}분`);}catch(e){}}},
        {label:'타이머 취소',run:()=>{qtSet(null);renderOneOffQuick();}}]);
      return;
    }
    const acts=[];
    if(t&&t.id!==id){const od=loadOneOffDefinitions().find(x=>x.id===t.id);acts.push({label:`${od?od.name:'다른 기록'} 재는 중 · 그대로 두기`,run:()=>{}});}
    else acts.push({label:'타이머 시작',kind:'primary',run:()=>{qtSet({id,start:Date.now()});renderOneOffQuick();try{appToast(`${d.name} 타이머를 시작했어요`);}catch(e){}}});
    acts.push({label:'몇 분 했는지 적기',run:()=>openCustomDailyCareNumericPopup(id)});
    showRoutineActionSheet(`${nm} · 오늘 ${formatDailyCareNumber(today)}분`,acts);
  };
  /* 재는 중이면 버튼에 표시 */
  const rq=renderOneOffQuick;renderOneOffQuick=function(){
    const r=rq.apply(this,arguments);
    try{
      const t=qtGet();
      document.querySelectorAll('#oneOffQuickRow .snackQuickBtn').forEach(b=>{
        const m=/openOneOffQuick\('([^']+)'\)/.exec(b.getAttribute('onclick')||'');if(!m)return;
        b.classList.toggle('qtRun',!!(t&&t.id===m[1]));
        b.querySelector('.qtTag')?.remove();
        if(t&&t.id===m[1])b.insertAdjacentHTML('beforeend','<span class="qMeta qtTag">재는 중</span>');
      });
    }catch(e){}
    return r;
  };
  try{renderOneOffQuick();}catch(e){}
})();

/* ===== 기록 방식 4가지 + 세부 방식 (2026-11-30)
   일상 루틴 · 프리타임 · 퀵로그 · 데일리케어가 같은 고르기 화면을 씀. 저장은 각자 쓰던 방식 그대로. ===== */
const RM_M=[['check','star','체크','했는지만'],['num','scale','숫자','값을 남겨요'],['time','timer','시간','얼마나 했는지'],['memo','pencil','메모','기록 틀로 적어요']];
const RM_S={
  check:[['','했는지만','톡 눌러 표시','영양제 ✓']],
  num:[['once','한 번 재기','잰 날에 값 하나','체중 52.3kg'],['add','더해 가기','누를 때마다 더해요','물 1,200ml'],['level','단계 고르기','1~5 중에 골라요','기분 4']],
  time:[['dur','얼마나','타이머 또는 몇 분','독서 30분'],['range','시작~끝','시작과 끝 시각','수면 23:30~07:00'],['train','훈련 타이머','CO2·O2 표 따라','프리다이빙']],
  memo:[['','기록 틀로 적기','메뉴 · 장소 · 누구랑','점심: 비빔밥']]};
const RM_MAP={
  rt:{'check':'check','num.once':'numeric','num.add':'count','num.level':'mood','time.dur':'time','time.range':'range','time.train':'static','memo':'free'},
  ql:{'check':'check','num.once':'numeric','num.add':'count','num.level':'mood','time.dur':'time','time.range':'range','time.train':'static','memo':'meal'},
  dc:{'check':'check','num.once':'numeric','num.add':'cumulative','num.level':'mood','time.dur':'durmin','time.range':'duration','memo':'memo'}};
function rmKey(m,s){return RM_S[m].length>1?`${m}.${s}`:m;}
function rmFromType(cat,type){
  const e=Object.entries(RM_MAP[cat]).find(([k,v])=>v===type);
  const k=e?e[0]:(cat==='dc'?'num.add':cat==='ql'?'memo':'check');
  const [m,s]=k.split('.');return {m,s:s||''};
}
function rmAllowed(cat,m,s){
  if(cat==='dc'&&m==='time'&&s==='train')return false;
  if(cat==='dc'&&m==='num'&&s==='level'&&typeof lgIsMood!=='function')return false;
  return true;
}
let RMS=null;
function rmHtml(){
  const st=RMS,ic=n=>typeof obIcon==='function'?obIcon(n):'';
  const subs=RM_S[st.m].filter(([s])=>rmAllowed(st.cat,st.m,s));
  let h=`<div class="rmGrid">${RM_M.map(([id,i,n,d])=>`<button type="button" class="rmM${st.m===id?' on':''}" onclick="rmPick('${id}')"><span class="rmIc">${ic(i)}</span><b>${n}</b><small>${d}</small>${st.m===id?'<span class="rmCk">✓</span>':''}</button>`).join('')}</div>`;
  h+=`<div class="rmSec">${st.m==='memo'?'기록 틀':'세부 방식'}</div><div class="rmSubs">${subs.map(([s,n,d,e])=>`<button type="button" class="rmS${st.s===s?' on':''}" onclick="rmSub('${s}')"><span class="rmR"></span><span class="rmT"><b>${n}</b><small>${d}</small></span><em>${e}</em></button>`).join('')}</div>`;
  if(st.extra)h+=st.extra(rmKey(st.m,st.s))||'';
  return h;
}
function rmRender(){if(!RMS)return;const b=document.getElementById(RMS.box);if(b)b.innerHTML=rmHtml();}
function rmPick(m){if(!RMS)return;RMS.m=m;const subs=RM_S[m].filter(([s])=>rmAllowed(RMS.cat,m,s));if(!subs.some(([s])=>s===RMS.s))RMS.s=subs[0][0];rmApply();}
function rmSub(s){if(!RMS)return;RMS.s=s;rmApply();}
function rmApply(){const t=RM_MAP[RMS.cat][rmKey(RMS.m,RMS.s)];RMS.apply(t);rmRender();}
function rmMount(box,cat,type,apply,extra){
  const v=rmFromType(cat,type);RMS={box,cat,m:v.m,s:v.s,apply,extra};
  if(!rmAllowed(cat,v.m,v.s)){RMS.m='num';RMS.s='add';}
  rmRender();
}
/* 편집창: 고르기 상자를 select 대신 보여 주고 select 값만 바꿈 */
function rmSelect(selId,cat,boxId,getType){
  const sel=document.getElementById(selId);if(!sel)return;
  sel.classList.add('rmHidden');
  let box=document.getElementById(boxId);
  const ss=sel.closest('.subSel');if(ss)ss.classList.add('rmHidden');
  const md=sel.closest('.lifeModal,.modal')||document,tb=md.querySelector('.ufTypeBox');
  if(tb){tb.querySelector('.ufChips')?.classList.add('rmHidden');tb.querySelector('.ufTypeHint')?.classList.add('rmHidden');}
  if(box&&tb&&box.parentElement!==tb)tb.appendChild(box);
  if(!box){box=document.createElement('div');box.id=boxId;box.className='rmBox rmCompact';if(tb)tb.appendChild(box);else{const lb=sel.closest('label');(ss||lb||sel).after(box);}}
  const ensure=v=>{if(!sel.querySelector(`option[value="${v}"]`)){const o=document.createElement('option');o.value=v;o.textContent=v;sel.appendChild(o);}};
  const t0=getType?getType():sel.value;
  if(t0&&t0!==sel.value){ensure(t0);sel.value=t0;try{sel.dispatchEvent(new Event('change'));}catch(e){}}
  rmMount(boxId,cat,t0,t=>{ensure(t);sel.value=t;try{sel.dispatchEvent(new Event('change'));}catch(e){}});
}

/* ---------- 일상 루틴 · 프리타임 ---------- */
function rtTypeOf(r){if(!r)return 'check';if(r.range)return 'range';if(r.lt)return r.lt;return r.type||'check';}
(function(){
  /* 단계 화면: 종류 고르기 */
  const rr=rwRender;rwRender=function(){
    const r=rr.apply(this,arguments);
    try{
      const list=document.querySelector('#rwRoot .obList, .obList');
      if(list&&/rwSet\('type'/.test(list.innerHTML)){
        const box=document.createElement('div');box.id='rmBoxRw';box.className='rmBox';list.replaceWith(box);
        if(!rw.type)rw.type='check';
        if(rw.isFree&&!rw._rmInit){rw._rmInit=1;if(rw.type==='check'&&!rw.fromPreset)rw.type='time';}
        rmMount('rmBoxRw','rt',rw.type,t=>{rw.type=t;},k=>{
          if(k==='time.dur')return `<div class="rmExtra">목표 <input type="number" inputmode="numeric" min="1" value="${escapeLife(rw.target||'')}" placeholder="없음" oninput="rw.target=this.value"> 분</div>`;
          if(k==='num.add')return `<div class="rmExtra">목표 <input type="number" inputmode="numeric" min="1" value="${escapeLife(rw.target||'')}" placeholder="없음" oninput="rw.target=this.value"> <input class="rmUnit" maxlength="6" value="${escapeLife(rw.unit||'')}" placeholder="회" oninput="rw.unit=this.value"></div>`;
          if(k==='num.once')return `<div class="rmExtra">단위 <input class="rmUnit" maxlength="6" value="${escapeLife(rw.ltUnit||'')}" placeholder="kg" oninput="rw.ltUnit=this.value"></div>`;
          return '';
        });
      }
    }catch(e){}
    return r;
  };
  /* 단계 화면에서 저장할 때 단위·시작~끝 넘기기 */
  const rs=rwSave;rwSave=function(){
    const t=rw.type,nm=String(rw.name||'').trim(),lu=rw.ltUnit,isR=t==='range';
    if(isR)rw.type='time';
    const r=rs.apply(this,arguments);
    try{
      const list=loadLifeRoutines(),it=[...list].reverse().find(x=>x.name===nm);
      if(it){
        let ch=false;
        if(isR){it.range=true;it.type='time';ch=true;}
        if(t==='numeric'&&lu){it.ltUnit=String(lu).trim();ch=true;}
        if(ch){saveLifeRoutines(list);if(it.lt)ltEnsureDef(it);renderLifeGuide();}
      }
    }catch(e){}
    if(rw)rw.type=t;
    return r;
  };
  /* 편집창 */
  const om=openRoutineModal;openRoutineModal=function(id){
    const r=om.apply(this,arguments);
    try{
      if(!document.getElementById('routineModal')?.classList.contains('hide')||id){
        const rt=id?loadLifeRoutines().find(x=>x.id===id):null;
        if(rt&&rt.range){const s=document.getElementById('rType');if(s&&!s.querySelector('option[value="range"]')){const o=document.createElement('option');o.value='range';o.textContent='시작~끝';s.appendChild(o);}s.value='range';}
        setTimeout(()=>rmSelect('rType','rt','rmBoxRt'),0);
      }
    }catch(e){}
    return r;
  };
  const tf=toggleRoutineTypeFields;toggleRoutineTypeFields=function(){
    const sel=document.getElementById('rType');let back=null;
    if(sel&&sel.value==='range'){back='range';sel.value='time';}
    const r=tf.apply(this,arguments);
    if(back)sel.value=back;
    return r;
  };
  const sv=saveRoutineFromModal;saveRoutineFromModal=function(){
    const sel=document.getElementById('rType'),isR=sel&&sel.value==='range';
    const idEl=document.getElementById('rId');if(idEl&&!idEl.value)idEl.value=`life_${Date.now()}_${Math.random().toString(36).slice(2,6)}`;
    const id=idEl?idEl.value:'';
    if(isR)sel.value='time';
    const r=sv.apply(this,arguments);
    if(isR)sel.value='range';
    try{const list=loadLifeRoutines(),i=list.findIndex(x=>x.id===id);if(i>=0){if(isR&&!list[i].range){list[i]={...list[i],range:true,type:'time'};saveLifeRoutines(list);}else if(!isR&&list[i].range){const n={...list[i]};delete n.range;list[i]=n;saveLifeRoutines(list);}}}catch(e){}
    return r;
  };
  /* 시작~끝 루틴: 누르면 시작·끝 시각 입력 */
  const tap=handleRoutineRowTap;handleRoutineRowTap=function(ev,id){
    if(ev&&ev.target&&ev.target.closest&&ev.target.closest('button,input,select,textarea,a'))return tap.apply(this,arguments);
    const r=loadLifeRoutines().find(x=>x.id===id);
    if(r&&r.range){rmRangeOpen(r.name,rtRangeGet(id),v=>rtRangeSave(id,v));return;}
    return tap.apply(this,arguments);
  };
  const tg=toggleLifeRoutine;toggleLifeRoutine=function(id){
    const r=loadLifeRoutines().find(x=>x.id===id);
    if(r&&r.range){rmRangeOpen(r.name,rtRangeGet(id),v=>rtRangeSave(id,v));return;}
    return tg.apply(this,arguments);
  };
})();
function rtRangeGet(id){const k=typeof activeDateKey!=='undefined'?activeDateKey:lifeLogKey();const x=(loadLifeLogs()[k]||[]).find(l=>l&&l.routineId===id);if(!x)return null;const m=/^(\d\d:\d\d)~(\d\d:\d\d)/.exec(x.memo||'');return m?{start:m[1],end:m[2]}:null;}
function rtRangeSave(id,v){
  const k=typeof activeDateKey!=='undefined'?activeDateKey:lifeLogKey(),all=loadLifeLogs(),arr=Array.isArray(all[k])?all[k]:[],i=arr.findIndex(l=>l&&l.routineId===id);
  if(!v){if(i>=0)arr.splice(i,1);}
  else{const row={routineId:id,completed:true,value:null,duration:v.minutes,memo:`${v.start}~${v.end}`,loggedAt:new Date().toISOString()};if(i>=0)arr[i]={...arr[i],...row};else arr.push(row);}
  all[k]=arr;saveLifeLogs(all);try{renderLifeGuide();renderLifeCalendar();}catch(e){}
}
/* 시작~끝 입력창 (공통) */
function rmRangeOpen(title,init,onSave){
  let el=document.getElementById('rmRangeSheet');
  if(!el){el=document.createElement('div');el.id='rmRangeSheet';el.className='routineActionOverlay hide';el.onclick=e=>{if(e.target===el)rmRangeClose();};document.body.appendChild(el);}
  const now=new Date(),hh=n=>String(n).padStart(2,'0');
  const s=init&&init.start||`${hh(Math.max(0,now.getHours()-1))}:00`,e=init&&init.end||`${hh(now.getHours())}:${hh(now.getMinutes())}`;
  el.innerHTML=`<div class="routineInputCard rmRangeCard" role="dialog" aria-modal="true"><div class="routineActionTitle">${escapeLife(title)}</div>
    <div class="rmRangeRow"><label>시작<input type="time" id="rmRS" value="${s}" class="routineInputText"></label><span>~</span><label>끝<input type="time" id="rmRE" value="${e}" class="routineInputText"></label></div>
    <div class="rmRangeSum" id="rmRSum"></div>
    <div class="routineInputActions rmRangeBtns">${init?'<button type="button" class="rmDel" onclick="rmRangeDone(true)">지우기</button>':''}<button type="button" onclick="rmRangeClose()">취소</button><button type="button" class="primary" onclick="rmRangeDone()">저장</button></div></div>`;
  window._rmRangeCb=onSave;
  const upd=()=>{const v=rmRangeVal();document.getElementById('rmRSum').textContent=v?`${Math.floor(v.minutes/60)?Math.floor(v.minutes/60)+'시간 ':''}${v.minutes%60?v.minutes%60+'분':''}`.trim()||'0분':'';};
  el.querySelectorAll('input').forEach(x=>x.addEventListener('input',upd));upd();
  el.classList.remove('hide');
}
function rmRangeVal(){const s=document.getElementById('rmRS')?.value,e=document.getElementById('rmRE')?.value;if(!s||!e)return null;const t=x=>{const[a,b]=x.split(':').map(Number);return a*60+b;};let m=t(e)-t(s);if(m<0)m+=1440;return {start:s,end:e,minutes:m};}
function rmRangeDone(del){const cb=window._rmRangeCb;const v=del?null:rmRangeVal();if(!del&&!v)return;rmRangeClose();if(cb)cb(v);}


/* ---------- 퀵로그 ---------- */
(function(){
  /* 단계 화면 */
  const sr=typeof swRender==='function'?swRender:null;
  if(sr){swRender=function(){
    const r=sr.apply(this,arguments);
    try{
      const list=document.querySelector('.obList');
      if(list&&/swSet\('type'/.test(list.innerHTML)&&sw&&(sw.kind==='ql'||sw.kind==='dc')){
        const cat=sw.kind,box=document.createElement('div');box.id='rmBoxSw';box.className='rmBox';list.replaceWith(box);
        if(!sw.d.type)sw.d.type=cat==='dc'?'cumulative':'numeric';
        rmMount('rmBoxSw',cat,sw.d.type,t=>{sw.d.type=t;},k=>{
          const v=key=>escapeLife(sw.d[key]||'');
          if(k==='num.once'||k==='num.add')return `<div class="rmExtra">단위 <input class="rmUnit" maxlength="6" value="${v('unit')}" placeholder="${k==='num.add'?'회':'kg'}" oninput="sw.d.unit=this.value"></div>`;
          return '';
        });
      }
    }catch(e){}
    return r;
  };}
  /* 편집창 */
  const oe=openOneOffRecordEditor;openOneOffRecordEditor=function(id){
    const r=oe.apply(this,arguments);
    try{const k=id&&qkOf(id);setTimeout(()=>rmSelect('oneOffEditType','ql','rmBoxQl',()=>k||document.getElementById('oneOffEditType').value),0);}catch(e){}
    return r;
  };
  /* 저장: 시작~끝은 '분' 숫자로 저장 + 시각은 따로 */
  const se=saveOneOffRecordEditor;saveOneOffRecordEditor=function(){
    const t=document.getElementById('oneOffEditType'),u=document.getElementById('oneOffEditUnit');
    const kind=t?t.value:'',id=document.getElementById('oneOffEditId')?.value||'',name=(document.getElementById('oneOffEditName')?.value||'').trim();
    if(kind!=='range')return se.apply(this,arguments);
    t.value='numeric';u.value='분';
    const before=new Set(loadOneOffDefinitions().map(d=>d.id));
    const r=se.apply(this,arguments);t.value='range';
    try{let did=id;if(!did){const nd=loadOneOffDefinitions().filter(d=>!before.has(d.id)&&d.name===name);did=nd.length?nd[nd.length-1].id:'';}if(did)qkSet(did,'range');renderOneOffQuick();}catch(e){}
    return r;
  };
  const uf=updateOneOffEditorFields;updateOneOffEditorFields=function(){
    const r=uf.apply(this,arguments);
    try{const t=document.getElementById('oneOffEditType')?.value,unit=document.getElementById('oneOffUnitField'),h=document.getElementById('oneOffTypeHint');
      if(t==='range'){if(unit)unit.hidden=true;if(h)h.textContent='';}
      if(h&&t!=='static')h.textContent='';}catch(e){}
    return r;
  };
  const oq=openOneOffQuick;openOneOffQuick=function(id){
    if(qkOf(id)!=='range')return oq.apply(this,arguments);
    const d=loadOneOffDefinitions().find(x=>x.id===id);if(!d)return;
    try{syncOneOffNumericDefs();}catch(e){}
    const k=lifeLogKey(),map=qrAll(),init=(map[id]||{})[k]||null;
    rmRangeOpen(d.name,init,v=>{
      const m=qrAll();m[id]=m[id]||{};
      if(v){m[id][k]={start:v.start,end:v.end};writeDailyCareMetricValue(k,id,v.minutes);}
      else{delete m[id][k];const all=getDailyCareValues();if(all[k]){delete all[k][id];localStorage.setItem(DAILY_CARE_VALUES_KEY,JSON.stringify(all));}}
      try{localStorage.setItem('qlRange_v1',JSON.stringify(m));}catch(e){}
      try{renderOneOffQuick();renderLifeGuide();}catch(e){}
    });
  };
})();
function qrAll(){try{return JSON.parse(localStorage.getItem('qlRange_v1')||'{}')||{};}catch(e){return {};}}

/* ---------- 데일리케어 ---------- */
const DC_SP={check:1,memo:1};
function dcTypeOf(d){if(!d)return 'cumulative';if(d.special==='check')return 'check';if(d.special==='memo')return 'memo';if(typeof lgIsMood==='function'&&lgIsMood(d))return 'mood';
  if(d.type==='duration'&&d.durationTrackMinutes&&!d.durationTrackStart&&!d.durationTrackEnd)return 'durmin';return d.type||'cumulative';}
const dcMemoDef=id=>'dm_'+id;
(function(){
  const od=openDailyCareItemEditor;openDailyCareItemEditor=function(id){
    const r=od.apply(this,arguments);
    try{const d=id?loadDailyCareDefinitions().find(x=>x.id===id):null;setTimeout(()=>rmSelect('dailyCareEditType','dc','rmBoxDc',()=>d?dcTypeOf(normalizeDailyCareDefinition(d)):document.getElementById('dailyCareEditType').value||'cumulative'),0);}catch(e){}
    return r;
  };
  const uf=updateDailyCareEditorFields;updateDailyCareEditorFields=function(){
    const sel=document.getElementById('dailyCareEditType');const v=sel?.value;let back=null;
    if(v==='check'||v==='memo'||v==='mood'){back=v;sel.value=v==='mood'?'numeric':'cumulative';}
    if(v==='durmin'){back=v;sel.value='duration';}
    const r=uf.apply(this,arguments);
    if(back){sel.value=back;
      const wrap=document.getElementById('dailyCareItemModal');
      if(wrap){wrap.classList.toggle('dcSpCheck',back==='check');wrap.classList.toggle('dcSpMemo',back==='memo');wrap.classList.toggle('dcSpMood',back==='mood');wrap.classList.toggle('dcSpDurmin',back==='durmin');}
    }else{const wrap=document.getElementById('dailyCareItemModal');wrap&&wrap.classList.remove('dcSpCheck','dcSpMemo','dcSpMood','dcSpDurmin');}
    return r;
  };
  const sv=saveDailyCareItemEditor;saveDailyCareItemEditor=function(){
    const sel=document.getElementById('dailyCareEditType'),v=sel?.value;
    const oldId=document.getElementById('dailyCareEditId')?.value||'',name=(document.getElementById('dailyCareEditName')?.value||'').trim();
    const before=new Set(loadDailyCareDefinitions().map(d=>d.id));
    const set=(id,x)=>{const el=document.getElementById(id);if(el){if(el.type==='checkbox')el.checked=x;else el.value=x;}};
    if(v==='check'||v==='memo'){sel.value='cumulative';set('dailyCareEditUnit',v==='check'?'회':'개');set('dailyCareEditTarget',v==='check'?'1':'');set('dailyCareQuickValues','');}
    if(v==='mood'){sel.value='numeric';set('dailyCareEditUnit','');set('dailyCareEditTarget','');}
    if(v==='durmin'){sel.value='duration';set('dailyCareDurationTrackStart',false);set('dailyCareDurationTrackEnd',false);set('dailyCareDurationTrackMinutes',true);}
    if(v==='duration'){set('dailyCareDurationTrackStart',true);set('dailyCareDurationTrackEnd',true);}
    const r=sv.apply(this,arguments);
    if(sel)sel.value=v;
    try{
      const defs=loadDailyCareDefinitions();
      let d=oldId?defs.find(x=>x.id===oldId):[...defs].reverse().find(x=>!before.has(x.id)&&x.name===name);
      if(d){
        const was=d.special;
        if(v==='check'||v==='memo')d.special=v;else if(v==='mood')d.special='mood';else if(d.special==='check'||d.special==='memo'||(d.special==='mood'&&v!=='mood'))delete d.special;
        saveDailyCareDefinitions(defs);
        if(v==='memo'){const qd=loadOneOffDefinitions(),i=qd.findIndex(x=>x.id===dcMemoDef(d.id)),nd={...(i>=0?qd[i]:{}),id:dcMemoDef(d.id),icon:d.icon||'',name:d.name,type:'meal',unit:'',hidden:true};if(i>=0)qd[i]=nd;else qd.push(nd);saveOneOffDefinitions(qd);}
        renderCustomDailyCare();
      }
    }catch(e){}
    return r;
  };
  /* 카드: 체크 · 메모 */
  const rc=renderCustomDailyCare;renderCustomDailyCare=function(){
    const r=rc.apply(this,arguments);
    try{
      loadDailyCareDefinitions().filter(d=>d.special==='check'||d.special==='memo').forEach(d=>{
        const card=document.querySelector(`.dailyCareItemCard[data-daily-care-id="${d.id}"]`);if(!card)return;
        const meta=card.querySelector('.dailyCareMeta'),acts=card.querySelector('.dailyCareActions');
        card.classList.add('dcSp');
        if(d.special==='check'){
          const on=(Number(dailyCareNumericValue(activeDateKey,d.id))||0)>0;
          if(meta)meta.innerHTML=on?'<span class="dcOn">했어요 ✓</span>':'아직';
          if(acts)acts.innerHTML=`<button type="button" onclick="event.stopPropagation();dcCheckToggle('${d.id}')">${on?'취소':'했어요'}</button>`;
          card.classList.toggle('dcDone',on);
        }else{
          const a=oneOffLogsOn(activeDateKey,dcMemoDef(d.id));
          const last=a.length?a[a.length-1].x:null;
          const txt=last?String(last.memo||last.text||last.value||'').replace(/\s+/g,' ').trim():'';
          if(meta)meta.innerHTML=a.length?`<span class="dcOn dcLine">${escapeLife(txt||'기록함')}</span>`:'기록 없음';
          if(acts)acts.innerHTML=`<button type="button" onclick="event.stopPropagation();openOneOffQuick('${dcMemoDef(d.id)}')">적기</button>`;
          card.classList.toggle('dcDone',a.length>0);
        }
        card.onclick=e=>{if(e.target.closest('button'))return;d.special==='check'?dcCheckToggle(d.id):openOneOffQuick(dcMemoDef(d.id));};
      });
    }catch(e){}
    return r;
  };
  try{renderCustomDailyCare();}catch(e){}
})();
function dcCheckToggle(id){
  const on=(Number(dailyCareNumericValue(activeDateKey,id))||0)>0;
  if(on){const all=getDailyCareValues();if(all[activeDateKey]){delete all[activeDateKey][id];localStorage.setItem(DAILY_CARE_VALUES_KEY,JSON.stringify(all));}}
  else writeDailyCareMetricValue(activeDateKey,id,1);
  renderCustomDailyCare();try{renderDailyCareDashboard();}catch(e){}
}
/* 메모 카드 기록 뒤 카드 다시 그리기 */
(function(){const so=saveOneOffLogs;saveOneOffLogs=function(){const r=so.apply(this,arguments);setTimeout(()=>{try{renderCustomDailyCare();}catch(e){}},0);return r;};})();

/* 새 방식에 필요한 선택지를 미리 넣어 둠 (단계 화면에서 바로 저장할 때도 값이 맞게) */
(function(){
  const add=(id,vals)=>{const s=document.getElementById(id);if(!s)return;vals.forEach(v=>{if(!s.querySelector(`option[value="${v}"]`)){const o=document.createElement('option');o.value=v;o.textContent=v;s.appendChild(o);}});};
  add('rType',['range']);add('oneOffEditType',['range','count','time']);add('dailyCareEditType',['check','memo','mood','durmin']);
  /* 데일리케어 단계 화면: 체크·메모·단계·얼마나는 단위를 묻지 않고 바로 추가 */
  const nx=swNext;swNext=function(){
    if(sw&&sw.kind==='dc'&&sw.step===1&&['check','memo','mood','durmin'].includes(sw.d.type)){
      const d={...sw.d};swClose();Promise.resolve(SW_DEFS.dc.save(d)).catch(e=>console.warn(e));return;
    }
    return nx.apply(this,arguments);
  };
})();

/* ===== 자세히 쓰기: 체크·숫자·시간 루틴도 기록한 뒤 기록 틀(메모)을 이어서 적기 (2026-11-30) ===== */
function rtTplOpen(id){
  const r=loadLifeRoutines().find(x=>x.id===id);if(!r||!r.tpl)return;
  setTimeout(()=>{try{openRoutineInputSheet({mode:'free',id,title:r.name,hint:'',value:((loadLifeLogs()[lifeLogKey()]||[]).find(l=>l&&l.routineId===id)||{}).memo||''});}catch(e){}},250);
}
(function(){
  /* 고르기 화면에 '자세히 쓰기' 스위치 (루틴 · 프리타임, 메모가 아닐 때) */
  const html=rmHtml;rmHtml=function(){
    let h=html.apply(this,arguments);
    if(RMS&&RMS.cat==='rt'&&RMS.m!=='memo'&&RMS.tplGet)h+=`<button type="button" class="rmTpl${RMS.tplGet()?' on':''}" onclick="rmTplToggle()"><span><b>자세히 쓰기</b><small>기록 틀로 내용도 함께</small></span><i class="rmSw"></i></button>`;
    return h;
  };
  window.rmTplToggle=function(){if(!RMS||!RMS.tplSet)return;RMS.tplSet(!RMS.tplGet());rmRender();};
  /* 단계 화면 */
  const rr=rwRender;rwRender=function(){
    const r=rr.apply(this,arguments);
    try{if(RMS&&RMS.box==='rmBoxRw'&&document.getElementById('rmBoxRw')){RMS.tplGet=()=>!!rw.tpl;RMS.tplSet=v=>{rw.tpl=v;};rmRender();}}catch(e){}
    return r;
  };
  const rs=rwSave;rwSave=function(){
    const tpl=!!(rw&&rw.tpl),nm=String(rw&&rw.name||'').trim();
    const r=rs.apply(this,arguments);
    if(tpl)try{const list=loadLifeRoutines(),it=[...list].reverse().find(x=>x.name===nm);if(it&&it.type!=='free'){it.tpl=true;saveLifeRoutines(list);}}catch(e){}
    return r;
  };
  /* 편집창 */
  let edTpl=false,edId='';
  const om=openRoutineModal;openRoutineModal=function(id){
    const r=om.apply(this,arguments);
    edId=id||'';edTpl=!!(id&&(loadLifeRoutines().find(x=>x.id===id)||{}).tpl);
    setTimeout(()=>{try{if(RMS&&RMS.box==='rmBoxRt'){RMS.tplGet=()=>edTpl;RMS.tplSet=v=>{edTpl=v;};rmRender();}}catch(e){}},30);
    return r;
  };
  const sv=saveRoutineFromModal;saveRoutineFromModal=function(){
    const id=document.getElementById('rId')?.value||edId,tpl=edTpl;
    const r=sv.apply(this,arguments);
    try{const id2=id||document.getElementById('rId')?.value;const list=loadLifeRoutines(),i=list.findIndex(x=>x.id===id2);
      if(i>=0){const t=tpl&&list[i].type!=='free';if(!!list[i].tpl!==t){if(t)list[i].tpl=true;else delete list[i].tpl;saveLifeRoutines(list);}}}catch(e){}
    return r;
  };
  /* 기록한 뒤 이어서 */
  const si=saveRoutineInputSheet;saveRoutineInputSheet=function(){
    const c=routineInputContext;const r=si.apply(this,arguments);
    try{if(c&&c.id&&c.mode!=='free'&&c.mode!=='snack'){const l=(loadLifeLogs()[lifeLogKey()]||[]).find(x=>x&&x.routineId===c.id);if(l&&l.completed)rtTplOpen(c.id);}}catch(e){}
    return r;
  };
  const tg=toggleLifeRoutine;toggleLifeRoutine=function(id){
    const was=!!((loadLifeLogs()[lifeLogKey()]||[]).find(x=>x&&x.routineId===id&&x.completed));
    const r=tg.apply(this,arguments);
    try{const now=!!((loadLifeLogs()[lifeLogKey()]||[]).find(x=>x&&x.routineId===id&&x.completed));if(!was&&now)rtTplOpen(id);}catch(e){}
    return r;
  };
  const rgs=rtRangeSave;rtRangeSave=function(id,v){const r=rgs.apply(this,arguments);if(v)rtTplOpen(id);return r;};
})();

/* ===== 프로젝트 할 일: 누르면 그 할 일만 고치기 ===== */
function pjvTaskEdit(tid){
  const p=pjLoad().find(x=>x.id===pjvId);if(!p)return;const t=(p.tasks||[]).find(x=>x.id===tid);if(!t)return;
  let el=document.getElementById('pjTaskSheet');
  if(!el){el=document.createElement('div');el.id='pjTaskSheet';el.className='routineActionOverlay hide';el.onclick=e=>{if(e.target===el)pjvTaskClose();};document.body.appendChild(el);}
  el.innerHTML=`<div class="routineInputCard pjTaskCard" role="dialog" aria-modal="true"><div class="routineActionTitle">할 일</div>
    <input id="pjtText" class="routineInputText" maxlength="80" value="${escapeLife(t.text||'')}">
    <label class="pjtDue">날짜<input type="date" id="pjtDue" class="routineInputText" value="${escapeLife(t.due||'')}"></label>
    <div class="routineInputActions pjtBtns"><button type="button" class="pjtDel" onclick="pjvTaskDel('${tid}')">삭제</button><button type="button" onclick="pjvTaskClose()">취소</button><button type="button" class="primary" onclick="pjvTaskSave('${tid}')">저장</button></div></div>`;
  el.classList.remove('hide');
}
function pjvTaskClose(){document.getElementById('pjTaskSheet')?.classList.add('hide');}
function pjvTaskSave(tid){
  const v=String(document.getElementById('pjtText')?.value||'').trim();if(!v){document.getElementById('pjtText')?.focus();return;}
  const due=document.getElementById('pjtDue')?.value||'';
  const list=pjLoad(),p=list.find(x=>x.id===pjvId);if(!p)return;const t=(p.tasks||[]).find(x=>x.id===tid);if(!t)return;
  t.text=v;if(due)t.due=due;else delete t.due;
  if(!pjStore(list))return;pjvTaskClose();renderProjects();pjvRender();
}
async function pjvTaskDel(tid){
  if(!await appConfirm('이 할 일을 지울까요?'))return;
  const list=pjLoad(),p=list.find(x=>x.id===pjvId);if(!p)return;p.tasks=(p.tasks||[]).filter(x=>x.id!==tid);
  if(!pjStore(list))return;pjvTaskClose();renderProjects();pjvRender();
}
document.addEventListener('click',e=>{
  const row=e.target.closest&&e.target.closest('#pjvBody .pjvRow');if(!row||e.target.closest('.pjvChk'))return;
  const m=/pjvToggle\('([^']+)'\)/.exec(row.querySelector('.pjvChk')?.getAttribute('onclick')||'');if(m)pjvTaskEdit(m[1]);
});

/* ===== RECORD 그래프 정리 (2026-11-30): 기록 방식이 같으면 어느 구분이든 같은 그래프로
   - 숫자·더해 가기 / 시간 → 막대 그래프 (데일리케어 + 루틴 + 프리타임 + 퀵로그)
   - 숫자·한 번 재기 → BODY 선 그래프
   저장은 그대로 두고, 그래프가 여러 저장소에서 같은 모양으로 읽어 옴 ===== */
(function(){
  let lc=null,lcAt=0;
  const logs=()=>{const n=Date.now();if(!lc||n-lcAt>800){lc=loadLifeLogs();lcAt=n;}return lc;};
  const qkMap=()=>{try{return typeof qkAll==='function'?qkAll():{};}catch(e){return {};}};
  function virtualDefs(){
    const out=[];
    try{
      const rs=loadLifeRoutines().filter(r=>r.enabled!==false&&!r.lt);
      const day=rs.filter(r=>r.block!=='free'),free=rs.filter(r=>r.block==='free');
      [...day,...free].forEach(r=>{
        if(r.type==='time')out.push(normalizeDailyCareDefinition({id:'v:rt:'+r.id,name:r.name,icon:r.icon||'',type:'duration',durationGoalMinutes:Number(r.target)||0,target:0,_rt:r.id,_k:'dur',enabled:true}));
        else if(r.type==='count')out.push(normalizeDailyCareDefinition({id:'v:rt:'+r.id,name:r.name,icon:r.icon||'',type:'cumulative',unit:r.unit||'회',target:Number(r.target)||0,_rt:r.id,_k:'val',enabled:true}));
      });
      const km=qkMap();
      loadOneOffDefinitions().filter(d=>km[d.id]&&d.hidden!==true).forEach(d=>{
        const k=km[d.id];
        out.push(normalizeDailyCareDefinition(k==='count'
          ?{id:'v:ql:'+d.id,name:d.name,icon:d.icon||'',type:'cumulative',unit:d.unit||'회',target:0,_dc:d.id,enabled:true}
          :{id:'v:ql:'+d.id,name:d.name,icon:d.icon||'',type:'duration',durationGoalMinutes:0,target:0,_dc:d.id,enabled:true}));
      });
    }catch(e){}
    return out;
  }
  const bt=rrTrackableMetricDefs;
  rrTrackableMetricDefs=function(){
    const base=bt.apply(this,arguments).filter(d=>d.special!=='check'&&d.special!=='memo');
    return [...base,...virtualDefs()];
  };
  const bn=rrNumericDefs;
  rrNumericDefs=function(){
    const km=qkMap();
    return bn.apply(this,arguments).filter(d=>!km[d.id]&&!(Array.isArray(d._group)&&d._group.some(id=>km[id]))&&d.special!=='check'&&d.special!=='memo');
  };
  const bv=rrMetricValueForDate;
  rrMetricValueForDate=function(def,dateKey){
    if(def&&def._rt){
      const x=(logs()[dateKey]||[]).find(l=>l&&l.routineId===def._rt);if(!x)return null;
      const n=Number(def._k==='dur'?x.duration:x.value);return Number.isFinite(n)&&n>0?n:null;
    }
    if(def&&def._dc){const v=dailyCareNumericValue(dateKey,def._dc);const n=Number(v);return v!==null&&v!==undefined&&Number.isFinite(n)&&n>0?n:null;}
    return bv.apply(this,arguments);
  };
  /* 칩이 많아지면 한 줄로 밀어서 보기 */
})();

/* 고른 그래프 칩이 보이게 가로 위치 맞추기 */
(function(){const rd=renderRecordDashboard;renderRecordDashboard=function(){const r=rd.apply(this,arguments);try{document.querySelectorAll('.rr-metric-chips').forEach(w=>{const on=w.querySelector('.on');if(on)w.scrollLeft=Math.max(0,on.offsetLeft-w.clientWidth/2+on.offsetWidth/2);});}catch(e){}return r;};})();

/* ===== 일정 캘린더 2 (2026-11-30): 일정 상세 · 편집(설명·알림·반복) · 다른 날로 · 복제 · 여러 날에 복제 · 캘린더 변경 ===== */
(function(){
  if(!window.LogonlyCal)return;
  const C=window.LogonlyCal,pad=n=>String(n).padStart(2,'0'),W=['일','월','화','수','목','금','토'];
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const keyOf=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  const ukey=ms=>{const d=new Date(ms);return `${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())}`;};
  const hm=ms=>{const d=new Date(ms),h=d.getHours();return `${h<12?'오전':'오후'} ${h%12||12}:${pad(d.getMinutes())}`;};
  const md=k=>{const [y,m,d]=k.split('-').map(Number),x=new Date(y,m-1,d);return `${m}월 ${d}일 (${W[x.getDay()]})`;};
  const ALARMS=[[0,'정시'],[10,'10분 전'],[30,'30분 전'],[60,'1시간 전'],[1440,'1일 전']];
  const alarmTx=m=>(ALARMS.find(a=>a[0]===m)||[0,m>=1440?`${Math.round(m/1440)}일 전`:m>=60?`${Math.round(m/60)}시간 전`:`${m}분 전`])[1];
  function rrTx(r){
    if(!r)return '';const p=Object.fromEntries(r.split(';').map(x=>x.split('=')));const n=+(p.INTERVAL||1);
    const u={DAILY:'일',WEEKLY:'주',MONTHLY:'개월',YEARLY:'년'}[p.FREQ]||'';
    let t=n>1?`${n}${u}마다`:{DAILY:'매일',WEEKLY:'매주',MONTHLY:'매월',YEARLY:'매년'}[p.FREQ]||'반복';
    if(p.BYDAY&&p.FREQ==='WEEKLY'){const m={SU:'일',MO:'월',TU:'화',WE:'수',TH:'목',FR:'금',SA:'토'};t+=' '+p.BYDAY.split(',').map(x=>m[x]||'').join('·');}
    if(p.UNTIL)t+=` · ${p.UNTIL.slice(0,4)}.${p.UNTIL.slice(4,6)}.${p.UNTIL.slice(6,8)}까지`;
    return t;
  }
  function full(id){try{return JSON.parse(C.event(id)||'{}');}catch(e){return {};}}
  function reload(k){try{lgCalReload();}catch(e){}try{renderLifeCalendar();}catch(e){}if(k){try{lgDayPop(k);}catch(e){}}}
  function sheet(id,cls){let el=document.getElementById(id);if(!el){el=document.createElement('div');el.id=id;el.className='routineActionOverlay hide '+(cls||'');el.onclick=e=>{if(e.target===el)el.classList.add('hide');};document.body.appendChild(el);}return el;}
  const hide=id=>document.getElementById(id)?.classList.add('hide');
  let D=null; /* 보고 있는 일정: 이번 회차 + 원래 일정 */

  /* ----- 상세 ----- */
  window.lgEvDetail=function(id,k,begin){
    document.getElementById('lgDayPop')?.classList.add('hide');
    const f=full(id);if(!f.id)return;
    const inst=begin!=null?begin:f.begin;
    const dur=f.end&&!f.rrule?f.end-f.begin:durMs(f);
    D={...f,inst,instEnd:inst+dur,k:k||(f.allDay?ukey(inst):keyOf(new Date(inst)))};
    const cal=(lgCalList()||[]).find(c=>c.id===f.cal);
    const when=f.allDay?`${md(D.k)} · 하루 종일`:`${md(keyOf(new Date(inst)))} ${hm(inst)} → ${hm(D.instEnd)}`;
    const el=sheet('lgEvDetailSheet','lgEvDet');
    el.innerHTML=`<div class="routineInputCard lgDetCard" role="dialog" aria-modal="true">
      <div class="lgDetHd"><i style="background:${esc(colorOf(f))}"></i><div><b>${esc(f.title||'(제목 없음)')}</b><small>${esc(cal?cal.name:'')}</small></div></div>
      <div class="lgDetWhen">${when}</div>
      ${f.rrule?`<div class="lgDetRow"><span>반복</span>${esc(rrTx(f.rrule))}</div>`:''}
      ${(f.alarms||[]).length?`<div class="lgDetRow"><span>알림</span>${f.alarms.map(alarmTx).join(', ')}</div>`:''}
      ${f.loc?`<div class="lgDetRow"><span>장소</span>${esc(f.loc)}</div>`:''}
      ${f.memo?`<div class="lgDetMemo">${esc(f.memo)}</div>`:''}
      <div class="lgDetActs">
        <button type="button" onclick="lgEvEdit()">편집</button>
        <button type="button" onclick="lgEvMoveStart()">다른 날로</button>
        <button type="button" onclick="lgEvMore()">더보기</button>
      </div>
      <div class="lgDetMore hide" id="lgDetMore">
        <button type="button" onclick="lgEvDupStart(false)">복제</button>
        <button type="button" onclick="lgEvDupStart(true)">여러 날에 복제</button>
        <button type="button" onclick="lgEvCalStart()">캘린더 변경</button>
        <button type="button" class="del" onclick="lgEvDel()">삭제</button>
      </div></div>`;
    el.classList.remove('hide');
  };
  function colorOf(f){try{const p=JSON.parse(localStorage.getItem('lgCalPrefs_v1')||'{}');return (p.color||{})[String(f.cal)]||f.color;}catch(e){return f.color;}}
  function durMs(f){const m=/P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?/.exec(f.duration||'');if(!m)return 3600e3;return ((+m[1]||0)*1440+(+m[2]||0)*60+(+m[3]||0))*60000+(+m[4]||0)*1000||3600e3;}
  window.lgEvMore=function(){document.getElementById('lgDetMore')?.classList.toggle('hide');};

  /* ----- 날짜 고르기 (한 날 / 여러 날) ----- */
  let P=null;
  function picker(title,multi,start,onOk){
    const s0=new Date(start);P={title,multi,cur:new Date(s0.getFullYear(),s0.getMonth(),1),sel:new Set(),onOk};
    drawPicker();sheet('lgDatePick','lgDP').classList.remove('hide');
  }
  function drawPicker(){
    const el=sheet('lgDatePick','lgDP'),y=P.cur.getFullYear(),m=P.cur.getMonth(),first=new Date(y,m,1).getDay(),n=new Date(y,m+1,0).getDate(),today=keyOf(new Date());
    let cells='';for(let i=0;i<first;i++)cells+='<span></span>';
    for(let d=1;d<=n;d++){const k=`${y}-${pad(m+1)}-${pad(d)}`;cells+=`<button type="button" class="${P.sel.has(k)?'on':''}${k===today?' td':''}" onclick="lgDPTap('${k}')">${d}</button>`;}
    el.innerHTML=`<div class="routineInputCard lgDPCard" role="dialog" aria-modal="true"><div class="routineActionTitle">${esc(P.title)}</div>
      <div class="lgDPHd"><button type="button" onclick="lgDPMove(-1)">‹</button><b>${y}년 ${m+1}월</b><button type="button" onclick="lgDPMove(1)">›</button></div>
      <div class="lgDPW">${W.map(w=>`<span>${w}</span>`).join('')}</div><div class="lgDPG">${cells}</div>
      ${P.multi?`<div class="lgDPN">${P.sel.size?P.sel.size+'일 골랐어요':'날짜를 여러 개 골라요'}</div>`:''}
      <div class="routineInputActions lgDPBtns"><button type="button" onclick="document.getElementById('lgDatePick').classList.add('hide')">취소</button><button type="button" class="primary" onclick="lgDPOk()" ${P.sel.size?'':'disabled'}>확인</button></div></div>`;
  }
  window.lgDPMove=function(d){P.cur=new Date(P.cur.getFullYear(),P.cur.getMonth()+d,1);drawPicker();};
  window.lgDPTap=function(k){if(P.multi){P.sel.has(k)?P.sel.delete(k):P.sel.add(k);}else{P.sel=new Set([k]);}drawPicker();};
  window.lgDPOk=function(){if(!P||!P.sel.size)return;hide('lgDatePick');const a=[...P.sel].sort();P.onOk(P.multi?a:a[0]);};
  /* 그날의 같은 시각으로 */
  function at(k,ms,allDay){const [y,m,d]=k.split('-').map(Number);if(allDay)return Date.UTC(y,m-1,d);const t=new Date(ms);return new Date(y,m-1,d,t.getHours(),t.getMinutes()).getTime();}
  function copyOf(f,k){const b=at(k,D.inst,f.allDay),len=D.instEnd-D.inst;return {title:f.title,loc:f.loc,memo:f.memo,allDay:f.allDay,begin:b,end:b+len,cal:f.cal,alarms:f.alarms||[]};}
  const toast=t=>{try{appToast(t);}catch(e){}};

  window.lgEvMoveStart=function(){
    if(!D)return;if(D.rrule){toast('반복 일정은 편집에서 날짜를 바꿔 주세요');return;}
    picker('다른 날로 옮기기',false,D.inst,k=>{
      const f=D,b=at(k,f.inst,f.allDay),o={id:f.id,title:f.title,loc:f.loc,memo:f.memo,allDay:f.allDay,begin:b,end:b+(f.instEnd-f.inst),rrule:''};
      if(!C.update(JSON.stringify(o))){toast('옮기지 못했어요');return;}
      hide('lgEvDetailSheet');toast(`${md(k)}로 옮겼어요`);reload(k);
    });
  };
  window.lgEvDupStart=function(multi){
    if(!D)return;const f=D;
    picker(multi?'여러 날에 복제':'복제할 날',multi,f.inst,ks=>{
      const list=multi?ks:[ks];let n=0;list.forEach(k=>{if(C.add(JSON.stringify(copyOf(f,k)))>0)n++;});
      hide('lgEvDetailSheet');toast(n?`${n}개 복제했어요`:'복제하지 못했어요');reload(list[0]);
    });
  };
  window.lgEvCalStart=function(){
    if(!D)return;const f=D,cs=(lgCalList()||[]).filter(c=>c.write&&c.id!==f.cal&&c.sync!==false);
    const el=sheet('lgCalPick','lgCP');
    el.innerHTML=`<div class="routineInputCard" role="dialog" aria-modal="true"><div class="routineActionTitle">캘린더 변경</div><div class="lgCPList">${cs.map(c=>`<button type="button" onclick="lgEvCalTo(${c.id})"><i style="background:${esc(c.color)}"></i><span>${esc(c.name)}</span><small>${esc(c.account||'')}</small></button>`).join('')||'<div class="lgEvEmpty">옮길 수 있는 캘린더가 없어요</div>'}</div>
      <div class="routineInputActions"><button type="button" onclick="document.getElementById('lgCalPick').classList.add('hide')">취소</button></div></div>`;
    el.classList.remove('hide');
  };
  window.lgEvCalTo=function(cal){
    const f=D;if(!f)return;hide('lgCalPick');
    const o={title:f.title,loc:f.loc,memo:f.memo,allDay:f.allDay,begin:f.begin,end:f.rrule?f.begin+durMs(f):f.end,cal,alarms:f.alarms||[],rrule:f.rrule||''};
    if(!(C.add(JSON.stringify(o))>0)){toast('옮기지 못했어요');return;}
    C.remove(f.id);hide('lgEvDetailSheet');toast('캘린더를 바꿨어요');reload(D.k);
  };
  window.lgEvDel=async function(){
    if(!D)return;const msg=D.rrule?'반복 일정 전체를 삭제할까요?':'이 일정을 삭제할까요?';
    let ok=false;try{ok=await appConfirm(msg);}catch(e){ok=confirm(msg);}if(!ok)return;
    if(!C.remove(D.id)){toast('삭제하지 못했어요');return;}
    hide('lgEvDetailSheet');reload(D.k);
  };

  /* ----- 편집 / 새 일정 ----- */
  let E=null;
  function parseRR(r){const p=Object.fromEntries((r||'').split(';').filter(Boolean).map(x=>x.split('=')));return {freq:p.FREQ||'',n:+(p.INTERVAL||1),days:(p.BYDAY||'').split(',').filter(Boolean),until:p.UNTIL?`${p.UNTIL.slice(0,4)}-${p.UNTIL.slice(4,6)}-${p.UNTIL.slice(6,8)}`:''};}
  window.lgEvEdit=function(){if(!D)return;hide('lgEvDetailSheet');openEdit(D,D.k);};
  window.lgEvOpen=function(id,k,begin){if(id){lgEvDetail(id,k,begin);return;}openEdit(null,k);};
  function openEdit(f,k){
    const isNew=!f,now=new Date();
    const b=f?new Date(f.begin):new Date(...k.split('-').map((x,i)=>i===1?x-1:+x),Math.min(22,now.getHours()+1),0);
    const e=f?new Date(f.rrule?f.begin+durMs(f):f.end):new Date(b.getTime()+3600e3);
    const sd=f&&f.allDay?ukey(f.begin):keyOf(b),ed=f&&f.allDay?ukey(Math.max(f.begin,(f.rrule?f.begin+durMs(f):f.end)-864e5)):keyOf(e);
    const rr=parseRR(f&&f.rrule);
    E={id:f?f.id:null,k,alarms:new Set(f?(f.alarms||[]):[10]),days:new Set(rr.days.length?rr.days:[['SU','MO','TU','WE','TH','FR','SA'][b.getDay()]])};
    const cs=(lgCalList()||[]).filter(c=>c.write&&c.sync!==false);
    let pick=f?f.cal:null;if(!pick){try{pick=Number(localStorage.getItem('lgEvLastCal'))||null;}catch(_){}}if(!pick||!cs.some(c=>c.id===pick)){const p=cs.find(c=>c.primary)||cs[0];pick=p?p.id:null;}
    const el=sheet('lgEvEditSheet','lgEvEd');
    el.innerHTML=`<div class="routineInputCard lgEdCard" role="dialog" aria-modal="true">
      <div class="routineActionTitle">${isNew?'일정 추가':'일정 편집'}</div>
      <input id="leTitle" class="routineInputText" placeholder="제목" value="${esc(f?f.title:'')}">
      <label class="leAll"><input type="checkbox" id="leAll" ${f&&f.allDay?'checked':''} onchange="leAllDay()"> 하루 종일</label>
      <div class="leRow"><span>시작</span><input type="date" id="leSD" class="routineInputText" value="${sd}"><input type="time" id="leST" class="routineInputText leT" value="${pad(b.getHours())}:${pad(b.getMinutes())}"></div>
      <div class="leRow"><span>종료</span><input type="date" id="leED" class="routineInputText" value="${ed}"><input type="time" id="leET" class="routineInputText leT" value="${pad(e.getHours())}:${pad(e.getMinutes())}"></div>
      <textarea id="leMemo" class="routineInputText" rows="2" placeholder="설명">${esc(f?f.memo:'')}</textarea>
      <input id="leLoc" class="routineInputText" placeholder="장소" value="${esc(f?f.loc:'')}">
      <div class="leSec">알림</div><div class="leChips" id="leAlarms">${ALARMS.map(([m,t])=>`<button type="button" data-m="${m}" class="${E.alarms.has(m)?'on':''}" onclick="leAlarm(${m})">${t}</button>`).join('')}</div>
      <div class="leSec">반복</div>
      <div class="leRep"><select id="leFreq" class="routineInputText" onchange="leRep()"><option value="">반복 안 함</option><option value="DAILY">매일</option><option value="WEEKLY">매주</option><option value="MONTHLY">매월</option><option value="YEARLY">매년</option></select>
        <span class="leN" id="leNWrap"><input type="number" id="leN" min="1" value="${rr.n||1}" class="routineInputText"><em id="leNU"></em>마다</span></div>
      <div class="leChips leDays" id="leDays">${['SU','MO','TU','WE','TH','FR','SA'].map((d,i)=>`<button type="button" data-d="${d}" class="${E.days.has(d)?'on':''}" onclick="leDay('${d}')">${W[i]}</button>`).join('')}</div>
      <label class="leUntil" id="leUntilWrap">끝나는 날 <input type="date" id="leUntil" class="routineInputText" value="${rr.until}"></label>
      ${isNew?`<div class="leSec">캘린더</div><select id="leCal" class="routineInputText">${cs.map(c=>`<option value="${c.id}" ${c.id===pick?'selected':''}>${esc(c.name)}${c.account&&c.account!==c.name?' · '+esc(c.account):''}</option>`).join('')}</select>`:''}
      ${f&&f.rrule?'<div class="leNote">반복 일정 전체에 적용돼요</div>':''}
      <div class="routineInputActions leBtns"><button type="button" onclick="document.getElementById('lgEvEditSheet').classList.add('hide')">취소</button><button type="button" class="primary" onclick="leSave()">저장</button></div></div>`;
    document.getElementById('leFreq').value=rr.freq;leRep();leAllDay();
    el.classList.remove('hide');if(isNew)setTimeout(()=>document.getElementById('leTitle')?.focus(),150);
  }
  window.leAllDay=function(){const on=document.getElementById('leAll').checked;document.querySelectorAll('#lgEvEditSheet .leT').forEach(x=>x.classList.toggle('hide',on));};
  window.leAlarm=function(m){E.alarms.has(m)?E.alarms.delete(m):E.alarms.add(m);document.querySelectorAll('#leAlarms button').forEach(b=>b.classList.toggle('on',E.alarms.has(+b.dataset.m)));};
  window.leDay=function(d){if(E.days.has(d)&&E.days.size>1)E.days.delete(d);else E.days.add(d);document.querySelectorAll('#leDays button').forEach(b=>b.classList.toggle('on',E.days.has(b.dataset.d)));};
  window.leRep=function(){const v=document.getElementById('leFreq').value;document.getElementById('leNWrap').classList.toggle('hide',!v);document.getElementById('leDays').classList.toggle('hide',v!=='WEEKLY');document.getElementById('leUntilWrap').classList.toggle('hide',!v);document.getElementById('leNU').textContent={DAILY:'일',WEEKLY:'주',MONTHLY:'개월',YEARLY:'년'}[v]||'';};
  window.leSave=function(){
    const $=x=>document.getElementById(x),title=$('leTitle').value.trim();if(!title){$('leTitle').focus();return;}
    const ad=$('leAll').checked,sd=$('leSD').value,ed=$('leED').value||sd;if(!sd)return;
    let begin,end;
    if(ad){const [a,b,c]=sd.split('-').map(Number),[x,y,z]=(ed<sd?sd:ed).split('-').map(Number);begin=Date.UTC(a,b-1,c);end=Date.UTC(x,y-1,z)+864e5;}
    else{begin=new Date(`${sd}T${$('leST').value||'09:00'}`).getTime();end=new Date(`${ed}T${$('leET').value||'10:00'}`).getTime();if(!(end>begin))end=begin+3600e3;}
    const fq=$('leFreq').value;let rrule='';
    if(fq){rrule=`FREQ=${fq}`;const n=Math.max(1,+$('leN').value||1);if(n>1)rrule+=`;INTERVAL=${n}`;if(fq==='WEEKLY')rrule+=`;BYDAY=${['SU','MO','TU','WE','TH','FR','SA'].filter(d=>E.days.has(d)).join(',')}`;const u=$('leUntil').value;if(u)rrule+=`;UNTIL=${u.replace(/-/g,'')}T235959Z`;}
    const o={title,memo:$('leMemo').value.trim(),loc:$('leLoc').value.trim(),allDay:ad,begin,end,rrule,alarms:[...E.alarms].sort((a,b)=>a-b)};
    let ok;
    if(E.id){o.id=E.id;ok=C.update(JSON.stringify(o));}
    else{o.cal=Number($('leCal')?.value);try{localStorage.setItem('lgEvLastCal',String(o.cal));}catch(e){}ok=C.add(JSON.stringify(o))>0;}
    if(!ok){toast('저장하지 못했어요');return;}
    hide('lgEvEditSheet');reload(sd);
  };
  /* 날짜 작은 창: 일정을 누르면 상세로 */
  const dp=lgDayPop;lgDayPop=function(k){const r=dp.apply(this,arguments);try{document.querySelectorAll('#lgDayPop .r').forEach(b=>{const m=/lgEvOpen\((\d+),'([^']+)',(\d+)\)/.exec(b.getAttribute('onclick')||'');if(m)b.setAttribute('onclick',`lgEvDetail(${m[1]},'${m[2]}',${m[3]})`);});}catch(e){}return r;};
})();

/* ===== 위젯 전체 (2026-11-30): 색 · 데일리케어 · 프리타임 · 일정 데이터 ===== */
function lgWgPal(c){const p=THEME_PALETTES[c]||THEME_PALETTES.blue;return {l:p.light.base.gs,lt:p.light.base.gl,ld:p.light.base.gd,d:p.dark.base.gs,dt:p.dark.base.gl,dd:p.dark.base.gd};}
function lgWgCycle(n){const cyc=typeof FT_CYC!=='undefined'?FT_CYC:['red','orange','yellow','green','aqua','blue','purple','pink','slate'];let s=cyc.indexOf(getThemeColor());if(s<0)s=0;return cyc[(s+n)%cyc.length];}
function lgWgCalEvents(from,to){
  const C=window.LogonlyCal;if(!C||!C.hasPerm||!C.hasPerm())return null;
  try{if(localStorage.getItem('lgCalUse_v1')==='0')return null;}catch(e){}
  let cals=[],list=[],P={sel:{},color:{},hideAcc:{}};
  try{cals=JSON.parse(C.calendars()||'[]');}catch(e){}
  try{list=JSON.parse(C.events(from,to)||'[]');}catch(e){}
  try{P=Object.assign(P,JSON.parse(localStorage.getItem('lgCalPrefs_v1')||'{}'));P.sel=P.sel||{};P.color=P.color||{};P.hideAcc=P.hideAcc||{};}catch(e){}
  const shown=id=>{const c=cals.find(x=>x.id===id);if(c&&(c.sync===false||P.hideAcc[c.account||'이 폰']))return false;const k=String(id);if(k in P.sel)return !!P.sel[k];return c?c.visible!==false:true;};
  return list.filter(e=>shown(e.cal)).map(e=>({t:e.title||'(제목 없음)',b:e.begin,e:e.end,a:!!e.allDay,c:P.color[String(e.cal)]||e.color}));
}
function lgWgDayMap(evs){
  const pad=n=>String(n).padStart(2,'0'),map={};
  (evs||[]).forEach(e=>{
    const days=[];
    if(e.a){let t=e.b;const end=Math.max(e.e,e.b+1);while(t<end){const d=new Date(t);days.push(`${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())}`);t+=864e5;}}
    else{const s=new Date(e.b);s.setHours(0,0,0,0);const endMs=Math.max(e.e-1,e.b);for(let d=new Date(s);d.getTime()<=endMs;d.setDate(d.getDate()+1))days.push(getLocalDateKey(d));}
    days.forEach(k=>(map[k]=map[k]||[]).push(e));
  });
  Object.values(map).forEach(a=>a.sort((x,y)=>(y.a-x.a)||(x.b-y.b)));
  return map;
}
(function(){
  const base=lgWidgetData;
  lgWidgetData=function(){
    const d=base.apply(this,arguments);
    try{
      d.acc={rt:lgWgPal(getThemeColor()),ft:lgWgPal(lgWgCycle(1)),ql:lgWgPal(lgWgCycle(2)),cal:lgWgPal(lgWgCycle(3))};
      /* 프리타임: 재는 중인지 */
      if(d.timer){const r=loadLifeRoutines().find(x=>x.id===d.timer.rid);d.timer.free=!!(r&&r.block==='free');}
      /* 데일리케어: 앱 TODAY와 같은 항목 · 순서 · 색 · 빠른 버튼 */
      const k=lifeLogKey(),order=normalizedDailyCareTodayOrder();
      const defs=loadDailyCareDefinitions().map(normalizeDailyCareDefinition).filter(x=>x.enabled!==false&&!x.oneOff)
        .sort((a,b)=>{const ia=order.indexOf(String(a.id)),ib=order.indexOf(String(b.id));return (ia<0?999:ia)-(ib<0?999:ib);});
      const cyc=typeof DC_CYCLE!=='undefined'?DC_CYCLE:['red','orange','yellow','green','aqua','blue','purple','pink','slate'];
      let st=cyc.indexOf(getThemeColor());if(st<0)st=0;
      const need=[];
      d.dc=defs.map((x,i)=>{
        const col=cyc.includes(x.color)?x.color:cyc[(st+i)%cyc.length],pal=lgWgPal(col);
        const raw=Number(dailyCareNumericValue(k,x.id))||0;let val='',goal='',kind='pop',q=[];
        if(x.special==='check'){val=raw>0?'했어요 ✓':'아직';kind='check';}
        else if(x.special==='memo'){const a=oneOffLogsOn(k,'dm_'+x.id);val=a.length?String((a[a.length-1].x||{}).memo||'기록함').replace(/\s+/g,' '):'기록 없음';}
        else if(typeof lgIsMood==='function'&&lgIsMood(x)){val=raw?`${raw}단계`:'기록 없음';}
        else{
          const p=dailyCareStoredPoint(x,k);val=p.recorded?rrFmtMetricDef(x,p.value):(x.type==='cumulative'?rrFmtMetricDef(x,0):'기록 없음');
          const g=rrMetricGoalDef(x);goal=g?rrFmtMetricDef(x,g):'';
          if(x.type==='cumulative'){const qs=(Array.isArray(x.quickValues)?x.quickValues:[]).map(Number).filter(v=>v!==0).sort((a,b)=>a-b).slice(-2);if(qs.length){kind='add';q=qs.map(v=>({l:(v>0?'+':'')+formatDailyCareNumber(v),v}));}}
        }
        if(!q.length&&kind!=='check')q=[{l:'직접',p:1}];
        const n=lgWgIconName(x);if(n){need.push(n);}
        return {id:x.id,name:x.name,ic:n&&lgWgIco[n]?lgWgIco[n]:'',fg:pal.l,bg:pal.lt,fgD:pal.d,bgD:pal.dt,val,goal,kind,q};
      });
      lgWgPrepIcons([...new Set(need)]);
      /* 일정: 오늘 · 내일 · 이번 달 앞뒤 */
      const now=new Date(),y=now.getFullYear(),m=now.getMonth();
      const evs=lgWgCalEvents(new Date(y,m-1,1).getTime()-7*864e5,new Date(y,m+2,1).getTime()+7*864e5);
      if(evs){
        const map=lgWgDayMap(evs),t=new Date(now),tm=new Date(now);tm.setDate(tm.getDate()+1);
        const pick=a=>(a||[]).slice(0,8).map(e=>({t:e.t,a:e.a,c:e.c,h:e.a?'':`${String(new Date(e.b).getHours()).padStart(2,'0')}:${String(new Date(e.b).getMinutes()).padStart(2,'0')}`,b:e.b}));
        const days={};Object.keys(map).forEach(kk=>{days[kk]=map[kk].slice(0,4).map(e=>({t:e.t,a:e.a,c:e.c}));});
        d.cal={on:true,today:pick(map[getLocalDateKey(t)]),tomorrow:pick(map[getLocalDateKey(tm)]),days};
      }else d.cal={on:false};
    }catch(e){console.warn(e);}
    return d;
  };
})();
/* 위젯 버튼: 데일리케어 더하기 (앱이 꺼져 있을 때 눌러 둔 것) */
function lgWidgetDcAdd(id,v,date,at){try{adjustDailyCareForDate(date||lifeLogKey(),id,Number(v)||0);renderCustomDailyCare();}catch(e){}}
/* 위젯 기록창: 프리타임 · 퀵로그 · 데일리케어 · 새 일정 */
(function(){
  if(typeof LG_WQ==='undefined'||!LG_WQ)return;
  const id=LG_WQ.id||'';
  if(!/^__(ft|ql|dc:|ev)/.test(id))return;
  const go=()=>{
    try{
      if(id==='__ft'){
        const t=loadActivityTimer();const tr=t&&t.startedAt&&loadLifeRoutines().find(r=>r.id===t.routineId&&r.block==='free');
        if(tr){handleRoutineRowTap(null,tr.id);return;}
        const rs=loadLifeRoutines().filter(r=>r.block==='free'&&r.enabled!==false);
        showRoutineActionSheet('FREE TIME',rs.map(r=>({label:r.name,run:()=>setTimeout(()=>handleRoutineRowTap(null,r.id),60)})));
      }else if(id==='__ql'){
        const defs=loadOneOffDefinitions().filter(x=>x.hidden!==true&&!String(x.id).startsWith('rl_')&&!String(x.id).startsWith('dm_'));
        showRoutineActionSheet('QUICK LOG',defs.map(x=>({label:x.name,run:()=>setTimeout(()=>openOneOffQuick(x.id),60)})));
      }else if(id.startsWith('__dc:')){
        const did=id.slice(5),x=normalizeDailyCareDefinition(loadDailyCareDefinitions().find(z=>z.id===did)||{});
        if(x.special==='check'){dcCheckToggle(did);setTimeout(()=>{try{lgWidgetSync();}catch(e){}window.LogonlyWQ&&LogonlyWQ.close();},300);return;}
        if(x.special==='memo'){openOneOffQuick('dm_'+did);return;}
        if(x.type==='duration'){openCustomDailyCareDurationModal(did);return;}
        openCustomDailyCareNumericPopup(did);
      }else if(id==='__ev'){lgEvOpen(null,getLocalDateKey(new Date()));}
    }catch(e){console.warn(e);}
  };
  window.__lgWqCustom=go;
})();

/* ===== HOBBY (2026-11-30, 12-01 감상·활동): 취미별로 모아보기 — BOOKS 자리
   취미 = FREE TIME 활동 · QUICK LOG 항목 · 책 목록을 묶는 이름 (기록 저장은 그대로, 읽기만 함)
   기록은 TODAY와 같은 기록창으로만 ===== */
(function(){
  if(typeof LG_WQ!=='undefined'&&LG_WQ)return;
  const HK='hobbies_v1';
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const WD=['일','월','화','수','목','금','토'];
  const fts=()=>loadLifeRoutines().filter(r=>r.block==='free'&&!r.lt);
  const qls=()=>loadOneOffDefinitions().filter(x=>!String(x.id).startsWith('rl_')&&!String(x.id).startsWith('dm_'));
  const isRead=r=>r.id==='free_read'||String(r.name||'').trim()==='독서';
  const hasBooks=()=>{try{return loadBooks().length>0;}catch(e){return false;}};
  /* 감상(작품) · 활동(장소·기록) */
  const WK_KEY='hobbyWorks_v1',WATCH_RE=/독서|책|웹툰|영화|시리즈|드라마|애니|만화|웹소설/;
  const ST=['보고 싶어','보는 중','다 봄','쉬는 중'];
  const BK_ST={'읽고싶어':'보고 싶어','읽고있어':'보는 중','완독':'다 봄'};
  const groupOf=h=>h.group||(h.books||WATCH_RE.test(h.name||'')?'watch':'act');
  const SHOW_DEF={where:true,by:true,star:true,status:true,memo:false};
  const showOf=h=>Object.assign({},SHOW_DEF,h.show||{});
  function wkAll(){try{return JSON.parse(localStorage.getItem(WK_KEY)||'{}')||{};}catch(e){return {};}}
  function wkSave(v){try{localStorage.setItem(WK_KEY,JSON.stringify(v));}catch(e){}}
  const norm=t=>String(t||'').replace(/\s+/g,' ').trim().toLowerCase();
  const starN=r=>{const m=String(r||'').match(/★/g);return m?m.length:(Number(r)||0);};
  const lab=f=>String(f&&f.label||'').trim();
  const TPL_STD={
    watch:{fields:[{type:'pick',label:'어디서'},{type:'bar'},{type:'text',label:'제목'},{type:'bar'},{type:'text',label:'작가·감독'},{type:'bar'},{type:'text',label:'메모'}]},
    act:{fields:[{type:'text',label:'활동 이름'},{type:'bar'},{type:'pick',label:'장소'},{type:'time',label:'시간'},{type:'bar'},{type:'text',label:'메모'}]}
  };
  function raw(){try{const v=JSON.parse(localStorage.getItem(HK)||'null');return v&&Array.isArray(v.list)?v:null;}catch(e){return null;}}
  function save(v){try{localStorage.setItem(HK,JSON.stringify(v));}catch(e){}}
  /* 새로 생긴 FREE TIME 활동은 취미로 자동 추가 (한 번 본 활동은 다시 넣지 않음) */
  function load(){
    let v=raw(),ch=false;
    if(!v){v={list:[],seen:[]};ch=true;}
    v.seen=v.seen||[];
    fts().filter(r=>r.enabled!==false&&!v.seen.includes(r.id)).forEach(r=>{
      v.seen.push(r.id);ch=true;
      if(v.list.some(h=>(h.ft||[]).includes(r.id)))return;
      v.list.push({id:'hb_'+r.id,name:r.name,ft:[r.id],ql:[],books:isRead(r),pin:false,col:null,best:true});
    });
    if(!v.seen.includes('__books')&&hasBooks()){
      v.seen.push('__books');ch=true;
      if(!v.list.some(h=>h.books))v.list.push({id:'hb_books',name:'독서',ft:[],ql:[],books:true,pin:false,col:null,best:true});
    }
    if(ch)save(v);
    return v;
  }
  const getH=id=>load().list.find(h=>h.id===id);
  function putH(h){const v=load(),i=v.list.findIndex(x=>x.id===h.id);if(i>=0)v.list[i]=h;else v.list.push(h);save(v);}

  /* ---------- 기록 모으기 (최신 순) ---------- */
  function entries(h){
    const out=[],R=loadLifeRoutines(),L=loadLifeLogs(),ft=new Set(h.ft||[]);
    let RL={},B=[];
    if(h.books){try{RL=loadReadingLogs();B=loadBooks();}catch(e){}}
    Object.keys(L).forEach(k=>{(Array.isArray(L[k])?L[k]:[]).forEach(log=>{
      if(!log||!ft.has(log.routineId))return;
      try{if(!calendarRoutineLogIsRecorded(log))return;}catch(e){}
      const r=R.find(x=>x.id===log.routineId);
      if(h.books&&r&&isRead(r)&&Array.isArray(RL[k])&&RL[k].length)return; /* 책 기록과 겹치는 날은 책 기록으로 */
      const ents=freeLogEntries(log),dur=Number(log.duration)||0;
      if(ents.length)ents.forEach((t,i)=>out.push({k,rid:log.routineId,src:r?r.name:'',text:t,dur:i?0:dur}));
      else out.push({k,rid:log.routineId,src:r?r.name:'',text:dur?formatDurationMin(dur):'했어요',dur});
    });});
    const ql=new Set(h.ql||[]);
    if(ql.size){
      const D=qls(),O=loadOneOffLogs();
      Object.keys(O).forEach(k=>(Array.isArray(O[k])?O[k]:[]).forEach(x=>{
        if(!x||!ql.has(x.defId))return;const d=D.find(z=>z.id===x.defId);
        out.push({k,q:x.defId,src:d?d.name:'',text:oneOffLogText(x,d)||'기록함',dur:0});
      }));
      if(D.some(d=>ql.has(d.id)&&d.type==='static')){
        let S={};try{S=JSON.parse(localStorage.getItem(ST_LOG_KEY)||'{}')||{};}catch(e){}
        const sd=D.find(d=>ql.has(d.id)&&d.type==='static');
        Object.keys(S).forEach(k=>(Array.isArray(S[k])?S[k]:[]).forEach(s=>{let t='';try{t=stSessionLine(s);}catch(e){}if(t)out.push({k,q:sd.id,src:sd.name,text:t,st:s,dur:0});}));
      }
    }
    if(h.books){
      Object.keys(RL).forEach(k=>(Array.isArray(RL[k])?RL[k]:[]).forEach(x=>{
        const b=B.find(z=>z.id===x.bookId),m=Number(x.minutes)||0;
        out.push({k,src:'독서',book:x.bookId,text:(b?b.title:'독서')+(m?' · '+formatDurationMin(m):''),dur:m});
      }));
    }
    return out.sort((a,b)=>a.k<b.k?1:a.k>b.k?-1:0);
  }
  const dayDiff=k=>Math.round((parseDateKeyLocal(getLocalDateKey(new Date()))-parseDateKeyLocal(k))/864e5);
  /* 최근 2주에 기록한 날이 많은 순 · 고정은 맨 앞 */
  function ordered(){
    const v=load();
    const sc=v.list.map((h,i)=>{const e=entries(h);const recent=new Set(e.filter(x=>dayDiff(x.k)<14).map(x=>x.k)).size;return {h,i,recent,last:e[0]?e[0].k:''};});
    return sc.sort((a,b)=>(!!b.h.pin-!!a.h.pin)||(b.recent-a.recent)||(a.last<b.last?1:a.last>b.last?-1:0)||(a.i-b.i)).map(x=>x.h);
  }

  /* ---------- 모아볼 기준: 기록 틀의 칸 ---------- */
  function colOptions(h){
    const opts=[];
    (h.ft||[]).forEach(rid=>{const t=tplGet(rid);if(!t)return;t.fields.forEach(f=>{if(f.type==='bar'||f.type==='time')return;const l=String(f.label||'').trim();if(l&&!opts.includes(l))opts.push(l);});});
    return opts;
  }
  function colKey(h){
    if(h.col===''||h.col==='__none')return '';
    if(h.col)return h.col;
    const o=colOptions(h);
    return o.includes('제목')?'제목':'';
  }
  function collect(h,key){
    const map=new Map();
    entries(h).forEach(e=>{
      let vals=[];
      if(key==='__text'){vals=[e.text];}
      else{
        if(!e.rid)return;const t=tplGet(e.rid);if(!t)return;
        const idx=t.fields.findIndex(f=>String(f.label||'').trim()===key);if(idx<0)return;
        let v;try{v=tplParse(t,e.text)[idx];}catch(x){v='';}
        vals=Array.isArray(v)?v:[v];
      }
      vals.map(x=>String(x||'').trim()).filter(Boolean).forEach(x=>{
        let g=map.get(x);if(!g){g={v:x,days:new Set(),first:e.k,last:e.k,rows:[]};map.set(x,g);}
        g.days.add(e.k);if(e.k<g.first)g.first=e.k;if(e.k>g.last)g.last=e.k;g.rows.push(e);
      });
    });
    return [...map.values()].sort((a,b)=>a.last<b.last?1:a.last>b.last?-1:b.days.size-a.days.size);
  }

  /* ---------- 감상: 작품 모으기 ---------- */
  function titleKey(h,t){
    const ls=t.fields.map(lab);
    if(h.col&&!h.col.startsWith('__')&&ls.includes(h.col))return h.col;
    for(const n of ['제목','작품','세부 내용'])if(ls.includes(n))return n;
    const f=t.fields.find(f=>f.type==='text');return f?lab(f):'';
  }
  function works(h){
    const W=wkAll()[h.id]||{},out=new Map(),byBook=new Map();
    const get=title=>{const k=norm(title);let w=out.get(k);if(!w){const s=W[k]||{};w={k,title:s.title||String(title).trim(),by:s.by||'',where:s.where||'',status:s.status||'',star:s.star||0,memo:s.memo||'',rows:[],days:new Set(),last:'',auto:false};out.set(k,w);}return w;};
    const es=entries(h);
    es.forEach(e=>{
      if(!e.rid)return;const t=tplGet(e.rid);if(!t)return;
      let v={};try{v=tplParse(t,e.text);}catch(x){}
      const tk=titleKey(h,t),ti=t.fields.findIndex(f=>lab(f)===tk);if(ti<0)return;
      const val=names=>{const i=t.fields.findIndex(f=>names.includes(lab(f)));if(i<0)return '';const x=v[i];return Array.isArray(x)?x.join(' · '):String(x||'').trim();};
      const wh=val(['어디서','보는 곳','플랫폼']),by=val(['작가·감독','작가','감독','작가/감독']);
      (Array.isArray(v[ti])?v[ti]:[v[ti]]).map(x=>String(x||'').trim()).filter(Boolean).forEach(x=>{
        const w=get(x);w.rows.push(e);w.days.add(e.k);if(e.k>w.last)w.last=e.k;if(!w.where&&wh)w.where=wh;if(!w.by&&by)w.by=by;
      });
    });
    if(h.books){try{loadBooks().forEach(b=>{if(!b||!b.title)return;const w=get(b.title),s=W[w.k]||{};w.book=b.id;byBook.set(b.id,w);
      if(!s.by&&!w.by)w.by=b.author||'';if(!s.where&&!w.where)w.where=b.source||b.format||'';if(!s.status)w.status=BK_ST[b.status]||w.status;if(!s.star&&!w.star)w.star=starN(b.rating);
      if(b.finishDate&&b.finishDate>w.last)w.last=b.finishDate;});}catch(e){}
      es.forEach(e=>{if(!e.book)return;const w=byBook.get(e.book);if(!w)return;w.rows.push(e);w.days.add(e.k);if(e.k>w.last)w.last=e.k;});
    }
    Object.keys(W).forEach(k=>{if(!out.has(k)&&W[k]&&W[k].title)get(W[k].title);});
    out.forEach(w=>{if(!w.status&&w.last&&dayDiff(w.last)<14){w.status='보는 중';w.auto=true;}});
    const ord={'보는 중':0,'':1,'다 봄':2,'쉬는 중':3,'보고 싶어':4};
    return [...out.values()].sort((a,b)=>(ord[a.status]-ord[b.status])||(a.last<b.last?1:a.last>b.last?-1:0)||a.title.localeCompare(b.title));
  }
  const stars=n=>n?'★'.repeat(n)+'<i>'+'★'.repeat(5-n)+'</i>':'';

  /* ---------- 최고 기록 ---------- */
  function best(h,es){
    const out=[];
    const D=qls();
    if(D.some(d=>(h.ql||[]).includes(d.id)&&d.type==='static')){
      try{const b=JSON.parse(localStorage.getItem(ST_BEST_KEY)||'null');if(b&&b.sec>0)out.push(`스태틱 ${Math.floor(b.sec/60)}:${String(b.sec%60).padStart(2,'0')}`);}catch(e){}
      try{const t=stDiveText(es.filter(x=>x.st).map(x=>x.st));if(t)out.push(t);}catch(e){}
    }
    const mx=es.filter(x=>x.rid&&x.dur>0).reduce((m,x)=>Math.max(m,x.dur),0);
    if(mx>0)out.push('가장 길게 '+formatDurationMin(mx));
    return out;
  }
  function graphDef(h){
    try{const ids=new Set(rrTrackableMetricDefs().map(d=>d.id));
      for(const rid of (h.ft||[]))if(ids.has('v:rt:'+rid))return 'v:rt:'+rid;
      for(const q of (h.ql||[]))if(ids.has('v:ql:'+q))return 'v:ql:'+q;
    }catch(e){}
    return '';
  }

  /* ---------- 화면 ---------- */
  const S={sel:null,tab:'log',more:false,n:40,open:null};
  function view(){
    let v=document.getElementById('viewHobby');
    if(!v){const b=document.getElementById('viewBooks');if(!b)return null;v=document.createElement('div');v.id='viewHobby';v.className='hide section hbView';b.parentNode.insertBefore(v,b.nextSibling);}
    return v;
  }
  function parkBooks(){
    const b=document.getElementById('viewBooks'),v=document.getElementById('viewHobby');if(!b||!v)return;
    if(b.parentNode!==v.parentNode){v.parentNode.insertBefore(b,v);}
    b.classList.remove('hbEmbed');b.classList.add('hide');b.style.display='';
  }
  function md(k){const d=parseDateKeyLocal(k);return `${d.getMonth()+1}/${d.getDate()} (${WD[d.getDay()]})`;}
  function md2(k){const d=parseDateKeyLocal(k);return `${d.getMonth()+1}/${d.getDate()}`;}
  window.hbRender=function(){
    const v=view();if(!v)return;
    parkBooks(); /* 책 목록을 먼저 밖으로 (다시 그릴 때 지워지지 않게) */
    const list=ordered();
    if(!list.length){parkBooks();
      v.innerHTML=`<div class="booksHead"><div><div class="booksTitle">HOBBY</div><div class="booksSub">취미별로 모아보기</div></div></div><div class="hbEmpty">FREE TIME에 활동을 추가하면 여기에 취미로 모여요.<button type="button" onclick="hbAdd()">+ 취미 추가</button></div>`;return;}
    if(!S.sel||!list.some(h=>h.id===S.sel))S.sel=list[0].id;
    const h=list.find(x=>x.id===S.sel);
    let shown=S.more?list:list.slice(0,6);if(!shown.includes(h))shown=shown.slice(0,5).concat([h]);
    const chips=shown.map(x=>`<button type="button" class="hbChip${x.id===h.id?' on':''}${x.pin?' pin':''}" onclick="hbPick('${x.id}')">${esc(x.name)}</button>`).join('')
      +(list.length>6?`<button type="button" class="hbChip ghost" onclick="hbMore()">${S.more?'접기':'더보기'}</button>`:'')
      +`<button type="button" class="hbChip ghost" onclick="hbAdd()">+ 추가</button>`;
    const es=entries(h),now=new Date(),ym=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
    const mon=es.filter(e=>e.k.startsWith(ym)),days=new Set(mon.map(e=>e.k)).size,mins=mon.reduce((s,e)=>s+(e.dur||0),0);
    const bs=h.best!==false?best(h,es):[],gd=graphDef(h);
    const sum=`<div class="hbSum"><div class="hbSumHd"><b>이번 달</b><button type="button" class="hbDots" onclick="hbEdit('${h.id}')" aria-label="취미 설정">⋯</button></div>
      <div class="hbRow"><span>기록한 날</span><b class="big">${days}일</b></div>
      ${mins>0?`<div class="hbRow"><span>쓴 시간</span><b>${formatDurationMin(mins)}</b></div>`:''}
      ${bs.map((t,i)=>`<div class="hbRow"><span>${i?'':'최고 기록'}</span><b>${esc(t)}</b></div>`).join('')}
      ${gd?`<button type="button" class="hbLink" onclick="hbGraph('${gd}')">그래프 보기 ›</button>`:''}</div>`;
    const tabs=`<div class="hbTabs"><button type="button" class="${S.tab==='log'?'on':''}" onclick="hbTab('log')">기록</button><button type="button" class="${S.tab==='col'?'on':''}" onclick="hbTab('col')">모아보기</button><button type="button" class="hbAddRec" onclick="hbRecord('${h.id}')">+ 기록</button></div>`;
    let body='';
    if(S.tab==='log'){
      const multi=new Set(es.map(e=>e.src)).size>1;
      body=es.length?`<div class="hbTl">${es.slice(0,S.n).map(e=>`<button type="button" class="hbTlRow" onclick="hbDay('${e.k}')"><span class="d">${md(e.k)}</span><span class="t">${multi&&e.src?`<em>${esc(e.src)}</em>`:''}${esc(e.text)}</span></button>`).join('')}</div>${es.length>S.n?`<button type="button" class="hbMoreBtn" onclick="hbMoreRows()">더 보기</button>`:''}`
        :`<div class="hbNone">아직 기록이 없어요.</div>`;
    }
    v.innerHTML=`<div class="booksHead"><div><div class="booksTitle">HOBBY</div><div class="booksSub">취미별로 모아보기</div></div></div><div class="hbChips">${chips}</div>${sum}${tabs}<div class="hbBody">${body}</div>`;
    if(S.tab==='col'){
      const box=v.querySelector('.hbBody');
      parkBooks();
      if(groupOf(h)==='watch'){renderWorks(box,h);return;}
      const key=colKey(h);
      if(!key){box.innerHTML=`<div class="hbNone">무엇을 모아볼지 고르면 여기에 모여요.<button type="button" onclick="hbEdit('${h.id}')">모아볼 기준 고르기</button></div>`;return;}
      const g=collect(h,key);
      box.innerHTML=g.length?`<div class="hbColHd">${esc(key==='__text'?'기록 내용':key)} · ${g.length}개</div><div class="hbCol">${g.map((x,i)=>{
        const span=x.first===x.last?md2(x.last):`${md2(x.first)}~${md2(x.last)}`,now14=dayDiff(x.last)<14,op=S.open===x.v;
        return `<div class="hbColItem${op?' open':''}"><button type="button" class="hbColRow" data-i="${i}" onclick="hbOpen(this)"><span class="n">${esc(x.v)}</span><span class="m">${x.days.size}일 · ${span}</span>${now14?'<span class="s">요즘</span>':''}</button>${op?`<div class="hbColSub">${x.rows.map(e=>`<button type="button" onclick="hbDay('${e.k}')"><span>${md(e.k)}</span>${esc(e.text)}</button>`).join('')}</div>`:''}</div>`;}).join('')}</div>`
        :`<div class="hbNone">'${esc(key)}' 칸에 적은 기록이 아직 없어요.</div>`;
      box._groups=g;
    }else parkBooks();
  };
  function renderWorks(box,h){
    const all=works(h),sh=showOf(h),f=S.wf||'';
    const cnt=st=>all.filter(w=>w.status===st).length;
    const list=f?all.filter(w=>w.status===f):all;
    const chips=`<div class="hbWf"><button type="button" class="${f?'':'on'}" onclick="hbWf('')">전체 ${all.length}</button>${ST.map(st=>`<button type="button" class="${f===st?'on':''}" onclick="hbWf('${st}')">${st} ${cnt(st)}</button>`).join('')}</div>`;
    const rows=list.map((w,i)=>{
      const sub=[sh.by&&w.by,sh.where&&w.where].filter(Boolean).map(esc).join(' · ');
      const meta=w.days.size?`${w.days.size}일 · ${md2(w.last)}`:'';
      return `<button type="button" class="hbWk" data-i="${i}" onclick="hbWork(this)"><span class="a"><b>${esc(w.title)}</b>${sub?`<small>${sub}</small>`:''}${sh.memo&&w.memo?`<small class="mm">${esc(w.memo)}</small>`:''}</span><span class="z">${sh.status&&w.status?`<em class="st${w.auto?' auto':''}">${w.status}</em>`:''}${sh.star&&w.star?`<span class="stars">${stars(w.star)}</span>`:''}${meta?`<small>${meta}</small>`:''}</span></button>`;
    }).join('');
    box.innerHTML=chips+(list.length?`<div class="hbWks">${rows}</div>`:`<div class="hbNone">${f?`'${f}' 작품이 없어요.`:'기록에 제목을 적으면 작품별로 모여요.'}</div>`)+`<button type="button" class="hbMoreBtn" onclick="hbWorkNew('${h.id}')">+ ${h.books?'책':'작품'} 추가</button>`;
    box._works=list;
  }
  window.hbWf=function(f){S.wf=f;const y=window.scrollY;hbRender();window.scrollTo(0,y);};
  let WE=null;
  window.hbWork=function(btn){const box=btn.closest('.hbBody'),w=box&&box._works&&box._works[Number(btn.dataset.i)];if(w)workSheet(S.sel,w);};
  window.hbWorkNew=function(id){
    const h=getH(id);if(!h)return;
    if(h.books){const b=document.getElementById('viewBooks');if(b){b.classList.remove('hide');b.style.display='none';}try{openBookModal();}catch(e){}return;}
    workSheet(id,{k:'',title:'',by:'',where:'',status:'보고 싶어',star:0,memo:'',rows:[],days:new Set(),last:''});
  };
  function workSheet(hid,w){
    WE={hid,k:w.k,title:w.title,by:w.by,where:w.where,status:w.auto?'':w.status,star:w.star||0,memo:w.memo||'',book:w.book||null};
    let s=document.getElementById('hbSheet');
    if(!s){s=document.createElement('div');s.id='hbSheet';s.className='routineActionOverlay hide';s.onclick=e=>{if(e.target===s)hbClose();};document.body.appendChild(s);}
    const rows=(w.rows||[]).slice(0,30).map(e=>`<div class="hbWkRow"><span>${md(e.k)}</span>${esc(e.text)}</div>`).join('');
    s.innerHTML=`<div class="routineInputCard hbCard" role="dialog" aria-modal="true">
      <div class="routineActionTitle">${w.k?'작품':'작품 추가'}</div>
      <div class="hbF"><span>제목</span><input type="text" value="${esc(WE.title)}" oninput="hbWE('title',this.value)" ${w.book?'readonly':''}></div>
      <div class="hbF"><span>작가·감독</span><input type="text" value="${esc(WE.by)}" oninput="hbWE('by',this.value)"></div>
      <div class="hbF"><span>어디서</span><input type="text" value="${esc(WE.where)}" oninput="hbWE('where',this.value)"></div>
      <div class="hbSec">상태</div><div class="hbStc">${ST.map(st=>`<button type="button" class="${(WE.status||(w.auto?w.status:''))===st?'on':''}" onclick="hbWE('status','${st}',this)">${st}</button>`).join('')}</div>
      <div class="hbSec">별점</div><div class="hbStar">${[1,2,3,4,5].map(n=>`<button type="button" class="${n<=WE.star?'on':''}" onclick="hbWE('star',${n},this)">★</button>`).join('')}</div>
      <div class="hbF"><span>메모</span><input type="text" value="${esc(WE.memo)}" oninput="hbWE('memo',this.value)" placeholder="한 줄 메모"></div>
      ${rows?`<div class="hbSec">기록 ${w.days.size}일</div><div class="hbWkRows">${rows}</div>`:''}
      ${w.book?`<button type="button" class="hbLink" onclick="hbBookInfo('${w.book}')">책 정보 열기 ›</button>`:''}
      <div class="routineInputActions">${w.k&&!w.book&&!(w.rows||[]).length?`<button type="button" class="hbDel" onclick="hbWorkDel()">지우기</button>`:'<span></span>'}<button type="button" onclick="hbClose()">취소</button><button type="button" class="primary" onclick="hbWorkSave()">저장</button></div>
    </div>`;
    s.classList.remove('hide');
  }
  window.hbWE=function(k,v,btn){if(!WE)return;
    if(k==='star'){WE.star=WE.star===v?0:v;btn.parentNode.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('on',i<WE.star));return;}
    if(k==='status'){WE.status=WE.status===v?'':v;btn.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.textContent===WE.status));return;}
    WE[k]=v;};
  window.hbBookInfo=function(id){const b=document.getElementById('viewBooks');if(b){b.classList.remove('hide');b.style.display='none';}hbClose();try{openBookModal(id);}catch(e){}};
  window.hbWorkSave=function(){
    if(!WE)return;const title=String(WE.title||'').trim();if(!title){appAlert('제목을 적어 주세요.');return;}
    const all=wkAll(),m=all[WE.hid]=all[WE.hid]||{},k=norm(title);
    if(WE.k&&WE.k!==k&&m[WE.k])delete m[WE.k];
    m[k]={title,by:String(WE.by||'').trim(),where:String(WE.where||'').trim(),status:WE.status||'',star:WE.star||0,memo:String(WE.memo||'').trim()};
    wkSave(all);
    if(WE.book){try{const B=loadBooks(),b=B.find(x=>x.id===WE.book);if(b){b.rating=WE.star?'★'.repeat(WE.star):'';saveBooks(B);}}catch(e){}}
    hbClose();const y=window.scrollY;hbRender();window.scrollTo(0,y);
  };
  window.hbWorkDel=function(){if(!WE)return;const all=wkAll();if(all[WE.hid])delete all[WE.hid][WE.k];wkSave(all);hbClose();hbRender();};
  window.hbPick=function(id){S.sel=id;S.wf='';S.n=40;S.open=null;window.scrollTo(0,0);hbRender();};
  window.hbMore=function(){S.more=!S.more;hbRender();};
  window.hbTab=function(t){S.tab=t;S.open=null;hbRender();};
  window.hbMoreRows=function(){S.n+=40;hbRender();};
  window.hbOpen=function(btn){const box=btn.closest('.hbBody'),g=box&&box._groups&&box._groups[Number(btn.dataset.i)];if(!g)return;S.open=S.open===g.v?null:g.v;const y=window.scrollY;hbRender();window.scrollTo(0,y);};
  window.hbDay=function(k){try{const d=parseDateKeyLocal(k);calendarCursor=new Date(d.getFullYear(),d.getMonth(),1);calendarSelectedKey=k;try{if(localStorage.getItem('lgCalMode_v1')==='sched')localStorage.setItem('lgCalMode_v1','routine');}catch(e){}lifeNavigate('calendar');window.scrollTo(0,0);}catch(e){}};
  window.hbGraph=function(id){lifeNavigate('record');setTimeout(()=>{try{rrSetMetric(id);}catch(e){}setTimeout(()=>{const c=[...document.querySelectorAll('#viewAll_v2 .rr-metric-chip.on')][0];if(c)c.closest('.rr-card')?.scrollIntoView({block:'start',behavior:'smooth'});},120);},60);};
  /* 기록: TODAY와 같은 기록창 */
  window.hbRecord=function(id){
    const h=getH(id);if(!h)return;
    const R=loadLifeRoutines(),D=qls(),acts=[];
    (h.ft||[]).forEach(rid=>{const r=R.find(x=>x.id===rid&&x.enabled!==false);if(r)acts.push({label:r.name,run:()=>setTimeout(()=>{try{handleRoutineRowTap(null,r.id);}catch(e){}},60)});});
    (h.ql||[]).forEach(q=>{const d=D.find(x=>x.id===q);if(d)acts.push({label:d.name,run:()=>setTimeout(()=>{try{openOneOffQuick(d.id);}catch(e){}},60)});});
    if(h.books)acts.push({label:'책 추가',run:()=>hbWorkNew(h.id)});
    if(!acts.length){hbEdit(id);return;}
    if(acts.length===1){acts[0].run();return;}
    showRoutineActionSheet(h.name+' 기록',acts);
  };

  /* ---------- 취미 설정 ---------- */
  let E=null;
  window.hbAdd=function(){try{rwOpen('free');return;}catch(e){}hbAddOld();};
  window.hbAddOld=async function(){
    let name='';try{name=await appPrompt('새 취미 이름','');}catch(e){}
    name=String(name||'').trim();if(!name)return;
    const h={id:'hb_'+Date.now().toString(36),name,ft:[],ql:[],books:false,pin:false,col:null,best:true};
    putH(h);S.sel=h.id;hbRender();hbEdit(h.id);
  };
  window.hbEdit=function(id,draft){
    const h=draft||getH(id);if(!h)return;E=draft||JSON.parse(JSON.stringify(h));
    E.ft=E.ft||[];E.ql=E.ql||[];
    let s=document.getElementById('hbSheet');
    if(!s){s=document.createElement('div');s.id='hbSheet';s.className='routineActionOverlay hide';s.onclick=e=>{if(e.target===s)hbClose();};document.body.appendChild(s);}
    const v=load(),owner=rid=>v.list.find(x=>x.id!==h.id&&(x.ft||[]).includes(rid));
    const qowner=q=>v.list.find(x=>x.id!==h.id&&(x.ql||[]).includes(q));
    const opts=colOptions(E),key=colKey(E),grp=groupOf(E),sh=showOf(E);
    const R0=loadLifeRoutines();
    const tplRows=E.ft.map(rid=>{const r=R0.find(x=>x.id===rid);if(!r)return '';const t=tplGet(rid);
      if(!t)return `<div class="hbTpl"><span>${esc(r.name)}: 기록 틀 없음</span><button type="button" onclick="hbTplMake('${rid}')">${grp==='watch'?'감상':'활동'} 기록 틀 만들기</button></div>`;
      if(grp==='watch'){const ls=t.fields.map(lab),miss=['작가·감독','메모'].filter(n=>!ls.includes(n)&&!(n==='작가·감독'&&(ls.includes('작가')||ls.includes('감독'))));
        if(miss.length)return `<div class="hbTpl"><span>${esc(r.name)}: ${miss.join(', ')} 칸 없음</span><button type="button" onclick="hbTplAdd('${rid}')">칸 더하기</button></div>`;}
      return '';}).join('');
    const ftRows=fts().map(r=>{const o=owner(r.id);return `<label class="hbCk"><input type="checkbox" ${E.ft.includes(r.id)?'checked':''} onchange="hbSet('ft','${r.id}',this.checked)"><span>${esc(r.name)}${o&&o.name!==r.name?`<small>${esc(o.name)}</small>`:''}</span></label>`;}).join('');
    const qlRows=qls().map(d=>{const o=qowner(d.id);return `<label class="hbCk"><input type="checkbox" ${E.ql.includes(d.id)?'checked':''} onchange="hbSet('ql','${d.id}',this.checked)"><span>${esc(d.name)}${o&&o.name!==d.name?`<small>${esc(o.name)}</small>`:''}</span></label>`;}).join('');
    s.innerHTML=`<div class="routineInputCard hbCard" role="dialog" aria-modal="true">
      <div class="routineActionTitle">취미 설정</div>
      <div class="hbStc hbGrpPick"><button type="button" class="${grp==='watch'?'on':''}" onclick="hbSetV('group','watch')">감상<small>책 · 웹툰 · 영화 · 시리즈</small></button><button type="button" class="${grp==='act'?'on':''}" onclick="hbSetV('group','act')">활동<small>운동 · 게임 · 뜨개 · 여행</small></button></div>
      <div class="hbF"><span>이름</span><input type="text" value="${esc(E.name)}" oninput="hbName(this.value)" maxlength="20"></div>
      <label class="hbTg"><span>맨 앞에 고정</span><input type="checkbox" ${E.pin?'checked':''} onchange="hbSetV('pin',this.checked)"></label>
      <div class="hbSec">함께 모을 기록</div>
      ${ftRows?`<div class="hbGrp">FREE TIME</div>${ftRows}`:''}
      ${qlRows?`<div class="hbGrp">QUICK LOG</div>${qlRows}`:''}
      ${hasBooks()||E.books?`<label class="hbTg"><span>책 목록</span><input type="checkbox" ${E.books?'checked':''} onchange="hbSetV('books',this.checked)"></label>`:''}
      <div class="hbSec">모아보기</div>
      ${grp==='watch'?`<div class="hbF"><span>작품 이름</span><select onchange="hbSetV('col',this.value)"><option value="" ${!E.col||String(E.col).startsWith('__')?'selected':''}>자동</option>${opts.map(o=>`<option value="${esc(o)}" ${E.col===o?'selected':''}>${esc(o)} 칸</option>`).join('')}</select></div>
      <div class="hbGrp">보여줄 항목</div>
      ${[['where','어디서'],['by','작가·감독'],['star','별점'],['status','상태'],['memo','메모']].map(([k,l])=>`<label class="hbCk"><input type="checkbox" ${sh[k]?'checked':''} onchange="hbShow('${k}',this.checked)"><span>${l}</span></label>`).join('')}`
      :`<div class="hbF"><span>기준</span><select onchange="hbSetV('col',this.value)"><option value="__none" ${!key?'selected':''}>고르지 않음</option>${opts.map(o=>`<option value="${esc(o)}" ${key===o?'selected':''}>${esc(o)}</option>`).join('')}<option value="__text" ${key==='__text'?'selected':''}>기록 내용 그대로</option></select></div>
      <label class="hbTg"><span>최고 기록 보기</span><input type="checkbox" ${E.best!==false?'checked':''} onchange="hbSetV('best',this.checked)"></label>`}
      ${tplRows}
      <div class="routineInputActions"><button type="button" class="hbDel" onclick="hbDel()">취미 지우기</button><button type="button" onclick="hbClose()">취소</button><button type="button" class="primary" onclick="hbSave()">저장</button></div>
    </div>`;
    s.classList.remove('hide');
  };
  window.hbName=v=>{if(E)E.name=v;};
  window.hbShow=function(k,on){if(!E)return;E.show=Object.assign({},showOf(E),{[k]:on});};
  /* 기록 틀: 없으면 만들고, 감상에 빠진 칸은 뒤에 따로 더함 (지난 기록은 그대로 읽혀요) */
  window.hbTplMake=function(rid){if(!E)return;if(!tplGet(rid))tplSet(rid,JSON.parse(JSON.stringify(TPL_STD[groupOf(E)])));hbEditDraw(E);appToast&&appToast('기록 틀을 만들었어요');};
  window.hbTplAdd=function(rid){if(!E)return;const t=tplGet(rid);if(!t)return;const ls=t.fields.map(lab);
    if(!ls.includes('작가·감독')&&!ls.includes('작가')&&!ls.includes('감독'))t.fields.push({type:'bar'},{type:'text',label:'작가·감독'});
    if(!ls.includes('메모'))t.fields.push({type:'bar'},{type:'text',label:'메모'});
    tplSet(rid,t);hbEditDraw(E);try{appToast('칸을 더했어요');}catch(e){}};
  window.hbSetV=function(k,val){if(!E)return;E[k]=val;if(k==='books'||k==='group'){if(k==='group')E.col=null;hbEditDraw(E);}};
  window.hbSet=function(k,id,on){if(!E)return;const a=E[k]=E[k]||[];const i=a.indexOf(id);if(on&&i<0)a.push(id);if(!on&&i>=0)a.splice(i,1);if(k==='ft')hbEditDraw(E);};
  function hbEditDraw(d){const c=document.querySelector('#hbSheet .hbCard'),y=c?c.scrollTop:0;hbEdit(d.id,d);const c2=document.querySelector('#hbSheet .hbCard');if(c2)c2.scrollTop=y;}
  window.hbClose=function(){document.getElementById('hbSheet')?.classList.add('hide');E=null;};
  window.hbSave=function(){
    if(!E)return;E.name=String(E.name||'').trim()||'취미';
    const v=load();
    v.list.forEach(x=>{if(x.id===E.id)return;x.ft=(x.ft||[]).filter(r=>!E.ft.includes(r));x.ql=(x.ql||[]).filter(q=>!E.ql.includes(q));});
    const i=v.list.findIndex(x=>x.id===E.id);if(i>=0)v.list[i]=E;else v.list.push(E);
    save(v);S.sel=E.id;hbClose();hbRender();
  };
  window.hbDel=async function(){
    if(!E)return;let ok=false;try{ok=await appConfirm(`'${E.name}' 취미를 지울까요?\n기록은 그대로 남아요.`);}catch(e){}
    if(!ok)return;const v=load();v.list=v.list.filter(x=>x.id!==E.id);save(v);S.sel=null;hbClose();hbRender();
  };

  /* ---------- 새 취미: FREE TIME 활동 + 기록 틀 + 취미를 한 번에 ---------- */
  let NEW=null;
  window.hbAfterNewFt=function(rid){
    const r=loadLifeRoutines().find(x=>x.id===rid);if(!r)return;
    load();const h=load().list.find(x=>(x.ft||[]).includes(rid));if(!h)return;
    NEW={rid,hid:h.id,group:WATCH_RE.test(r.name||'')?'watch':'act'};
    let s=document.getElementById('hbSheet');
    if(!s){s=document.createElement('div');s.id='hbSheet';s.className='routineActionOverlay hide';s.onclick=e=>{if(e.target===s)hbNewDone(null);};document.body.appendChild(s);}
    const draw=()=>{s.innerHTML=`<div class="routineInputCard hbCard" role="dialog" aria-modal="true">
      <div class="routineActionTitle">'${esc(r.name)}'은 어떤 취미예요?</div>
      <div class="hbHint" style="text-align:center;margin-bottom:6px">고른 대로 기록 칸이 만들어지고 HOBBY에 모여요.</div>
      <div class="hbStc hbGrpPick"><button type="button" class="${NEW.group==='watch'?'on':''}" onclick="hbNewPick('watch')">감상<small>어디서 · 제목 · 작가·감독 · 메모</small></button><button type="button" class="${NEW.group==='act'?'on':''}" onclick="hbNewPick('act')">활동<small>활동 이름 · 장소 · 시간 · 메모</small></button></div>
      <div class="routineInputActions"><button type="button" onclick="hbNewDone(null)">나중에</button><button type="button" class="primary" onclick="hbNewDone(NEW_G())">좋아요</button></div></div>`;};
    window.NEW_G=()=>NEW&&NEW.group;
    window.hbNewPick=g=>{if(NEW){NEW.group=g;draw();}};
    draw();s.classList.remove('hide');
  };
  window.hbNewDone=function(g){
    const n=NEW;NEW=null;document.getElementById('hbSheet')?.classList.add('hide');if(!n)return;
    const h=getH(n.hid);if(!h)return;
    if(g){h.group=g;putH(h);if(!tplGet(n.rid))tplSet(n.rid,JSON.parse(JSON.stringify(TPL_STD[g])));}
    S.sel=h.id;
    const v=document.getElementById('viewHobby');if(v&&!v.classList.contains('hide'))hbRender();
  };
  /* ---------- 메뉴 ---------- */
  const nb=document.getElementById('navBooks');
  if(nb){
    nb.setAttribute('onclick',"lifeNavigate('hobby')");
    const sp=nb.querySelector('span');if(sp)sp.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.6l2.5 5.1 5.6.8-4 3.9 1 5.6-5.1-2.7-5 2.7.9-5.6-4-3.9 5.6-.8z"/></svg>';
    [...nb.childNodes].forEach(n=>{if(n.nodeType===3&&n.textContent.trim())n.textContent=n.textContent.trim()==='책'?'취미':'HOBBY';});
  }
  const ln=lifeNavigate;
  lifeNavigate=function(w){
    if(w==='books'){S.tab='col';const b=load().list.find(h=>h.books);if(b)S.sel=b.id;w='hobby';}
    const r=ln.call(this,w);
    const v=view();
    if(w==='hobby'){
      document.getElementById('navBooks')?.classList.add('on');
      if(v){v.classList.remove('hide');}
      try{hbRender();}catch(e){console.warn(e);}
    }else{v?.classList.add('hide');parkBooks();}
    return r;
  };
  /* TODAY 등에서 기록을 저장하면 취미 화면도 새로 */
  let tm=0;const later=()=>{const v=document.getElementById('viewHobby');if(!v||v.classList.contains('hide'))return;clearTimeout(tm);tm=setTimeout(()=>{const y=window.scrollY;try{hbRender();}catch(e){}window.scrollTo(0,y);},120);};
  ['renderRecordDashboard','renderLifeGuide'].forEach(fn=>{try{const o=window[fn];if(typeof o!=='function')return;const w=function(){const r=o.apply(this,arguments);later();return r;};window[fn]=w;}catch(e){}});
  /* RECORD의 FREE TIME 카드 → 취미 */
  const rd=renderRecordDashboard;
  renderRecordDashboard=function(){const r=rd.apply(this,arguments);try{document.querySelectorAll('#viewAll_v2 .rr-free-card').forEach(c=>{if(c.querySelector('.hbGo'))return;const b=document.createElement('button');b.type='button';b.className='hbGo';b.textContent='취미별로 보기 ›';b.onclick=()=>lifeNavigate('hobby');c.appendChild(b);});}catch(e){}return r;};
  try{if(typeof MENU_COACH==='object'){MENU_COACH.hobby=[{sel:()=>document.querySelector('#viewHobby .hbChips')||document.getElementById('viewHobby'),t:'취미',p:'FREE TIME · QUICK LOG 기록을 취미별로 모아 봐요. ⋯ 에서 함께 모을 기록과 모아볼 기준을 고를 수 있어요.'}];}}catch(e){}
})();

/* 위젯 기록창: 프리타임 · 퀵로그를 앱과 같은 상자 모양으로 (앱 TODAY의 상자를 그대로 가져옴) */
(function(){
  if(typeof LG_WQ==='undefined'||!LG_WQ)return;
  const id=LG_WQ.id||'';if(id!=='__ft'&&id!=='__ql')return;
  const prev=window.__lgWqCustom;
  function src(){
    if(id==='__ql')return document.getElementById('quickLogBlock');
    const g=document.querySelector('#viewToday .freeGrid')||document.querySelector('.freeGrid');return g?g.closest('.lifeBlock'):null;
  }
  function draw(){
    const s=src(),ov=document.getElementById('lgWqGrid');if(!s||!ov)return false;
    const c=s.cloneNode(true);
    c.removeAttribute('id');c.querySelectorAll('[id]').forEach(x=>{x.dataset.oid=x.id;x.removeAttribute('id');});
    c.querySelectorAll('.freeEditBtn,.routineEditDots,.freeOrderBtn,.lifeBlockHead,.oneOffTodayLogs').forEach(x=>x.remove());
    c.classList.remove('hide');
    const body=ov.querySelector('.lgWqGridBody');body.innerHTML='';body.appendChild(c);
    return true;
  }
  window.__lgWqCustom=function(){
    try{
      if(id==='__ft'){const t=loadActivityTimer();const tr=t&&t.startedAt&&loadLifeRoutines().find(r=>r.id===t.routineId&&r.block==='free');if(tr){handleRoutineRowTap(null,tr.id);return;}}
      try{renderLifeGuide();}catch(e){}try{renderOneOffQuick();}catch(e){}
      let ov=document.getElementById('lgWqGrid');
      if(!ov){
        ov=document.createElement('div');ov.id='lgWqGrid';ov.className='routineActionOverlay';
        ov.innerHTML=`<div class="routineActionCard lgWqGridCard" role="dialog" aria-modal="true"><div class="lgWqGridHd"><div class="routineActionTitle">${id==='__ft'?'FREE TIME':'QUICK LOG'}</div><button type="button" class="lgWqGridX" aria-label="닫기">✕</button></div><div class="lgWqGridBody"></div></div>`;
        ov.addEventListener('click',e=>{
          if(e.target===ov||e.target.closest('.lgWqGridX')){ov.classList.add('hide');return;}
          const b=e.target.closest('button');if(b&&ov.querySelector('.lgWqGridBody').contains(b))setTimeout(()=>ov.classList.add('hide'),0);
        });
        document.body.appendChild(ov);
      }
      if(!draw()){ov.remove();prev&&prev();return;}
      ov.classList.remove('hide');
    }catch(e){console.warn(e);prev&&prev();}
  };
})();

/* 캘린더 검색: QUICK LOG (프리다이빙 세션 포함) · 데일리케어 메모도 찾기 */
(function(){
  function qlHits(k,q){
    const out=[];
    try{
      const D=loadOneOffDefinitions(),O=loadOneOffLogs(),a=Array.isArray(O[k])?O[k]:[];
      a.forEach(x=>{
        if(!x)return;const d=D.find(z=>z.id===x.defId);if(String(x.defId||'').startsWith('rl_'))return;
        let name=d?String(d.name||''):'';if(String(x.defId||'').startsWith('dm_')){try{name=(dailyCareDef(String(x.defId).slice(3))||{}).name||name;}catch(e){}}
        let t='';try{t=oneOffLogText(x,d)||'';}catch(e){}
        if((name+' '+t).toLowerCase().includes(q))items(out,name,t,q);
      });
      D.filter(z=>z.type==='numeric'&&String(z.name||'').toLowerCase().includes(q)).forEach(z=>{try{const v=Number(dailyCareNumericValue(k,z.id))||0;if(v>0)items(out,z.name,typeof formatDailyCareNumber==='function'?formatDailyCareNumber(v)+(z.unit?z.unit:''):String(v),q);}catch(e){}});
      const sd=D.find(z=>z.type==='static');
      let S={};try{S=JSON.parse(localStorage.getItem(ST_LOG_KEY)||'{}')||{};}catch(e){}
      (Array.isArray(S[k])?S[k]:[]).forEach(s=>{let t='';try{t=stSessionLine(s)||'';}catch(e){}const name=sd?String(sd.name||''):'';if(t&&(name+' '+t).toLowerCase().includes(q))items(out,name,t,q);});
    }catch(e){}
    return out;
  }
  function items(out,name,t,q){out.push((name?escapeLife(name)+' · ':'')+calHitMark(String(t).replace(/\s+/g,' '),q));}
  const dm=calendarDateMatchesText;
  calendarDateMatchesText=function(k,q){if(dm.apply(this,arguments))return true;const s=String(q||'').trim().toLowerCase();return !!s&&qlHits(k,s).length>0;};
  const h=calendarSearchHits;
  calendarSearchHits=function(raw){
    const q=String(raw||'').trim().toLowerCase();const res=h.apply(this,arguments);if(!q)return res;
    const map=new Map(res.map(r=>[r.k,r]));
    const keys=new Set();try{Object.keys(loadOneOffLogs()).forEach(k=>keys.add(k));}catch(e){}
    try{Object.keys(JSON.parse(localStorage.getItem(ST_LOG_KEY)||'{}')||{}).forEach(k=>keys.add(k));}catch(e){}
    try{if(loadOneOffDefinitions().some(z=>z.type==='numeric'&&String(z.name||'').toLowerCase().includes(q)))for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^\d{4}-\d{2}-\d{2}$/.test(k))keys.add(k);}}catch(e){}
    keys.forEach(k=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(k))return;const it=qlHits(k,q);if(!it.length)return;
      const r=map.get(k);if(r){r.items=r.items.filter(x=>x!=='루틴 기록');it.forEach(x=>{if(!r.items.includes(x))r.items.push(x);});}else map.set(k,{k,items:it});});
    return [...map.values()].sort((a,b)=>a.k<b.k?1:a.k>b.k?-1:0);
  };
})();

/* 캘린더 검색: 일정 모드에서는 구글 캘린더 일정 제목도 찾기 */
(function(){
  const on=()=>{try{return document.getElementById('viewCalendar')?.classList.contains('lgSched')&&typeof lgWgCalEvents==='function';}catch(e){return false;}};
  let memo={q:'',at:0,map:null};
  function evMap(q){
    if(memo.q===q&&Date.now()-memo.at<15000&&memo.map)return memo.map;
    const now=new Date(),evs=lgWgCalEvents(new Date(now.getFullYear()-1,now.getMonth(),1).getTime(),new Date(now.getFullYear()+1,now.getMonth()+1,1).getTime())||[];
    const hit=evs.filter(e=>String(e.t||'').toLowerCase().includes(q));
    const map=hit.length?lgWgDayMap(hit):{};
    memo={q,at:Date.now(),map};return map;
  }
  const dm=calendarDateMatchesText;
  calendarDateMatchesText=function(k,q){if(dm.apply(this,arguments))return true;const s=String(q||'').trim().toLowerCase();if(!s||!on())return false;try{return !!(evMap(s)[k]||[]).length;}catch(e){return false;}};
  const h=calendarSearchHits;
  calendarSearchHits=function(raw){
    const res=h.apply(this,arguments),q=String(raw||'').trim().toLowerCase();if(!q||!on())return res;
    let m={};try{m=evMap(q);}catch(e){}
    const map=new Map(res.map(r=>[r.k,r]));
    Object.keys(m).forEach(k=>{const it=m[k].map(e=>'일정 · '+calHitMark(String(e.t||''),q));const r=map.get(k);if(r){r.items=r.items.filter(x=>x!=='루틴 기록');r.items.unshift(...it);}else map.set(k,{k,items:it});});
    return [...map.values()].sort((a,b)=>a.k<b.k?1:a.k>b.k?-1:0);
  };
})();

/* 간식: 다른 QUICK LOG 항목과 똑같이 — 같은 편집창 · 삭제 · 기록 방식 바꾸기 (지난 간식 기록은 그대로) */
(function(){
  const op=openOneOffRecordEditor;
  openOneOffRecordEditor=function(id){
    const r=op.apply(this,arguments);
    if(id==='__snack'){
      try{
        const sel=document.getElementById('oneOffEditType');if(sel)sel.disabled=false;
        const t=document.getElementById('oneOffEditorTitle');if(t)t.textContent='퀵로그 항목 편집';
        const del=document.getElementById('oneOffDeleteBtn');
        if(del){del.classList.remove('hide');del.dataset.snack='1';}
      }catch(e){}
    }else{try{const del=document.getElementById('oneOffDeleteBtn');if(del)delete del.dataset.snack;}catch(e){}}
    return r;
  };
  const dl=deleteEditingOneOffRecord;
  deleteEditingOneOffRecord=async function(){
    if(document.getElementById('oneOffEditId')?.value==='__snack'){
      if(!await appConfirm(`'${snackBtn().name}' 항목을 삭제할까요?\n지난 기록은 그대로 남아요.`))return;
      try{localStorage.setItem('snackButtonDeleted_v1','1');}catch(e){}
      try{closeOneOffRecordEditor();}catch(e){}
      try{renderOneOffSettings();}catch(e){}try{renderOneOffQuick();}catch(e){}
      return;
    }
    return dl.apply(this,arguments);
  };
  const sv=saveOneOffRecordEditor;
  saveOneOffRecordEditor=function(){
    const idEl=document.getElementById('oneOffEditId'),sel=document.getElementById('oneOffEditType');
    if(idEl&&idEl.value==='__snack'&&sel&&sel.value&&sel.value!=='meal'){
      /* 기록 방식을 바꾸면: 같은 이름 · 아이콘으로 새 항목을 만들고 간식 버튼은 내려놓음 */
      const name=(document.getElementById('oneOffEditName')?.value||'').trim();
      if(!name)return appAlert('항목명을 입력해 주세요.');
      idEl.value='';
      const r=sv.apply(this,arguments);
      try{if(loadOneOffDefinitions().some(d=>d.name===name)){localStorage.setItem('snackButtonDeleted_v1','1');renderOneOffSettings();renderOneOffQuick();}}catch(e){}
      return r;
    }
    return sv.apply(this,arguments);
  };
})();

/* 입력 창 다듬기 (2026-12-01): 같은 머리(아이콘 · 이름 · 날짜) · 같은 버튼 줄 · 덜 쓰는 칸 접기 · 수치는 크게 + −/+ (창 위치는 가운데 그대로) */
(function(){
  const WD=['일','월','화','수','목','금','토'];
  const IDS=['routineInputSheet','oneOffLogModal','dailyCareNumericModal','routineActionSheet'];
  const TITLE={routineInputSheet:'routineInputTitle',oneOffLogModal:'olTitle',dailyCareNumericModal:'dailyCareNumericModalTitle',routineActionSheet:'routineActionTitle'};
  function dayLabel(k){try{const d=parseDateKeyLocal(k),t=getLocalDateKey(new Date());return (k===t?'오늘 · ':'')+`${d.getMonth()+1}/${d.getDate()} ${WD[d.getDay()]}`;}catch(e){return '';}}
  function curKey(id){try{if(id==='routineInputSheet'&&routineInputContext&&routineInputContext.dateKey)return routineInputContext.dateKey;}catch(e){}try{return lifeLogKey();}catch(e){return getLocalDateKey(new Date());}}
  function iconOf(id){
    try{if((id==='routineInputSheet'||id==='routineActionSheet')&&typeof routineInputContext!=='undefined'){
      const rid=(id==='routineInputSheet'?routineInputContext&&routineInputContext.id:window.__ipActRid);
      const r=rid&&loadLifeRoutines().find(x=>x.id===rid);if(r&&r.icon)return r.icon;}}catch(e){}
    try{if(window.__ipActQl&&(id==='routineActionSheet'||id==='oneOffLogModal')){const d=loadOneOffDefinitions().find(x=>x.id===window.__ipActQl);if(d&&d.icon)return d.icon;}}catch(e){}
    return '';
  }
  function head(el,id){
    const t=document.getElementById(TITLE[id]);if(!t)return;
    let hd=el.querySelector('.ipHd');
    if(!hd){hd=document.createElement('div');hd.className='ipHd';t.parentNode.insertBefore(hd,t);hd.appendChild(t);
      const ic=document.createElement('span');ic.className='ipIc';hd.insertBefore(ic,t);
      const ch=document.createElement('span');ch.className='ipDay';hd.appendChild(ch);
      const sh=t.closest('.lifeSheetHead');if(sh)sh.classList.add('ipHasHd');}
    const ic=hd.querySelector('.ipIc');
    /* 제목 앞 아이콘은 동그라미로 */
    const first=t.firstElementChild;
    let icon=iconOf(id);
    if(!icon&&first&&first.tagName==='svg'&&!t.textContent.trim().startsWith(first.textContent)){icon='';ic.innerHTML='';ic.appendChild(first);}
    else if(icon){ic.textContent=icon;}
    else if(!ic.firstChild)ic.textContent='';
    ic.classList.toggle('hide',!ic.firstChild&&!ic.textContent.trim());
    hd.querySelector('.ipDay').textContent=id==='routineActionSheet'?'':dayLabel(curKey(id));
  }
  /* 덜 쓰는 칸 접기 (값이 있으면 펼친 채로) */
  let more=false;
  const FOLD_L=['메모','작가·감독','작가','감독'];
  function fold(){
    const root=document.getElementById('routineInputWrap');if(!root)return;
    root.querySelectorAll('.ipFold').forEach(x=>x.classList.remove('ipFold'));
    let btn=root.parentNode.querySelector('.ipMore');
    if(more){btn&&btn.remove();return;}
    const labs=[];
    const empty=f=>![...f.querySelectorAll('input,select,textarea')].some(x=>x.type!=='button'&&String(x.value||'').trim())&&!f.querySelector('.tplTag,.tplChip.on');
    const fs=[...root.querySelectorAll('.tplBox .tplF')];
    const hasTitle=fs.some(f=>(f.querySelector('.tplLab')?.textContent||'').trim()==='제목');let isM=false;try{isM=!!(tplS&&tplS.tpl&&tplS.tpl.m);}catch(e){}
    if(!isM)fs.forEach(f=>{const l=(f.querySelector('.tplLab')?.textContent||'').trim();if(empty(f)&&(['작가·감독','작가','감독'].includes(l)||(l==='메모'&&hasTitle))){f.classList.add('ipFold');labs.push(l);}});
    root.querySelectorAll('.tplBox .tplBar').forEach(b=>{const n=b.nextElementSibling;if(n&&n.classList.contains('ipFold'))b.classList.add('ipFold');});
    if(!root.classList.contains('mtMeal'))root.querySelectorAll('.mealExtraField:not(.mealNumField):not(.mealRecallField)').forEach(f=>{if(empty(f)){f.classList.add('ipFold');const l=(f.querySelector('label,span')?.textContent||'').trim();if(l&&l.length<8)labs.push(l);}});
    if(!labs.length){btn&&btn.remove();return;}
    if(!btn){btn=document.createElement('button');btn.type='button';btn.className='ipMore';btn.onclick=()=>{more=true;fold();};root.after(btn);}
    btn.textContent='+ '+[...new Set(labs)].slice(0,3).join(' · ')+' 더 적기';
  }
  /* 수치: 크게 + −/+ */
  function stepOf(unit,val){
    const u=String(unit||'').trim();
    if(/kg|%|km|cm|시간/.test(u)||/\.\d/.test(String(val||'')))return 0.1;
    if(/ml/.test(u))return 50;if(/^g$|kcal/.test(u))return 5;if(/분/.test(u))return 5;
    return 1;
  }
  function steps(el){
    const inp=el.querySelector('#dailyCareNumericPopupInput')||(el.id==='routineInputSheet'&&routineInputContext&&(routineInputContext.mode==='number'||routineInputContext.mode==='time')?el.querySelector('#routineInputValue'):null);
    el.querySelectorAll('.ipSteps').forEach(x=>x.remove());
    if(!inp)return;
    el.classList.add('ipNum');
    const unit=(el.querySelector('#dailyCareNumericPopupUnit,.routineInputUnit')||{}).textContent||'';
    const s=stepOf(unit,inp.value||inp.placeholder);
    const row=document.createElement('div');row.className='ipSteps';
    const f=n=>String(Math.round(n*100)/100);
    [[-s,'−'],[s,'+']].forEach(([d,sym])=>{const b=document.createElement('button');b.type='button';b.textContent=sym+f(s);
      b.onpointerdown=e=>e.preventDefault();
      b.onclick=()=>{const cur=Number(inp.value||0)||0;inp.value=f(Math.max(0,cur+d));inp.dispatchEvent(new Event('input',{bubbles:true}));};row.appendChild(b);});
    const wrap=inp.closest('.dailyCarePopupInputWrap,.routineInputUnitRow')||inp;
    wrap.after(row);
  }
  function decorate(el){
    const id=el.id;
    try{head(el,id);}catch(e){}
    if(id==='routineInputSheet'){more=false;el.classList.remove('ipNum');setTimeout(()=>{try{fold();}catch(e){}},0);}
    if(id==='dailyCareNumericModal'||id==='routineInputSheet'){el.classList.remove('ipNum');try{steps(el);}catch(e){}}
    if(id==='routineActionSheet'){const c=el.querySelector('.routineActionCancel');if(c)c.textContent='닫기';
      const bs=el.querySelectorAll('#routineActionButtons button');el.classList.toggle('ipTwo',bs.length===2&&!el.querySelector('#routineActionButtons.rasOne'));}
  }
  const watch=()=>IDS.forEach(id=>{const el=document.getElementById(id);if(!el||el.__ip)return;el.__ip=1;
    let was=el.classList.contains('hide');
    new MutationObserver(()=>{const h=el.classList.contains('hide');if(was&&!h)decorate(el);was=h;}).observe(el,{attributes:true,attributeFilter:['class']});});
  watch();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);
  /* 기록 틀 칸을 다시 그릴 때도 접기 유지 */
  try{const tr=tplRender;tplRender=function(){const r=tr.apply(this,arguments);try{if(!document.getElementById('routineInputSheet')?.classList.contains('hide'))fold();}catch(e){}return r;};}catch(e){}
  /* 고르기 창: 어떤 루틴인지 기억 (아이콘용) */
  try{const hr=handleRoutineRowTap;handleRoutineRowTap=function(ev,id){window.__ipActRid=id||null;return hr.apply(this,arguments);};}catch(e){}
  try{const oq=openOneOffQuick;openOneOffQuick=function(id){window.__ipActRid=null;window.__ipActQl=id||null;return oq.apply(this,arguments);};}catch(e){}
})();

/* FREE TIME 새 활동을 만들면 바로 '감상 / 활동'을 물어서 기록 틀과 취미를 같이 만들기 */
(function(){
  if(typeof rwSave!=='function')return;
  const o=rwSave;
  rwSave=function(){
    const r=rw,isFree=!!(r&&r.isFree),name=r&&r.name,before=new Set(loadLifeRoutines().map(x=>x.id));
    const res=o.apply(this,arguments);
    if(isFree&&name)setTimeout(()=>{try{const n=loadLifeRoutines().find(x=>!before.has(x.id)&&x.block==='free');if(n&&typeof hbAfterNewFt==='function')hbAfterNewFt(n.id);}catch(e){}},250);
    return res;
  };
})();

/* 고르기 창을 그냥 닫으면 기다리던 쪽에 알려 주기 (구글 백업 고르기에서 멈추던 문제) */
(function(){
  const c=closeRoutineActionSheet;
  closeRoutineActionSheet=function(){const r=c.apply(this,arguments);try{window.__cbPickCancel&&window.__cbPickCancel();}catch(e){}return r;};
})();

/* 관리 화면 (2026-12-01): 루틴·데일리케어 목록에 '삭제' · 여러 개 골라 삭제 · 루틴 복제 */
(function(){
  const idOf=row=>{const m=/\('([^']+)'\)/.exec(row.getAttribute('onclick')||'');return m?m[1]:'';};
  const SEL={rt:null,dc:null};
  const CONF={
    rt:{root:'inactiveRoutineManagerList',row:'.routineManagerRow',acts:'.routineManagerActions',
      name:id=>(loadLifeRoutines().find(x=>x.id===id)||{}).name||'',
      del1:id=>deleteRoutineFromManager(id),
      delMany:ids=>{saveLifeRoutines(loadLifeRoutines().filter(x=>!ids.includes(x.id)));try{renderLifeGuide();}catch(e){}try{renderCalendarSearchControls();}catch(e){}},
      redraw:()=>renderInactiveRoutineManager()},
    dc:{root:'dailyCareSettingsList',row:'.dailyCareSettingRow',acts:'.dailyCareSettingActions',
      name:id=>(dailyCareDef(id)||{}).name||'',
      del1:id=>deleteDailyCareItem(id),
      delMany:ids=>{const ds=ids.map(id=>dailyCareDef(id)).filter(Boolean);try{archiveDailyCareDefinitions(ds);}catch(e){}const dl=loadDailyCareDeletedIds();ids.forEach(i=>dl.add(i));saveDailyCareDeletedIds(dl);saveDailyCareDefinitions(loadDailyCareDefinitions().filter(x=>!ids.includes(x.id)));try{update();}catch(e){}},
      redraw:()=>renderDailyCareSettings()}
  };
  function deco(k){
    const c=CONF[k],root=document.getElementById(c.root);if(!root)return;
    const sel=SEL[k];
    let bar=root.parentNode.querySelector('.mgTop[data-k="'+k+'"]');
    if(!bar){bar=document.createElement('div');bar.className='mgTop';bar.dataset.k=k;root.parentNode.insertBefore(bar,root);}
    bar.innerHTML=sel?`<span>${sel.size}개 골랐어요</span><button type="button" class="mgCancel">취소</button><button type="button" class="mgDelMany" ${sel.size?'':'disabled'}>삭제</button>`:`<button type="button" class="mgPick">여러 개 고르기</button>`;
    bar.querySelector('.mgPick')&&(bar.querySelector('.mgPick').onclick=()=>{SEL[k]=new Set();deco(k);});
    bar.querySelector('.mgCancel')&&(bar.querySelector('.mgCancel').onclick=()=>{SEL[k]=null;c.redraw();});
    bar.querySelector('.mgDelMany')&&(bar.querySelector('.mgDelMany').onclick=async()=>{
      const ids=[...SEL[k]];if(!ids.length)return;
      if(!await appConfirm(`${ids.length}개를 삭제할까요?\n지난 기록은 그대로 보관해요.`,{ok:'삭제'}))return;
      c.delMany(ids);SEL[k]=null;c.redraw();try{appToast(`${ids.length}개 삭제했어요`);}catch(e){}
    });
    root.classList.toggle('mgSelecting',!!sel);
    root.querySelectorAll(c.row).forEach(row=>{
      const id=idOf(row);if(!id)return;
      row.querySelectorAll('.mgCk').forEach(x=>x.remove());
      const acts=row.querySelector(c.acts);
      if(acts&&!acts.querySelector('.mgDel')){const b=document.createElement('button');b.type='button';b.className='oneOffVisBtn mgDel';b.textContent='삭제';b.onclick=e=>{e.stopPropagation();c.del1(id);};const chev=acts.querySelector('.manageChev');acts.insertBefore(b,chev||null);}
      if(sel){const ck=document.createElement('span');ck.className='mgCk'+(sel.has(id)?' on':'');row.insertBefore(ck,row.firstChild);row.classList.toggle('mgOn',sel.has(id));}
      else row.classList.remove('mgOn');
      if(!row.__mg){row.__mg=1;row.addEventListener('click',e=>{const s=SEL[k];if(!s)return;e.stopImmediatePropagation();e.preventDefault();s.has(id)?s.delete(id):s.add(id);deco(k);},true);}
    });
  }
  const r1=renderInactiveRoutineManager;renderInactiveRoutineManager=function(){const r=r1.apply(this,arguments);try{deco('rt');}catch(e){}return r;};
  const r2=renderDailyCareSettings;renderDailyCareSettings=function(){const r=r2.apply(this,arguments);try{deco('dc');}catch(e){}return r;};
  try{const c1=closeInactiveRoutineManager;closeInactiveRoutineManager=function(){SEL.rt=null;return c1.apply(this,arguments);};}catch(e){}
  try{const c2=closeDailyCareSettings;closeDailyCareSettings=function(){SEL.dc=null;return c2.apply(this,arguments);};}catch(e){}

  /* 루틴 복제: 편집 창의 [삭제] 옆 */
  window.duplicateRoutineFromModal=function(){
    const id=document.getElementById('rId')?.value;const all=loadLifeRoutines(),r=all.find(x=>x.id===id);if(!r)return;
    const nid='life_'+Date.now()+'_'+Math.random().toString(36).slice(2,6);
    const copy=JSON.parse(JSON.stringify(r));copy.id=nid;copy.name=r.name+' 복사';copy.order=(Number(r.order)||0)+1;
    all.splice(all.indexOf(r)+1,0,copy);saveLifeRoutines(all);
    try{const t=tplGet(id);if(t)tplSet(nid,JSON.parse(JSON.stringify(t)));}catch(e){}
    try{closeRoutineModal();}catch(e){}
    try{renderLifeGuide();}catch(e){}try{renderInactiveRoutineManager();}catch(e){}
    setTimeout(()=>{try{openRoutineModal(nid);}catch(e){}},80);
    try{appToast(`'${copy.name}'을 만들었어요`);}catch(e){}
  };
  const om=openRoutineModal;
  openRoutineModal=function(id){
    const r=om.apply(this,arguments);
    try{const del=document.getElementById('routineDeleteBtn');let d=document.getElementById('routineDupBtn');
      if(del&&!d){d=document.createElement('button');d.type='button';d.id='routineDupBtn';d.className='lifeDelete';d.textContent='복제';d.onclick=()=>duplicateRoutineFromModal();del.after(d);}
      if(d)d.classList.toggle('hide',!id);}catch(e){}
    return r;
  };
})();

/* 입력 창 통일 2 (2026-12-01): 아이콘 늘 같은 모양(없으면 기록 방식 아이콘) · 시작~끝 창도 같은 틀 · 뻔한 안내 숨김
   · '시간 얼마나'의 직접 입력에서 시작~끝으로도 적기 · 기록 방식 고르기에서 '시작~끝'은 '얼마나' 안으로 */
(function(){
  const WD=['일','월','화','수','목','금','토'];
  const TYPE_IC={check:'⟪checkc⟫',time:'⟪clock⟫',range:'⟪clock⟫',count:'⟪n1⟫',numeric:'⟪scale⟫',mood:'⟪smile⟫',free:'⟪pencil⟫',static:'⟪divemask⟫'};
  const GENERIC=/^(오늘의? 기록|직접 수치를 입력해 주세요\.?|값을 입력해 주세요\.?)$/;
  function fix(el){
    if(!el)return;
    const ic=el.querySelector('.ipIc');
    if(ic&&(ic.classList.contains('hide')||!ic.textContent.trim()&&!ic.querySelector('svg'))){
      let t='check';try{const rid=(typeof routineInputContext!=='undefined'&&routineInputContext&&routineInputContext.id)||window.__ipActRid;const r=rid&&loadLifeRoutines().find(x=>x.id===rid);if(r)t=rtTypeOf(r);else if(routineInputContext&&routineInputContext.mode)t={number:'numeric',count:'count',time:'time',mood:'mood'}[routineInputContext.mode]||'free';}catch(e){}
      ic.textContent=TYPE_IC[t]||'⟪pencil⟫';ic.classList.remove('hide');
    }
    el.querySelectorAll('.routineInputHint,.dailyCareNumericPopupHint,#olHint').forEach(h=>{h.classList.toggle('ipGen',GENERIC.test((h.textContent||'').trim()));});
    const cnt=el.id==='routineInputSheet'&&typeof routineInputContext!=='undefined'&&routineInputContext&&routineInputContext.mode==='count';
    if(cnt)el.classList.add('ipNum');
  }
  IDSWATCH();
  function IDSWATCH(){['routineInputSheet','oneOffLogModal','dailyCareNumericModal','routineActionSheet'].forEach(id=>{const el=document.getElementById(id);if(!el||el.__ip2)return;el.__ip2=1;let was=el.classList.contains('hide');new MutationObserver(()=>{const h=el.classList.contains('hide');if(was&&!h)setTimeout(()=>{fix(el);timeLink(el);},0);was=h;}).observe(el,{attributes:true,attributeFilter:['class']});});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',IDSWATCH);
  /* 시작~끝 창: 같은 머리 */
  try{const ro=rmRangeOpen;}catch(e){}
  /* 시간 얼마나: 직접 입력 창에서 '시작~끝으로 적기' */
  function timeLink(el){
    if(el.id!=='routineInputSheet')return;
    el.querySelectorAll('.ipRange').forEach(x=>x.remove());
    try{return; /* 일상 루틴은 시작~끝 안 씀 (2026-12-02) */const c=routineInputContext;if(!c||c.mode!=='time'||!c.id)return;const r=loadLifeRoutines().find(x=>x.id===c.id);if(!r||r.block==='free'&&false)return;
      const b=document.createElement('button');b.type='button';b.className='ipRange';b.textContent='시작~끝 시각으로 적기 ›';
      b.onclick=()=>{try{closeRoutineInputSheet();}catch(e){}rmRangeOpen(r.name,rtRangeGet(r.id),v=>rtRangeSave(r.id,v));};
      const w=el.querySelector('.ipSteps')||el.querySelector('.routineInputUnitRow');(w||el.querySelector('#routineInputWrap')).after(b);}catch(e){}
  }
  /* 기록 방식: '시작~끝'은 일상 루틴에서 '얼마나'로 합침 (이미 시작~끝인 항목은 그대로 보임) */
  try{const sub=RM_S.time.find(x=>x[0]==='dur');if(sub){sub[1]='얼마나';sub[2]='타이머 · 몇 분 · 시작~끝';}}catch(e){}
  try{const al=rmAllowed;rmAllowed=function(cat,m,s){if(cat==='rt'&&m==='time'&&s==='range'&&!(RMS&&RMS.cat==='rt'&&RMS.m==='time'&&RMS.s==='range'))return false;return al.apply(this,arguments);};}catch(e){}
})();

/* 편집 창: '더 보기' 안의 칸은 늘 펼쳐서 바로 보이게 */
(function(){
  const openMore=()=>document.querySelectorAll('.lifeModal details.ufMore').forEach(d=>{d.open=true;});
  ['openRoutineModal','openOneOffRecordEditor','openDailyCareItemEditor'].forEach(fn=>{try{const o=window[fn];if(typeof o!=='function')return;window[fn]=function(){const r=o.apply(this,arguments);setTimeout(openMore,30);setTimeout(openMore,200);return r;};}catch(e){}});
})();

/* 일상 루틴 추가·수정 창 정리 (2026-12-01): 구분·세부 이름, 세부가 하나면 숨김, 숫자는 목표·단위·그래프를 바로 아래,
   반복 이름·드롭박스 통일, 자유 활동은 FREE TIME에서만, 반복·잠시 쉬기 한 줄, 메모 칸 정리 */
(function(){
  const $=id=>document.getElementById(id);
  const REC={daily:'매일',weekdays:'요일 정해서 · 월·수·금처럼',intervalWeeks:'몇 주마다 · 2주에 한 번처럼',intervalMonths:'몇 달마다 · 한 달에 한 번처럼',free:'자유 활동 · 시간대 없이 할 때만'};
  function recur(){
    const s=$('rRecurrence');if(!s)return;
    [...s.options].forEach(o=>{if(REC[o.value])o.textContent=REC[o.value];});
    const blk=$('rBlock')?.value,fo=[...s.options].find(o=>o.value==='free');
    if(blk&&blk!=='free'&&fo){s._free=fo;const was=s.value==='free';fo.remove();if(was){s.value='daily';s.dispatchEvent(new Event('change',{bubbles:true}));}}
    else if(blk==='free'&&!fo&&s._free)s.appendChild(s._free);
    try{enhanceSubSelect(s);s._refresh&&s._refresh();}catch(e){}
  }
  function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}
  function build(){
    const m=$('routineModal');if(!m)return;
    /* 숫자 한 번 재기: 목표(선택) + 단위 한 줄 */
    const lw=$('rLtUnitWrap');
    if(lw&&!$('rLtTarget')){
      const unitIn=$('rLtUnit'),row=el('div','edRow2');
      const f1=el('div','edF','<label>목표 <span class="fieldHint">선택</span></label><input id="rLtTarget" type="number" inputmode="decimal" step="any" placeholder="예: 50">');
      const f2=el('div','edF','<label>단위</label>');f2.appendChild(unitIn);
      [...lw.children].forEach(c=>{if(c!==unitIn)c.remove();});lw.appendChild(row);row.appendChild(f1);row.appendChild(f2);
    }
    /* 더해 가기: 이름·설명 정리 */
    const co=$('rCountOptions');
    if(co&&!co.__ed){co.__ed=1;co.querySelectorAll('.fieldHint').forEach(h=>h.remove());const lb=co.querySelectorAll('.countOptRow>label');if(lb[0])lb[0].firstChild.textContent='목표 ';}
    /* 숫자 그래프 */
    if(!$('rNumGraphRow')){const g=el('div','lifeField hide','<label class="edChk"><input id="rNumGraph" type="checkbox" checked>그래프에 보이기</label><div class="edHint">기록 화면에서 날짜별로 볼 수 있어요.</div>');g.id='rNumGraphRow';(co||lw)?.after(g);}
    /* 시간: 목표 + 그래프 한 줄 */
    const to=$('rTimeOptions');
    if(to&&!to.__ed){to.__ed=1;const cb=$('rShowGraph');const lab=cb&&cb.closest('label');to.querySelectorAll('.fieldHint').forEach(h=>{if(!h.closest('label'))h.remove();});
      if(lab){lab.className='edChk';lab.lastChild.textContent='그래프에 보이기';lab.removeAttribute('style');}
      const t=$('rTarget'),tl=t&&t.previousElementSibling,row=el('div','edRow2');const f1=el('div','edF');if(tl)f1.appendChild(tl);if(t)f1.appendChild(t);const f2=el('div','edF edF2');if(lab)f2.appendChild(lab);
      to.innerHTML='';to.appendChild(row);row.appendChild(f1);row.appendChild(f2);to.appendChild(el('div','edHint','그래프는 기록 화면에서 날짜별로 볼 수 있어요.'));}
    /* 메모: 기본 기록 내용 빼고, 식사 기록 + 캘린더 이름만 짧게 */
    const fo=$('rFreeOptions');
    if(fo&&!fo.__ed){fo.__ed=1;const dn=$('rDefaultNote');const kids=[...fo.children];
      kids.forEach(c=>{if(c===dn||c.classList.contains('fieldHint'))c.classList.add('edGone');if(c.tagName==='LABEL'&&/기본 기록 내용/.test(c.textContent))c.classList.add('edGone');});
      const ml=$('rIsMeal')?.closest('label');if(ml){ml.className='edChk';ml.removeAttribute('style');ml.lastChild.textContent='식사 기록으로도 보기';}
      const cl=[...fo.querySelectorAll('label')].find(l=>/캘린더 표시 이름/.test(l.textContent));if(cl){cl.innerHTML='캘린더에 보일 짧은 이름 <span class="fieldHint">선택</span>';cl.removeAttribute('style');cl.classList.add('edCalLab');}
      $('rIsMeal')?.addEventListener('change',mealVis);}
    /* 반복 + 잠시 쉬기 한 줄 */
    const rr=$('rRecurrence')?.closest('.lifeField'),pw=$('rPauseWrap');
    if(rr&&pw&&!rr.parentElement.classList.contains('edRow2')){const row=el('div','edRow2 edRecRow');rr.before(row);row.appendChild(rr);row.appendChild(pw);}
    $('rBlock')?.addEventListener('change',()=>setTimeout(recur,0));
  }
  function mealVis(){const on=$('rIsMeal')?.checked;const cl=document.querySelector('#rFreeOptions .edCalLab');if(cl)cl.classList.toggle('edGone',!on);$('rCalendarLabel')?.classList.toggle('edGone',!on);}
  /* 숫자 그래프 칸: 한 번 재기·더해 가기일 때만 */
  function numVis(){const g=$('rNumGraphRow');if(!g)return;let on=false;try{on=RMS&&RMS.cat==='rt'&&RMS.m==='num'&&(RMS.s==='once'||RMS.s==='add');}catch(e){}g.classList.toggle('hide',!on);
    const tb=document.querySelector('#routineModal .ufTypeBox');if(tb){let a=tb;['rLtUnitWrap','rCountOptions','rTimeOptions','rFreeOptions','rNumGraphRow'].forEach(id=>{const e=$(id);if(!e)return;if(a.nextElementSibling!==e)a.after(e);a=e;});}}
  function relabel(){
    const tb=document.querySelector('#routineModal .ufTypeBox .ufLabel');if(tb&&/기록 방식/.test(tb.textContent))tb.textContent='구분';
    document.querySelectorAll('.rmBox').forEach(b=>{const subs=b.querySelectorAll(':scope>.rmSubs>.rmS');b.classList.toggle('rmOne',subs.length<=1);b.querySelectorAll('.rmSec').forEach(s=>{if(/세부 방식/.test(s.textContent))s.textContent='세부';});});
  }
  try{const rr=rmRender;rmRender=function(){const r=rr.apply(this,arguments);try{relabel();numVis();}catch(e){}return r;};}catch(e){}
  const om=openRoutineModal;
  openRoutineModal=function(id){
    const r=om.apply(this,arguments);
    const go=()=>{try{build();recur();relabel();numVis();mealVis();
      const rt=id?loadLifeRoutines().find(x=>x.id===id):null;
      const lt=$('rLtTarget');if(lt)lt.value=rt&&rt.lt==='numeric'&&rt.target?rt.target:'';
      const ng=$('rNumGraph');if(ng)ng.checked=!(rt&&rt.showGraph===false);
      document.querySelectorAll('#routineModal .ufTypeBox .ufLabel').forEach(x=>{if(/기록 방식/.test(x.textContent))x.textContent='구분';});}catch(e){console.warn(e);}};
    setTimeout(go,40);setTimeout(go,250);
    return r;
  };
  const sv=saveRoutineFromModal;
  saveRoutineFromModal=function(){
    const editId=$('rId')?.value||'',before=new Set(loadLifeRoutines().map(x=>x.id));
    const tgt=$('rLtTarget')?.value,ng=$('rNumGraph')?.checked;
    const r=sv.apply(this,arguments);
    try{const L=loadLifeRoutines(),t=editId?L.find(x=>x.id===editId):L.find(x=>!before.has(x.id));
      if(t){let ch=false;if(t.lt==='numeric'){const n=Number(tgt);t.target=n>0?n:null;ch=true;}
        if(t.lt==='numeric'||t.type==='count'){t.showGraph=ng!==false;ch=true;}if(ch)saveLifeRoutines(L);}}catch(e){}
    return r;
  };
  /* 그래프에 보이기를 끈 숫자 루틴은 그래프 목록에서 빼기 */
  try{const td=rrTrackableMetricDefs;rrTrackableMetricDefs=function(){const a=td.apply(this,arguments);try{const L=loadLifeRoutines();return a.filter(d=>{const m=/^v:rt:(.+)$/.exec(String(d.id||''));if(!m)return true;const t=L.find(x=>x.id===m[1]);return !(t&&(t.lt==='numeric'||t.type==='count')&&t.showGraph===false);});}catch(e){return a;}};}catch(e){}
})();

/* 일상 루틴 창 3 (2026-12-01): 숫자 = 단위 | 목표 | 그래프 한 줄, 시간 = 목표 시간 | 그래프 한 줄, 잠시 쉬기 화살표를 드롭박스와 같은 ▾ */
(function(){
  const $=id=>document.getElementById(id);
  function cell(lab,inner,cls){const d=document.createElement('div');d.className='edF '+(cls||'');d.innerHTML=`<label>${lab}</label>`;if(inner)d.appendChild(inner);return d;}
  function graphCell(id){const d=document.createElement('div');d.className='edF edG';d.innerHTML=`<label>그래프</label><label class="edGBox"><input type="checkbox" id="${id}"></label>`;return d;}
  function build(){
    /* 한 번 재기 */
    const lw=$('rLtUnitWrap');
    if(lw&&!lw.__v3&&$('rLtUnit')&&$('rLtTarget')){lw.__v3=1;const u=$('rLtUnit'),t=$('rLtTarget'),row=document.createElement('div');row.className='edRow3';
      row.appendChild(cell('단위',u));row.appendChild(cell('목표 <span class="fieldHint">선택</span>',t));row.appendChild(graphCell('rNumGraphA'));
      lw.innerHTML='';lw.appendChild(row);lw.insertAdjacentHTML('beforeend','<div class="edHint">그래프: 기록 화면에서 보기</div>');}
    /* 더해 가기 */
    const co=$('rCountOptions');
    if(co&&!co.__v3&&$('rCountUnit')&&$('rCountTarget')){co.__v3=1;const u=$('rCountUnit'),t=$('rCountTarget'),row=document.createElement('div');row.className='edRow3';
      row.appendChild(cell('단위',u));row.appendChild(cell('목표 <span class="fieldHint">선택</span>',t));row.appendChild(graphCell('rNumGraphB'));
      co.innerHTML='';co.appendChild(row);co.insertAdjacentHTML('beforeend','<div class="edHint">그래프: 기록 화면에서 보기</div>');}
    /* 시간 */
    const to=$('rTimeOptions');
    if(to&&!to.__v3&&$('rTarget')){to.__v3=1;const t=$('rTarget'),g=$('rShowGraph'),row=document.createElement('div');row.className='edRow73';
      row.appendChild(cell('목표 시간 <span class="fieldHint">분 · 선택</span>',t));const gc=graphCell('__tmpG');row.appendChild(gc);const box=gc.querySelector('.edGBox');box.innerHTML='';if(g)box.appendChild(g);
      to.innerHTML='';to.appendChild(row);to.insertAdjacentHTML('beforeend','<div class="edHint">그래프: 기록 화면에서 보기</div>');}
    $('rNumGraphRow')?.classList.add('edGone');
    /* 잠시 쉬기: ▾ */
    const p=$('rPauseUntil');if(p&&!p.parentElement.classList.contains('edDate')){const w=document.createElement('span');w.className='edDate';p.before(w);w.appendChild(p);}
  }
  /* 두 칸(한 번 재기·더해 가기)의 그래프 체크는 같은 값 */
  function syncFrom(src){const v=src.checked;['rNumGraphA','rNumGraphB','rNumGraph'].forEach(i=>{const e=$(i);if(e&&e!==src)e.checked=v;});}
  document.addEventListener('change',e=>{if(e.target&&/^rNumGraph[AB]?$/.test(e.target.id))syncFrom(e.target);},true);
  const om=openRoutineModal;
  openRoutineModal=function(id){const r=om.apply(this,arguments);const go=()=>{try{build();const ng=$('rNumGraph');if(ng)syncFrom(ng);}catch(e){console.warn(e);}};setTimeout(go,60);setTimeout(go,300);return r;};
})();

/* 일상 루틴 창 4 (2026-12-01): 그래프 20%(설명은 체크 옆), 반복·잠시 쉬기 같은 너비, '식사 기록에 넣기',
   메모의 세부 = 한 줄 메모 · 여러 개 고르기 · 골라서 적기 + 함께 적기(언제 · 어디서 · 누구랑) → 기록 틀을 만들어 줌 */
(function(){
  const $=id=>document.getElementById(id);
  function tidy(){
    document.querySelectorAll('#routineModal .edG .edGBox').forEach(b=>{if(!b.querySelector('.edGT')){const s=document.createElement('span');s.className='edGT';s.textContent='기록 화면';b.appendChild(s);}});
    ['rLtUnitWrap','rCountOptions','rTimeOptions'].forEach(id=>$(id)?.querySelectorAll(':scope>.edHint').forEach(h=>h.remove()));
    const pw=$('rPauseWrap'),lb=pw&&pw.querySelector(':scope>label');if(lb&&!lb.__v4){lb.__v4=1;lb.innerHTML='잠시 쉬기 <span class="fieldHint">이 날까지</span>';}
    const ml=$('rIsMeal')?.closest('label');if(ml&&ml.lastChild&&ml.lastChild.nodeType===3)ml.lastChild.textContent='식사 기록에 넣기';
  }
  /* --- 메모 세부 --- */
  const MT=[['free','한 줄 메모','자유롭게 적어요'],['list','여러 개 고르기','적었던 것을 칩으로 담아요'],['kind','골라서 적기','하나 고르고 내용을 적어요']];
  const TG=[['when','언제'],['where','어디서'],['who','누구랑']];
  let MS=null;
  const isWhere=f=>f.type==='pick'&&/어디서|장소/.test(f.label||'');
  function infer(rid){
    const s={k:'free',when:false,where:false,who:false,dirty:false,custom:false};const t=rid&&tplGet(rid);if(!t)return s;
    const fs=t.fields.filter(f=>f.type!=='bar');s.when=fs.some(f=>f.type==='time');s.who=fs.some(f=>f.type==='people');s.where=fs.some(isWhere);
    const core=fs.filter(f=>!(f.type==='time'||f.type==='people'||isWhere(f)));
    if(core.length===1&&core[0].type==='text')s.k='free';else if(core.length===1&&core[0].type==='multi')s.k='list';
    else if(core.length===2&&core[0].type==='pick'&&/^(multi|text)$/.test(core[1].type))s.k='kind';else s.custom=true;
    return s;
  }
  function fieldsOf(s){
    const g=[];if(s.k==='kind')g.push({type:'pick',label:'종류'});if(s.when)g.push({type:'time',label:'언제'});if(s.where)g.push({type:'pick',label:'어디서'});
    g.push(s.k==='free'?{type:'text',label:'메모'}:{type:'multi',label:'내용'});if(s.who)g.push({type:'people',label:'누구랑'});
    if(s.k==='free'&&!s.when&&!s.where&&!s.who)return null;
    const out=[];g.forEach((f,i)=>{if(i)out.push({type:'bar'});out.push(f);});return {fields:out};
  }
  function memoHtml(){
    if(!MS)MS=infer($('rId')?.value||'');
    return `<div class="mtBox"><div class="mtSec">세부</div><div class="rmSubs mtSubs">${MT.map(([k,n,d])=>`<button type="button" class="rmS${!MS.custom&&MS.k===k?' on':''}" onclick="mtPick('${k}')"><span class="rmR"></span><span class="rmT"><b>${n}</b><small>${d}</small></span></button>`).join('')}</div>
      <div class="mtSec">함께 적기</div><div class="mtTg">${TG.map(([k,n])=>`<button type="button" class="${MS[k]?'on':''}" onclick="mtTog('${k}')">${n}</button>`).join('')}</div>
      ${MS.custom?'<div class="edHint">직접 만든 기록 틀을 쓰고 있어요. 위에서 고르면 바뀌어요.</div>':''}</div>`;
  }
  window.mtPick=k=>{if(!MS)return;MS.k=k;MS.custom=false;MS.dirty=true;rmRender();};
  window.mtTog=k=>{if(!MS)return;MS[k]=!MS[k];if(MS.custom){MS.custom=false;}MS.dirty=true;rmRender();};
  const rh=rmHtml;rmHtml=function(){let h=rh.apply(this,arguments);try{if(RMS&&RMS.cat==='rt'&&RMS.m==='memo'&&RMS.box==='rmBoxRt')h+=memoHtml();}catch(e){}return h;};
  const om=openRoutineModal;
  openRoutineModal=function(id){MS=null;const r=om.apply(this,arguments);setTimeout(tidy,80);setTimeout(()=>{tidy();try{if(RMS&&RMS.m==='memo')rmRender();}catch(e){}},320);return r;};
  const sv=saveRoutineFromModal;
  saveRoutineFromModal=function(){
    const editId=$('rId')?.value||'',before=new Set(loadLifeRoutines().map(x=>x.id)),memo=$('rType')?.value==='free',st=MS;
    const r=sv.apply(this,arguments);
    try{if(memo&&st&&st.dirty){const L=loadLifeRoutines(),t=editId?L.find(x=>x.id===editId):L.find(x=>!before.has(x.id));if(t)tplSet(t.id,fieldsOf(st));}}catch(e){}
    return r;
  };
  try{const rr=rmRender;rmRender=function(){const r=rr.apply(this,arguments);try{tidy();}catch(e){}return r;};}catch(e){}
})();

/* 메모 기록 다시 (2026-12-01): 태그 기록 · 항목별 기록 · 자유 기록 + 함께 적기(언제 · 어디서 · 누구랑)
   입력 창은 메모 칸 먼저, 함께 적기 칸은 고른 것만 · 펼친 채로 · 작게, 언제는 시작 시각 하나
   캘린더: 왼쪽 '메모 | 메모 with 누구랑', 오른쪽 '장소 | 시간' · 기록 틀 만들기 창도 같은 방식 */
(function(){
  const $=id=>document.getElementById(id);
  const KINDS=[['tag','태그 기록','여러 개 골라 담기'],['item','항목별 기록','항목을 고른 뒤 골라 담기'],['free','자유 기록','원하는 내용을 자유롭게']];
  const WITH=[['when','언제'],['where','어디서'],['who','누구랑']];
  const isWhere=f=>f.type==='pick'&&/어디서|장소/.test(f.label||'');
  window.mtInfer=function(t){
    const s={k:'free',when:false,where:false,who:false,custom:false};if(!t)return s;
    if(t.m){s.k=t.mk||'free';s.when=!!t.mw;s.where=!!t.mp;s.who=!!t.mh;return s;}
    const fs=t.fields.filter(f=>f.type!=='bar');s.when=fs.some(f=>f.type==='time');s.who=fs.some(f=>f.type==='people');s.where=fs.some(isWhere);
    const core=fs.filter(f=>!(f.type==='time'||f.type==='people'||isWhere(f)));
    if(core.length===1&&core[0].type==='text')s.k='free';else if(core.length===1&&core[0].type==='multi')s.k='tag';
    else if(core.length===2&&core[0].type==='pick'&&/^(multi|text)$/.test(core[1].type))s.k='item';else s.custom=true;
    return s;
  };
  
  /* 캘린더에 보일 모양 */
  
  /* 일상 루틴 창의 메모 세부: 새 이름 · 순서 */
  const MT_OLD=window.mtPick;
  let S=null;
  function sheetState(){const rid=$('rId')?.value||'';if(!S)S=Object.assign(mtInfer(rid&&tplGet(rid)),{dirty:false});return S;}
  function memoHtml2(){
    const s=sheetState();
    return `<div class="mtBox"><div class="mtSec">세부</div><div class="rmSubs mtSubs">${KINDS.map(([k,n,d])=>`<button type="button" class="rmS${!s.custom&&s.k===k?' on':''}" onclick="mtPick2('${k}')"><span class="rmR"></span><span class="rmT"><b>${n}</b><small>${d}</small></span></button>`).join('')}</div>
      <div class="mtSec">함께 적기</div><div class="mtTg">${WITH.map(([k,n])=>`<button type="button" class="${s[k]?'on':''}" onclick="mtTog2('${k}')">${n}</button>`).join('')}</div>
      ${s.custom?'<div class="edHint">직접 만든 기록 틀을 쓰고 있어요. 위에서 고르면 바뀌어요.</div>':''}</div>`;
  }
  window.mtPick2=k=>{const s=sheetState();s.k=k;s.custom=false;s.dirty=true;rmRender();};
  window.mtTog2=k=>{const s=sheetState();s[k]=!s[k];s.custom=false;s.dirty=true;rmRender();};
  const rh=rmHtml;rmHtml=function(){let h=rh.apply(this,arguments);try{if(RMS&&RMS.cat==='rt'&&RMS.m==='memo'&&RMS.box==='rmBoxRt'){h=h.replace(/<div class="mtBox">[\s\S]*$/,'');h+=memoHtml2();}}catch(e){}return h;};
  /* 다시 그릴 때 화면이 맨 위로 올라가지 않게 */
  const rr=rmRender;rmRender=function(){
    const box=(typeof RMS!=='undefined'&&RMS&&$(RMS.box))||null;const keep=[];let p=box&&box.parentElement;while(p&&p!==document.body){if(p.scrollTop>0)keep.push([p,p.scrollTop]);p=p.parentElement;}
    const r=rr.apply(this,arguments);keep.forEach(([e,y])=>{e.scrollTop=y;});requestAnimationFrame(()=>keep.forEach(([e,y])=>{e.scrollTop=y;}));return r;};
  const om=openRoutineModal;openRoutineModal=function(){S=null;return om.apply(this,arguments);};
  const sv=saveRoutineFromModal;saveRoutineFromModal=function(){
    const editId=$('rId')?.value||'',before=new Set(loadLifeRoutines().map(x=>x.id)),memo=$('rType')?.value==='free',st=S;
    const r=sv.apply(this,arguments);
    try{if(memo&&st&&st.dirty){const L=loadLifeRoutines(),t=editId?L.find(x=>x.id===editId):L.find(x=>!before.has(x.id));if(t)tplSet(t.id,mtFields(st));}}catch(e){}
    return r;};
  /* 기록 창: 이 방식으로 만든 틀은 작게, 접지 않고 */
  const tr=tplRender;tplRender=function(){const r=tr.apply(this,arguments);try{const box=document.querySelector('#routineInputWrap .tplBox')||document.querySelector('.tplBox');if(box&&tplS&&tplS.tpl&&tplS.tpl.m){box.classList.add('tplCompact');box.querySelectorAll('.ipFold').forEach(x=>x.classList.remove('ipFold'));const mb=document.querySelector('#routineInputSheet .ipMore');mb&&mb.remove();}}catch(e){}return r;};
  /* 캘린더: 왼쪽 · 오른쪽 */
  const rc=renderCalendarDetail;renderCalendarDetail=function(k){const r=rc.apply(this,arguments);try{fixCal(k);}catch(e){}return r;};
  function fixCal(k){
    const root=$('calendarDetail');if(!root)return;
    (loadLifeLogs()[k]||[]).forEach(l=>{const t=tplGet(l.routineId);if(!t||!t.m)return;try{if(isMealFreeRoutine(loadLifeRoutines().find(x=>x.id===l.routineId)))return;}catch(e){}const raw=String(l.memo||'').trim();if(!raw)return;const f=mtFormat(t,raw);
      const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const hits=[];while(w.nextNode()){if(w.currentNode.nodeValue.includes(raw))hits.push(w.currentNode);}
      hits.forEach(n=>{const sp=document.createElement('span');sp.className='mtCal';sp.innerHTML=`<span class="mtL">${escapeLife(f.left)}</span>${f.right?`<span class="mtR">${escapeLife(f.right)}</span>`:''}`;
        const parts=n.nodeValue.split(raw);const frag=document.createDocumentFragment();parts.forEach((p,i)=>{if(p)frag.appendChild(document.createTextNode(p));if(i<parts.length-1)frag.appendChild(sp.cloneNode(true));});n.replaceWith(frag);});});
  }
  /* 기록 틀 만들기 창: 같은 방식 (칸 직접 고치기는 작게) */
  const te=tplEdit;window.tplEditAdvanced=te;
  tplEdit=function(rid){
    const cur=tplGet(rid),s=Object.assign(mtInfer(cur),{});
    let el=$('mtEdSheet');if(!el){el=document.createElement('div');el.id='mtEdSheet';el.className='routineActionOverlay';document.body.appendChild(el);el.onclick=e=>{if(e.target===el)el.remove();};}
    const draw=()=>{el.innerHTML=`<div class="routineInputCard mtEdCard" role="dialog" aria-modal="true"><div class="routineActionTitle">기록 틀</div>
      <div class="mtSec" style="margin-top:4px">세부</div><div class="rmSubs mtSubs">${KINDS.map(([k,n,d])=>`<button type="button" class="rmS${!s.custom&&s.k===k?' on':''}" data-k="${k}"><span class="rmR"></span><span class="rmT"><b>${n}</b><small>${d}</small></span></button>`).join('')}</div>
      <div class="mtSec">함께 적기</div><div class="mtTg">${WITH.map(([k,n])=>`<button type="button" class="${s[k]?'on':''}" data-w="${k}">${n}</button>`).join('')}</div>
      ${s.custom?'<div class="edHint">직접 만든 기록 틀이에요. 위에서 고르면 바뀌어요.</div>':''}
      <button type="button" class="mtAdv">칸 직접 고치기 ›</button>
      <div class="routineInputActions"><button type="button" class="mtNo">취소</button><button type="button" class="primary mtOk">저장</button></div></div>`;
      el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{s.k=b.dataset.k;s.custom=false;draw();});
      el.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{s[b.dataset.w]=!s[b.dataset.w];s.custom=false;draw();});
      el.querySelector('.mtNo').onclick=()=>el.remove();
      el.querySelector('.mtAdv').onclick=()=>{el.remove();te(rid);};
      el.querySelector('.mtOk').onclick=()=>{if(!s.custom)tplSet(rid,mtFields(s));el.remove();try{tplMount(rid);}catch(e){}};};
    draw();
  };
})();

/* 메모 기록 틀(m:1) 저장 모양: '메모 with 누구 | 장소 | 19:00' — 빈 칸이 있어도 섞이지 않게 */
(function(){
  const idx=(t,l)=>t.fields.findIndex(f=>f.label===l);
  const P=tplParse,C=tplCompose;
  tplParse=function(t,text){
    if(!t||!t.m)return P.apply(this,arguments);
    const v={};t.fields.forEach((f,i)=>{if(f.type==='multi'||f.type==='people'||f.type==='time')v[i]=[];else if(f.type!=='bar')v[i]='';});
    const segs=String(text||'').split(/\s*\|\s*/);let core=segs.shift()||'';
    const who=[];const grab=s=>{const m=s.match(/(?:^|\s+)with\s+(.+)$/i);if(m){who.push(...m[1].split(/\s*[·,]\s*/).filter(Boolean));return s.slice(0,m.index);}return s;};
    core=grab(core).trim();
    segs.forEach(s=>{s=grab(s).trim();if(!s)return;const tm=s.match(/^(\d{1,2}:\d{2})(?:\s*[-~]\s*\d{1,2}:\d{2})?$/);
      if(tm&&idx(t,'언제')>=0)v[idx(t,'언제')]=[tm[1].padStart(5,'0')];else if(idx(t,'어디서')>=0)v[idx(t,'어디서')]=s;else core=(core+' '+s).trim();});
    if(idx(t,'누구랑')>=0)v[idx(t,'누구랑')]=who;
    if(t.mk==='tag')v[idx(t,'태그')]=core.split(/\s*·\s*/).filter(Boolean);
    else if(t.mk==='item'){const m=core.match(/^(\S+)\s*(.*)$/)||[];v[idx(t,'항목')]=m[1]||'';v[idx(t,'내용')]=(m[2]||'').split(/\s*·\s*/).filter(Boolean);}
    else v[idx(t,'메모')]=core;
    return v;
  };
  tplCompose=function(t,vals){
    if(!t||!t.m)return C.apply(this,arguments);
    const g=l=>{const i=idx(t,l);return i<0?undefined:vals[i];},arr=x=>(Array.isArray(x)?x:(x?[x]:[])).map(s=>String(s).trim()).filter(Boolean);
    let core='';
    if(t.mk==='tag')core=arr(g('태그')).join(' · ');
    else if(t.mk==='item'){const a=String(g('항목')||'').trim().replace(/\s+/g,'_'),b=arr(g('내용')).join(' · ');core=[a,b].filter(Boolean).join(' ');}
    else core=String(g('메모')||'').trim();
    const who=arr(g('누구랑'));if(who.length)core=(core?core+' ':'')+'with '+who.join(' · ');
    const tm=arr(g('언제')).map(x=>(x.match(/\d{1,2}:\d{2}/)||[''])[0]).filter(Boolean)[0]||'';
    return [core,String(g('어디서')||'').trim(),tm].filter(Boolean).join(' | ');
  };
  mtFields=function(s){
    if(s.k==='free'&&!s.when&&!s.where&&!s.who)return null;
    const f=[];
    if(s.k==='tag')f.push({type:'multi',label:'태그'});
    else if(s.k==='item')f.push({type:'pick',label:'항목'},{type:'multi',label:'내용'});
    else f.push({type:'text',label:'메모'});
    if(s.when)f.push({type:'time',label:'언제',one:true});
    if(s.where)f.push({type:'pick',label:'어디서'});
    if(s.who)f.push({type:'people',label:'누구랑'});
    return {fields:f,m:1,mk:s.k,mw:s.when?1:0,mp:s.where?1:0,mh:s.who?1:0};
  };
  mtFormat=function(t,raw){
    const v=tplParse(t,raw),g=l=>{const i=idx(t,l);return i<0?undefined:v[i];},arr=x=>Array.isArray(x)?x.filter(Boolean):(x?[String(x)]:[]);
    let left='';
    if(t.mk==='tag')left=arr(g('태그')).join(' · ');
    else if(t.mk==='item'){const a=String(g('항목')||'').replace(/_/g,' ').trim(),b=arr(g('내용')).join(' · ');left=[a,b].filter(Boolean).join(' | ');}
    else left=String(g('메모')||'').trim();
    const who=arr(g('누구랑'));if(who.length)left=(left?left+' ':'')+'with '+who.join(', ');
    const right=[String(g('어디서')||'').trim(),arr(g('언제'))[0]||''].filter(Boolean).join(' | ');
    return {left,right};
  };
})();


/* 메모 기록 틀: 언제 · 어디서 한 줄 + 루틴 목록 표시를 식사처럼 (왼쪽 메모 with 누구 / 오른쪽 장소 | 시간) */
(function(){
  const tr=tplRender;tplRender=function(){const r=tr.apply(this,arguments);try{const box=document.querySelector('.tplBox.tplCompact');if(box&&tplS&&tplS.tpl&&tplS.tpl.m){const fs=[...box.querySelectorAll(':scope>.tplF')];const lab=f=>(f.querySelector('.tplLab')?.textContent||'').trim();const w=fs.find(f=>lab(f)==='언제'),p=fs.find(f=>lab(f)==='어디서');if(w&&p){w.classList.add('tplHalf');p.classList.add('tplHalf');}}}catch(e){}return r;};
  const lm=lifeMetaHTML;lifeMetaHTML=function(r){
    try{const t=r&&tplGet(r.id);if(t&&t.m&&!isMealFreeRoutine(r)&&!timerElapsedForRoutine(r.id)){const log=getLifeDayLogs().find(x=>x.routineId===r.id);const raw=String(log?.memo||'').trim();
      if(raw){const f=mtFormat(t,raw),i=raw.split(/\s*\|\s*/),parts=f.right.split(' | ');const pl=t.mp?String(tplParse(t,raw)[t.fields.findIndex(x=>x.label==='어디서')]||'').trim():'';const tm=t.mw?((tplParse(t,raw)[t.fields.findIndex(x=>x.label==='언제')]||[])[0]||''):'';
        const right=(pl||tm)?`<span class="mealMetaR">${pl?`<span class="mealPl">${escapeLife(pl)}</span>`:''}${pl&&tm?'<span class="mealSep">|</span>':''}${tm?`<span class="mealTm">${escapeLife(tm)}</span>`:''}</span>`:'';
        return `<div class="lifeRoutineMeta mealMetaLine mtMeta"><span class="mealMetaL">${escapeLife(f.left)}</span>${right}</div>`;}}}catch(e){}
    return lm.apply(this,arguments);};
})();
