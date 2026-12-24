// O que o diário mostra. Código puro, testado em mundo/testes/diario.mjs.
// Tudo sai do que já está escrito no chat: nada aqui lê o mundo nem as tramas, para o diário nunca entregar um segredo.
import { mesmaPessoa, primeiro, citado } from '../rpg-estado/nomes.js';

const RANK = '(?:EX|S\\+|SS|S|A|B|C|D|E|F)';
export const curto = (t, n) => { t = String(t).trim(); if (t.length <= n) return t; const c = t.slice(0, n - 1); return `${c.slice(0, Math.max(n * 0.6, c.lastIndexOf(' '))).replace(/[\s,;:.]+$/, '')}…`; };
export const limpar = (t) => String(t).replace(/\[Scene:[^\]]*\]/gi, ' ').replace(/[*_#]/g, '').replace(/\s+/g, ' ').trim();
const ehSistema = (p) => /^\s*\**\s*\[System\]/i.test(p);
const paragrafos = (mes) => String(mes).split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
export const narrados = (mes) => paragrafos(mes).filter(p => !ehSistema(p) && !/^\[|^\**\s*\[Scene:/i.test(p) && !/^what do you do\?$/i.test(limpar(p)));
/** As linhas das janelas do Sistema, uma por uma, sem os asteriscos. */
const linhasDoSistema = (mes) => paragrafos(mes).filter(ehSistema).flatMap(p => p.split('\n')).map(l => l.replace(/\*/g, '').replace(/^\s*\[System\]\s*/i, '').trim()).filter(Boolean);
const daCena = (mes) => { const m = String(mes).match(/\[Scene:\s*Day (\d+),\s*([^|\]]+)\|\s*([^|\]]+)/i); return m ? { dia: +m[1], hora: m[2].trim(), lugar: m[3].trim() } : null; };

/** Ficha de cada momento: percorre o chat uma vez e chama f(mensagem, índice, ficha até ali). */
function percorrer(chat, f) {
    let e = {};
    chat.forEach((m, i) => { if (!m.is_user) { const c = m.extra?.rpg || daCena(m.mes); if (c) e = { ...e, ...c }; } f(m, i, e); });
    return e;
}

/** As suas decisões, da mais nova para a mais velha: { i, texto, dia, hora, lugar, lv, hp, hpMax }. */
export function caminho(chat) {
    const l = [];
    percorrer(chat, (m, i, e) => {
        if (!m.is_user || m.extra?.rpgMarca || !limpar(m.mes)) return;
        l.push({ i, texto: curto(limpar(m.mes), 200), dia: e.dia ?? 1, hora: e.hora || '', lugar: e.lugar || '', lv: e.lv, hp: e.hp, hpMax: e.hpMax });
    });
    return l.reverse();
}

/** Quem ele já conheceu: { nome, junto, morto: { d, l } ou null, cenas, desde, visto, linhas, como }. Quem está com ele vem primeiro, depois os vistos há menos tempo. */
export function pessoas(chat) {
    const l = [];
    const fim = percorrer(chat, (m, i, e) => {
        if (m.is_user || !m.extra?.rpg) return;
        for (const n of e.com || []) {
            let p = l.find(x => mesmaPessoa(x.nome, n)); const onde = { i, dia: e.dia, hora: e.hora, lugar: e.lugar };
            if (!p) { p = { nome: n, cenas: 0, desde: onde, como: '' }; l.push(p); }
            if (n.split(' ').length > p.nome.split(' ').length) p.nome = n;
            p.cenas++; p.visto = onde;
            if (!p.como) { const t = narrados(m.mes).find(x => citado(n, x) && !/^["“]/.test(x)); if (t) p.como = curto(limpar(t), 230); }
        }
    });
    for (const p of l) { p.morto = (fim.mortos || []).find(x => mesmaPessoa(x.n, p.nome)) || null; p.junto = (fim.com || []).some(n => mesmaPessoa(n, p.nome)); p.linhas = Object.entries(fim.npcs || {}).find(([n]) => mesmaPessoa(n, p.nome))?.[1].linhas || []; }
    return l.sort((a, b) => b.junto - a.junto || b.visto.i - a.visto.i);
}

const GENTE = /\b(?:human|elf|elven|dwarf|dwarven|halfling|beastfolk|man|woman|girl|boy|child|merchant|villager|traveler|guard captain|female|male)\b/i;
const COISA = /\b(?:mana|trap|item|chest|artifact|flower|herb|plant|location|area|magic|poison|aura|presence|dungeon|gate|barrier|ward|quest|structure|object|unknown)\b/i;
const singular = (n) => n.replace(/\bSwarm$/, '').trim().replace(/\w+$/, (p) => (/(?:ss|us|is)$/i.test(p) || p.length < 4 ? p : /ves$/i.test(p) ? p.replace(/ves$/i, 'f') : /ies$/i.test(p) ? p.replace(/ies$/i, 'y') : p.replace(/s$/i, ''))).trim();
const quantos = (l) => Math.min(30, Number(l.match(/\bx\s*(\d+)\b/i)?.[1] || l.match(/^(\d+)\s+[A-Z]/)?.[1]) || 1);

/** As criaturas que ele encontrou: { nome, lvMin, lvMax, mortes, skills: { nome: rank }, i }. `achar(texto)` devolve o nome do bestiário, ou null. */
export function criaturas(chat, achar = () => null) {
    const l = new Map();
    const pega = (bruto, i) => { const limpo = singular(bruto.replace(/\([^)]*\)|\bLv\.?\s*\d+.*$|\bx\s*\d+.*$|^\d+\s+|^(?:the|a|an)\s+/gi, '').replace(/[,;:.!]+.*$/, '').trim()); const nome = achar(bruto) || limpo; if (!nome || nome.length > 40 || !/^[A-Z]/.test(nome)) return null; const k = nome.toLowerCase(); if (!l.has(k)) l.set(k, { nome, lvMin: 0, lvMax: 0, mortes: 0, skills: {}, i }); const c = l.get(k); c.i = i; return c; };
    const nivel = (c, n) => { if (!n) return; c.lvMin = c.lvMin ? Math.min(c.lvMin, n) : n; c.lvMax = Math.max(c.lvMax, n); };
    chat.forEach((m, i) => {
        if (m.is_user) return; let atual = null;
        for (const t of linhasDoSistema(m.mes)) {
            const d = t.match(/^(?:Detected|Scan|Appraisal|Target|Enemy)\s*:\s*(.+)/i);
            if (d) { atual = null; const cabeca = d[1].split(/\.\s|\|/)[0]; if (GENTE.test(cabeca) && !achar(cabeca) || COISA.test(cabeca) && !achar(cabeca)) continue; atual = pega(cabeca, i); if (atual) nivel(atual, Number(t.match(/\bLv\.?\s*(\d+)/i)?.[1])); }
            if (atual && /\bskills?\b[^:]*:/i.test(t)) for (const s of t.slice(t.search(/\bskills?\b[^:]*:/i)).matchAll(new RegExp(`([A-Z][\\w'’-]*(?: (?:of|the|[A-Z][\\w'’-]*))*) ?\\((${RANK})\\)`, 'g'))) atual.skills[s[1]] = s[2];
            const morte = t.match(/^(?:You (?:have )?)?(.+?)\s+(?:was |were |has been |have been )?(?:killed|slain|defeated|dies|died|destroyed)\b/i);
            if (morte && !/quest|skill/i.test(morte[1]) && !(GENTE.test(morte[1]) && !achar(morte[1]))) { const c = pega(morte[1], i); if (c) { c.mortes += quantos(t.slice(0, morte[0].length)); nivel(c, Number(morte[1].match(/\bLv\.?\s*(\d+)/i)?.[1])); } }
        }
    });
    return [...l.values()].sort((a, b) => b.i - a.i || b.mortes - a.mortes);
}

/** As imagens que já saíram na história, da mais nova para a mais velha, sem repetir: { id, i, dia, lugar }. */
export function album(chat) {
    const v = new Map(); percorrer(chat, (m, i, e) => { for (const x of m.extra?.rpgImgs || []) { v.delete(x.id); v.set(x.id, { id: x.id, i, dia: e.dia, lugar: e.lugar }); } });
    return [...v.values()].reverse();
}

/** "há 3 horas", "há 2 dias", ou '' se não der para saber. */
export function faz(quando, agora = Date.now()) {
    const t = typeof quando === 'number' ? quando : Date.parse(quando); if (!t) return ''; const min = Math.round((agora - t) / 60000);
    if (min < 1) return 'agora'; if (min < 60) return `há ${min} min`; const h = Math.round(min / 60); if (h < 24) return `há ${h} hora${h > 1 ? 's' : ''}`; const d = Math.round(h / 24); return `há ${d} dia${d > 1 ? 's' : ''}`;
}
/** Para quem volta depois de horas: onde está, o que fez por último, como a cena acabou e o que está em aberto. */
export function recapitular(chat, cronica = '') {
    const e = percorrer(chat, () => {}); const ult = chat.findLast(m => !m.is_user); const meu = chat.findLast(m => m.is_user && limpar(m.mes));
    const fim = ult ? narrados(ult.mes).slice(-2).map(limpar).join(' ') : '';
    return { quando: chat.at(-1)?.send_date, dia: e.dia, hora: e.hora, lugar: e.lugar, com: e.com || [], lv: e.lv, hp: e.hp, hpMax: e.hpMax, condicoes: e.condicoes || [],
        missoes: (e.missoes || []).filter(q => !q.feita).slice(-3).map(q => ({ nome: q.nome, obj: q.obj })), fez: meu ? curto(limpar(meu.mes), 170) : '', fim: fim.length > 420 ? `…${fim.slice(fim.indexOf(' ', fim.length - 410))}` : fim,
        antes: String(cronica).split('\n').filter(l => /^\s*[-•*]\s+\S/.test(l)).slice(-3).map(l => limpar(l.replace(/^\s*[-•*]\s+/, ''))) };
}
export { primeiro };
