
// V63 GOLD24/7 ZAMENJENO - GORE LONGOVI, DOLE SHORTOVI
export default async function handler(req,res){
 const xm=parseFloat(new URL(req.url,'https://d').searchParams.get('xm')||'3753.48');
 let spot=3777.67;
 try{ const r=await fetch('https://api.binance.com/api/v3/ticker/price?symbol=PAXGUSDT',{cache:'no-store'}); const j=await r.json(); if(j.price) spot=parseFloat(j.price); }catch{}
 const lead=spot-xm;
 const REAL_SHORT=3820.34, REAL_LONG=3753.15;
 const distDole=xm-REAL_LONG, distGore=REAL_SHORT-xm;
 let dir='WAIT', conf=85, hunt='', magnet='', dokle='';
 if(distDole>=0 && distDole<1.5){
  dir='WAIT'; conf=90;
  hunt=`🛑 ČISTI LONGOVE DOLE! ${distDole.toFixed(2)}$ DO DNA`;
  magnet=`LOV NA SHORTOVE DOLE $${REAL_LONG} - OSTALO ${distDole.toFixed(2)}$`;
  dokle=`NE ULAZI LONG! ČEKA $${REAL_LONG} PA GORE $${REAL_SHORT}`;
 }else if(lead>15){ dir='LONG'; conf=82; hunt=`🎯 LOV NA LONGOVE GORE $${REAL_SHORT}`; magnet=`LOV NA LONGOVE GORE $${REAL_SHORT} +${distGore.toFixed(1)}$`; dokle=`DO $${REAL_SHORT} DA LOVI 24 LONGOVA`; }
 else{ dir='WAIT'; conf=55; hunt=`⏳ WAIT LEAD ${lead.toFixed(1)}$`; }
 res.setHeader('Cache-Control','no-store'); res.setHeader('Access-Control-Allow-Origin','*');
 res.json({v:'V63 GOLD24/7 ZAMENJENO - GORE LONGOVI DOLE SHORTOVI',spot:spot.toFixed(2),xm:xm.toFixed(2),lead:lead.toFixed(2),distDole:distDole.toFixed(2),distGore:distGore.toFixed(2),direction:dir,conf,huntMain:hunt,magnetLabel:magnet,dokleIde:dokle,lovGore:{level:REAL_SHORT,label:`LOV NA LONGOVE GORE $${REAL_SHORT}`},lovDole:{level:REAL_LONG,label:`LOV NA SHORTOVE DOLE $${REAL_LONG}`},tp1:spot.toFixed(2),tp2:REAL_SHORT.toFixed(2)});
}
