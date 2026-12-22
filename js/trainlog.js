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
    const fields=(f&&f.fields)||[];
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
