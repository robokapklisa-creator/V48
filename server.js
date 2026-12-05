const handler = async (req,res)=>{
 const url=new URL(req.url,'https://dummy');
 const xm=parseFloat(url.searchParams.get('xm')||'3754.14');
 let spot=3777.67;
 try{ 
  const r=await fetch('https://api.binance.com/api/v3/ticker/price?symbol=PAXGUSDT',{cache:'no-store'}); 
  const j=await r.json(); 
  if(j.price) spot=parseFloat(j.price);
 }catch{}
 
 const lead=spot-xm;
 const REAL_SHORT=3820.34; 
 const REAL_LONG=3753.15;
 const distDole=xm-REAL_LONG; 
 const distGore=REAL_SHORT-xm;
 
 let dir='WAIT',conf=90,bg='#cc0000',hunt='',magnet='',dokle='',emoji='🛑';
 
 // ZAMENJENO KAKO SI TRAŽIO - GORE LONGOVI, DOLE SHORTOVI
 // + ZAŠTITA KAD JE NA 0.99$ DO DNA
 if(distDole>=0 && distDole<1.5){
  dir='WAIT'; conf=90; bg='#cc0000'; emoji='🛑';
  hunt=`ČISTI LONGOVE DOLE! ${distDole.toFixed(2)}$ DO DNA`;
  magnet=`LOV NA SHORTOVE DOLE $${REAL_LONG}`;
  dokle=`NE ULAZI LONG! ČEKA DA POKUPI 18 LONGOVA NA $${REAL_LONG} PA TEK ONDA GORE NA $${REAL_SHORT}`;
 }else if(distDole>=1.5 && distDole<3){
  dir='WAIT'; conf=70; bg='#ff6600';
  hunt=`BLIZU DNA - LOV U TOKU`;
  magnet=`LOV NA SHORTOVE DOLE $${REAL_LONG} - JOŠ ${distDole.toFixed(2)}$`;
  dokle=`SAČEKAJ DA DODIRNE $${REAL_LONG}`;
 }else if(lead>15){
  dir='LONG'; conf=82; bg='#00aa00'; emoji='🎯';
  hunt=`LOV NA LONGOVE GORE $${REAL_SHORT}`;
  magnet=`LOV NA LONGOVE GORE $${REAL_SHORT} +${distGore.toFixed(1)}$ = +${(distGore*10).toFixed(0)} pipsa`;
  dokle=`DO $${REAL_SHORT} DA LOVI 24 LONGOVA`;
 }else{
  dir='WAIT'; conf=55; bg='#333333';
  hunt=`NEMA LOVA - LEAD ${lead.toFixed(1)}$`;
  magnet=`ČEKA SE LEAD >15$`;
  dokle=`LEAD SAD ${lead.toFixed(2)}$ - PREMALI`;
 }

 const html=`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>V63 GOLD24/7</title></head><body style="background:${bg};color:white;font-family:Arial,sans-serif;padding:15px;text-align:center;min-height:100vh;margin:0">
 <div style="max-width:600px;margin:0 auto">
 <div style="background:rgba(0,0,0,0.3);padding:15px;border-radius:15px;margin-bottom:15px"><h1 style="margin:0;font-size:22px">${emoji} ${hunt}</h1></div>
 <div style="background:rgba(0,0,0,0.5);padding:15px;border-radius:15px;margin-bottom:15px"><h2 style="margin:0;font-size:18px">${magnet}</h2><p style="margin:10px 0 0 0;font-size:16px">${dokle}</p></div>
 <div style="background:black;padding:20px;border-radius:15px;margin-bottom:15px"><h3 style="margin:0">SPOT GOLD24/7 $${spot.toFixed(2)} -> XM $${xm.toFixed(2)}</h3><h3 style="margin:10px 0">LEAD $${lead.toFixed(2)} = ${(lead*10).toFixed(0)} pipsa | DOLE ${distDole.toFixed(2)}$ | GORE ${distGore.toFixed(2)}$</h3><h1 style="font-size:48px;margin:15px 0">${dir} ${conf}%</h1><p>ENTRY: $${(xm+0.19).toFixed(2)} | TP1: $${spot.toFixed(2)} | TP2: $${REAL_SHORT}</p></div>
 <div style="background:rgba(0,0,0,0.3);padding:10px;border-radius:10px;font-size:12px"><p style="margin:5px">V63 GOLD24/7 ZAMENJENO - GORE LONGOVI DOLE SHORTOVI</p><p style="margin:5px">PRAVO: LONG LIQ $${REAL_LONG} (18) | SHORT LIQ $${REAL_SHORT} (24)</p><p style="margin:5px">ZAMENJENO: LOV NA SHORTOVE DOLE $${REAL_LONG} | LOV NA LONGOVE GORE $${REAL_SHORT}</p></div>
 </div></body></html>`;

 res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Type','text/html; charset=utf-8');
 res.end(html);
};
export default handler;
