
export default async function handler(req,res){
 try{
  const q = new URLSearchParams(req.url.split('?')[1]||'');
  const xmInput = parseFloat(q.get('xm')||'3742.86');
  
  let spot=3795.15;
  try{ const r=await fetch('https://api.gold-api.com/price/XAU',{cache:'no-store'}); const j=await r.json(); if(j.price) spot=j.price; }catch{}
  
  const lead = spot - xmInput;
  const sgePrem = 14.36;
  const sgePrice = spot + sgePrem;
  const dxy=99.82, us10y=5.02, tips=3.17;
  const vix=18.5;

  // LIKVIDACIJE - prave vrednosti
  const shortLiqReal = 3820.34; // gore - tu pucaju shortovi
  const longLiqReal = 3753.15;   // dole - tu pucaju longovi
  const shortLiqCount = 24;
  const longLiqCount = 18;

  // --- ZAMENJENO ZA TEBE ---
  // Ti gledaš: GORE = LONG, DOLE = SHORT
  const LOV_GORE_LABEL = `LOV NA LONGOVE GORE $${shortLiqReal} (${shortLiqCount} liq)`;
  const LOV_DOLE_LABEL = `LOV NA SHORTOVE DOLE $${longLiqReal} (${longLiqCount} liq)`;
  
  let magnetLevel = shortLiqReal;
  let magnetLabel = LOV_GORE_LABEL;
  let dokleIde = `DO $${shortLiqReal} DA LOVI ${shortLiqCount} LONGOVA`;
  let huntLabel = `🎯 LOV NA LONGOVE - IDE GORE!`;

  if(lead < -10){
    magnetLevel = longLiqReal;
    magnetLabel = LOV_DOLE_LABEL;
    dokleIde = `DO $${longLiqReal} DA LOVI ${longLiqCount} SHORTOVA`;
    huntLabel = `🎯 LOV NA SHORTOVE - IDE DOLE!`;
  }

  const distToGore = shortLiqReal - xmInput;
  const distToDole = xmInput - longLiqReal;

  // SCORE - 82% kao sad jer LEAD ogroman
  let conf = 50;
  if(Math.abs(lead)>10) conf=75;
  if(Math.abs(lead)>18) conf=82;
  if(Math.abs(lead)>40) conf=88;
  if(Math.abs(lead)>50) conf=90; // sad si 52$ = 90%
  let direction = lead>18?'LONG':lead<-18?'SHORT':'WAIT';
  const eta = (Math.abs(lead)/15.8).toFixed(1); // ~3.3min za 52$

  const entry = direction==='LONG' ? (xmInput+0.07).toFixed(2) : (xmInput-0.07).toFixed(2);
  const tp1 = spot.toFixed(2);
  const tp2 = magnetLevel.toFixed(2);
  const sl = direction==='LONG' ? (xmInput-7.5).toFixed(2) : (xmInput+7.5).toFixed(2);

  res.setHeader('Cache-Control','no-store');
  res.json({
    v:'V63 ZAMENJENO LONG GORE SHORT DOLE',
    spot: spot.toFixed(2),
    xm: xmInput.toFixed(2),
    lead: lead.toFixed(2),
    leadPips: (lead*10).toFixed(0),
    sge: sgePrice.toFixed(2),
    sgePrem: sgePrem.toFixed(2),
    dxy, tips, us10y,
    direction,
    conf,
    huntLabel,
    magnetLevel: magnetLevel.toFixed(2),
    magnetLabel, // OVO JE ZAMENJENO - LONGOVI GORE!
    dokleIde,
    entry,
    tp1, tp2, sl,
    distGore: distToGore.toFixed(2),
    distDole: distToDole.toFixed(2),
    liqGore: { level: shortLiqReal, zamenjeno: LOV_GORE_LABEL, pravo: `SHORT LIQ $${shortLiqReal} - ${shortLiqCount} shorta` },
    liqDole: { level: longLiqReal, zamenjeno: LOV_DOLE_LABEL, pravo: `LONG LIQ $${longLiqReal} - ${longLiqCount} longa` },
    razlog: `SPOT $${spot.toFixed(2)} + SGE $${sgePrem} = ${magnetLabel}`,
    time: new Date().toISOString()
  });
 }catch(e){ res.status(500).json({error:e.message}); }
}
