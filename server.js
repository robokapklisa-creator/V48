
#property strict
input string ServerURL = "https://TVOJ-DOMEN.vercel.app/api/mt4";

int OnInit(){ EventSetMillisecondTimer(400); Print("V60 MT4 BRIDGE START"); return(INIT_SUCCEEDED); }
void OnDeinit(const int r){ EventKillTimer(); }

void OnTimer(){
   double bid = MarketInfo("GOLD", MODE_BID);
   double ask = MarketInfo("GOLD", MODE_ASK);
   if(bid==0) { bid=MarketInfo(Symbol(), MODE_BID); ask=MarketInfo(Symbol(), MODE_ASK); }
   if(bid==0) return;
   string data = "bid="+DoubleToString(bid,2)+"&ask="+DoubleToString(ask,2)+"&spread="+DoubleToString(ask-bid,2);
   char post[]; StringToCharArray(data, post, 0, StringLen(data), CP_UTF8);
   char result[]; string headers="Content-Type: application/x-www-form-urlencoded\r\n";
   string res_headers;
   int res = WebRequest("POST", ServerURL, headers, 4000, post, result, res_headers);
   if(res!=200) Print("MT4 BRIDGE ERR ",res);
}
