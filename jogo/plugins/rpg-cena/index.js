// Plugin do servidor para o comando /cena: recebe a fila de imagens do navegador (PC ou celular) e roda
// cena/gerar_cena.py, que troca o modelo do jogo pelo gerador de imagens e volta no fim.
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const express = require('express');

const RPG = path.resolve(__dirname, '../../..');
const ESTADO = path.join(RPG, '.run/cena.json');
const PEDIDO = path.join(RPG, '.run/cena_pedido.json');
let filho = null;

function lerEstado() {
    try { return JSON.parse(fs.readFileSync(ESTADO, 'utf8')); } catch { return { estado: 'nenhum' }; }
}

async function init(router) {
    router.use(express.json({ limit: '1mb' }));
    router.get('/estado', (_req, res) => res.json(lerEstado()));
    router.post('/gerar', (req, res) => {
        if (filho && filho.exitCode === null) return res.status(409).json({ erro: 'Já tem uma fila sendo gerada.' });
        const itens = (req.body?.itens || []).filter(i => i && typeof i.tags === 'string' && i.tags.trim())
            .slice(0, 20)
            .map(i => ({
                titulo: String(i.titulo || 'Scene').slice(0, 80),
                chaves: (Array.isArray(i.chaves) ? i.chaves : []).map(String).map(s => s.trim()).filter(Boolean).slice(0, 8),
                formato: i.formato === 'portrait' ? 'portrait' : 'landscape',
                tags: i.tags.trim().slice(0, 2000),
            }));
        if (!itens.length) return res.status(400).json({ erro: 'Nenhuma imagem na fila.' });
        fs.mkdirSync(path.dirname(PEDIDO), { recursive: true });
        fs.writeFileSync(PEDIDO, JSON.stringify({ itens }));
        fs.writeFileSync(ESTADO, JSON.stringify({ estado: 'começando', total: itens.length, feitas: [], msg: '' }));
        filho = spawn('python3', ['-I', path.join(RPG, 'cena/gerar_cena.py'), PEDIDO], { detached: true, stdio: 'ignore' });
        filho.unref();
        res.json({ ok: true, total: itens.length });
    });
}

module.exports = {
    init,
    exit: async () => {},
    info: { id: 'rpg-cena', name: 'RPG: imagens durante o jogo', description: 'Gera imagens pedidas pelo comando /cena.' },
};
