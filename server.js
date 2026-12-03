import express from 'express';
import WebSocket from 'ws';
const app = express();
let orderbook={bids:[],asks:[]}, lastBidL=0, fakeCount=0, xmPrice=3660;

const binance = new WebSocket('wss://stream.binance.com:9443/ws/paxgusdt@depth20@100ms');
binance.on('message', d=>{
  try{
    let j=JSON.parse(d);
    if(j.bids){
      orderbook.bids=j.bids.slice(0,10).map(b=>({p:parseFloat(b[0]),q:parseFloat(b[1])}));
      orderbook.asks=j.asks.slice(0,10).map(a=>({p:parseFloat(a[0]),q:parseFloat(a[1])}));
      let bidVol=orderbook.bids.reduce((s,x)=>s+x.q,0);
      let diff=Math.abs(lastBidL-bidVol);
      if(diff<0.5) fakeCount++; else fakeCount=0;
      lastBidL=bidVol;
      xmPrice=(orderbook.bids[0].p+orderbook.asks[0].p)/2;
    }
  }catch(e){}
});

app.get('/api/book',(req,res)=>{
  let bidL=orderbook.bids.reduce((s,x)=>s+x.q,0).toFixed(1);
  let askL=orderbook.asks.reduce((s,x)=>s+x.q,0).toFixed(1);
  let isFake=fakeCount>=3 && parseFloat(bidL)>20;
  res.json({price:xmPrice,bidL,askL,isFake,fakeCount,bids:orderbook.bids,asks:orderbook.asks});
});

app.get('/',(req,res)=>{res.send(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>V48</title><style>body{margin:0;background:#000;color:#fff;font-family:monospace;padding:4px;font-size:10px}.price{font-size:14px;font-weight:bold;color:#FFD700;text-align:center;padding:8px;background:#0a0a0a;border:2px solid #FFD700;border-radius:8px}.box{padding:8px;border-radius:7px;margin:4px 0;border:1px solid #333}.fake{border:2px solid #f00;background:#1a0000}.real{border:2px solid #0f0;background:#001100}</style></head><body><div class="price" id="main">V48 RAILWAY - PRAV BINANCE ORDERBOOK</div><div class="box fake" id="killer">POVEZIVANJE...</div><div class="box" style="background:#111;display:flex;gap:4px"><div id="bids" style="flex:1"></div><div id="asks" style="flex:1"></div></div><div class="box real" id="long"></div><div class="box fake" id="short"></div><script>async function get(){let r=await fetch('/api/book');let d=await r.json();document.getElementById('main').innerHTML='V48 XM $'+d.price.toFixed(2)+' BID '+d.bidL+'L ASK '+d.askL+'L '+(d.isFake?'🚨FAKE!':'✅REAL');document.getElementById('killer').innerHTML=d.isFake?'🚨 FAKE BID '+d.bidL+'L DETECTED '+d.fakeCount+'x! KAO $3653.50! NE LONG!':'✅ ANTI FAKE OK BID '+d.bidL+'L';let bh='',ah='';(d.bids||[]).forEach(b=>{bh+='$'+b.p.toFixed(2)+' '+b.q.toFixed(2)+'L<br>'});(d.asks||[]).forEach(a=>{ah+='$'+a.p.toFixed(2)+' '+a.q.toFixed(2)+'L<br>'});document.getElementById('bids').innerHTML=bh;document.getElementById('asks').innerHTML=ah;document.getElementById('long').innerHTML=d.isFake?'❌ NE LONG - FAKE BID!':'✅ PRAVI BID '+d.bidL+'L LONG OK SL $'+(d.price-3).toFixed(2);document.getElementById('short').innerHTML=d.isFake?'🔻 SHORT! FAKE BID - CENA IDE DOLE!':'ČEKA';}setInterval(get,400);get();<\/script></body></html>`);});

app.listen(process.env.PORT||3000,()=>console.log('V48 live'));
        
