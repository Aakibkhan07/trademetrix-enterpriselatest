
// ── CANVAS SETUP (no style writes = no ResizeObserver loop) ──
function setupCanvas(canvas) {
  const w = canvas.parentElement.clientWidth || 300;
  const rawH = canvas.style.height ? parseInt(canvas.style.height) : 240;
  const h = rawH || 240;
  const dpr = window.devicePixelRatio || 1;
  canvas.width  = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return { ctx, w, h };
}

// ── PERFORMANCE CHART ──
function initPerformanceChart() {
  const canvas = document.getElementById('performanceChart');
  if (!canvas) return;
  const { ctx, w, h } = setupCanvas(canvas);
  const pad = { t:20, r:20, b:36, l:16 };
  const cw = w - pad.l - pad.r, ch = h - pad.t - pad.b;
  const init = 1000000, rate = 0.09, months = 12;
  const data = Array.from({length:months+1}, (_,i) => init * Math.pow(1+rate, i));
  const minV = data[0], maxV = data[months];
  let frame = 0, total = 90;

  function render(p) {
    ctx.clearRect(0,0,w,h);
    // grid
    ctx.strokeStyle = 'rgba(45,212,191,0.06)'; ctx.lineWidth = 1;
    for (let i=0;i<=4;i++) { const y=pad.t+(ch/4)*i; ctx.beginPath(); ctx.moveTo(pad.l,y); ctx.lineTo(w-pad.r,y); ctx.stroke(); }
    // visible points
    const vis = Math.min(Math.ceil(p*months), months);
    const pts = [];
    for (let i=0;i<=vis;i++) {
      pts.push({ x: pad.l+(i/months)*cw, y: pad.t+ch-((data[i]-minV)/(maxV-minV))*ch });
    }
    if (pts.length < 2) { if(p<1){frame++;requestAnimationFrame(()=>render(Math.min(1,frame/total)));} return; }
    // fill
    const grd = ctx.createLinearGradient(0,pad.t,0,pad.t+ch);
    grd.addColorStop(0,'rgba(13,148,136,0.2)'); grd.addColorStop(1,'rgba(13,148,136,0.01)');
    ctx.beginPath(); ctx.moveTo(pts[0].x,pts[0].y);
    for (let i=1;i<pts.length;i++) { const cpx=pts[i-1].x+(pts[i].x-pts[i-1].x)*0.5; ctx.bezierCurveTo(cpx,pts[i-1].y,cpx,pts[i].y,pts[i].x,pts[i].y); }
    ctx.lineTo(pts[pts.length-1].x,pad.t+ch); ctx.lineTo(pts[0].x,pad.t+ch);
    ctx.closePath(); ctx.fillStyle=grd; ctx.fill();
    // line
    ctx.beginPath(); ctx.moveTo(pts[0].x,pts[0].y);
    for (let i=1;i<pts.length;i++) { const cpx=pts[i-1].x+(pts[i].x-pts[i-1].x)*0.5; ctx.bezierCurveTo(cpx,pts[i-1].y,cpx,pts[i].y,pts[i].x,pts[i].y); }
    ctx.strokeStyle='#0d9488'; ctx.lineWidth=2.5; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.stroke();
    // dots
    [0,3,6,9,12].forEach(mi => {
      if (mi>vis) return;
      const x=pad.l+(mi/months)*cw, y=pad.t+ch-((data[mi]-minV)/(maxV-minV))*ch;
      ctx.beginPath(); ctx.arc(x,y,4,0,Math.PI*2);
      ctx.fillStyle='#2dd4bf'; ctx.fill();
      ctx.strokeStyle='var(--slate)'; ctx.lineWidth=2; ctx.stroke();
    });
    // labels
    ctx.fillStyle='rgba(61,100,96,0.9)'; ctx.font='10px JetBrains Mono,monospace'; ctx.textAlign='center';
    [0,3,6,9,12].forEach(i => { ctx.fillText('M'+i, pad.l+(i/months)*cw, h-6); });
    if (p<1) { frame++; requestAnimationFrame(()=>render(Math.min(1,frame/total))); }
  }
  render(0);
}

