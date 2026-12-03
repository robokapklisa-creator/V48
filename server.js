
import express from 'express';
const app = express();
app.get('/api/cme', async (req,res)=>{
try{
let r=await fetch('https://api.gold-api.com/price/XAU');
let j=await r.json();
res.json({cme:j.price});
}catch(e){res.json({cme:3736})}
});
app.get('/', (req,res)=>{
res.send(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>V55 DUAL</title><style>body{margin:0;background:#000;color:#fff;font-family:monospace;padding:3px;font-size:10px}.box{padding:6px;border-radius:8px;margin:3px 0;border:2px solid #333}.g{border-color:#0f0;color:#0f0;background:#001100}.y{border-color:#ff0;color:#ff0;background:#111100}.r{border-color:#f00;color:#f55;background:#110000}.p{border-color:#f0f;color:#faf;background:#110011}.b{border-color:#0af;color:#8df;background:#000822}.o{border-color:#fa0;color:#fa0;background:#111100}.top{font-size:14px;font-weight:bold;text-align:center}.long{background:#00aa00;color:#fff}.short{background:#aa0000;color:#fff}.wait{background:#333}.big{font-size:28px;font-weight:bold;text-align:center}</style></head><body>
<div class="box top wait" id="period">V55 DUAL - LONG + SHORT</div>
<div class="box y" id="cmeLead" style="font-size:13px;border:3px solid #ff0;text-align:center"></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:3px">
<div>
<div class="box g" id="xmBox"></div>
<div class="box r" id="shortBox" style="border:3px solid #f00"></div>
<div class="box g" id="longBox" style="border:3px solid #0f0"></div>
<div class="box y" id="berta"><div style="text-align:center">DEBELA BERTA V55 DUAL</div><div class="big" id="bertaPct"></div><div id="bertaTxt" style="text-align:center"></div></div>
</div>
<div>
<div class="box o" id="walls"></div>
<div class="box p" style="display:flex;gap:4px"><div id="bids" style="flex:1"></div><div id="asks" style="flex:1"></div></div>
<div class="box g" id="ai"></div>
<div class="box o" id="zones"></div>
</div>
</div>
<script>
let price=3724,cmePrice=3736,fakeSec=0,last=0,prev=0;
async function getCME(){try{let r=await fetch('/api/cme');let j=await r.json();cmePrice=j.cme;document.getElementById('cmeLead').innerHTML='SPOT $'+cmePrice.toFixed(2)+' | XM $'+price.toFixed(2)+' | LEAD '+(cmePrice-price>0?'+':'')+(cmePrice-price).toFixed(2)+'$ | DUAL MODE LIVE';}catch(e){}}
setInterval(getCME,2000);getCME();
let ws=new WebSocket("wss://stream.binance.com:9443/ws/paxgusdt@depth20@100ms");
ws.onmessage=e=>{
let d=JSON.parse(e.data);if(!d.bids)return;
let bids=d.bids.slice(0,12).map(b=>({p:+b[0],q:+b[1]})),asks=d.asks.slice(0,12).map(a=>({p:+a[0],q:+a[1]}));
let bidL=bids.reduce((s,x)=>s+x.q,0),askL=asks.reduce((s,x)=>s+x.q,0);
if(Math.abs(last-bidL)<0.5){fakeSec+=0.1}else{fakeSec=0}last=bidL;
price=(bids[0].p+asks[0].p)/2;
let bidPct=bidL/(bidL+askL)*100;
let cmeLead=cmePrice-price;
let longConf=50,shortConf=50;
// LONG logika - SPOT iznad XM
if(cmeLead>5)longConf=95; else if(cmeLead>2)longConf=85; else if(bidPct>70)longConf=80;
// SHORT logika - pullback kad XM blizu SPOT-a i BID slab
if(cmeLead<3&&bidPct<50)shortConf=85; if(cmeLead<1&&bidPct<40)shortConf=92; if(fakeSec<1&&bidPct<45&&cmeLead<2)shortConf=88;
let mainSig=cmeLead>2?"LONG":cmeLead<-2?"SHORT":"WAIT";
if(bidPct>=70)mainSig="LONG"; if(bidPct<=30)mainSig="SHORT";
let zone=bidPct>=70?"ZONA 5 LONG":bidPct>=55?"ZONA 4":bidPct>=45?"ZONA 3 WAIT":bidPct>=35?"ZONA 2":"ZONA 1 SHORT";
let el=document.getElementById("period");
el.className="box top "+(mainSig=="LONG"?"long":mainSig=="SHORT"?"short":"wait");
el.innerHTML="V55 DUAL | SPOT $"+cmePrice.toFixed(2)+" -> XM $"+price.toFixed(2)+" LEAD "+cmeLead.toFixed(2)+"$ | GLAVNI "+mainSig+" | ZONA "+zone+" | FAKE:"+fakeSec.toFixed(1)+"s";
document.getElementById("xmBox").innerHTML="XM $"+price.toFixed(2)+" | SPOT $"+cmePrice.toFixed(2)+" | LEAD "+cmeLead.toFixed(2)+"$ | BID "+bidPct.toFixed(0)+"% | DUAL";
document.getElementById("shortBox").innerHTML="🔴 SHORT SCALP: ENTRY $"+price.toFixed(2)+" | TP $"+(price-3).toFixed(2)+" (3722) | TP2 $"+(price-6).toFixed(2)+" | SL $"+(price+3).toFixed(2)+" | CONF "+shortConf+"% | "+(shortConf>=85?"UZMI SHORT DO 3722!":"ČEKAJ")+" | ZA PULLBACK DOLE";
document.getElementById("longBox").innerHTML="🟢 LONG SWING: ENTRY $"+(price-2).toFixed(2)+" (3722) | TP $"+cmePrice.toFixed(2)+" ("+cmeLead.toFixed(0)+"$ gore) | TP2 $"+(cmePrice+5).toFixed(2)+" | SL $"+(price-8).toFixed(2)+" | CONF "+longConf+"% | "+(longConf>=85?"ČEKAJ 3722 PA LONG!":"ČEKAJ")+" | GLAVNI TREND GORE";
document.getElementById("bertaPct").innerHTML=(mainSig=="LONG"?longConf:shortConf)+"%";
document.getElementById("bertaTxt").innerHTML=mainSig+" | SHORT TP $"+(price-3).toFixed(2)+" | LONG TP $"+cmePrice.toFixed(2)+" | DUAL - OBA SMERA";
document.getElementById("walls").innerHTML="BID "+bidL.toFixed(1)+"L | ASK "+askL.toFixed(1)+"L | LEAD "+cmeLead.toFixed(2)+"$ | FAKE:"+(fakeSec>=6?"DA":"NE");
document.getElementById("zones").innerHTML=zone+" | LEAD "+cmeLead.toFixed(2)+"$ | SHORT "+shortConf+"% LONG "+longConf+"%";
document.getElementById("ai").innerHTML="V55 AI DUAL | SPOT $"+cmePrice.toFixed(2)+" | SHORT do 3722 = "+(price-3722).toFixed(2)+"$ PROFIT | LONG do SPOT = "+cmeLead.toFixed(2)+"$ PROFIT | OBA Rade!";
let bh="",ah="";bids.forEach(b=>bh+="$"+b.p.toFixed(2)+" "+b.q.toFixed(2)+"L<br>");asks.forEach(a=>ah+="$"+a.p.toFixed(2)+" "+a.q.toFixed(2)+"L<br>");
document.getElementById("bids").innerHTML=bh;document.getElementById("asks").innerHTML=ah;
};
</script></body></html>`);
});
export default app;
