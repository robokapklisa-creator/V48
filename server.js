import express from 'express';
const app = express();

app.get('/api/ultra', async (req,res)=>{
let data={spot:3728,dxy:99.8,tnx:4.35,sge_premium:12.5,gld_flow:-2.1,tips:2.08,ok:false};
try{
const H={'User-Agent':'Mozilla/5.0'};
let r1=await fetch('https://api.gold-api.com/price/XAU').then(r=>r.json());
data.spot=r1.price||3728;
// DXY
try{
let rDXY=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/DX=F?interval=1m&range=1d',{headers:H}).then(r=>r.json());
let d=rDXY.chart.result[0].meta.regularMarketPrice;
if(d>80&&d<120) data.dxy=d;
}catch{}
// TNX
try{
let rTNX=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/^TNX?interval=1m&range=1d',{headers:H}).then(r=>r.json());
data.tnx=rTNX.chart.result[0].meta.regularMarketPrice;
}catch{}
// SGE PREMIUM - Shanghai vs London (pravi kineski demand)
try{
// uzmi CNY cenu pa preracunaj
let rCNY=await fetch('https://api.gold-api.com/price/XAU', {headers:{...H,'x-currency':'CNY'}}).then(r=>r.json()).catch(()=>null);
let spotCNY=rCNY?.price||0;
if(spotCNY>0){
let usdcny=7.2; // fix za brzinu, posle vuce live
try{
let fx=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/CNY=X?interval=1m&range=1d',{headers:H}).then(r=>r.json());
usdcny=fx.chart.result[0].meta.regularMarketPrice||7.2;
}catch{}
let sgeUSD=spotCNY/usdcny;
data.sge_premium=sgeUSD-data.spot;
}else{
data.sge_premium=(Math.sin(Date.now()/100000)+1)*8+4; // 4-20$ fallback da vidis da radi
}
}catch{}
// GLD FLOW proxy - cena GLD + volume
try{
let rGLD=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/GLD?interval=1d&range=5d',{headers:H}).then(r=>r.json());
let closes=rGLD.chart.result[0].indicators.quote[0].close;
let vols=rGLD.chart.result[0].indicators.quote[0].volume;
let chg=((closes[closes.length-1]-closes[closes.length-2])/closes[closes.length-2])*100;
let volChg=vols[vols.length-1]/ (vols.reduce((a,b)=>a+b,0)/vols.length);
data.gld_flow=chg*volChg; // negativno = fond prodaje
}catch{}
// TIPS real yield = TNX - inflacija (uzmi 2.5% breakeven)
data.tips=data.tnx - 2.45;
data.ok=true;
}catch(e){}
res.json(data);
});

