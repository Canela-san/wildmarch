"""Lê o cabeçalho de um .gguf sem carregar o modelo: família de conversa, camadas, especialistas (MoE) e contexto."""
import struct
from pathlib import Path

_FIXO = {0: "<B", 1: "<b", 2: "<H", 3: "<h", 4: "<I", 5: "<i", 6: "<f", 7: "<?", 10: "<Q", 11: "<q", 12: "<d"}
QUERO = ("general.architecture", "general.name", "tokenizer.chat_template")
FINAIS = (".block_count", ".context_length", ".expert_count")


def cabecalho(arquivo):
    d = {}
    with open(arquivo, "rb") as f:
        if f.read(4) != b"GGUF": raise ValueError(f"{arquivo} não é um arquivo GGUF")
        num = lambda t: struct.unpack(_FIXO[t], f.read(struct.calcsize(_FIXO[t])))[0]
        texto = lambda: f.read(num(10)).decode("utf-8", "replace")
        num(4); num(10); quantos = num(10)
        def pula(t):
            if t == 8: f.seek(num(10), 1)
            elif t == 9:
                it, n = num(4), num(10)
                if it in _FIXO: f.seek(struct.calcsize(_FIXO[it]) * n, 1)
                else: [pula(it) for _ in range(n)]
            else: f.seek(struct.calcsize(_FIXO[t]), 1)
        for _ in range(quantos):
            k = texto(); t = num(4)
            if (k in QUERO or k.endswith(FINAIS)) and t != 9: d[k] = texto() if t == 8 else num(t)
            else: pula(t)
            if k == "tokenizer.chat_template": break   # vem no fim: o resto não interessa
    return d


# a marca que só aquela família usa no modelo de conversa, da mais específica para a mais geral
FAMILIAS = [("<|turn>", "gemma4"), ("<start_of_turn>", "gemma"), ("<|start_header_id|>", "llama3"), ("[SYSTEM_PROMPT]", "mistral"),
            ("<|im_start|>", "chatml"), ("<|START_OF_TURN_TOKEN|>", "command"), ("[gMASK]", "glm"), ("[INST]", "mistral")]


def familia(d):
    m = d.get("tokenizer.chat_template", "")
    for marca, nome in FAMILIAS:
        if marca in m: return nome
    a = d.get("general.architecture", "")
    return next((v for k, v in (("gemma4", "gemma4"), ("gemma", "gemma"), ("qwen", "chatml"), ("llama", "llama3"), ("glm", "glm"), ("cohere", "command")) if a.startswith(k)), "mistral")


def ficha(arquivo):
    d = cabecalho(arquivo); a = d.get("general.architecture", "")
    return {"arquitetura": a, "formato": familia(d), "camadas": d.get(f"{a}.block_count", 0), "moe": d.get(f"{a}.expert_count", 0) > 1,
            "contexto": d.get(f"{a}.context_length", 0), "pensa": "<think>" in d.get("tokenizer.chat_template", ""), "mib": Path(arquivo).stat().st_size / 2**20}


if __name__ == "__main__":
    import json, sys
    for x in sys.argv[1:]: print(json.dumps({"arquivo": Path(x).name, **ficha(x)}, ensure_ascii=False))
