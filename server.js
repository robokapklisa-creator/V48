
import express from 'express';
const app=express();

app.get('/api/ultra', async (req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*');
  try{
    // BINANCE PAXG = XM LIVE 24/7
    let b=await fetch('https://api.binance.com/api/v3/ticker/price?symbol=PAXGUSDT').then(r=>r.json());
    let paxg=parseFloat(b.price);
    // GOLD SPOT LIVE
    let g=await fetch('https://api.gold-api.com/price/XAU').then(r=>r.json());
    let spot=g.price|| (paxg+33);
    res.json({spot:spot, paxg:paxg, live:true, time:Date.now()});
  }catch(e){
    res.json({spot:0, paxg:0, live:false, error:e.message});
  }
});

app.get('/', async (req,res)=>{
  let spot=0, paxg=0, isLive=false;
  try{
    let j=await fetch('https://v48-kappa.vercel.app/api/ultra').then(r=>r.json());
    if(j.paxg){paxg=j.paxg; spot=j.spot; isLive=j.live;}
    else{
      let b=await fetch('https://api.binance.com/api/v3/ticker/price?symbol=PAXGUSDT').then(r=>r.json());
      paxg=parseFloat(b.price); spot=paxg+33; isLive=true;
    }
  }catch{
    isLive=false;
  }
  if(!spot){res.send('API DOWN - refresh'); return;}
  
  const REAL_LONG=3753.15; const REAL_SHORT=3820.34;
  const lead=spot-paxg; const distDole=paxg-REAL_LONG; const distGore=REAL_SHORT-paxg;
  const eta=(lead/0.04/60).toFixed(1);
  let pct=82, txt=`82%<br>LONG ZA<br>${eta}min`, col='#ff00ff', longT=`LONG ULAZ TAČAN - LIVE`;
  if(distDole<1.5){pct=0; txt=`🔴 WAIT<br>0% - ČISTI<br>LONGOVE ${distDole.toFixed(2)}$`; col='#ff0000'; longT=`🔴 LONG BLOKIRAN`;}
  else if(distDole<10){pct=20; txt=`🟡 RIZIČNO<br>20% LONG<br>${distDole.toFixed(2)}$ OD LIQ`; col='#ffff00';}
  
  res.send(`<meta name="viewport" content="width=device-width"><style>body{background:#000;color:#0f0;font-family:monospace;padding:8px}div{border-radius:12px;padding:10px;margin:6px 0;border:2px solid}</style>
  <div style="background:${isLive?'#0f0':'#f00'};color:#000;text-align:center;font-weight:bold">V70 ${isLive?'LIVE':'FALLBACK'} | SPOT $${spot.toFixed(2)} -> PAXG $${paxg.toFixed(2)}<br>LEAD +${lead.toFixed(2)}$ | ${pct}% | ETA ${eta}min | distDole ${distDole.toFixed(2)}$</div>
  <div style="border-color:#0f0;background:#001100"><b>XM TRENUTNO<br>$${paxg.toFixed(2)} ${isLive?'PAXG LIVE BINANCE':'FALLBACK'}</b><br>SPOT $${spot.toFixed(2)} | LEAD +${lead.toFixed(2)}$</div>
  <div style="border-color:${col};background:#110011"><b>${longT}</b><br>ENTRY $${paxg.toFixed(2)}<br>TP2 $${REAL_SHORT} (+${distGore.toFixed(2)}$)<br>SL $${REAL_LONG} (-${distDole.toFixed(2)}$)</div>
  <div style="border-color:yellow;background:#222200;text-align:center;font-size:22px;font-weight:bold">BERTA V70 ${isLive?'LIVE':'FALLBACK'}<br>${txt}</div>`);
});
export default app;
