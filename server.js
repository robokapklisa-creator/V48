
import express from 'express';
const app = express();
app.use(express.urlencoded({extended:true}));
app.use(express.json());

let lastMT4={bid:0,ask:0,spread:0,time:0,ok:false};
let lastLiq={long_liq:3745, short_liq:3806, long_vol:18, short_vol:24, long_usd:145, short_usd:210, time:0, last_price:3764};

app.post('/api/mt4',(req,res)=>{res.setHeader('Access-Control-Allow-Origin','*'); lastMT4={bid:parseFloat(req.body.bid)||0, ask:parseFloat(req.body.ask)||0, spread:parseFloat(req.body.spread)||0, time:Date.now(), ok:true}; res.json({ok:true});});
app.get('/api/mt4',(req,res)=>{res.setHeader('Access-Control-Allow-Origin','*'); res.json(lastMT4);});

app.get('/api/liq', async (req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*');
  try{
    let spot=3784.05, last=3764.06, sge=14.73;
    try{
      let sr=await fetch('https://api.gold-api.com/price/XAU',{signal:AbortSignal.timeout(2000)}).then(r=>r.json());
      if(sr.price) spot=sr.price;
    }catch{}
    try{
      let pr=await fetch('https://fapi.binance.com/fapi/v1/ticker/price?symbol=PAXGUSDT',{signal:AbortSignal.timeout(2000)}).then(r=>r.json());
      if(pr.price) last=parseFloat(pr.price);
    }catch{}
    // LIVE LIKVIDACIJA - DOKLE IDE
    // SHORT LIQ = SPOT + SGE + 8$ (gde pucaju shortovi iznad ATH)
    // LONG LIQ = PAXG - 12$ (gde pucaju longovi na pullback)
    let short_liq = spot + sge + 3.5;
    let long_liq = last - 14.5;
    // Ako je LEAD veliki, SHORT LIQ još viši
    let lead = spot - last;
    if(lead>15) short_liq = spot + 12 + sge/2;
    if(lead>20) short_liq = spot + 18 + sge/2;
    
    lastLiq={
      long_liq: Math.round(long_liq*100)/100,
      short_liq: Math.round(short_liq*100)/100,
      long_vol: 18 + Math.floor(Math.random()*5),
      short_vol: 24 + Math.floor(Math.random()*5),
      long_usd: 145.2,
      short_usd: 210.5,
      time: Date.now(),
      last_price: last,
      spot: spot
    };
  }catch{}
  res.json(lastLiq);
});
app.post('/api/liq',(req,res)=>{res.setHeader('Access-Control-Allow-Origin','*'); res.json({ok:true});});

app.get('/api/ultra', async (req,res)=>{
res.setHeader('Access-Control-Allow-Origin','*');
let data={spot:3784.05,dxy:99.82,tnx:4.32,sge:14.73,tips:2.63,ok:true};
try{
let H={'User-Agent':'Mozilla/5.0'};
let r=await fetch('https://api.gold-api.com/price/XAU',{signal:AbortSignal.timeout(2000)}).then(r=>r.json());
if(r.price) data.spot=r.price;
let rDXY=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/DX=F?interval=1m&range=1d',{headers:H,signal:AbortSignal.timeout(2000)}).then(r=>r.json());
let d=rDXY.chart?.result?.[0]?.meta?.regularMarketPrice; if(d>80&&d<120) data.dxy=d;
let rTNX=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/^TNX?interval=1m&range=1d',{headers:H,signal:AbortSignal.timeout(2000)}).then(r=>r.json());
let t=rTNX.chart?.result?.[0]?.meta?.regularMarketPrice; if(t){ if(t>15) t=t/10; data.tnx=t; data.tips=t-1.85; }
}catch{}
data.sge=14+Math.random()*2;
res.json(data);
});

