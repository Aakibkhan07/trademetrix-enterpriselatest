// ══════════════════════════════════════════════════════════
//  TRADE METRIX — AUTH GATE + WHATSAPP TRACKING
// ══════════════════════════════════════════════════════════

const ADMIN_WA   = '917415660385';
const INVITE_CODE = 'TM-2024';
const PLAN_RANGES = { Elite:'₹7L–₹10L', Growth:'₹4L–₹7L', Foundation:'₹2.5L–₹4L' };

// ── BUILT-IN USERS ──────────────────────────────────────
const SEED_USERS = [
  { email:'client@trademetrix.tech', pass:'TM@2024',   name:'Aakib Khan',   plan:'Elite',      capital:1000000, months:[8.2,9.1,7.8,9.5,10.2,8.7,9.3,8.9,10.1,9.4,8.6,9.8] },
  { email:'demo@trademetrix.tech',   pass:'Demo@123',  name:'Demo Client',  plan:'Growth',     capital:500000,  months:[8.0,8.5,9.0,7.5,9.2,8.8,9.1,8.3,9.5,8.1,9.7,8.4] },
  { email:'starter@trademetrix.tech',pass:'Start@123', name:'Starter User', plan:'Foundation', capital:250000,  months:[8.1,8.3,7.9,9.0,8.7,9.3,8.5,8.9,9.2,8.4,9.1,8.6] },
];

let SESSION = null;

// ── HELPERS ──────────────────────────────────────────────
function allUsers() {
  try { return [...SEED_USERS, ...JSON.parse(localStorage.getItem('tm_users')||'[]')]; }
  catch(e) { return [...SEED_USERS]; }
}
function saveUser(u) {
  try {
    const arr = JSON.parse(localStorage.getItem('tm_users')||'[]');
    arr.push(u);
    localStorage.setItem('tm_users', JSON.stringify(arr));
  } catch(e){}
}
function saveSession(u) {
  try { sessionStorage.setItem('tm_session', JSON.stringify({email:u.email,name:u.name,plan:u.plan,capital:u.capital})); }
  catch(e){}
}
function loadSession() {
  try { return JSON.parse(sessionStorage.getItem('tm_session')||'null'); }
  catch(e) { return null; }
}

// ── DEVICE / TRACKING INFO ────────────────────────────────
function devInfo() {
  const ua = navigator.userAgent;
  return {
    device:   /Mobi|Android/i.test(ua) ? '📱 Mobile' : '🖥️ Desktop',
    browser:  (ua.match(/(Chrome|Safari|Firefox|Edge)[/\s]([\d.]+)/i)||['','Unknown',''])[1],
    os:       (ua.match(/(Windows NT|Mac OS X|Android|iOS|Linux)/i)||['Unknown'])[0],
    screen:   `${screen.width}×${screen.height}`,
    tz:       Intl.DateTimeFormat().resolvedOptions().timeZone||'?',
    ref:      document.referrer||'Direct',
    time:     new Date().toLocaleString('en-IN',{dateStyle:'full',timeStyle:'short',timeZone:'Asia/Kolkata'}),
  };
}

