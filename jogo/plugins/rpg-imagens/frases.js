// Modelo de frases (transforma um texto em vetor). Usado pelo plugin e por vetores.js.
const path = require('path');
const ST = path.resolve(__dirname, '../../../SillyTavern');
const MODELO = process.env.RPG_FRASES || 'Xenova/all-mpnet-base-v2';

async function criar() {
    const { pipeline, env } = await import('file://' + path.join(ST, 'node_modules/sillytavern-transformers/src/transformers.js'));
    env.backends.onnx.wasm.numThreads = 1;
    env.backends.onnx.wasm.wasmPaths = path.join(ST, 'node_modules/sillytavern-transformers/dist') + path.sep;
    const p = await pipeline('feature-extraction', MODELO, { cache_dir: path.join(ST, 'data/_cache'), quantized: true });
    return async (texto) => (await p(texto, { pooling: 'mean', normalize: true })).data;
}
module.exports = { criar, MODELO };
