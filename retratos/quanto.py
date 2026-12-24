# Quantas imagens gerar, do jeito que a pessoa fala. Usado pelo imagens.sh e pelo painel.
#   ""  = todas        "40" = 40 imagens        "2h", "1h30", "90min" = o que couber nesse tempo        "23:30" = o que couber até essa hora
import re, sys, time
from datetime import datetime, timedelta


def ler(texto, media=165.0, agora=None):
    """Devolve (quantas, até quando): 0 = todas; até quando em segundos (0 = sem hora para parar). ValueError se não der para entender."""
    t = str(texto or "").strip().lower().replace(" ", ""); agora = agora or time.time()
    if t in ("", "todas", "tudo"): return 0, 0
    if t.isdigit():
        if int(t) < 1: raise ValueError("nenhuma")
        return int(t), 0
    m = re.fullmatch(r"(?:ate|até|às|as)?(\d{1,2}):(\d{2})", t)
    if m and int(m[1]) < 24 and int(m[2]) < 60:
        d = datetime.fromtimestamp(agora); fim = d.replace(hour=int(m[1]), minute=int(m[2]), second=0, microsecond=0)
        if fim <= d: fim += timedelta(days=1)
        ate = fim.timestamp()
    else:
        m = re.fullmatch(r"(?:(\d+(?:[.,]\d+)?)h(?:oras?|s)?)?(?:(\d+)(?:m|min|minutos?)?)?", t)
        if not m or not (m[1] or m[2]) or (m[2] and not m[1] and not re.search(r"m", t)): raise ValueError("não entendi")
        ate = agora + float((m[1] or "0").replace(",", ".")) * 3600 + int(m[2] or 0) * 60
    n = int((ate - agora + 20) // media)
    if n < 1: raise ValueError("não dá tempo de fazer nenhuma")
    return n, int(ate)


def media(arquivo, padrao=165.0):
    """Quanto as últimas imagens levaram, em segundos."""
    import json, statistics
    try: s = [n["seg"] for n in map(json.loads, open(arquivo)) if n["ok"] and 60 < n["seg"] < 600][-20:]
    except (OSError, ValueError, KeyError): s = []
    return statistics.median(s) + 1 if len(s) >= 3 else padrao


if __name__ == "__main__":   # imagens.sh: imprime "quantas até"
    try: print(*ler(" ".join(sys.argv[2:]), media(sys.argv[1])))
    except ValueError as e: sys.exit(str(e))
