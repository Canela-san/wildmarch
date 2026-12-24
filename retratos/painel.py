#!/usr/bin/env python3
# Painel da geração de imagens: wildmarch imagens (sem nada depois) abre este arquivo.
#   painel.py            tela ao vivo, com teclas (? mostra todas)
#   painel.py --foto     desenha uma vez e sai (imagens.sh status)
# Lê .run/galeria_estado.json (escrito pelo gerar_galeria.py), logs/comfyui.log (o passo atual) e a pasta galeria/.
# Quem liga e desliga é o imagens.sh; a ordem, o "na frente" e o "refazer" ficam no fila.py. Sair do painel não para a geração.
import importlib, json, os, re, select, shutil, signal, subprocess, sys, textwrap, threading, time, unicodedata
from datetime import datetime, timedelta
from pathlib import Path

AQUI = Path(__file__).resolve().parent; RPG = AQUI.parent
sys.path.insert(0, str(AQUI))
import quanto
RUN = RPG / ".run"; LOGS = RPG / "logs"; PASTA = AQUI / "galeria"; SH = str(RPG / "scripts/imagens.sh")
TIPOS = [("npc", "Personagens"), ("cena", "Cenas"), ("batalha", "Batalhas"), ("chefe", "Chefes")]
NOME_TIPO = {"npc": "personagem", "cena": "cena", "batalha": "batalha", "chefe": "chefe"}
FAMILIAS = {"luz": "luz", "casca": "pele dura", "chifre": "investida", "teia": "teia", "veneno": "veneno", "acido": "ácido", "garra": "mãos que esmagam", "salto": "salto", "voo": "vento", "parede": "escalar paredes",
            "sombra": "se esconder", "olhos": "enxergar no escuro", "rastro": "rastrear", "regen": "regeneração", "cura": "cura", "forca": "força bruta", "tremor": "tremor", "rugido": "rugido", "fogo": "fogo", "gelo": "gelo",
            "raio": "raio", "trevas": "trevas", "raizes": "raízes", "mortos": "comandar mortos", "enxame": "comandar insetos", "nevoa": "virar névoa", "sangue": "drenar sangue"}

# ------------------------------------------------------------------ cores e texto
BRASA = [(122, 34, 44), (205, 84, 48), (244, 186, 82)]       # a imagem de agora
MUSGO = [(30, 92, 84), (92, 176, 132), (190, 226, 150)]      # a rodada e a coleção
CEU = [(52, 74, 128), (96, 146, 206), (170, 214, 240)]       # o que a história pede
TRILHO = (52, 52, 60)
OURO, VERDE, VERM, CINZA = (244, 186, 82), (120, 200, 140), (232, 104, 96), (140, 140, 150)
REAL = "truecolor" in os.environ.get("COLORTERM", "") or "24bit" in os.environ.get("COLORTERM", "")
SEM_COR = bool(os.environ.get("NO_COLOR")) or not sys.stdout.isatty() and not os.environ.get("PAINEL_COR")
ANSI = re.compile(r"\x1b\[[0-9;?]*[A-Za-z]")
FIM = "" if SEM_COR else "\x1b[0m"


def cor(c, fundo=False):
    if SEM_COR: return ""
    r, g, b = (int(x) for x in c)
    if REAL: return f"\x1b[{48 if fundo else 38};2;{r};{g};{b}m"
    n = 16 + 36 * round(r / 51) + 6 * round(g / 51) + round(b / 51)
    if max(r, g, b) - min(r, g, b) < 14: n = 232 + min(23, max(0, round((r - 8) / 10)))
    return f"\x1b[{48 if fundo else 38};5;{n}m"


def pinta(t, c=None, forte=False, fraco=False):
    if SEM_COR: return t
    return f"{chr(27) + '[1m' if forte else ''}{chr(27) + '[2m' if fraco else ''}{cor(c) if c else ''}{t}{FIM}"


def largura(t):
    return sum(0 if unicodedata.combining(c) else 2 if unicodedata.east_asian_width(c) in "WF" else 1 for c in ANSI.sub("", t))


def corta(t, n):
    """Texto sem cor, no máximo n colunas."""
    if largura(t) <= n: return t
    while t and largura(t) > n - 1: t = t[:-1]
    return t.rstrip() + "…" if n > 0 else ""


def pontas(a, b, n):
    """a na esquerda e b na direita, numa linha de n colunas."""
    return a + " " * max(1, n - largura(a) - largura(b)) + b


def quebra(rotulo, texto, n, linhas=3):
    """Um campo da ficha da imagem: rótulo na primeira linha, o resto alinhado embaixo."""
    L = textwrap.wrap(texto, max(10, n - 9)) or [""]
    if len(L) > linhas: L = L[:linhas]; L[-1] = corta(L[-1] + " …", n - 9)
    return [pinta(f"{rotulo if k == 0 else '':<9}", fraco=True) + l for k, l in enumerate(L)]


def mistura(cores, x):
    x = max(0.0, min(1.0, x)) * (len(cores) - 1); i = min(int(x), len(cores) - 2); f = x - i
    return tuple(a + (b - a) * f for a, b in zip(cores[i], cores[i + 1]))


def barra(frac, n, cores):
    """Barra lisa: cresce de oitavo em oitavo de letra."""
    frac = max(0.0, min(1.0, frac)); cheio = frac * n
    if SEM_COR: return "█" * int(cheio) + "░" * (n - int(cheio))
    s = []
    for i in range(n):
        p = cheio - i; c = cor(mistura(cores, i / max(1, n - 1)))
        if p >= 1: s.append(c + "█")
        elif p > 0.06: s.append(c + cor(TRILHO, True) + " ▏▎▍▌▋▊▉"[int(p * 8)] + FIM)
        else: s.append(cor(TRILHO) + "█")
    return "".join(s) + FIM


def barrinha(frac, n, cores):
    """Barra fina, para as categorias."""
    k = min(n, max(int(frac > 0), int(frac * n + 1e-9) if frac < 1 else n))
    if SEM_COR: return "█" * k + "░" * (n - k)
    return "".join(cor(mistura(cores, i / max(1, n - 1))) + "━" for i in range(k)) + cor(TRILHO) + "━" * (n - k) + FIM


def relogio(seg):
    seg = max(0, int(seg)); return f"{seg // 60}:{seg % 60:02d}"


def longo(seg):
    m = max(0, round(seg / 60))
    return "menos de 1 min" if m < 1 else f"{m} min" if m < 60 else f"{m // 60}h{m % 60:02d}"


def hora_fim(seg):
    q = datetime.now() + timedelta(seconds=seg); dias = (q.date() - datetime.now().date()).days
    dia = "" if dias == 0 else "amanhã " if dias == 1 else ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"][q.weekday()] + " " if dias < 7 else q.strftime("%d/%m ")
    return f"{dia}às {q:%H:%M}"