// ── WHATSAPP ALERT ────────────────────────────────────────
function waAlert(type, data) {
  const d = devInfo();
  let msg = '';
  if (type === 'LOGIN') {
    msg =
`✅ *TRADE METRIX — Client Login*
━━━━━━━━━━━━━━━━━━━━
👤 *Name:* ${data.name}
📧 *Email:* ${data.email}
💼 *Plan:* ${data.plan}
💰 *Capital:* ₹${(data.capital/100000).toFixed(1)}L
🕐 *Time:* ${d.time}
━━━━━━━━━━━━━━━━━━━━
${d.device}  *Browser:* ${d.browser}
💻 *OS:* ${d.os} | 📐 ${d.screen}
🌍 *Timezone:* ${d.tz}
🔗 *Came from:* ${d.ref}
━━━━━━━━━━━━━━━━━━━━
_Trade Metrix Auto-Alert_`;
  } else if (type === 'REGISTER') {
    msg =
`🎉 *TRADE METRIX — New Registration*
━━━━━━━━━━━━━━━━━━━━
👤 *Name:* ${data.name}
📧 *Email:* ${data.email}
📱 *Phone:* ${data.phone}
🕐 *Time:* ${d.time}
━━━━━━━━━━━━━━━━━━━━
${d.device}  *Browser:* ${d.browser}
💻 *OS:* ${d.os} | 📐 ${d.screen}
🌍 *Timezone:* ${d.tz}
🔗 *Came from:* ${d.ref}
━━━━━━━━━━━━━━━━━━━━
_Trade Metrix Auto-Alert_`;
  } else if (type === 'FAILED') {
    msg =
`⚠️ *TRADE METRIX — Failed Login*
━━━━━━━━━━━━━━━━━━━━
📧 *Email tried:* ${data.email}
🕐 *Time:* ${d.time}
${d.device}  *Browser:* ${d.browser}
💻 *OS:* ${d.os}  🌍 ${d.tz}
━━━━━━━━━━━━━━━━━━━━
_Security Alert — Trade Metrix_`;
  } else if (type === 'VISIT') {
    msg =
`🌐 *TRADE METRIX — New Visitor*
━━━━━━━━━━━━━━━━━━━━
🕐 *Time:* ${d.time}
${d.device}  *Browser:* ${d.browser}
💻 *OS:* ${d.os} | 📐 ${d.screen}
🌍 *Timezone:* ${d.tz}
🔗 *Came from:* ${d.ref}
━━━━━━━━━━━━━━━━━━━━
_Trade Metrix Auto-Alert_`;
  }
  const url = `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank', 'noopener');
}

// ── VISIT TRACKING ────────────────────────────────────────
(function() {
  if (sessionStorage.getItem('tm_visit_tracked')) return;
  sessionStorage.setItem('tm_visit_tracked','1');
  waAlert('VISIT', {});
})();

// ── GATE LOGIC ────────────────────────────────────────────
function showGate()    { document.getElementById('auth-gate').classList.remove('hidden'); document.getElementById('site-content').style.display='none'; }
function showSite()    { document.getElementById('auth-gate').classList.add('hidden');    document.getElementById('site-content').style.display=''; }

function agTab(t) {
  ['login','register'].forEach(n=>{
    document.getElementById('agTab'+cap(n)).classList.toggle('active',n===t);
    document.getElementById('agPanel'+cap(n)).classList.toggle('active',n===t);
  });
  clearErr();
}
function cap(s){ return s.charAt(0).toUpperCase()+s.slice(1); }

// ── VALIDATION ────────────────────────────────────────────
function markE(inp,err,msg){ const i=document.getElementById(inp); if(i)i.classList.add('err'); const e=document.getElementById(err); if(e){if(msg)e.textContent=msg;e.classList.add('show');} }
function clearErr(){ document.querySelectorAll('.form-err').forEach(e=>e.classList.remove('show')); document.querySelectorAll('.form-input').forEach(i=>i.classList.remove('err')); }

let _tt=null;
function toast(msg,type='success'){
  const t=document.getElementById('toast');
  t.textContent=msg; t.className='toast show '+type;
  clearTimeout(_tt); _tt=setTimeout(()=>t.className='toast',4000);
}

// ── LOGIN ─────────────────────────────────────────────────
function agLogin() {
  clearErr();
  const email = document.getElementById('agLoginEmail').value.trim().toLowerCase();
  const pass  = document.getElementById('agLoginPass').value;
  let ok=true;
  if (!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ markE('agLoginEmail','agLoginEmailErr','Valid email required.'); ok=false; }
  if (!pass){ markE('agLoginPass','agLoginPassErr','Password is required.'); ok=false; }
  if (!ok) return;

  const btn=document.getElementById('agLoginBtn');
  btn.disabled=true; btn.textContent='Authenticating…';

  setTimeout(()=>{
    const user = allUsers().find(u=>u.email===email && u.pass===pass);
    if (user) {
      SESSION = user;
      saveSession(user);
      showSite();
      populateDashboard(user);
      toast('Welcome back, '+user.name.split(' ')[0]+'! ✓','success');
      waAlert('LOGIN', {name:user.name, email:user.email, plan:user.plan, capital:user.capital});
    } else {
      markE('agLoginEmail','agLoginEmailErr','Incorrect email or password.');
      markE('agLoginPass','agLoginPassErr','Incorrect email or password.');
      toast('Login failed — check your credentials.','error');
      waAlert('FAILED', {email});
    }
    btn.disabled=false; btn.textContent='Sign In to Dashboard';
  }, 900);
}

// ── REGISTER ─────────────────────────────────────────────
function agRegister() {
  clearErr();
  const name  = document.getElementById('agRegName').value.trim();
  const email = document.getElementById('agRegEmail').value.trim().toLowerCase();
  const phone = document.getElementById('agRegPhone').value.trim();
  const code  = document.getElementById('agRegCode').value.trim().toUpperCase();
  const pass  = document.getElementById('agRegPass').value;
  let ok=true;
  if (!name)  { markE('agRegName','agRegNameErr','Full name is required.'); ok=false; }
  if (!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ markE('agRegEmail','agRegEmailErr','Valid email required.'); ok=false; }
  if (!phone) { markE('agRegPhone','agRegPhoneErr','Phone is required.'); ok=false; }
  if (code!==INVITE_CODE){ markE('agRegCode','agRegCodeErr','Invalid code. Contact Trade Metrix.'); ok=false; }
  if (!pass||pass.length<8){ markE('agRegPass','agRegPassErr','Min 8 characters required.'); ok=false; }
  if (!ok) return;

  const btn=document.getElementById('agRegBtn');
  btn.disabled=true; btn.textContent='Creating Account…';

  setTimeout(()=>{
    if (allUsers().find(u=>u.email===email)){
      markE('agRegEmail','agRegEmailErr','Email already registered. Sign in instead.');
      btn.disabled=false; btn.textContent='Create My Account'; return;
    }
    const nu = { email, pass, name, phone, plan:'Foundation', capital:250000, months:[8.1,8.4,8.7,0,0,0,0,0,0,0,0,0] };
    saveUser(nu);
    SESSION = nu;
    saveSession(nu);
    showSite();
    populateDashboard(nu);
    toast('Account created! Welcome to Trade Metrix ✓','success');
    waAlert('REGISTER', {name, email, phone});
    btn.disabled=false; btn.textContent='Create My Account';
  }, 1100);
}

function agForgot(e) {
  e.preventDefault();
  const email = document.getElementById('agLoginEmail').value.trim();
  const msg = email ? `I need to reset my Trade Metrix password. Email: ${email}` : 'I need to reset my Trade Metrix password.';
  window.open(`https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(msg)}`,'_blank');
}

// ── DASHBOARD POPULATE ────────────────────────────────────
function populateDashboard(user) {
  document.getElementById('dashUserName').textContent   = user.name;
  document.getElementById('dashGreetName').textContent  = user.name.split(' ')[0];
  document.getElementById('dashTime').textContent       = new Date().toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'});

  const cv  = user.months.reduce((v,r)=>r>0?v*(1+r/100):v, user.capital);
  const pnl = cv - user.capital;
  const roi = ((pnl/user.capital)*100).toFixed(1);
  const mr  = user.months.filter(m=>m>0).slice(-1)[0]||0;

  document.getElementById('dCapital').textContent = '₹'+fmt(user.capital);
  document.getElementById('dValue').textContent   = '₹'+fmt(Math.round(cv));
  document.getElementById('dPnl').textContent     = '+₹'+fmt(Math.round(pnl));
  document.getElementById('dRoi').textContent     = '+'+roi+'% ROI';
  document.getElementById('dMonthly').textContent = '+'+mr.toFixed(1)+'%';
  document.getElementById('dPlanName').textContent  = user.plan+' Plan';
  document.getElementById('dPlanRange').textContent = PLAN_RANGES[user.plan]||'—';

  const labels=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const maxR=Math.max(...user.months.filter(m=>m>0));
  const bEl=document.getElementById('perfBars'), mEl=document.getElementById('perfMonths');
  bEl.innerHTML=''; mEl.innerHTML='';
  user.months.forEach((r,i)=>{
    const b=document.createElement('div');
    b.className='pb-bar';
    b.title=labels[i]+': +'+(r||0)+'%';
    b.style.cssText=`height:${r>0?Math.round((r/maxR)*100)+'%':'4px'};background:${r>0?(r>=9.5?'var(--emerald)':'var(--teal)'):'var(--slate-4)'}`;
    bEl.appendChild(b);
    const l=document.createElement('div');
    l.className='pm'; l.textContent=labels[i][0];
    mEl.appendChild(l);
  });

  const trades=[
    {sym:'NIFTY50',  type:'BUY', qty:50, entry:'23,450',exit:'23,692',pnl:'+₹12,100',pos:true},
    {sym:'BANKNIFTY',type:'SELL',qty:25, entry:'49,820',exit:'49,510',pnl:'+₹7,750', pos:true},
    {sym:'RELIANCE', type:'BUY', qty:100,entry:'2,841', exit:'2,798', pnl:'-₹4,300', pos:false},
    {sym:'INFY',     type:'BUY', qty:75, entry:'1,562', exit:'1,609', pnl:'+₹3,525', pos:true},
    {sym:'HDFC',     type:'SELL',qty:40, entry:'1,723', exit:'1,701', pnl:'+₹880',   pos:true},
  ];
  document.getElementById('tradeTableBody').innerHTML=trades.map(t=>`
    <tr>
      <td style="font-weight:700;color:var(--t1);font-family:'JetBrains Mono',monospace;font-size:11px">${t.sym}</td>
      <td><span class="trade-badge ${t.type==='BUY'?'tb-buy':'tb-sell'}">${t.type}</span></td>
      <td>${t.qty}</td>
      <td style="font-family:'JetBrains Mono',monospace">${t.entry}</td>
      <td style="font-family:'JetBrains Mono',monospace">${t.exit}</td>
      <td class="${t.pos?'profit':'loss'}" style="font-family:'JetBrains Mono',monospace">${t.pnl}</td>
    </tr>`).join('');

  // ── PERFORMANCE REPORT ──
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const rDate = document.getElementById('reportDate');
  if (rDate) rDate.textContent = new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});
  const rCap = document.getElementById('rCapital');
  if (rCap) rCap.textContent = '₹'+fmt(user.capital);
  const rVal = document.getElementById('rValue');
  if (rVal) rVal.textContent = '₹'+fmt(Math.round(cv));
  const rPnl = document.getElementById('rPnl');
  if (rPnl) rPnl.textContent = '+₹'+fmt(Math.round(pnl));
  const rAvg = document.getElementById('rAvg');
  const avgRet = user.months.filter(m=>m>0).reduce((a,b)=>a+b,0) / (user.months.filter(m=>m>0).length||1);
  if (rAvg) rAvg.textContent = avgRet.toFixed(1)+'%';

  const rowsEl = document.getElementById('reportMonthRows');
  if (rowsEl) {
    rowsEl.innerHTML = '';
    const maxM = Math.max(...user.months.filter(m=>m>0));
    user.months.forEach((r,i)=>{
      if (r === 0) return;
      const row = document.createElement('div');
      row.className = 'rm-row';
      const pct = Math.round((r/maxM)*100);
      row.innerHTML = `<div class="rm-mon">${MONTHS[i]}</div><div class="rm-bar-track"><div class="rm-bar-fill" style="width:${pct}%"></div></div><div class="rm-pct">+${r.toFixed(1)}%</div>`;
      rowsEl.appendChild(row);
    });
  }

  const rtBody = document.getElementById('reportTradeBody');
  if (rtBody) {
    const topTrades = [
      {sym:'NIFTY50', type:'BUY',  entry:'23,450', exit:'23,692', pnl:'+₹12,100', pos:true},
      {sym:'BANKNIFTY',type:'SELL',entry:'49,820', exit:'49,510', pnl:'+₹7,750',  pos:true},
      {sym:'INFY',    type:'BUY',  entry:'1,562',  exit:'1,609',  pnl:'+₹3,525',  pos:true},
    ];
    rtBody.innerHTML = topTrades.map(t=>`<tr>
      <td style="font-weight:700;font-family:'JetBrains Mono',monospace;font-size:11px;color:var(--t1)">${t.sym}</td>
      <td><span class="trade-badge ${t.type==='BUY'?'tb-buy':'tb-sell'}">${t.type}</span></td>
      <td style="font-family:'JetBrains Mono',monospace">${t.entry}</td>
      <td style="font-family:'JetBrains Mono',monospace">${t.exit}</td>
      <td class="profit" style="font-family:'JetBrains Mono',monospace;font-weight:700">${t.pnl}</td>
    </tr>`).join('');
  }

  const dash=document.getElementById('dashOverlay');
  dash.classList.add('open');
  document.body.style.overflow='hidden';
  dash.scrollTop=0;
  setTimeout(()=>{ document.querySelectorAll('#perfBars .pb-bar').forEach((b,i)=>{ b.style.transition=`height .5s ease ${i*.04}s,background .3s`; }); },100);
}

function showPerfReport() {
  const panel = document.getElementById('perfReportPanel');
  if (panel) {
    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
    if (panel.style.display === 'block') {
      panel.scrollIntoView({behavior:'smooth', block:'start'});
    }
  }
}

function handleLogout() {
  SESSION=null;
  try{ sessionStorage.removeItem('tm_session'); }catch(e){}
  document.getElementById('dashOverlay').classList.remove('open');
  document.body.style.overflow='';
  showGate();
  toast('Signed out successfully.','success');
}

function fmt(n){ return n>=100000?(n/100000).toFixed(2).replace(/\.?0+$/,'')+'L':n.toLocaleString('en-IN'); }


// ── PERFORMANCE REPORT ──────────────────────────────────
function showPerfReport() {
  if (!SESSION) return;
  const u = SESSION;
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const cv  = u.months.reduce((v,r)=>r>0?v*(1+r/100):v, u.capital);
  const pnl = cv - u.capital;
  const roi = ((pnl/u.capital)*100).toFixed(1);

  document.getElementById('rptTitle').textContent   = u.name + ' — Performance Report';
  document.getElementById('rptSub').textContent     = 'TRADE METRIX · ' + new Date().toLocaleString('en-IN',{month:'long',year:'numeric'}).toUpperCase();
  document.getElementById('rptCapital').textContent = '₹'+fmt(u.capital);
  document.getElementById('rptValue').textContent   = '₹'+fmt(Math.round(cv));
  document.getElementById('rptPnl').textContent     = '+₹'+fmt(Math.round(pnl));
  document.getElementById('rptRoi').textContent     = '+'+roi+'%';

  // Monthly grid
  const mg = document.getElementById('rptMonthGrid');
  mg.innerHTML = '';
  u.months.forEach((r,i)=>{
    const d = document.createElement('div');
    d.className = 'rpt-month';
    d.innerHTML = `<div class="rpt-m-name">${months[i]}</div><div class="rpt-m-val ${r>0?'pos':'zero'}">${r>0?'+'+r.toFixed(1)+'%':'—'}</div>`;
    mg.appendChild(d);
  });

  // Trade log
  const trades = [
    {date:'Apr 22',sym:'NIFTY50',   type:'BUY', qty:50,  entry:'23,450',exit:'23,692',pnl:'+₹12,100',st:'Closed'},
    {date:'Apr 21',sym:'BANKNIFTY', type:'SELL',qty:25,  entry:'49,820',exit:'49,510',pnl:'+₹7,750', st:'Closed'},
    {date:'Apr 19',sym:'RELIANCE',  type:'BUY', qty:100, entry:'2,841', exit:'2,798', pnl:'-₹4,300', st:'Closed'},
    {date:'Apr 18',sym:'INFY',      type:'BUY', qty:75,  entry:'1,562', exit:'1,609', pnl:'+₹3,525', st:'Closed'},
    {date:'Apr 17',sym:'HDFC',      type:'SELL',qty:40,  entry:'1,723', exit:'1,701', pnl:'+₹880',   st:'Closed'},
    {date:'Apr 15',sym:'TCS',       type:'BUY', qty:30,  entry:'4,210', exit:'4,387', pnl:'+₹5,310', st:'Closed'},
    {date:'Apr 14',sym:'WIPRO',     type:'SELL',qty:120, entry:'462',   exit:'447',   pnl:'+₹1,800', st:'Closed'},
  ];
  document.getElementById('rptTradeBody').innerHTML = trades.map(t=>`
    <tr>
      <td style="font-family:'JetBrains Mono',monospace;font-size:10px;color:var(--t3)">${t.date}</td>
      <td style="font-weight:700;color:var(--t1);font-family:'JetBrains Mono',monospace;font-size:11px">${t.sym}</td>
      <td><span style="padding:2px 7px;border-radius:1px;font-size:8px;font-weight:700;font-family:'JetBrains Mono',monospace;letter-spacing:.08em;${t.type==='BUY'?'background:rgba(16,185,129,.1);color:var(--emerald);border:1px solid rgba(16,185,129,.2)':'background:rgba(248,113,113,.08);color:#f87171;border:1px solid rgba(248,113,113,.15)'}">${t.type}</span></td>
      <td>${t.qty}</td>
      <td style="font-family:'JetBrains Mono',monospace">${t.entry}</td>
      <td style="font-family:'JetBrains Mono',monospace">${t.exit}</td>
      <td style="font-family:'JetBrains Mono',monospace;font-weight:700;${t.pnl.startsWith('+')?'color:var(--emerald)':'color:#f87171'}">${t.pnl}</td>
      <td style="font-size:10px;color:var(--t3)">${t.st}</td>
    </tr>`).join('');

  document.getElementById('reportOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closePerfReport() {
  document.getElementById('reportOverlay').classList.remove('open');
  document.body.style.overflow = 'hidden'; // dashboard is still open
}

// ── ENTER KEY ─────────────────────────────────────────────
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter') return;
  const p=document.querySelector('.ag-panel.active');
  if(!p) return;
  if(p.id==='agPanelLogin') agLogin(); else agRegister();
});

// ── BOOT: check session, run animations & charts ──────────
document.addEventListener('DOMContentLoaded',()=>{
  const sess = loadSession();
  if (sess) {
    // Resume session — find full user object
    const user = allUsers().find(u=>u.email===sess.email) || sess;
    SESSION = user;
    showSite();
    populateDashboard(user);
  } else {
    showGate();
  }

  // existing animation init (guard in case already called)
  if(typeof initAnimations==='function') initAnimations();
  if(typeof initChartsOnScroll==='function') initChartsOnScroll();
});