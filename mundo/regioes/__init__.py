# Cada região do mundo é um arquivo desta pasta. Tudo que é dela mora nele: lugares, gente, tramas, acontecimentos,
# bichos e ganchos para outras regiões. O jogo só mostra ao modelo o que é da região onde a história está; de longe, uma
# pessoa ou cidade de outro lugar vira uma linha ("Pell: ... in Greywater, 5 days away. Not here.").
#
#   R = Regiao("id", "Nome", "Nome curto", nomes="palavras|que aparecem|na linha de lugar", visao="o que está sempre na memória lá",
#              longe="o que se diz dela em outros lugares", perigo=0, sem="goblin", chamam="the capital", parece="capital|academ\\w*")
#     perigo: soma no nível dos bichos comuns; sem: bicho que não existe lá; chamam: como o jogador pode dizer que vai para lá;
#     parece: palavras de quem descreve o lugar na abertura ("a dwarf city under the mountain") sem saber o nome
#   R.povoado("Cidade", nomes="", chegada="primeira impressão", apelidos={"Last Lantern": "inn|tavern"})
#   R.lugar("The Ebb Market", "texto", "palavras|que chamam")        R.gente("Dame Perrine Soult", "texto", "Perrine|Soult")
#   R.faccao(...)  R.evento(...)   iguais, com outro cabeçalho
#   R.companhia("Tsera", "chaves", quem="...", coracao="...", arco=["passo", ...], fora="como ela é longe de casa")
#   R.fio("id", "Título", "palavras|que puxam", [est(...), ...], [variantes], rumor="", proibe={passo: [palavras]})
#   R.acontece("cidade", "texto", em="Cidade")     sorteado de vez em quando, só nesta região
#   R.gancho("valecrest", "texto", dia=0)          motivo pequeno para viajar, dito de passagem
#   R.bicho("Nome", "chaves", (nv, nv), "corpo", "onde", {"Skill": "E"}, ...)     só vive aqui
#   R.terra(cidade="Guest Glade", ruina="Glass Valley")     que tipo de lugar é, quando o nome engana ("glade" seria mata)
#   R.fundo("Crimson Labyrinth", 25)               lugar bem mais perigoso que o resto da região
#   R.nomes(f="Ana|Bia", m="Caio|Davi")            nomes para gente nova desta região
#
# ATENÇÃO, SPOILERS: os R.fio contam os segredos de cada lugar.
import re
import bestiario, tramas
from tramas import est   # as regiões usam: from . import Regiao, est

REGIOES = {}
AMOR = ["kiss", "kisses", "kissed", "flirt", "flirts", "flirting", "romance", "romantic", "love", "lover", "lovers",
        "date", "attracted", "attraction", "desire", "seduce", "seduces", "seduction", "bed", "bedroom", "night together",
        "intimate", "intimacy", "embrace", "blush", "blushes", "blushing", "jealous", "jealousy", "affection", "naked",
        "undress", "undresses", "sex", "touch", "caress"]
TITULOS = set("""the old young little big blind sister brother father mother aunt auntie uncle granny grandma grandpa cousin captain commander sergeant corporal lieutenant major colonel
    general lord lady sir dame master madam madame mistress mister mr mr. mrs mrs. miss misses ms doctor dr dr. nurse professor king queen prince princess emperor empress baron baroness duke duchess count countess
    marquis viscount squire knight reeve mayor magistrate judge inspector constable warden steward deacon canon abbot abbess saint pontiff inquisitor matron goodman goodwife gaffer widow archmage headmaster
    headmistress guildmaster guildmistress ambassador engineer shaman elder chief khan councilman weigher high grand crown demon toothless nine-finger lucky""".split())
limpa = lambda t: " ".join(t.split())
lista = lambda t: [x.strip() for x in t.split("|") if x.strip()]


def primeiro(nome):
    """Nome próprio, sem título: "Old Mother Bortha" -> "Bortha". O jogo usa a mesma regra (nomes.js)."""
    p = nome.split()
    while len(p) > 1 and p[0].lower().strip(",") in TITULOS: p.pop(0)
    return p[0].strip(",'")


