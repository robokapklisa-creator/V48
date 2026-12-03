
import express from 'express';
const app = express();

app.get('/api/ultra', async (req,res)=>{
let data={spot:3732,dxy:99.2,tnx:4.32,ok:false};
try{
let [r1,r2,r3]=await Promise.all([
fetch('https://api.gold-api.com/price/XAU').then(r=>r.json()),
fetch('https://query1.finance.yahoo.com/v8/finance/chart/DX-Y.NYB?interval=1m&range=1d',{headers:{'User-Agent':'Mozilla/5.0'}}).then(r=>r.json()),
fetch('https://query1.finance.yahoo.com/v8/finance/chart/^TNX?interval=1m&range=1d',{headers:{'User-Agent':'Mozilla/5.0'}}).then(r=>r.json())
]);
data.spot=r1.price||3732;
data.dxy=r2.chart.result[0].meta.regularMarketPrice||99.2;
data.tnx=r3.chart.result[0].meta.regularMarketPrice||4.32;
data.ok=true;
}catch(e){}
res.json(data);
});

app.get('/', (req,res)=>{
res.send(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>V56 ULTRA</title><style>body{margin:0;background:#000;color:#fff;font-family:monospace;padding:3px;font-size:10px}.box{padding:6px;border-radius:8px;margin:3px 0;border:2px solid #333}.g{border-color:#0f0;color:#0f0;background:#001100}.y{border-color:#ff0;color:#ff0;background:#111100}.r{border-color:#f00;color:#f55;background:#110000}.p{border-color:#f0f;color:#faf;background:#110011}.b{border-color:#0af;color:#8df;background:#000822}.o{border-color:#fa0;color:#fa0;background:#111100}.top{font-size:13px;font-weight:bold;text-align:center}.long{background:#00aa00;color:#fff}.short{background:#aa0000;color:#fff}.wait{background:#333}.big{font-size:26px;font-weight:bold;text-align:center}</style></head><body>
<div class="box top wait" id="period">V56 ULTRA - DXY + US10Y + SPOT + XM - UČITAVAM GAZDE...</div>
<div class="box y" id="ultraLead" style="font-size:12px;border:3px solid #0ff;text-align:center">UČITAVAM DXY + US10Y + SPOT LIVE...</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:3px">
<div>
<div class="box g" id="xmBox"></div>
<div class="box b" id="dxyBox" style="border-color:#0ff"></div>
<div class="box r" id="shortBox" style="border:3px solid #f00"></div>
<div class="box g" id="longBox" style="border:3px solid #0f0"></div>
<div class="box y" id="berta"><div style="text-align:center">DEBELA BERTA V56 ULTRA</div><div class="big" id="bertaPct">--%</div><div id="bertaTxt" style="text-align:center"></div><div class="big" id="eta" style="color:#0ff;font-size:22px"></div></div>
</div>
<div>
<div class="box o" id="walls"></div>
<div class="box p" style="display:flex;gap:4px"><div id="bids" style="flex:1"></div><div id="asks" style="flex:1"></div></div>
<div class="box g" id="ai"></div>
<div class="box o" id="zones"></div>
<div class="box p" id="lbmaBox"></div>
</div>
</div>
<script>
let price=3720,spot=3732,dxy=99.2,tnx=4.32,fakeSec=0,last=0,prev=0,histPrice=[],startTime=Date.now(),lastXM=3720;
let velocity=0.05; // $ per sec
async function getUltra(){
try{
let r=await fetch('/api/ultra');let j=await r.json();
spot=j.spot||spot; dxy=j.dxy||dxy; tnx=j.tnx||tnx;
let dxyTrend=dxy<99?"DXY PADA -> ZLATO RASTE (GAZDA VUČE GORE)":"DXY RASTE -> ZLATO PADA";
let tnxTrend=tnx<4.3?"US10Y PADA -> ZLATO RASTE":"US10Y RASTE -> ZLATO PADA";
let lead=spot-price;
let etaSec=Math.abs(lead)/Math.max(velocity,0.02);
let etaTxt=etaSec<60?etaSec.toFixed(0)+'s':(etaSec/60).toFixed(1)+'min';
document.getElementById('ultraLead').innerHTML='🔥 DXY $'+dxy.toFixed(2)+' | US10Y '+tnx.toFixed(2)+'% | SPOT $'+spot.toFixed(2)+' -> XM $'+price.toFixed(2)+' | LEAD '+(lead>0?'+':'')+lead.toFixed(2)+'$ | XM STIŽE ZA '+etaTxt+' | '+dxyTrend;
document.getElementById('dxyBox').innerHTML='👑 GAZDA 1: DXY $'+dxy.toFixed(2)+' '+(dxy<99?'🔻 GORE ZA ZLATO':'🔺 DOLE ZA ZLATO')+' | GAZDA 2: US10Y '+tnx.toFixed(2)+'% '+(tnx<4.3?'🔻 GORE ZA ZLATO':'🔺 DOLE')+' | LBMA LONDON FIX AKTIVAN | FED CPI/FOMC ČEKA';
document.getElementById('lbmaBox').innerHTML='LBMA LONDON OTC: JP Morgan/HSBC Drže 80% zlata | FIX 10:30/15:00 | DXY je GAZDA iznad njih | CME je samo papir LBMA+DXY | XM je poslednji koji kasni '+lead.toFixed(2)+'$';
document.getElementById('eta').innerHTML='XM STIŽE ZA<br>'+etaTxt+'<br>DO $'+spot.toFixed(2);
}catch(e){}
}
setInterval(getUltra,3000);getUltra();
let ws=new WebSocket("wss://stream.binance.com:9443/ws/paxgusdt@depth20@100ms");
ws.onmessage=e=>{
let d=JSON.parse(e.data);if(!d.bids)return;
let bids=d.bids.slice(0,12).map(b=>({p:+b[0],q:+b[1]})),asks=d.asks.slice(0,12).map(a=>({p:+a[0],q:+a[1]}));
let bidL=bids.reduce((s,x)=>s+x.q,0),askL=asks.reduce((s,x)=>s+x.q,0);
if(Math.abs(last-bidL)<0.5){fakeSec+=0.1}else{fakeSec=0}last=bidL;
let now=Date.now();
let newPrice=(bids[0].p+asks[0].p)/2;
let diff=newPrice-lastXM; lastXM=newPrice;
if(histPrice.length>20)histPrice.shift(); histPrice.push({p:newPrice,t:now});
if(histPrice.length>=2){let dt=(histPrice[histPrice.length-1].t-histPrice[0].t)/1000; let dp=histPrice[histPrice.length-1].p-histPrice[0].p; velocity=Math.abs(dp/dt); if(velocity<0.01)velocity=0.05;}
price=newPrice;
let bidPct=bidL/(bidL+askL)*100;
let lead=spot-price;
let etaSec=Math.abs(lead)/Math.max(velocity,0.02);
let etaTxt=etaSec<60?etaSec.toFixed(0)+' sek':'ETA '+(etaSec/60).toFixed(1)+' min';
let shortConf=50,longConf=50;
if(dxy<99)longConf+=15; else shortConf+=15;
if(tnx<4.3)longConf+=10; else shortConf+=10;
if(lead>5)longConf=95; if(lead<-5)shortConf=95;
if(bidPct>70)longConf=Math.max(longConf,90); if(bidPct<30)shortConf=Math.max(shortConf,90);
if(lead>2&&lead<15)longConf=95;
let mainSig=longConf>shortConf?"LONG":shortConf>longConf?"SHORT":"WAIT";
if(lead>8)mainSig="LONG"; if(lead<-8)mainSig="SHORT";
let zone=bidPct>=70?"ZONA 5 JAK LONG":bidPct>=55?"ZONA 4":bidPct>=45?"ZONA 3 WAIT":bidPct>=35?"ZONA 2":"ZONA 1 SHORT";
let el=document.getElementById("period");
el.className="box top "+(mainSig=="LONG"?"long":mainSig=="SHORT"?"short":"wait");
el.innerHTML="V56 ULTRA | DXY "+dxy.toFixed(2)+" | US10Y "+tnx.toFixed(2)+"% | SPOT $"+spot.toFixed(2)+" -> XM $"+price.toFixed(2)+" LEAD "+lead.toFixed(2)+"$ | "+mainSig+" | ETA "+etaTxt+" | "+zone+" | BRZINA $"+velocity.toFixed(3)+"/s";
document.getElementById("xmBox").innerHTML="XM $"+price.toFixed(2)+" | SPOT $"+spot.toFixed(2)+" | LEAD "+lead.toFixed(2)+"$ | BID "+bidPct.toFixed(0)+"% | BRZINA $"+velocity.toFixed(3)+"/s | ETA "+etaTxt;
document.getElementById("shortBox").innerHTML="🔴 SHORT SCALP: ENTRY $"+price.toFixed(2)+" | TP $"+(price-3).toFixed(2)+" | SL $"+(price+3).toFixed(2)+" | CONF "+shortConf+"% | DXY "+dxy.toFixed(2)+" "+(dxy>99?"VUČE DOLE":"")+" | "+(shortConf>=85?"UZMI SHORT! ETA "+etaTxt:"ČEKAJ");
document.getElementById("longBox").innerHTML="🟢 LONG SWING: ENTRY $"+(price-1).toFixed(2)+" | TP $"+spot.toFixed(2)+" ("+lead.toFixed(1)+"$ gore) | TP2 $"+(spot+5).toFixed(2)+" | SL $"+(price-6).toFixed(2)+" | CONF "+longConf+"% | DXY "+(dxy<99?"PADA - GURA ZLATO GORE":"")+" | ETA "+etaTxt+" DO SPOT-a";
document.getElementById("bertaPct").innerHTML=(mainSig=="LONG"?longConf:shortConf)+"%";
document.getElementById("bertaTxt").innerHTML=mainSig+" | DXY "+dxy.toFixed(2)+" | US10Y "+tnx.toFixed(2)+"% | LEAD "+lead.toFixed(2)+"$ | "+zone;
document.getElementById("walls").innerHTML="BID "+bidL.toFixed(1)+"L | ASK "+askL.toFixed(1)+"L | LEAD "+lead.toFixed(2)+"$ | FAKE:"+(fakeSec>=6?"DA":"NE")+" | VEL $"+velocity.toFixed(3)+"/s";
document.getElementById("zones").innerHTML=zone+" | LEAD "+lead.toFixed(2)+"$ | ETA "+etaTxt+" | DXY "+(dxy<99?"LONG":"SHORT")+" | US10Y "+(tnx<4.3?"LONG":"SHORT");
document.getElementById("ai").innerHTML="V56 AI ULTRA | SPOT $"+spot.toFixed(2)+" | DXY $"+dxy.toFixed(2)+" | US10Y "+tnx.toFixed(2)+"% | XM $"+price.toFixed(2)+" | LEAD "+lead.toFixed(2)+"$ | BRZINA $"+velocity.toFixed(3)+"/s | XM STIŽE SPOT za "+etaTxt+" | PROFIT "+lead.toFixed(2)+"$ ("+(lead*10).toFixed(0)+" pipsa)";
let bh="",ah="";bids.forEach(b=>bh+="$"+b.p.toFixed(2)+" "+b.q.toFixed(2)+"L<br>");asks.forEach(a=>ah+="$"+a.p.toFixed(2)+" "+a.q.toFixed(2)+"L<br>");
document.getElementById("bids").innerHTML=bh;document.getElementById("asks").innerHTML=ah;
};
</script></body></html>`);
});
export default app;