def imagens(n): return f"{n} {'imagem' if n == 1 else 'imagens'}"


# ------------------------------------------------------------------ dados
# segundos até o fim de cada passo (medido na GTX 1060): os primeiros 13 fazem duas contas, depois quase todos fazem uma
PASSOS = [0, 6.6, 13, 19.9, 26.6, 33, 39.9, 46.6, 53, 59.9, 66.6, 73, 79.9, 86.6, 90, 93.3, 99.9, 103, 106, 113, 116, 120, 126, 130, 133, 140, 143, 146, 153]
ANTES, IMAGEM, CARGA = 4.0, 163.0, 100.0      # CARGA: a primeira imagem da rodada espera o modelo ir do disco para a placa


def vivo(nome):
    try: os.kill(int((RUN / f"{nome}.pid").read_text()), 0); return True
    except (OSError, ValueError): return False


class Placa:
    """Temperatura e memória da placa de vídeo, lidas em segundo plano para a tela nunca esperar."""
    def __init__(self): self.mb = self.temp = None

    def ler(self):
        try:
            t = subprocess.run(["nvidia-smi", "--query-gpu=memory.used,temperature.gpu", "--format=csv,noheader,nounits"], capture_output=True, text=True, timeout=5).stdout
            self.mb, self.temp = (int(x) for x in t.splitlines()[0].split(","))
        except (OSError, ValueError, IndexError, subprocess.SubprocessError): self.mb = self.temp = None

    def vigiar(self):
        def roda():
            while True: self.ler(); time.sleep(8)
        threading.Thread(target=roda, daemon=True).start(); return self


class Dados:
    def __init__(self):
        self.lista = []; self.erro = ""; self.v_lista = self.v_pasta = self.v_nota = self.v_frente = None; self.prontas = {}; self.notas = {}; self.mod = None; self.placa = Placa()
        self.regiao = ("", []); self.passo = (None, 0, 0.0); self.piso = (None, 0.0); self.carga = (None, 0.0); self.t_disco = 0; self.faltam = []; self.estado = {}; self.falha = ""; self.ultimos = []; self.hoje = 0; self.cob = {}
        self.frente = []; self.depois = False
        self.ler(True)

    def ler(self, tudo=False):
        """O estado, sempre. A lista e a pasta, só quando mudam."""
        try: self.estado = json.loads((RUN / "galeria_estado.json").read_text())
        except FileNotFoundError: self.estado = {}   # rodada nova: a anterior não vale mais
        except (OSError, ValueError): pass           # sendo escrito agora: fica o que já tinha
        try: self.falha = (RUN / "galeria.erro").read_text().strip() or "motivo desconhecido"
        except OSError: self.falha = ""
        self.gerando = vivo("galeria"); self.jogo = vivo("koboldcpp"); self.depois = self.gerando and (RUN / "galeria.depois").exists()
        if not tudo and time.time() - self.t_disco < 1: return
        self.t_disco = time.time(); mudou = False
        v = (AQUI / "galeria.py").stat().st_mtime
        if v != self.v_lista:
            self.v_lista = v; mudou = True
            try:
                import galeria
                self.mod = importlib.reload(galeria) if self.mod else galeria; self.erro = ""
                self.lista = self.mod.GALERIA
            except Exception as e:   # você pode estar editando o arquivo: fica a lista anterior
                linha = getattr(e, "lineno", None); self.erro = f"galeria.py com erro{f' na linha {linha}' if linha else ''}: {e.__class__.__name__}"
        self.por_id = {g[0]: g for g in self.lista}
        import fila
        try: v = fila.FRENTE.stat().st_mtime_ns
        except OSError: v = 0
        if v != self.v_frente: self.v_frente = v; mudou = True
        v = PASTA.stat().st_mtime_ns
        if v != self.v_pasta:
            self.v_pasta = v; mudou = True; self.prontas = {}
            for e in os.scandir(PASTA):
                if e.name.endswith(".png") and e.name[:-4] in self.por_id: self.prontas[e.name[:-4]] = e.stat().st_mtime
        if mudou:
            self.regiao = (fila.escolhida(), fila.onde_esta()); self.frente = fila.frente()
            self.faltam = [g[0] for g in fila.faltando(self.lista, getattr(self.mod, "PRIORIDADE", []))] if self.mod else []
            self.recentes = sorted(self.prontas, key=lambda i: -self.prontas[i]); self.lugar = {i: n for n, i in enumerate(self.faltam, 1)}
            self.cob = fila.cobertura(self.lista)
        try:
            v = (LOGS / "galeria_feitas.jsonl").stat().st_mtime_ns
            if v != self.v_nota:
                self.v_nota = v; notas = [json.loads(l) for l in (LOGS / "galeria_feitas.jsonl").read_text().splitlines() if l.strip()]
                self.notas = {n["id"]: n for n in notas}; dia = datetime.now().date()
                self.hoje = sum(n["ok"] and datetime.fromtimestamp(n["quando"]).date() == dia for n in notas)
        except (OSError, ValueError, KeyError): pass
        self.media = quanto.media(LOGS / "galeria_feitas.jsonl", IMAGEM)

    # ---- o que a história pede
    def aqui(self):
        """Região que a fila está seguindo: a que você escolheu, ou onde a história está."""
        quer, historia = self.regiao; return quer or (historia[0] if historia else "greywater")

    def nome_regiao(self, r=None):
        from fila import NOMES
        return NOMES.get(self.aqui() if r is None else r, "")

    def sessao(self):
        """A próxima leva: (nome, feitas, total, ids que faltam). Vem da região escolhida, das sessões do galeria.py ou, por fim, das próximas 40."""
        r = self.regiao[0] or (self.regiao[1] or [""])[0]
        if r and r != "greywater":
            c = self.cob.get(r, {"assuntos": 0, "com": 0, "falta": []})
            if c["falta"]: return f"Uma de cada: {self.nome_regiao(r)}", c["com"], c["assuntos"], c["falta"]
        for nome, ids in getattr(self.mod, "SESSOES", []):
            falta = [i for i in ids if i in self.lugar]
            if falta: return nome, len(ids) - len(falta), len(ids), falta
        return ("As próximas da fila", 0, min(40, len(self.faltam)), self.faltam[:40]) if self.faltam else None

    def escolher_regiao(self, r):
        from fila import escolher
        escolher(r); self.v_pasta = None; self.ler(True)

    def titulo(self, gid): g = self.por_id.get(gid); return g[2] if g else gid

    def agora(self):
        """A imagem que está sendo feita: fração, passo, fase, quanto passou e quanto falta."""
        a = self.estado.get("atual")
        if not self.gerando or not a: return None
        try:
            with open(LOGS / "comfyui.log", "rb") as f:
                f.seek(0, 2); f.seek(max(0, f.tell() - 9000)); cauda = f.read().decode("utf8", "replace")
            visto = (LOGS / "comfyui.log").stat().st_mtime
        except OSError: cauda, visto = "", 0
        meu = cauda.rpartition("got prompt")[2] if visto >= a["inicio"] - 1 else ""
        m = re.findall(r"(\d+)/(\d+) \[", meu); passou = time.time() - a["inicio"]
        carga = 0.0 if self.estado.get("feitas") else CARGA
        if m:                                                    # já começou a pintar: vale quanto o carregamento levou de verdade
            if self.carga[0] != a["id"]: self.carga = (a["id"], max(0.0, visto - a["inicio"] - ANTES - PASSOS[min(28, int(m[-1][0]))]))
            carga = self.carga[1] if self.carga[1] > 8 else 0.0
        if "Prompt executed" in meu or m and int(m[-1][0]) >= int(m[-1][1]):
            feito, fase, n = ANTES + PASSOS[-1] + min(5, time.time() - visto), "revelando", 28
        elif m:
            n = min(28, int(m[-1][0]))
            if self.passo[:2] != (a["id"], n): self.passo = (a["id"], n, min(time.time(), visto))
            vao = PASSOS[n + 1] - PASSOS[n]; feito = ANTES + PASSOS[n] + min(vao * 0.97, time.time() - self.passo[2]); fase = "pintando"
        else: n = 0; feito = min(passou, ANTES + carga) * 0.97 - carga; fase = "carregando o modelo" if passou > 6 else "lendo o pedido"
        total = carga + IMAGEM; feito += carga; frac = min(0.995, feito / total)
        if self.piso[0] == a["id"]: frac = max(frac, self.piso[1])   # a barra nunca volta
        self.piso = (a["id"], frac)
        return {**a, "frac": frac, "passo": n, "fase": fase, "passou": passou, "falta": max(1, total - feito)}


