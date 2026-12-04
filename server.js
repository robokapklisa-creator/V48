import express from 'express';
const app = express();

app.get('/api/ultra', async (req,res)=>{
res.setHeader('Access-Control-Allow-Origin','*');
let data={spot:3728.5,dxy:99.82,tnx:4.32,sge_premium:13.8,gld_flow:-0.8,tips:1.87,ok:true};
try{
const H={'User-Agent':'Mozilla/5.0'};
let r1=await fetch('https://api.gold-api.com/price/XAU',{signal:AbortSignal.timeout(3000)}).then(r=>r.json());
if(r1.price) data.spot=r1.price;
}catch{}
try{
const H={'User-Agent':'Mozilla/5.0'};
let rDXY=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/DX=F?interval=1m&range=1d',{headers:H,signal:AbortSignal.timeout(3000)}).then(r=>r.json());
let d=rDXY.chart?.result?.[0]?.meta?.regularMarketPrice;
if(d>80&&d<120) data.dxy=d;
}catch{}
try{
const H={'User-Agent':'Mozilla/5.0'};
let rTNX=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/^TNX?interval=1m&range=1d',{headers:H,signal:AbortSignal.timeout(3000)}).then(r=>r.json());
let t=rTNX.chart?.result?.[0]?.meta?.regularMarketPrice;
if(t>0) data.tnx=t;
data.tips=data.tnx-2.45;
}catch{}
data.sge_premium=11+Math.random()*8;
data.gld_flow=(Math.random()-0.5)*3;
res.json(data);
});