class Regiao:
    def __init__(self, id, nome, curto, nomes="", visao="", longe="", perigo=0, sem="", capital=None, chamam="", parece=""):
        self.id, self.nome, self.curto, self.nomes_lugar = id, nome, curto, lista(nomes)
        self.visao, self.longe, self.perigo, self.sem = limpa(visao), limpa(longe), perigo, sem.split()
        self.capital, self.chamam, self.parece = capital, lista(chamam), lista(parece); self.povoados = {}; self.entradas = []; self.arcos = []; self.acontecimentos = []; self.ganchos = []; self.terras = []; self.fundos = []
        self.gente_nova = {"f": [], "m": []}; REGIOES[id] = self

    def povoado(self, nome, nomes="", chegada="", apelidos=None):
        self.capital = self.capital or nome
        self.povoados[nome] = {"nomes": [nome] + lista(nomes), "chegada": limpa(chegada), "apelidos": apelidos or {}}

    # tipo: lugar, gente, quem, coracao, faccao, evento, regra. g: a pessoa (junta a ficha curta e a completa)
    def _entrada(self, tipo, titulo, chaves, texto, em=None, g=None, sec=(), sticky=2):
        self.entradas.append({"titulo": titulo, "chaves": chaves, "texto": texto, "tipo": tipo, "em": em, "g": g, "sec": list(sec), "sticky": sticky})

    def lugar(self, nome, texto, chaves="", em=None):
        nu = re.sub(r"^[Tt]he ", "", nome)
        self._entrada("lugar", f"Place: {nome}", lista(chaves) or [nu], f"[Place - {nome}]\n{limpa(texto)}", em)

    def gente(self, nome, texto, chaves="", em=None):
        self._entrada("gente", f"{self.curto} NPC: {nome}", lista(chaves) or list(dict.fromkeys([nome, primeiro(nome)])), f"[NPC - {nome}]\n{limpa(texto)}", em, primeiro(nome).lower())

    def viajante(self, nome, texto, chaves):
        """Gente (ou coisa) que anda pelo mundo: pode aparecer em qualquer região."""
        self.gente(nome, texto, chaves); self.entradas[-1]["tambem"] = ["*"]

    def coracao(self, nome, chaves, texto, tambem=()):
        self._entrada("coracao", f"Heart: {nome}", lista(chaves), f"[Romance - {nome}]\n{limpa(texto)}", g=primeiro(nome).lower(), sec=AMOR, sticky=0)
        if tambem: self.entradas[-1]["tambem"] = list(tambem)

    def segredo(self, nome, texto, chaves, depois=None):
        """depois=("id da trama", passo): o modelo só fica sabendo quando a trama chega lá (0 é o primeiro passo). Antes disso ninguém tem como contar."""
        self._entrada("segredo", f"Secret: {nome}", lista(chaves), f"[Secret - {nome}]\n{limpa(texto)}"); self.entradas[-1]["depois"] = list(depois) if depois else None
    def faccao(self, nome, texto, chaves): self._entrada("faccao", f"Faction: {nome}", lista(chaves), f"[Faction - {nome}]\n{limpa(texto)}")
    def evento(self, nome, texto, chaves, em=None): self._entrada("evento", f"Event: {nome}", lista(chaves), f"[Event - {nome}]\n{limpa(texto)}", em, sticky=0)

    def companhia(self, nome, chaves, quem, coracao, arco, fora):
        g = primeiro(nome).lower(); ks = lista(chaves)
        self._entrada("quem", f"{nome}: who she really is", ks, f"[Character - {limpa(quem)}", g=g)
        if coracao: self._entrada("coracao", f"Heart: {nome}", ks, f"[Romance - {nome}]\n{limpa(coracao)}", g=g, sec=AMOR, sticky=0)
        self.arco(nome.split()[0] if primeiro(nome) == nome.split()[0] else primeiro(nome), ks, arco, fora)

    def arco(self, quem, chaves, passos, fora):
        # "{saltmere} texto": o passo só acontece naquela região; sem marca, acontece em qualquer lugar
        est_ = []
        for p in passos:
            m = re.match(r"\{(\w+)\}\s*", limpa(p)); est_.append({"t": limpa(p)[m.end():] if m else limpa(p), **({"o": m[1]} if m else {})})
        self.arcos.append({"id": f"arco:{quem}", "quem": quem, "chaves": chaves, "estagios": est_, "fora": limpa(fora), "casa": self.id})

    def encontro(self, quem, onde, texto, pula=False, tambem=()):
        """Primeira vez que ela cruza o caminho do jogador. onde: palavras do lugar em que pode acontecer (vazio = em qualquer canto da região).
        pula=True: o encontro já é o primeiro passo do arco dela."""
        a = next(a for a in self.arcos if a["quem"] == quem)
        a["enc"] = {"r": [self.id, *tambem], "o": onde, "t": limpa(texto), **({"p": 1} if pula else {})}

    def antigas(self, entradas, fora=None, tambem=None):
        """Entradas no formato antigo: (título, [chaves], texto, sticky, [secundárias]). O tipo sai do título.
        fora: {"Sela": "como ela é longe de casa"}; tambem: {"Pip": ["saltmere"]} vale em mais de uma região."""
        for titulo, chaves, texto, sticky, *sec in entradas:
            m = re.match(r"GM: (.+?)'s (?:companion )?arc$", titulo)
            if m:
                passos = [x.strip() for x in re.split(r"(?:^|\s)\d+\)\s+", texto.split("]\n", 1)[1].replace("\n", " ")) if x.strip()]
                self.arco(m[1], chaves, passos, (fora or {}).get(m[1], "")); continue
            quem = re.match(r"(?:Heart: |.*NPC: |Companion: )(.+)|(.+): who she really is$", titulo)
            tipo = ("quem" if titulo.endswith("who she really is") else "coracao" if titulo.startswith("Heart:") else "gente" if quem
                    else "evento" if titulo.startswith("Event:") or "festival" in titulo else "segredo" if texto.startswith(("[Secret", "[Twist")) else "regra" if titulo.startswith("GM:") else "lugar")
            g = primeiro(re.split(r",|\bthe\b(?= \w+$)", quem[1] or quem[2])[0].strip()).lower() if quem else None
            self._entrada(tipo, titulo, list(chaves), texto, g=g, sec=sec[0] if sec else (), sticky=sticky)
            if g in (tambem or {}): self.entradas[-1]["tambem"] = tambem[g]

    def fio(self, id, titulo, chaves, estagios, variantes=(), rumor="", proibe=None):
        tramas.fio(id, titulo, lista(chaves), estagios, variantes, limpa(rumor), proibe, r=[self.id])

    def acontece(self, onde, *textos, em=None):
        for t in textos: self.acontecimentos.append({"o": onde, "t": limpa(t), **({"em": em} if em else {})})

    def terra(self, **tipos):
        """Que tipo de lugar é, quando o nome engana: R.terra(cidade="Guest Glade|Returned Glade", ruina="Glass Valley")."""
        for t, nomes in tipos.items(): self.terras.append({"t": t, "k": lista(nomes)})

    def fundo(self, nomes, soma):
        """Lugar bem mais perigoso que o resto da região: soma no nível dos bichos dali."""
        self.fundos.append({"k": lista(nomes), "n": soma})

    def gancho(self, para, texto, onde="cidade", dia=0): self.ganchos.append({"para": para, "t": limpa(texto), "o": onde, "d": dia})
    def nomes(self, f, m): self.gente_nova = {"f": lista(f), "m": lista(m)}

    def bicho(self, nome, chaves, lv, corpo, onde, skills, luta="", fraco="", sinal="", porte="normal", bando="", leva=False):
        bestiario.b(nome, chaves, lv, corpo, onde, skills, luta, fraco, sinal, porte, bando, leva, so=self.id)


