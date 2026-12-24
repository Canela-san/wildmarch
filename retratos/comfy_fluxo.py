# Monta o pedido (workflow) do ComfyUI para uma imagem. Usado pelo gerar_galeria.py e pelo /cena do jogo.
import shutil, sys
from pathlib import Path
AQUI = Path(__file__).resolve().parent
SAIDA = AQUI / "galeria"
sys.path.insert(0, str(AQUI.parent / "scripts"))
import config as _config
COMFY = _config.comfyui()
# o modelo que desenha: config/catalogo/imagens/ (troque com `wildmarch modelo imagens NOME`)
MODELO = _config.catalogo("imagens").get(_config.config()["IMAGENS"]) or _config.catalogo("imagens")["animagine-xl-4"]
QUALIDADE = MODELO.get("QUALIDADE", "")
# Sempre no negativo, mesmo que alguém tire do NEGATIVO: nenhuma imagem com aparência infantil.
NEG_FIXO = "child, loli, shota, young child, toddler"
# ---- velocidade (medido na GTX 1060 em 22/12: 219 s por imagem antes)
# Depois desta parte da imagem, a conta do negativo só é refeita a cada N passos (nó CFGGuardado, em
# jogo/comfyui/rpg_cfg_guardado.py). (0.45, 3) = ~160 s, quase idêntica. (0.25, 4) = ~145 s, mesmo nível de
# acabamento, mas a imagem sai como uma variação, com traço um pouco mais duro. None = desligado, ~194 s.
_g = MODELO.get("CFG_GUARDADO", "").split(); CFG_GUARDADO = (float(_g[0]), int(_g[1])) if len(_g) == 2 else None
REFS_FIXAS = {"canela": AQUI / "canela_perfil.png", "fera_glitch": AQUI / "sem_efeito/b_glitch1.png"}

def arq_ref(ref):
    return REFS_FIXAS.get(ref, SAIDA / f"{ref}.png")

def fluxo(pos, w, h, seed, prefixo, ref=None, peso=0.35, fim=0.6, negativo=""):
    modelo = ["1", 0]
    f = {
        "1": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": MODELO["ARQUIVO"]}},
        "2": {"class_type": "CLIPTextEncode", "inputs": {"text": f"{pos}, {QUALIDADE}", "clip": ["1", 1]}},
        "3": {"class_type": "CLIPTextEncode", "inputs": {"text": f"{negativo}, {NEG_FIXO}", "clip": ["1", 1]}},
        "4": {"class_type": "EmptyLatentImage", "inputs": {"width": w, "height": h, "batch_size": 1}},
        "6": {"class_type": "VAEDecode", "inputs": {"samples": ["5", 0], "vae": ["1", 2]}},
        "7": {"class_type": "SaveImage", "inputs": {"images": ["6", 0], "filename_prefix": prefixo}},
    }
    if ref:
        nome = f"ref_{ref}.png"
        shutil.copy(arq_ref(ref), COMFY / "input" / nome)
        f.update({
            "10": {"class_type": "IPAdapterUnifiedLoader", "inputs": {"model": ["1", 0], "preset": "PLUS (high strength)"}},
            "11": {"class_type": "LoadImage", "inputs": {"image": nome}},
            "12": {"class_type": "PrepImageForClipVision", "inputs": {"image": ["11", 0], "interpolation": "LANCZOS",
                   "crop_position": "top", "sharpening": 0.0}},
            "13": {"class_type": "IPAdapterAdvanced", "inputs": {"model": ["10", 0], "ipadapter": ["10", 1], "image": ["12", 0],
                   "weight": peso, "weight_type": "linear", "combine_embeds": "concat", "start_at": 0.0, "end_at": fim,
                   "embeds_scaling": "V only"}},
        })
        modelo = ["13", 0]
    if CFG_GUARDADO and (COMFY / "custom_nodes/rpg_cfg_guardado.py").exists():
        f["24"] = {"class_type": "CFGGuardado", "inputs": {"model": modelo, "inicio": CFG_GUARDADO[0], "cada": CFG_GUARDADO[1]}}
        modelo = ["24", 0]
    f["5"] = {"class_type": "KSampler", "inputs": {"model": modelo, "positive": ["2", 0], "negative": ["3", 0],
              "latent_image": ["4", 0], "seed": seed, "steps": int(MODELO.get("PASSOS", 28)), "cfg": float(MODELO.get("CFG", 5)), "sampler_name": MODELO.get("AMOSTRADOR", "euler_ancestral"),
              "scheduler": MODELO.get("AGENDADOR", "normal"), "denoise": 1.0}}
    return f