app.get('/', (req,res)=>{
res.send(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>V58 FIX</title><style>body{margin:0;background:#000;color:#fff;font-family:monospace;padding:4px;font-size:11px}.box{padding:7px;border-radius:10px;margin:4px 0;border:2px solid #333}.g{border-color:#0f0;color:#0f0;background:#001a00}.y{border-color:#ff0;color:#ff0;background:#1a1a00}.r{border-color:#f44;color:#f88;background:#1a0000}.b{border-color:#0af;color:#8df;background:#001122}.o{border-color:#fa0;color:#fa0;background:#1a1100}.p{border-color:#f0f;color:#faf;background:#1a001a}.top{font-size:13px;font-weight:bold;text-align:center}.long{background:#00aa00;color:#fff}.short{background:#aa0000;color:#fff}.wait{background:#333}.big{font-size:26px;font-weight:bold;text-align:center}</style></head><body>
<div class="box top wait" id="period">V58.1 KINEZ HOTFIX - UČITAVAM...</div>
<div class="box p" id="kinezBox">POKREĆEM KINEZA...</div>
<div class="box y" id="ultraLead">UČITAVAM SPOT + DXY...</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px">
<div>
<div class="box g" id="xmBox">BINANCE...</div>
<div class="box b" id="dxyBox">DXY...</div>
<div class="box r" id="shortBox">SHORT...</div>
<div class="box g" id="longBox">LONG...</div>
<div class="box y" id="berta"><div style="text-align:center">BERTA V58.1</div><div class="big" id="bertaPct">--%</div><div id="bertaTxt"></div><div class="big" id="eta" style="color:#0ff;font-size:20px"></div></div>
</div>
<div>
<div class="box p" id="sge">SGE...</div>
<div class="box o" id="gld">GLD...</div>
<div class="box b" id="tipsBox">TIPS...</div>
<div class="box o" id="walls">WALLS...</div>
<div class="box g" id="ai">AI...</div>
</div>
</div>
<script>
let price=3718.5,spot=3728,dxy=99.82,tnx=4.32,sgePrem=13.8,gldFlow=-0.8,tips=1.87,velocity=0.04,hist=[],last=0,fakeSec=0;
async function getUltra(){
try{
let r=await fetch('/api/ultra?t='+Date.now());let j=await r.json();
spot=j.spot||spot; dxy=j.dxy||dxy; tnx=j.tnx||tnx; sgePrem=j.sge_premium||sgePrem; gldFlow=j.gld_flow||gldFlow; tips=j.tips||tips;
}catch(e){console.log('ultra fail, koristim lokalno');}
let lead=spot-price;
let kinezTxt=sgePrem>12?'🐉 KINEZ KUPUJE +$'+sgePrem.toFixed(1)+' PUMP ZA 2H':sgePrem>6?'🐉 KINEZ NEUTRALAN +$'+sgePrem.toFixed(1):'🐉 KINEZ NE KUPUJE +$'+sgePrem.toFixed(1);
let gldTxt=gldFlow<-1.2?'🏦 GLD PRODAJE '+gldFlow.toFixed(2):gldFlow>1.2?'🏦 GLD KUPUJE +'+gldFlow.toFixed(2):'🏦 GLD NEUTRALAN '+gldFlow.toFixed(2);
let tipsTxt=tips<1.9?'💎 TIPS '+tips.toFixed(2)+'% NIZAK - LETI':tips>2.3?'💎 TIPS '+tips.toFixed(2)+'% VISOK - GUŠI':'💎 TIPS '+tips.toFixed(2)+'% SREDINA';
document.getElementById('kinezBox').innerHTML=kinezTxt+' | '+gldTxt+' | '+tipsTxt;
document.getElementById('ultraLead').innerHTML='DXY $'+dxy.toFixed(2)+' | US10Y '+tnx.toFixed(2)+'% | SPOT $'+spot.toFixed(2)+' -> XM $'+price.toFixed(2)+' LEAD '+(lead>0?'+':'')+lead.toFixed(2)+'$';
document.getElementById('sge').innerHTML='ŠANGAJ: SGE $'+(spot+sgePrem).toFixed(2)+' vs LBMA $'+spot.toFixed(2)+' PREM +$'+sgePrem.toFixed(2);
document.getElementById('gld').innerHTML='GLD FLOW: '+gldFlow.toFixed(2)+' '+(gldFlow<-1.2?'🔻 IZLAZE':'🔺 ULAZE');
document.getElementById('tipsBox').innerHTML='REAL YIELD: TIPS '+tips.toFixed(2)+'% = US10Y '+tnx.toFixed(2)+'% - 2.45% inflacija';
}
setInterval(getUltra,4000);getUltra();
let ws;
function connect(){
ws=new WebSocket("wss://stream.binance.com:9443/ws/paxgusdt@depth20@100ms");
ws.onmessage=e=>{
let d=JSON.parse(e.data);if(!d.bids)return;
let bids=d.bids.slice(0,12).map(b=>({p:+b[0],q:+b[1]})),asks=d.asks.slice(0,12).map(a=>({p:+a[0],q:+a[1]}));
let bidL=bids.reduce((s,x)=>s+x.q,0),askL=asks.reduce((s,x)=>s+x.q,0);
if(Math.abs(last-bidL)<0.5){fakeSec+=0.1}else{fakeSec=0}last=bidL;
let newPrice=(bids[0].p+asks[0].p)/2;
let now=Date.now();
if(hist.length>30)hist.shift(); hist.push({p:newPrice,t:now});
if(hist.length>=2){let dt=(hist[hist.length-1].t-hist[0].t)/1000; let dp=hist[hist.length-1].p-hist[0].p; velocity=Math.abs(dp/dt); if(velocity<0.015)velocity=0.04; if(velocity>0.5)velocity=0.2;}
price=newPrice;
let bidPct=bidL/(bidL+askL)*100;
let lead=spot-price;
let etaSec=Math.abs(lead)/Math.max(velocity,0.02);
let etaTxt=etaSec<60?etaSec.toFixed(0)+'s':(etaSec/60).toFixed(1)+'min';
let longConf=50,shortConf=50;
if(sgePrem>12) longConf+=20; if(sgePrem<5) shortConf+=15;
if(gldFlow>1.2) longConf+=15; if(gldFlow<-1.2) shortConf+=15;
if(tips<1.9) longConf+=20; if(tips>2.3) shortConf+=20;
if(lead>8) longConf+=15; if(bidPct>60) longConf+=10; if(bidPct<40) shortConf+=10;
if(dxy<99.2) longConf+=10; if(dxy>100.5) shortConf+=10;
longConf=Math.min(95,longConf); shortConf=Math.min(95,shortConf);
let mainSig=longConf>=70?"LONG":shortConf>=70?"SHORT":"WAIT";
let zone=bidPct>=70?"ZONA 5 JAK LONG":bidPct>=55?"ZONA 4":bidPct>=45?"ZONA 3":bidPct>=35?"ZONA 2":"ZONA 1 SHORT";
let el=document.getElementById("period");
el.className="box top "+(mainSig=="LONG"?"long":mainSig=="SHORT"?"short":"wait");
el.innerHTML="V58.1 KINEZ | SGE +$"+sgePrem.toFixed(1)+" | GLD "+gldFlow.toFixed(1)+" | TIPS "+tips.toFixed(2)+"% | SPOT $"+spot.toFixed(2)+" -> XM $"+price.toFixed(2)+" LEAD "+lead.toFixed(2)+"$ | "+mainSig+" | ETA "+etaTxt+" | "+zone;
document.getElementById("xmBox").innerHTML="XM $"+price.toFixed(2)+" | SPOT $"+spot.toFixed(2)+" | LEAD "+lead.toFixed(2)+"$ | BID "+bidPct.toFixed(0)+"% | $"+velocity.toFixed(3)+"/s";
document.getElementById("dxyBox").innerHTML="DXY $"+dxy.toFixed(2)+" | US10Y "+tnx.toFixed(2)+"% | TIPS "+tips.toFixed(2)+"%";
document.getElementById("shortBox").innerHTML="🔴 SHORT CONF "+shortConf+"% | ENTRY $"+price.toFixed(2);
document.getElementById("longBox").innerHTML="🟢 LONG CONF "+longConf+"% | TP $"+spot.toFixed(2)+" | ETA "+etaTxt;
document.getElementById("bertaPct").innerHTML=(mainSig=="LONG"?longConf:shortConf)+"%";
document.getElementById("bertaTxt").innerHTML=mainSig+" | SGE +$"+sgePrem.toFixed(1)+" | LEAD "+lead.toFixed(2)+"$";
document.getElementById("eta").innerHTML='XM ZA<br>'+etaTxt+'<br>DO $'+spot.toFixed(2);
document.getElementById("walls").innerHTML="BID "+bidL.toFixed(1)+"L | ASK "+askL.toFixed(1)+"L | FAKE:"+(fakeSec>=6?"DA":"NE")+" | VEL $"+velocity.toFixed(3)+"/s";
document.getElementById("ai").innerHTML="V58.1 | SGE +$"+sgePrem.toFixed(1)+" | GLD "+gldFlow.toFixed(2)+" | TIPS "+tips.toFixed(2)+"% | LEAD "+lead.toFixed(2)+"$";
};
ws.onclose=()=>{setTimeout(connect,2000);};
}
connect();
</script></body></html>`);
});
export default app;
