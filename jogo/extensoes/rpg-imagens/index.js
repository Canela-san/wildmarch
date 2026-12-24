// Imagens da história: põe a imagem certa depois do parágrafo em que a cena acontece. Só na tela: o modelo não vê.
// A escolha (escolha.js) roda uma vez, quando a resposta chega, e fica guardada na própria mensagem (extra.rpgImgs),
// então nada muda de lugar depois. Para escolher de novo: /imagens (última resposta) ou /imagens tudo (chat inteiro).
// As imagens e a lista (galeria.json, vetores.json) vêm de retratos/exportar_galeria.py.

import { preparar, escolher, anotar, trechos } from './escolha.js';
import { primeiro } from '../rpg-estado/nomes.js';
import { fundo } from './fundo.js';

const PASTA = '/scripts/extensions/third-party/rpg-imagens';
const ctx = () => SillyTavern.getContext();
let galeria = []; let porId = new Map(); let avisou = false; let fila = Promise.resolve();

async function carregar() {
    try {
        galeria = preparar(await (await fetch(`${PASTA}/galeria.json`, { cache: 'no-cache' })).json());
    } catch (e) { console.warn('[rpg-imagens] sem galeria.json', e); galeria = []; }
    porId = new Map(galeria.map(g => [g.id, g]));
}

async function comparar(textos) {
    if (!textos.length) return [];
    try {
        const r = await fetch('/api/plugins/rpg-imagens/comparar', { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ textos }) });
        if (!r.ok) throw new Error(await r.text());
        return (await r.json()).notas;
    } catch (e) {
        if (!avisou) console.warn('[rpg-imagens] comparação de sentido fora do ar, usando só palavras', e);
        avisou = true; return [];
    }
}

const ficha = (chat, i) => { for (let k = i; k >= 0; k--) if (!chat[k].is_user && chat[k].extra?.rpg) return chat[k].extra.rpg; return null; };
function historia(chat, ate) {
    const h = { vistos: new Map(), grupos: new Map(), i: ate };
    for (let i = 0; i < ate; i++) if (chat[i].extra?.rpgImgs) anotar(h, chat[i].extra.rpgImgs, galeria, i);
    return h;
}

async function decidir(i, refazer = false) {
    const c = ctx(); const chat = c.chat; const m = chat[i];
    if (!galeria.length || !m || m.is_user || m.extra?.type || i === 0 || !m.mes?.trim()) return false;
    if (m.extra?.rpgImgs && !refazer) return false;
    const id = c.getCurrentChatId(); const texto = m.mes;
    const notas = await comparar(trechos(texto).narr.map(n => n.texto));
    if (ctx().getCurrentChatId() !== id || ctx().chat[i] !== m || m.mes !== texto) return false;
    const itens = escolher({ mes: texto, pergunta: /^\s*[([]+\s*OOC\b[^)\]]*[)\]]?\s*$/i.test(chat[i - 1]?.is_user ? chat[i - 1].mes : '') && !/\b(?:skip|ahead|later)\b/i.test(chat[i - 1].mes), estado: m.extra?.rpg, antes: ficha(chat, i - 1),
        pedido: chat[i - 1]?.is_user ? chat[i - 1].mes : '', anterior: chat.slice(0, i).findLast(x => !x.is_user)?.mes || '' }, galeria, historia(chat, i), notas);
    m.extra ??= {}; m.extra.rpgImgs = itens;
    const s = m.swipe_info?.[m.swipe_id ?? 0]; if (s) { s.extra ??= {}; s.extra.rpgImgs = itens; }
    return true;
}

/** Escolhe para as mensagens que ainda não têm escolha (uma de cada vez, na ordem). */
function atualizar(ids, refazer = false) {
    fila = fila.then(async () => {
        let mudou = false;
        if (refazer) for (const i of ids) if (ctx().chat[i]?.extra) delete ctx().chat[i].extra.rpgImgs;
        for (const i of ids) if (await decidir(i, refazer)) { mudou = true; desenhar(); }
        if (mudou) await ctx().saveChat();
    }).catch(e => console.error('[rpg-imagens]', e));
    return fila;
}
const faltam = () => ctx().chat.map((m, i) => i).filter(i => i > 0 && !ctx().chat[i].is_user && !ctx().chat[i].extra?.rpgImgs);

