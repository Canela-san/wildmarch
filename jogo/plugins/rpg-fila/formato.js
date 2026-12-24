// O jogo monta os pedidos num formato só, o do Mistral. Aqui, no último passo, eles viram o formato do modelo que está ligado, e
// nada muda na tela. Quem descobre a família do modelo é o scripts/gguf.py, que lê o próprio arquivo e anota em .run/modelos.json.
// Família nova: acrescente uma linha em FAMILIAS e a marca dela em scripts/gguf.py. Testes: mundo/testes/formato.cjs
const fs = require('fs'); const path = require('path');
const ANOTADO = path.resolve(__dirname, '../../../.run/modelos.json');
const MARCAS = /\[SYSTEM_PROMPT\]|\[\/SYSTEM_PROMPT\]|\[INST\]|\[\/INST\]|<\/s>|<s>/g;

/** Quebra o pedido em turnos: [{ quem: 'system' | 'user' | 'model', texto, aberto }]. */
function turnos(prompt) {
    const t = []; let quem = 'model'; let de = 0;
    const poe = (ate, fechou) => { const texto = prompt.slice(de, ate); if (texto.trim() || (quem !== 'model' && fechou)) t.push({ quem, texto, aberto: !fechou }); };
    for (const m of prompt.matchAll(MARCAS)) {
        if (m[0] !== '<s>') poe(m.index, true);
        de = m.index + m[0].length;
        quem = m[0] === '[SYSTEM_PROMPT]' ? 'system' : m[0] === '[INST]' ? 'user' : 'model';
    }
    poe(prompt.length, false);
    return t;
}

// abre(quem): o começo de um turno; fecha: o fim; mudo: o que vai na resposta para o modelo não raciocinar em voz alta;
// junta: a família não tem turno de sistema, então ele entra no do usuário; inicio: vem uma vez, no começo; para: onde parar
const FAMILIAS = {
    gemma4: { abre: (q) => `<|turn>${q}\n`, fecha: '<turn|>\n', mudo: '<|channel>thought\n<channel|>', para: ['<turn|>', '<|turn>', '<|channel>'] },
    gemma: { abre: (q) => `<start_of_turn>${q}\n`, fecha: '<end_of_turn>\n', junta: true, para: ['<end_of_turn>', '<start_of_turn>'] },
    chatml: { abre: (q) => `<|im_start|>${q === 'model' ? 'assistant' : q}\n`, fecha: '<|im_end|>\n', para: ['<|im_end|>', '<|im_start|>'] },
    llama3: { abre: (q) => `<|start_header_id|>${q === 'model' ? 'assistant' : q}<|end_header_id|>\n\n`, fecha: '<|eot_id|>', para: ['<|eot_id|>', '<|start_header_id|>'] },
    command: { abre: (q) => `<|START_OF_TURN_TOKEN|><|${{ system: 'SYSTEM', user: 'USER', model: 'CHATBOT' }[q]}_TOKEN|>`, fecha: '<|END_OF_TURN_TOKEN|>', para: ['<|END_OF_TURN_TOKEN|>', '<|START_OF_TURN_TOKEN|>'] },
    glm: { inicio: '[gMASK]<sop>', abre: (q) => `<|${q === 'model' ? 'assistant' : q}|>\n`, fecha: '', para: ['<|user|>', '<|system|>', '<|assistant|>', '<|endoftext|>'] },
};

/** O pedido no formato de uma família. pensa: o modelo costuma abrir com <think>; a resposta já começa com ele fechado. */
function escrever(prompt, familia, pensa) {
    const f = FAMILIAS[familia]; if (!f) return prompt;
    let t = turnos(prompt); const ult = t.at(-1); const segue = ult?.quem === 'model' && ult.aberto; if (segue) t = t.slice(0, -1);
    if (f.junta) t = t.reduce((l, x) => { const y = { ...x, quem: x.quem === 'system' ? 'user' : x.quem }; const a = l.at(-1); if (a && a.quem === y.quem) a.texto = `${a.texto.trim()}\n\n${y.texto.trim()}`; else l.push(y); return l; }, []);
    const feito = t.map(x => `${f.abre(x.quem)}${x.texto.trim()}${f.fecha}`).join('');
    return `${f.inicio || ''}${feito}${f.abre('model')}${f.mudo || (pensa ? '<think>\n\n</think>\n\n' : '')}${segue ? ult.texto : ''}`;
}

const pelaNome = (nome) => (/gemma-?4|\bg4\b|meromero|a4b/i.test(nome) ? 'gemma4' : /gemma/i.test(nome) ? 'gemma' : /qwen|chatml|hermes/i.test(nome) ? 'chatml' : /llama-?3/i.test(nome) ? 'llama3' : /command-?r|cohere/i.test(nome) ? 'command' : /glm/i.test(nome) ? 'glm' : 'mistral');
let anotado = { em: 0, d: {} };
/** O que o `wildmarch jogar` anotou sobre o modelo deste endereço. */
function anotacao(servidor) {
    try { const m = fs.statSync(ANOTADO).mtimeMs; if (m !== anotado.em) anotado = { em: m, d: JSON.parse(fs.readFileSync(ANOTADO, 'utf8')) }; } catch { return null; }
    return anotado.d[String(servidor || '').replace(/\/+$/, '').replace('localhost', '127.0.0.1')] || null;
}

/** Devolve o corpo pronto para o modelo ligado. modelo: o nome que o servidor informa; info: a anotação, se houver. */
function traduzir(corpo, modelo, info = null) {
    const familia = info?.formato || pelaNome(modelo || ''); const f = FAMILIAS[familia]; if (!f || !corpo?.prompt) return corpo;
    const para = (l) => [...new Set([...(l || []).filter(s => !/\[\/?(?:INST|SYSTEM_PROMPT)\]|<\/s>/.test(s)), ...f.para])];
    return { ...corpo, prompt: escrever(corpo.prompt, familia, info?.pensa), stop: para(corpo.stop), stopping_strings: para(corpo.stopping_strings) };
}

const visto = new Map();   // endereço -> { em, nome }: o narrador e o de fundo podem ser modelos diferentes
async function modelo(servidor = 'http://127.0.0.1:5001') {
    const k = String(servidor).replace(/\/+$/, ''); const v = visto.get(k) || { em: 0, nome: '' }; if (Date.now() - v.em < 15000) return v.nome;
    try { const r = await fetch(`${k}/api/v1/model`, { signal: AbortSignal.timeout(4000) }); visto.set(k, { em: Date.now(), nome: (await r.json()).result || '' }); } catch { /* ocupado: fica o último */ }
    return visto.get(k)?.nome || '';
}

module.exports = { turnos, escrever, gemma: (p) => escrever(p, 'gemma4'), traduzir, modelo, anotacao, FAMILIAS };
