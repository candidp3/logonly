/* ===== 1222 훈련 기록 양식 (계획: docs/superpowers/plans/2026-12-22-training-record-forms.md)
   Task 1: 저장(trainLogs_v1) · 양식 정의(trainForms_v1) · 저장 모양(요약) ===== */
(function(){
  const LK='trainLogs_v1',FK='trainForms_v1';
  const J=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v;}catch(e){return d;}};
  const W=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}};
  const FEEL=['','힘듦','조금 힘듦','보통','좋음','아주 좋음'];
  const CAT_FORM={'근력':'f_strength','유산소':'f_cardio','인터벌':'f_interval','요가 · 스트레칭':'f_yoga','프리다이빙':'f_dive'};
  const PFORM={strength:'f_strength',cardio:'f_cardio',interval:'f_interval',yoga:'f_yoga',dive:'f_dive'};
  /* 기본 양식: 칸 목록 (⑩에서 고칠 수 있음) */
  const BUILTIN=[
    {id:'f_strength',name:'근력',cat:'근력',fields:[
      {key:'name',label:'종목',type:'select',group:true,options:['스쿼트','벤치프레스','데드리프트']},
      {key:'w',label:'무게',type:'number',unit:'kg',repeat:true},
      {key:'r',label:'횟수',type:'number',unit:'회',repeat:true},
      {key:'memo',label:'메모',type:'free'}]},
    {id:'f_cardio',name:'유산소',cat:'유산소',fields:[
      {key:'kind',label:'종류',type:'select',options:['러닝','걷기','자전거','수영']},
      {key:'dist',label:'거리',type:'number',unit:'km'},
      {key:'sec',label:'시간',type:'time'},
      {key:'memo',label:'메모',type:'free'}]},
    {id:'f_interval',name:'인터벌',cat:'인터벌',fields:[
      {key:'preset',label:'프리셋',type:'select',source:'presets'},
      {key:'sets',label:'세트',type:'number',unit:'세트'},
      {key:'sec',label:'총 시간',type:'time'},
      {key:'memo',label:'메모',type:'free'}]},
    {id:'f_yoga',name:'요가 · 스트레칭',cat:'요가 · 스트레칭',fields:[
      {key:'kind',label:'종류',type:'select',options:['요가','스트레칭','필라테스']},
      {key:'sec',label:'시간',type:'time'},
      {key:'feel',label:'느낌',type:'select',scale:5},
      {key:'memo',label:'메모',type:'free'}]},
    {id:'f_dive',name:'프리다이빙',cat:'프리다이빙',fields:[]}
  ];
  function forms(){const v=J(FK,null);if(v&&Array.isArray(v.list))return v;return {list:BUILTIN.map(f=>Object.assign(JSON.parse(JSON.stringify(f)),{builtin:true}))};}
  function saveForms(v){return W(FK,v);}
  /* 저장 · 읽기 */
  const all=()=>{const v=J(LK,{});return v&&typeof v==='object'&&!Array.isArray(v)?v:{};};
  function get(k,itemKey){return (all()[k]||[]).filter(r=>r&&r.itemKey===itemKey);}
  function set(k,itemKey,recs){const a=all();const rest=(a[k]||[]).filter(r=>r&&r.itemKey!==itemKey);const next=rest.concat((recs||[]).map(r=>Object.assign({},r,{itemKey})));
    if(next.length)a[k]=next;else delete a[k];return W(LK,a);}
  /* 숫자: 쉼표 소수 · 빈칸은 null */
  function num(v){if(v==null)return null;const s=String(v).trim().replace(',','.');if(!s)return null;const n=Number(s);return isFinite(n)?n:null;}
  const fmtN=n=>{n=Number(n);return Number.isInteger(n)?String(n):String(Math.round(n*100)/100);};
  const minTxt=sec=>{sec=Math.round(Number(sec)||0);const m=Math.floor(sec/60),s=sec%60;if(m>=60){const h=Math.floor(m/60),mm=m%60;return mm?`${h}시간 ${mm}분`:`${h}시간`;}return s&&m?`${m}분 ${s}초`:m?`${m}분`:`${s}초`;};
  const pace=(sec,km)=>{if(!(km>0)||!(sec>0))return '';const p=Math.round(sec/km),m=Math.floor(p/60),s=p%60;return `${m}'${String(s).padStart(2,'0')}"/km`;};
  /* 저장 모양 */
  function summary(rec){
    const d=(rec&&rec.data)||{},f=forms().list.find(x=>x.id===rec.formId);
    const fields=(rec&&Array.isArray(rec.fields)&&rec.fields)||(f&&f.fields)||[];
    if(Array.isArray(d.groups)){
      const rk=fields.filter(x=>x.repeat).map(x=>x),gs=d.groups.filter(g=>g&&(g.name||(g.sets||[]).length));
      if(gs.length>1)return gs.map(g=>`${g.name||'종목'} ${(g.sets||[]).length}세트`).join(' · ');
      const g=gs[0];if(!g)return '';const last=(g.sets||[])[(g.sets||[]).length-1]||{};
      const w=rk.find(x=>x.unit==='kg')||rk[0],r=rk.find(x=>x.unit==='회')||rk[1];
      const tail=w&&r&&num(last[w.key])!=null&&num(last[r.key])!=null?`${fmtN(last[w.key])}${w.unit||''} × ${fmtN(last[r.key])}`:rk.map(x=>last[x.key]!=null&&last[x.key]!==''?`${fmtN(last[x.key])}${x.unit||''}`:'').filter(Boolean).join(' × ');
      return [g.name,(g.sets||[]).length?`${g.sets.length}세트`:'',tail].filter(Boolean).join(' · ');
    }
    if(rec.formId==='f_cardio'){const head=[d.kind,num(d.dist)!=null?`${fmtN(d.dist)}km`:''].filter(Boolean).join(' ');return [head,d.sec?minTxt(d.sec):'',pace(Number(d.sec),num(d.dist))].filter(Boolean).join(' · ');}
    if(rec.formId==='f_interval')return [d.preset||rec.presetName,num(d.sets)!=null?`${fmtN(d.sets)}세트`:'',d.sec?minTxt(d.sec):''].filter(Boolean).join(' · ');
    if(rec.formId==='f_yoga')return [[d.kind,d.sec?minTxt(d.sec):''].filter(Boolean).join(' '),FEEL[Number(d.feel)]||''].filter(Boolean).join(' · ');
    /* 내 양식: 칸 순서대로 값 */
    return fields.filter(x=>x.type!=='free').map(x=>{const v=d[x.key];if(v==null||v==='')return '';if(x.type==='time')return minTxt(v);if(x.type==='number')return `${fmtN(v)}${x.unit||''}`;if(x.scale)return FEEL[Number(v)]||'';return Array.isArray(v)?v.join(' · '):String(v);}).filter(Boolean).join(' · ');
  }
  /* 항목에 맞는 양식: 기본 프리셋의 양식 → 분류 기본 양식 */
  function itemOf(itemKey){const [t,id]=String(itemKey||'').split(/:(.+)/);
    if(t==='rt')return loadLifeRoutines().find(x=>x.id===id)||null;
    if(t==='ql'){try{return (JSON.parse(localStorage.getItem(ONE_OFF_DEFS_KEY)||'[]')||[]).find(x=>x&&x.id===id)||null;}catch(e){return null;}}
    return null;}
  function formFor(itemKey){const it=itemOf(itemKey),fl=forms().list;let id='';
    if(it&&it.trPreset&&window.lgTrain){const p=lgTrain.all().list.find(x=>x.id===it.trPreset);if(p&&p.form)id=PFORM[p.form]||p.form;}
    if(!id&&it&&it.trCat)id=CAT_FORM[it.trCat]||'';
    return fl.find(x=>x.id===id)||fl.find(x=>x.id==='f_strength')||fl[0];}
  window.lgTrainLog={forms,saveForms,all,get,set,num,summary,formFor,itemOf,minTxt,pace,FEEL,CAT_FORM,PFORM};
})();
/* ===== Task 2: ⑨ 기록 추가 창 — lgTrainLog.open(itemKey,{dateKey,idx,formId,prefill}) ===== */
(function(){
  const L=window.lgTrainLog;if(!L)return;
  const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icH=I=>{const m=/^⟪([a-z0-9_]+)⟫$/.exec(I);try{if(m&&APP_ICON_MAP[m[1]])return `<span class="appIco" role="img">${appIconSvg(m[1])}</span>`;}catch(e){}return E(I);};
  const WD='일월화수목금토',today=()=>getLocalDateKey(new Date());
  const dayLab=k=>{try{const d=parseDateKeyLocal(k);return (k===today()?'오늘 · ':'')+`${d.getMonth()+1}/${d.getDate()} ${WD[d.getDay()]}`;}catch(e){return k;}};
  const CAPS=['f_strength','f_cardio','f_interval','f_yoga','f_dive'];
  const clone=o=>JSON.parse(JSON.stringify(o||{}));
  let S=null;
  const formOf=id=>L.forms().list.find(f=>f.id===id);
  /* 고치는 기록은 저장 때 칸(스냅숏) + 지금 양식에 새로 생긴 칸으로 그림 — 칸 · 양식을 지워도 값이 사라지지 않게 */
  function cur(){
    const f=formOf(S.formId),r=S.rec&&S.rec.formId===S.formId?S.rec:null;
    if(!r)return f;
    const snap=Array.isArray(r.fields)&&r.fields.length?r.fields:null;
    if(!snap){/* 스냅숏 없는 기록: 양식에 없는 값은 값 모양으로 칸을 만들어 보여 줌 */
      const base=f||{id:r.formId,name:r.formName||'',cat:r.cat||'',fields:[]},ks=new Set((base.fields||[]).map(x=>x.key)),extra=[];
      Object.entries(r.data||{}).forEach(([k2,v])=>{if(k2==='groups'||ks.has(k2))return;
        extra.push({key:k2,label:k2==='memo'?'메모':k2,type:Array.isArray(v)?'tag':typeof v==='number'?'number':'free'});});
      return extra.length?Object.assign({},base,{fields:(base.fields||[]).concat(extra)}):base;}
    const keys=new Set(snap.map(x=>x.key));
    return Object.assign({},f||{},{id:r.formId,name:(f&&f.name)||r.formName||'',cat:(f&&f.cat)||r.cat||'',fields:snap.concat(((f&&f.fields)||[]).filter(x=>!keys.has(x.key)))});
  }
  const onePerDay=key=>{if(!String(key).startsWith('rt:'))return false;const it=L.itemOf(key);return !!it&&it.block!=='free';};
  const grpField=f=>(f.fields||[]).find(x=>x.group);
  const hasRep=f=>(f.fields||[]).some(x=>x.repeat);
  /* 선택지: 양식 options + 지난 기록에 쓴 값 (프리셋 칸은 그 분류 프리셋) */
  function opts(form,fd){
    if(fd.source==='presets'){try{return lgTrain.all().list.filter(p=>p.cat===form.cat).map(p=>p.name);}catch(e){return [];}}
    const set=[...(fd.options||[])];
    try{Object.values(L.all()).forEach(rs=>(rs||[]).forEach(r=>{if(!r||r.formId!==form.id)return;const d=r.data||{};
      const vs=fd.group?(d.groups||[]).map(g=>g&&g.name):[].concat(d[fd.key]);vs.forEach(v=>{if(v&&typeof v==='string'&&!set.includes(v))set.push(v);});}));}catch(e){}
    if(S&&S.extra[fd.key])S.extra[fd.key].forEach(v=>{if(!set.includes(v))set.push(v);});
    return set;
  }
  function initData(form,pre){
    const d={};const g=grpField(form);
    if(g||hasRep(form))d.groups=[{name:'',sets:[{}]}];
    (form.fields||[]).forEach(fd=>{if(fd.type==='select'&&!fd.group&&!fd.scale&&!fd.source&&(fd.options||[]).length)d[fd.key]=fd.options[0];
      if(fd.source==='presets'){const it=L.itemOf(S.itemKey);try{const p=it&&it.trPreset&&lgTrain.all().list.find(x=>x.id===it.trPreset&&x.cat===form.cat);if(p)d[fd.key]=p.name;}catch(e){}}});
    return Object.assign(d,clone(pre));
  }
  const val=v=>v==null?'':String(v);
  function fieldHTML(form,fd){
    const d=S.data,k=fd.key;
    if(fd.group||fd.repeat)return '';
    if(fd.scale)return `<div class="trF"><label>${E(fd.label)}</label><div class="trFeel" data-k="${k}">${[1,2,3,4,5].map(n=>`<button type="button" data-v="${n}" class="${Number(d[k])===n?'on':''}">${L.FEEL[n]}</button>`).join('')}</div></div>`;
    if(fd.type==='tag'){const os=opts(form,fd),a=Array.isArray(d[k])?d[k]:[];return `<div class="trF"><label>${E(fd.label)}</label><div class="trChips trTag" data-k="${k}">${os.map(o=>`<button type="button" data-v="${E(o)}" class="${a.includes(o)?'on':''}">${E(o)}</button>`).join('')}<button type="button" class="trChipAdd">＋</button></div></div>`;}
    if(fd.type==='select'){const os=opts(form,fd);return `<div class="trF"><label>${E(fd.label)}</label><div class="trChips" data-k="${k}">${os.map(o=>`<button type="button" data-v="${E(o)}" class="${d[k]===o?'on':''}">${E(o)}</button>`).join('')}<button type="button" class="trChipAdd">＋</button></div></div>`;}
    if(fd.type==='time'){const s=Number(d[k])||0;return `<div class="trF"><label>${E(fd.label)}</label><div class="trTime" data-k="${k}"><input class="trMin trIn" inputmode="numeric" value="${s?Math.floor(s/60):''}" placeholder="0"><span>분</span><input class="trSec trIn" inputmode="numeric" value="${s%60||''}" placeholder="0"><span>초</span></div></div>`;}
    if(fd.type==='number')return `<div class="trF"><label>${E(fd.label)}</label><div class="trNum"><input class="trIn" data-k="${k}" inputmode="decimal" value="${E(val(d[k]))}" placeholder="0"><span>${E(fd.unit||'')}</span></div></div>`;
    return `<div class="trF"><label>${E(fd.label)} <small>선택</small></label><input class="trIn trMemo" data-k="${k}" value="${E(val(d[k]))}"></div>`;
  }
  function groupsHTML(form){
    const g=grpField(form),rep=form.fields.filter(x=>x.repeat);if(!g&&!rep.length)return '';
    if(!S.data.groups||!S.data.groups.length)S.data.groups=[{name:'',sets:[{}]}];
    const os=g?opts(form,g):[];
    return S.data.groups.map((gr,gi)=>`<div class="trRg" data-g="${gi}">${g?`<div class="trF"><label>${E(g.label)}${S.data.groups.length>1?` ${gi+1}`:''}</label><div class="trChips" data-gk="${gi}">${os.map(o=>`<button type="button" data-v="${E(o)}" class="${gr.name===o?'on':''}">${E(o)}</button>`).join('')}<button type="button" class="trChipAdd">＋</button></div></div>`:''}
      <div class="trSetHd" style="--n:${rep.length}"><span>세트</span>${rep.map(f=>`<span>${E(f.label)}${f.unit&&f.unit!=='회'?` (${E(f.unit)})`:''}</span>`).join('')}</div>
      ${gr.sets.map((st,si)=>`<div class="trSetRow" style="--n:${rep.length}" data-s="${si}"><span>${si+1}</span>${rep.map(f=>`<input class="trIn" data-k="${f.key}" inputmode="decimal" value="${E(val(st[f.key]))}">`).join('')}</div>`).join('')}</div>`).join('')
      +`<div class="trRgAct"><button type="button" class="trAddSet">＋ 세트</button>${g?`<button type="button" class="trAddGrp">＋ ${E(g.label)}</button>`:''}</div>`;
  }
  function paceTxt(){const p=L.pace(Number(S.data.sec)||0,L.num(S.data.dist));return p?`페이스 ${p}`:'페이스 · 거리와 시간을 적으면 자동';}
  function render(){
    const o=S.el,form=cur()||{fields:[]},it=L.itemOf(S.itemKey)||{};
    const raw=String(it.icon||'').trim(),I=(/⟪[a-z0-9_]+⟫/.exec(raw)||[])[0]||raw;
    const mine=L.forms().list.filter(f=>!f.builtin&&!CAPS.includes(f.id));
    o.innerHTML=`<div class="routineActionCard lgCwCard trRecCard"><div class="ipHd lgCwHd">${I?`<span class="ipIc">${icH(I)}</span>`:''}<div class="routineActionTitle">${E(it.name||form.name||'훈련 기록')}</div><span class="trDay">${E(dayLab(S.dateKey))}</span></div>
      <div class="trFormCaps">${CAPS.map(id=>formOf(id)).filter(Boolean).concat(mine).map(f=>`<button type="button" data-f="${E(f.id)}" class="${f.id===S.formId?'on':''}">${E(f.name)}</button>`).join('')}<button type="button" data-f="+">＋ 내 양식</button></div>
      <div class="trFormBar"><span>${E(form.name)} 기록</span><button type="button" class="trFormEdit">양식 편집 ›</button></div>
      <div class="trBody">${groupsHTML(form)}${form.fields.map(fd=>fieldHTML(form,fd)+(S.formId==='f_cardio'&&fd.type==='time'?`<div class="trPace">${E(paceTxt())}</div>`:'')).join('')}</div>
      <div class="trWarn hide">기록할 내용을 적어 주세요</div>
      <div class="lifeActions lgGpAct"><button type="button" data-x="0">취소</button><button type="button" class="lifeSave" data-x="1">저장</button></div></div>`;
  }
  function onInput(e){
    const t=e.target;if(!t.classList||!t.classList.contains('trIn'))return;
    const row=t.closest('.trSetRow'),tm=t.closest('.trTime');
    if(row){const gi=+t.closest('.trRg').dataset.g,si=+row.dataset.s;S.data.groups[gi].sets[si][t.dataset.k]=t.value;}
    else if(tm){const m=Number(tm.querySelector('.trMin').value)||0,s=Number(tm.querySelector('.trSec').value)||0;S.data[tm.dataset.k]=m*60+s||'';}
    else if(t.dataset.k)S.data[t.dataset.k]=t.value;
    const p=S.el.querySelector('.trPace');if(p)p.textContent=paceTxt();
    S.el.querySelector('.trWarn').classList.add('hide');
  }
  function addChip(box){
    const b=box.querySelector('.trChipAdd');const inp=document.createElement('input');inp.className='trChipIn';inp.placeholder='이름';b.replaceWith(inp);inp.focus();
    const done=()=>{const v=inp.value.trim();if(v){const key=box.dataset.gk!=null?((grpField(cur()||{})||{}).key||'name'):box.dataset.k;(S.extra[key]=S.extra[key]||[]).push(v);
      if(box.dataset.gk!=null)S.data.groups[+box.dataset.gk].name=v;else if(box.classList.contains('trTag')){const a=Array.isArray(S.data[box.dataset.k])?S.data[box.dataset.k]:[];if(!a.includes(v))a.push(v);S.data[box.dataset.k]=a;}else S.data[box.dataset.k]=v;}render();};
    inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();inp.blur();}});inp.addEventListener('blur',done,{once:true});
  }
  function onClick(e){
    const o=S.el,t=e.target;
    if(t===o){close();return;}
    const b=t.closest&&t.closest('button');if(!b)return;
    if(b.dataset.x==='0'){close();return;}
    if(b.dataset.x==='1'){save();return;}
    if(b.dataset.f){
      if(b.dataset.f==='+'){if(typeof L.editForm==='function'){const bk=backOf();close();L.editForm('',{back:bk});}else{try{appToast('내 양식 만들기는 곧 열려요');}catch(x){}}return;}
      if(b.dataset.f===S.formId)return;
      if(b.dataset.f==='f_dive'){close();try{openStManual();}catch(x){}return;}
      S.formId=b.dataset.f;S.data=initData(cur(),null);render();return;}
    if(b.classList.contains('trFormEdit')){if(typeof L.editForm==='function'){const f=S.formId,bk=backOf();close();L.editForm(f,{back:bk});}else{try{appToast('양식 편집은 곧 열려요');}catch(x){}}return;}
    if(b.classList.contains('trChipAdd')){addChip(b.parentNode);return;}
    const box=b.parentNode;
    if(box.classList.contains('trTag')&&b.dataset.v!=null){const k=box.dataset.k,a=Array.isArray(S.data[k])?S.data[k].slice():[],i=a.indexOf(b.dataset.v);if(i>=0)a.splice(i,1);else a.push(b.dataset.v);S.data[k]=a;b.classList.toggle('on',i<0);S.el.querySelector('.trWarn').classList.add('hide');return;}
    if(box.classList.contains('trChips')&&b.dataset.v!=null){
      if(box.dataset.gk!=null){const g=S.data.groups[+box.dataset.gk];g.name=g.name===b.dataset.v?'':b.dataset.v;}
      else{const k=box.dataset.k;S.data[k]=S.data[k]===b.dataset.v?'':b.dataset.v;}
      box.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b&&(box.dataset.gk!=null?S.data.groups[+box.dataset.gk].name:S.data[box.dataset.k])===b.dataset.v));return;}
    if(box.classList.contains('trFeel')){const n=+b.dataset.v;S.data[box.dataset.k]=Number(S.data[box.dataset.k])===n?'':n;box.querySelectorAll('button').forEach(x=>x.classList.toggle('on',+x.dataset.v===Number(S.data[box.dataset.k])));return;}
    if(b.classList.contains('trAddSet')){const g=S.data.groups[S.data.groups.length-1];g.sets.push(clone(g.sets[g.sets.length-1]||{}));render();return;}
    if(b.classList.contains('trAddGrp')){S.data.groups.push({name:'',sets:[{}]});render();return;}
  }
  async function onDay(e){
    const d=e.target.closest&&e.target.closest('.trDay');if(!d||!S||S.idx!=null)return;
    e.stopPropagation();const k=await lgPickDate('어느 날에 기록할까요?',S.dateKey);
    if(!k||!S)return;S.dateKey=k;
    const ex=onePerDay(S.itemKey)?L.get(k,S.itemKey)[0]:null; /* 일상 루틴은 하루 1개: 그날 기록이 있으면 그 기록 고치기 */
    if(ex){S.idx=0;S.rec=ex;S.formId=ex.formId;S.data=clone(ex.data);fixGroups();render();try{appToast('그날 기록을 고쳐요');}catch(x){}return;}
    const x=S.el.querySelector('.trDay');if(x)x.textContent=dayLab(k);
  }
  /* 저장할 값만 남기기: 숫자는 쉼표 소수 → 숫자 · 빈 세트 · 빈 종목은 버림 */
  function clean(form){
    const d=clone(S.data),out={};let filled=false;
    const rep=(form.fields||[]).filter(x=>x.repeat);
    if(d.groups){out.groups=d.groups.map(g=>({name:g.name||'',sets:(g.sets||[]).map(st=>{const r={};rep.forEach(f=>{const n=L.num(st[f.key]);if(n!=null)r[f.key]=n;});return r;}).filter(r=>Object.keys(r).length)})).filter(g=>g.sets.length);
      if(out.groups.length)filled=true;}
    (form.fields||[]).forEach(fd=>{if(fd.group||fd.repeat)return;const v=d[fd.key];
      if(fd.type==='number'){const n=L.num(v);if(n!=null){out[fd.key]=n;filled=true;}}
      else if(fd.type==='time'){const n=Number(v)||0;if(n>0){out[fd.key]=n;filled=true;}}
      else if(fd.scale){const n=Number(v)||0;if(n>=1&&n<=5){out[fd.key]=n;filled=true;}}
      else if(fd.type==='free'){const s=String(v||'').trim();if(s){out[fd.key]=s;filled=true;}}
      else if(fd.type==='tag'){const a=(Array.isArray(v)?v:[]).filter(Boolean);if(a.length){out[fd.key]=a;filled=true;}}
      else if(v!=null&&v!==''){out[fd.key]=v;}});
    return filled?out:null;
  }
  function refresh(dk){try{ltSync([dk||lifeLogKey()]);}catch(e){}['renderLifeGuide','renderOneOffTodayLogs','renderOneOffQuick','renderLifeCalendar','renderRecordDashboard','renderFreeTime'].forEach(f=>{try{if(typeof window[f]==='function')window[f]();}catch(e){}});}
  function save(){
    const form=cur();if(!form)return;
    const data=clean(form);
    if(!data){S.el.querySelector('.trWarn').classList.remove('hide');return;}
    const recs=L.get(S.dateKey,S.itemKey),old=S.idx!=null?recs[S.idx]:null;
    const pf=(form.fields||[]).find(x=>x.source==='presets');let pr=null;
    try{const it=L.itemOf(S.itemKey);const nm=pf?data[pf.key]:'';pr=lgTrain.all().list.find(p=>nm?p.name===nm:(it&&p.id===it.trPreset));}catch(e){}
    const rec=Object.assign({},old||{id:'tl'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),at:new Date().toISOString(),src:'manual'},
      {itemKey:S.itemKey,formId:form.id,formName:form.name,cat:form.cat,data,fields:clone(form.fields||[])});
    if(pr){rec.presetId=pr.id;rec.presetName=pr.name;}else{delete rec.presetId;delete rec.presetName;}
    if(old)recs[S.idx]=rec;else if(onePerDay(S.itemKey)&&recs.length)recs[0]=Object.assign(rec,{id:recs[0].id,at:recs[0].at});else recs.push(rec);
    const dk=S.dateKey;L.set(dk,S.itemKey,recs);close();refresh(dk);
    try{appToast(dk!==today()?`${dayLab(dk)}에 기록했어요`:'기록했어요');}catch(e){}
  }
  function close(){if(S&&S.el)S.el.remove();S=null;}
  function open(itemKey,o){
    o=o||{};close();
    let k=o.dateKey;if(!k){try{k=lifeLogKey();}catch(e){k=today();}}
    S={itemKey,dateKey:k,idx:o.idx!=null?o.idx:null,extra:{},el:null,rec:null};
    if(S.idx==null&&onePerDay(itemKey)&&L.get(k,itemKey).length)S.idx=0;
    const rec=S.idx!=null?L.get(k,itemKey)[S.idx]:null;
    if(S.idx!=null&&!rec)S.idx=null;
    S.rec=rec;
    S.formId=o.draft?o.draft.formId:rec?rec.formId:(o.formId||(L.formFor(itemKey)||{}).id);
    if(S.formId==='f_dive'&&!rec){S=null;try{openStManual();}catch(e){}return;}
    if(!cur())S.formId='f_strength';
    S.data=o.draft&&o.draft.data?clone(o.draft.data):rec&&S.formId===rec.formId?clone(rec.data):initData(cur(),o.prefill);
    if(o.formId&&o.draft&&o.formId!==o.draft.formId){S.formId=o.formId;S.data=initData(cur(),null);}
    fixGroups();
    const el=document.createElement('div');el.id='lgTrWin';el.className='routineActionOverlay';S.el=el;
    el.addEventListener('click',onClick);el.addEventListener('click',onDay,true);el.addEventListener('input',onInput);
    render();document.body.appendChild(el);
  }
  function fixGroups(){const f=cur();if(f&&(grpField(f)||hasRep(f))&&!(S.data.groups||[]).length)S.data.groups=[{name:'',sets:[{}]}];}
  /* 양식 편집에서 돌아올 때: 같은 기록 · 날짜 · 적던 값 그대로 */
  function backOf(){return {key:S.itemKey,dateKey:S.dateKey,idx:S.idx,draft:{formId:S.formId,data:clone(S.data)}};}
  L.open=open;L.close=close;
})();
/* ===== Task 3: 항목 연결 · 완료 표시 · 다시 누르기 (분류가 프리다이빙이 아니고 trCat이 있는 훈련 항목만) ===== */
(function(){
  const L=window.lgTrainLog;if(!L)return;
  const isTr=x=>!!(x&&x.trCat&&x.trCat!=='프리다이빙'&&(x.lt==='static'||x.type==='static'));
  L.isTr=isTr;
  /* 완료 표시: 루틴(ltCount) · 퀵로그(qlTodayCount)의 static 분기에 훈련 기록 수를 씀 */
  if(typeof ltCount==='function'){const o=ltCount;ltCount=function(r,k){try{if(isTr(r))return {n:L.get(k,'rt:'+r.id).length};}catch(e){}return o.apply(this,arguments);};}
  if(typeof qlTodayCount==='function'){const o=qlTodayCount;qlTodayCount=function(btn,k){try{const m=/openOneOffQuick\('([^']+)'\)/.exec(btn.getAttribute('onclick')||'');
    if(m){const d=L.itemOf('ql:'+m[1]);if(isTr(d))return {n:L.get(k,'ql:'+m[1]).length};}}catch(e){}return o.apply(this,arguments);};}
  function tap(key){
    const it=L.itemOf(key);if(!it)return;
    let k;try{k=lifeLogKey();}catch(e){k=getLocalDateKey(new Date());}
    const recs=L.get(k,key),nm=it.name||'훈련 기록';
    if(!recs.length){
      showRoutineActionSheet(nm,[{label:'훈련 시작',kind:'primary',run:()=>{try{lgTrainOpen(it.trCat);}catch(e){}}},{label:'기록 추가',run:()=>L.open(key,{dateKey:k})}]);
      return;
    }
    const one=key.startsWith('rt:')&&it.block!=='free'; /* 일상 루틴은 하루 1개 */
    window.lgReSheet(nm,recs.map((r,i)=>({txt:L.summary(r)||r.formName||'기록',edit:()=>L.open(key,{dateKey:k,idx:i})})),
      ()=>{L.set(k,key,[]);},
      one?[]:[{label:'추가',run:()=>L.open(key,{dateKey:k})}],
      idx=>{L.set(k,key,recs.filter((_,i)=>!idx.includes(i)));});
  }
  L.tap=tap;
  L.qlDefs=()=>{try{return (JSON.parse(localStorage.getItem(ONE_OFF_DEFS_KEY)||'[]')||[]).filter(Boolean);}catch(e){return [];}};
  /* 항목 누르기: handleRoutineRowTap 은 감싸지 않고 click capture 로 가로챔 */
  document.addEventListener('click',e=>{
    if(window.__lgDayRe)return;
    const el=e.target&&e.target.closest&&e.target.closest('[onclick]');if(!el)return;
    const oc=el.getAttribute('onclick')||'';let key='';
    let m=/handleRoutineRowTap\([^,]*,\s*'([^']+)'\)/.exec(oc);if(m)key='rt:'+m[1];
    else{m=/openOneOffQuick\('([^']+)'\)/.exec(oc);if(m)key='ql:'+m[1];}
    if(!key||!isTr(L.itemOf(key)))return;
    e.preventDefault();e.stopPropagation();tap(key);
  },true);
})();
/* ===== Task 4: 최근 7일 · 달력 · 오늘 캡슐 (퀵로그는 quickLogItems, 루틴은 기록 메모로 요약) ===== */
(function(){
  const L=window.lgTrainLog;if(!L)return;
  if(typeof ltCount==='function'){const o=ltCount;ltCount=function(r,k){const c=o.apply(this,arguments);try{if(L.isTr(r)&&c.n){c.t=L.get(k,'rt:'+r.id).map(x=>L.summary(x)||x.formName).filter(Boolean).join(' / ');}}catch(e){}return c;};}
  if(typeof quickLogItems==='function'){const o=quickLogItems;quickLogItems=function(k,cal){const items=o.apply(this,arguments);
    try{L.qlDefs().filter(d=>L.isTr(d)).forEach(d=>{L.get(k,'ql:'+d.id).forEach((x,i)=>{let n=d.name;try{n=qlName(d);}catch(e){}
      items.push({n,t:L.summary(x)||x.formName||'',c:`lgTrainLog.open('ql:${d.id}',{dateKey:'${k}',idx:${i}})`});});});}catch(e){}
    /* 프리다이빙 세션 캡슐 이름: 훈련 항목이 아닌 static 항목으로 */
    try{const st=items.find(x=>/^stOpenDay\(/.test(x.c||''));if(st){const ds=loadOneOffDefinitions().filter(d=>d.type==='static'),f=ds[0];
      if(f&&L.isTr(L.itemOf('ql:'+f.id))){const sd=ds.find(d=>!L.isTr(L.itemOf('ql:'+d.id)));st.n=sd?qlName(sd):'⟪pulse⟫ 숨참기';}}}catch(e){}
    return items;};}
})();
/* 퀵로그 항목 정리(normalizeOneOffDefinition)가 훈련 분류 · 기본 프리셋을 지우지 않게 (v218 ① 칸이 저장한 값) */
(function(){
  if(typeof normalizeOneOffDefinition!=='function')return;
  const o=normalizeOneOffDefinition;
  normalizeOneOffDefinition=function(raw){const d=o.apply(this,arguments);
    try{if(d.type==='static'&&raw){if(raw.trCat)d.trCat=String(raw.trCat);if(raw.trPreset)d.trPreset=String(raw.trPreset);}}catch(e){}return d;};
})();
/* ===== Task 5: ⑩ 양식 편집 · 내 양식 — lgTrainLog.editForm(formId|'', {back:itemKey}) ===== */
(function(){
  const L=window.lgTrainLog;if(!L)return;
  const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const TY=[['number','숫자'],['time','시간'],['select','선택'],['tag','태그'],['free','자유']];
  const TYL=Object.fromEntries(TY);
  const CATS=['근력','유산소','인터벌','요가 · 스트레칭','기타'];
  const clone=o=>JSON.parse(JSON.stringify(o));
  let F=null; /* {el, d:양식 초안, ed:고치는 칸 번호, back, isNew} */
  const detail=f=>f.type==='number'?(f.unit||''):f.scale?'1~5':f.source==='presets'?'프리셋':(f.type==='select'||f.type==='tag')?((f.options||[])[0]?`${f.options[0]}${f.options.length>1?' …':''}`:''):'';
  const hasRep=()=>F.d.fields.some(f=>f.repeat);
  /* 저장 모양 미리보기: 칸마다 보기 값 */
  function sample(){
    const fs=F.d.fields,data={},num=f=>f.unit==='kg'?45:f.unit==='회'?10:f.unit==='km'?5:10;
    const g=fs.find(f=>f.group),rep=fs.filter(f=>f.repeat);
    if(g||rep.length){const st={};rep.forEach(f=>st[f.key]=num(f));data.groups=[{name:g?((g.options||[])[0]||g.label):'',sets:[clone(st),clone(st),clone(st)]}];}
    fs.forEach(f=>{if(f.group||f.repeat)return;
      if(f.type==='number')data[f.key]=num(f);else if(f.type==='time')data[f.key]=1800;else if(f.scale)data[f.key]=4;
      else if(f.source==='presets')data[f.key]='타바타';else if(f.type==='select')data[f.key]=(f.options||[])[0]||f.label;else if(f.type==='tag')data[f.key]=[(f.options||[])[0]||f.label];});
    if(F.d.id==='f_interval'){data.sets=8;data.sec=240;}
    try{return L.summary({formId:F.d.id||'__new',fields:fs,data});}catch(e){return '';}
  }
  function rowHTML(f,i){
    return `<div class="tfRow${F.ed===i?' on':''}" data-i="${i}"><span class="tfDrag" aria-label="끌어서 순서 바꾸기">≡</span><span class="tfNm">${E(f.label||'칸')}</span><span class="tfTy">${TYL[f.type]||'선택'}</span><span class="tfDt">${E(detail(f))}</span></div>`
      +(F.ed===i?edHTML(f):'');
  }
  function edHTML(f){
    return `<div class="tfEd"><input class="tfLab" value="${E(f.label||'')}" placeholder="칸 이름">
      <div class="tfTypes">${TY.map(([t,l])=>`<button type="button" data-t="${t}" class="${f.type===t?'on':''}">${l}</button>`).join('')}</div>
      ${f.type==='number'?`<input class="tfUnit" value="${E(f.unit||'')}" placeholder="단위 (선택) 예: kg">`:''}
      ${(f.type==='select'||f.type==='tag')&&!f.scale&&!f.source?`<input class="tfOpts" value="${E((f.options||[]).join(', '))}" placeholder="고를 것들 · 쉼표로 나눠요">`:''}
      <button type="button" class="tfDel">칸 지우기</button></div>`;
  }
  function render(){
    const d=F.d;
    F.el.innerHTML=`<div class="routineActionCard lgCwCard tfCard"><div class="routineActionTitle tfTitle">${E(d.name||'새')} 기록 양식 편집</div>
      <div class="tfTop"><div class="trF tfN"><label>양식 이름</label><input class="trIn tfName" value="${E(d.name||'')}" placeholder="예: 클라이밍"></div>
        <div class="trF tfC"><label>분류</label><select class="trIn tfCat">${CATS.map(c=>`<option${c===d.cat?' selected':''}>${E(c)}</option>`).join('')}</select></div></div>
      <div class="tfHint">칸 · 끌어서 순서 바꾸기, 눌러서 고치기</div>
      <div class="tfList">${d.fields.map(rowHTML).join('')}</div>
      <button type="button" class="tfAdd">＋ 칸 추가</button>
      <label class="tfRepL"><input type="checkbox" class="tfRep"${hasRep()?' checked':''}> 세트마다 반복 (숫자 칸 줄이 세트 수만큼)</label>
      <div class="tfPreview">저장 모양 · ${E(sample()||'칸을 더하면 보여요')}</div>
      <div class="trWarn hide"></div>
      <div class="lifeActions lgGpAct"><button type="button" data-x="0">취소</button><button type="button" class="lifeSave" data-x="1">저장</button></div></div>`;
  }
  const light=()=>{const p=F.el.querySelector('.tfPreview');if(p)p.textContent='저장 모양 · '+(sample()||'칸을 더하면 보여요');
    const t=F.el.querySelector('.tfTitle');if(t)t.textContent=`${F.d.name||'새'} 기록 양식 편집`;};
  function onInput(e){
    const t=e.target,d=F.d,f=F.ed!=null?d.fields[F.ed]:null;
    if(t.classList.contains('tfName'))d.name=t.value;
    else if(t.classList.contains('tfCat'))d.cat=t.value;
    else if(f&&t.classList.contains('tfLab')){f.label=t.value;const n=F.el.querySelector(`.tfRow[data-i="${F.ed}"] .tfNm`);if(n)n.textContent=t.value||'칸';}
    else if(f&&t.classList.contains('tfUnit'))f.unit=t.value.trim();
    else if(f&&t.classList.contains('tfOpts'))f.options=t.value.split(/[,，]/).map(x=>x.trim()).filter(Boolean);
    else return;
    if(f){const x=F.el.querySelector(`.tfRow[data-i="${F.ed}"] .tfDt`);if(x)x.textContent=detail(f);}
    F.el.querySelector('.trWarn').classList.add('hide');light();
  }
  function setRep(on){F.d.fields.forEach(f=>{f.repeat=on&&f.type==='number';if(!on)delete f.group;});
    if(on&&!F.d.fields.some(f=>f.group)){const s=F.d.fields.find(f=>f.type==='select'&&!f.scale&&!f.source);if(s)s.group=true;}
    F.d.fields.forEach(f=>{if(!f.repeat)delete f.repeat;});}
  function onClick(e){
    const t=e.target;if(t===F.el){close();return;}
    if(t.classList&&t.classList.contains('tfRep')){setRep(t.checked);render();return;}
    const b=t.closest&&t.closest('button,.tfRow');if(!b)return;
    if(b.dataset.x==='0'){const k=F.back;close();reopen(k,null);return;}
    if(b.dataset.x==='1'){save();return;}
    if(b.classList.contains('tfRow')){if(t.closest('.tfDrag'))return;const i=+b.dataset.i;F.ed=F.ed===i?null:i;render();return;}
    if(b.classList.contains('tfAdd')){F.d.fields.push({key:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),label:'',type:'number'});F.ed=F.d.fields.length-1;render();const l=F.el.querySelector('.tfEd .tfLab');l&&l.focus();return;}
    const f=F.ed!=null?F.d.fields[F.ed]:null;if(!f)return;
    if(b.dataset.t){f.type=b.dataset.t;if(f.type!=='number'){delete f.unit;delete f.repeat;}if(f.type!=='select'){delete f.scale;delete f.source;delete f.group;}if(f.type!=='select'&&f.type!=='tag')delete f.options;
      if(f.type==='number'&&hasRep())f.repeat=true;render();return;}
    if(b.classList.contains('tfDel')){F.d.fields.splice(F.ed,1);F.ed=null;render();return;}
  }
  /* 끌어서 순서 바꾸기 (pointer) */
  function onDown(e){
    const h=e.target.closest&&e.target.closest('.tfDrag');if(!h)return;e.preventDefault();
    const row=h.closest('.tfRow'),from=+row.dataset.i;row.classList.add('drag');
    const mv=ev=>{const rows=[...F.el.querySelectorAll('.tfRow')];rows.forEach(r=>r.classList.remove('over'));const to=target(rows,ev.clientY,from);if(rows[to])rows[to].classList.add('over');};
    const up=ev=>{document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);
      const rows=[...F.el.querySelectorAll('.tfRow')],to=target(rows,ev.clientY,from);
      if(to!==from){const fs=F.d.fields,[x]=fs.splice(from,1);fs.splice(to,0,x);F.ed=null;}
      render();light();};
    document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);
  }
  function target(rows,y,from){let to=0;rows.forEach((r,i)=>{if(i===from)return;const b=r.getBoundingClientRect();if(y>b.top+b.height/2)to++;});return to;}
  function save(){
    const d=F.d,name=String(d.name||'').trim(),warn=F.el.querySelector('.trWarn');
    if(!name){warn.textContent='양식 이름을 적어 주세요';warn.classList.remove('hide');return;}
    d.name=name;d.fields=d.fields.map(f=>Object.assign(f,{label:String(f.label||'').trim()||'칸'}));
    if(!d.id)d.id='f_my'+Date.now().toString(36);
    const v=L.forms(),i=v.list.findIndex(x=>x.id===d.id);
    if(i>=0)v.list[i]=Object.assign({},v.list[i],d);else v.list.push(d);
    L.saveForms(v);
    const k=F.back,id=d.id;close();
    try{appToast('양식을 저장했어요');}catch(e){}
    reopen(k,id);
  }
  function close(){if(F&&F.el)F.el.remove();F=null;}
  function editForm(id,o){
    o=o||{};close();
    const src=id?L.forms().list.find(x=>x.id===id):null;
    const d=src?clone(src):{id:'',name:'',cat:'근력',fields:[]};
    if(d.id==='f_dive'){try{openStManual();}catch(e){}return;}
    const el=document.createElement('div');el.id='lgTrForm';el.className='routineActionOverlay';
    F={el,d,ed:null,back:o.back||'',isNew:!src};
    el.addEventListener('click',onClick);el.addEventListener('input',onInput);el.addEventListener('change',onInput);el.addEventListener('pointerdown',onDown);
    render();document.body.appendChild(el);
  }
  /* ⑨로 돌아가기: back 은 itemKey 문자열이거나 {key,dateKey,idx,draft} */
  function reopen(bk,formId){if(!bk)return;if(typeof bk==='string'){L.open(bk,formId?{formId}:{});return;}
    const o={dateKey:bk.dateKey,idx:bk.idx,draft:bk.draft};if(formId)o.formId=formId;L.open(bk.key,o);}
  L.editForm=editForm;L.closeForm=close;
})();
