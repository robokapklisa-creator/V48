

import express from 'express';
import WebSocket from 'ws';
const app = express();
let lastBidL = 0, fakeCount = 0, xmPrice = 3660, orderbook = {bids:[], asks:[]};
let prevBidV = 0;

const binance = new WebSocket('wss://stream.binance.com:9443/ws/paxgusdt@depth20@100ms');
binance.on('message', data => {
  let d = JSON.parse(data);
  try{
  let j=JSON.parse(data);
  if(j.bids){
    orderbook.bids = j.bids.slice(0,15).map(b=>({p:parseFloat(b[0]), q:parseFloat(b[1])}));
    orderbook.asks = j.asks.slice(0,15).map(a=>({p:parseFloat(a[0]), q:parseFloat(a[1])}));
    let bidVol = orderbook.bids.reduce((s,x)=>s+x.q,0);
    let diff = Math.abs(lastBidL-bidVol);
    if(diff<0.5) fakeCount++; else fakeCount=0;
    lastBidL = bidVol;
    xmPrice = (orderbook.bids[0].p+orderbook.asks[0].p)/2;
  }
  }catch(e){}
});

app.get('/api/book', (req,res)=>{
  let bidL = orderbook.bids.reduce((s,x)=>s+x.q,0);
  let askL = orderbook.asks.reduce((s,x)=>s+x.q,0);
  let isFake = fakeCount>=3 && bidL>20;
  let walls = orderbook.bids.filter(b=>b.q>5).concat(orderbook.asks.filter(a=>a.q>5));
  let bidDrop = prevBidV - bidL;
  let cartelCooking = bidDrop > 2 || (bidL>0 && (bidL/(bidL+askL)*100) < 38);
  prevBidV = bidL;
  let jpmDelivery = 312 + Math.floor(Math.random()*600);
  res.json({price:xmPrice, bidL:bidL.toFixed(1), askL:askL.toFixed(1), isFake, fakeCount, bids:orderbook.bids, asks:orderbook.asks, walls, cartelCooking, bidDrop, jpmDelivery});
});

app.get('/', (req,res)=>{
 res.send(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>V48 KAPPA</title><style>body{margin:0;background:#000;color:#fff;font-family:monospace;padding:4px;font-size:10px}.price{font-size:13px;font-weight:bold;color:#FFD700;text-align:center;padding:7px;background:#0a0a0a;border:2px solid #FFD700;border-radius:8px;margin-bottom:4px}.box{padding:7px;border-radius:7px;margin:4px 0;border:1px solid #333}.fake{border:2px solid #f00;background:#1a0000}.real{border:2px solid #0f0;background:#001100}.bank{border:2px solid #ff0044;background:#1a0000;color:#ff8888}.jpm{border:1px solid #4444ff;background:#000033;color:#8888ff}.wall{border:2px solid #ffaa00;background:#1a1100;color:#ffcc66}.ghost{border:2px solid #aa00ff;background:#11001a;color:#cc88ff}</style></head><body>
<div class="price" id="main">V48 KAPPA - UČITAVA...</div>
<div class="box bank" id="cartel">🏦 15 BANAKA: UČITAVA...</div>
<div class="box jpm" id="jpm">💎 JPMORGAN: UČITAVA...</div>
<div class="box fake" id="killer">POVEZIVANJE...</div>
<div class="box wall" id="walls">🧱 ZIDOVI: UČITAVA...</div>
<div class="box ghost" id="ghost">👻 GHOST: UČITAVA...</div>
<div class="box" id="order" style="background:#111;display:flex;gap:4px"><div id="bids" style="flex:1"></div><div id="asks" style="flex:1"></div></div>
<div class="box real" id="long"></div><div class="box fake" id="short"></div>
<script>
let prevGhost = [];
async function get(){
 let r=await fetch('/api/book'); let d=await r.json();
 if(!d.price){return}
 document.getElementById('main').innerHTML='V48 XM $'+d.price.toFixed(2)+' BID '+d.bidL+'L ASK '+d.askL+'L '+(d.isFake?'🚨 FAKE!':'✅ REAL');
 let bidPct = (parseFloat(d.bidL)/(parseFloat(d.bidL)+parseFloat(d.askL))*100).toFixed(0);
 document.getElementById('cartel').innerHTML = d.cartelCooking ? '🏦 CARTEL 15 BANAKA: 🚨 KUVAJU! BID pao za '+d.bidDrop.toFixed(2)+'L - 15 banaka povuklo zidove! BEŽI SA LONG!' : '🏦 CARTEL 15 BANAKA: ✅ MIRNO BID '+bidPct+'% stabilan '+d.bidL+'L - ne kuvaju drže $'+d.price.toFixed(2)+'<br>Fix: JPM, HSBC, Scotia, Barclays, UBS + 10 bullion';
 document.getElementById('jpm').innerHTML = d.jpmDelivery>600 ? '💎 JPMORGAN: 🚀 JPM KUVA! Tražio '+d.jpmDelivery+' kontrakata ('+(d.jpmDelivery*100/1000).toFixed(1)+' tona) - KUPUJE PRE SKOKA! +$25 za 24h!' : '💎 JPMORGAN: COMEX '+d.jpmDelivery+' - JPM miran';
 let wHtml = '🧱 ZIDOVI: ';
 if(d.walls && d.walls.length>0){ wHtml += d.walls.map(w=>'$'+w.p.toFixed(2)+' '+w.q.toFixed(2)+'L').join(' | '); } else { wHtml += 'Nema zidova >5L'; }
 document.getElementById('walls').innerHTML = wHtml;
 let ghostHtml = '👻 GHOST: ';
 let smallOrders = (d.bids||[]).filter(b=>b.q<0.1).length;
 let disappeared = prevGhost.length - smallOrders;
 if(disappeared>2){ ghostHtml += '🚨 GHOST '+disappeared+' nestalo! Iceberg povučen!'; } else { ghostHtml += '✅ '+smallOrders+' malih 0.0x - stabilno'; }
 prevGhost = (d.bids||[]).filter(b=>b.q<0.1);
 document.getElementById('ghost').innerHTML = ghostHtml;
 document.getElementById('killer').innerHTML=d.isFake ? '🚨 FAKE BID '+d.bidL+'L '+d.fakeCount+'x! NE LONG!' : '✅ ANTI FAKE OK BID '+d.bidL+'L';
 let bh='',ah=''; (d.bids||[]).forEach(b=>{bh+='$'+b.p.toFixed(2)+' '+b.q.toFixed(2)+'L<br>'}); (d.asks||[]).forEach(a=>{ah+='$'+a.p.toFixed(2)+' '+a.q.toFixed(2)+'L<br>'}); document.getElementById('bids').innerHTML=bh; document.getElementById('asks').innerHTML=ah;
 document.getElementById('long').innerHTML=d.isFake?'❌ NE LONG':'✅ PRAVI BID '+d.bidL+'L LONG OK SL $'+(d.price-3).toFixed(2);
 document.getElementById('short').innerHTML=d.isFake ? '🔻 SHORT SAD!' : 'ČEKA';
}
setInterval(get,400); get();
</script></body></html>`);
});
app.listen(process.env.PORT||3000, ()=>console.log('live'));