// Imagem ampliada em <dialog>: fica na camada de cima do navegador. No celular o SillyTavern põe altura zero e um
// transform na página, e um elemento "fixed" comum acabava centralizado no topo da tela, quase todo para fora.
function abrir(src, titulo) {
    const d = document.createElement('dialog');
    d.className = 'rpg-img-zoom';
    d.innerHTML = '<div class="rpg-img-area"><img alt=""></div><div class="rpg-img-pe"><span></span><button type="button">Fechar</button></div>';
    const img = d.querySelector('img'); const area = d.querySelector('.rpg-img-area');
    img.src = src; d.querySelector('span').textContent = titulo;
    d.addEventListener('close', () => d.remove());
    d.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (ev.target !== img) { d.close(); return; }
        // tocar na imagem aproxima no ponto tocado; tocar de novo volta ao tamanho da tela
        const r = img.getBoundingClientRect(); const x = (ev.clientX - r.left) / r.width; const y = (ev.clientY - r.top) / r.height;
        if (d.classList.toggle('perto')) { area.scrollLeft = x * img.offsetWidth - area.clientWidth / 2; area.scrollTop = y * img.offsetHeight - area.clientHeight / 2; }
    });
    document.body.append(d); d.showModal();
}

function figura(g) {
    const fig = document.createElement('figure');
    fig.className = `rpg-img rpg-img-${g.tipo}`;
    const img = document.createElement('img'); img.loading = 'lazy'; img.src = `${PASTA}/img/${g.arquivo}`; img.alt = g.titulo;
    const legenda = document.createElement('figcaption'); legenda.textContent = g.titulo;
    fig.append(img, legenda);
    fig.addEventListener('click', () => abrir(`${PASTA}/img/${g.grande || g.arquivo}`, g.titulo));
    return fig;
}

const limpo = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
function desenhar() {
    const chat = ctx().chat || [];
    document.querySelectorAll('#chat .mes').forEach(el => {
        const m = chat[Number(el.getAttribute('mesid'))];
        const itens = (m?.extra?.rpgImgs || []).map(x => ({ ...x, g: porId.get(x.id) })).filter(x => x.g);
        const corpo = el.querySelector('.mes_text'); if (!corpo) return;
        const chave = itens.map(x => `${x.id}@${x.par}`).join(',');
        const atuais = corpo.querySelectorAll('.rpg-imgs');
        if ([...atuais].map(a => a.dataset.chave).join(',') === chave || corpo.querySelector('textarea')) return;
        atuais.forEach(a => a.remove());
        const pars = String(m.mes).split(/\n\s*\n/);
        for (const x of itens) {
            const alvo = limpo(pars[x.par] || '').slice(0, 40);
            const p = alvo && [...corpo.children].find(f => limpo(f.textContent).startsWith(alvo));
            const caixa = document.createElement('div'); caixa.className = 'rpg-imgs'; caixa.dataset.chave = `${x.id}@${x.par}`;
            caixa.append(figura(x.g));
            // duas imagens seguidas no mesmo parágrafo ficam na ordem
            let depois = p || corpo.lastElementChild;
            while (depois?.nextElementSibling?.classList.contains('rpg-imgs')) depois = depois.nextElementSibling;
            if (depois) depois.after(caixa); else corpo.append(caixa);
        }
    });
}

