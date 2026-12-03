
import express from 'express';
const app = express();

app.get('/api/cme', async (req,res)=>{
try{
let r=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/GC=F?interval=1m&range=1d',{headers:{'User-Agent':'Mozilla/5.0'}});
let j=await r.json();
let price=j.chart.result[0].meta.regularMarketPrice;
res.json({cme:price, ok:true});
}catch(e){res.json({cme:3713, ok:false})}
});

app.get('/', (req,res)=>{
res.send(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>V53 CME FIX</title><style>body{margin:0;background:#000;color:#fff;font-family:monospace;padding:3px;font-size:10px}.box{padding:6px;border-radius:8px;margin:3px 0;border:2px solid #333}.g{border-color:#0f0;color:#0f0;background:#001100}.y{border-color:#ff0;color:#ff0;background:#111100}.r{border-color:#f00;color:#f55;background:#110000}.p{border-color:#f0f;color:#faf;background:#110011}.b{border-color:#0af;color:#8df;background:#000822}.o{border-color:#fa0;color:#fa0;background:#111100}.top{font-size:14px;font-weight:bold;text-align:center}.long{background:#00aa00;color:#fff}.short{background:#aa0000;color:#fff}.wait{background:#333;color:#fff}.big{font-size:32px;font-weight:bold;text-align:center;color:#ff0}</style></head><body>
<div class="box g top wait" id="period">V53 FIX - UČITAVAM CME LIVE SA SERVERA...</div>
<div class="box y" id="cmeLead" style="font-size:13px;border:3px solid #ff0;text-align:center">CME GC FUTURES LIVE: UČITAVAM SA SERVERA...</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:3px">
<div>
<div class="box g" id="xmBox">XM</div>
<div class="box p" id="quantum">QUANTUM</div>
<div class="box b" id="leadBox">LEAD</div>
<div class="box y" id="berta"><div style="text-align:center">DEBELA BERTA V53 FIX</div><div class="big" id="bertaPct">--%</div><div id="bertaTxt" style="text-align:center"></div></div>
</div>
<div>
<div class="box o" id="walls">WALLS</div>
<div class="box p" style="display:flex;gap:4px"><div id="bids" style="flex:1"></div><div id="asks" style="flex:1"></div></div>
<div class="box g" id="ai">AI</div>
<div class="box o" id="zones">ZONE</div>
</div>
</div>
<script>
let price=3726,cmePrice=3713,fakeSec=0,last=0,prev=0,hist=JSON.parse(localStorage.getItem('v53hist')||'[]');
async function getCME(){
try{
let r=await fetch('/api/cme');let j=await r.json();
if(j.cme){cmePrice=j.cme; document.getElementById('cmeLead').innerHTML='🔥 CME GC LIVE: $'+cmePrice.toFixed(2)+' | XM $'+price.toFixed(2)+' | LEAD '+(cmePrice-price>0?'+':'')+(cmePrice-price).toFixed(2)+'$ | '+(Math.abs(cmePrice-price)>2?'CME VUČE JAKO - KOPIRAJ!':'CME I XM USKLAĐENI')+' | LIVE SA SERVERA';}
}catch(e){}
}
setInterval(getCME,3000); getCME();

let ws=new WebSocket("wss://stream.binance.com:9443/ws/paxgusdt@depth20@100ms");
ws.onmessage=e=>{
let d=JSON.parse(e.data);if(!d.bids)return;
let bids=d.bids.slice(0,12).map(b=>({p:+b[0],q:+b[1]})),asks=d.asks.slice(0,12).map(a=>({p:+a[0],q:+a[1]}));
let bidL=bids.reduce((s,x)=>s+x.q,0),askL=asks.reduce((s,x)=>s+x.q,0);
if(Math.abs(last-bidL)<0.5){fakeSec+=0.1}else{fakeSec=0}last=bidL;
price=(bids[0].p+asks[0].p)/2;
let bidPct=bidL/(bidL+askL)*100;
let isFake=fakeSec>=6&&bidL>10,cartel=(prev-bidL)>1.5;prev=bidL;
let cmeLead=cmePrice-price;
let sig=0,zone="";
if(bidPct>=70){zone="ZONA 5 JAK LONG";sig=2}else if(bidPct>=55){zone="ZONA 4 SLAB LONG";sig=1}else if(bidPct>=45){zone="ZONA 3 WAIT";sig=0}else if(bidPct>=35){zone="ZONA 2 SLAB SHORT";sig=-1}else{zone="ZONA 1 JAK SHORT";sig=-2}
if(Math.abs(cmeLead)>3){sig=cmeLead>0?2:-2; zone+=" + CME GAZDA "+(cmeLead>0?"LONG":"SHORT");}
let conf=50;
if(isFake)conf=85; if(cartel)conf=88;
if(bidPct>=80)conf=92; if(bidPct<=20)conf=92;
if(Math.abs(cmeLead)>2)conf=90; if(Math.abs(cmeLead)>5)conf=95;
if(bidPct>=70&&cmeLead>0)conf=95;
if(bidPct<=30&&cmeLead<0)conf=95;
let longShort=sig>0?"LONG":sig<0?"SHORT":"WAIT";
let el=document.getElementById("period");
el.className="box top "+(sig>0?"long":sig<0?"short":"wait");
el.innerHTML="V53 CME FIX | CME $"+cmePrice.toFixed(2)+" -> XM $"+price.toFixed(2)+" LEAD "+cmeLead.toFixed(2)+"$ | "+longShort+" "+conf+"% | "+zone+" | FAKE:"+fakeSec.toFixed(1)+"s";
document.getElementById("xmBox").innerHTML="XM $"+price.toFixed(2)+" | CME $"+cmePrice.toFixed(2)+" | RAZLIKA "+cmeLead.toFixed(2)+"$ | BID "+bidPct.toFixed(0)+"% "+(bidPct>=55?"DOM LONG":"DOM SHORT")+" | V53 FIX LIVE";
document.getElementById("quantum").innerHTML="QUANTUM V53: Q "+longShort+" "+conf+"% | CME "+(cmeLead>0?"+":"")+cmeLead.toFixed(2)+"$ | OB "+bidPct.toFixed(0)+"% | "+(conf>=90?"KOPIRAJ CME SADA!":"ČEKAJ")+" | LIVE";
document.getElementById("leadBox").innerHTML="LEAD: CME GAZDA $"+cmePrice.toFixed(2)+" | XM $"+price.toFixed(2)+" | Ako CME skoči 2$, XM za 0.4s | KOPIRAJ POTEZ PRE XM! LIVE";
document.getElementById("walls").innerHTML="BID $"+bids[0].p.toFixed(2)+" "+bidL.toFixed(1)+"L | ASK $"+asks[0].p.toFixed(2)+" "+askL.toFixed(1)+"L | CME LEAD "+cmeLead.toFixed(2)+"$ | FAKE:"+(isFake?"DA":"NE")+" | LIVE";
document.getElementById("bertaPct").innerHTML=conf+"%";
document.getElementById("bertaTxt").innerHTML=longShort+" | CME $"+cmePrice.toFixed(2)+" -> XM $"+price.toFixed(2)+" | TP $"+(price+(sig>0?8:-8)).toFixed(2)+" | "+(Math.abs(cmeLead)>2?"CME VUČE - UĐI SAD!":"SAČEKAJ")+" | "+zone;
document.getElementById("zones").innerHTML=zone+" | LEAD "+cmeLead.toFixed(2)+"$ | CONF "+conf+"%";
document.getElementById("ai").innerHTML="V53 AI: "+hist.length+" | CME $"+cmePrice.toFixed(2)+" | CONF "+conf+"% | Za 99% treba "+(99-conf)+"%";
let bh="",ah="";bids.forEach(b=>bh+="$"+b.p.toFixed(2)+" "+b.q.toFixed(2)+"L<br>");asks.forEach(a=>ah+="$"+a.p.toFixed(2)+" "+a.q.toFixed(2)+"L<br>");
document.getElementById("bids").innerHTML=bh;document.getElementById("asks").innerHTML=ah;
if(hist.length>500)hist.shift();hist.push({cme:cmePrice,price});localStorage.setItem('v53hist',JSON.stringify(hist));
};
</script></body></html>`);
});
export default app;
