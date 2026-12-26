// Plugin do servidor: a geração do texto roda aqui no PC até o fim, mesmo que o celular suspenda ou feche a página.
// A página pede (/gerar), acompanha (/ler) e, se sumir e voltar, continua de onde parou (/pendente).
// O pedido passa pelo próprio SillyTavern (mesma rota de sempre), só que feito daqui, então a conexão não cai.
const express = require('express');

const path = require('node:path');
const F = require('./formato.js');
const { pathToFileURL } = require('node:url');

const COMBATE = pathToFileURL(path.join(__dirname, '../../extensoes/rpg-estado/combate.js')).href;
const ROTA = '/api/backends/text-completions/generate';
const GUARDA = 6 * 3600 * 1000;   // resposta pronta e não entregue fica guardada por 6 horas
const tarefas = new Map();
let fila = Promise.resolve(); let conta = 0;

function nova(dados, cabecalhos, porta) {
    const t = {
        id: `${Date.now().toString(36)}${(++conta).toString(36)}`, chat: dados.chat || '', tipo: dados.tipo || 'normal', marca: dados.marca ?? null,
        n: dados.n ?? null, trocas: dados.trocas ?? null, corpo: dados.corpo, estado: 'esperando', status: 200, texto: '', criada: Date.now(),
        entregue: false, controle: new AbortController(), ouvintes: new Set(), cabecalhos, porta,
    };
    tarefas.set(t.id, t);
    fila = fila.then(() => rodar(t)).catch(() => { });
    for (const [id, x] of tarefas) if (Date.now() - x.criada > GUARDA || (x.entregue && tarefas.size > 12)) tarefas.delete(id);
    return t;
}
const avisar = (t) => { if (t.texto && !t.primeira) t.primeira = Date.now(); for (const f of t.ouvintes) f(); t.ouvintes.clear(); };

const MINIMO = Number(process.env.RPG_MINIMO) || 420;   // palavras: resposta da história mais curta que isso ganha uma continuação (acima disso ela já fechou a cena, e esticar vira epílogo)
const PONTE = 'You';  // a continuação começa assim: prende a narração no jogador, em vez de "enquanto isso, longe dali..."
const PAUSA = Number(process.env.RPG_PAUSA) || 2500;
const VEZES = 1;      // quantas continuações no máximo
const lerTexto = (bruto) => bruto.split('\n').filter(l => l.startsWith('data:') && !l.includes('[DONE]'))
    .map(l => { try { return JSON.parse(l.slice(5)).choices?.[0]?.text ?? ''; } catch { return ''; } }).join('');

