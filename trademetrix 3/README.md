# Trade Metrix — Algorithmic Trading Platform

## Deploy to Vercel (3 steps)

### Option A — Vercel CLI (fastest)
```bash
npm i -g vercel
vercel
```
Follow the prompts. Done — live in ~30 seconds.

### Option B — GitHub + Vercel Dashboard
1. Push this folder to a GitHub repo
2. Go to vercel.com → New Project → Import your repo
3. Framework Preset: **Other**
4. Root Directory: leave as `/`
5. Click **Deploy**

### Option C — Drag & Drop
1. Go to vercel.com/new
2. Drag this entire folder into the browser
3. Deploy

---

## Project Structure
```
trademetrix/
├── index.html        ← Main app (auth gate + site)
├── vercel.json       ← Routing, caching & security headers
├── .gitignore
├── README.md
└── public/
    ├── styles.css    ← All styles (47KB)
    ├── charts.js     ← Canvas charts (10KB)
    └── auth.js       ← Auth, dashboard & WhatsApp alerts (19KB)
```

## Client Login Credentials (Demo)
| Email | Password | Plan |
|---|---|---|
| client@trademetrix.tech | TM@2024 | Elite |
| demo@trademetrix.tech | Demo@123 | Growth |
| starter@trademetrix.tech | Start@123 | Foundation |

**Invitation code for new registrations:** `TM-2024`

## Custom Domain
After deploy → Vercel Dashboard → Your Project → Settings → Domains  
Add: `trademetrix.tech` or `app.trademetrix.tech`

## WhatsApp Alerts
The site sends you a WhatsApp message on every:
- New visitor
- Successful login (name, email, plan, device info)
- Failed login attempt  
- New registration

Your number is set in `auth.js` → `const ADMIN_WA = '917415660385'`

## Adding Real Clients
In `auth.js`, add to `SEED_USERS` array:
```js
{ email:'newclient@email.com', pass:'Password@123', name:'Client Name',
  plan:'Growth', capital:500000, months:[9.1,8.8,9.4,0,0,0,0,0,0,0,0,0] }
```
Months are percentage returns — set to 0 for future months.
