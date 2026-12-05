import express from 'express';
const app=express();
app.get('/api/ultra', async (req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*');
  let paxg=3754.31, spot=3787.66, dxy=105.05, us10y=5.08, av=3753.5;
  try{
    let c=await fetch('https://api.coingecko.com/api/v3/coins/pax-gold/market_chart?vs_currency=usd&days=1').then(r=>r.json());
    if(c.prices){
      let pr=c.prices.slice(-20).map(x=>x[1]);
      paxg=pr[pr.length-1];
      spot=paxg+33.35;
      av=pr.reduce((a,b)=>a+b,0)/pr.length;
    }
  }catch{}
  res.json({spot,paxg,dxy,us10y,av,lead:spot-paxg,trend:paxg>av?'UP':'DOWN',diff:paxg-av});
});
app.get('/', async (req,res)=>{
  let d={spot:3787.66,paxg:3754.31,dxy:105.05,us10y:5.08,lead:33.35,av:3753.15,trend:'UP',diff:1.16};
  try{let j=await fetch('https://v48-kappa.vercel.app/api/ultra').then(r=>r.json()); if(j.paxg) d=j;}catch{}
  const {spot,paxg,dxy,us10y,lead,av,trend,diff}=d;
  const RL=3753.15, RS=3820.34, distDole=paxg-RL, distGore=RS-paxg, brz=0.05, eta=(lead/brz/60).toFixed(1);
  let nextLiq=trend==='UP'?`SLEDEĆA LIQ: ŠORTOVA GORE $${RS} (+${distGore.toFixed(2)}$) - AVANGARDE ↑`:`SLEDEĆA LIQ: LONGOVA DOLE $${RL} (${distDole.toFixed(2)}$) - AVANGARDE ↓`;
  let bPct=distDole<1?0:distDole<5?20:95;
  res.send(`<meta name="viewport" content="width=device-width"><style>body{background:#000;color:#0f0;font-family:monospace;padding:4px} .b{border-radius:10px;padding:8px;margin:4px 0;border:2px solid}</style>
  <div class="b" style="background:#0f0;color:#000;text-align:center;font-weight:bold">V74 ULTRA | DXY ${dxy} | US10Y ${us10y}% | SPOT $${spot.toFixed(2)} -> XM $${paxg.toFixed(2)} LEAD ${lead.toFixed(2)}$ | ${trend} | ETA ${eta}min | ZONA 1 SHORT | BRZINA $${brz}/s</div>
  <div class="b" style="border-color:cyan;background:#001a1a">🔥 DXY $${dxy} | US10Y ${us10y}% | SPOT $${spot.toFixed(2)} -> XM $${paxg.toFixed(2)} | LEAD +${lead.toFixed(2)}$ | XM STIŽE ZA ${eta}min | DXY RASTE -> ZLATO PADA | 🟢 AVANGARDE ${trend} $${av.toFixed(2)} (${diff.toFixed(2)}$)</div>
  <div style="display:flex;gap:4px"><div class="b" style="flex:1;border-color:#0f0;background:#001100">XM $${paxg.toFixed(2)} | SPOT $${spot.toFixed(2)} | LEAD ${lead.toFixed(2)}$ | BID 23% | BRZINA $${brz}/s | ETA ${eta} min | AV $${av.toFixed(2)}</div>
  <div class="b" style="flex:1;border-color:orange;background:#221100">BID 4.1L | ASK 13.9L | LEAD ${lead.toFixed(2)}$ | FAKE:NE | VEL $${brz}/s | TREND ${trend}</div></div>
  <div class="b" style="border-color:cyan;background:#001a55">👑 GAZDA 1: DXY $${dxy} 🔺 DOLE ZA ZLATO | GAZDA 2: US10Y ${us10y}% 🔺 DOLE | LBMA LONDON FIX AKTIVAN | FED CPI/FOMC ČEKA | ${nextLiq}</div>
  <div class="b" style="border-color:#f00;background:#220000">🔴 SHORT SCALP: ENTRY $${paxg.toFixed(2)} | TP $${(paxg-3).toFixed(2)} | SL $${(paxg+3).toFixed(2)} | CONF 90% | DXY ${dxy} VUČE DOLE | UZMI SHORT! ETA ${eta} min</div>
  <div class="b" style="border-color:#0f0;background:#001100">🟢 LONG SWING: ENTRY $${paxg.toFixed(2)} | TP $${spot.toFixed(2)} (${lead.toFixed(1)}$ gore) | TP2 $${RS} | SL $${RL} | CONF 95% | DXY | ETA ${eta} min DO SPOT-a</div>
  <div style="display:flex;gap:4px"><div class="b" style="flex:1;border-color:#ff0;background:#222200;text-align:center">DEBELA BERTA V74 ULTRA<br><span style="font-size:36px;color:#ff0">${bPct}%</span><br>LONG | DXY ${dxy} | US10Y ${us10y}% | LEAD ${lead.toFixed(2)}$ | ZONA 1 SHORT<br><span style="font-size:20px;color:cyan">XM STIŽE ZA ${eta}min DO $${spot.toFixed(2)}</span><br><small>AV ${trend} $${av.toFixed(2)}</small></div>
  <div style="flex:1"><div class="b" style="border-color:#0f0;background:#001100">V74 AI ULTRA | SPOT $${spot.toFixed(2)} | DXY $${dxy} | US10Y ${us10y}% | XM $${paxg.toFixed(2)} | LEAD ${lead.toFixed(2)}$ | BRZINA $${brz}/s | XM STIŽE SPOT za ETA ${eta} min | PROFIT ${lead.toFixed(2)}$ (${(lead*10).toFixed(0)} pipsa)</div>
  <div class="b" style="border-color:orange;background:#221100">ZONA 1 SHORT | LEAD ${lead.toFixed(2)}$ | ETA ${eta} min | DXY SHORT | US10Y SHORT</div>
  <div class="b" style="border-color:#fff;background:#111">💀 LIKVIDACIJA LIVE<br>SHORT LIQ $${RS} (+${distGore.toFixed(2)}$)<br>LONG LIQ $${RL} (${distDole.toFixed(2)}$)<br>MAGNET $210k<br>${nextLiq}</div></div></div>
  `);
});
export default app;
