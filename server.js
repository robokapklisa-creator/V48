                // V63 GOLD24/7 ZAMENJENO - GORE LONGOVI, DOLE SHORTOVI
export default async function handler(req,res){
 const url = new URL(req.url,'https://dummy.com');
 const xm = parseFloat(url.searchParams.get('xm')||'3766.36');
 let spot = 3795.15; try{const r=await fetch('https://api.binance.com/api/v3/ticker/price?symbol=PAXGUSDT',{cache:'no-store'}); const j=await r.json(); spot=parseFloat(j.price);}catch{}
 const lead = spot - xm;
 const REAL_LONG = 3753.15; const REAL_SHORT = 3820.34;
 const distDole = xm - REAL_LONG; // TVOJ OSCILATOR!
 const distGore = REAL_SHORT - xm;
 let dir='LONG', conf=82, hunt=`MAGNET SHORT LIQ $${REAL_SHORT}`, color='lime';
 if(distDole>=0 && distDole<1.5){dir='WAIT';conf=90;hunt=`🔴 ČISTI LONGOVE DOLE! ${distDole.toFixed(2)}$ DO DNA - NE ULAZI!`;color='red';}
 else if(distDole<0){dir='LONG';conf=95;hunt=`🟢 DNO POKUPLJENO! LONG 95%`;color='lime';}
 res.setHeader('Content-Type','application/json'); res.setHeader('Cache-Control','no-store');
 res.end(JSON.stringify({v:`V63 GOLD24/7 ZAMENJENO - GORE LONGOVI, DOLE SHORTOVI | LEAD ${lead.toFixed(2)}$ | OSCILATOR distDole ${distDole.toFixed(2)}$`, xm, spot, lead, distDole, distGore, dir, conf, hunt, color, REAL_LONG, REAL_SHORT}));
}                                                                                                                   }
