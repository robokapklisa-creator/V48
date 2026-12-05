import express from 'express';
const app=express();

app.get('/api/ultra', async (req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*');
  let spot=3783.33, paxg=3750.12, live=false;
  try{
    // COINGECKO PAXG - RADI NA VERCELU 100%
    let c=await fetch('https://api.coingecko.com/api/v3/simple/price?ids=pax-gold&vs_currencies=usd').then(r=>r.json());
    if(c['pax-gold']?.usd){paxg=c['pax-gold'].usd; spot=paxg+33.35; live=true;}
  }catch{}
  res.json({spot,paxg,live});
});

app.get('/', async (req,res)=>{
  let spot=3783.33, paxg=3750.12, isLive=false;
  try{
    let j=await fetch('https://v48-kappa.vercel.app/api/ultra').then(r=>r.json()).catch(()=>null);
    if(j){spot=j.spot; paxg=j.paxg; isLive=j.live;}
    if(!paxg){
      let c=await fetch('https://api.coingecko.com/api/v3/simple/price?ids=pax-gold&vs_currencies=usd').then(r=>r.json());
      if(c['pax-gold']?.usd){paxg=c['pax-gold'].usd; spot=paxg+33.35; isLive=true;}
    }
  }catch{}
  
  const REAL_LONG=3753.15; const REAL_SHORT=3820.34;
  const lead=spot-paxg; const distDole=paxg-REAL_LONG; const distGore=REAL_SHORT-paxg; const eta=(lead/0.04/60).toFixed(1);
  let pct=82, txt=`82%<br>LONG ZA<br>${eta}min`, col='#ff00ff', lt=`LONG ULAZ TAČAN - LIVE`;
  if(distDole<3){pct=0; txt=`🔴 WAIT<br>0% - ČISTI<br>LONGOVE ${distDole.toFixed(2)}$`; col='#ff0000'; lt=`🔴 LONG BLOKIRAN - BLIZU DNA`;}
  else if(distDole<10){pct=20; txt=`🟡 RIZIČNO<br>20% LONG<br>${distDole.toFixed(2)}$`; col='#ffff00';}
  
  res.send(`<meta name="viewport" content="width=device-width"><style>body{background:#000;color:#0f0;font-family:monospace;padding:8px}div{border-radius:12px;padding:10px;margin:6px 0;border:2px solid}</style>
  <div style="background:${isLive?'#0f0':'#ff0'};color:#000;text-align:center;font-weight:bold">V71 ${isLive?'LIVE COINGECKO':'FALLBACK $3783'} | SPOT $${spot.toFixed(2)} -> PAXG $${paxg.toFixed(2)}<br>LEAD +${lead.toFixed(2)}$ | ${pct}% | distDole ${distDole.toFixed(2)}$</div>
  <div style="border-color:#0f0;background:#001100"><b>XM TRENUTNO<br>$${paxg.toFixed(2)} ${isLive?'LIVE':''} PAXG</b><br>SPOT $${spot.toFixed(2)} | ETA ${eta}min</div>
  <div style="border-color:${col};background:#110011"><b>${lt}</b><br>ENTRY $${paxg.toFixed(2)}<br>TP2 $${REAL_SHORT} (+${distGore.toFixed(2)}$)<br>SL $${REAL_LONG} (-${distDole.toFixed(2)}$)</div>
  <div style="border-color:#fff;background:#111"><b>💀 LIKVIDACIJA</b><br>SHORT $${REAL_SHORT} | XM $${paxg.toFixed(2)} -> +${distGore.toFixed(2)}$ do SHORT | -${distDole.toFixed(2)}$ do LONG<br>LONG $${REAL_LONG}<br>MAGNET $210k</div>
  <div style="border-color:yellow;background:#222200;text-align:center;font-size:22px;font-weight:bold">BERTA V71 ${isLive?'LIVE':'FALLBACK'}<br>${txt}</div>`);
});
export default app;
