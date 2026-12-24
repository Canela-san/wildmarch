#!/usr/bin/env python3
"""O pacote de imagens prontas que acompanha o jogo (fica nos Releases do GitHub, não no repositório).

  pacote.py abrir imagens.zip     põe as imagens em retratos/galeria, como se tivessem sido geradas aqui
  pacote.py fazer imagens.zip     junta as suas imagens prontas num pacote. As adultas e as de privado/ nunca entram

Para levar o SEU jogo para outro computador, com tudo (`wildmarch mudanca`):
  pacote.py guardar jogo.zip      histórias, ajustes, privado/ e todas as imagens. Não publique este arquivo
  pacote.py trazer jogo.zip       no computador novo, depois do ./instalar.sh
"""
import json, re, sys, zipfile
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent; GALERIA = RAIZ / "retratos/galeria"; VETORES = RAIZ / "jogo/extensoes/rpg-imagens/vetores.json"
sys.path.insert(0, str(RAIZ / "retratos"))
# não vão para um pacote público: decote, roupa íntima, banho, cama e poses de sedução, mesmo sem nudez
OUSADA = re.compile(r"\b(?:sensitive|cleavage|nude|lingerie|underwear|towels?|bathtub|bath\w*|onsen|hot spring|see-?through|wet clothes|revealing\w*|seductive|bedroom eyes|lying on (?:a )?bed|naked|kiss\w*|undress\w*)\b", re.I)


def serve(g):
    from adultas import adulta
    from pessoal import minha
    return not adulta(g) and not minha(g[0]) and not OUSADA.search(g[5])


def fazer(destino):
    from galeria import GALERIA as LINHAS
    from PIL import Image
    import io
    vao = [g[0] for g in LINHAS if serve(g) and (GALERIA / f"{g[0]}.png").exists()]; fora = [g[0] for g in LINHAS if not serve(g) and (GALERIA / f"{g[0]}.png").exists()]
    with zipfile.ZipFile(destino, "w", zipfile.ZIP_STORED) as z:
        for gid in vao:
            b = io.BytesIO(); Image.open(GALERIA / f"{gid}.png").convert("RGB").save(b, "WEBP", quality=85); z.writestr(f"{gid}.webp", b.getvalue())
        if VETORES.exists(): z.writestr("vetores.json", json.dumps({k: v for k, v in json.loads(VETORES.read_text()).items() if k in set(vao)}), zipfile.ZIP_DEFLATED)   # as legendas já medidas: poupa uns minutos na instalação
    print(f"{len(vao)} imagens em {destino} ({Path(destino).stat().st_size / 2**20:.0f} MB); {len(fora)} ficaram de fora")


def abrir(origem):
    GALERIA.mkdir(exist_ok=True); n = 0
    with zipfile.ZipFile(origem) as z:
        for i in z.namelist():
            if i == "vetores.json" and (not VETORES.exists() or VETORES.stat().st_size < 10): VETORES.write_bytes(z.read(i))
            gid = Path(i).stem
            if not i.endswith(".webp") or not re.fullmatch(r"[\w-]+", gid): continue
            destino = GALERIA / f"{gid}.png"   # o conteúdo é WebP; o Pillow e o ComfyUI olham o conteúdo, não o nome
            if not destino.exists(): destino.write_bytes(z.read(i)); n += 1
    print(f"  {n} imagens prontas")


DADOS = RAIZ / "SillyTavern/data/default-user"
MUDANCA = [(DADOS / "chats", "chats"), (DADOS / "settings.json", "settings.json"), (DADOS / "characters", "characters"), (DADOS / "User Avatars", "User Avatars"),
           (RAIZ / "privado", "privado"), (RAIZ / "config/local.conf", "local.conf"), (RAIZ / "retratos/cenas_do_jogo.json", "cenas_do_jogo.json"),
           (RAIZ / "retratos/sementes.json", "sementes.json"), (RAIZ / "retratos/sem_efeito", "sem_efeito"), (GALERIA, "galeria")]


def guardar(destino):
    n = 0
    with zipfile.ZipFile(destino, "w", zipfile.ZIP_STORED) as z:
        for pasta, nome in MUDANCA:
            for a in ([pasta] if pasta.is_file() else sorted(pasta.rglob("*")) if pasta.is_dir() else []):
                if a.is_file() and "__pycache__" not in a.parts: z.write(a, nome if a == pasta else f"{nome}/{a.relative_to(pasta)}"); n += 1
    print(f"  {n} arquivos em {destino} ({Path(destino).stat().st_size / 2**20:.0f} MB). É o seu jogo inteiro: guarde num lugar seu, não publique.")


def trazer(origem):
    onde = {nome: pasta for pasta, nome in MUDANCA}; n = iguais = 0; guardados = []
    with zipfile.ZipFile(origem) as z:
        for i in z.infolist():
            if i.is_dir(): continue
            raiz, _, resto = i.filename.partition("/")
            if raiz not in onde or ".." in Path(resto).parts: continue
            alvo = onde[raiz] / resto if resto else onde[raiz]; dado = z.read(i)
            if alvo.exists():
                if alvo.read_bytes() == dado: iguais += 1; continue
                if raiz == "galeria": alvo.write_bytes(dado); n += 1; continue   # as do pacote público dão lugar às suas
                velho = alvo.with_name(alvo.name + ".antes")
                if not velho.exists(): alvo.rename(velho); guardados.append(velho)
            alvo.parent.mkdir(parents=True, exist_ok=True); alvo.write_bytes(dado); n += 1
    print(f"  {n} arquivos trazidos, {iguais} já estavam iguais. O que era diferente ficou guardado com .antes no nome ({len(guardados)}).")


if __name__ == "__main__":
    FAZ = {"abrir": abrir, "fazer": fazer, "guardar": guardar, "trazer": trazer}
    if len(sys.argv) != 3 or sys.argv[1] not in FAZ: sys.exit(__doc__)
    FAZ[sys.argv[1]](sys.argv[2])
