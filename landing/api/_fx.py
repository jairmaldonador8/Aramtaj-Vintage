"""Tipo de cambio USD→MXN del día. Fuente principal: open.er-api.com (se actualiza a diario);
respaldo: Frankfurter (Banco Central Europeo). Se guarda en memoria 3 horas para no consultar en cada visita."""
import json
import time
import urllib.request

_cache = {'t': 0, 'data': None}
TTL = 3 * 3600


def _get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'aramtaj-site/1.0'})
    with urllib.request.urlopen(req, timeout=6) as r:
        return json.loads(r.read().decode('utf-8'))


def usd_mxn():
    now = time.time()
    if _cache['data'] and now - _cache['t'] < TTL:
        return _cache['data']
    data = None
    try:
        j = _get('https://open.er-api.com/v6/latest/USD')
        rate = float(j['rates']['MXN'])
        data = {'rate': rate, 'date': j.get('time_last_update_utc', ''), 'source': 'exchangerate-api.com'}
    except Exception:
        try:
            j = _get('https://api.frankfurter.dev/v1/latest?base=USD&symbols=MXN')
            data = {'rate': float(j['rates']['MXN']), 'date': j.get('date', ''), 'source': 'frankfurter (ECB)'}
        except Exception:
            data = None
    if data and 5 < data['rate'] < 60:   # sanity check: nunca mostrar un precio absurdo
        _cache.update(t=now, data=data)
        return data
    return _cache['data']
