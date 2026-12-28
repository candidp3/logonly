/* ===== 1228 취미 · 대상 (docs/superpowers/plans/2026-12-28-hobby-targets.md)
   프리타임 항목 → 취미(하나, hobbies_v1.ft) → 대상(하고 싶은 · 진행 중 · 완료)
   - 기록은 지금 자리 그대로 · 읽기만 함. 누적은 그릴 때마다 기록에서 계산
   - 연결: 시간 기록(세션)은 세션 안 work 칸(세션 id로 고정), 나머지는 hobbyRecTargets_v1에 기록 서명 → 대상
     서명은 내용 · 시각으로 만들고 순서 번호는 쓰지 않음. 내용 수정 · 날짜 이동으로 서명이 바뀌면 다시 붙임
   - 대상: hobbyTargets_v1 · 책 취미는 books_v1을 그대로 대상으로 ===== */
(function(){
  if(typeof LG_WQ!=='undefined'&&LG_WQ)return;
  const TK='hobbyTargets_v1',LK='hobbyRecTargets_v1',HK='hobbies_v1',WK='hobbyWorks_v1';
  const J=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v;}catch(e){return d;}};
  const W=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}};
  const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const LAB={doing:'진행 중',want:'하고 싶은',done:'완료'},ORD=['doing','want','done'];
  const BK2={'읽고싶어':'want','읽고있어':'doing','완독':'done','중단':'doing'};
  const WK2={'보고 싶어':'want','보는 중':'doing','다 봄':'done','쉬는 중':'doing','':'doing'};
  const pad=n=>String(n).padStart(2,'0');
  const today=()=>getLocalDateKey(new Date());
  const norm=t=>String(t||'').replace(/\s+/g,' ').trim().toLowerCase();
  const r1=n=>Math.round((Number(n)||0)*10)/10;
  const nid=()=>'t:'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
  const h32=s=>{let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(36);};
  const tmin=x=>{const m=/^(\d{1,2}):(\d{2})/.exec(String(x||''));return m?(+m[1])*60+(+m[2]):null;};
  /* 구간 길이: 끝이 시작보다 이르면 다음 날로 */
  const span=(a,b)=>{const s=tmin(a),e=tmin(b);if(s==null||e==null)return 0;let d=e-s;if(d<0)d+=1440;return d;};

  /* ---------- 취미 · 항목 ---------- */
  const hobbies=()=>{const v=J(HK,null);return v&&Array.isArray(v.list)?v.list:[];};
  const hobby=hid=>hobbies().find(h=>h.id===hid)||null;
  const hobbyOfItem=rid=>hobbies().find(h=>(h.ft||[]).includes(rid))||null;
  const rts=()=>{try{return loadLifeRoutines();}catch(e){return [];}};
  const isRead=r=>!!r&&(r.id==='free_read'||String(r.name||'').trim()==='독서');
  const kindOfItem=r=>{if(!r)return '';
    if(window.lgTrainLog&&lgTrainLog.isTr&&lgTrainLog.isTr(r))return 'train';
    if(r.lt==='numeric')return 'num';if(r.lt==='mood')return 'mood';if(r.lt)return 'check';
    if(r.type==='time')return r.range?'range':'time';if(r.type==='free')return 'memo';return 'check';};

  /* ---------- 대상 ---------- */
  const tAll=()=>{const v=J(TK,null);return v&&typeof v==='object'&&v.by?v:{v:1,by:{},wmap:{},mig:{}};};
  function books(){try{return loadBooks();}catch(e){return [];}}
  function targets(hid){
    const h=hobby(hid);if(!h)return [];
    if(h.books)return books().filter(b=>b&&b.title).map(b=>({id:'b:'+b.id,name:b.title,status:BK2[b.status]||'want',book:b.id}));
    return (tAll().by[hid]||[]).map(t=>Object.assign({},t));
  }
  function tName(tid,wt){
    if(!tid)return '';
    if(tid.startsWith('b:')){const b=books().find(x=>x.id===tid.slice(2));return b?b.title:(wt||'');}
    if(tid.startsWith('w:')){const v=tAll();for(const hid of Object.keys(v.wmap||{})){const t2=(v.wmap[hid]||{})[tid.slice(2)];if(t2){const t=(v.by[hid]||[]).find(x=>x.id===t2);if(t)return t.name;}}
      const w=J(WK,{});for(const hid of Object.keys(w||{})){const x=(w[hid]||{})[tid.slice(2)];if(x&&x.title)return x.title;}return wt||'';}
    const v=tAll();for(const hid of Object.keys(v.by)){const t=v.by[hid].find(x=>x.id===tid);if(t)return t.name;}return wt||'';
  }
  /* 예전 작품 키(w:) → 대상 id */
  function canon(hid,tid){if(!tid||!tid.startsWith('w:'))return tid||'';const m=(tAll().wmap||{})[hid]||{};return m[tid.slice(2)]||tid;}
  function addTarget(hid,name,status){
    name=String(name||'').trim();if(!name)return '';const h=hobby(hid);if(!h)return '';
    const ex=targets(hid).find(t=>norm(t.name)===norm(name));if(ex)return ex.id;
    status=ORD.includes(status)?status:'want';
    if(h.books){
      const B=books(),id='book_'+Date.now();
      const st={want:'읽고싶어',doing:'읽고있어',done:'완독'}[status];
      B.push({id,title:name,author:'',publisher:'',coverUrl:'',isbn:'',status:st,format:'',source:'',ownership:'',startDate:status==='doing'?today():'',finishDate:status==='done'?today():'',genre:'',detail:'',rating:'',highlight:'',memo:'',readingHistory:[]});
      saveBooks(B);try{renderBooks();}catch(e){}return 'b:'+id;}
    const v=tAll();(v.by[hid]=v.by[hid]||[]).push({id:nid(),name,status,at:new Date().toISOString()});W(TK,v);
    return v.by[hid][v.by[hid].length-1].id;
  }
  function setStatus(hid,tid,status){
    if(!ORD.includes(status))return;
    if(tid.startsWith('b:')){
      const B=books(),b=B.find(x=>x.id===tid.slice(2));if(!b)return;
      if(status==='doing'){if(b.status!=='읽고있어'){try{startBookReading(b.id);}catch(e){b.status='읽고있어';saveBooks(B);}}return;}
      const hist=(()=>{try{return ensureBookReadingHistory(b);}catch(e){return b.readingHistory=b.readingHistory||[];}})();
      if(status==='done'){const act=[...hist].reverse().find(r=>r&&r.status==='읽고있어'&&!r.finishDate);
        if(act){act.finishDate=today();act.status='완독';}else hist.push({startDate:b.startDate||'',finishDate:today(),status:'완독'});
        b.status='완독';b.finishDate=today();}
      else b.status='읽고싶어';
      saveBooks(B);try{renderBooks();}catch(e){}return;}
    const v=tAll(),t=(v.by[hid]||[]).find(x=>x.id===tid);if(!t)return;t.status=status;W(TK,v);
  }
  function renameTarget(hid,tid,name){name=String(name||'').trim();if(!name)return;
    if(tid.startsWith('b:')){const B=books(),b=B.find(x=>x.id===tid.slice(2));if(b){b.title=name;saveBooks(B);}return;}
    const v=tAll(),t=(v.by[hid]||[]).find(x=>x.id===tid);if(t){t.name=name;W(TK,v);}}
  function delTarget(hid,tid){if(tid.startsWith('b:'))return;const v=tAll();v.by[hid]=(v.by[hid]||[]).filter(x=>x.id!==tid);W(TK,v);
    const L=lAll();Object.keys(L.links).forEach(s=>{if(L.links[s].tg===tid)delete L.links[s];});W(LK,L);}

  /* ---------- 기록 모으기 ---------- */
  const lAll=()=>{const v=J(LK,null);return v&&v.links?v:{v:1,links:{}};};
  /* 메모 기록의 제목 칸 (예전 '제목 칸으로 작품이 모이는' 방식 이어받기) */
  function titleOfMemo(h,rid,text){
    let t=null;try{t=tplGet(rid);}catch(e){}if(!t||!Array.isArray(t.fields))return '';
    const ls=t.fields.map(f=>String(f&&f.label||'').trim());let key='';
    if(h&&h.col&&!String(h.col).startsWith('__')&&ls.includes(h.col))key=h.col;
    if(!key)for(const n of ['제목','작품','세부 내용'])if(ls.includes(n)){key=n;break;}
    if(!key)return '';const i=ls.indexOf(key);let v;try{v=tplParse(t,text)[i];}catch(e){v='';}
    return String(Array.isArray(v)?v[0]||'':v||'').trim();
  }
  function memoText(rid,text){try{const t=tplGet(rid);if(t&&t.m){const f=mtFormat(t,text);return [f.left,f.right].filter(Boolean).join(' | ')||text;}}catch(e){}return text;}
  const hmOf=x=>{if(!x)return '';if(/^\d{1,2}:\d{2}$/.test(String(x)))return String(x).padStart(5,'0');const d=new Date(x);return isNaN(d)?'':`${pad(d.getHours())}:${pad(d.getMinutes())}`;};
  /* 한 항목 · 하루의 기록 (각 기록창과 같은 순서) */
  function itemRecs(h,r,k,log){
    const out=[],kind=kindOfItem(r),rid=r.id,seen={};
    const P=(sig,o)=>{seen[sig]=(seen[sig]||0)+1;out.push(Object.assign({sig:seen[sig]>1?sig+'#'+seen[sig]:sig,k,rid,kind,name:r.name},o));};
    try{
      if(kind==='train'){(window.lgTrainLog?lgTrainLog.get(k,'rt:'+rid):[]).forEach(x=>P('tl|'+x.id,{txt:lgTrainLog.summary(x)||x.formName||'',min:r1((Number(x.data&&x.data.sec)||0)/60),at:x.at||''}));return out;}
      if(kind==='time'){(window.lgFreeSess?lgFreeSess.get(k,rid):[]).forEach(s=>P('fs|'+rid+'|'+k+'|'+s.id,{sess:s.id,min:r1(s.min),start:s.start||'',end:s.end||'',at:s.at||'',work:s.work||'',wt:s.wt||'',memo:s.memo||''}));return out;}
      if(kind==='range'){(window.lgRanges?lgRanges.get('rt',rid,k):[]).forEach(x=>P('rg|'+rid+'|'+k+'|'+x.start+'-'+x.end,{start:x.start,end:x.end,min:span(x.start,x.end)||Number(x.minutes)||0,at:''}));return out;}
      if(kind==='num'){(window.lgNumMulti?lgNumMulti.list(k,'rl_'+rid):[]).forEach(x=>P('nm|'+rid+'|'+k+'|'+(x.at||('v'+x.v)),{val:Number(x.v),unit:r.ltUnit||'',at:x.at||''}));return out;}
      if(kind==='mood'){oneOffLogsOn(k,'rl_'+rid).forEach(o=>P('md|'+rid+'|'+k+'|'+(o.x.at||o.x.time||('v'+o.x.value)),{level:Number(o.x.value)||0,memo:o.x.memo||'',at:o.x.at||o.x.time||'',oi:o.i}));return out;}
      if(kind==='memo'){freeLogEntries(log).forEach(t=>P('mm|'+rid+'|'+k+'|'+h32(t),{txt:t,at:log&&log.loggedAt||'',title:titleOfMemo(h,rid,t)}));return out;}
      if(log&&(log.completed||log.value!=null))P('ck|'+rid+'|'+k,{at:log.loggedAt||''});
    }catch(e){console.warn(e);}
    return out;
  }
  function rawRecs(h){
    const out=[],R=rts(),L=(()=>{try{return loadLifeLogs();}catch(e){return {};}})(),ft=new Set(h.ft||[]);
    Object.keys(L).sort().forEach(k=>(Array.isArray(L[k])?L[k]:[]).forEach(log=>{
      if(!log||!ft.has(log.routineId))return;
      try{if(typeof calendarRoutineLogIsRecorded==='function'&&!calendarRoutineLogIsRecorded(log))return;}catch(e){}
      const r=R.find(x=>x.id===log.routineId);if(!r)return;out.push(...itemRecs(h,r,k,log));
    }));
    return out;
  }
  /* 연결 읽기 + 서명이 바뀐 연결 다시 붙이기 */
  function attach(h,list,write){
    const L=lAll(),T=targets(h.id),byName=new Map(T.map(t=>[norm(t.name),t.id])),has=new Set(list.map(x=>x.sig));
    const orphans=Object.keys(L.links).filter(s=>!has.has(s)&&L.links[s]&&(h.ft||[]).includes(L.links[s].rid));
    let ch=false;
    /* 다시 붙이기는 지난번에 없던 기록(새로 생기거나 바뀐 기록)에만 · 갈 곳이 없으면 그 기록은 지워진 것 → 연결도 지움 */
    L.known=L.known||{};
    const sigsOf=rid=>list.filter(x=>x.rid===rid&&x.kind!=='time').map(x=>x.sig);
    if(orphans.length){
      const used=new Set();
      const freshOf=rid=>{const kn=L.known[rid];if(!kn)return [];const ks=new Set(kn);return list.filter(x=>x.rid===rid&&x.kind!=='time'&&!ks.has(x.sig)&&!L.links[x.sig]&&!used.has(x.sig));};
      orphans.forEach(s=>{const o=L.links[s];const pool=freshOf(o.rid);let hit=null;
        if(o.at)hit=pool.find(x=>x.at&&x.at===o.at&&x.kind!=='memo'); /* 같은 시각에 남긴 기록 (내용 수정 · 날짜 이동) */
        if(!hit&&o.c)hit=pool.filter(x=>cont(x)===o.c).sort((a,b)=>Math.abs(dd(a.k,o.k))-Math.abs(dd(b.k,o.k)))[0]; /* 같은 내용 · 다른 날 (날짜 이동) */
        /* 내용만 바뀐 기록은 기록창에서 고친 기록을 알고 있을 때만 옮김(onClose) — 지우고 새로 쓴 기록과 구별할 수 없어서 */
        if(hit){used.add(hit.sig);L.links[hit.sig]=Object.assign({},o,{k:hit.k,at:hit.at||o.at,c:cont(hit)});}
        delete L.links[s];ch=true;});
    }
    const linkedR=new Set(Object.values(L.links).map(l=>l.rid));
    (h.ft||[]).forEach(rid=>{if(linkedR.has(rid)){const nv=sigsOf(rid).sort();if(JSON.stringify(nv)!==JSON.stringify(L.known[rid]||null)){L.known[rid]=nv;ch=true;}}else if(L.known[rid]){delete L.known[rid];ch=true;}});
    if(L.days){delete L.days;ch=true;}
    if(ch&&write!==false)W(LK,L);
    list.forEach(x=>{
      if(x.kind==='time'){x.tg=canon(h.id,x.work);x.tgName=tName(x.tg,x.wt);return;}
      const l=L.links[x.sig];if(l){x.tg=l.tg||'';x.explicit=true;}
      else if(x.kind==='memo'&&x.title){x.tg=byName.get(norm(x.title))||'';x.implicit=!!x.tg;}
      else x.tg='';
      x.tgName=x.tg?tName(x.tg):'';
    });
    return list;
  }
  const dd=(a,b)=>{try{return (parseDateKeyLocal(a)-parseDateKeyLocal(b))/864e5;}catch(e){return 0;}};
  const cont=x=>x.kind==='memo'?'m:'+h32(x.txt):x.kind==='range'?'r:'+x.start+'-'+x.end:x.kind==='num'?'n:'+x.val:x.kind==='mood'?'d:'+x.level+':'+h32(x.memo||''):x.kind==='check'?'c':x.kind==='train'?'t:'+x.sig:'';
  function recs(h,write){if(typeof h==='string')h=hobby(h);if(!h)return [];return attach(h,rawRecs(h),write);}

  /* 대상 바꾸기 */
  function setTarget(rec,tid){
    tid=tid||'';const h=hobbyOfItem(rec.rid);
    if(rec.kind==='time'){
      const list=(lgFreeSess.get(rec.k,rec.rid)||[]).map(s=>Object.assign({},s));
      const i=list.findIndex(s=>s.id===rec.sess);if(i<0)return false;
      list[i].work=tid;list[i].wt=tid?tName(tid):'';
      /* 예전(저장 전) 기록 id는 o0 처럼 순서라서, 저장할 때 바뀌지 않는 id로 */
      list.forEach(s=>{if(/^o(\d+|_rest)$/.test(String(s.id)))s.id='s'+h32(rec.rid+rec.k+s.id+(s.at||''))+Math.random().toString(36).slice(2,5);});
      lgFreeSess.set(rec.k,rec.rid,list);
    }else{
      const L=lAll();
      if(tid)L.links[rec.sig]={tg:tid,rid:rec.rid,k:rec.k,at:rec.at||'',c:cont(rec),kind:rec.kind};
      else if(rec.implicit)L.links[rec.sig]={tg:'',rid:rec.rid,k:rec.k,at:rec.at||'',c:cont(rec),kind:rec.kind}; /* 제목 칸 자동 연결을 끔 */
      else delete L.links[rec.sig];
      if(h){L.known=L.known||{};L.known[rec.rid]=rawRecs(h).filter(x=>x.rid===rec.rid&&x.kind!=='time').map(x=>x.sig).sort();}
      W(LK,L);
    }
    if(tid&&h&&rec.kind!=='memo')autoDoing(h.id,tid);
    return true;
  }
  /* 하고 싶은 → 진행 중 (메모 기록은 제외 · 완료는 자동으로 안 바꿈) */
  function autoDoing(hid,tid){const t=targets(hid).find(x=>x.id===canon(hid,tid));if(t&&t.status==='want')setStatus(hid,t.id,'doing');}

  /* ---------- 이전 (한 번만): 예전 작품 · 쉬는 중 · 제목 칸 작품 ---------- */
  function migrate(){
    const v=tAll();v.mig=v.mig||{};v.wmap=v.wmap||{};let ch=false;
    if(!v.mig.works){const w=J(WK,{})||{};
      Object.keys(w).forEach(hid=>{const h=hobby(hid);if(!h||h.books)return;Object.keys(w[hid]||{}).forEach(key=>{const x=w[hid][key];if(!x||!x.title)return;
        const list=v.by[hid]=v.by[hid]||[];let t=list.find(y=>norm(y.name)===norm(x.title));
        if(!t){t={id:nid(),name:String(x.title).trim(),status:WK2[x.status||'']||'doing',at:new Date().toISOString(),from:'works'};list.push(t);}
        (v.wmap[hid]=v.wmap[hid]||{})[key]=t.id;});});
      v.mig.works=1;ch=true;}
    if(!v.mig.titles){
      hobbies().forEach(h=>{if(h.books)return;const last=new Map();
        rawRecs(h).forEach(x=>{if(x.kind!=='memo'||!x.title)return;const n=norm(x.title);const o=last.get(n);if(!o||x.k>o.k)last.set(n,{k:x.k,name:x.title});});
        last.forEach((o,n)=>{const list=v.by[h.id]=v.by[h.id]||[];if(list.some(y=>norm(y.name)===n))return;
          list.push({id:nid(),name:o.name,status:'doing',at:new Date().toISOString(),from:'titles'});});});
      v.mig.titles=1;ch=true;}
    if(ch)W(TK,v);
  }

  /* ---------- 누적 ---------- */
  const WD='일월화수목금토';
  const weekStart=()=>{const d=new Date();d.setHours(0,0,0,0);const w=(d.getDay()+6)%7;d.setDate(d.getDate()-w);return getLocalDateKey(d);};
  function acc(list){
    const a={days:new Set(),count:0,last:'',units:{},min:0,moods:{},memos:[],train:0,checks:0,checkLast:''};
    list.forEach(x=>{
      a.days.add(x.k);if(x.kind!=='memo'&&x.kind!=='ql'){a.count++;if(x.k>a.last)a.last=x.k;}
      if(x.kind==='check'){a.checks++;if(x.k>a.checkLast)a.checkLast=x.k;}
      else if(x.kind==='num'){const u=x.unit||'';a.units[u]=r1((a.units[u]||0)+(Number(x.val)||0));}
      else if(x.kind==='mood'){const m=a.moods[x.rid]=a.moods[x.rid]||{name:x.name,n:0,sum:0,last:0,lk:'',la:''};m.n++;m.sum+=x.level;const key=x.k+'|'+(x.at||'');if(!m.lk||key>=m.lk+'|'+m.la){m.last=x.level;m.lk=x.k;m.la=x.at||'';}}
      else if(x.kind==='time'||x.kind==='range'){a.min+=Number(x.min)||0;}
      else if(x.kind==='memo')a.memos.push(x);
      else if(x.kind==='train'){a.train++;a.min+=Number(x.min)||0;}
    });
    a.min=r1(a.min);a.nDays=a.days.size;
    a.moodList=Object.values(a.moods).map(m=>({name:m.name,last:m.last,avg:Math.round(m.sum/m.n*10)/10,n:m.n}));
    return a;
  }
  const md2=k=>{try{const d=parseDateKeyLocal(k);return `${d.getMonth()+1}/${d.getDate()}`;}catch(e){return k;}};
  const fmtN=n=>{try{return formatDailyCareNumber(n);}catch(e){return String(n);}};
  const durT=m=>{m=Math.round(Number(m)||0);try{return formatDurationMin(m);}catch(e){return m+'분';}}; /* 분 단위로 */
  /* 누적 줄: [이름, 값] */
  function accLines(a){
    const L=[];
    if(a.min>0)L.push(['시간',durT(a.min)]);
    if(a.checks)L.push(['한 번',`${a.checks}번 · 마지막 ${md2(a.checkLast)}`]);
    Object.keys(a.units).forEach(u=>L.push([u?'합계':'수치',`${fmtN(a.units[u])}${u}`]));
    a.moodList.forEach(m=>L.push([m.name,`최근 ${MOOD_LABELS[m.last]||m.last} · 평균 ${m.avg}`]));
    if(a.train)L.push(['훈련',`${a.train}번`]);
    return L;
  }
  function accShort(a){
    const p=[];if(a.nDays)p.push(`${a.nDays}일`);if(a.min>0)p.push(durT(a.min));
    if(a.checks&&!a.min)p.push(`${a.checks}번`);Object.keys(a.units).forEach(u=>p.push(`${fmtN(a.units[u])}${u}`));
    a.moodList.forEach(m=>p.push(`평균 ${m.avg}`));
    const lk=[...a.days].sort().pop();if(lk)p.push(md2(lk));return p.join(' · ');
  }
  function recTxt(x){
    if(x.kind==='time')return [durT(x.min),x.start&&x.end?`${x.start}~${x.end}`:''].filter(Boolean).join(' · ');
    if(x.kind==='range')return `${x.start}~${x.end} · ${durT(x.min)}`; /* 최근 기록: 원래 구간 그대로 */
    if(x.kind==='num')return `${fmtN(x.val)}${x.unit||''}`;
    if(x.kind==='mood')return [MOOD_LABELS[x.level]||'',x.memo].filter(Boolean).join(' · ');
    if(x.kind==='memo')return memoText(x.rid,x.txt);
    if(x.kind==='check')return '했어요';
    return x.txt||'';
  }

  /* ---------- 대상 고르기: 칩 · 검색 선택창 ---------- */
  /* 칩: 진행 중 + 최근 기록한 대상만 (나머지는 찾기) */
  function chipList(hid,cur){
    const T=targets(hid),rl=recs(hid,false).filter(x=>x.tg).sort((a,b)=>(a.k+(a.at||''))<(b.k+(b.at||''))?1:-1);
    const ids=[];const add=id=>{if(id&&!ids.includes(id)&&T.some(t=>t.id===id))ids.push(id);};
    if(cur)add(canon(hid,cur));
    T.filter(t=>t.status==='doing').forEach(t=>add(t.id));
    rl.forEach(x=>{if(ids.length<8)add(x.tg);});
    return {shown:ids.slice(0,Math.max(8,cur?1:0)).map(id=>T.find(t=>t.id===id)),more:T.length>ids.length,all:T};
  }
  const kindWord=h=>h&&h.books?'책':'대상';
  /* 기록창 안 칩 줄 (lgWkRow 모양 그대로) */
  function chipRowHTML(hid,cur){
    const h=hobby(hid),c=chipList(hid,cur),cc=canon(hid,cur||'');
    return `<div class="lgWkT">어떤 ${kindWord(h)}? <small class="lgHbOpt">선택</small></div><div class="lgWkL">${c.shown.map(t=>`<button type="button" class="lgWk${cc===t.id?' on':''}" data-hbt="${E(t.id)}">${E(t.name)}</button>`).join('')}`
      +`<button type="button" class="lgWk lgHbFind" data-hbfind="1">${c.more?`${kindWord(h)} 찾기 · 전체 ${c.all.length}`:'＋ 새 '+kindWord(h)}</button>`
      +`<button type="button" class="lgWk${cc?'':' on'}" data-hbt="">${kindWord(h)} 없이</button></div>`;
  }
  /* 칩 줄 동작: onPick(tid) */
  function bindRow(box,hid,getCur,onPick){
    box.onclick=e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;e.preventDefault();e.stopPropagation();
      if(b.dataset.hbfind){pickSheet(hid,getCur(),tid=>{if(tid===null)return;onPick(tid);box.innerHTML=chipRowHTML(hid,tid);});return;}
      if('hbt' in b.dataset){onPick(b.dataset.hbt);box.querySelectorAll('.lgWk').forEach(x=>x.classList.toggle('on',x===b));}};
  }
  /* 검색 선택창: cb(tid | '' 없이 | null 닫기) */
  function pickSheet(hid,cur,cb){
    const h=hobby(hid);if(!h)return;let s=document.getElementById('lgHbPick');
    if(!s){s=document.createElement('div');s.id='lgHbPick';s.className='routineActionOverlay hide';document.body.appendChild(s);}
    const cc=canon(hid,cur||'');let q='';
    const draw=()=>{const T=targets(hid),qq=norm(q),hit=T.filter(t=>!qq||norm(t.name).includes(qq));
      const grp=ORD.map(st=>{const l=hit.filter(t=>t.status===st);return l.length?`<div class="lgHbGrp">${LAB[st]} ${l.length}</div>`+l.map(t=>`<button type="button" class="lgHbIt${t.id===cc?' on':''}" data-hbt="${E(t.id)}">${E(t.name)}</button>`).join(''):'';}).join('');
      const exact=T.some(t=>norm(t.name)===qq);
      s.querySelector('.lgHbList').innerHTML=(qq&&!exact?`<button type="button" class="lgHbIt lgHbNew" data-hbnew="1">＋ '${E(q.trim())}' 새 ${kindWord(h)}로 추가</button>`:'')+(grp||`<div class="lgHbNone">${qq?'찾는 '+kindWord(h)+'이 없어요':'아직 '+kindWord(h)+'이 없어요 · 이름을 적어 추가해요'}</div>`);};
    s.innerHTML=`<div class="routineInputCard lgHbPickCard" role="dialog" aria-modal="true"><div class="routineActionTitle">${E(h.name)} · ${kindWord(h)} 고르기</div>
      <input type="search" class="routineInputText lgHbQ" placeholder="이름으로 찾기 · 새 ${kindWord(h)} 이름" autocomplete="off">
      <div class="lgHbList"></div>
      <div class="routineInputActions"><button type="button" data-hbx="none">${kindWord(h)} 없이</button><button type="button" data-hbx="close">닫기</button></div></div>`;
    const done=v=>{s.classList.add('hide');s.onclick=null;cb(v);};
    s.querySelector('.lgHbQ').oninput=e=>{q=e.target.value;draw();};
    s.onclick=e=>{if(e.target===s){done(null);return;}const b=e.target.closest&&e.target.closest('button');if(!b)return;
      if(b.dataset.hbx==='close'){done(null);return;}if(b.dataset.hbx==='none'){done('');return;}
      if(b.dataset.hbnew){const id=addTarget(hid,q,'want');if(id)done(id);return;}
      if('hbt' in b.dataset)done(b.dataset.hbt);};
    draw();s.classList.remove('hide');setTimeout(()=>{try{s.querySelector('.lgHbQ').focus();}catch(e){}},120);
  }

  /* ---------- 기록창에 칩 넣기 (구간 · 메모 · 수치 · 단계) — 시간 기록은 freetime.js 칩 ---------- */
  let LAST=null; /* 마지막으로 누른 항목 · 날짜 · 기록 상자 번호 */
  document.addEventListener('click',e=>{
    const el=e.target&&e.target.closest&&e.target.closest('[onclick]');if(el){const oc=el.getAttribute('onclick')||'';
      let m=/handleRoutineRowTap\([^,]*,\s*'([^']+)'\)/.exec(oc);if(m)LAST={rid:m[1],k:(()=>{try{return lifeLogKey();}catch(x){return today();}})(),i:null,t:Date.now()};
      m=/tdsEditFree\('([^']+)','([^']+)'\)/.exec(oc);if(m)LAST={rid:m[2],k:m[1],i:null,t:Date.now()};}
    const b=e.target&&e.target.closest&&e.target.closest('#routineActionButtons .rasSumBtn');
    if(b&&LAST){const all=[...document.querySelectorAll('#routineActionButtons .rasSumBtn')];LAST.i=all.indexOf(b);}
  },true);
  let P=null; /* 열린 기록창 {rid,k,kind,hid,before:Set,edit:sig,tg,changed,saved,el} */
  const MODALS=['routineInputSheet','dailyCareNumericModal','oneOffLogModal'];
  function ctxOf(id){
    try{
      if(id==='routineInputSheet'){const c=typeof routineInputContext!=='undefined'?routineInputContext:null;if(!c||!c.id)return null;
        if(c.mode!=='range'&&c.mode!=='free'&&c.mode!=='time')return null;
        return {rid:c.id,k:c.dateKey||lifeLogKey(),ei:c.entryIndex!=null?c.entryIndex:(c.rangeIndex!=null?c.rangeIndex:(c.idx!=null?c.idx:null)),mode:c.mode};}
      if(id==='dailyCareNumericModal'){const d=typeof dailyCareNumericPopupId!=='undefined'?dailyCareNumericPopupId:null;if(!d||!String(d).startsWith('rl_'))return null;return {rid:String(d).slice(3),k:activeDateKey||lifeLogKey()};}
      if(id==='oneOffLogModal'){const c=typeof olCtx!=='undefined'?olCtx:null;if(!c||!String(c.defId||'').startsWith('rl_'))return null;return {rid:c.defId.slice(3),k:c.k||lifeLogKey(),oi:c.idx};}
    }catch(e){}return null;
  }
  function onOpen(mid){
    const m=document.getElementById(mid);const c=ctxOf(mid);if(!c||!m)return;
    const r=rts().find(x=>x.id===c.rid);if(!r||r.block!=='free')return;const h=hobbyOfItem(r.id);if(!h)return;
    const kind=kindOfItem(r);if(!['range','memo','num','mood','time'].includes(kind))return;
    if(kind==='time'){if(c.mode!=='time')return;if(m.querySelector('.lgWkRow:not(.lgHbRow)'))return;} /* 시간: freetime 칩이 없을 때(첫 기록 직접 입력)만 */
    const mine=recs(h,true).filter(x=>x.rid===r.id&&x.k===c.k); /* 그사이 지운 기록의 연결은 여기서 정리 */
    let edit=null;
    if(kind==='mood'&&c.oi!=null)edit=mine.find(x=>x.oi===c.oi)||null;
    else if(c.ei!=null&&kind!=='time')edit=mine[c.ei]||null;
    else if(LAST&&LAST.rid===r.id&&LAST.k===c.k&&LAST.i!=null&&Date.now()-LAST.t<120000)edit=mine[LAST.i]||null;
    else if(kind==='num'&&mine.length){const inp=document.getElementById('dailyCareNumericPopupInput');const hit=inp&&inp.value!==''?mine.filter(x=>Number(x.val)===Number(inp.value)):[];if(hit.length)edit=hit[hit.length-1];} /* 수치 고치기 창: 지금 값과 같은 기록 */
    if(LAST)LAST.i=null;
    P={mid,rid:r.id,k:c.k,kind,hid:h.id,before:new Set(mine.map(x=>x.sig)),edit:edit&&edit.sig,tg:edit?edit.tg:'',changed:false,saved:false};
    const card=m.querySelector('.routineInputCard,.lifeSheet')||m;card.querySelectorAll('.lgHbRow').forEach(x=>x.remove());
    const box=document.createElement('div');box.className='lgWkRow lgHbRow';
    const acts=card.querySelector('.routineInputActions,.lifeActions,.lgGpAct,.modalActions');
    if(acts&&acts.parentElement)acts.parentElement.insertBefore(box,acts);else card.appendChild(box);
    box.innerHTML=chipRowHTML(h.id,P.tg);
    bindRow(box,h.id,()=>P&&P.tg,tid=>{if(!P)return;P.tg=tid;P.changed=true;});
  }
  function onClose(){
    const p=P;P=null;if(!p||!p.saved)return;
    setTimeout(()=>{try{
      const h=hobby(p.hid);if(!h)return;
      /* 고친 기록: 서명이 바뀌었으면 연결을 새 서명으로 옮김 */
      if(p.edit){const raw=rawRecs(h).filter(x=>x.rid===p.rid&&x.k===p.k);
        if(!raw.some(x=>x.sig===p.edit)){const nw=raw.filter(x=>!p.before.has(x.sig));const L=lAll();
          if(nw.length===1&&L.links[p.edit]){const o=L.links[p.edit];delete L.links[p.edit];L.links[nw[0].sig]=Object.assign({},o,{k:nw[0].k,at:nw[0].at||o.at,c:cont(nw[0])});
            L.known=L.known||{};L.known[p.rid]=rawRecs(h).filter(x=>x.rid===p.rid&&x.kind!=='time').map(x=>x.sig).sort();W(LK,L);}}}
      const mine=recs(h,true).filter(x=>x.rid===p.rid&&x.k===p.k);
      const fresh=mine.filter(x=>!p.before.has(x.sig));let tgt=[];
      if(p.edit){const still=mine.find(x=>x.sig===p.edit);if(still)tgt=[still];else if(fresh.length===1)tgt=fresh;}
      if(!p.edit||!tgt.length)tgt=tgt.concat(fresh.filter(x=>!tgt.includes(x)));
      if(!p.edit&&!p.changed)return; /* 새 기록 · 대상 안 고름: 취미에만 */
      if(p.edit&&!p.changed)return;
      tgt.forEach(x=>setTarget(x,p.tg));
    }catch(e){console.warn(e);}},120);
  }
  /* 저장 버튼을 눌렀는지 */
  document.addEventListener('click',e=>{if(!P)return;const b=e.target&&e.target.closest&&e.target.closest('button');if(!b)return;
    const m=document.getElementById(P.mid);if(!m||!m.contains(b)||b.closest('.lgHbRow'))return;
    if(b.classList.contains('primary')||b.classList.contains('lifeSave')||/저장|기록|확인/.test(b.textContent||''))P.saved=true;},true);
  function watch(){
    MODALS.forEach(mid=>{const m=document.getElementById(mid);if(!m||m.__lgHb)return;m.__lgHb=1;let was=!m.classList.contains('hide');
      new MutationObserver(()=>{const now=!m.classList.contains('hide');if(now&&!was)setTimeout(()=>onOpen(mid),mid==='routineInputSheet'?280:40);if(!now&&was&&P&&P.mid===mid)onClose();was=now;}).observe(m,{attributes:true,attributeFilter:['class']});});
  }
  watch();setTimeout(watch,800);

  /* ---------- 시간 기록 (freetime.js에서 부름) ---------- */
  function workList(rid){
    const h=hobbyOfItem(rid);const r=rts().find(x=>x.id===rid);if(!h&&!isRead(r))return null;
    if(!h)return null;
    migrate();
    const c=chipList(h.id,'');
    if(!targets(h.id).length)return {kind:kindWord(h),none:kindWord(h)+' 없이',hid:h.id,list:[],more:false,total:0};
    return {kind:kindWord(h),none:kindWord(h)+' 없이',hid:h.id,list:c.shown.map(t=>({id:t.id,title:t.name,sub:t.status==='doing'?'':LAB[t.status]})),more:c.more,total:c.all.length};
  }
  /* 세션 저장 뒤: 하고 싶은 → 진행 중 */
  function onSessions(k,rid,list){const h=hobbyOfItem(rid);if(!h)return;(list||[]).forEach(s=>{if(s&&s.work)autoDoing(h.id,s.work);});}

  /* ---------- 취미 상세 화면 (하나로) ---------- */
  const UI={hid:null,open:{want:false,done:false},n:30};
  function curHid(){const b=document.querySelector('#viewHobby .hbChips .hbChip.on');const m=b&&/hbPick\('([^']+)'\)/.exec(b.getAttribute('onclick')||'');return m?m[1]:null;}
  function qlRecs(h){
    const out=[];const ql=new Set(h.ql||[]);if(!ql.size)return out;
    try{const D=loadOneOffDefinitions(),O=loadOneOffLogs();Object.keys(O).forEach(k=>(Array.isArray(O[k])?O[k]:[]).forEach(x=>{if(!x||!ql.has(x.defId))return;const d=D.find(z=>z.id===x.defId);
      out.push({sig:'ql|'+k+'|'+(x.at||x.time||''),k,kind:'ql',name:d?d.name:'',txt:oneOffLogText(x,d)||'기록함',at:x.at||x.time||''});}));}catch(e){}
    try{const D=loadOneOffDefinitions();if(window.lgTrainLog)D.filter(d=>ql.has(d.id)&&lgTrainLog.isTr(d)).forEach(d=>Object.entries(lgTrainLog.all()).forEach(([k,rs])=>(rs||[]).forEach(x=>{if(x&&x.itemKey==='ql:'+d.id)out.push({sig:'qt|'+x.id,k,kind:'ql',name:d.name,txt:lgTrainLog.summary(x)||x.formName||'',at:x.at||''});})));
      const sd=D.find(d=>ql.has(d.id)&&d.type==='static'&&!(window.lgTrainLog&&lgTrainLog.isTr(d)));
      if(sd){const S2=J(ST_LOG_KEY,{})||{};Object.keys(S2).forEach(k=>(Array.isArray(S2[k])?S2[k]:[]).forEach(x=>{let t='';try{t=stSessionLine(x);}catch(e){}if(t)out.push({sig:'qs|'+k+'|'+(x.at||''),k,kind:'ql',name:sd.name,txt:t,at:x.at||''});}));}}catch(e){}
    return out;
  }
  function render(){
    const v=document.getElementById('viewHobby');if(!v)return;const hid=curHid();const h=hobby(hid);if(!h)return;
    migrate();
    const all=recs(h,true),ws=weekStart(),wk=all.filter(x=>x.k>=ws),T=targets(h.id);
    const aW=acc(wk),aA=acc(all);
    const col=(t,a)=>`<div class="lgHbCol"><div class="lgHbColT">${t}</div><div class="hbRow"><span>기록한 날</span><b class="big">${a.nDays}일</b></div>${accLines(a).map(([l,x])=>`<div class="hbRow"><span>${E(l)}</span><b>${E(x)}</b></div>`).join('')}</div>`;
    const sum=`<div class="hbSum lgHbSum"><div class="hbSumHd"><b>${E(h.name)}</b><button type="button" class="hbDots" onclick="hbEdit('${E(h.id)}')" aria-label="취미 설정">⋯</button></div><div class="lgHbCols">${col('이번 주',aW)}${col('전체',aA)}</div></div>`;
    /* 대상: 상태별 */
    const byT=new Map();all.forEach(x=>{if(x.tg){const id=canon(h.id,x.tg);(byT.get(id)||byT.set(id,[]).get(id)).push(x);}});
    const LIM=5;
    const tg=ORD.map(st=>{let l=T.filter(t=>t.status===st);if(!l.length)return '';
      l=l.sort((a,b)=>{const la=(byT.get(a.id)||[]).map(x=>x.k).sort().pop()||'',lb=(byT.get(b.id)||[]).map(x=>x.k).sort().pop()||'';return la<lb?1:la>lb?-1:0;});
      const openAll=st==='doing'||UI.open[st],shown=openAll?l:l.slice(0,LIM);
      return `<div class="lgHbGrp">${LAB[st]} ${l.length}</div>`+shown.map(t=>{const a=acc(byT.get(t.id)||[]);
        return `<button type="button" class="lgHbT" data-hbt="${E(t.id)}"><span class="n">${E(t.name)}</span><span class="m">${E(accShort(a)||'기록 없음')}</span><span class="s s_${st}">${LAB[st]}</span></button>`;}).join('')
        +(l.length>shown.length?`<button type="button" class="lgHbMore" data-hbopen="${st}">${l.length-shown.length}개 더 보기</button>`:(st!=='doing'&&UI.open[st]&&l.length>LIM?`<button type="button" class="lgHbMore" data-hbopen="${st}">접기</button>`:''));}).join('');
    const tsec=`<div class="lgHbSec"><div class="lgHbSecT"><b>${kindWord(h)}</b><button type="button" class="hbLink" data-hbadd="1">＋ ${kindWord(h)} 추가</button></div>${tg||`<div class="hbNone">아직 ${kindWord(h)}이 없어요. 기록할 때 고르거나 여기서 추가해요.</div>`}</div>`;
    /* 최근 기록 */
    const rl=all.concat(qlRecs(h)).sort((a,b)=>(a.k+(a.at||''))<(b.k+(b.at||''))?1:-1);
    const multi=new Set(rl.map(x=>x.name)).size>1;
    const rows=rl.slice(0,UI.n).map((x,i)=>`<button type="button" class="hbTlRow lgHbRec" data-hbr="${i}"><span class="d">${E(md2(x.k))} (${WD[parseDateKeyLocal(x.k).getDay()]})</span><span class="t">${multi&&x.name?`<em>${E(x.name)}</em>`:''}${E(x.kind==='ql'?x.txt:recTxt(x))}${x.tgName&&!String(x.kind==='ql'?x.txt:recTxt(x)).includes(x.tgName)?`<i class="lgHbTag">${E(x.tgName)}</i>`:''}</span></button>`).join('');
    const rsec=`<div class="lgHbSec"><div class="lgHbSecT"><b>최근 기록</b><button type="button" class="hbLink" onclick="hbRecord('${E(h.id)}')">＋ 기록</button></div>${rows?`<div class="hbTl">${rows}</div>`:'<div class="hbNone">아직 기록이 없어요.</div>'}${rl.length>UI.n?'<button type="button" class="lgHbMore" data-hbmore="1">더 보기</button>':''}</div>`;
    [...v.children].forEach(c=>{if(!c.classList.contains('booksHead')&&!c.classList.contains('hbChips')&&c.id!=='viewBooks')c.remove();});
    const wrap=document.createElement('div');wrap.className='lgHbView';wrap.innerHTML=sum+tsec+rsec;wrap._rl=rl;
    const ch=v.querySelector('.hbChips');if(ch)ch.after(wrap);else v.appendChild(wrap);
    wrap.onclick=e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;
      if(b.dataset.hbopen){UI.open[b.dataset.hbopen]=!UI.open[b.dataset.hbopen];keep(render);return;}
      if(b.dataset.hbmore){UI.n+=30;keep(render);return;}
      if(b.dataset.hbadd){pickSheet(h.id,'',tid=>{if(tid)keep(render);});return;}
      if(b.dataset.hbt){tSheet(h,b.dataset.hbt);return;}
      if(b.dataset.hbr!=null){const x=wrap._rl[+b.dataset.hbr];if(!x)return;if(x.kind==='ql'){try{hbDay(x.k);}catch(er){}return;}recSheet(h,x);}};
  }
  const keep=fn=>{const y=window.scrollY;fn();window.scrollTo(0,y);};
  /* 대상 누르기: 상태 바꾸기 · 이름 · 지우기 */
  function tSheet(h,tid){
    const t=targets(h.id).find(x=>x.id===tid);if(!t)return;
    const used=recs(h,false).some(x=>x.tg&&canon(h.id,x.tg)===tid);
    const acts=ORD.filter(st=>st!==t.status).map(st=>({label:LAB[st]+'(으)로',run:()=>{setStatus(h.id,tid,st);keep(render);}}));
    acts.push({label:'이름 바꾸기',run:async()=>{let n='';try{n=await appPrompt('이름',t.name);}catch(e){}if(n&&n.trim()){renameTarget(h.id,tid,n);keep(render);}}});
    if(t.book)acts.push({label:'책 정보 열기',run:()=>{try{hbBookInfo(t.book);}catch(e){}}});
    else if(!used)acts.push({label:'지우기',kind:'danger',run:()=>{delTarget(h.id,tid);keep(render);}});
    showRoutineActionSheet(`${t.name} · ${LAB[t.status]}`,acts);
  }
  /* 기록 누르기: 대상 바꾸기 */
  function recSheet(h,x){
    pickSheet(h.id,x.tg,tid=>{if(tid===null)return;const cur=recs(h,true).find(y=>y.sig===x.sig)||x;setTarget(cur,tid);keep(render);});
  }
  if(typeof window.hbRender==='function'){const prev=window.hbRender;window.hbRender=function(){const r=prev.apply(this,arguments);try{render();}catch(e){console.warn(e);}return r;};}

  window.lgHobby={targets,addTarget,setStatus,renameTarget,delTarget,recs,setTarget,acc,accLines,recTxt,span,migrate,chipList,chipRowHTML,bindRow,pickSheet,workList,onSessions,tName,canon,hobbyOfItem,LAB,render,_P:()=>P};
})();
