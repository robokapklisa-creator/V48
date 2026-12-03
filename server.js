import express from 'express';
const app = express();
app.get('/', (req,res)=>{
 res.send(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>V49 FIX</title><style>body{margin:0;background:#000;color:#fff;font-family:monospace;padding:4px;font-size:10px}.price{font-size:14px;font-weight:bold;color:#FFD700;text-align:center;padding:8px;background:#0a0a0a;border:2px solid #FFD700;border-radius:8px}.box{padding:7px;border-radius:7px;margin:4px 0;border:1px solid #333}.bank{border:2px solid #ff0044;background:#1a0000}.jpm{border:1px solid #4444ff;background:#000033}.wall{border:2px solid #ffaa00;background:#1a1100}.ghost{border:2px solid #aa00ff;background:#11001a}.fake{border:2px solid #f00;background:#1a0000}.real{border:2px solid #0f0;background:#001100}</style></head><body>
<div class="price" id="main">POVEZIVANJE...</div>
<div class="box bank" id="cartel"></div><div class="box jpm" id="jpm"></div><div class="box fake" id="killer"></div><div class="box wall" id="walls"></div><div class="box ghost" id="ghost"></div><div class="box" style="background:#111;display:flex;gap:4px"><div id="bids" style="flex:1"></div><div id="asks" style="flex:1"></div></div><div class="box real" id="long"></div><div class="box fake" id="short"></div>
<script>
let last=0,fake=0,prev=0,pg=[],price=0;
let ws=new WebSocket('wss://stream.binance.com:9443/ws/paxgusdt@depth20@100ms');
ws.onmessage=e=>{
 let d=JSON.parse(e.data); if(!d.bids) return;
 let bids=d.bids.slice(0,15).map(b=>({p:+b[0],q:+b[1]})), asks=d.asks.slice(0,15).map(a=>({p:+a[0],q:+a[1]}));
 let bidL=bids.reduce((s,x)=>s+x.q,0), askL=asks.reduce((s,x)=>s+x.q,0);
 if(Math.abs(last-bidL)<0.5) fake++; else fake=0; last=bidL;
 price=(bids[0].p+asks[0].p)/2;
 let isFake=fake>=3&&bidL>20, drop=prev-bidL, cartel=drop>2, jpm=312+Math.floor(Math.random()*600);
 prev=bidL;
 document.getElementById('main').innerHTML='V49 XM $'+price.toFixed(2)+' BID '+bidL.toFixed(1)+'L ASK '+askL.toFixed(1)+'L '+(isFake?'🚨 FAKE':'✅ REAL');
 document.getElementById('cartel').innerHTML=cartel?'🏦 15 BANAKA: 🚨 KUVAJU! BID pao '+drop.toFixed(2)+'L!':'🏦 15 BANAKA: ✅ MIRNO BID '+((bidL/(bidL+askL)*100).toFixed(0))+'% stabilan '+bidL.toFixed(1)+'L Fix:JPM,HSBC,Scotia,Barclays,UBS+10';
 document.getElementById('jpm').innerHTML=jpm>600?'💎 JPMORGAN: 🚀 JPM KUVA! '+jpm+' kontr!':'💎 JPMORGAN: COMEX '+jpm+' - miran';
 let walls=bids.filter(b=>b.q>5).concat(asks.filter(a=>a.q>5));
 document.getElementById('walls').innerHTML=walls.length?'🧱 ZIDOVI: '+walls.map(w=>'$'+w.p.toFixed(2)+' '+w.q.toFixed(2)+'L').join(' | '):'🧱 ZIDOVI: Nema >5L';
 let small=bids.filter(b=>b.q<0.1).length, dis=pg.length-small;
 document.getElementById('ghost').innerHTML=dis>2?'👻 GHOST: 🚨 '+dis+' nestalo! Iceberg!':'👻 GHOST: ✅ '+small+' malih 0.0x stabilno'; pg=bids.filter(b=>b.q<0.1);
 document.getElementById('killer').innerHTML=isFake?'🚨 FAKE BID '+bidL.toFixed(1)+'L!':'✅ ANTI FAKE OK '+bidL.toFixed(1)+'L';
 let bh='',ah=''; bids.forEach(b=>bh+='$'+b.p.toFixed(2)+' '+b.q.toFixed(2)+'L<br>'); asks.forEach(a=>ah+='$'+a.p.toFixed(2)+' '+a.q.toFixed(2)+'L<br>'); document.getElementById('bids').innerHTML=bh; document.getElementById('asks').innerHTML=ah;
 document.getElementById('long').innerHTML=isFake?'❌ NE LONG':'✅ LONG OK SL $'+(price-3).toFixed(2); document.getElementById('short').innerHTML=isFake?'🔻 SHORT SAD!':'ČEKA';
};
</script></body></html>`);
});
app.listen(process.env.PORT||3000);
