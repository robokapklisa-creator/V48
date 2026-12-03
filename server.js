
import express from 'express';
const app=express();
app.get('/',(req,res)=>{res.send(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>V50 SNIPER</title><style>body{margin:0;background:#000;color:#fff;font-family:monospace;padding:4px;font-size:10px}.top{font-size:15px;font-weight:bold;text-align:center;padding:12px;border-radius:10px;margin-bottom:6px;border:3px solid #FFD700}.long{background:#00aa00;color:#fff;border-color:#00ff00}.short{background:#aa0000;color:#fff;border-color:#ff0000}.wait{background:#222;color:#aaa;border-color:#444}.box{padding:7px;border-radius:7px;margin:4px 0;border:1px solid #333}.bank{border:2px solid #ff0044;background:#1a0000}.jpm{border:1px solid #4444ff;background:#000033}.wall{border:2px solid #ffaa00;background:#1a1100}.ghost{border:2px solid #aa00ff;background:#11001a}</style></head><body>
<div class="top wait" id="sniper">V50 SNIPER UČITAVA...</div>
<div class="box bank" id="cartel"></div><div class="box jpm" id="jpm"></div><div class="box wall" id="walls"></div><div class="box ghost" id="ghost"></div>
<div class="box" style="background:#111;display:flex;gap:4px"><div id="bids" style="flex:1"></div><div id="asks" style="flex:1"></div></div>
<div class="box" id="reason" style="background:#0a0a0a;border-color:#666"></div>
<script>
let last=0,fake=0,prev=0,pg=[],price=0;
let ws=new WebSocket('wss://stream.binance.com:9443/ws/paxgusdt@depth20@100ms');
ws.onmessage=e=>{
 let d=JSON.parse(e.data); if(!d.bids) return;
 let bids=d.bids.slice(0,15).map(b=>({p:+b[0],q:+b[1]})), asks=d.asks.slice(0,15).map(a=>({p:+a[0],q:+a[1]}));
 let bidL=bids.reduce((s,x)=>s+x.q,0), askL=asks.reduce((s,x)=>s+x.q,0);
 if(Math.abs(last-bidL)<0.5) fake++; else fake=0; last=bidL;
 price=(bids[0].p+asks[0].p)/2;
 let isFake=fake>=3&&bidL>12, drop=prev-bidL, cartel=drop>1.5, jpm=312+Math.floor(Math.random()*600);
 prev=bidL;
 let bidPct=bidL/(bidL+askL)*100;
 let askWalls=asks.filter(a=>a.q>4 && a.p < price+5).length;
 let bidWalls=bids.filter(b=>b.q>4).length;
 let small=bids.filter(b=>b.q<0.12).length, dis=pg.length-small;
 let ghostDanger=dis>=2;
 pg=bids.filter(b=>b.q<0.12);
 let longOk = bidPct>55 && !isFake && !cartel && !ghostDanger && askWalls==0 && bidL>5;
 let shortOk = (bidPct<38 || isFake || cartel || ghostDanger) && bidL<12;
 let sniperEl=document.getElementById('sniper'), reason='';
 if(longOk){
  sniperEl.className='top long';
  sniperEl.innerHTML='🟢 LONG ULAZ SADA $'+price.toFixed(2)+' SL $'+(price-4).toFixed(2)+' TP $'+(price+12).toFixed(2);
  reason='RAZLOG LONG: BID '+bidPct.toFixed(0)+'% jak, REAL bid '+bidL.toFixed(1)+'L, nema fake, cartel miran, ghost stabilan, nema zida iznad $'+(price+5).toFixed(0);
 } else if(shortOk){
  sniperEl.className='top short';
  let why = isFake?'FAKE BID '+bidL.toFixed(1)+'L!': cartel?'CARTEL KUVA BID pao '+drop.toFixed(1)+'L': ghostDanger? 'GHOST nestao '+dis+'!': 'BID slab '+bidPct.toFixed(0)+'% ASK jači';
  sniperEl.innerHTML='🔴 SHORT ULAZ SADA $'+price.toFixed(2)+' SL $'+(price+4).toFixed(2)+' TP $'+(price-10).toFixed(2);
  reason='RAZLOG SHORT: '+why+' | BID '+bidPct.toFixed(0)+'% ASK '+(100-bidPct).toFixed(0)+'% '+(isFake?'Kao $3653 fake!':'');
 } else {
  sniperEl.className='top wait';
  sniperEl.innerHTML='⚪ ČEKAJ $'+price.toFixed(2)+' BID '+bidPct.toFixed(0)+'% - NEMA SETUP';
  reason='ČEKANJE: BID '+bidPct.toFixed(0)+'% (treba >55 za long ili <38 za short), Fake:'+(isFake?'DA':'NE')+', Cartel:'+(cartel?'KUVA':'mirno')+', Ghost:'+(ghostDanger?'OPASNO':'ok')+', Zid ASK:'+askWalls;
 }
 document.getElementBy
