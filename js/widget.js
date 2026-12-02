/* ===== 위젯 영역 (2026-12-02 모음) =====
   안드로이드 홈 화면 위젯에 넘기는 데이터를 한 곳에서 만듦. (예전에는 9번 덧붙여 감싼 함수였음)
   위젯 쪽 코드: native/android/app/src/main/java/com/odaylab/logonly/RoutineWidgetProvider.java 등
   넘기는 시점: lgWidgetSync() (js/b.js, TODAY가 그려질 때 · 테마 색 바꿀 때 등)
   돕는 함수(js/b.js에 그대로): LG_WG_HI · lgWgIconName · lgWgPrepIcons(아이콘을 PNG로) · lgWgPal · lgWgCycle · lgWgCalEvents · lgWgDayMap

   넘기는 값
   - date, dayStart                 오늘 날짜 키, 하루 시작 시각
   - blocks[]                       시간대: {id,label(내가 정한 이름 우선),name,hours,hi(인사 문구),items[]}
       items[]                      루틴: {id,name,done,meta,kind,ic(아이콘 PNG base64),cnt,unit,target}
                                    kind: check(바로 체크) · count(+1) · time(시작/종료) · input(앱 기록창) · app(앱 열기)
   - care[]                         TODAY 데일리케어 카드 위 4개 {name,val,goal} (화면 글자 그대로)
   - projects[], projectCount       진행 중 프로젝트 3개 {name,next,due}
   - timer                          재는 중 {rid,name,start,free(프리타임인지)} 또는 null
   - accentL/D, accentDarkL/D, tintL/D   테마 색 (밝은/어두운 모드)
   - acc {rt,ft,ql,cal}             영역별 색 묶음 {l,lt,ld,d,dt,dd}
   - dc[]                           데일리케어 {id,name,ic,fg,bg,fgD,bgD,val,goal,kind(pop|add|check),q[빠른 버튼]}
   - cal                            일정 {on, today[], tomorrow[], days{날짜:[...]}} (권한 없으면 {on:false}) ===== */
function lgWidgetData(){
  const rs=loadLifeRoutines(),k=lifeLogKey(),logs=loadLifeLogs()[k]||[];
  /* 1) 시간대별 루틴 (TODAY 화면에 그려진 줄 그대로) */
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
  const d={date:k,dayStart:ds,blocks};

  /* 2) 데일리케어 요약(카드 글자) · 진행 중 프로젝트 */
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

  /* 3) 시간대 인사 문구 · 루틴 아이콘 */
  try{
    const need=[];
    (d.blocks||[]).forEach(b=>{
      b.hi=LG_WG_HI[b.id]||'';
      (b.items||[]).forEach(it=>{const n=lgWgIconName(rs.find(x=>x.id===it.id));if(n){need.push(n);if(lgWgIco[n])it.ic=lgWgIco[n];}});
    });
    lgWgPrepIcons([...new Set(need)]);
  }catch(e){}

  /* 4) 테마 색 */
  try{const p=THEME_PALETTES[getThemeColor()];d.accentL=p.light.base.gs;d.accentD=p.dark.base.gs;}catch(e){}

  /* 5) 루틴 종류(위젯에서 바로 기록) · 횟수 · 재는 중 · 연한 테마색 */
  try{
    const lg2=loadLifeLogs()[d.date]||[];
    (d.blocks||[]).forEach(b=>(b.items||[]).forEach(it=>{
      const r=rs.find(x=>x.id===it.id)||{},lg=lg2.find(x=>x&&x.routineId===it.id);
      it.kind=r.legacyKey?'check':r.type==='count'?'count':r.type==='time'?'time':(!r.type||r.type==='check')?'check':'input';
      if(r.type==='count'){it.cnt=Number(lg?.value)||0;it.unit=r.unit||'회';it.target=Number(r.target)||0;}
    }));
    const t=loadActivityTimer();
    if(t&&t.startedAt){const r=rs.find(x=>x.id===t.routineId);d.timer={rid:t.routineId,name:r?r.name:'',start:Date.parse(t.startedAt)};}else d.timer=null;
    const p=THEME_PALETTES[getThemeColor()];d.tintL=p.light.base.gl;d.tintD=p.dark.base.gl;
  }catch(e){}

  /* 6) 버튼 글자색용 진한 테마색 */
  try{const p=THEME_PALETTES[getThemeColor()];d.accentDarkL=p.light.base.gd;d.accentDarkD=p.dark.base.gd;}catch(e){}

  /* 7) 시간대 이름: 내가 정한 이름이 있으면 그 이름 */
  try{const nm=lifeBlockPrefs().names||{};(d.blocks||[]).forEach(b=>{const n=String(nm[b.id]||'').trim();if(n)b.label=n;});}catch(e){}

  /* 8) 숫자 · 단계 · 프리다이빙 루틴은 체크 대신 기록창(프리다이빙은 앱) */
  try{(d.blocks||[]).forEach(b=>(b.items||[]).forEach(it=>{const r=rs.find(x=>x.id===it.id);const lt=ltOf(r);if(lt)it.kind=lt==='static'?'app':'input';}));}catch(e){}

  /* 9) 영역별 색 · 데일리케어 · 일정 */
  try{
    d.acc={rt:lgWgPal(getThemeColor()),ft:lgWgPal(lgWgCycle(1)),ql:lgWgPal(lgWgCycle(2)),cal:lgWgPal(lgWgCycle(3))};
    if(d.timer){const r=loadLifeRoutines().find(x=>x.id===d.timer.rid);d.timer.free=!!(r&&r.block==='free');}
    const order=normalizedDailyCareTodayOrder();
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
}