// ── COMPARISON CHART ──
function initComparisonChart() {
  const canvas = document.getElementById('comparisonChart');
  if (!canvas) return;
  const { ctx, w, h } = setupCanvas(canvas);
  const pad = {t:28,r:20,b:36,l:16};
  const cw=w-pad.l-pad.r, ch=h-pad.t-pad.b;
  const init=1000000, rate=0.09, months=12;
  const comp = Array.from({length:months+1},(_,i)=>init*Math.pow(1+rate,i));
  const simp = Array.from({length:months+1},(_,i)=>init+init*rate*i);
  const maxV=Math.max(...comp), minV=init;
  let frame=0, total=90;

  function drawLine(arr, color, lw, vis) {
    const pts=[];
    for (let i=0;i<=Math.min(vis,months);i++) pts.push({x:pad.l+(i/months)*cw, y:pad.t+ch-((arr[i]-minV)/(maxV-minV))*ch});
    if(pts.length<2) return;
    ctx.beginPath(); ctx.moveTo(pts[0].x,pts[0].y);
    for(let i=1;i<pts.length;i++){const cpx=pts[i-1].x+(pts[i].x-pts[i-1].x)*.5;ctx.bezierCurveTo(cpx,pts[i-1].y,cpx,pts[i].y,pts[i].x,pts[i].y);}
    ctx.strokeStyle=color; ctx.lineWidth=lw; ctx.lineCap='round'; ctx.stroke();
  }

  function render(p) {
    ctx.clearRect(0,0,w,h);
    ctx.strokeStyle='rgba(45,212,191,0.05)'; ctx.lineWidth=1;
    for(let i=0;i<=4;i++){const y=pad.t+(ch/4)*i;ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(w-pad.r,y);ctx.stroke();}
    const vis=Math.min(Math.ceil(p*months),months);
    drawLine(simp,'rgba(245,158,11,0.5)',1.5,vis);
    drawLine(comp,'#0d9488',2.5,vis);
    // legend
    ctx.fillStyle='rgba(245,158,11,0.6)';ctx.fillRect(pad.l,8,12,2);
    ctx.fillStyle='rgba(160,174,192,0.7)';ctx.font='9px JetBrains Mono,monospace';ctx.textAlign='left';ctx.fillText('Simple',pad.l+18,14);
    ctx.fillStyle='#0d9488';ctx.fillRect(pad.l+80,8,12,2);
    ctx.fillStyle='rgba(160,174,192,0.7)';ctx.fillText('Compound',pad.l+98,14);
    ctx.fillStyle='rgba(61,100,96,0.8)';ctx.textAlign='center';
    [0,4,8,12].forEach(i=>{ctx.fillText('M'+i,pad.l+(i/months)*cw,h-6);});
    if(p<1){frame++;requestAnimationFrame(()=>render(Math.min(1,frame/total)));}
  }
  render(0);
}

// ── SYSTEM METRICS ──
function initSystemMetricsChart() {
  const canvas = document.getElementById('systemMetricsChart');
  if (!canvas) return;
  const { ctx, w, h } = setupCanvas(canvas);
  const metrics=[
    {label:'Processing Speed',value:98,color:'#0d9488'},
    {label:'Signal Accuracy',value:94,color:'#2dd4bf'},
    {label:'System Uptime',value:99.9,color:'#10b981'},
    {label:'Execution Speed',value:99,color:'#0d9488'}
  ];
  const rowH=h/metrics.length, padL=130, padR=46;
  let frame=0, total=80;

  function render(p) {
    ctx.clearRect(0,0,w,h);
    metrics.forEach((m,i)=>{
      const y=i*rowH+rowH*.28, barH=rowH*.28, barW=w-padL-padR;
      const fillW=(m.value/100)*barW*Math.min(1,p*1.15);
      ctx.fillStyle='rgba(154,160,180,0.75)';ctx.font='11px Inter,sans-serif';ctx.textAlign='right';
      ctx.fillText(m.label,padL-10,y+barH*.8);
      ctx.fillStyle='rgba(255,255,255,0.04)';ctx.fillRect(padL,y,barW,barH);
      const g=ctx.createLinearGradient(padL,0,padL+fillW,0);
      g.addColorStop(0,m.color+'88');g.addColorStop(1,m.color);
      ctx.fillStyle=g;ctx.fillRect(padL,y,fillW,barH);
      ctx.fillStyle=m.color;ctx.font='10px JetBrains Mono,monospace';ctx.textAlign='left';
      ctx.fillText(m.value+'%',w-padR+6,y+barH*.8);
    });
    if(p<1){frame++;requestAnimationFrame(()=>render(Math.min(1,frame/total)));}
  }
  render(0);
}

