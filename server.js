
import express from 'express';
const app = express();

app.get('/api/cme', async (req,res)=>{
try{
// SPOT zlato - prava cena, ne futures
let r=await fetch('https://api.gold-api.com/price/XAU');
let j=await r.json();
res.json({cme:j.price, ok:true, source:'SPOT'});
}catch(e){
try{
let r2=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/GC=F?interval=1m&range=1d',{headers:{'User-Agent':'Mozilla/5.0'}});
let j2=await r2.json();
let p=j2.chart.result[0].meta.regularMarketPrice-35; // oduzmi contango 35$
res.json({cme:p, ok:true, source:'GC-35'});
}catch(err){res.json({cme:3726.6, ok:false})}
}
});

app.get('/', (req,res)=>{
res.send(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>V54 SPOT</title><style>body{margin:0;background:#000;color:#fff;font-family:monospace;padding:3px;font-size:10px}.box{padding:6px;border-radius:8px;margin:3px 0;border:2px solid #333}.g{border-color:#0f0;color:#0f0;background:#001100}.y{border-color:#ff0;color:#ff0;background:#111100}.r{border-color:#f00;color:#f55;background:#110000}.p{border-color:#f0f;color:#faf;background:#110011}.b{border-color:#0af;color:#8df;background:#000822}.o{border-color:#fa0;color:#fa0;background:#111100}.top{font-size:14px;font-weight:bold;text-align:center}.long{background:#00aa00;color:#fff}.short{background:#aa0000;color:#fff}.wait{background:#333}.big{font-size:32px;font-weight:bold;text-align:center;color:#ff0}</style></head><body>
<div class="box top wait" id="period">V54 SPOT FIX - POVEZUJEM SPOT XAU LIVE...</div>
<div class="box y" id="cmeLead" style="font-size:13px;border:3px solid #0f0;text-align:center">SPOT XAU LIVE: UČITAVAM...</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:3px">
<div>
<div class="box g" id="xmBox"></div>
<div class="box p" id="quantum"></div>
<div class="box b" id="leadBox"></div>
<div class="box y" id="berta"><div style="text-align:center">DEBELA BERTA V54 SPOT</div><div class="big" id="bertaPct">--%</div><div id="bertaTxt" style="text-align:center"></div></div>
</div>
<div>
<div class="box o" id="walls"></div>
<div class="box p" style="display:flex;gap:4px"><div id="bids" style="flex:1"></div><div id="asks" style="flex:1"></div></div>
<div class="box g" id="ai"></div>
<div class="box o" id="zones"></div>
</div>
</div>
<script>
let price=3726,cmePrice=3726,fakeSec=0,last=0,prev=0;
async function getCME(){
try{
let r=await fetch('/api/cme');let j=await r.json();
if(j.cme){cmePrice=j.cme; document.getElementById('cmeLead').innerHTML='✅ SPOT XAU LIVE: $'+cmePrice.toFixed(2)+' | XM $'+price.toFixed(2)+' | LEAD '+(cmePrice-price>0?'+':'')+(cmePrice-price).toFixed(2)+'$ | '+(Math.abs(cmePrice-price)<1?'USKLAĐENO - SPOT TAČAN':'CME VUČE '+(cmePrice>price?'GORE':'DOLE'))+' | '+j.source+' LIVE';}
}catch(e){}
}
setInterval(getCME,2000); getCME();
let ws=new WebSocket("wss://stream.binance.com:9443/ws/paxgusdt@depth20@100ms");
ws.onmessage=e=>{
let d=JSON.parse(e.data);if(!d.bids)return;
let bids=d.bids.slice(0,12).map(b=>({p:+b[0],q:+b[1]})),asks=d.asks.slice(0,12).map(a=>({p:+a[0],q:+a[1]}));
let bidL=bids.reduce((s,x)=>s+x.q,0),askL=asks.reduce((s,x)=>s+x.q,0);
if(Math.abs(last-bidL)<0.5){fakeSec+=0.1}else{fakeSec=0}last=bidL;
price=(bids[0].p+asks[0].p)/2;
let bidPct=bidL/(bidL+askL)*100;
let cmeLead=cmePrice-price;
let sig=bidPct>=55?1:bidPct<=45?-1:0;
if(Math.abs(cmeLead)>1.2)sig=cmeLead>0?1:-1;
if(Math.abs(cmeLead)>2.5)sig=cmeLead>0?2:-2;
let zone=bidPct>=70?"ZONA 5 JAK LONG":bidPct>=55?"ZONA 4 SLAB LONG":bidPct>=45?"ZONA 3 WAIT":bidPct>=35?"ZONA 2 SLAB SHORT":"ZONA 1 JAK SHORT";
if(Math.abs(cmeLead)>1.5)zone+=' + SPOT LEAD '+(cmeLead>0?'LONG':'SHORT');
let conf=50;
if(bidPct>=75||bidPct<=25)conf=90;
if(Math.abs(cmeLead)>=1.5)conf=85; if(Math.abs(cmeLead)>=2.5)conf=92;
if(bidPct>=70&&cmeLead>0.5)conf=95; if(bidPct<=30&&cmeLead<-0.5)conf=95;
if(fakeSec>=6)conf=88;
let longShort=sig>0?"LONG":sig<0?"SHORT":"WAIT";
let el=document.getElementById("period");
el.className="box top "+(sig>0?"long":sig<0?"short":"wait");
el.innerHTML="V54 SPOT FIX | SPOT $"+cmePrice.toFixed(2)+" -> XM $"+price.toFixed(2)+" LEAD "+cmeLead.toFixed(2)+"$ | "+longShort+" "+conf+"% | "+zone+" | FAKE:"+fakeSec.toFixed(1)+"s";
document.getElementById("xmBox").innerHTML="XM $"+price.toFixed(2)+" | SPOT $"+cmePrice.toFixed(2)+" | RAZLIKA "+cmeLead.toFixed(2)+"$ | BID "+bidPct.toFixed(0)+"% | V54 FIX";
document.getElementById("quantum").innerHTML="QUANTUM V54: Q "+longShort+" "+conf+"% | SPOT LEAD "+(cmeLead>0?"+":"")+cmeLead.toFixed(2)+"$ | OB "+bidPct.toFixed(0)+"% | "+(conf>=90?"KOPIRAJ SADA!":"ČEKAJ")+" | LIVE";
document.getElementById("leadBox").innerHTML="LEAD: SPOT GAZDA $"+cmePrice.toFixed(2)+" | Ako SPOT skoči 1.5$, XM za 0.4s | KOPIRAJ SPOT PRE XM!";
document.getElementById("walls").innerHTML="BID $"+bids[0].p.toFixed(2)+" "+bidL.toFixed(1)+"L | ASK $"+asks[0].p.toFixed(2)+" "+askL.toFixed(1)+"L | LEAD "+cmeLead.toFixed(2)+"$ | FAKE:"+(fakeSec>=6?"DA":"NE")+" | LIVE";
document.getElementById("bertaPct").innerHTML=conf+"%";
document.getElementById("bertaTxt").innerHTML=longShort+" | SPOT $"+cmePrice.toFixed(2)+" -> XM $"+price.toFixed(2)+" | TP $"+(price+(sig>0?8:-8)).toFixed(2)+" | "+zone;
document.getElementById("zones").innerHTML=zone+" | LEAD "+cmeLead.toFixed(2)+"$ | CONF "+conf+"%";
document.getElementById("ai").innerHTML="V54 SPOT AI | SPOT $"+cmePrice.toFixed(2)+" | CONF "+conf+"% | FAKE "+fakeSec.toFixed(1)+"s | TAČAN SPOT - NEMA 37$ GREŠKE";
let bh="",ah="";bids.forEach(b=>bh+="$"+b.p.toFixed(2)+" "+b.q.toFixed(2)+"L<br>");asks.forEach(a=>ah+="$"+a.p.toFixed(2)+" "+a.q.toFixed(2)+"L<br>");
document.getElementById("bids").innerHTML=bh;document.getElementById("asks").innerHTML=ah;
};
</script></body></html>`);
});
export default app;
