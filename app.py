from flask import Flask, jsonify, render_template_string
import requests

app = Flask(__name__)

HTML = """
<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>V48 BRUTAL TERMINAL</title>
<style>
body{background:#0a0a0a;color:#00ff88;font-family:monospace;padding:15px}
h1{color:#fff;text-align:center}
.card{background:#111;border:1px solid #222;padding:15px;margin:10px 0;border-radius:10px}
.long{color:#00ff88} .short{color:#ff0044} .neutral{color:#888}
button{background:#00ff88;color:#000;padding:10px 20px;border:none;border-radius:5px;font-weight:bold}
</style>
</head>
<body>
<h1>🔥 V48 BRUTAL - ANTI FEIK LONG FILTER</h1>
<div class="card">
<h2 id="btc">BTC: učitavanje...</h2>
<h3 id="signal">SIGNAL: ...</h3>
<p id="time"></p>
<button onclick="load()">OSVEŽI</button>
</div>
<div class="card"><pre id="log"></pre></div>
<script>
async function load(){
 let r = await fetch('/api/data');
 let d = await r.json();
 document.getElementById('btc').innerText = 'BTC: $' + d.price + ' (' + d.change + '%)';
 document.getElementById('signal').innerText = 'SIGNAL: ' + d.signal;
 document.getElementById('signal').className = d.side;
 document.getElementById('log').innerText = JSON.stringify(d, null, 2);
 document.getElementById('time').innerText = new Date().toLocaleString();
}
load(); setInterval(load, 10000);
</script>
</body>
</html>
"""

def get_btc():
    try:
        r = requests.get('https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT', timeout=5).json()
        price = float(r['lastPrice'])
        change = float(r['priceChangePercent'])
        if change > 1.5: sig, side = "BRUTAL LONG - Anti feik filter PASS", "long"
        elif change < -1.5: sig, side = "BRUTAL SHORT", "short"
        else: sig, side = "NEUTRAL - Čekaj", "neutral"
        return price, change, sig, side
    except Exception as e:
        return 0, 0, f"Greška: {e}", "neutral"

@app.route('/')
def index():
    return render_template_string(HTML)

@app.route('/api/data')
def data():
    price, change, sig, side = get_btc()
    return jsonify({"price": price, "change": round(change,2), "signal": sig, "side": side})

if __name__ == '__main__':
    app.run()