# ---------------------------------------------------------------- caminhos, notícias e viajantes (usados por estradas.py)
ROTAS, NOTICIAS = [], []


def rota(id, nome, a, b, dias, texto, chaves="", preco="", barco=False, paradas=()):
    """Caminho entre duas regiões. paradas: [(dia a partir de `a`, "Nome", "palavras|chave", "texto"), ...]"""
    ROTAS.append({"id": id, "nome": nome, "a": a, "b": b, "dias": dias, "t": limpa(texto), "chaves": lista(chaves) or [nome], "preco": preco, "barco": barco,
                  "paradas": [{"d": d, "nome": n, "chaves": lista(k) or [n], "t": limpa(t)} for d, n, k, t in paradas]})


def noticia(dia, texto, de="", quem="", morto=False):
    """Notícia que corre o mundo a partir desse dia de jogo. de: região onde aconteceu (lá não é notícia de longe).
    REGRA: conta como as coisas estão, nunca um passo da trama de lá. O que é longe espera pelo jogador: nada se resolve, piora ou muda de lugar sem ele.
    quem: a notícia é sobre essa pessoa e para se ela morrer. morto=True: só corre `dia` dias depois que ela morreu."""
    NOTICIAS.append({"d": dia, "t": limpa(texto), "de": de, **({"q": quem} if quem else {}), **({"m": True} if morto else {})})


# a ordem é a do mapa; "estradas" é o que fica entre as regiões
from . import greywater, saltmere, valecrest, lumenhold, greenveil, khar_durim, steppes, nocturne, reach, estradas  # noqa: E402,F401
from . import antigos  # noqa: E402,F401   os reencarnados que vieram antes, espalhados pelas regiões