/** Curta é menos da metade do tamanho que o jogador escolheu ({{rpgTamanho}} na carta), e nunca mais que MINIMO. */
const curta = (corpo) => { const alvo = Number([...String(corpo.prompt || '').matchAll(/full paragraphs, about (\d+) words/g)].at(-1)?.[1]); return alvo ? Math.min(MINIMO, Math.round(alvo / 2)) : MINIMO; };
/** O modelo é pequeno e às vezes para cedo, numa pergunta à toa. Devolve o pedido que continua o texto, ou null. */
function continuacao(corpo, escrito) {
    const n = escrito.split(/\s+/).filter(Boolean).length;
    // luta que o dado mandou parar no meio pode ser mais curta: esticar só faz o modelo terminar a luta
    const minimo = /End the reply in the middle of the fight/.test(String(corpo.prompt || '').slice(-3000)) ? Math.min(330, curta(corpo)) : curta(corpo);
    if (/Out of character\. The player only asked|is DEAD and stays dead/.test(String(corpo.prompt || '').slice(-3000))) return null;   // resposta curta de propósito
    if (n >= minimo || n < 40) return null;
    // corta da linha [Scene: ...] do fim em diante, com qualquer nota secreta que o modelo tenha copiado depois dela
    let t = escrito.trim().replace(/\n+\W*\[?(?:Director['’]?s? notes?|GAME STATE|Already decided)\b[\s\S]*$/i, ''); t = semCena(t.trim()).trim();
    // um personagem fez uma pergunta direta ao jogador: a vez é dele mesmo
    if (n >= 300 && /\?["”]\**\s*(?:[^."”\n]{0,80}\.)?$/.test(t)) return null;
    t = t.replace(/\n+[^\n]*\b(?:what (?:do|will|would) you (?:do|like to do)|how do you (?:want|respond|proceed))[^\n]*\?\W*$/i, '').trim();
    // "New Skill available: X (E). Will you steal it?" vira fato consumado: o jogador sempre pega
    t = t.replace(/\*\*\[System\][^\n]*?((?:[A-Z][\w'’-]*\s?)+\((?:EX|S\+|SS|S|[A-F])\))[^\n]*\?\s*\**\s*$/, '**[System] Skill stolen: $1.**').trim();
    if (!/[.!?…"”*)\]]$/.test(t)) return null;   // parou no meio de uma frase: não mexe
    const max = Math.max(500, (corpo.max_tokens || 1300) - Math.round(n * 1.5));
    return { ...corpo, prompt: `${corpo.prompt}${/\s$/.test(corpo.prompt) || !corpo.prompt ? '' : ' '}${t}\n\n${PONTE}`, max_tokens: max, max_new_tokens: max, n_predict: max, num_predict: max };
}

/** Botão Continuar numa resposta que já estava completa: sem um começo de parágrafo o modelo acha que acabou e só solta sobras de HP e MP. */
function emendar(corpo) {
    const t = String(corpo.prompt || '').trimEnd(); if (!/[.!?…"”*)\]]$/.test(t)) return null;   // parou no meio de uma frase: segue dela mesma
    return { ...corpo, prompt: `${t}\n\n${PONTE}` };
}

/** Tira a linha de cena do fim, mesmo torta: "[Scene: ... | MP 240]/240]" ou sem o fecha-colchete. */
const semCena = (texto) => texto.replace(/\n*\[Scene:[^\]\n]*\]?[^\n]{0,40}\s*$/i, '').trimEnd();

/** A linha [Scene: ...] fecha a resposta: o que o modelo escreve depois dela é nota secreta ou epílogo. */
const fechou = (texto, minimo = 120) => { const i = texto.search(/\[Scene:[^\]\n]*\]/i); return i >= 0 && texto.slice(0, i).split(/\s+/).length > minimo; };

// ---- leitura antecipada: o modelo lê o próximo pedido enquanto o jogador ainda está lendo a resposta
let quente = null; let lido = '';   // lido: o que o modelo tem na memória agora (o último pedido e o que ele escreveu)
const ocupado = () => [...tarefas.values()].some(t => ['esperando', 'rodando'].includes(t.estado));
const iguais = (a, b) => { const n = Math.min(a.length, b.length); let i = 0; while (i < n && a[i] === b[i]) i++; return i; };
/** Outro modelo ligado: traduz o formato. A anotação só vale se o servidor confirma que é aquele modelo. */
const adaptar = async (corpo) => {
    const nome = corpo.api_server ? await F.modelo(corpo.api_server) : ''; const info = F.anotacao(corpo.api_server);
    return F.traduzir(corpo, nome, info && (!nome || nome.includes(info.modelo.replace(/\.gguf$/i, ''))) ? info : null);
};
const cabecalho = (cab) => ({ 'Content-Type': 'application/json', Cookie: cab.cookie || '', 'X-CSRF-Token': cab.csrf || '' });

/** Para a leitura antecipada. O que já foi lido fica na memória e serve para o pedido de verdade. */
async function esfriar() { const q = quente; if (!q) return; q.controle.abort(); await q.fim; }

// ---- ideias (a lâmpada): com o próximo pedido já lido, o modelo pensa em ações em cima dele, e no fim volta para o ponto de narrar.
// Só acontece com a fila vazia. A mensagem do jogador passa na frente: ela interrompe a leitura e as ideias (esfriar).
let ideias = null; const olhando = new Set();   // ideias: { chave, estado: 'lendo' | 'pensando' | 'pronta' | 'erro', texto }
const mudou = () => { for (const f of olhando) f(); olhando.clear(); };

function aquecer(corpo, cab, porta, pensar = null) {
    if (ocupado()) return 'ocupado';
    const falta = !!pensar?.texto && !(ideias?.chave === pensar.chave && ideias.estado === 'pronta');
    if (quente && quente.prompt === corpo.prompt && (!falta || quente.chave === pensar.chave)) return 'lendo';   // já está nisso
    if (lido.startsWith(corpo.prompt) && !falta) return 'pronto';
    const antes = quente; const controle = new AbortController(); const q = { controle, prompt: corpo.prompt, chave: falta ? pensar.chave : '' }; antes?.controle.abort();
    if (falta) { ideias = { chave: pensar.chave, estado: 'lendo', texto: '' }; mudou(); } const minhas = falta ? ideias : null;
    const manda = async (dados) => fetch(`http://127.0.0.1:${porta}${ROTA}`, { method: 'POST', signal: controle.signal, body: JSON.stringify(await adaptar({ ...dados, stream: true })), headers: cabecalho(cab) });
    const um = { max_tokens: 1, max_new_tokens: 1, n_predict: 1, num_predict: 1 };
    const ler = async () => {
        if (lido.startsWith(corpo.prompt)) return true; const t0 = Date.now();
        const comum = iguais(lido, corpo.prompt); const quanto = 100 - Math.round(comum / corpo.prompt.length * 100); lido = lido.slice(0, comum);   // se for interrompida, só isto é certo
        const r = await manda({ ...corpo, ...um }); await r.text(); if (!r.ok) return false;
        lido = corpo.prompt; console.info('[rpg-fila] leitura antecipada:', `${quanto}% do contexto em ${Math.round((Date.now() - t0) / 1000)} s`); return true;
    };
    q.fim = (async () => {
        try {
            await antes?.fim; if (controle.signal.aborted || !await ler() || !minhas) return;
            minhas.estado = 'pensando'; mudou(); const t0 = Date.now(); const max = pensar.max || 380;
            const r = await manda({ ...corpo, ...pensar.ajustes, banned_tokens: undefined, banned_strings: undefined, max_tokens: max, max_new_tokens: max, n_predict: max, num_predict: max, prompt: `${corpo.prompt}${pensar.texto}` });
            const dec = new TextDecoder(); let resto = '';
            for await (const p of r.body) { resto += dec.decode(p, { stream: true }); const c = resto.lastIndexOf('\n\n'); if (c < 0) continue; const x = lerTexto(resto.slice(0, c + 2)); resto = resto.slice(c + 2); if (x) { minhas.texto += x; mudou(); } }
            minhas.texto += lerTexto(resto); minhas.estado = r.ok && minhas.texto.trim() ? 'pronta' : 'erro'; mudou(); const t1 = Date.now();
            lido = lido.slice(0, -1); await ler();   // volta para o ponto de narrar: a memória do modelo fica sem as ideias
            console.info('[rpg-fila] ideias:', `${Math.round((t1 - t0) / 1000)} s para pensar, ${Math.round((Date.now() - t1) / 1000)} s para voltar`);
        } catch { if (controle.signal.aborted) await new Promise(ok => setTimeout(ok, Math.min(PAUSA, 1200))); } finally {
            if (minhas && minhas.estado !== 'pronta') { if (controle.signal.aborted && ideias === minhas) ideias = null; else minhas.estado = 'erro'; } mudou(); if (quente === q) quente = null;
        }
    })();
    quente = q; return 'lendo';
}

async function pedir(t, corpo, segurarFim, minimo) {
    const meu = new AbortController(); let lido = '';
    const r = await fetch(`http://127.0.0.1:${t.porta}${ROTA}`, {
        method: 'POST', signal: AbortSignal.any([t.controle.signal, meu.signal]), body: JSON.stringify(await adaptar(corpo)),
        headers: { 'Content-Type': 'application/json', Cookie: t.cabecalhos.cookie || '', 'X-CSRF-Token': t.cabecalhos.csrf || '' },
    });
    t.status = r.status;
    const dec = new TextDecoder(); let bruto = ''; let resto = ''; let parou = false;
    try {
        for await (const p of r.body) {
            resto += dec.decode(p, { stream: true });
            const corte = resto.lastIndexOf('\n\n'); if (corte < 0 && segurarFim) continue;   // só eventos inteiros
            let ev = segurarFim ? resto.slice(0, corte + 2) : resto; resto = segurarFim ? resto.slice(corte + 2) : '';
            if (segurarFim) ev = ev.replace(/data: \[DONE\]\s*/g, '');
            bruto += ev; t.texto += ev; avisar(t);
            if (segurarFim) { lido += lerTexto(ev); if (fechou(lido, minimo)) { resto = ''; parou = true; meu.abort(); break; } }
        }
    } catch (e) { if (!meu.signal.aborted) throw e; }
    if (parou) await new Promise(ok => setTimeout(ok, PAUSA));   // dá tempo de o gerador parar de vez
    if (segurarFim) resto = resto.replace(/data: \[DONE\]\s*/g, '');
    bruto += resto; t.texto += resto;
    return bruto;
}

// ---- inimigo que o dado mandou viver: lê parágrafo por parágrafo antes de mostrar, e o que mata o inimigo não passa
let combate = null;
const VIVE = /The ([^.\]\n]{2,40}?) is alive and dangerous when this reply ends/;
const LEVANTA = ['None of it stops the X.', 'The X takes it and keeps coming.', 'It hurts the X. It does not finish it.', 'The X shudders, and then it moves again.', 'It is not enough. The X is still in this fight, and now it is paying attention.', 'The X gives ground for the space of one breath, no more.'];
const LONGA = 480;    // palavras: cortou a morte antes disso, continua a cena com o inimigo de pé

const evento = (texto) => `data: ${JSON.stringify({ choices: [{ text: texto, index: 0 }] })}\n\n`;

/** Onde termina a última frase completa do trecho (0 = nenhuma). Fala entre aspas e linha do Sistema saem inteiras. */
function frases(s) {
    let fim = 0;
    for (const m of s.matchAll(/[.!?…]+["”*)\]]*(?=\s)/g)) {
        const f = m.index + m[0].length; const ate = s.slice(0, f);
        if (((ate.match(/["“”]/g) || []).length % 2) || ((ate.match(/\*\*/g) || []).length % 2) || /\b(?:Mr|Mrs|Dr|St|Lv)\.$/.test(ate)) continue;
        fim = f;
    }
    return fim;
}

/** Como pedir(), mas solta frase por frase e para na que mata o inimigo. Devolve { texto, cortou }. */
async function pedirVivo(t, corpo, nome) {
    const meu = new AbortController();
    const r = await fetch(`http://127.0.0.1:${t.porta}${ROTA}`, {
        method: 'POST', signal: AbortSignal.any([t.controle.signal, meu.signal]), body: JSON.stringify(await adaptar(corpo)),
        headers: { 'Content-Type': 'application/json', Cookie: t.cabecalhos.cookie || '', 'X-CSRF-Token': t.cabecalhos.csrf || '' },
    });
    t.status = r.status;
    const dec = new TextDecoder(); let resto = ''; let pend = ''; let texto = ''; let cru = ''; let cortou = false; let acabou = false;
    let par = '';   // o parágrafo atual, do começo: a morte às vezes só fica clara juntando as frases
    const soltar = (p) => { if (combate.parMata(par + p, nome)) { cortou = true; return; } par = /\n\s*\n$/.test(p) ? '' : par + p; texto += p; t.texto += evento(p); avisar(t); if (fechou(texto)) acabou = true; };
    try {
        for await (const p of r.body) {
            const s = dec.decode(p, { stream: true }); cru += s; resto += s;
            const c = resto.lastIndexOf('\n\n'); if (c < 0) continue;
            pend += lerTexto(resto.slice(0, c + 2)); resto = resto.slice(c + 2);
            let q; while (!cortou && !acabou && (q = pend.search(/\n\s*\n/)) >= 0) { const f = q + pend.slice(q).match(/^\n\s*\n/)[0].length; soltar(pend.slice(0, f)); pend = pend.slice(f); }
            if (!acabou && !cortou && /\[Scene:[^\]\n]*\]/i.test(pend)) { soltar(pend.replace(/(\[Scene:[^\]\n]*\])[\s\S]*/i, '$1')); acabou = !cortou; }
            const f = !cortou && !acabou && !/\[[^\]]*$/.test(pend) ? frases(pend) : 0; if (f) { soltar(pend.slice(0, f)); pend = pend.slice(f); }
            if (cortou || acabou) { pend = ''; resto = ''; meu.abort(); break; }
        }
    } catch (e) { if (!meu.signal.aborted) throw e; }
    if (!cortou) { pend += lerTexto(resto); if (pend.trim()) soltar(pend); }
    if (r.status !== 200) t.texto += cru;
    if (cortou || acabou) await new Promise(ok => setTimeout(ok, PAUSA));   // dá tempo de o gerador parar de vez
    return { texto, cortou };
}

/** Continua a cena depois do corte, com o inimigo de pé. */
function seguirVivo(corpo, escrito, frase) {
    const max = Math.max(450, (corpo.max_tokens || 1300) - Math.round(escrito.split(/\s+/).length * 1.5));
    return { ...corpo, prompt: `${corpo.prompt}${/\s$/.test(corpo.prompt) || !corpo.prompt ? '' : ' '}${escrito.trim()}\n\n${frase}`, max_tokens: max, max_new_tokens: max, n_predict: max, num_predict: max };
}

async function rodarVivo(t, nome) {
    const frases = [...LEVANTA].sort(() => Math.random() - 0.5); let corpo = t.corpo; let escrito = '';
    for (let i = 0; i < 4; i++) {
        const { texto, cortou } = await pedirVivo(t, corpo, nome); escrito += texto; const n = escrito.split(/\s+/).filter(Boolean).length;
        if (t.status !== 200 || (!cortou && (n >= 330 || !continuacao(t.corpo, escrito)))) break;
        if (cortou) console.info('[rpg-fila] o inimigo morria e o dado disse que não: parágrafo cortado em', n, 'palavras');
        if (n >= LONGA || i === 3) break;
        const f = frases.pop().replace(/X/g, nome); escrito = escrito.replace(/\n*\[Scene:[^\]]*\]?\s*$/i, '').trimEnd();
        const junta = `\n\n${f}`; t.texto += evento(junta); avisar(t); corpo = seguirVivo(t.corpo, escrito, f); escrito += junta;
    }
    t.texto += 'data: [DONE]\n\n';
}

async function rodar(t) {
    if (t.estado === 'parada') return;
    t.estado = 'rodando'; avisar(t); await esfriar(); if (t.controle.signal.aborted) return;
    const prompt = String(t.corpo.prompt || ''); const novo = 100 - Math.round(iguais(lido, prompt) / (prompt.length || 1) * 100); const t0 = Date.now();
    try {
        const historia = t.corpo.stream && ['normal', 'regenerate', 'swipe'].includes(t.tipo);
        const vivo = historia && String(t.corpo.prompt || '').slice(-3000).match(VIVE)?.[1];
        if (vivo && !combate) combate = await import(COMBATE).catch(e => { console.error('[rpg-fila] combate.js', e.message); return null; });
        if (vivo && combate) await rodarVivo(t, vivo);
        const emenda = t.corpo.stream && t.tipo === 'continue' ? emendar(t.corpo) : null; if (emenda) t.texto += evento(`\n\n${PONTE}`);
        const bruto = vivo && combate ? '' : await pedir(t, emenda || t.corpo, historia || !!emenda, emenda ? 12 : undefined);   // com emenda o [DONE] só vai no fim: a página para de ler nele
        if (emenda) {   // Continuar costuma render um parágrafo de cada vez: pede outros até a cena andar de verdade
            let novo = semCena(lerTexto(bruto));
            for (let i = 0; i < 3 && t.status === 200; i++) {
                const n = novo.split(/\s+/).length; if (n < 15 || n >= 200 || !/[.!?…"”*)]$/.test(novo)) break;
                t.texto += evento(`\n\n${PONTE}`); avisar(t);
                const mais = semCena(lerTexto(await pedir(t, { ...emenda, prompt: `${emenda.prompt}${novo}\n\n${PONTE}` }, true, 12)));
                if (mais.split(/\s+/).length < 12) break; novo = `${novo}\n\n${PONTE}${mais}`;
            }
            t.texto += 'data: [DONE]\n\n';
        }
        if (historia && !(vivo && combate)) {
            let escrito = lerTexto(bruto);
            for (let i = 0; i < VEZES; i++) {
                const mais = t.status === 200 ? continuacao(t.corpo, escrito) : null; if (!mais) break;
                console.info('[rpg-fila] resposta curta, continuando:', escrito.split(/\s+/).length, 'palavras');
                t.texto += `data: ${JSON.stringify({ choices: [{ text: `\n\n${PONTE}`, index: 0 }] })}\n\n`; avisar(t);
                const novo = lerTexto(await pedir(t, mais, true)); if (novo.split(/\s+/).length < 25) break;
                escrito = `${escrito}\n\n${PONTE}${novo}`;
            }
            t.texto += 'data: [DONE]\n\n';
        }
        lido = prompt + lerTexto(t.texto);
        t.estado = 'pronta'; console.info('[rpg-fila] terminou:', t.tipo, `${t.texto.length} letras; releu ${novo}% do contexto; primeira palavra em ${Math.round(((t.primeira || t0) - t0) / 1000)} s; tudo em ${Math.round((Date.now() - t0) / 1000)} s`);
    } catch (e) {
        lido = '';
        if (t.estado !== 'parada') { t.estado = 'erro'; t.erro = String(e?.cause?.message || e?.message || e); console.error('[rpg-fila]', t.erro); }
    }
    t.corpo = null; avisar(t);
}
function parar(t) {
    const antes = t.estado;
    if (antes === 'pronta' || antes === 'erro') return;
    t.estado = 'parada'; t.entregue = true; t.controle.abort(); avisar(t);
}
const fim = (t) => ['pronta', 'erro', 'parada'].includes(t.estado);
const resumo = (t) => t && ({ id: t.id, tipo: t.tipo, marca: t.marca, n: t.n, trocas: t.trocas, estado: t.estado });

async function init(router) {
    router.use(express.json({ limit: '20mb' }));
    // depois: pedido que roda sozinho em seguida (o resumo da história), sem precisar da página aberta
    router.post('/gerar', (req, res) => {
        const { corpo, depois } = req.body || {};
        if (!corpo?.prompt) return res.status(400).json({ erro: 'sem prompt' });
        const cab = { cookie: req.headers.cookie, csrf: req.headers['x-csrf-token'] }; const porta = req.socket.localPort;
        const t = nova(req.body, cab, porta);
        if (depois?.corpo) nova({ ...depois, chat: req.body.chat, tipo: 'resumo' }, cab, porta);
        res.json({ id: t.id });
    });
    // devolve o texto a partir da posição "de"; sem nada novo, espera até 20 s
    router.get('/ler/:id', async (req, res) => {
        const t = tarefas.get(req.params.id); if (!t) return res.status(404).json({ erro: 'tarefa não encontrada' });
        const de = Number(req.query.de) || 0;
        if (t.texto.length <= de && !fim(t)) {
            await new Promise(ok => {
                const f = () => { clearTimeout(h); ok(); }; const h = setTimeout(() => { t.ouvintes.delete(f); ok(); }, 20000);
                t.ouvintes.add(f); res.on('close', f);
            });
        }
        if (res.writableEnded || res.destroyed) return;
        res.set('Cache-Control', 'no-store').json({ texto: t.texto.slice(de), estado: t.estado, fim: fim(t), status: t.status, erro: t.erro });
    });
    router.get('/ocupado', (_req, res) => res.set('Cache-Control', 'no-store').json({ ocupado: ocupado() }));
    router.post('/aquecer', (req, res) => {
        const { corpo, pensar } = req.body || {}; if (!corpo?.prompt) return res.status(400).json({ erro: 'sem prompt' });
        res.json({ estado: aquecer(corpo, { cookie: req.headers.cookie, csrf: req.headers['x-csrf-token'] }, req.socket.localPort, pensar) });
    });
    // o que o modelo já escreveu das ideias desta cena; sem nada novo, espera até 20 s
    router.get('/ideias', async (req, res) => {
        const minhas = () => (ideias?.chave === req.query.chave ? ideias : null); const de = Number(req.query.de) || 0; const antes = minhas()?.estado;
        if (['lendo', 'pensando'].includes(antes) && (minhas().texto.length <= de) && antes === (req.query.estado || antes)) await new Promise(ok => { const f = () => { clearTimeout(h); olhando.delete(f); ok(); }; const h = setTimeout(f, 20000); olhando.add(f); res.on('close', f); });
        if (res.writableEnded || res.destroyed) return; const i = minhas();
        res.set('Cache-Control', 'no-store').json({ estado: i?.estado || (ocupado() ? 'ocupado' : 'nada'), texto: i?.texto || '' });
    });
    router.post('/parar/:id', (req, res) => { const t = tarefas.get(req.params.id); if (t) { console.info('[rpg-fila] parada pedida pela página:', t.tipo, t.estado, `${t.texto.length} letras`); parar(t); } res.json({ ok: !!t }); });
    router.post('/entregue/:id', (req, res) => { const t = tarefas.get(req.params.id); if (t) t.entregue = true; res.json({ ok: !!t }); });
    router.get('/pendente', (req, res) => {
        const minhas = [...tarefas.values()].filter(t => t.chat === req.query.chat && !t.entregue && t.estado !== 'erro').reverse();
        res.set('Cache-Control', 'no-store').json({
            resposta: resumo(minhas.find(t => !['quiet', 'resumo', 'impersonate'].includes(t.tipo))) || null,
            resumo: resumo(minhas.find(t => t.tipo === 'resumo')) || null,
        });
    });
}

module.exports = {
    continuacao, emendar, semCena, lerTexto, rodar, aquecer, esfriar,   // usados pelos testes
    init,
    exit: async () => { for (const t of tarefas.values()) parar(t); },
    info: { id: 'rpg-fila', name: 'RPG: respostas em segundo plano', description: 'Gera o texto no PC mesmo com a página fechada.' },
};
