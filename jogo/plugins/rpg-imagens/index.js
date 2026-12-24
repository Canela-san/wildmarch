// Plugin do servidor para as imagens da história: diz o quanto cada trecho da resposta se parece, em sentido,
// com a legenda de cada imagem. Usa um modelo pequeno de frases que roda no processador (não usa a placa de vídeo).
// As legendas já vêm prontas em vetores (extensions/rpg-imagens/vetores.json, feito pelo exportar_galeria.py).
const fs = require('fs');
const path = require('path');
const express = require('express');

const EXT = path.join(__dirname, '../../extensoes/rpg-imagens');
const { criar } = require('./frases.js');
let vetores = null; let data = 0; let modelo = null;

function lerVetores() {
    const arq = path.join(EXT, 'vetores.json');
    const m = fs.statSync(arq).mtimeMs;
    if (!vetores || m !== data) {
        vetores = Object.entries(JSON.parse(fs.readFileSync(arq, 'utf8'))).map(([id, x]) => [id, Float32Array.from(x.v)]);
        data = m;
    }
    return vetores;
}
const pausa = () => new Promise(r => setImmediate(r));

async function init(router) {
    router.use(express.json({ limit: '1mb' }));
    // { textos: [...] } -> { notas: [ { id: nota, ... }, ... ] }, uma por texto (só as notas acima de 0,2)
    router.post('/comparar', async (req, res) => {
        try {
            const textos = (Array.isArray(req.body?.textos) ? req.body.textos : []).slice(0, 40).map(t => String(t).slice(0, 1500));
            const base = lerVetores();
            modelo ??= criar();
            const frase = await modelo;
            const notas = [];
            for (const t of textos) {
                const v = await frase(t); const n = {};
                for (const [id, x] of base) { let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * v[i]; if (s > 0.2) n[id] = Math.round(s * 1000) / 1000; }
                notas.push(n);
                await pausa();   // deixa o servidor atender outras coisas entre um trecho e outro
            }
            res.json({ notas });
        } catch (e) {
            console.error('[rpg-imagens]', e);
            modelo = null;
            res.status(500).json({ erro: String(e?.message || e) });
        }
    });
}

module.exports = {
    init,
    exit: async () => {},
    info: { id: 'rpg-imagens', name: 'RPG: escolha das imagens', description: 'Compara a cena narrada com a legenda das imagens.' },
};