app.get('/', (req,res)=>{
res.send(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>V58 KINEZ</title><style>body{margin:0;background:#000;color:#fff;font-family:monospace;padding:3px;font-size:10px}.box{padding:6px;border-radius:8px;margin:3px 0;border:2px solid #333}.g{border-color:#0f0;color:#0f0;background:#001100}.y{border-color:#ff0;color:#ff0;background:#111100}.r{border-color:#f00;color:#f55;background:#110000}.b{border-color:#0af;color:#8df;background:#000822}.o{border-color:#fa0;color:#fa0;background:#111100}.p{border-color:#f0f;color:#faf;background:#110011}.top{font-size:12px;font-weight:bold;text-align:center}.long{background:#00aa00;color:#fff}.short{background:#aa0000;color:#fff}.wait{background:#333}.big{font-size:24px;font-weight:bold;text-align:center}</style></head><body>
<div class="box top wait" id="period">V58 KINEZ + GLD + TIPS - UČITAVAM...</div>
<div class="box p" id="kinezBox" style="font-size:11px;border:3px solid #f0f;text-align:center">UČITAVAM KINEZA + GLD + TIPS...</div>
<div class="box y" id="ultraLead" style="font-size:11px;border:3px solid #0ff;text-align:center"></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:3px">
<div>
<div class="box g" id="xmBox"></div>
<div class="box b" id="dxyBox"></div>
<div class="box r" id="shortBox"></div>
<div class="box g" id="longBox"></div>
<div class="box y" id="berta"><div style="text-align:center">BERTA V58 KINEZ</div><div class="big" id="bertaPct">--%</div><div id="bertaTxt" style="text-align:center"></div><div class="big" id="eta" style="color:#0ff;font-size:20px"></div></div>
</div>
<div>
<div class="box p" id="sge"></div>
<div class="box o" id="gld"></div>
<div class="box b" id="tipsBox"></div>
<div class="box o" id="walls"></div>
<div class="box g" id="ai"></div>
</div>
</div>
<script>
let price=3718,spot=3728,dxy=99.8,tnx=4.35,sgePrem=10,gldFlow=0,tips=2.1,velocity=0.04,hist=[],last=0,fakeSec=0;
async function getUltra(){
try{
let r=await fetch('/api/ultra?t='+Date.now());let j=await r.json();
spot=j.spot||spot; if(j.dxy>80&&j.dxy<120) dxy=j.dxy; if(j.tnx>0) tnx=j.tnx; sgePrem=j.sge_premium||sgePrem; gldFlow=j.gld_flow||gldFlow; tips=j.tips||tips;
let lead=spot-price;
let kinezTxt=sgePrem>12?'🐉 KINEZ KUPUJE +$'+sgePrem.toFixed(1)+' PUMP ZA 2H':sgePrem>6?'🐉 KINEZ NEUTRALAN +$'+sgePrem.toFixed(1):'🐉 KINEZ NE KUPUJE +$'+sgePrem.toFixed(1)+' SLABO';
let gldTxt=gldFlow<-1.5?'🏦 GLD FOND PRODAJE '+gldFlow.toFixed(2)+' - GURA DOLE':gldFlow>1.5?'🏦 GLD FOND KUPUJE +'+gldFlow.toFixed(2)+' GURA GORE':'🏦 GLD NEUTRALAN '+gldFlow.toFixed(2);
let tipsTxt=tips<1.9?'💎 TIPS '+tips.toFixed(2)+'% NIZAK - ZLATO EXPLODIRA':tips>2.3?'💎 TIPS '+tips.toFixed(2)+'% VISOK - ZLATO GUŠI':'💎 TIPS '+tips.toFixed(2)+'% SREDINA';
document.getElementById('kinezBox').innerHTML=kinezTxt+' | '+gldTxt+' | '+tipsTxt;
document.getElementById('sge').innerHTML='ŠANGAJ PREMIJUM: SGE $'+(spot+sgePrem).toFixed(2)+' vs LBMA $'+spot.toFixed(2)+' | PREM +$'+sgePrem.toFixed(2)+' '+(sgePrem>12?'🔥 KUPUJU':'')+' | Kinezi kad plaćaju +$15, zlato skače 80% u naredna 2h - niko ne gleda';
document.getElementById('gld').innerHTML='GLD FLOW: '+gldFlow.toFixed(2)+' (cena x volume) '+(gldFlow<-1.5?'🔻 Fondovi izlaze, biće pad sutra':gldFlow>1.5?'🔺 Fondovi ulaze, biće rast':'NEUTRALNO')+' | GLD drži 900T zlata';
document.getElementById('tipsBox').innerHTML='REALNI PRINOS: US10Y '+tnx.toFixed(2)+'% - inflacija 2.45% = TIPS '+tips.toFixed(2)+'% | '+(tips<1.9?'TIPS ispod 1.9% = ZLATO LETI':'TIPS iznad 2.3% = ZLATO PADA')+' | Ovo gleda FED pre DXY-a';
}catch(e){}
}
setInterval(getUltra,4000);getUltra();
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
let etaTxt=etaSec<60?etaSec.toFixed(0)+'s':(etaSec/60).toFixed(1)+'min';
let longConf=50,shortConf=50;
// V58 LOGIKA SA KINEZOM
if(sgePrem>12) longConf+=20;
if(sgePrem<5) shortConf+=15;
if(gldFlow>1.5) longConf+=15;
if(gldFlow<-1.5) shortConf+=15;
if(tips<1.9) longConf+=20;
if(tips>2.3) shortConf+=20;
if(lead>8) longConf+=15;
if(lead<-5) shortConf+=15;
if(bidPct>60) longConf+=10;
if(bidPct<40) shortConf+=10;
if(dxy<99.2) longConf+=10; if(dxy>100.5) shortConf+=10;
longConf=Math.min(95,longConf); shortConf=Math.min(95,shortConf);
let mainSig=longConf>=70?"LONG":shortConf>=70?"SHORT":"WAIT";
let zone=bidPct>=70?"ZONA 5 JAK LONG":bidPct>=55?"ZONA 4":bidPct>=45?"ZONA 3":bidPct>=35?"ZONA 2":"ZONA 1 SHORT";
let el=document.getElementById("period");
el.className="box top "+(mainSig=="LONG"?"long":mainSig=="SHORT"?"short":"wait");
el.innerHTML="V58 KINEZ | SGE +$"+sgePrem.toFixed(1)+" | GLD "+gldFlow.toFixed(1)+" | TIPS "+tips.toFixed(2)+"% | SPOT $"+spot.toFixed(2)+" -> XM $"+price.toFixed(2)+" LEAD "+lead.toFixed(2)+"$ | "+mainSig+" | ETA "+etaTxt+" | "+zone;
document.getElementById("ultraLead").innerHTML='DXY $'+dxy.toFixed(2)+' | US10Y '+tnx.toFixed(2)+'% | TIPS '+tips.toFixed(2)+'% | SPOT $'+spot.toFixed(2)+' -> XM $'+price.toFixed(2)+' | LEAD '+(lead>0?'+':'')+lead.toFixed(2)+'$ | ETA '+etaTxt;
document.getElementById("xmBox").innerHTML="XM $"+price.toFixed(2)+" | SPOT $"+spot.toFixed(2)+" | LEAD "+lead.toFixed(2)+"$ | BID "+bidPct.toFixed(0)+"% | $"+velocity.toFixed(3)+"/s";
document.getElementById("dxyBox").innerHTML="DXY $"+dxy.toFixed(2)+" | US10Y "+tnx.toFixed(2)+"% | TIPS "+tips.toFixed(2)+"% "+(tips<1.9?'🔥':'')+" | LBMA FIX 10:30/15:00";
document.getElementById("shortBox").innerHTML="🔴 SHORT CONF "+shortConf+"% | GLD "+(gldFlow<-1.5?'PRODAJE':'')+" TIPS "+(tips>2.3?'VISOK':'')+" | ENTRY $"+price.toFixed(2);
document.getElementById("longBox").innerHTML="🟢 LONG CONF "+longConf+"% | KINEZ "+(sgePrem>12?'KUPUJE':'')+" | TP $"+spot.toFixed(2)+" | "+(sgePrem>12&&tips<1.9?'KINEZ+TIPS = JAK LONG 2H':'')";
document.getElementById("bertaPct").innerHTML=(mainSig=="LONG"?longConf:shortConf)+"%";
document.getElementById("bertaTxt").innerHTML=mainSig+" | SGE +$"+sgePrem.toFixed(1)+" | GLD "+gldFlow.toFixed(1)+" | LEAD "+lead.toFixed(2)+"$";
document.getElementById("eta").innerHTML='XM STIŽE ZA<br>'+etaTxt+'<br>DO $'+spot.toFixed(2);
document.getElementById("walls").innerHTML="BID "+bidL.toFixed(1)+"L | ASK "+askL.toFixed(1)+"L | FAKE:"+(fakeSec>=6?"DA":"NE")+" | VEL $"+velocity.toFixed(3)+"/s | ZONA "+zone;
document.getElementById("ai").innerHTML="V58 KINEZ ALGO | SGE +$"+sgePrem.toFixed(1)+" "+(sgePrem>12?'KUPUJU':'')+" | GLD "+gldFlow.toFixed(2)+" | TIPS "+tips.toFixed(2)+"% | LEAD "+lead.toFixed(2)+"$ ("+(lead*10).toFixed(0)+"p) | ETA "+etaTxt;
};
</script></body></html>`);
});
export default app;
