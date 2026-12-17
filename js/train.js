/* ===== 1217 훈련 기록 1단계: 프리셋 (⑥ 목록 · ⑦ 편집 · ⑦-1 진행 미리보기)
   - 프리다이빙도 다른 운동과 같은 저장 위치(trainPresets_v1) · 같은 단계 설정
   - 프리셋마다 소리: 단계 이름 읽기 · 마지막 카운트다운(없음·3·5·10초) · 주기 알림(없음·30초·1분) · 끝나면 차임 3번 + 긴 진동
   - 처음 열 때 기본 프리셋을 만들고, 지금 쓰던 숨참기 설정(CO2 숨참기 시간 · O2 최대 · 내 테이블 · 카운트다운 · 알림)을 프리다이빙 프리셋으로 옮김
   - 진행 화면(⑧) · 기록 양식(⑨⑩) · 항목 편집 연결(①)은 다음 단계 ===== */
(function(){
  const PK='trainPresets_v1';
  const CATS=['근력','유산소','인터벌','요가 · 스트레칭','프리다이빙'];
  const CAT_COL={'근력':'#e0796b','유산소':'#4f8cf0','인터벌':'#e0a23b','요가 · 스트레칭':'#9a7fd1','프리다이빙':'#2a9ab0'};
  const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const J=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v;}catch(e){return d;}};
  const uid=()=>'tp'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
  const mmss=s=>{s=Math.max(0,Math.round(Number(s)||0));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;};
  const human=s=>{s=Math.round(Number(s)||0);const m=Math.floor(s/60),r=s%60;return m&&r?`${m}분 ${r}초`:m?`${m}분`:`${r}초`;};
  const st=(name,sec,kind,o)=>Object.assign({name,sec,kind},o||{});
  /* ---------- 기본 프리셋 ---------- */
  function seed(){
    let sp={};try{sp=typeof stPrefs==='function'?stPrefs():{};}catch(e){}
    const co2=Number(sp.co2Hold)||60,o2max=Number(sp.o2Max)||90,snd={read:true,cd:[3,5,10].includes(Number(sp.cd))?Number(sp.cd):3,per:[0,30,60].includes(Number(sp.per))?Number(sp.per):0};
    const L=[
      {cat:'근력',name:'세트 휴식',groups:[{sets:5,steps:[st('운동',0,'work',{open:true}),st('쉬기',90,'rest')]}]},
      {cat:'근력',name:'플랭크',groups:[{sets:5,steps:[st('버티기',45,'work'),st('쉬기',15,'rest')]}]},
      {cat:'유산소',name:'러닝 인터벌',groups:[{sets:6,steps:[st('달리기',60,'work'),st('걷기',120,'rest')]}]},
      {cat:'유산소',name:'걷기',groups:[{sets:1,steps:[st('걷기',1800,'work')]}]},
      {cat:'인터벌',name:'타바타',groups:[{sets:8,steps:[st('운동',20,'work'),st('쉬기',10,'rest')]}]},
      {cat:'인터벌',name:'HIIT 40/20',groups:[{sets:10,steps:[st('운동',40,'work'),st('쉬기',20,'rest')]}]},
      {cat:'인터벌',name:'EMOM',groups:[{sets:10,steps:[st('운동',60,'work')]}]},
      {cat:'요가 · 스트레칭',name:'스트레칭',groups:[{sets:10,steps:[st('동작',30,'work'),st('바꾸기',10,'rest')]}]},
      {cat:'요가 · 스트레칭',name:'박스 호흡',groups:[{sets:6,steps:[st('들이쉬기',4,'work'),st('멈추기',4,'rest'),st('내쉬기',4,'work'),st('멈추기',4,'rest')]}]},
      {cat:'프리다이빙',name:'CO2 테이블',form:'dive',sound:snd,groups:[{sets:8,steps:[st('준비호흡',120,'rest',{d:-15,min:15}),st('숨참기',co2,'work')]}]},
      {cat:'프리다이빙',name:'O2 테이블',form:'dive',sound:snd,groups:[{sets:Math.max(1,Math.floor((o2max-60)/15)+1),steps:[st('준비호흡',120,'rest'),st('숨참기',60,'work',{d:15})]}]},
      {cat:'프리다이빙',name:'숨참기',form:'dive',sound:snd,groups:[{sets:1,steps:[st('준비호흡',Number(sp.holdPrep)||120,'rest'),st('숨참기',0,'work',{open:true})]}]},
    ];
    /* 내 테이블 → 회마다 시간이 다른 단계 */
    try{(typeof stTables==='function'?stTables():[]).forEach(t=>{const rows=t.rows.map(r=>[Number(r[0])||0,Number(r[1])||0]);
      L.push({cat:'프리다이빙',name:t.name||'내 테이블',form:'dive',sound:snd,from:'staticTables:'+t.id,groups:[{sets:rows.length,steps:[st('준비호흡',rows[0][0],'rest',{list:rows.map(r=>r[0])}),st('숨참기',rows[0][1],'work',{list:rows.map(r=>r[1])})]}]});});}catch(e){}
    return L.map(p=>Object.assign({id:uid(),sound:{read:true,cd:3,per:0},form:''},p,{builtin:!p.from}));
  }
  function all(){let v=J(PK,null);if(!v||!Array.isArray(v.list)){v={list:seed(),open:''};try{localStorage.setItem(PK,JSON.stringify(v));}catch(e){}}return v;}
  function save(v){try{localStorage.setItem(PK,JSON.stringify(v));}catch(e){}}
  /* ---------- 펼치기: 세트 × 단계 → 진행 순서 ---------- */
  function stepSec(s,i){if(s.open)return 0;if(Array.isArray(s.list)&&s.list.length)return Number(s.list[Math.min(i,s.list.length-1)])||0;
    let v=(Number(s.sec)||0)+(Number(s.d)||0)*i;if(s.min!=null&&s.d<0)v=Math.max(Number(s.min)||0,v);if(s.max!=null&&s.d>0)v=Math.min(Number(s.max)||v,v);return Math.max(0,v);}
  function expand(p){const out=[];(p.groups||[]).forEach((g,gi)=>{const n=Math.max(1,Number(g.sets)||1);for(let i=0;i<n;i++)(g.steps||[]).forEach(s=>out.push({g:gi,set:i+1,sets:n,name:s.name||'단계',kind:s.kind||'work',open:!!s.open,sec:stepSec(s,i)}));});return out;}
  const total=p=>expand(p).reduce((t,x)=>t+(x.open?0:x.sec),0);
  const hasOpen=p=>expand(p).some(x=>x.open);
  function summary(p){const g=(p.groups||[])[0];if(!g)return '';
    const ss=(g.steps||[]).map(s=>`${s.name} ${s.open?'눌러서 끝':Array.isArray(s.list)?'회마다 다름':mmss(s.sec)}${s.d?` (세트마다 ${s.d>0?'+':'−'}${Math.abs(s.d)}초)`:''}`).join(' · ');
    return `${ss} · ${g.sets}세트${(p.groups||[]).length>1?` 외 ${p.groups.length-1}묶음`:''}`;}
  const totalTxt=p=>hasOpen(p)?(total(p)?`${mmss(total(p))}+`:'—'):mmss(total(p));
  window.lgTrain={all,save,expand,total,summary,CATS,CAT_COL};

  /* ---------- 창 ---------- */
  function sheet(){let s=document.getElementById('trSheet');
    if(!s){s=document.createElement('div');s.id='trSheet';s.className='routineActionOverlay hide';s.onclick=e=>{if(e.target===s)close();};document.body.appendChild(s);}
    return s;}
  function close(){const s=document.getElementById('trSheet');if(s){s.classList.add('hide');s.innerHTML='';}ED=null;}
  window.lgTrainClose=close;

  /* ⑥ 프리셋 목록: 분류별 묶음, 마지막에 쓴 분류만 펼침 */
  let OPEN=null;
  function list(){
    const v=all(),s=sheet();if(OPEN==null)OPEN=v.open||'근력';
    const cats=[...CATS,...[...new Set(v.list.map(p=>p.cat))].filter(c=>!CATS.includes(c))];
    const rows=cats.map(c=>{const ps=v.list.filter(p=>p.cat===c);if(!ps.length)return '';const on=OPEN===c,col=CAT_COL[c]||'#3f9c7c';
      return `<div class="trCat${on?' on':''}"><button type="button" class="trCatH" onclick="lgTrainCat('${E(c)}')"><i style="background:${col}"></i><b>${E(c)}</b><span>${on?'':E(ps.map(p=>p.name).join(' · '))}</span><em>${ps.length}</em><u>${on?'접기':'펼치기'}</u></button>
        ${on?ps.map(p=>`<div class="trRow"><button type="button" class="trRowMain" onclick="lgTrainPreview('${p.id}')"><b>${E(p.name)}</b><small>${E(summary(p))}</small></button><span class="trRowT">${totalTxt(p)}</span><button type="button" class="trRowEd" onclick="lgTrainEdit('${p.id}')" aria-label="${E(p.name)} 편집">편집</button></div>`).join(''):''}</div>`;}).join('');
    s.innerHTML=`<div class="routineInputCard hbCard trCard" role="dialog" aria-modal="true">
      <div class="routineActionTitle">어떤 훈련을 할까요?</div>
      <div class="trList">${rows}</div>
      <button type="button" class="trNew" onclick="lgTrainEdit('')">＋ 새 프리셋 만들기</button>
      <div class="trNote">프리셋을 누르면 진행 미리보기가 떠요. 진행 화면 · 기록은 다음 단계에서 연결해요.</div>
      <div class="routineInputActions trOne"><button type="button" onclick="lgTrainClose()">닫기</button></div>
    </div>`;
    s.classList.remove('hide');
  }
  window.lgTrainOpen=function(cat){if(cat)OPEN=cat;list();};
  window.lgTrainCat=function(c){OPEN=OPEN===c?'':c;const v=all();if(OPEN){v.open=OPEN;save(v);}list();};

  /* ⑦-1 진행 미리보기 */
  function previewHTML(p){const x=expand(p);let h='',set=-1,g=-1;
    x.forEach(r=>{if(r.g!==g||r.set!==set){if(set!==-1)h+='</div>';g=r.g;set=r.set;h+=`<div class="trPvSet"><b>${(p.groups||[]).length>1?`묶음 ${g+1} · `:''}세트 ${set}</b>`;}
      h+=`<span class="trPv ${r.kind}"><i></i>${E(r.name)}<em>${r.open?'눌러서 끝':mmss(r.sec)}</em></span>`;});
    if(set!==-1)h+='</div>';return h;}
  window.lgTrainPreview=function(id,draft){
    const p=draft||all().list.find(x=>x.id===id);if(!p)return;
    const n=(p.groups||[]).reduce((t,g)=>t+(Number(g.sets)||1),0);
    let m=document.getElementById('trPvModal');
    if(!m){m=document.createElement('div');m.id='trPvModal';m.className='routineActionOverlay hide';m.onclick=e=>{if(e.target===m)m.classList.add('hide');};document.body.appendChild(m);}
    m.innerHTML=`<div class="routineInputCard hbCard trCard" role="dialog" aria-modal="true">
      <div class="routineActionTitle">${E(p.name||'새 프리셋')}</div>
      <div class="trPvSum">${n}세트 · 총 ${totalTxt(p)}</div>
      <div class="trPvList">${previewHTML(p)}</div>
      <div class="routineInputActions trOne"><button type="button" class="primary" onclick="document.getElementById('trPvModal').classList.add('hide')">확인</button></div>
    </div>`;
    m.classList.remove('hide');
  };

  /* ⑦ 프리셋 편집: 묶음 · 단계 · 소리 */
  let ED=null;
  window.lgTrainEdit=function(id){
    const v=all(),p=id?v.list.find(x=>x.id===id):null;
    ED=p?JSON.parse(JSON.stringify(p)):{id:'',name:'',cat:OPEN||'근력',form:'',sound:{read:true,cd:3,per:0},groups:[{sets:3,steps:[st('운동',40,'work'),st('쉬기',20,'rest')]}]};
    ED.sound=Object.assign({read:true,cd:3,per:0},ED.sound||{});
    draw();
  };
  function secIn(gi,si,key,val){return `<span class="trTm"><input type="number" inputmode="numeric" min="0" max="99" value="${Math.floor(val/60)}" onchange="lgTrSec(${gi},${si},'${key}',this.value,'m')" aria-label="분">:<input type="number" inputmode="numeric" min="0" max="59" value="${String(val%60).padStart(2,'0')}" onchange="lgTrSec(${gi},${si},'${key}',this.value,'s')" aria-label="초"></span>`;}
  function draw(){
    const s=sheet(),y=(document.querySelector('#trSheet .hbCard')||{}).scrollTop||0,p=ED;
    const cats=[...new Set([...CATS,...all().list.map(x=>x.cat),p.cat])];
    const grp=p.groups.map((g,gi)=>`<div class="trGrp">
      <div class="trGrpH"><b>묶음 ${gi+1}</b>${p.groups.length>1?`<button type="button" class="trX" onclick="lgTrGrp(${gi},'del')">묶음 빼기</button>`:''}
        <span class="trSets">세트 <button type="button" onclick="lgTrGrp(${gi},-1)" aria-label="세트 빼기">−</button><em>${g.sets}</em><button type="button" onclick="lgTrGrp(${gi},1)" aria-label="세트 더하기">＋</button></span></div>
      ${g.steps.map((t,si)=>`<div class="trStep ${t.kind}">
        <div class="trStepR"><input type="text" class="trNm" value="${E(t.name)}" maxlength="12" placeholder="단계 이름" oninput="lgTrSet(${gi},${si},'name',this.value)">
          <select onchange="lgTrSet(${gi},${si},'kind',this.value)" aria-label="단계 종류"><option value="work" ${t.kind==='work'?'selected':''}>운동</option><option value="rest" ${t.kind==='rest'?'selected':''}>쉬기</option><option value="prep" ${t.kind==='prep'?'selected':''}>준비</option></select>
          <button type="button" class="trX" onclick="lgTrStep(${gi},${si},'del')" aria-label="단계 빼기">×</button></div>
        <div class="trStepR">${Array.isArray(t.list)?`<span class="trLst">회마다 다름 · ${t.list.map(mmss).join(' · ')}</span><button type="button" class="trLink" onclick="lgTrSet(${gi},${si},'list',null)">같은 시간으로</button>`
          :`<label class="trOpen"><input type="checkbox" ${t.open?'checked':''} onchange="lgTrSet(${gi},${si},'open',this.checked)"> 눌러서 끝내기</label>${t.open?'':`시간 ${secIn(gi,si,'sec',Number(t.sec)||0)}`}`}</div>
        ${t.open||Array.isArray(t.list)?'':`<div class="trStepR trSmall">세트마다 <select onchange="lgTrSet(${gi},${si},'d',Number(this.value))">${[-30,-15,-10,-5,0,5,10,15,30].map(d=>`<option value="${d}" ${Number(t.d||0)===d?'selected':''}>${d===0?'그대로':(d>0?'+':'−')+Math.abs(d)+'초'}</option>`).join('')}</select>${Number(t.d)<0?` 가장 짧게 ${secIn(gi,si,'min',Number(t.min)||0)}`:''}</div>`}
      </div>`).join('')}
      <button type="button" class="trAdd" onclick="lgTrStep(${gi},-1,'add')">＋ 단계 추가</button>
    </div>`).join('');
    const sd=p.sound;
    s.innerHTML=`<div class="routineInputCard hbCard trCard" role="dialog" aria-modal="true">
      <div class="routineActionTitle">${p.id?'프리셋 편집':'새 프리셋'}</div>
      <div class="hbF"><span>이름</span><input type="text" value="${E(p.name)}" maxlength="20" placeholder="예: CO2 테이블" oninput="lgTrV('name',this.value)"></div>
      <div class="hbF"><span>분류</span><select onchange="lgTrV('cat',this.value)">${cats.map(c=>`<option ${c===p.cat?'selected':''}>${E(c)}</option>`).join('')}</select></div>
      <div class="hbSec">단계</div>
      ${grp}
      <button type="button" class="trAdd" onclick="lgTrGrp(-1,'add')">＋ 묶음 추가 (예: 준비운동 · 본 훈련)</button>
      <div class="hbSec">소리 · 진동</div>
      <label class="hbTg"><span>단계가 바뀔 때 단계 이름 읽기</span><input type="checkbox" ${sd.read!==false?'checked':''} onchange="lgTrSnd('read',this.checked)"></label>
      <div class="hbF"><span>마지막 카운트다운</span><div class="trSeg">${[[0,'없음'],[3,'3초'],[5,'5초'],[10,'10초']].map(([v,l])=>`<button type="button" class="${Number(sd.cd)===v?'on':''}" onclick="lgTrSnd('cd',${v})">${l}</button>`).join('')}</div></div>
      <div class="hbF"><span>주기 알림</span><div class="trSeg">${[[0,'없음'],[30,'30초'],[60,'1분']].map(([v,l])=>`<button type="button" class="${Number(sd.per)===v?'on':''}" onclick="lgTrSnd('per',${v})">${l}</button>`).join('')}</div></div>
      <div class="hbF"><span>끝나면</span><em class="trFix">차임 3번 · 긴 진동</em></div>
      <button type="button" class="trPvBtn" onclick="lgTrainPreview('',lgTrainDraft())">진행 미리보기 · ${p.groups.reduce((t,g)=>t+g.sets,0)}세트 ${totalTxt(p)}</button>
      <div class="routineInputActions">${p.id?`<button type="button" class="hbDel" onclick="lgTrDel()">삭제</button>`:'<span></span>'}<button type="button" onclick="lgTrainOpen()">취소</button><button type="button" class="primary" onclick="lgTrSave()">저장</button></div>
    </div>`;
    s.classList.remove('hide');const c=document.querySelector('#trSheet .hbCard');if(c)c.scrollTop=y;
  }
  window.lgTrainDraft=()=>ED;
  window.lgTrV=(k,v)=>{if(!ED)return;ED[k]=v;if(k==='cat')draw();};
  window.lgTrSnd=(k,v)=>{if(!ED)return;ED.sound[k]=v;draw();};
  window.lgTrSet=(gi,si,k,v)=>{if(!ED)return;const t=ED.groups[gi].steps[si];
    if(k==='list'){delete t.list;}else if(v===null||v===undefined)delete t[k];else t[k]=v;
    if(k==='open'&&v){delete t.d;delete t.min;}
    if(k!=='name')draw();};
  window.lgTrSec=(gi,si,k,v,part)=>{if(!ED)return;const t=ED.groups[gi].steps[si];const cur=Number(t[k])||0;let m=Math.floor(cur/60),s=cur%60;
    v=Math.max(0,Math.round(Number(v)||0));if(part==='m')m=Math.min(99,v);else s=Math.min(59,v);t[k]=m*60+s;draw();};
  window.lgTrStep=(gi,si,op)=>{if(!ED)return;const g=ED.groups[gi];
    if(op==='add')g.steps.push(st('쉬기',30,'rest'));
    else if(op==='del'){if(g.steps.length<=1){try{appToast('단계는 하나 이상 있어야 해요');}catch(e){}return;}g.steps.splice(si,1);}
    draw();};
  window.lgTrGrp=(gi,op)=>{if(!ED)return;
    if(op==='add')ED.groups.push({sets:1,steps:[st('준비',60,'prep')]});
    else if(op==='del'){if(ED.groups.length<=1)return;ED.groups.splice(gi,1);}
    else{const g=ED.groups[gi];g.sets=Math.min(50,Math.max(1,(Number(g.sets)||1)+op));g.steps.forEach(t=>{if(Array.isArray(t.list)&&t.list.length<g.sets)t.list.push(t.list[t.list.length-1]);});}
    draw();};
  window.lgTrSave=()=>{if(!ED)return;const name=String(ED.name||'').trim();if(!name){try{appToast('프리셋 이름을 적어 주세요');}catch(e){}return;}
    ED.name=name;const v=all();if(!ED.id){ED.id=uid();v.list.push(ED);}else{const i=v.list.findIndex(x=>x.id===ED.id);if(i>=0)v.list[i]=ED;else v.list.push(ED);}
    v.open=ED.cat;OPEN=ED.cat;save(v);ED=null;list();try{appToast('프리셋을 저장했어요');}catch(e){}};
  window.lgTrDel=async()=>{if(!ED||!ED.id)return;let ok=true;try{ok=await appConfirm(`'${ED.name}' 프리셋을 지울까요? (남긴 훈련 기록은 그대로예요)`);}catch(e){}
    if(!ok)return;const v=all();v.list=v.list.filter(x=>x.id!==ED.id);save(v);ED=null;list();};
})();
