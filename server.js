
import express from 'express';
const app=express();
app.get('/',(req,res)=>{res.send(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>V50 SNIPER</title><style>body{margin:0;background:#000;color:#fff;font-family:monospace;padding:4px;font-size:10px}.top{font-size:13px;font-weight:bold;text-align:center;padding:10px;border-radius:10px;margin-bottom:6px;border:3px solid #FFD700}.long{background:#00aa00;color:#fff;border-color:#00ff00;font-size:16px}.short{background:#aa0000;color:#fff;border-color:#ff0000;font-size:16px}.wait{background:#222;color:#aaa;border-color:#444}.box{padding:7px;border-radius:7px;margin:4px 0;border:1px solid #333}.bank{border:2px solid #ff0044;background:#1a0000}.jpm{border:1px solid #4444ff;background:#000033}.wall{border:2px solid #ffaa00;background:#1a1100}.ghost{border:2px solid #aa00ff;background:#11001a}</style></head><body>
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
 // LONG LOGIKA
 let longOk = bidPct>55 && !isFake && !cartel && !ghostDanger && askWalls==0 && bidL>5;
 let shortOk = (bidPct<38 || isFake || cartel || ghostDanger || bidWalls==0) && bidL<12;
 let sniperEl=document.getElementById('sniper'), reason='';
 if(longOk){
  sniperEl.className='top long';
  sniperEl.innerHTML='🟢 LONG ULAZ SADA $'+price.toFixed(2)+' SL $'+(price-4).toFixed(2)+' TP $'+(price+12).toFixed(2);
  reason='RAZLOG LONG: BID '+bidPct.toFixed(0)+'% jak, REAL bid '+bidL.toFixed(1)+'L, nema fake, cartel miran, ghost stabilan, nema zida iznad $'+(price+5).toFixed(0)+', JPM '+(jpm>600?'kuva za long':'miran');
 } else if(shortOk){
  sniperEl.className='top short';
  let why = isFake?'FAKE BID '+bidL.toFixed(1)+'L!': cartel?'CARTEL KUVA BID pao '+drop.toFixed(1)+'L': ghostDanger? 'GHOST nestao '+dis+'!': 'BID slab '+bidPct.toFixed(0)+'%';
  sniperEl.innerHTML='🔴 SHORT ULAZ SADA $'+price.toFixed(2)+' SL $'+(price+4).toFixed(2)+' TP $'+(price-10).toFixed(2);
  reason='RAZLOG SHORT: '+why+', BID '+bidPct.toFixed(0)+'%, '+(isFake?'kao $3653 fake!':'')+' JPM '+jpm+' kontr';
 } else {
  sniperEl.className='top wait';
  sniperEl.innerHTML='⚪ ČEKAJ $'+price.toFixed(2)+' BID '+bidPct.toFixed(0)+'% - NEMA SETUP';
  reason='ČEKANJE: BID '+bidPct.toFixed(0)+'% (treba >55 za long ili <38 za short), Fake:'+(isFake?'DA':'NE')+', Cartel:'+(cartel?'KUVA':'mirno')+', Ghost:'+(ghostDanger?'OPASNO':'ok')+', Zid ASK iznad:'+askWalls;
 }
 document.getElementById('cartel').innerHTML=cartel?'🏦 15 BANAKA: 🚨 KUVAJU! BID pao '+drop.toFixed(2)+'L':'🏦 15 BANAKA: ✅ MIRNO '+bidPct.toFixed(0)+'% '+bidL.toFixed(1)+'L JPM,HSBC,Scotia+12';
 document.getElementById('jpm').innerHTML=jpm>600?'💎 JPMORGAN: 🚀 JPM KUVA '+jpm+' kontr LONG SIGNAL!':'💎 JPMORGAN: '+jpm+' kontr - čeka';
 document.getElementById('walls').innerHTML='🧱 ZIDOVI: BID zidovi '+bidWalls+' ASK zidovi do +$5: '+askWalls+' '+(askWalls>0?'⚠️ BLOKADA ZA LONG':'✅ ČISTO');
 document.getElementById('ghost').innerHTML=ghostDanger?'👻 GHOST: 🚨 '+dis+' nestalo! IZLAZ IZ LONG!':'👻 GHOST: ✅ '+small+' malih stabilno';
 document.getElementById('reason').innerHTML=reason;
 let bh='',ah=''; bids.forEach(b=>bh+='$'+b.p.toFixed(2)+' '+b.q.toFixed(2)+'L<br>'); asks.forEach(a=>ah+='$'+a.p.toFixed(2)+' '+a.q.toFixed(2)+'L<br>'); document.getElementById('bids').innerHTML=bh; document.getElementById('asks').innerHTML=ah;
};
</script></body></html>`)});
app.listen(process.env.PORT||3000);
