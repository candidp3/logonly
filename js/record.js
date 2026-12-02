/* ===== RECORD(그래프) 영역 (2026-12-02 모음) =====
   이 파일은 a.js 보다 먼저 불러옴 → 여기 정의가 기본이고, 뒤 코드(HOBBY)가 그 위를 감쌈.
   renderRecordDashboard: 예전 기본 + 덧붙인 8층을 한 함수로. 순서도 예전 그대로.
   남은 층(그 자리 지역 변수를 써서 못 옮김): js/b.js HOBBY 구역 — FREE TIME 카드 '취미' 버튼, 다시 그린 뒤 처리(later)
   그래프 그리는 함수들(rrRenderWeek · rrRenderMonth · rrRenderYear · rr*Svg 등)은 js/a.js · js/b.js 에 있음 → dev/CODEMAP.md '그래프' */
function renderRecordDashboard(){
  /* 기본: 기간 칩 · 주/월/년 그리기 */
  document.querySelectorAll('[data-rperiod]').forEach(x=>x.classList.toggle('on',x.dataset.rperiod===recordPeriod));
  const nav=document.getElementById('rrNav');
  if(nav)nav.style.display='flex';
  if(recordPeriod==='week')rrRenderWeek();
  else if(recordPeriod==='month')rrRenderMonth();
  else rrRenderYear();
  /* 카드 색 표시 */
  try{tagRecordTones();}catch(e){}
  /* 시간 기록 카드 (FREE TIME 카드 앞) */
  try{
    const out=document.getElementById('rrOut');
    if(out){
      const h=rrTimeCardHTML();
      if(h){const free=out.querySelector('.rr-free-card');
        if(free)free.insertAdjacentHTML('beforebegin',h);else out.insertAdjacentHTML('beforeend',h);}
    }
  }catch(e){}
  try{tagRecordTones();}catch(e){}
  /* FREE TIME 색 */
  try{ftTintRecord(document.getElementById('viewAll_v2')||document);}catch(e){}
  /* 카드 제목을 영어 이름으로 (RR_RN: js/b.js) */
  try{
    const out=document.getElementById('rrOut');
    if(out)out.querySelectorAll('.rr-card>h2').forEach(h=>{
      const t=h.firstChild;if(!t||t.nodeType!==3)return;const s=t.nodeValue.trim();
      for(const [re,name,note] of (window.RR_RN||[])){const m=re.exec(s);if(!m)continue;
        t.nodeValue=name+' ';
        if(note&&!h.querySelector('.rr-card-note')){const n=document.createElement('span');n.className='rr-card-note';n.textContent=typeof note==='function'?note(m):note;h.appendChild(n);}
        h.classList.add('rrEn');break;}
    });
  }catch(e){console.warn(e);}
  /* BODY 카드 색 */
  try{rrBodyPaint();}catch(e){}
  /* 고른 그래프 칩이 보이게 가로 위치 */
  try{document.querySelectorAll('.rr-metric-chips').forEach(w=>{const on=w.querySelector('.on');if(on)w.scrollLeft=Math.max(0,on.offsetLeft-w.clientWidth/2+on.offsetWidth/2);});}catch(e){}
}
