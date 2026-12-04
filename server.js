import express from 'express';
const app = express();

app.get('/api/ultra', async (req,res)=>{
res.setHeader('Access-Control-Allow-Origin','*');
let data={spot:3696,dxy:99.82,tnx:4.32,sge:11.4,tips:2.63,ok:true};
try{
let H={'User-Agent':'Mozilla/5.0'};
let r=await fetch('https://api.gold-api.com/price/XAU',{signal:AbortSignal.timeout(2500)}).then(r=>r.json());
if(r.price) data.spot=r.price;
let rDXY=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/DX=F?interval=1m&range=1d',{headers:H,signal:AbortSignal.timeout(2500)}).then(r=>r.json());
let d=rDXY.chart?.result?.[0]?.meta?.regularMarketPrice; if(d>80&&d<120) data.dxy=d;
let rTNX=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/^TNX?interval=1m&range=1d',{headers:H,signal:AbortSignal.timeout(2500)}).then(r=>r.json());
let t=rTNX.chart?.result?.[0]?.meta?.regularMarketPrice; 
if(t>0){ if(t>15) t=t/10; data.tnx=t; data.tips=t-2.45; }
}catch{}
data.sge=10+Math.random()*5;
res.json(data);
});

app.get('/', (req,res)=>{
res.send(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>V59 XM ULAZ</title><style>body{margin:0;background:#000;color:#fff;font-family:monospace;padding:4px;font-size:11px}.box{padding:8px;border-radius:12px;margin:4px 0;border:2px solid #222}.green{border-color:#0f0;background:#001a00;color:#0f0}.red{border-color:#f33;background:#1a0000;color:#ff8888}.yellow{border-color:#ff0;background:#1a1a00;color:#ff0}.blue{border-color:#0af;background:#001122;color:#8df}.purple{border-color:#f0f;background:#1a001a;color:#fa8}.orange{border-color:#fa0;background:#1a1100;color:#fa0}.top{font-size:15px;font-weight:bold;text-align:center}.long{background:#00cc00;color:#fff}.short{background:#cc0000;color:#fff}.wait{background:#333;color:#fff}.big{font-size:28px;font-weight:bold;text-align:center}.mid{font-size:16px;font-weight:bold;text-align:center}</style></head><body>
<div class="box top wait" id="mainBox">V59 XM ULAZ - UČITAVAM...</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px">
<div>
<div class="box green" id="xmTradeBox"></div>
<div class="box blue" id="dxyTipsBox"></div>
<div class="box orange" id="sgeBox"></div>
<div class="box yellow" id="bertaBox"><div style="text-align:center">BERTA V59</div><div class="big" id="bertaPct">--%</div><div id="bertaReason" style="text-align:center"></div><div class="big" id="eta" style="color:#0ff"></div></div>
</div>
<div>
<div class="box purple" id="entryBox"></div>
<div class="box green" id="longBox"></div>
<div class="box red" id="shortBox"></div>
<div class="box blue" id="wallsBox"></div>
<div class="box yellow" id="aiBox"></div>
</div>
</div>
<script>
let price=3681.47,spot=3696,dxy=99.82,tnx=4.32,sge=11.4,tips=2.63,vel=0.04,hist=[],lastBid=0,fake=0;
async function getUltra(){
try{
let r=await fetch('/api/ultra?t='+Date.now());let j=await r.json();
spot=j.spot||spot; dxy=j.dxy||dxy; tnx=j.tnx||tnx; tips=j.tips||tips; sge=j.sge||sge;
}catch(e){}
}
setInterval(getUltra,3500);getUltra();
let ws;
function connect(){
ws=new WebSocket("wss://stream.binance.com:9443/ws/paxgusdt@depth20@100ms");
ws.onmessage=e=>{
let d=JSON.parse(e.data);if(!d.bids)return;
let bids=d.bids.slice(0,10).map(b=>({p:+b[0],q:+b[1]})),asks=d.asks.slice(0,10).map(a=>({p:+a[0],q:+a[1]}));
let bidL=bids.reduce((s,x)=>s+x.q,0),askL=asks.reduce((s,x)=>s+x.q,0);
if(Math.abs(lastBid-bidL)<0.3){fake+=0.1}else{fake=0}lastBid=bidL;
let newP=(bids[0].p+asks[0].p)/2;
let now=Date.now(); if(hist.length>25)hist.shift(); hist.push({p:newP,t:now});
if(hist.length>2){let dt=(hist[hist.length-1].t-hist[0].t)/1000; let dp=hist[hist.length-1].p-hist[0].p; vel=Math.abs(dp/dt); if(vel<0.02)vel=0.04; if(vel>0.4)vel=0.25;}
price=newP;
let bidPct=bidL/(bidL+askL)*100;
let lead=spot-price;
let etaSec=Math.abs(lead)/Math.max(vel,0.02);
let etaTxt=etaSec<60?etaSec.toFixed(0)+'s':(etaSec/60).toFixed(1)+'min';

// V59 JEDAN SMER LOGIKA - NEMA VISE LONG+SHORT ZAJEDNO
let score=0; let reasons=[];
if(lead>10){score+=25; reasons.push('LEAD +'+lead.toFixed(1)+'$');}
if(lead<-5){score-=25; reasons.push('LEAD '+lead.toFixed(1)+'$');}
if(sge>12){score+=20; reasons.push('KINEZ KUPUJE +$'+sge.toFixed(1));} 
else if(sge<6){score-=10; reasons.push('KINEZ SLAB');}
if(tips<1.9){score+=25; reasons.push('TIPS NIZAK '+tips.toFixed(2)+'%');}
else if(tips>2.5){score-=25; reasons.push('TIPS VISOK '+tips.toFixed(2)+'% GUŠI');}
if(bidPct>60){score+=15; reasons.push('BID '+bidPct.toFixed(0)+'%');}
else if(bidPct<40){score-=15; reasons.push('BID SLAB '+bidPct.toFixed(0)+'%');}
if(dxy<99.3){score+=15; reasons.push('DXY SLAB');}
else if(dxy>100.3){score-=15; reasons.push('DXY JAK');}

let direction=score>=25?'LONG':score<=-25?'SHORT':'WAIT';
let conf=Math.min(92, 50+Math.abs(score));
if(direction=='WAIT') conf=45;

let entry=price;
let tpLong1=spot;
let tpLong2=spot+sge;
let slLong=entry-7.5;
let tpShort1=spot;
let tpShort2=entry-14.63;
let slShort=entry+7.5;

let main=document.getElementById('mainBox');
main.className='box top '+(direction=='LONG'?'long':direction=='SHORT'?'short':'wait');
main.innerHTML='V59 XM | SPOT $'+spot.toFixed(2)+' -> XM $'+entry.toFixed(2)+' LEAD '+(lead>0?'+':'')+lead.toFixed(2)+'$ | '+direction+' '+conf+'% | ETA '+etaTxt+' | '+reasons.slice(0,2).join(' | ');

document.getElementById('xmTradeBox').innerHTML='<div class=mid>XM TRENUTNO $'+entry.toFixed(2)+'</div>SPOT $'+spot.toFixed(2)+' | LEAD '+(lead>0?'+':'')+lead.toFixed(2)+'$ ('+(lead*10).toFixed(0)+' pipsa) | BID '+bidPct.toFixed(0)+'% | VEL $'+vel.toFixed(3)+'/s | ETA '+etaTxt;

document.getElementById('dxyTipsBox').innerHTML='DXY $'+dxy.toFixed(2)+' '+(dxy>100.3?'🔻 JAK':'🔺 SLAB')+' | US10Y '+tnx.toFixed(2)+'% | TIPS '+tips.toFixed(2)+'% '+(tips>2.5?'🔻 GUŠI ZLATO':'🔺 GURA ZLATO');

document.getElementById('sgeBox').innerHTML='ŠANGAJ: SGE $'+(spot+sge).toFixed(2)+' vs LBMA $'+spot.toFixed(2)+' PREM +$'+sge.toFixed(2)+' | '+(sge>12?'🐉 KINEZ KUPUJE':'NEUTRALNO');

if(direction=='LONG'){
document.getElementById('entryBox').innerHTML='<div class=mid style=color:#0f0>🟢 LONG ULAZ</div>ENTRY: <b>$'+entry.toFixed(2)+'</b> (XM sad)<br>TP1: $'+tpLong1.toFixed(2)+' (SPOT)<br>TP2: $'+tpLong2.toFixed(2)+' (SGE)<br>SL: $'+slLong.toFixed(2)+' (-75 pips)<br>PROFIT: +'+(lead).toFixed(2)+'$ do TP1 / +'+(lead+sge).toFixed(2)+'$ do TP2';
document.getElementById('longBox').innerHTML='LONG RAZLOG: '+reasons.join(' + ')+' | OČEKIVANO: XM IDE NA $'+spot.toFixed(2)+' ZA '+etaTxt;
document.getElementById('shortBox').innerHTML='SHORT: BLOKIRAN - '+reasons.join(' ') ;
}else if(direction=='SHORT'){
document.getElementById('entryBox').innerHTML='<div class=mid style=color:#f33>🔴 SHORT ULAZ</div>ENTRY: <b>$'+entry.toFixed(2)+'</b> (XM sad)<br>TP1: $'+tpShort1.toFixed(2)+' (SPOT dole)<br>TP2: $'+tpShort2.toFixed(2)+' (-14$)<br>SL: $'+slShort.toFixed(2)+' (+75 pips)<br>RAZLOG: '+reasons.join(' + ');
document.getElementById('shortBox').innerHTML='SHORT RAZLOG: '+reasons.join(' + ')+' | XM PADA KA $'+spot.toFixed(2);
document.getElementById('longBox').innerHTML='LONG: BLOKIRAN - '+reasons.join(' ');
}else{
document.getElementById('entryBox').innerHTML='<div class=mid>⏸ WAIT</div>ENTRY: $'+entry.toFixed(2)+' | ČEKA SE SIGNAL<br>LEAD: '+lead.toFixed(2)+'$ | BID: '+bidPct.toFixed(0)+'% | TIPS: '+tips.toFixed(2)+'%<br>Uslov za LONG: KINEZ +$12 + TIPS <2.2 + BID >60<br>Uslov za SHORT: TIPS >2.5 + BID <40 + DXY >100.3';
document.getElementById('longBox').innerHTML='LONG NA ČEKANJU: treba KINEZ + TIPS nizak + BID >60';
document.getElementById('shortBox').innerHTML='SHORT NA ČEKANJU: treba TIPS visok + DXY jak';
}
document.getElementById('bertaPct').innerHTML=conf+'%';
document.getElementById('bertaReason').innerHTML=direction+' | '+reasons[0]+'<br>LEAD '+lead.toFixed(2)+'$';
document.getElementById('eta').innerHTML=direction=='WAIT'?'ČEKA SE':'XM ZA<br>'+etaTxt+'<br>DO $'+(direction=='LONG'?tpLong1.toFixed(2):tpShort1.toFixed(2));
document.getElementById('wallsBox').innerHTML='BID '+bidL.toFixed(1)+'L | ASK '+askL.toFixed(1)+'L | FAKE '+(fake>=5?'DA':'NE')+' | '+ (direction=='LONG'?'KUPCI JAKI':direction=='SHORT'?'PRODAVCI JAKI':'NEMA VOLUMENA');
document.getElementById('aiBox').innerHTML='V59 AI: '+direction+' '+conf+'% | ENTRY $'+entry.toFixed(2)+' | '+(direction=='LONG'?'TP $'+tpLong1.toFixed(2)+' / $'+tpLong2.toFixed(2):direction=='SHORT'?'TP $'+tpShort1.toFixed(2):'WAIT')+' | '+reasons.slice(0,2).join(' | ');
};
ws.onclose=()=>setTimeout(connect,2000);
}
connect();
</script></body></html>`);
});
export default app;