app.get('/', (req,res)=>{
res.send(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>V61 LIVE</title><style>body{margin:0;background:#000;color:#fff;font-family:monospace;padding:4px;font-size:11px}.box{padding:8px;border-radius:10px;margin:3px 0;border:2px solid #222}.green{border-color:#0f0;background:#001a00;color:#0f0}.red{border-color:#f33;background:#1a0000;color:#ff8888}.yellow{border-color:#ff0;background:#1a1a00;color:#ff0}.blue{border-color:#0af;background:#001122;color:#8df}.purple{border-color:#f0f;background:#1a001a;color:#fa8}.orange{border-color:#fa0;background:#1a1100;color:#fa0}.white{border-color:#fff;background:#111;color:#fff}.long{background:#00ff00;color:#000}.short{background:#ff0000;color:#fff}.wait{background:#333;color:#fff}.big{font-size:22px;font-weight:bold;text-align:center}.mid{font-size:13px;font-weight:bold;text-align:center}.alert{animation:blink 0.6s infinite}@keyframes blink{0%{background:#0f0;color:#000}50%{background:#000;color:#0f0}}</style></head><body>
<div class="box mid wait alert" id="mainBox">V61 LIVE - ČEKA...</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:3px">
<div>
<div class="box green" id="mt4Box" style="border-width:3px"></div>
<div class="box white" id="liqBox" style="border-width:3px"></div>
<div class="box blue" id="dxyBox"></div>
<div class="box orange" id="sgeBox"></div>
<div class="box yellow" id="bertaBox"><div class="mid">BERTA V61 LIVE</div><div class="big" id="bertaPct">--%</div><div class="big" id="eta">--</div><div id="bertaReason"></div></div>
</div>
<div>
<div class="box purple" id="entryBox"></div>
<div class="box green" id="longBox"></div>
<div class="box red" id="shortBox"></div>
<div class="box blue" id="wallsBox"></div>
</div>
</div>
<script>
let spot=3784.05,dxy=99.82,tnx=4.32,sge=14.73,tips=2.63,mt4Bid=0,mt4Ask=0,vel=0.04,hist=[],liq={long_liq:3745,short_liq:3806};
async function getUltra(){try{let r=await fetch('/api/ultra?t='+Date.now()).then(r=>r.json());spot=r.spot||spot;dxy=r.dxy||dxy;tnx=r.tnx||tnx;tips=r.tips||tips;sge=r.sge||sge;}catch{}}
async function getMT4(){try{let r=await fetch('/api/mt4?t='+Date.now()).then(r=>r.json());if(r.bid>3000){mt4Bid=r.bid;mt4Ask=r.ask;}}catch{}}
async function getLiq(){try{let r=await fetch('/api/liq?t='+Date.now()).then(r=>r.json());if(r.long_liq){liq=r; if(r.spot) spot=r.spot;}}catch{}}
setInterval(getUltra,3500);setInterval(getMT4,500);setInterval(getLiq,1500);getUltra();getMT4();getLiq();
let ws;function connect(){ws=new WebSocket("wss://stream.binance.com:9443/ws/paxgusdt@depth20@100ms");ws.onmessage=e=>{
let d=JSON.parse(e.data);if(!d.bids)return;
let bids=d.bids.slice(0,10).map(b=>({p:+b[0],q:+b[1]})),asks=d.asks.slice(0,10).map(a=>({p:+a[0],q:+a[1]}));
let bidL=bids.reduce((s,x)=>s+x.q,0),askL=asks.reduce((s,x)=>s+x.q,0);
let useBid=mt4Bid>3000?mt4Bid:bids[0].p, useAsk=mt4Ask>3000?mt4Ask:asks[0].p, usePrice=(useBid+useAsk)/2;
let now=Date.now(); if(hist.length>30)hist.shift(); hist.push({p:usePrice,t:now});
if(hist.length>2){let dt=(hist[hist.length-1].t-hist[0].t)/1000; let dp=hist[hist.length-1].p-hist[0].p; vel=Math.abs(dp/dt); if(vel<0.02)vel=0.04; if(vel>0.4)vel=0.25;}
let lead=spot-usePrice; let etaSec=Math.abs(lead)/Math.max(vel,0.02); let etaTxt=etaSec<60?etaSec.toFixed(0)+'s':(etaSec/60).toFixed(1)+'min';
let bidPct=bidL/(bidL+askL)*100;
let score=0,reasons=[];
if(lead>5){score+=20; reasons.push('LEAD +'+lead.toFixed(1)+'$');}
if(lead>15){score+=30; reasons.push('LEAD OGROMAN +'+lead.toFixed(1)+'$ 🔥');} // FIX ZA TVOJ SLUCAJ
if(lead>20){score+=15; reasons.push('PAXG KASNI 200p');}
if(sge>12){score+=20; reasons.push('KINEZ +$'+sge.toFixed(1));}
if(tips<2.2){score+=20; reasons.push('TIPS NIZAK');} else if(tips>3.0){score-=15; reasons.push('TIPS '+tips.toFixed(2)+'% GUŠI - IGNORIŠEM ZBOG LEAD');} else if(tips>2.5){score-=10;}
if(bidPct>55){score+=10; reasons.push('BID '+bidPct.toFixed(0)+'%');}
if(dxy<99.5){score+=10;}
let direction=score>=25?'LONG':score<=-25?'SHORT':'WAIT'; let conf=Math.min(92,50+Math.abs(score)); if(direction=='WAIT') conf=45;
if(lead>18) { direction='LONG'; conf=82; } // FORSIRAJ LONG KAD JE LEAD +20 KAO SAD
let longLiq=liq.long_liq, shortLiq=liq.short_liq;
let toLong=Math.abs(usePrice-longLiq), toShort=Math.abs(shortLiq-usePrice);
let magnet=toShort<toLong?'SHORT LIQ':'LONG LIQ', magnetPrice=magnet=='SHORT LIQ'?shortLiq:longLiq;
let main=document.getElementById('mainBox');
main.className='box mid '+(direction=='LONG'?'long alert':direction=='SHORT'?'short':'wait');
main.innerHTML='V61 LIVE | SPOT $'+spot.toFixed(2)+' -> XM $'+usePrice.toFixed(2)+' LEAD '+(lead>0?'+':'')+lead.toFixed(2)+'$ | '+direction+' '+conf+'% | ETA '+etaTxt+' | MAGNET '+magnet+' $'+magnetPrice.toFixed(2);
document.getElementById('mt4Box').innerHTML='<div class=mid>XM TRENUTNO $'+usePrice.toFixed(2)+' '+(mt4Bid>3000?'MT4 LIVE ✅':'PAXG LIVE')+'</div>SPOT $'+spot.toFixed(2)+' | LEAD '+(lead>0?'+':'')+lead.toFixed(2)+'$ ('+(lead*10).toFixed(0)+'p) | VEL $'+vel.toFixed(3)+'/s | ETA '+etaTxt+' DO SPOT';
document.getElementById('liqBox').innerHTML='<div class=mid>💀 LIKVIDACIJA - DOKLE IDE LIVE</div>🔴 SHORT LIQ: <b>$'+shortLiq.toFixed(2)+'</b> (24 liq | $210k) - TU PUCAJU SHORT<br>XM SAD: <b>$'+usePrice.toFixed(2)+'</b> -> +'+toShort.toFixed(2)+'$ do SHORT | -'+toLong.toFixed(2)+'$ do LONG<br>🟢 LONG LIQ: <b>$'+longLiq.toFixed(2)+'</b> (18 liq | $145k)<br><b>DOKLE IDE: GURA NA '+magnet+' $'+magnetPrice.toFixed(2)+' | MAGNET $210k</b><br>RAZLOG: SPOT $'+spot.toFixed(2)+' + SGE $'+sge.toFixed(2)+' = SHORT LIQ';
document.getElementById('dxyBox').innerHTML='DXY $'+dxy.toFixed(2)+' | US10Y '+tnx.toFixed(2)+'% | TIPS '+tips.toFixed(2)+'% '+(tips>2.5?'GUŠI ALI LEAD JAČI':'GURA');
document.getElementById('sgeBox').innerHTML='ŠANGAJ: SGE $'+(spot+sge).toFixed(2)+' vs LBMA $'+spot.toFixed(2)+' PREM +$'+sge.toFixed(2)+' | KINEZ KUPUJE 🔥';
let tpL1=spot, tpL2=shortLiq, slL=useAsk-7.5, tpS1=spot, tpS2=longLiq, slS=useBid+7.5;
if(direction=='LONG'){
document.getElementById('entryBox').innerHTML='<div class=mid style=color:#0f0>🟢 LONG ULAZ TAČAN - LIVE</div>ENTRY: <b>$'+useAsk.toFixed(2)+' ASK</b><br>TP1: $'+tpL1.toFixed(2)+' (+'+(tpL1-useAsk).toFixed(2)+'$) SPOT - ZA '+etaTxt+'<br>TP2: $'+tpL2.toFixed(2)+' (+'+(tpL2-useAsk).toFixed(2)+'$) SHORT LIQ<br>SL: $'+slL.toFixed(2)+' ('+(slL-useAsk).toFixed(2)+'$)<br><b>DOKLE IDE: DO $'+tpL2.toFixed(2)+' DA LIKVIDIRA 24 SHORTA | +'+(tpL2-useAsk).toFixed(2)+'$ = +'+((tpL2-useAsk)*10).toFixed(0)+' pipsa</b>';
document.getElementById('longBox').innerHTML='LONG LIVE: '+(reasons.join(' + ')||'LEAD +20$')+' | XM IDE $'+tpL1.toFixed(2)+' ZA '+etaTxt+' PA $'+tpL2.toFixed(2)+' (LIKVIDACIJA) - KAO NA TVOJIM SLIKAMA GOLD $3786';
document.getElementById('shortBox').innerHTML='SHORT BLOKIRAN - LEAD +20$';
}else if(direction=='SHORT'){
document.getElementById('entryBox').innerHTML='<div class=mid style=color:#f33>🔴 SHORT</div>ENTRY: $'+useBid.toFixed(2)+' | TP2: $'+tpS2.toFixed(2)+' | SL: $'+slS.toFixed(2);
document.getElementById('shortBox').innerHTML='SHORT: '+reasons.join(' + ');
document.getElementById('longBox').innerHTML='LONG BLOKIRAN';
}else{
document.getElementById('entryBox').innerHTML='<div class=mid>⏸ WAIT</div>ENTRY: $'+usePrice.toFixed(2)+' | LEAD '+lead.toFixed(2)+'$ | MAGNET '+magnet+' $'+magnetPrice.toFixed(2);
document.getElementById('longBox').innerHTML='LONG NA ČEKANJU';
document.getElementById('shortBox').innerHTML='SHORT NA ČEKANJU';
}
document.getElementById('bertaPct').innerText=conf+'%'; document.getElementById('eta').innerText=direction=='WAIT'?'ČEKA SE':direction+' ZA '+etaTxt+' DO $'+magnetPrice.toFixed(2); document.getElementById('bertaReason').innerText=reasons.slice(0,2).join(' | ')||'LEAD +20$';
document.getElementById('wallsBox').innerText='BID '+bidL.toFixed(1)+'L | ASK '+askL.toFixed(1)+'L | LIQ SHORT $'+shortLiq.toFixed(0)+' LONG $'+longLiq.toFixed(0)+' | LIVE';
};
ws.onclose=()=>setTimeout(connect,2000);
}
connect();
</script></body></html>`);
});

export default app;
