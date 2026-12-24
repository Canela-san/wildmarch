#!/usr/bin/env python3
# Falha de imagem (TV com estática) nas imagens do monstro glitch: fantasmas do corpo, faixas fora do lugar, cores separadas, chuvisco.
# O gerador de imagens não desenha isso bem, então entra depois. Na linha do galeria.py: {"efeito": [x0, y0, x1, y1, força, alturas...]}: a caixa
# onde o monstro está (0 a 1, para a falha não pegar no rosto do Canela), a força (1 = normal) e, se quiser, em que alturas as faixas caem (0 a 1;
# sem isso, sorteia). O gerar_galeria.py aplica sozinho. O original fica em sem_efeito/, e o efeito parte sempre dele.
# À mão, para experimentar: python3 efeito_glitch.py ID [x0 y0 x1 y1 força alturas...]
import shutil, sys, zlib
from pathlib import Path
import numpy as np
from PIL import Image, PngImagePlugin
PASTA = Path(__file__).resolve().parent / "galeria"; CRUS = PASTA.parent / "sem_efeito"


def aplicar(im, caixa=(0, 0, 1, 1), forca=1.0, semente=1, alturas=()):
    r = np.random.default_rng(semente); a = np.asarray(im.convert("RGB")).astype(np.float32); H, W, _ = a.shape
    x0, y0, x1, y1 = int(caixa[0] * W), int(caixa[1] * H), int(caixa[2] * W), int(caixa[3] * H)
    # peso: cheio dentro da caixa, some nas bordas
    borda = 0.12; X = np.clip(np.minimum(np.arange(W) - x0, x1 - np.arange(W)) / (borda * W), 0, 1); Y = np.clip(np.minimum(np.arange(H) - y0, y1 - np.arange(H)) / (borda * H), 0, 1)
    if x0 <= 0: X[:W // 2] = np.where(np.arange(W // 2) < x1, np.maximum(X[:W // 2], np.clip((x1 - np.arange(W // 2)) / (borda * W), 0, 1)), X[:W // 2])
    if x1 >= W: X[W // 2:] = np.maximum(X[W // 2:], np.clip((np.arange(W // 2, W) - x0) / (borda * W), 0, 1))
    if y0 <= 0: Y[:H // 2] = np.maximum(Y[:H // 2], np.clip((y1 - np.arange(H // 2)) / (borda * H), 0, 1))
    if y1 >= H: Y[H // 2:] = np.maximum(Y[H // 2:], np.clip((np.arange(H // 2, H) - y0) / (borda * H), 0, 1))
    peso = (Y[:, None] * X[None, :])[..., None]; b = a.copy()
    # 1. fantasmas: ele está em mais de um lugar
    for d, f in ((46, .42), (-34, .3), (92, .2)): d = int(d * forca); b = np.maximum(b, np.roll(a, d, 1) * f)
    # 2. cores separadas
    k = max(2, int(5 * forca)); b = np.stack([np.roll(b[..., 0], -k, 1), b[..., 1], np.roll(b[..., 2], k, 1)], -1)
    # 3. faixas fora do lugar, agrupadas em dois ou três pontos do corpo
    alt = max(1, y1 - y0); centros = np.array(alturas) * H if len(alturas) else y0 + r.uniform(.12, .85, 3) * alt; solto = .035 * H if len(alturas) else alt * .07
    for _ in range(int(26 * forca)):
        y = int(np.clip(r.choice(centros) + r.normal(0, solto), 0, H - 4)); h = int(r.choice([2, 3, 5, 8, 14, 24], p=[.25, .25, .2, .15, .1, .05])); d = int(r.normal(0, 60 * forca)); f = np.roll(b[y:y + h], d, 1)
        if r.random() < .35: f = np.stack([np.roll(f[..., 0], -9, 1), f[..., 1], np.roll(f[..., 2], 11, 1)], -1) * 1.12
        b[y:y + h] = f
    # 4. blocos repetidos (o mesmo pedaço, no lugar errado)
    for _ in range(int(9 * forca)):
        w, h = int(r.uniform(24, 110)), int(r.uniform(5, 26)); x, y = int(r.uniform(x0, max(x0 + 1, x1 - w))), int(np.clip(r.choice(centros) + r.normal(0, solto * 1.5), 0, H - h - 1)); x2 = int(np.clip(x + r.normal(0, 90), 0, W - w)); y2 = int(np.clip(y + r.normal(0, 30), 0, H - h)); x = min(x, W - w)
        b[y2:y2 + h, x2:x2 + w] = b[y:y + h, x:x + w].copy()
    # 5. chuvisco: grão fino e faixas de estática sobre o corpo
    luz = a.mean(-1, keepdims=True); corpo = np.clip((luz - 25) / 90, .15, 1); grao = r.normal(0, 1, (H // 2 + 1, W // 2 + 1)).repeat(2, 0).repeat(2, 1)[:H, :W, None]; b += grao * 13 * forca * corpo
    for _ in range(int(7 * forca)):
        y = int(np.clip(r.choice(centros) + r.normal(0, solto * 1.3), 0, H - 3)); h = int(r.uniform(2, 12)); xi = int(r.uniform(x0, x0 + (x1 - x0) * .5)); w = int(r.uniform(.15, .5) * (x1 - x0)); f = b[y:y + h, xi:xi + w]
        ruido = r.integers(0, 2, (f.shape[0] // 2 + 1, f.shape[1] // 3 + 1)).repeat(2, 0).repeat(3, 1)[:f.shape[0], :f.shape[1], None] * 190.; b[y:y + h, xi:xi + w] = f * .45 + ruido * .5
    b[::3] *= 1 - .14 * min(1.4, forca)
    return Image.fromarray(np.clip(a * (1 - peso) + b * peso, 0, 255).astype(np.uint8))


def no_arquivo(gid, efeito):
    """Aplica na imagem da galeria. Se ela já tem o efeito, refaz a partir do original guardado."""
    arq = PASTA / f"{gid}.png"; cru = CRUS / f"{gid}.png"; CRUS.mkdir(exist_ok=True); im = Image.open(arq)
    if im.info.get("efeito") == "glitch":
        if not cru.exists(): return False
        im = Image.open(cru)
    else: im.load(); shutil.copy(arq, cru)
    x0, y0, x1, y1, forca, *alturas = efeito; novo = aplicar(im, (x0, y0, x1, y1), forca, zlib.crc32(gid.encode()), alturas); info = PngImagePlugin.PngInfo()
    for k, v in im.info.items():
        if isinstance(v, str): info.add_text(k, v)
    info.add_text("efeito", "glitch"); tmp = arq.with_name(f".{gid}.efeito.png"); novo.save(tmp, pnginfo=info); tmp.replace(arq); return True


if __name__ == "__main__":
    gid, *n = sys.argv[1:]; n = [float(x) for x in n]
    if not n:
        import galeria; n = next(i[6].get("efeito") for i in galeria.GALERIA if i[0] == gid)
    print(gid, "com efeito" if no_arquivo(gid, n) else "já tinha o efeito e o original não foi guardado")
