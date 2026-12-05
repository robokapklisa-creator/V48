import http from 'http';
const handler = async (req,res)=>{
 const url=new URL(req.url,'https://dummy');
 const xm=parseFloat(url.searchParams.get('xm')||'3754.14');
 let spot=3777.67;
 try{ const r=await fetch('https://api.binance.com/api/v3/ticker/price?symbol=PAXGUSDT',{cache:'no-store'}); const j=await r.json(); if(j.price) spot=parseFloat(j.price);}catch{}
 const lead=spot-xm;
 const REAL_SHORT=3820.34, REAL_LONG=3753.15;
 const distDole=xm-REAL_LONG, distGore=REAL_SHORT-xm;
 let dir='WAIT',conf=90,bg='#ff0000',hunt='',magnet='',dokle='';
 if(distDole>=0 && distDole<1.5){
  dir='WAIT'; conf=90; bg='#ff0000';
  hunt=`🛑 ČISTI LONGOVE DOLE! ${distDole.toFixed(2)}$ DO DNA`;
  magnet=`LOV NA SHORTOVE DOLE $${REAL_LONG}`;
  dokle=`NE ULAZI LONG! ČEKA $${REAL_LONG} PA GORE $${REAL_SHORT}`;
 }else if(lead>15){
  dir='LONG'; conf=82; bg='#00aa00';
  hunt=`🎯 LOV NA LONGOVE GORE $${REAL_SHORT}`;
  magnet=`LOV NA LONGOVE GORE $${REAL_SHORT} +${distGore.toFixed(1)}$`;
  dokle=`DO $${REAL_SHORT} DA LOVI 24 LONGOVA`;
 }else{
  dir='WAIT'; conf=55; bg='#333';
  hunt=`⏳ WAIT LEAD ${lead.toFixed(1)}$`;
 }
 const html=`<body style="background:${bg};color:white;font-family:Arial;padding:20px;text-align:center"><h1>${hunt}</h1><h2>${magnet}</h2><h2>SPOT $${spot} -> XM $${xm} | LEAD $${lead.toFixed(2)}</h2><h1 style="font-size:50px">${dir} ${conf}%</h1><h3>${dokle}</h3><p>Dist dole: ${distDole.toFixed(2)}$ | Gore: ${distGore.toFixed(2)}$</p><p>V63 GOLD24/7 ZAMENJENO - GORE LONGOVI DOLE SHORTOVI</p></body>`;
 if(url.pathname.startsWith('/api')||url.searchParams.has('xm')){ res.setHeader('Content-Type','application/json'); res.end(JSON.stringify({v:'V63',spot,xm,lead,distDole,dir,conf,hunt,magnet})); }else{ res.setHeader('Content-Type','text/html'); res.end(html); }
};
export default handler;
