# CFG guardado: cada passo calcula duas previsões (com o pedido e com o negativo). A diferença entre elas muda devagar,
# então, depois do começo da imagem, a parte do negativo só é refeita a cada N passos e nos outros a diferença é reaproveitada.
# Usado pelo RPG (retratos/comfy_fluxo.py). Apagar este arquivo e tirar o nó "CFGGuardado" do pedido volta ao normal.
import os
from pathlib import Path

import torch
import comfy.samplers

PREVIA = Path(os.environ.get("RPG_PREVIA") or Path(__file__).resolve().parents[2] / ".run/previa.ppm")      # rascunho da imagem a cada passo, para o painel do imagens.sh
CORES = [[0.3651, 0.4232, 0.4341], [-0.2533, -0.0042, 0.1068], [0.1076, 0.1111, -0.0362], [-0.3165, -0.2492, -0.2188]]


def previa(c, d):
    """Só lê os números do passo e grava uma miniatura (152x104). Não muda nada do cálculo."""
    try:
        x = (c + 4 * d)[0].float() if d is not None else c[0].float()                 # 4 = CFG 5 menos 1
        rgb = torch.einsum("chw,cr->hwr", x, torch.tensor(CORES, device=x.device)) + torch.tensor([0.1084, -0.0175, -0.0011], device=x.device)
        b = ((rgb + 1) * 127.5).clamp(0, 255).byte().cpu().numpy(); tmp = PREVIA.with_suffix(".tmp")
        tmp.write_bytes(b"P6 %d %d 255\n" % (b.shape[1], b.shape[0]) + b.tobytes()); os.replace(tmp, PREVIA)
    except Exception:
        pass


class CFGGuardado:
    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {"model": ("MODEL",), "inicio": ("FLOAT", {"default": 0.25, "min": 0.0, "max": 1.0, "step": 0.01}),
                             "cada": ("INT", {"default": 3, "min": 1, "max": 50})}}
    RETURN_TYPES = ("MODEL",); FUNCTION = "aplicar"; CATEGORY = "rpg"

    def aplicar(self, model, inicio, cada):
        m = model.clone(); limite = float(m.get_model_object("model_sampling").percent_to_sigma(inicio)); g = {}

        def calc(a):
            conds, x, t, mo = a["conds"], a["input"], a["sigma"], a["model_options"]; s = float(t.flatten()[0])
            if len(conds) < 2 or conds[1] is None: return comfy.samplers.calc_cond_batch(a["model"], conds, x, t, mo)
            if "s" in g and (s >= g["s"] or g["d"].shape != x.shape): g.clear()      # começou outra imagem
            if s > limite or "d" not in g or g["n"] >= cada:
                out = comfy.samplers.calc_cond_batch(a["model"], conds, x, t, mo)
                g.update(d=out[0] - out[1], sd=s, s=s, n=1); previa(out[0], g["d"]); return out
            c = comfy.samplers.calc_cond_batch(a["model"], [conds[0], None], x, t, mo)[0]
            g["n"] += 1; g["s"] = s
            previa(c, g["d"] * (s / g["sd"]))
            return [c, c - g["d"] * (s / g["sd"])]                                   # a diferença encolhe junto com o ruído

        m.model_options["sampler_calc_cond_batch_function"] = calc
        return (m,)


NODE_CLASS_MAPPINGS = {"CFGGuardado": CFGGuardado}
NODE_DISPLAY_NAME_MAPPINGS = {"CFGGuardado": "CFG guardado (RPG)"}
