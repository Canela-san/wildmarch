// Quem é quem. "Old Mother Bortha" e "Bortha" são a mesma pessoa; "Captain Hesk" e "Captain Varrick" não.
import { TITULOS } from './regras.js';
const T = new Set(TITULOS);
const limpo = (s) => String(s ?? '').replace(/[*_`"“”]/g, '').replace(/\s+/g, ' ').trim();
// nome que é só uma descrição: "scarred woman" e "scarred man" são duas pessoas
const GENERICO = /\b(?:m[ae]n|wom[ae]n|boys?|girls?|guards?|merchants?|sailors?|soldiers?|priests?|strangers?|travell?ers?|child(?:ren)?|riders?|hunters?|elders?|clerks?|thie(?:f|ves)|drivers?|innkeepers?|monks?|nuns?|knights?|dwar(?:f|ves)|el(?:f|ves)|nephew|niece|daughter|son|wife|husband|brother|sister)$/;

/** Primeiro nome sem título, em minúsculas. */
export function primeiro(nome) {
    const p = limpo(nome).split(' ');
    while (p.length > 1 && T.has(p[0].toLowerCase().replace(/,$/, ''))) p.shift();
    return p[0].toLowerCase().replace(/^['’]+|[,'’]+$/g, '');
}
export function mesmaPessoa(a, b) {
    const x = limpo(a).toLowerCase().replace(/^the /, ''), y = limpo(b).toLowerCase().replace(/^the /, ''); if (!x || !y) return false;
    if (x === y) return true;
    // "the Captain" e "Captain Hesk": um deles é só o título
    if (T.has(x) || T.has(y)) return x.split(' ')[0] === y.split(' ')[0];
    if (/^\S+['’]s /.test(x) || /^\S+['’]s /.test(y) || (GENERICO.test(x) && GENERICO.test(y))) return false;
    return primeiro(a) === primeiro(b);
}
/** O nome está no texto? "Old Tam" procura "Tam"; nome curto ou comum procura inteiro. */
export function citado(nome, texto) {
    const p = primeiro(nome); const n = limpo(nome).split(' ').find(w => w.toLowerCase().replace(/[,'’]+$/, '') === p)?.replace(/[,'’]+$/, '') || nome;
    return n.length > 1 && new RegExp(`(?<![\\w'-])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`).test(String(texto));
}

const esc = (t) => String(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Primeiros nomes de quem está escrito no mundo (pessoas e companheiras), sem lugares nem palavras comuns. */
export function genteDoMundo(M, arcos = []) {
    const lugar = new Set(M.entradas.filter(x => x.y !== 'gente' && x.y !== 'quem').flatMap(x => x.k.map(k => k.toLowerCase())));
    const n = new Set(arcos.flatMap(a => a.chaves).filter(k => /^[A-Z][a-z]{2,}$/.test(k)));
    for (const x of M.entradas) if (x.y === 'gente' || x.y === 'quem') for (const k of x.k) if (/^[A-Z][a-z]{2,}$/.test(k) && !lugar.has(k.toLowerCase())) n.add(k);
    const tudo = M.entradas.map(x => x.x).join('\n'); return [...n].filter(k => !new RegExp(`\\b(?:the|at|in|into|near|outside|inside) ${esc(k)}\\b`).test(tudo));   // "at Moldehall", "the Pontiff": lugar e título não são nome de gente
}
/**
 * "I'm Pip", diz um menino que o modelo acabou de inventar, e Pip é uma mulher adulta desta história: nome de gente do mundo que não
 * estava no pedido nem na conversa é coincidência, e vira outro nome. op: { gente, sabe, f, m, usado(nome), sorte(texto), trocas }
 */
export function semHomonimos(texto, op) {
    let t = String(texto); const trocas = { ...(op.trocas || {}) };
    for (const [de, para] of Object.entries(trocas)) t = t.replace(new RegExp(`(?<![\\w'’-])${esc(de)}(?![\\w-])`, 'g'), para);
    for (const n of op.gente) {
        if (trocas[n] || op.sabe.includes(n) || op.usado?.(n)) continue;
        const re = new RegExp(`(?<![\\w'’-])${esc(n)}(?![\\w-])`, 'g'); const onde = [...t.matchAll(re)];
        if (!onde.length || !onde.some(m => /[a-z,]\s$/.test(t.slice(Math.max(0, m.index - 3), m.index)))) continue;   // só no começo de frase pode ser palavra comum
        const perto = onde.map(m => t.slice(Math.max(0, m.index - 160), m.index + 220)).join(' ');
        const conta = (r) => (perto.match(r) || []).length; const ele = conta(/\b(?:he|his|him|himself|boy|man|lad|father|dad|son|brother|husband|uncle|sir)\b/gi), ela = conta(/\b(?:she|her|hers|herself|girl|woman|lass|mother|daughter|sister|wife|aunt|lady)\b/gi);
        const saco = (ela > ele ? op.f : op.m).map(x => x.split(' ')[0]).filter((x, i, a) => a.indexOf(x) === i && !op.gente.includes(x) && !op.usado?.(x) && !citado(x, t)); if (!saco.length) continue;
        trocas[n] = saco[op.sorte(n) % saco.length]; t = t.replace(re, trocas[n]);
    }
    return { texto: t, trocas };
}
