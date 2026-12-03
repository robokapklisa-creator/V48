
import express from 'express';
const app = express();

app.get('/api/ultra', async (req,res)=>{
let data={spot:3730,dxy:99.8,tnx:4.35,ok:false};
try{
const headers={'User-Agent':'Mozilla/5.0'};
let r1=await fetch('https://api.gold-api.com/price/XAU').then(r=>r.json());
data.spot=r1.price||3730;
// DXY - proba 3 tickera
try{
let rDXY=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/DX=F?interval=1m&range=1d',{headers}).then(r=>r.json());
let d=rDXY.chart.result[0].meta.regularMarketPrice;
if(d>80 && d<120) data.dxy=d;
else throw '';
}catch{
try{
let r2=await fetch('https://api.gold-api.com/price/DXY').then(r=>r.json()).catch(()=>null);
if(r2 && r2.price) data.dxy=r2.price;
}catch{}
}
// US10Y
try{
let rTNX=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/^TNX?interval=1m&range=1d',{headers}).then(r=>r.json());
let t=rTNX.chart.result[0].meta.regularMarketPrice;
if(t>0) data.tnx=t;
}catch{}
data.ok=true;
}catch(e){}
res.json(data);
});

app.get('/', (req,res)=>{
res.send(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>V57 FIX</title><style>body{margin:0;background:#000;color:#fff;font-family:monospace;padding:3px;font-size:10px}.box{padding:6px;border-radius:8px;margin:3px 0;border:2px solid #333}.g{border-color:#0f0;color:#0f0;background:#001100}.y{border-color:#ff0;color:#ff0;background:#111100}.r{border-color:#f00;color:#f55;background:#110000}.b{border-color:#0af;color:#8df;background:#000822}.o{border-color:#fa0;color:#fa0;background:#111100}.top{font-size:13px;font-weight:bold;text-align:center}.long{background:#00aa00;color:#fff}.short{background:#aa0000;color:#fff}.wait{background:#333}.big{font-size:26px;font-weight:bold;text-align:center}</style></head><body>
<div class="box top wait" id="period">V57 ULTRA FIX - UČITAVAM...</div>
<div class="box y" id="ultraLead" style="font-size:12px;border:3px solid #0ff;text-align:center">UČITAVAM DXY + US10Y + SPOT...</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:3px">
<div>
<div class="box g" id="xmBox"></div>
<div class="box b" id="dxyBox"></div>
<div class="box r" id="shortBox"></div>
<div class="box g" id="longBox"></div>
<div class="box y" id="berta"><div style="text-align:center">DEBELA BERTA V57 FIX</div><div class="big" id="bertaPct">--%</div><div id="bertaTxt" style="text-align:center"></div><div class="big" id="eta" style="color:#0ff;font-size:22px"></div></div>
</div>
<div>
<div class="box o" id="walls"></div>
<div class="box g" id="ai"></div>
<div class="box o" id="zones"></div>
</div>
</div>
<script>
let price=3717,spot=3730,dxy=99.8,tnx=4.35,fakeSec=0,last=0,hist=[],lastXM=3717,velocity=0.05;
async function getUltra(){
try{
let r=await fetch('/api/ultra?t='+Date.now());let j=await r.json();
spot=j.spot||spot; if(j.dxy>80 && j.dxy<120) dxy=j.dxy; if(j.tnx>0) tnx=j.tnx;
let lead=spot-price;
let etaSec=Math.abs(lead)/Math.max(velocity,0.02);
let etaTxt=etaSec<60?etaSec.toFixed(0)+'s':(etaSec/60).toFixed(1)+'min';
let dxyTxt=dxy<99.5?'DXY SLAB 🔻 ZLATO GORE':'DXY JAK 🔺 ZLATO DOLE';
let tnxTxt=tnx<4.4?'US10Y SLAB 🔻 ZLATO GORE':'US10Y JAK 🔺 ZLATO DOLE';
document.getElementById('ultraLead').innerHTML='👑 DXY $'+dxy.toFixed(2)+' | US10Y '+tnx.toFixed(2)+'% | SPOT $'+spot.toFixed(2)+' -> XM $'+price.toFixed(2)+' | LEAD '+(lead>0?'+':'')+lead.toFixed(2)+'$ | ETA '+etaTxt+' | '+dxyTxt;
document.getElementById('dxyBox').innerHTML='GAZDA 1: DXY $'+dxy.toFixed(2)+' '+(dxy<99.5?'🔻 GURA GORE':'🔺 GURA DOLE')+' | GAZDA 2: US10Y '+tnx.toFixed(2)+'% '+(tnx<4.4?'🔻 GURA GORE':'🔺 GURA DOLE')+' | LBMA FIX 10:30/15:00 | FED ČEKA';
}catch(e){}
}
setInterval(getUltra,3000);getUltra();
let ws=new WebSocket("wss://stream.binance.com:9443/ws/paxgusdt@depth20@100ms");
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
let etaTxt=etaSec<60?etaSec.toFixed(0)+' sek':(etaSec/60).toFixed(1)+' min';
let shortConf=0,longConf=0;
// ČISTA LOGIKA - bez konfuzije
if(lead>10){longConf=95; shortConf=20;}
else if(lead>5){longConf=85; shortConf=30;}
else if(lead<-5){shortConf=90; longConf=20;}
else{
if(bidPct>=65){longConf=85; shortConf=20;}
else if(bidPct<=35){shortConf=85; longConf=20;}
else{longConf=50; shortConf=50;}
}
if(dxy<99.2) longConf+=10; if(dxy>100.5) shortConf+=15;
if(tnx<4.2) longConf+=5; if(tnx>4.6) shortConf+=10;
longConf=Math.min(95,longConf); shortConf=Math.min(95,shortConf);
let mainSig=longConf>=70?"LONG":shortConf>=70?"SHORT":"WAIT";
let scalpTxt="",swingTxt="";
if(lead>8 && bidPct<40){
mainSig="LONG"; scalpTxt="SHORT SQUEEZE - KRATKI PULLBACK DOLE, ALI GLAVNI LONG!";
swingTxt="GLAVNI LONG ZA "+etaTxt+" DO $"+spot.toFixed(2);
}else if(lead>8){
scalpTxt="NE ULAZI SHORT - LEAD +"+lead.toFixed(1)+"$ VUČE GORE";
swingTxt="ČEKAJ MALI PAD PA LONG - ETA "+etaTxt;
}else if(bidPct<35){
scalpTxt="BID SLAB "+bidPct.toFixed(0)+"% - SHORT DO $"+(price-3).toFixed(2);
swingTxt="POSLE SHORTA, LONG DO SPOT-a";
}else{
scalpTxt="BID "+bidPct.toFixed(0)+"% - WAIT";
swingTxt="WAIT";
}
let zone=bidPct>=70?"ZONA 5 JAK LONG":bidPct>=55?"ZONA 4":bidPct>=45?"ZONA 3":bidPct>=35?"ZONA 2":"ZONA 1 SHORT";
let el=document.getElementById("period");
el.className="box top "+(mainSig=="LONG"?"long":mainSig=="SHORT"?"short":"wait");
el.innerHTML="V57 FIX | DXY "+dxy.toFixed(2)+" | US10Y "+tnx.toFixed(2)+"% | SPOT $"+spot.toFixed(2)+" -> XM $"+price.toFixed(2)+" LEAD "+lead.toFixed(2)+"$ | "+mainSig+" | ETA "+etaTxt+" | "+zone+" | $"+velocity.toFixed(3)+"/s";
document.getElementById("xmBox").innerHTML="XM $"+price.toFixed(2)+" | SPOT $"+spot.toFixed(2)+" | LEAD "+lead.toFixed(2)+"$ | BID "+bidPct.toFixed(0)+"% | $"+velocity.toFixed(3)+"/s | ETA "+etaTxt;
document.getElementById("shortBox").innerHTML="🔴 SHORT: ENTRY $"+price.toFixed(2)+" | TP $"+(price-3).toFixed(2)+" | SL $"+(price+3).toFixed(2)+" | CONF "+shortConf+"% | "+scalpTxt+" | ETA "+etaTxt;
document.getElementById("longBox").innerHTML="🟢 LONG: ENTRY $"+(price-1).toFixed(2)+" | TP $"+spot.toFixed(2)+" ("+lead.toFixed(1)+"$ gore) | SL $"+(price-6).toFixed(2)+" | CONF "+longConf+"% | "+swingTxt;
document.getElementById("bertaPct").innerHTML=(mainSig=="LONG"?longConf:shortConf)+"%";
document.getElementById("bertaTxt").innerHTML=mainSig+" | LEAD "+lead.toFixed(2)+"$ | BID "+bidPct.toFixed(0)+"% | "+zone;
document.getElementById("eta").innerHTML='XM STIŽE ZA<br>'+etaTxt+'<br>DO $'+spot.toFixed(2);
document.getElementById("walls").innerHTML="BID "+bidL.toFixed(1)+"L | ASK "+askL.toFixed(1)+"L | LEAD "+lead.toFixed(2)+"$ | FAKE:"+(fakeSec>=6?"DA":"NE")+" | VEL $"+velocity.toFixed(3)+"/s";
document.getElementById("zones").innerHTML=zone+" | LEAD "+lead.toFixed(2)+"$ | ETA "+etaTxt+" | DXY "+(dxy<99.5?"LONG":"SHORT");
document.getElementById("ai").innerHTML="V57 AI FIX | SPOT $"+spot.toFixed(2)+" | DXY $"+dxy.toFixed(2)+" | US10Y "+tnx.toFixed(2)+"% | XM $"+price.toFixed(2)+" | LEAD "+lead.toFixed(2)+"$ | $"+velocity.toFixed(3)+"/s | ETA "+etaTxt+" | PROFIT "+lead.toFixed(2)+"$ ("+(lead*10).toFixed(0)+" pipsa) | GOLD REAL $3730.91";
};
</script></body></html>`);
});
export default app;
