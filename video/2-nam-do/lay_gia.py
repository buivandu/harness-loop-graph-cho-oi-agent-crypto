# python3 lay_gia.py : giá bitcoin hai sàn (qua CoinGecko) và đường giá từng ngày của năm 2026
import json, os, urllib.request, datetime as d
def lay(u): return json.load(urllib.request.urlopen(urllib.request.Request('https://api.coingecko.com/api/v3/' + u, headers={'User-Agent': 'curl/8'}), timeout=30))
gio = lambda x: d.datetime.fromtimestamp(x / 1000, d.timezone.utc)
dau = d.datetime(2026, 1, 1, tzinfo=d.timezone.utc); cuoi = d.datetime(2027, 1, 1, tzinfo=d.timezone.utc)
bay_gio = d.datetime.now(d.timezone.utc); print('giờ UTC', bay_gio.strftime('%Y-%m-%d %H:%M:%S'), '| nến năm', 'ĐÃ đóng' if bay_gio >= cuoi else 'CHƯA đóng')
for san, dong in (('binance', 'USDT'), ('gdax', 'USD')):
    for x in lay(f'exchanges/{san}/tickers?coin_ids=bitcoin')['tickers']:
        if x['base'] == 'BTC' and x['target'] == dong: print(f"{san:8} BTC/{dong} {x['last']:>10,.2f}  lúc {x['last_traded_at']}")
ng = lay('coins/bitcoin/market_chart?vs_currency=usd&days=1')['prices']
print('CoinGecko 5 phút một điểm, quanh mốc đóng nến:'); [print('  ', gio(a).strftime('%d/%m %H:%M:%S'), f'{b:,.2f}') for a, b in ng if abs((gio(a) - cuoi).total_seconds()) < 900 or a == ng[-1][0]]
# bản miễn phí chỉ cho xem lùi 365 ngày, nên gộp với các ngày đã lưu
f = 'gia-2026.json'; luu = json.load(open(f)) if os.path.exists(f) else {}
for a, b in lay('coins/bitcoin/market_chart?vs_currency=usd&days=365&interval=daily')['prices']:
    if dau <= gio(a) < cuoi and gio(a).hour == 0: luu[gio(a).strftime('%Y-%m-%d')] = round(b, 1)
luu = dict(sorted(luu.items())); json.dump(luu, open(f, 'w')); x = list(luu.values())
print('đường giá năm 2026:', len(x), 'ngày, từ', min(luu), 'tới', max(luu), '| cao nhất', f'{max(x):,.0f}', 'thấp nhất', f'{min(x):,.0f}')