// ── INTERSECTION OBSERVER ──
function initAnimations() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.classList.add('iv');

      // progress bars
      el.querySelectorAll('.pb-fill[data-p]').forEach(b => {
        setTimeout(()=>{ b.style.width = b.dataset.p+'%'; }, 120);
      });
      // bar rows
      el.querySelectorAll('.br-fill[data-w]').forEach(b => {
        setTimeout(()=>{ b.style.width = b.dataset.w+'%'; }, 200);
      });
      // counters
      el.querySelectorAll('[data-target]').forEach(el2 => {
        if (el2.dataset.counted) return;
        el2.dataset.counted = '1';
        const target = parseFloat(el2.dataset.target);
        const suf = el2.dataset.suf || '';
        let start = null;
        function tick(ts) {
          if (!start) start = ts;
          const p = Math.min((ts-start)/900,1);
          el2.textContent = Math.floor(target*p) + suf;
          if (p<1) requestAnimationFrame(tick);
          else el2.textContent = target + suf;
        }
        requestAnimationFrame(tick);
      });
      el.querySelectorAll('[data-txt]').forEach(el2 => {
        el2.textContent = el2.dataset.txt;
      });
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

  const targets = '.feat-card,.mblock,.sc,.ccard,.fs,.an,.step,.rm-feat,.faq-item,.plan,.hs,.rv-card,.tp-stage,.strat-card,.stcat,.seg-item,[data-target],[data-txt]';
  document.querySelectorAll(targets).forEach(el => io.observe(el));

  // stagger delays
  document.querySelectorAll('.feat-card').forEach((el,i)=>el.style.transitionDelay=(i*.07)+'s');
  document.querySelectorAll('.step').forEach((el,i)=>el.style.transitionDelay=(i*.1)+'s');
  document.querySelectorAll('.sc').forEach((el,i)=>el.style.transitionDelay=(i*.08)+'s');
  document.querySelectorAll('.rm-feat').forEach((el,i)=>el.style.transitionDelay=(i*.09)+'s');
  document.querySelectorAll('.faq-item').forEach((el,i)=>el.style.transitionDelay=(i*.07)+'s');
  document.querySelectorAll('.plan').forEach((el,i)=>el.style.transitionDelay=(i*.12)+'s');
  document.querySelectorAll('.fs').forEach((el,i)=>el.style.transitionDelay=(i*.1)+'s');
  document.querySelectorAll('.an').forEach((el,i)=>el.style.transitionDelay=(i*.07)+'s');
  document.querySelectorAll('.rv-card').forEach((el,i)=>el.style.transitionDelay=(i*.1)+'s');
  document.querySelectorAll('.tp-stage').forEach((el,i)=>el.style.transitionDelay=(i*.12)+'s');
  document.querySelectorAll('.strat-card').forEach((el,i)=>el.style.transitionDelay=(i*.08)+'s');
}

// ── CHARTS ON SCROLL ──
function initChartsOnScroll() {
  const map = {
    performanceChart: initPerformanceChart,
    comparisonChart:  initComparisonChart,
    systemMetricsChart: initSystemMetricsChart
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting && map[e.target.id]) {
        map[e.target.id]();
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });
  Object.keys(map).forEach(id => { const el=document.getElementById(id); if(el) io.observe(el); });
}

// ── WINDOW RESIZE (debounced, no ResizeObserver) ──
let _rt = null;
window.addEventListener('resize', () => {
  clearTimeout(_rt);
  _rt = setTimeout(() => {
    initPerformanceChart();
    initComparisonChart();
    initSystemMetricsChart();
  }, 300);
});

// ── HEADER SHRINK ──
window.addEventListener('scroll', () => {
  document.getElementById('hdr').style.padding = window.scrollY > 50 ? '12px 0' : '18px 0';
}, { passive: true });

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  initAnimations();
  initChartsOnScroll();
});