def quando_aparece(g):
    """Em português, o que precisa acontecer na história para esta imagem sair. Segue as regras de rpg-imagens/escolha.js."""
    from adultas import adulta
    from legendas import legenda
    o = g[6] if len(g) > 6 else {}; a = adulta(g); junta = lambda l, n=4: ", ".join(l[:n]) + ("…" if len(l) > n else "")
    nome = next((k for k in g[3] if k[:1].isupper()), ""); req = f" A narração precisa ter: {junta(list(g[4]))}." if g[4] else ""
    if a == "cativeiro": return "Só quando a narração diz, sem dúvida e no presente, que é isso que acontece."
    if a: return f"Em cena íntima{' com ' + nome if nome else ''}, quando o clima da cena inteira pede."
    if o.get("poder"): return f"Quando o Canela usa uma habilidade de {FAMILIAS.get(o['poder'], o['poder'])} e a narração mostra o efeito.{req}"
    if o.get("quando"): return {"morte": "Quando o Canela morre.", "fio": "Quando o HP dele cai abaixo de 15%.", "preso": "Quando ele é capturado."}.get(o["quando"], "") + req
    if o.get("grupo") == "roubo": return "Quando ele rouba uma skill" + (f" de: {junta(list(g[4]))}." if g[4] else ".")
    if o.get("grupo") == "nivel": return "Quando ele sobe de nível."
    if o.get("geral"): return f"Em qualquer momento parecido com: {legenda(g)}."
    if g[1] == "npc": return f"Na primeira vez que {nome or g[2]} aparece na história." if g[0] == o.get("grupo", g[0]) else f"Quando {nome or g[2]} está na cena e o momento combina.{req}"
    if o.get("leve"): return f"Quando aparece {junta(g[3], 3)} e nada maior está acontecendo."
    if g[1] == "batalha": return f"Numa luta contra {junta(g[3], 3)}."
    if g[0].startswith("c_") and nome and not g[4]: return f"Quando a história chega em {nome}."
    return f"Quando a narração fala de {junta(g[3])}.{req}"


# ------------------------------------------------------------------ miniaturas em meias letras (dois pontos por letra)
_mini = {}