// Fundo da tela: a paisagem de onde a história está (fundo.js). Uma camada nossa por cima do fundo do SillyTavern, que continua lá embaixo
// e volta quando nada combina ou quando você desliga nos Ajustes do RPG.
let pintado = '';
function pintarFundo() {
    const c = ctx(); const chat = c.chat || []; const quer = c.extensionSettings?.rpgAjustes?.fundo !== false && chat.length > 1; const e = quer ? ficha(chat, chat.length - 1) : null; const f = e ? fundo(e, galeria) : null;
    const chave = f ? `${f.g.id}|${f.escuro}` : ''; if (chave === pintado) return; pintado = chave;
    let d = document.getElementById('rpg-fundo'); if (!d) { d = document.createElement('div'); d.id = 'rpg-fundo'; d.setAttribute('aria-hidden', 'true'); (document.getElementById('bg1') || document.body.firstElementChild).after(d); }
    const velhas = [...d.children]; document.body.classList.toggle('rpg-com-fundo', !!f); const tirar = () => velhas.forEach(x => x.remove());
    if (!f) { velhas.forEach(x => { x.style.opacity = 0; }); setTimeout(tirar, 1600); return; }
    const src = `${PASTA}/img/${innerWidth < 700 ? f.g.arquivo : f.g.grande || f.g.arquivo}`; const nova = document.createElement('div'); nova.className = f.escuro ? 'rpg-fundo-noite' : ''; const im = new Image();
    im.onload = () => { if (pintado !== chave) return; nova.style.backgroundImage = `url("${src}")`; d.append(nova); void nova.offsetWidth; nova.style.opacity = 1; setTimeout(tirar, 1600); };
    im.onerror = () => { pintado = ''; document.body.classList.remove('rpg-com-fundo'); }; im.src = src;
}
let relogioFundo = null; const agendarFundo = () => { clearTimeout(relogioFundo); relogioFundo = setTimeout(pintarFundo, 500); };

// Para o diário: a lista, os endereços e a tela cheia.
window.rpgImagens = {
    ver: (id) => porId.get(id) || null, prontas: () => galeria.length, pequena: (g) => `${PASTA}/img/${g.arquivo}`, grande: (g) => `${PASTA}/img/${g.grande || g.arquivo}`, abrir: (g) => abrir(`${PASTA}/img/${g.grande || g.arquivo}`, g.titulo),
    /** O retrato que apresenta esta pessoa, se já foi gerado. */
    retrato: (nome) => galeria.find(g => g.tipo === 'npc' && !g.adulta && g.id === g.grupo && g.chaves.some(c => /^[A-Z]/.test(c) && primeiro(c) === primeiro(nome))) || null,
    /** Uma imagem de luta com esta criatura, se já foi gerada. */
    criatura: (nome) => { const n = String(nome).replace(/^The /, ''); return galeria.find(g => ['batalha', 'chefe'].includes(g.tipo) && !g.adulta && g.res?.some(r => r.test(n) || r.test(n.toLowerCase()))) || null; },
};

let agendado = null;
const agendar = () => { clearTimeout(agendado); agendado = setTimeout(desenhar, 150); };

jQuery(async () => {
    await carregar();
    const { eventSource, eventTypes: T, SlashCommandParser, SlashCommand } = ctx();
    eventSource.on(T.CHARACTER_MESSAGE_RENDERED, (id, tipo) => { if (tipo !== 'first_message') atualizar([Number(id)], ['swipe', 'continue', 'append', 'appendFinal'].includes(tipo)); agendar(); });
    eventSource.on(T.CHAT_CHANGED, () => { agendar(); setTimeout(() => { const f = faltam(); if (f.length) atualizar(f); }, 1200); });
    eventSource.on(T.MESSAGE_EDITED, (id) => { atualizar([Number(id)], true); });
    for (const ev of ['MESSAGE_UPDATED', 'MESSAGE_SWIPED', 'MESSAGE_DELETED', 'MORE_MESSAGES_LOADED']) if (T[ev]) eventSource.on(T[ev], agendar);
    for (const ev of ['CHAT_CHANGED', 'CHARACTER_MESSAGE_RENDERED', 'MESSAGE_SWIPED', 'MESSAGE_EDITED', 'MESSAGE_DELETED']) eventSource.on(T[ev], agendarFundo);
    document.addEventListener('rpg-tela', agendarFundo); agendarFundo();
    SlashCommandParser?.addCommandObject(SlashCommand.fromProps({
        name: 'imagens',
        callback: async (_a, v) => { await carregar(); const chat = ctx().chat; await atualizar(String(v).trim() === 'tudo' ? chat.map((_, i) => i) : [chat.findLastIndex(m => !m.is_user)], true); toastr.success('Imagens escolhidas de novo.'); return ''; },
        helpString: 'Escolhe de novo as imagens da última resposta. Com "tudo", do chat inteiro.',
    }));
    agendar();
});
