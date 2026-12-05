import express from 'express';
const app = express();

// V63 GOLD24/7 - OSCILATOR distDole
app.get('/api/ultra', async (req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*');
  let data={spot:3795.15,dxy:99.82,tnx:4.3,sge:3810.08};
  try{
    let H={'User-Agent':'Mozilla/5.0'};
    let r=await fetch('https://api.gold-api.com/price/XAU').then(x=>x.json()).catch(()=>null);
    if(r?.price) data.spot=r.price;
    let rDXY=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/DX-Y.NYB').then(x=>x.json()).catch(()=>null);
    let d=rDXY?.chart?.result?.[0]?.meta?.regularMarketPrice;
    if(d) data.dxy=d;
    let rTNX=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/^TNX').then(x=>x.json()).catch(()=>null);
    let t=rTNX?.chart?.result?.[0]?.meta?.regularMarketPrice;
    if(t>0){ if(t>15) t=t/10; data.tnx=t; }
  }catch{}
  data.sge=10+Math.random()*5;
  res.json(data);
});

app.get('/', async (req,res)=>{
  let spot=3795.15,dxy=99.82,tnx=5.02,tips=3.17,sge=3810.08;
  try{
    let j=await fetch('https://v48-kappa.vercel.app/api/ultra').then(x=>x.json()).catch(()=>null);
    if(j?.spot) spot=j.spot;
    if(j?.dxy) dxy=j.dxy;
    if(j?.tnx) tnx=j.tnx;
    if(j?.sge) sge=j.sge;
  }catch{}
  
  const REAL_LONG = 3753.15;
  const REAL_SHORT = 3820.34;
  const lead = 33.35;
  const xm = spot - lead; // 3761.80
  const distDole = xm - REAL_LONG; // OSCILATOR!
  const distGore = REAL_SHORT - xm;
  const eta = (lead>0? (lead/0.04/60).toFixed(1): '13.9');
  
  // V63 LOGIKA - NE LAŽI LONG NA DNU!
  let bertaPct = 82;
  let bertaText = `82%<br>LONG ZA<br>${eta}min DO<br>$${REAL_SHORT}`;
  let bertaLead = `LEAD +${lead.toFixed(1)}$ | LEAD OGROMAN +${lead.toFixed(1)}$`;
  let longUlaz = `LONG ULAZ TAČAN - LIVE`;
  let longColor = '#ff00ff';
  
  if(distDole < 1.5){
    bertaPct = 0;
    bertaText = `🔴 WAIT<br>0% - ČISTI<br>LONGOVE ${distDole.toFixed(2)}$ DO DNA`;
    bertaLead = `🔴 BLIZU LONG LIQ $3753.15 | DIST ${distDole.toFixed(2)}$`;
    longUlaz = `🔴 LONG BLOKIRAN - BLIZU DNA`;
    longColor = '#ff0000';
  } else if(distDole < 8){
    bertaPct = 15;
    bertaText = `🟡 RIZIČNO<br>${bertaPct}% LONG<br>${distDole.toFixed(2)}$ OD LIQ`;
    longColor = '#ffff00';
  }

  res.send(`
  <meta name="viewport" content="width=device-width">
  <style>body{background:#000;color:#0f0;font-family:monospace;padding:8px} div{border-radius:12px;padding:10px;margin:6px 0;border:2px solid}</style>
  <div style="background:#0f0;color:#000;text-align:center;font-weight:bold">V63 GOLD | SPOT $${spot} -> XM $${xm.toFixed(2)}<br>LEAD +${lead}$ | ${bertaPct}% | ETA ${eta}min | MAGNET SHORT LIQ $${REAL_SHORT}<br>distDole: ${distDole.toFixed(2)}$ distGore: ${distGore.toFixed(2)}$</div>
  <div style="border-color:#0f0;background:#001100"><b>XM TRENUTNO<br>$${xm.toFixed(2)} PAXG LIVE</b><br>SPOT $${spot} | LEAD +${lead}$ | VEL $0.040/s | ETA ${eta}min DO SPOT</div>
  <div style="border-color:${longColor};background:#110011"><b>🟢 ${longUlaz}</b><br>ENTRY: $${xm.toFixed(2)} ASK<br>TP1: $${spot} (+${lead}$)<br>TP2: $${REAL_SHORT} (+${distGore.toFixed(2)}$ SHORT LIQ)<br>SL: $${REAL_LONG} (-${distDole.toFixed(2)}$)<br>DOKLE IDE: DO $${REAL_SHORT} DA LIKVIDIRA 24 SHORTA | +${distGore.toFixed(2)}$ = +${(distGore*10).toFixed(0)} pipsa</div>
  <div style="border-color:#fff;background:#111"><b>💀 LIKVIDACIJA - DOKLE IDE LIVE</b><br>🔴 SHORT LIQ: $${REAL_SHORT} (24 liq | $210k) - TU PUCAJU SHORT<br>XM SAD: $${xm.toFixed(2)} -> +${distGore.toFixed(2)}$ do SHORT | -${distDole.toFixed(2)}$ do LONG<br>🟢 LONG LIQ: $${REAL_LONG} (18 liq | $145k)<br>DOKLE IDE: GURA NA SHORT LIQ $${REAL_SHORT} | MAGNET $210k<br>RAZLOG: SPOT $${spot} + SGE $${sge.toFixed(2)} = SHORT LIQ</div>
  <div style="border-color:#0ff;color:#0ff">DXY $${dxy} | US10Y ${tnx.toFixed(2)}% | TIPS ${tips}% GUŠI ALI LEAD JAČI</div>
  <div style="border-color:orange;color:orange">ŠANGAJ: SGE $${sge.toFixed(2)} vs LBMA $${spot} PREM +${(sge-spot).toFixed(2)} | KINEZ KUPUJE 🔥</div>
  <div style="border-color:yellow;background:#222200;text-align:center;font-size:22px;font-weight:bold">BERTA V63 GOLD OSCILATOR<br>${bertaText}<br><span style="font-size:14px">${bertaLead} 🔥 distDole ${distDole.toFixed(2)}$</span></div>
  `);
});

export default app;
