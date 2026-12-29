const $=id=>document.getElementById(id);
const labels=['아직 공부 안 함','개념 이해 완료','간단한 설명 가능','1교시형 답안 설명 가능','2교시+형 답안 빈칸 완성','스스로 답안 구조·내용 완성'];
const bands=['0점','1–19점','20–39점','40–59점','60–79점','80–99점','100점'];
const bandIndex=s=>s===0?0:s===100?6:Math.floor(s/20)+1;
const stage=t=>t.score===t.max_score?'목표 범위 완성':t.score>0&&t.score<20?'학습 시작':labels[Math.floor(t.score/20)];
const dateOf=d=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
const number=n=>n.toLocaleString('ko-KR');const delta=n=>(n>0?'+':'')+number(n);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const chartNumber = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 1 });
const chartChange = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 1, signDisplay: 'exceptZero' });

function chart(history) {
 const chart = $('chart');
 if (!history.length) {
  chart.innerHTML = '<p class="empty">첫 주제를 커밋하면 성장 기록이 시작됩니다.</p>';
  return;
 }

 const dayMs = 86400000;
 const last = history.at(-1);
 const start = Date.parse(history[0].date);
 const end = Math.max(Date.parse(last.date), Date.parse(dateOf(new Date())));
 const totals = new Map(history.map(point => [Date.parse(point.date), point.total]));
 const days = [];
 let total = 0;
 for (let time = start; time <= end; time += dayMs) {
  const previous = total;
  total = totals.get(time) ?? previous;
  days.push({ date: new Date(time).toISOString().slice(0, 10), total, change: total - previous });
 }

 const W = 1000, H = 280, L = 64, R = 30, T = 20, B = 48;
 const width = W - L - R;
 const max = Math.max(100, ...history.map(point => point.total));
 const intervals = Math.max(1, days.length - 1);
 const x = index => L + index / intervals * width;
 const y = score => H - B - score / max * (H - T - B);
 const changeLabel = (day, index) => index ? chartChange.format(day.change) + '점' : '—';
 const paths = [`M ${x(0)} ${y(days[0].total)}`];
 const dots = [];
 days.forEach((day, index) => {
  if (index) paths.push(`H ${x(index)} V ${y(day.total)}`);
  if (totals.has(start + index * dayMs) || index === days.length - 1) {
   dots.push(`<circle cx="${x(index)}" cy="${y(day.total)}" r="4"/>`);
  }
 });
 let grid = '';
 for (let index = 0; index <= 4; index++) {
  const yy = H - B - index / 4 * (H - T - B);
  grid += `<line x1="${L}" x2="${W-R}" y1="${yy}" y2="${yy}" stroke="#303d53"/><text x="${L-10}" y="${yy+5}" text-anchor="end">${Math.round(max*index/4)}</text>`;
 }

 chart.innerHTML = `
  <div class="chart-plot">
   <svg viewBox="0 0 ${W} ${H}" role="group" aria-label="날짜별 누적 점수. 현재 ${chartNumber.format(last.total)}점">
    ${grid}
    <path d="${paths.join(' ')}" fill="none" stroke="var(--accent)" stroke-width="3"/>
    <g fill="var(--accent)">${dots.join('')}</g>
    <text x="${L}" y="${H-10}">${days[0].date}</text>
    ${days.length > 1 ? `<text x="${W-R}" y="${H-10}" text-anchor="end">${days.at(-1).date}</text>` : ''}
    <g class="chart-selection" visibility="hidden" aria-hidden="true">
     <line y1="${T}" y2="${H-B}" stroke="var(--muted)" stroke-dasharray="4 4"/>
     <circle r="6" fill="var(--accent)" stroke="var(--panel)" stroke-width="2"/>
    </g>
    <rect class="chart-hit-area" x="${L}" y="${T}" width="${width}" height="${H-T-B}" fill="transparent"
          tabindex="0" aria-label="날짜별 점수 탐색. 왼쪽과 오른쪽 방향키로 날짜 이동"/>
   </svg>
   <div class="chart-tooltip" role="status" hidden></div>
  </div>
  <details><summary>날짜별 수치 보기</summary>
   <table><thead><tr><th scope="col">날짜</th><th scope="col">누적</th><th scope="col">전날 대비</th></tr></thead>
   <tbody>${days.map((day, index) => `<tr><td>${day.date}</td><td>${chartNumber.format(day.total)}점</td><td>${changeLabel(day, index)}</td></tr>`).join('')}</tbody></table>
  </details>`;

 const plot = chart.querySelector('.chart-plot');
 const hitArea = plot.querySelector('.chart-hit-area');
 const selection = plot.querySelector('.chart-selection');
 const marker = selection.querySelector('circle');
 const tooltip = plot.querySelector('.chart-tooltip');
 let active = days.length - 1;

 function show(index) {
  active = Math.max(0, Math.min(days.length - 1, index));
  const day = days[active];
  selection.setAttribute('transform', `translate(${x(active)} 0)`);
  selection.setAttribute('visibility', 'visible');
  marker.setAttribute('cy', y(day.total));
  tooltip.innerHTML = `<strong>${day.date}</strong><span>누적 ${chartNumber.format(day.total)}점</span><span>전날 대비 <b class="${day.change < 0 && active > 0 ? 'negative' : 'delta'}">${changeLabel(day, active)}</b></span>`;
  tooltip.hidden = false;
  const point = x(active) / W * plot.clientWidth;
  tooltip.style.left = `${Math.max(0, Math.min(point - tooltip.offsetWidth / 2, plot.clientWidth - tooltip.offsetWidth))}px`;
 }

 function hide() {
  selection.setAttribute('visibility', 'hidden');
  tooltip.hidden = true;
 }

 function showFromPointer(event) {
  const bounds = hitArea.getBoundingClientRect();
  const index = Math.round((event.clientX - bounds.left) / bounds.width * intervals);
  if (tooltip.hidden || index !== active) show(index);
 }

 hitArea.addEventListener('pointerenter', showFromPointer);
 hitArea.addEventListener('pointermove', showFromPointer);
 hitArea.addEventListener('pointerdown', showFromPointer);
 hitArea.addEventListener('pointerleave', event => { if (event.pointerType !== 'touch') hide(); });
 hitArea.addEventListener('pointercancel', hide);
 hitArea.addEventListener('focus', () => show(active));
 hitArea.addEventListener('blur', hide);
 hitArea.addEventListener('keydown', event => {
  if (event.key === 'Escape') hide();
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  show(active + (event.key === 'ArrowLeft' ? -1 : 1));
 });
}
async function init(){
 try{const response=await fetch('data.json',{cache:'no-store'});if(!response.ok)throw Error('data');const d=await response.json();const today=dateOf(new Date());const monday=new Date(today+'T00:00:00Z');monday.setUTCDate(monday.getUTCDate()-((monday.getUTCDay()+6)%7));const week=monday.toISOString().slice(0,10);
 $('total').textContent=number(d.topics.reduce((s,t)=>s+t.score+(t.reviews||[]).reduce((n,r)=>n+r.score,0),0)+(d.lectures||[]).reduce((s,l)=>s+l.total_points,0));$('today').textContent=delta(d.events.filter(e=>e.date===today).reduce((s,e)=>s+e.delta,0));$('week').textContent=delta(d.events.filter(e=>e.date>=week&&e.date<=today).reduce((s,e)=>s+e.delta,0));$('count').textContent=d.topics.filter(t=>t.score>0).length+'개';chart(d.history);
 $('levels').innerHTML=bands.map((label,i)=>{const n=d.topics.filter(t=>bandIndex(t.score)===i).length;return `<div class="level"><b>${label}</b><div><div class="track"><div class="fill" style="width:${n/Math.max(1,d.topics.length)*100}%"></div></div></div><span>${n}개</span></div>`;}).join('');
 $('events').innerHTML=d.events.length?[...d.events].reverse().slice(0,8).map(e=>`<div class="event"><div>${esc(e.title)}<small>${e.date} · ${e.kind==='roadmap'?'로드맵 활동':e.kind==='review'?'복습':'최초 학습'} · ${e.before} → ${e.after}점</small></div><b class="delta ${e.delta<0?'negative':''}">${delta(e.delta)}</b></div>`).join(''):'<p class="empty">점수를 변경하고 커밋하면 이곳에 기록됩니다.</p>';
 $('topic-count').textContent=d.topics.length+'개 등록';$('topics').innerHTML=d.topics.length?d.topics.map((t,i)=>`<div class="topic"><button data-index="${i}">${esc(t.title)}<small>${esc(t.category)} · ${stage(t)}</small></button><b>${t.score} / ${t.max_score}점 · 누적 ${number(t.score+(t.reviews||[]).reduce((n,r)=>n+r.score,0))}점</b></div>`).join(''):'<p class="empty">topic-template.md를 복사해 _study/topics 폴더에 첫 주제를 추가하세요.</p>';
 $('lecture-count').textContent=(d.lectures||[]).length+'개 등록';
 $('lectures').innerHTML=(d.lectures||[]).length?d.lectures.map((l,i)=>`<div class="topic"><button data-lecture="${i}">${esc(l.title)}<small>${l.id==='focus-adjustment'?'조정 기록':'학습 기록'} ${l.entries.length}회 · 만점 없음</small></button><b>누적 ${number(l.total_points)}점</b></div>`).join(''):'<p class="empty">아직 기록된 로드맵 활동가 없습니다.</p>';
 $('lectures').addEventListener('click',e=>{const b=e.target.closest('[data-lecture]');if(!b)return;const l=d.lectures[Number(b.dataset.lecture)];$('detail-title').textContent=l.title;$('detail-meta').textContent='로드맵 활동 · 만점 없음 · 누적 '+number(l.total_points)+'점';$('detail-body').innerHTML=l.entries.length?`<table><thead><tr><th>회차</th><th>학습일</th><th>점수</th></tr></thead><tbody>${l.entries.map((r,i)=>`<tr><td>${i+1}차</td><td>${esc(r.date)}</td><td>${delta(r.score)}점</td></tr>`).join('')}</tbody></table>`:'<p class="empty">아직 점수 기록이 없습니다.</p>';$('detail').showModal();});
 $('topics').addEventListener('click',e=>{const b=e.target.closest('[data-index]');if(!b)return;const t=d.topics[Number(b.dataset.index)];$('detail-title').textContent=t.title;$('detail-meta').textContent=t.category+' · '+t.score+' / '+t.max_score+'점 · '+stage(t);$('detail-body').innerHTML=t.html+`<h3>복습 이력 · 누적 ${(t.reviews||[]).reduce((sum,r)=>sum+r.score,0)}점</h3>`+(t.reviews?.length?`<table><thead><tr><th>회차</th><th>날짜</th><th>점수</th></tr></thead><tbody>${t.reviews.map((r,i)=>`<tr><td>${i+1}차</td><td>${esc(r.date)}</td><td>+${r.score}점</td></tr>`).join('')}</tbody></table>`:'<p class="empty">아직 복습 기록이 없습니다.</p>');$('detail').showModal();});
 }catch(e){$('error').textContent='기록을 불러오지 못했습니다. 배포가 완료됐는지 확인하고 새로고침해 주세요.';}
}
$('close').onclick=()=>$('detail').close();init();
