# python3 lay_gia.py : giá bitcoin lúc đóng năm 2026 từ nhiều nguồn, và đường giá từng ngày của năm 2026
# Nguồn nào hỏng thì bỏ qua nguồn đó; bị chặn vì hỏi dồn (429) thì đợi rồi hỏi lại.
import json, os, time, urllib.error, urllib.request, datetime as d
UTC = d.timezone.utc; dau = d.datetime(2026, 1, 1, tzinfo=UTC); cuoi = d.datetime(2027, 1, 1, tzinfo=UTC)
gio = lambda x: d.datetime.fromtimestamp(x / 1000, UTC); CG = 'https://api.coingecko.com/api/v3/'
def lay(u, lan=6):
    for i in range(lan):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'curl/8'}), timeout=20))
        except urllib.error.HTTPError as e:
            if e.code != 429 and e.code < 500 or i == lan - 1: raise
            cho = min(60, int(e.headers.get('Retry-After') or 0) or 10 * (i + 1)); print(f'  (lỗi {e.code}, đợi {cho} giây)', flush=True); time.sleep(cho)
def thu(ten, viec):
    try: return viec()
    except Exception as e: print(f'  BỎ QUA {ten}: {e}')
bay_gio = d.datetime.now(UTC); dong = bay_gio >= cuoi; gia = {}
print('giờ UTC', bay_gio.strftime('%Y-%m-%d %H:%M:%S'), '| nến năm', 'ĐÃ đóng' if dong else 'CHƯA đóng')

def binance():   # nến 1 phút cuối cùng của năm, đúng giá đóng nến
    ms = int((cuoi if dong else bay_gio.replace(second=0, microsecond=0)).timestamp() * 1000) - 60000
    x = lay(f'https://data-api.binance.vision/api/v3/klines?symbol=BTCUSDT&interval=1m&startTime={ms}&limit=1')[0]
    gia['Binance, nến 1 phút'] = float(x[4]); print(f"Binance trực tiếp, nến {gio(x[0]):%d/%m %H:%M} đóng ở {float(x[4]):,.2f}")
def san(ma, ten, cap):
    for x in lay(CG + f'exchanges/{ma}/tickers?coin_ids=bitcoin')['tickers']:
        if x['base'] == 'BTC' and x['target'] == cap: gia[ten] = x['last']; print(f"{ten} qua CoinGecko BTC/{cap} {x['last']:,.2f}  lúc {x['last_traded_at']}")
def quanh_moc():
    ng = lay(CG + 'coins/bitcoin/market_chart?vs_currency=usd&days=1')['prices']; moc = cuoi if dong else bay_gio
    print('CoinGecko, 5 phút một điểm, quanh mốc:'); [print('  ', f'{gio(a):%d/%m %H:%M:%S}', f'{b:,.2f}') for a, b in ng if abs((gio(a) - moc).total_seconds()) < 900]
    gia['CoinGecko gần mốc nhất'] = min(ng, key=lambda p: abs((gio(p[0]) - moc).total_seconds()))[1]
def ca_nam():    # bản miễn phí chỉ cho xem lùi 365 ngày, nên gộp với các ngày đã lưu
    f = 'gia-2026.json'; luu = json.load(open(f)) if os.path.exists(f) else {}
    for a, b in lay(CG + 'coins/bitcoin/market_chart?vs_currency=usd&days=365&interval=daily')['prices']:
        if dau <= gio(a) < cuoi and gio(a).hour == 0: luu[gio(a).strftime('%Y-%m-%d')] = round(b, 1)
    luu = dict(sorted(luu.items())); json.dump(luu, open(f, 'w')); x = list(luu.values())
    print('đường giá năm 2026:', len(x), 'ngày, từ', min(luu), 'tới', max(luu), '| cao nhất', f'{max(x):,.0f}', 'thấp nhất', f'{min(x):,.0f}')

thu('Binance trực tiếp', binance); thu('Binance qua CoinGecko', lambda: san('binance', 'Binance', 'USDT')); thu('Coinbase', lambda: san('gdax', 'Coinbase', 'USD'))
thu('CoinGecko quanh mốc', quanh_moc); thu('đường giá cả năm', ca_nam)
if gia:
    lech = (max(gia.values()) / min(gia.values()) - 1) * 100
    print(f'{len(gia)} nguồn, lệch nhau {lech:.2f}%', '-> KHỚP' if len(gia) > 1 and lech <= .5 else '-> CHƯA CHẮC, lấy lại')
    print('GIA', next(gia[k] for k in ('Binance, nến 1 phút', 'CoinGecko gần mốc nhất', 'Binance', 'Coinbase') if k in gia))
