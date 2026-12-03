
import express from 'express';
const app = express();
app.get('/', (req,res)=>{
res.send(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>V52 CME LIVE</title><style>body{margin:0;background:#000;color:#fff;font-family:monospace;padding:3px;font-size:10px}.box{padding:6px;border-radius:8px;margin:3px 0;border:2px solid #333}.g{border-color:#0f0;color:#0f0;background:#001100}.y{border-color:#ff0;color:#ff0;background:#111100}.r{border-color:#f00;color:#f55;background:#110000}.p{border-color:#f0f;color:#faf;background:#110011}.b{border-color:#0af;color:#8df;background:#000822}.o{border-color:#fa0;color:#fa0;background:#111100}.top{font-size:14px;font-weight:bold;text-align:center}.long{background:#00aa00;color:#fff;border-color:#0f0}.short{background:#aa0000;color:#fff;border-color:#f00}.wait{background:#222}.big{font-size:32px;font-weight:bold;text-align:center;color:#ff0}</style></head><body>
<div class="box g top wait" id="period">V52 CME LIVE - POVEZUJEM CME GC + BINANCE...</div>
<div class="box y" id="cmeLead" style="font-size:12px;border:3px solid #ff0">CME GC FUTURES LIVE: ČEKAM...</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:3px">
<div>
<div class="box g" id="xmBox">XM BOX LIVE</div>
<div class="box p" id="quantum">QUANTUM LIVE</div>
<div class="box b" id="leadBox">LEAD ANALIZA LIVE</div>
<div class="box y" id="berta"><div style="text-align:center">DEBELA BERTA V52 CME LEAD</div><div class="big" id="bertaPct">--%</div><div id="bertaTxt" style="text-align:center">ČEKAM CME...</div></div>
</div>
<div>
<div class="box o" id="walls">WALLS LIVE</div>
<div class="box p" style="display:flex;gap:4px"><div id="bids" style="flex:1"></div><div id="asks" style="flex:1"></div></div>
<div class="box g" id="ai">V52 AI UČENJE LIVE</div>
<div class="box o" id="zones">ZONE LIVE</div>
</div>
</div>
<script>
let price=3713,cmePrice=3713,fakeSec=0,last=0,prev=0,hist=JSON.parse(localStorage.getItem('v52hist')||'[]');
async function getCME(){
try{
let r=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/GC=F?interval=1m&range=1d');
let j=await r.json();
let q=j.chart.result[0].meta.regularMarketPrice;
if(q){cmePrice=q; document.getElementById('cmeLead').innerHTML='🔥 CME GC FUTURES LIVE: $'+cmePrice.toFixed(2)+' | LEAD '+(cmePrice-price>0?'+': '')+(cmePrice-price).toFixed(2)+'$ ISPRED XM! | '+(cmePrice>price?'CME VUČE GORE -> XM ĆE ZA NJIM!':'CME VUČE DOLE -> XM ĆE DOLE!')+' | LIVE FEED YAHOO CME';}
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
let isFake=fakeSec>=6&&bidL>10,drop=prev-bidL,cartel=drop>1.5;prev=bidL;
let sig=0,zone="";
if(bidPct<35){zone="ZONA 1 JAK SHORT";sig=-2}else if(bidPct<45){zone="ZONA 2 SLAB SHORT";sig=-1}else if(bidPct<55){zone="ZONA 3 WAIT";sig=0}else if(bidPct<70){zone="ZONA 4 SLAB LONG";sig=1}else{zone="ZONA 5 JAK LONG";sig=2}
let cmeLead = cmePrice - price;
if(cmeLead>1.5)sig=2; if(cmeLead<-1.5)sig=-2;
let conf=50;
if(isFake)conf=85; if(cartel)conf=88; if(Math.abs(cmeLead)>2)conf=90; if(Math.abs(cmeLead)>4)conf=95;
if(bidPct>70&&cmeLead>0)conf=92; if(bidPct<30&&cmeLead<0)conf=92;
let longShort=sig>0?"LONG":sig<0?"SHORT":"WAIT";
let el=document.getElementById("period");
el.className="box g top "+(sig>0?"long":sig<0?"short":"wait");
el.innerHTML="V52 CME LIVE | CME $"+cmePrice.toFixed(2)+" -> XM $"+price.toFixed(2)+" LEAD "+cmeLead.toFixed(2)+"$ | "+longShort+" "+conf+"% | "+zone+" | FAKE:"+fakeSec.toFixed(1)+"s";
document.getElementById("xmBox").innerHTML="XM $"+price.toFixed(2)+" (PAXG) | CME $"+cmePrice.toFixed(2)+" | RAZLIKA "+cmeLead.toFixed(2)+"$ | BID "+bidPct.toFixed(0)+"% "+(bidPct>55?"DOM LONG":"DOM SHORT")+" | V52 LIVE";
document.getElementById("quantum").innerHTML="QUANTUM V52: Q "+longShort+" "+conf+"% | CME LEAD "+(cmeLead>0?"GORE":"DOLE")+" "+Math.abs(cmeLead).toFixed(2)+"$ | OB IMB "+bidPct.toFixed(0)+"% | "+(Math.abs(cmeLead)>2?"KOPIRAJ CME SADA!":"ČEKAJ")+" | LIVE";
document.getElementById("leadBox").innerHTML="LEAD ANALIZA: CME je GAZDA | CME $"+cmePrice.toFixed(2)+" | XM $"+price.toFixed(2)+" | Ako CME skoči 2$ gore, XM će za 0.4s | KOPIRAJ CME POTEZ PRE XM! LIVE";
document.getElementById("walls").innerHTML="BID WALL $"+bids[0].p.toFixed(2)+" "+bidL.toFixed(1)+"L | ASK WALL $"+asks[0].p.toFixed(2)+" "+askL.toFixed(1)+"L | CME LEAD "+cmeLead.toFixed(2)+"$ | FAKE:"+(isFake?"DA":"NE")+" | LIVE";
document.getElementById("bertaPct").innerHTML=conf+"%";
document.getElementById("bertaTxt").innerHTML=longShort+" "+(sig>0?"GORE":"DOLE")+" | CME $"+cmePrice.toFixed(2)+" -> XM $"+price.toFixed(2)+" | TP $"+(price+(sig>0?8:-8)).toFixed(2)+" SL $"+(price+(sig>0?-4:4)).toFixed(2)+" | "+(Math.abs(cmeLead)>2?"CME VUČE - UĐI SAD!":"SAČEKAJ CME")+" | "+zone;
document.getElementById("zones").innerHTML=zone+" | CME LEAD "+cmeLead.toFixed(2)+"$ | CONF "+conf+"% | DOZIRANJE LIVE";
document.getElementById("ai").innerHTML="V52 LIVE AI: "+hist.length+" situacija | CME pattern: CME $"+cmePrice.toFixed(2)+" je "+(cmeLead>0?"iznad":"ispod")+" XM | CONF "+conf+"% | Za 99% treba "+(99-conf)+"%";
let bh="",ah="";bids.forEach(b=>bh+="$"+b.p.toFixed(2)+" "+b.q.toFixed(2)+"L<br>");asks.forEach(a=>ah+="$"+a.p.toFixed(2)+" "+a.q.toFixed(2)+"L<br>");
document.getElementById("bids").innerHTML=bh;document.getElementById("asks").innerHTML=ah;
if(hist.length>500)hist.shift();hist.push({cme:cmePrice,price,bidPct,fake:isFake});localStorage.setItem('v52hist',JSON.stringify(hist));
};
</script></body></html>`);
});
export default app;
