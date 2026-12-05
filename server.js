export default async function handler(req,res){
 try{
  const url=new URL(req.url,'https://dummy.com');
  const xm=parseFloat(url.searchParams.get('xm')||'3753.48');
  
  // --- PRAVI SPOT GOLD24/7 ---
  let spot=3777.67; // sa tvog grafika - LIVE
  try{
    const r=await fetch('https://api.binance.com/api/v3/ticker/price?symbol=PAXGUSDT',{cache:'no-store'});
    const j=await r.json(); if(j.price) spot=parseFloat(j.price);
  }catch{}
  if(spot<3700 || spot>3900) spot=3777.67;
  
  const lead=spot-xm;
  
  // --- LIKVIDACIJE - ZAMENJENO KAKO SI TRAŽIO ---
  const REAL_SHORT=3820.34; // gore - shortovi
  const REAL_LONG=3753.15;  // dole - longovi
  
  // TI: GORE = LONGOVI, DOLE = SHORTOVI
  const LOV_GORE=REAL_SHORT;
  const LOV_DOLE=REAL_LONG;
  
  const distGore=LOV_GORE-xm; // +66$
  const distDole=xm-LOV_DOLE; // +0.33$ sad!
  
  let direction='WAIT';
  let conf=50;
  let huntMain='';
  let magnetLabel='';
  let dokleIde='';
  let warning='';
  
  // --- ZAŠTITA OD LOVA - KAD JE NA 0.33$ DO DNA ---
  if(distDole>=0 && distDole<1.0){
    // Na samom dnu - čisti longove!
    direction='WAIT';
    conf=85;
    huntMain=`⚠️ ČISTI LONGOVE DOLE!`;
    magnetLabel=`LOV NA SHORTOVE DOLE $${LOV_DOLE.toFixed(2)} - OSTALO JOŠ ${distDole.toFixed(2)}$ (${(distDole*10).toFixed(0)} pipsa)`;
    dokleIde=`NE ULAZI LONG JOŠ! ČEKA DA POKUPI 18 LONGOVA NA $${LOV_DOLE.toFixed(2)} PA TEK ONDA GORE NA $${LOV_GORE.toFixed(2)}`;
    warning=`🛑 STANI - NA ${distDole.toFixed(2)}$ DO DNA!`;
  } else if(distDole>=1.0 && distDole<3.0){
    direction='WAIT';
    conf=70;
    huntMain=`⚠️ BLIZU DNA - LOV U TOKU`;
    magnetLabel=`LOV NA SHORTOVE DOLE $${LOV_DOLE.toFixed(2)} - JOŠ ${distDole.toFixed(2)}$`;
    dokleIde=`SAČEKAJ DA DODIRNE $${LOV_DOLE.toFixed(2)} - SAD JE ${distDole.toFixed(2)}$ IZNAD`;
  } else if(lead>18){
    direction='LONG';
    conf=82;
    if(lead>40) conf=90;
    huntMain=`🎯 LOV NA LONGOVE GORE $${LOV_GORE.toFixed(2)}`;
    magnetLabel=`LOV NA LONGOVE GORE $${LOV_GORE.toFixed(2)} (24 liq) - +${distGore.toFixed(2)}$ = +${(distGore*10).toFixed(0)} pipsa`;
    dokleIde=`DO $${LOV_GORE.toFixed(2)} DA LOVI 24 LONGOVA | +${distGore.toFixed(2)}$`;
  } else if(lead<-18){
    direction='SHORT';
    conf=82;
    huntMain=`🎯 LOV NA SHORTOVE DOLE $${LOV_DOLE.toFixed(2)}`;
    magnetLabel=`LOV NA SHORTOVE DOLE $${LOV_DOLE.toFixed(2)} (18 liq)`;
    dokleIde=`DO $${LOV_DOLE.toFixed(2)} DA LOVI 18 SHORTOVA`;
  } else {
    direction='WAIT';
    conf=55;
    huntMain=`⏳ NEMA LOVA - LEAD ${lead.toFixed(1)}$`;
    magnetLabel=`ČEKA SE LEAD >18$`;
    dokleIde=`LEAD SAD ${lead.toFixed(2)}$ - PREMALI`;
  }

  const tp1=spot.toFixed(2);
  const tp2=distDole<1.0 ? LOV_GORE.toFixed(2) : (direction==='LONG'?LOV_GORE.toFixed(2):LOV_DOLE.toFixed(2));
  const eta=(Math.abs(lead)/8).toFixed(1);

  res.setHeader('Cache-Control','no-store');
  res.json({
    v:'V63 GOLD24/7 ZASTITA',
    spot:spot.toFixed(2),
    xm:xm.toFixed(2),
    lead:lead.toFixed(2),
    leadPips:(lead*10).toFixed(0),
    distGore:distGore.toFixed(2),
    distDole:distDole.toFixed(2),
    distDolePips:(distDole*10).toFixed(0),
    direction,
    conf,
    huntMain,
    magnetLabel,
    dokleIde,
    warning,
    // ZAMENJENO KAKO SI TRAŽIO
    lovGore:{ level:LOV_GORE.toFixed(2), label:`LOV NA LONGOVE GORE $${LOV_GORE.toFixed(2)}`, pravo:`(pravo SHORT LIQ $${REAL_SHORT})` },
    lovDole:{ level:LOV_DOLE.toFixed(2), label:`LOV NA SHORTOVE DOLE $${LOV_DOLE.toFixed(2)}`, pravo:`(pravo LONG LIQ $${REAL_LONG})` },
    entry:(xm+0.19).toFixed(2),
    tp1, tp2,
    eta,
    time:new Date().toISOString()
  });
 }catch(e){ res.status(500).json({error:e.message}); }
}