def miniatura(arq, larg, alt):
    """Lista de linhas com a imagem dentro de larg x alt letras."""
    if SEM_COR or larg < 8 or alt < 4: return []
    try: ch = (str(arq), arq.stat().st_mtime_ns, larg, alt)
    except OSError: return []
    if ch in _mini: return _mini[ch]
    try:
        from PIL import Image
        with Image.open(arq) as im:
            im.draft("RGB", (larg * 4, alt * 8)); e = min(larg / im.width, alt * 2 / im.height)
            w, h = max(2, round(im.width * e)), max(2, round(im.height * e) // 2 * 2)
            px = im.convert("RGB").resize((w, h), Image.LANCZOS if im.width > w else Image.BICUBIC).load()
    except Exception: return []
    linhas = []
    for y in range(0, h, 2):
        s, ant = [], None
        for x in range(w):
            c = (cor(px[x, y]), cor(px[x, y + 1], True))
            s.append(("" if c == ant else c[0] + c[1]) + "▀"); ant = c
        linhas.append("".join(s) + FIM)
    if len(_mini) > 60: _mini.clear()
    _mini[ch] = linhas; return linhas


# ------------------------------------------------------------------ a tela
AJUDA = [("Gerar", [("g", "começar: enter faz a próxima sessão; ou escreva 40, 2h, 23:30 ou todas"), ("p", "parar: agora, ou só depois da imagem que está saindo")]),
         ("Escolher", [("tab", "vai para a galeria inteira e volta"), ("↑ ↓", "anda na lista (page up e page down pulam uma tela)"), ("← →", "na galeria, troca o tipo; a última aba é o que falta"), ("/", "procura por nome, id ou palavra que chama a imagem"),
                       ("enter", "abre a imagem no tamanho real"), ("i", "mostra quando a imagem aparece no jogo e o pedido dela")]),
         ("Mudar", [("f", "põe a imagem que falta na frente da fila (de novo: tira)"), ("x", "refaz uma que saiu ruim, com outra semente; a antiga fica em retratos/descartadas"), ("z", "desfaz o último x"),
                    ("r", "regiões: quanto cada uma já tem, e qual vai para a frente da fila")]),
         ("Sair", [("q", "fecha o painel; a geração continua sozinha e um aviso aparece quando ela acaba")])]


class Tela:
    def __init__(self, d):
        self.d = d; self.modo = "painel"; self.volta = "painel"; self.sel = None; self.filtro = 0; self.topo = 0; self.recado = ("", 0, None); self.pergunta = None; self.digitado = ""
        self.ocupado = None; self.linhas_lista = 5; self.busca = ""; self.buscando = False; self.ficha = False; self.refeita = None

    # ---- pedaços
    def cabeca(self, W):
        d = self.d; pl = d.placa
        if self.ocupado: sinal = pinta("◐◓◑◒"[int(time.time() * 6) % 4] + " " + self.ocupado[1], OURO)
        elif d.gerando and d.estado.get("atual"): sinal = pinta("●" if int(time.time() * 1.6) % 2 else "○", VERDE) + pinta(" gerando", VERDE)
        elif d.gerando: sinal = pinta("◐◓◑◒"[int(time.time() * 6) % 4] + " ligando o gerador", OURO)
        else: sinal = pinta("■ parado", CINZA) + (pinta("  jogo ligado", VERDE) if d.jogo else pinta(f"  placa em uso por outro programa ({pl.mb / 1024:.1f} GB)".replace(".", ","), VERM) if self.placa_ocupada() else "")
        if d.gerando and pl.temp and W > 60: sinal += pinta(f"   {pl.temp} °C", VERM if pl.temp >= 85 else None, fraco=pl.temp < 85)
        return [pontas(" " + pinta("Galeria do RPG", OURO, forte=True), sinal + pinta(f"   {datetime.now():%H:%M} ", fraco=True), W), pinta("─" * W, TRILHO)]

    def placa_ocupada(self): d = self.d; return not d.gerando and not d.jogo and (d.placa.mb or 0) > 1200

    def bloco_agora(self, W):
        d = self.d; a = d.agora()
        if a:
            g = d.por_id.get(a["id"]); tipo = NOME_TIPO.get(g[1], "") if g else ""
            passo = f"passo {a['passo']} de 28 · {relogio(a['passou'])}" if a["fase"] == "pintando" else f"{a['fase']} · {relogio(a['passou'])}"
            t = corta(d.titulo(a["id"]), W - 2)
            return [pinta(t, forte=True) + (pinta("  " + corta(f"{a['id']} · {tipo}", W - largura(t) - 2), fraco=True) if W - largura(t) > 14 else ""), self.b(a["frac"], W, BRASA),
                    pontas(pinta(passo, fraco=True), pinta(f"falta {relogio(a['falta'])}", fraco=True), W)], a
        if self.ocupado: txt = self.ocupado[1].capitalize() + "…"
        elif d.falha and not d.gerando:
            return [pinta(corta("O gerador não ligou. Aperte g para tentar de novo.", W), VERM, forte=True), pinta(corta(d.falha, W), fraco=True), pinta(corta("Detalhes em logs/comfyui.log", W), fraco=True)], None
        elif d.gerando: txt = "Ligando o gerador e carregando o modelo de imagem…" if not d.estado.get("feitas") else "Publicando no jogo…"
        elif d.estado.get("fim") and time.time() - d.estado["fim"] < 12 * 3600 and d.estado.get("feitas"):
            ok = [n for n in d.estado["feitas"] if n["ok"]]; um = len(ok) == 1
            txt = f"Rodada pronta: {imagens(len(ok))} em {longo(d.estado['fim'] - d.estado['inicio'])}. {'Já está' if um else 'Já estão'} no jogo."
            por = d.estado.get("porque"); return [pinta(corta(txt, W), VERDE, forte=True), self.b(1.0, W, BRASA), pinta(corta(f"Parou porque {por}." if por else "", W), fraco=True)], None
        else: txt = "Nada sendo gerado." + (" Aperte g para começar." if sys.stdin.isatty() else "")
        return [pinta(corta(txt, W), forte=True)], None

    def b(self, frac, W, cores):
        return barra(frac, W - 6, cores) + pinta(f"{int(frac * 100 + 1e-9):>5}%", forte=True)

    def bloco_rodada(self, W, a):
        d = self.d; e = d.estado
        if not d.gerando or not e.get("total") or e.get("fim"): return []
        feitas, total = len(e.get("feitas", [])), e["total"]; ruins = sum(not n["ok"] for n in e.get("feitas", []))
        frac = (feitas + (a["frac"] if a else 0)) / total; resta = (total - feitas - (1 if a else 0)) * d.media + (a["falta"] if a else 0)
        fim = pinta("para depois desta imagem", OURO) if d.depois else pinta(f"termina {hora_fim(resta)}", fraco=True)
        return [pinta("Esta rodada", forte=True) + pinta(f"  {feitas} de {total}", fraco=True) + (pinta(f"  {ruins} com erro", VERM) if ruins else ""),
                self.b(frac, W, MUSGO), pontas(pinta(f"faltam {longo(resta)}", fraco=True), fim, W)]

    def bloco_historia(self, W):
        """O que a história pede agora: a próxima sessão e quanto a região já tem."""
        d = self.d; L = []; s = d.sessao(); r = d.aqui(); c = d.cob.get(r)
        if s:
            nome, feitas, total, falta = s
            L += [pinta(corta(nome, W - 26), forte=True) + pinta(f"  {feitas} de {total}  · {longo(len(falta) * d.media)}", fraco=True), self.b(feitas / max(1, total), W, CEU)]
        if c: L.append(pinta(corta(f"{d.nome_regiao(r)}: {c['com']} de {c['assuntos']} assuntos já têm imagem", W), fraco=True))
        return L

    def bloco_total(self, W, detalhe=True):
        d = self.d; n, t = len(d.prontas), max(1, len(d.lista)); falta = t - n
        extra = (f"  · {longo(falta * d.media)} para acabar" if falta and W > 56 else "") + (f"  · hoje {d.hoje}" if d.hoje and W > 66 else "")
        L = [pinta("Coleção inteira", forte=True) + pinta(f"  {n} de {t}{extra}", fraco=True), self.b(n / t, W, MUSGO)]
        if detalhe:
            tem = {k: sum(d.por_id[i][1] == k for i in d.prontas) for k, _ in TIPOS}; tudo = {k: sum(g[1] == k for g in d.lista) for k, _ in TIPOS}
            col = W // 2 - 1; partes = []
            for k, nome in TIPOS:
                conta = f"{tem[k]}/{tudo[k]}"; larg = max(4, col - 12 - 8)
                partes.append(pinta(f"{nome:<12}", fraco=True) + barrinha(tem[k] / max(1, tudo[k]), larg, MUSGO) + pinta(f"{conta:>8}", fraco=True))
            L += [pontas(partes[0], partes[1], W), pontas(partes[2], partes[3], W)]
        return L

    def linha_item(self, gid, W, marca, direita, cor_marca, escolhido=False):
        t = corta(self.d.titulo(gid), W - 5 - largura(direita)); s = pontas(f" {marca} {t}", direita + " ", W)
        if escolhido: return s if SEM_COR else f"{cor(OURO, True)}{cor((24, 20, 16))}{s}{FIM}"
        return f" {pinta(marca, cor_marca)} {t}" + " " * max(1, W - 4 - largura(t) - largura(direita)) + pinta(direita, fraco=True) + " "

    def quando(self, gid):
        q = datetime.fromtimestamp(self.d.prontas[gid]); n = self.d.notas.get(gid)
        return (relogio(n["seg"]) + "  " if n else "") + (f"{q:%H:%M}" if q.date() == datetime.now().date() else f"{q:%d/%m}")

    def da_fila(self, gid, E, escolhido=False):
        d = self.d; na = gid in d.frente
        return self.linha_item(gid, E, "▲" if na else "·", NOME_TIPO.get(d.por_id[gid][1], "") if gid in d.por_id else "", OURO if na else CINZA, escolhido)

    def bloco_ficha(self, gid, W):
        """Quando a imagem aparece no jogo, onde, e o pedido dela."""
        from fila import NOMES, assunto
        from regiao_imagem import regiao
        d = self.d; g = d.por_id[gid]; a = assunto(g); irmas = [x[0] for x in d.lista if assunto(x) == a]; r = regiao(g)
        L = [pinta("─" * W, TRILHO), pinta(corta(g[2], W - 24), forte=True) + pinta(corta(f"  {gid} · {NOME_TIPO.get(g[1], '')}", 24), fraco=True)]
        L += quebra("Aparece", quando_aparece(g), W, 3) + quebra("Onde", ", ".join(NOMES.get(x, "nas estradas") for x in r) if r else "em qualquer região", W, 1)
        if gid in d.prontas:
            n = d.notas.get(gid); q = datetime.fromtimestamp(d.prontas[gid]); L += quebra("Feita", f"{q:%d/%m às %H:%M}" + (f", em {relogio(n['seg'])}, semente {n['seed']}" if n else ""), W, 1)
        else: p = d.lugar.get(gid, 0); L += quebra("Fila", f"{p}ª, daqui a {longo(p * d.media)} de geração" + (" (você pôs na frente)" if gid in d.frente else ""), W, 1)
        if len(irmas) > 1: L += quebra("Assunto", f"{sum(i in d.prontas for i in irmas)} de {len(irmas)} imagens prontas", W, 1)
        return L + quebra("Pedido", g[5], W, 4)

    # ---- telas inteiras
    def desenhar(self, W, H):
        return {"galeria": self.tela_galeria, "regioes": self.tela_regioes, "ajuda": self.tela_ajuda}.get(self.modo, self.tela_painel)(W, H)

    def lado(self, W, corpo):
        """Quanto fica para a coluna da imagem (0 = não cabe)."""
        return 0 if SEM_COR or W < 84 or corpo < 12 else min(W - 58, round(corpo * 1.55), 76)

    def tela_painel(self, W, H):
        d = self.d; cab = self.cabeca(W); corpo = H - len(cab) - 2; P = self.lado(W, corpo); E = W - 2 - (P + 3 if P else 0)
        L, a = self.bloco_agora(E); rod = self.bloco_rodada(E, a); folga = H >= 27
        L = ([""] if folga else []) + L
        if rod: L += [""] + rod
        else: L += [""] + self.bloco_historia(E)
        if not rod or H >= 30: L += [""] + self.bloco_total(E, H >= 26)
        resto = corpo - len(L)
        fila = [i for i in (d.estado.get("fila") if d.gerando and d.estado.get("fila") is not None and not d.estado.get("fim") else d.faltam) if i in d.por_id]
        n_fila = 0 if resto < 9 else min(len(fila), max(2, min(6, (resto - 4) // 3))); n_rec = max(0, resto - 2 - (n_fila + 2 if n_fila else 0))
        self.linhas_lista = max(1, n_rec)
        if n_rec > 0:
            if self.sel is not None: self.topo = min(max(self.topo, self.sel - n_rec + 1), self.sel)
            else: self.topo = 0
            L += ["", pinta("Prontas", forte=True) + pinta("  ↑↓ para ver" if P and sys.stdin.isatty() else "", fraco=True)]
            ruins = {n["id"] for n in d.estado.get("feitas", []) if not n["ok"]} if d.gerando else set()
            for k, gid in list(enumerate(d.recentes))[self.topo:self.topo + n_rec]:
                L.append(self.linha_item(gid, E, "✗" if gid in ruins else "✓", self.quando(gid), VERM if gid in ruins else VERDE, k == self.sel))
        if n_fila:
            L += ["", pinta("A seguir", forte=True) + pinta(f"  {len(fila)} na fila", fraco=True) + (pinta(corta(f"  · primeiro {d.nome_regiao()}", max(0, E - 24)), OURO) if d.regiao[0] or d.regiao[1] else "")]
            L += [self.da_fila(gid, E) for gid in fila[:n_fila]]
        img, legenda = [], ""
        if P:
            if self.sel is not None and self.sel < len(d.recentes): gid = d.recentes[self.sel]; arq = PASTA / f"{gid}.png"; legenda = f"{d.titulo(gid)} · {gid}"
            elif a and self.previa_nova(a): arq = RUN / "previa.ppm"; legenda = "se formando agora"
            elif d.recentes: gid = d.recentes[0]; arq = PASTA / f"{gid}.png"; legenda = f"última: {d.titulo(gid)}"
            else: arq = None
            img = miniatura(arq, P, corpo - 2) if arq else []
        return cab + self.junta(L, img, legenda, E, P, corpo) + self.rodape(W, d)

    def previa_nova(self, a):
        try: return (RUN / "previa.ppm").stat().st_mtime > a["inicio"]
        except OSError: return False

    def junta(self, L, img, legenda, E, P, corpo):
        L = (L + [""] * corpo)[:corpo]
        if not P: return [" " + l for l in L]
        larg = largura(img[0]) if img else 0; esp = (P - larg) // 2; lado = [""] * max(0, (corpo - len(img) - 1) // 2 if len(img) < corpo * 0.6 else 0)
        lado += [" " * esp + l for l in img] + ([" " * max(0, (P - largura(corta(legenda, P))) // 2) + pinta(corta(legenda, P), fraco=True)] if img else [])
        lado = (lado + [""] * corpo)[:corpo]
        return [" " + l + " " * max(0, E - largura(l)) + "   " + r for l, r in zip(L, lado)]

    def itens_galeria(self):
        d = self.d; tipo = None if self.filtro in (0, 5) else TIPOS[self.filtro - 1][0]
        l = d.faltam if self.filtro == 5 else [i for i in d.recentes if tipo is None or d.por_id[i][1] == tipo]
        if not self.busca: return l
        q = sem_acento(self.busca)
        if self.filtro == 0: l = l + d.faltam   # procurar na aba "Todas" acha também o que ainda não foi gerado
        return [i for i in l if q in sem_acento(f"{i} {d.titulo(i)} {' '.join(d.por_id[i][3])}")]

    def tela_galeria(self, W, H):
        d = self.d; cab = self.cabeca(W); corpo = H - len(cab) - 2; P = 0 if SEM_COR or W < 70 else min(W - 40, round(corpo * 1.75)); E = W - 2 - (P + 3 if P else 0)
        abas = ["Todas"] + [n for _, n in TIPOS] + ["Faltando"]; s = ""
        for k, n in enumerate(abas): s += (f"{cor(OURO, True)}{cor((24, 20, 16))} {n} {FIM}" if k == self.filtro and not SEM_COR else f"[{n}]" if k == self.filtro else pinta(f" {n} ", fraco=True))
        itens = self.itens_galeria(); corpo -= 1; ficha = []
        self.sel = min(self.sel or 0, max(0, len(itens) - 1))
        if self.ficha and itens: ficha = self.bloco_ficha(itens[self.sel], E); ficha = ficha if corpo - len(ficha) >= 6 else ficha[:max(0, corpo - 6)]
        n = max(1, corpo - 2 - len(ficha)); self.linhas_lista = n; self.topo = min(max(self.topo, self.sel - n + 1), self.sel)
        cab = cab + [" " + s]
        L = [pinta("Procurando: ", fraco=True) + pinta(self.busca + ("▏" if self.buscando and not SEM_COR else ""), OURO, forte=True)] if self.busca or self.buscando else [""]
        for k, gid in list(enumerate(itens))[self.topo:self.topo + n]:
            L.append(self.linha_item(gid, E, "✓", self.quando(gid), VERDE, k == self.sel) if gid in d.prontas else self.da_fila(gid, E, k == self.sel))
        if not itens: L.append(pinta("  Nada com esse nome." if self.busca else "  Nada aqui ainda.", fraco=True))
        L = (L + [""] * corpo)[:corpo - 1 - len(ficha)] + ficha + [pinta(f" {self.sel + 1 if itens else 0} de {len(itens)}", fraco=True)]
        img = legenda = ""
        if P and itens:
            gid = itens[self.sel]; img = miniatura(PASTA / f"{gid}.png", P, corpo - 2) if gid in d.prontas else []; legenda = f"{d.titulo(gid)} · {gid}"
        return cab + self.junta(L, img or [], legenda, E, P, corpo) + self.rodape(W, d)

    def regioes(self): from fila import NOMES; return ["", *sorted(NOMES, key=lambda r: r != "greywater")]

    def tela_regioes(self, W, H):
        d = self.d; cab = self.cabeca(W); corpo = H - len(cab) - 2; E = min(W - 2, 100); L = ["", pinta("Regiões do mundo", forte=True), pinta(corta("Assunto é uma pessoa, um lugar ou um bicho de lá. Enter põe a região na frente da fila, para preparar a viagem.", E), fraco=True), ""]
        nomes = self.regioes(); self.sel = max(0, min(len(nomes) - 1, self.sel or 0)); quer = d.regiao[0]; na_historia = (d.regiao[1] or ["greywater"])[0]
        for k, r in enumerate(nomes):
            marca = "●" if r == quer else " "
            if not r: t, dir = f"Automática: segue a história ({d.nome_regiao(na_historia)})", ""; meio = ""
            else:
                c = d.cob.get(r, {"assuntos": 0, "com": 0, "falta": []}); f = len(c["falta"]); t = d.nome_regiao(r)[:1].upper() + d.nome_regiao(r)[1:] + (" ·  você está aqui" if r == na_historia else "")
                dir = f"{c['com']:>3} de {c['assuntos']:<3} " + (f"{'faltam' if f > 1 else 'falta'} {f} ({longo(f * d.media)})" if f else "completa"); dir = f"{dir:<30}"; larg = max(6, E - 38 - 34); meio = barrinha(c["com"] / max(1, c["assuntos"]), larg, CEU) + " " if E >= 78 else ""
            t = corta(t, 34 if r else E - 6); corpo_l = f" {marca} {t:<34} "
            if k == self.sel and not SEM_COR: L.append(f"{cor(OURO, True)}{cor((24, 20, 16))}{corpo_l}{FIM} {meio}{pinta(dir, fraco=True)}")
            else: L.append((">" if k == self.sel else "") + pinta(corpo_l, OURO if r == quer else None) + " " + meio + pinta(dir, fraco=True))
        c = d.cob.get("", {"assuntos": 0, "com": 0}); L += ["", pinta(corta(f"Fora das regiões (habilidades, bichos comuns, cenas de qualquer lugar): {c['com']} de {c['assuntos']} assuntos já têm imagem.", E), fraco=True)]
        return cab + [" " + l for l in (L + [""] * corpo)[:corpo]] + self.rodape(W, d)

    def tela_ajuda(self, W, H):
        cab = self.cabeca(W); corpo = H - len(cab) - 2; L = [""]
        for grupo, teclas in AJUDA:
            L.append(pinta(grupo, forte=True))
            for k, t in teclas:
                partes = textwrap.wrap(t, max(20, min(W, 100) - 14)); L += [f"  {pinta(f'{k:<8}', OURO, forte=True)}{partes[0]}"] + [" " * 10 + p for p in partes[1:]]
            if H > 30: L.append("")
        return cab + [" " + l for l in (L + [""] * corpo)[:corpo]] + self.rodape(W, self.d)

    def rodape(self, W, d):
        if self.pergunta: return [pinta("─" * W, TRILHO), " " + pinta(corta(self.pergunta[0], W - 10), OURO, forte=True) + " " + self.digitado + ("" if SEM_COR else "▏")]
        txt, ate, c = self.recado
        if txt and time.time() < ate: return [pinta("─" * W, TRILHO), " " + pinta(corta(txt, W - 2), c or OURO)]
        if d.erro: return [pinta("─" * W, TRILHO), " " + pinta(corta(d.erro + " (usando a lista de antes)", W - 2), VERM)]
        liga = ("p", "parar") if d.gerando else ("g", "gerar")
        if self.buscando: teclas = [("letras", "procuram"), ("enter", "ver o resultado"), ("esc", "limpar")]
        elif self.modo == "galeria": teclas = [liga, ("enter", "abrir"), ("i", "detalhes"), ("f", "na frente"), ("x", "refazer"), ("/", "procurar"), ("←→", "tipo"), ("tab", "painel"), ("?", "ajuda")]
        elif self.modo == "regioes": teclas = [("↑↓", "escolher"), ("enter", "pôr na frente"), liga, ("esc", "voltar")]
        elif self.modo == "ajuda": teclas = [("esc", "voltar")]
        else: teclas = [liga, ("↑↓", "ver"), ("enter", "abrir"), ("x", "refazer"), ("tab", "galeria"), ("r", "regiões"), ("?", "ajuda"), ("q", "sair")]
        s = ""
        for k, n in teclas:
            novo = ("   " if s else "") + pinta(k, OURO, forte=True) + " " + n
            if largura(s) + largura(novo) > W - 2: break
            s += novo
        return [pinta("─" * W, TRILHO), " " + s]

    # ---- teclas
    def avisa(self, t, c=None, seg=5): self.recado = (t, time.time() + seg, c)

    def manda(self, args, texto, forca=False):
        """Chama o imagens.sh por trás, sem travar a tela."""
        saida = open(LOGS / "painel.log", "w")
        self.ocupado = (subprocess.Popen([SH, *args], stdin=subprocess.DEVNULL, stdout=saida, stderr=subprocess.STDOUT, start_new_session=True, env={**os.environ, **({"FORCA": "1"} if forca else {})}), texto)

    def confere(self):
        if self.ocupado and self.ocupado[0].poll() is not None:
            ruim = self.ocupado[0].returncode; self.ocupado = None; self.d.ler(True)
            if ruim:
                fim = [l.strip() for l in (LOGS / "painel.log").read_text().splitlines() if l.strip()]
                self.avisa(fim[-1] if fim else "Não deu certo. Veja logs/painel.log", VERM, 12)

    def escolhida(self):
        """A imagem marcada na lista (no painel, sem marcar nada, é a última pronta)."""
        l = self.itens_galeria() if self.modo == "galeria" else self.d.recentes
        return l[min(self.sel or 0, len(l) - 1)] if l else None

    def perguntar_quantas(self, forca=False):
        d = self.d; s = d.sessao(); n = len(s[3]) if s else 0
        self.pergunta = (("O jogo vai ser pausado. " if d.jogo else "") + f"Quantas? enter = {n} ({s[0]}, {longo(n * d.media)}) · ou 40, 2h, 23:30, todas", "gerar", (n, forca)); self.digitado = ""

    def responde(self, k):
        d = self.d; tipo, extra = self.pergunta[1], self.pergunta[2] if len(self.pergunta) > 2 else None
        if k in ("esc", "ctrl-c"): self.pergunta = None; self.digitado = ""; return
        if tipo == "parar":
            if k in ("a", "A", "s", "S"): self.pergunta = None; self.manda(["parar"], "parando e publicando")
            elif k in ("d", "D", "enter"): self.pergunta = None; (RUN / "galeria.depois").touch(); d.ler(); self.avisa("Combinado: termina esta imagem e para.", VERDE)
            elif k in ("c", "C") and d.depois: self.pergunta = None; (RUN / "galeria.depois").unlink(missing_ok=True); d.ler(); self.avisa("Continua até o fim da rodada.", VERDE)
        elif tipo == "placa":
            self.pergunta = None
            if k in ("s", "S"): self.perguntar_quantas(True)
        elif tipo == "refazer":
            self.pergunta = None
            if k in ("s", "S", "enter"):
                import fila
                self.refeita = (extra, fila.refazer(extra)); d.v_pasta = None; d.ler(True); self.sel = min(self.sel or 0, max(0, len(d.recentes) - 1)) if self.sel is not None else None
                self.avisa(f"{d.titulo(extra)} vai ser refeita: está na frente da fila. z desfaz." + ("" if d.gerando else " Aperte g para gerar."), VERDE, 9)
        elif k == "apaga": self.digitado = self.digitado[:-1]
        elif k == "enter":
            txt, (n, forca) = self.digitado, extra
            try: quantas = str(n) if not txt.strip() else txt.strip() if quanto.ler(txt, d.media)[0] else "0"
            except ValueError as e: self.digitado = ""; self.avisa(f'"{txt}": {e}. Use 40, 2h, 23:30 ou todas.', VERM); self.pergunta = None; return
            self.pergunta = None; self.digitado = ""; self.sel = None; self.modo = "painel"; self.manda(["_comecar", quantas], "ligando o gerador", forca)
        elif len(k) == 1 and len(self.digitado) < 8: self.digitado += k

    def tecla(self, k):
        """Devolve False para sair."""
        d = self.d
        if self.pergunta: self.responde(k); return True
        if self.buscando:
            if k == "enter": self.buscando = False
            elif k in ("esc", "ctrl-c"): self.buscando = False; self.busca = ""
            elif k == "apaga": self.busca = self.busca[:-1]
            elif k in ("baixo", "cima"): self.buscando = False
            elif len(k) == 1 and len(self.busca) < 30: self.busca += k
            self.sel = self.topo = 0; return True
        if k in ("q", "Q", "ctrl-c"): return False
        if k in ("?", "h", "H"): self.modo, self.volta = (self.volta, "painel") if self.modo == "ajuda" else ("ajuda", self.modo); return True
        if self.modo == "ajuda":
            if k in ("esc", "enter", "tab"): self.modo = self.volta
            return True
        if k in ("g", "G"):
            if self.ocupado: self.avisa("Só um instante, ainda estou " + self.ocupado[1] + ".")
            elif d.gerando: self.avisa("Já está gerando. Para mudar a ordem: tab, aba Faltando, e f na imagem que você quer antes.", seg=7)
            elif not d.faltam: self.avisa("Não falta nenhuma: todas as imagens da lista já existem.", VERDE)
            else:
                d.placa.ler()
                if self.placa_ocupada(): self.pergunta = (f"Outro programa está usando a placa de vídeo ({d.placa.mb} MB). Gerar mesmo assim? (s/n)", "placa")
                else: self.perguntar_quantas()
            return True
        if k in ("p", "P"):
            if self.ocupado: self.avisa("Só um instante, ainda estou " + self.ocupado[1] + ".")
            elif not d.gerando: self.avisa("Já está parado.")
            else:
                a = d.agora(); perde = f" (perde os {int(a['frac'] * 100)}% desta)" if a else ""
                self.pergunta = (f"Já vai parar depois desta imagem. a = parar agora{perde} · c = não parar · esc = deixar" if d.depois else f"Parar? d = depois desta imagem · a = agora{perde} · esc = não", "parar")
            return True
        if self.modo == "regioes":
            nomes = self.regioes()
            if k in ("baixo", "cima"): self.sel = max(0, min(len(nomes) - 1, (self.sel or 0) + (1 if k == "baixo" else -1)))
            elif k == "enter":
                r = nomes[self.sel or 0]; d.escolher_regiao(r); f = len(d.cob.get(r, {}).get("falta", [])) if r else 0
                self.avisa((f"Na frente da fila: {d.nome_regiao(r)}." + (f" Para ter uma de cada: {imagens(f)}, {longo(f * d.media)}." if f else "") if r else "A fila segue a história.") + (" Vale na próxima rodada." if d.gerando else " Aperte g para gerar."), VERDE, 9)
            elif k in ("esc", "r", "R", "tab"): self.modo = self.volta; self.sel = None if self.modo == "painel" else 0
            return True
        lista = self.itens_galeria() if self.modo == "galeria" else d.recentes
        if k == "esc":
            if self.busca: self.busca = ""
            elif self.modo == "galeria": self.modo = "painel"
            self.sel = None if self.modo == "painel" else 0; self.topo = 0
        elif k in ("tab", "v"): self.modo = "painel" if self.modo == "galeria" else "galeria"; self.busca = ""; self.sel = None if self.modo == "painel" else self.sel or 0; self.topo = 0
        elif k in ("r", "R"): self.volta, self.modo = self.modo, "regioes"; self.sel = self.regioes().index(d.regiao[0])
        elif k == "/": self.modo = "galeria"; self.buscando = True; self.busca = ""; self.sel = self.topo = 0; self.filtro = 0
        elif k in ("baixo", "cima", "pgbaixo", "pgcima", "inicio", "fim") and lista:
            passo = {"baixo": 1, "cima": -1, "pgbaixo": self.linhas_lista, "pgcima": -self.linhas_lista, "inicio": -9999, "fim": 9999}[k]
            if self.sel is None: self.sel = 0 if passo > 0 else None
            elif self.modo == "painel" and self.sel == 0 and passo == -1: self.sel = None      # subir além da primeira volta para a de agora
            else: self.sel = max(0, min(len(lista) - 1, self.sel + passo))
        elif k in ("direita", "esquerda") and self.modo == "galeria": self.filtro = (self.filtro + (1 if k == "direita" else -1)) % 6; self.sel = self.topo = 0
        elif k in ("i", "I"):
            if self.modo == "painel": self.modo = "galeria"; self.filtro = 0; self.busca = ""; self.sel = self.sel or 0; self.ficha = True
            else: self.ficha = not self.ficha
        elif k in ("enter", "o") and lista:
            gid = self.escolhida()
            if gid not in d.prontas: self.avisa("Essa ainda não foi gerada. f põe ela na frente da fila.")
            else: subprocess.Popen(["xdg-open", str(PASTA / f"{gid}.png")], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True); self.avisa(f"Abrindo {gid}.png")
        elif k in ("f", "F"):
            import fila
            gid = self.escolhida() if self.modo == "galeria" else None
            if not gid: self.avisa("Vá em tab, aba Faltando, escolha a imagem e aperte f.")
            elif gid in d.prontas: self.avisa("Essa já está pronta. Para uma versão nova, x.")
            else: na = fila.por_na_frente(gid); d.ler(True); self.avisa(f"{d.titulo(gid)}: {'é a próxima da fila' if na else 'voltou para o lugar dela'}.", VERDE)
        elif k in ("x", "X"):
            gid = self.escolhida()
            if gid and gid in d.prontas: self.pergunta = (f"Refazer {corta(d.titulo(gid), 34)} ({gid})? A atual fica guardada em descartadas. (s/n)", "refazer", gid)
            elif gid: self.avisa("Essa ainda não foi gerada.")
        elif k in ("z", "Z"):
            import fila
            if self.refeita and fila.desfazer(*self.refeita): self.avisa(f"{d.titulo(self.refeita[0])} voltou para a galeria.", VERDE); self.refeita = None; d.v_pasta = None; d.ler(True)
            else: self.avisa("Não tem nada para desfazer.")
        return True


def sem_acento(t): return "".join(c for c in unicodedata.normalize("NFD", t.lower()) if not unicodedata.combining(c))


SETAS = {"[A": "cima", "[B": "baixo", "[C": "direita", "[D": "esquerda", "OA": "cima", "OB": "baixo", "OC": "direita", "OD": "esquerda",
         "[5~": "pgcima", "[6~": "pgbaixo", "[H": "inicio", "[F": "fim", "[1~": "inicio", "[4~": "fim"}


def ler_teclas(fd):
    b = os.read(fd, 256).decode("utf8", "ignore"); r = []; i = 0
    while i < len(b):
        c = b[i]
        if c == "\x1b":
            m = re.match(r"(\[[0-9;]*[A-Za-z~]|O[A-Z])", b[i + 1:])
            if m: r.append(SETAS.get(m.group(1), "")); i += 1 + len(m.group(1)); continue
            r.append("esc")
        else: r.append({"\r": "enter", "\n": "enter", "\t": "tab", "\x03": "ctrl-c", "\x7f": "apaga", "\b": "apaga"}.get(c, c if c.isprintable() else ""))
        i += 1
    return [k for k in r if k]


def ao_vivo():
    import termios, tty
    fd = sys.stdin.fileno(); antes = termios.tcgetattr(fd); tela = Tela(Dados()); tela.d.placa.vigiar(); out = sys.stdout; anterior = []; tam = None
    def sair(*_): raise KeyboardInterrupt
    signal.signal(signal.SIGTERM, sair); signal.signal(signal.SIGHUP, sair)
    try:
        tty.setraw(fd); out.write("\x1b[?1049h\x1b[?25l\x1b[2J")
        segue = True
        while segue:
            tela.d.ler(); tela.confere(); W, H = shutil.get_terminal_size()
            if (W, H) != tam: tam = (W, H); anterior = []; out.write("\x1b[2J")
            if W < 44 or H < 14: L = [corta("Aumente um pouco a janela.", W)]
            else: L = tela.desenhar(W, H)[:H]
            novo = "".join(f"\x1b[{i + 1};1H{l}\x1b[0m\x1b[K" for i, l in enumerate(L) if i >= len(anterior) or anterior[i] != l)   # só as linhas que mudaram
            if novo: out.write("\x1b[?2026h" + novo + "\x1b[?2026l"); out.flush()
            anterior = L
            if select.select([fd], [], [], 0.15 if tela.d.gerando or tela.ocupado else 0.4)[0]:
                for k in ler_teclas(fd): segue = segue and tela.tecla(k)
    except KeyboardInterrupt: pass
    finally:
        termios.tcsetattr(fd, termios.TCSADRAIN, antes); out.write("\x1b[?25h\x1b[?1049l"); out.flush()
    if vivo("galeria"): print("  A geração continua. Para voltar ao painel: wildmarch imagens")


def foto():
    W = min(100, shutil.get_terminal_size((90, 30)).columns - 1); t = Tela(Dados()); d = t.d; d.placa.ler()
    L, a = t.bloco_agora(W - 2); L = t.cabeca(W) + [" " + l for l in L]; rod = t.bloco_rodada(W - 2, a)
    if rod: L += [""] + [" " + l for l in rod]
    L += [""] + [" " + l for l in t.bloco_historia(W - 2)] + [""] + [" " + l for l in t.bloco_total(W - 2)]
    L += ["", " " + pinta("Últimas prontas", forte=True)] + [" " + t.linha_item(i, W - 2, "✓", t.quando(i), VERDE) for i in d.recentes[:5]]
    print("\n".join(l.rstrip() for l in L)); print()


if __name__ == "__main__":
    foto() if "--foto" in sys.argv or not (sys.stdin.isatty() and sys.stdout.isatty()) else ao_vivo()
