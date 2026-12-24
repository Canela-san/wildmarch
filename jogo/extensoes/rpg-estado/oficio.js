// O que ele fabrica com as skills de veneno e de seda, e por quanto vende. O código decide quantidade, custo e preço; o modelo só narra.
// Só age quando a mensagem dele fala nisso: nas outras respostas não acrescenta nada ao prompt. Testes: mundo/testes/oficio.mjs
import { RANKS } from './regras.js';
import * as EF from './efeitos.js';
import { contar, guardarItem, tirarItem } from './linhas.js';

const idx = (r) => Math.max(0, RANKS.indexOf(r));
const FAZER = /\b(?:brew\w*|mak(?:e|ing)|craft\w*|prepar\w*|distil\w*|bottl(?:e|ing)|extract\w*|milk\w*|mix\w*|produc\w*|weav\w*|spin(?:ning)?|sew\w*|concentrat\w*|refin\w*|fabric(?:o|ar)|fa[çc]o|fazer|engarraf\w*|extrai\w*|destil\w*|te[çc]o|tecer)\b/i;
const VIDRO = /\b(?:vials?|flasks?|bottles?|jars?|doses?|potions?|antidotes?|antivenoms?|salves?|balms?|draughts?|tonics?|reagents?|ingredients?|extracts?|powders?|drops|medicines?|remed(?:y|ies)|repellents?|sedatives?|venoms?|poisons?|toxins?|venenos?|po[çc](?:ão|ões|ao|oes)|reagentes?|rem[ée]dios?)\b/i;
const PANO = /\b(?:cloth|silk|shawls?|ribbons?|gowns?|dress(?:es)?|shirts?|scar(?:f|ves)|thread|rope|bandages?|fabric|tecidos?|pano|seda|roupas?|xale|fitas?)\b/i;
const NUM = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, um: 1, uma: 1, dois: 2, duas: 2, 'três': 3, quatro: 4, cinco: 5 };
// tipo de veneno -> [frasco de veneno, que nenhuma loja honesta compra; remédio ou reagente que sai do mesmo veneno, bem diluído]
const BENS = {
    poison: ['vial of wasting venom', 'flask of rat bane'], paralysis: ['vial of paralytic venom', 'numbing salve'], acid: ['vial of corrosive venom', 'flask of etching reagent'], sear: ['vial of blister venom', 'vial of cautery oil'],
    cold: ['vial of frost venom', 'cooling salve'], bleeding: ['vial of bleeding venom', 'vial of thinning drops'], blind: ['vial of dream venom', 'vial of dream reagent'], panic: ['vial of panic venom', 'flask of beast repellent'],
    rage: ['vial of berserk venom', 'draught of courage'], sleep: ['vial of sleep venom', 'sleeping draught'], hush: ['vial of hush venom', 'throat salve'], truth: ['vial of truth venom', 'vial of loose-tongue drops'], fever: ['vial of fever venom', 'draught of vigor'], hollow: ['vial of hollow venom', 'flask of ward-dampening reagent'],
};
const SEDA = { F: ['silk ribbon', 6], E: ['silk shawl', 25], D: ['yard of fine silk', 100], C: ['silk gown', 800], B: ['blade-proof silk shirt', 2500], A: ['silk sail', 7000], S: ['bolt of royal silk', 30000], 'S+': ['bolt of royal silk', 30000] };
const VALE = { F: 20, E: 60, D: 200, C: 600, B: 2000, A: 7000, S: 30000, 'S+': 30000 }; const POR_DIA = { F: 1, E: 2, D: 3, C: 5, B: 8, A: 12, S: 20, 'S+': 20 };
const limpa = (n) => contar(n).n.toLowerCase().replace(/\s*\([^)]*\)\s*$/, '').replace(/^(?:the|my|some|your)\s+/, '').trim();
const TODOS = Object.values(BENS).flat(); const rankDe = (n) => String(n).match(/\((S\+|[SABCDEF])\)/)?.[1] || 'F';
export const ilegal = (n) => /\bvenom\b/i.test(n) && !/anti/i.test(n) || /\bgland\b/i.test(n) && false;

/** Preço justo de uma unidade, em cobre, ou null para o que este arquivo não conhece. Quem vende sempre a mesma coisa enche o mercado. */
export function preco(nome, e) {
    const n = limpa(nome), r = rankDe(contar(nome).n); let v = null; const seda = Object.values(SEDA).find(([s]) => s === n);
    if (seda) v = seda[1]; else if (/\bantidote\b/.test(n)) v = VALE[r] * 1.5; else if (TODOS.includes(n)) v = VALE[r] * (ilegal(n) ? 2.5 : 1); else if (/\b(?:venom|poison|silk|scent) (?:glands?|sacs?)\b/.test(n)) v = 15;
    if (v === null) return null; const x = e?.vendas?.[n]; const cheio = x ? Math.max(0, x.n - Math.max(0, (e.dia || 1) - x.d)) : 0; return Math.max(1, Math.round(v * Math.max(0.4, 1 - 0.1 * cheio)));
}
/** "I brew three sleeping draughts to sell": o que sai, quanto custa de MP, ou o motivo de não dar. null = ele não pediu isso. */
export function fazer(e, pedido, tabela, sorte = 0) {
    const p = String(pedido || '').replace(/\(?\s*OOC\b[\s\S]*/i, '').replace(/["“][^"”]*["”]/g, ' '); if (!FAZER.test(p) || e.luta || /\?\s*$/.test(p.trim()) || /\b(?:don't|do not|won't|not going to|used? to|if I)\b/i.test(p)) return null;
    const forca = (k) => idx(k.rank) * 2 + (EF.faz(k, tabela) ? 1 : 0); const maior = (l) => l.sort((a, b) => forca(b) - forca(a))[0];
    const querPano = PANO.test(p) && !VIDRO.test(p.replace(PANO, ' ')); if (!querPano && !VIDRO.test(p)) return null;
    const k = maior(e.skills.filter(s => (querPano ? EF.faz(s, tabela) === 'teia' || s.nome === 'Silk Weaving' || s.nome === 'Web Shot' && idx(s.rank) >= idx('C') : EF.faz(s, tabela) === 'veneno' || EF.ingrediente(s.nome, 'veneno', tabela)))); if (!k) return null;
    const mestre = !!EF.faz(k, tabela); const feitos = e.oficio?.d === e.dia ? e.oficio.n : 0; const cabe = (querPano ? 1 + (mestre && idx(k.rank) >= idx('D') ? 1 : 0) : mestre ? POR_DIA[k.rank] : 1) - feitos; const custo = querPano ? 8 : 6;
    if (cabe <= 0) return { nada: `{{user}} has made all that ${k.nome} (${k.rank}) can give in one day; the next bottle has to wait for tomorrow` }; if (e.mp < custo) return { nada: `{{user}} has too little mana left to make anything with ${k.nome}` };
    const dito = p.match(new RegExp(`\\b(\\d+|${Object.keys(NUM).join('|')})\\s+(?:[\\w-]+\\s+){0,3}?(?:${VIDRO.source.slice(2, -2)}|${PANO.source.slice(2, -2)})`, 'i'))?.[1]; const quer = dito ? NUM[dito.toLowerCase()] || +dito : /\b(?:some|as many|all|several|few|to sell|vender)\b/i.test(p) ? 99 : 1;
    const q = Math.max(1, Math.min(cabe, quer || 1, Math.floor(e.mp / custo)));
    if (querPano) return { nome: SEDA[k.rank][0], q, mp: q * custo, skill: k.nome };
    const sabe = EF.tiposDaSkill(k, tabela).filter(t => BENS[t]); const pediu = EF.tiposPedidos(p).filter(t => BENS[t]); const pelo = Object.entries(BENS).find(([, l]) => l.some(n => p.toLowerCase().includes(n.split(' of ').at(-1))))?.[0]; const t = pelo || pediu[0] || sabe[sorte % Math.max(1, sabe.length)] || 'poison';
    if (!mestre && !sabe.includes(t)) return { nada: `${k.nome} alone cannot make that; it only gives ${EF.nomesDosTipos(sabe)}` };
    const novo = !sabe.includes(t); const r = novo ? RANKS[Math.max(0, idx(k.rank) - 1)] : mestre ? EF.rankDoTipo(k, t) : k.rank;
    if (/\b(?:antidotes?|antivenoms?|ant[íi]dotos?)\b/i.test(p)) return !mestre || idx(k.rank) < idx('E') ? { nada: `antidotes need a Poison Maker of rank E or better` } : { nome: `vial of antidote (${r})`, q, mp: q * custo, skill: k.nome };
    const remedio = /\b(?:potions?|salves?|balms?|draughts?|tonics?|reagents?|ingredients?|powders?|drops|medicines?|remed(?:y|ies)|repellents?|sedatives?|po[çc]\S*|reagentes?|rem[ée]dios?|legal|honest|harmless|shops?|apothecary)\b/i.test(p) || pelo && BENS[pelo][1] && p.toLowerCase().includes(BENS[pelo][1].split(' of ').at(-1));
    return { nome: `${BENS[t][remedio ? 1 : 0]} (${r})`, q, mp: q * custo, skill: k.nome, ...(novo ? { novo: t } : {}) };
}
/** Ele quer vender: os preços justos do que tem na bolsa. null se não pediu ou não tem nada disso. */
export function vender(e, pedido) {
    const p = String(pedido || '').replace(/["“][^"”]*["”]/g, ' '); if (e.luta || !/\b(?:sell(?:ing)?|trade|for sale|find a buyer|vend(?:o|er)|negoci\w+)\b/i.test(p)) return null;
    const tem = e.itens.map(i => ({ i, n: limpa(i), q: contar(i).q, v: preco(i, e) })).filter(x => x.v !== null); if (!tem.length) return null;
    const citou = tem.filter(x => x.n.split(/\W+/).some(w => w.length > 4 && new RegExp(`\\b${w.slice(0, -1)}`, 'i').test(p))); return (citou.length ? citou : tem).slice(0, 5);
}
/** "Item sold: numbing salve (E) x2. +3 silver.": tira da bolsa, corrige o preço que fugiu da conta e devolve { linha, cobre }, ou null se não é coisa daqui. */
export function fechar(e, linha, lerDinheiro, dinheiro) {
    const m = String(linha).match(/^Items?\s*sold\s*[:\-–]\s*(.+)$/i); if (!m) return null; const txt = m[1].replace(/[\s.,;(]*(?:for|\+)\s*\d.*$/i, '').replace(/[.\s]+$/, '');
    const a = contar(txt), n = limpa(txt); const z = e.itens.find(i => limpa(i) === n) || e.itens.find(i => preco(i) !== null && (limpa(i).includes(n) || n.includes(limpa(i)))); if (!z || preco(z, e) === null) return null;
    const tem = contar(z), q = Math.min(tem.q, /\b(?:all|every)\b/i.test(txt) ? tem.q : a.q), justo = preco(z, e) * q, dito = lerDinheiro(m[1].slice(txt.length)) || 0; const cobre = !dito ? justo : dito > justo * 1.3 ? Math.round(justo * 1.25) : dito;
    e.itens = tirarItem(e.itens, `${tem.n} x${q}`); const k = limpa(z), v = (e.vendas ||= {})[k]; e.vendas[k] = { n: (v ? Math.max(0, v.n - Math.max(0, e.dia - v.d)) : 0) + q, d: e.dia };
    return { linha: `Item sold: ${tem.n}${q > 1 ? ` x${q}` : ''}. +${dinheiro(cobre)}.`, cobre };
}
/** As frases para o modelo, só nas respostas em que ele fabrica ou vende. */
export function notas(e, pedido, tabela, dinheiro, sorte) {
    const linhas = []; const f = fazer(e, pedido, tabela, sorte);
    if (f?.nada) linhas.push(`${f.nada}. Say so in one plain sentence.`);
    else if (f) linhas.push(`{{user}} makes ${f.q > 1 ? `${f.q} x ` : ''}${f.nome} with ${f.skill}, already decided: show the work of his hands, the smell and the color of it, and what could go wrong with it later. The engine writes the item and the mana; do not write System lines for them.`);
    const v = vender(e, pedido);
    if (v) linhas.push(`Fair prices for what {{user}} has to sell: ${v.map(x => `${x.i}, ${dinheiro(x.v)}${x.q > 1 ? ' each' : ''}`).join('; ')}. Haggling moves a price by a quarter at most.${v.some(x => ilegal(x.n)) ? ' Venom is not sold openly: an honest shop refuses it and remembers his face; only a fence or an alchemist\'s back door pays that.' : ''} When a deal closes write **[System] Item sold: NAME xN. +PRICE.**`);
    return { linhas, oficio: f && !f.nada ? f : null };
}
/** Depois da resposta: o que ele fez entra na bolsa, o MP sai, e o dia conta. Devolve a linha do Sistema. */
export function guardar(e, f) { guardarItem(e.itens, f.q > 1 ? `${f.nome} x${f.q}` : f.nome); e.oficio = { d: e.dia, n: (e.oficio?.d === e.dia ? e.oficio.n : 0) + f.q }; return `Item obtained: ${f.nome}${f.q > 1 ? ` x${f.q}` : ''}. MP -${f.mp}.`; }

// ---------------------------------------------------------------- comprar: o que entra na bolsa e o que sai do dinheiro
const PRECO = String.raw`(\d[\d,]*\s*(?:gold|silver|copper)\b(?:(?:\s*,\s*|\s+and\s+|\s+)\d[\d,]*\s*(?:gold|silver|copper)\b)*)`;
const NAO_VAI_NA_BOLSA = /\b(?:rooms?|bed|lodging|nights?|meals?|stew|ale|beers?|mugs?|drinks?|wine|passage|fare|ride|informations?|services?|bath|entry|entrance|toll|stabling|repairs?|healing|treatment|lessons?|training|round)\b(?!\s+(?:potion|salve|draught|skin))/i;
/** "Item purchased: healing potion. -30 silver.", "You bought a rope for 5 copper.", "Item obtained: lantern. -2 silver.": { nome, preco } ou null. */
export function comprou(linha, jogador, lerDinheiro) {
    const eu = `(?:you|player|${String(jogador).split(' ')[0].replace(/[^\p{L}]/gu, '')})`; const t = String(linha).trim(); let m;
    if (!(m = t.match(/^(?:Items?\s*|New item\s*)?(?:purchased?|bought)\s*[:\-–]\s*(.+)$/i)) && !(m = t.match(new RegExp(`^${eu}\\s+(?:have\\s+|has\\s+)?(?:bought|purchased?|buys?)\\s+(.+)$`, 'i'))) && !(m = t.match(/^(?:New )?Items?\s*(?:obtained|acquired|gained|received)\s*[:\-–]\s*(.+?[\s.,;(]*[-−–]\s*\d[\d,]*\s*(?:gold|silver|copper)\b.*)$/i))) return null;
    const c = m[1].match(new RegExp(`^(.*?)[\\s.,;(]*(?:\\bfor\\b|\\bcost(?:s|ing)?\\b|\\bat\\b|[-−–:]|(?<=\\())\\s*${PRECO}`, 'i')); const nome = (c ? c[1] : m[1].replace(/\.\s.*$/, '')).replace(/[\s.,;(]+$/, '').replace(/^(?:the|an?)\s+/i, '').trim();
    return nome && nome.length < 70 ? { nome, preco: c ? lerDinheiro(c[2]) : null, bolsa: !NAO_VAI_NA_BOLSA.test(nome) } : null;
}
/** Ele quer comprar: o modelo precisa saber quanto há na bolsa, senão vende uma poção de 30 pratas a quem tem 5. */
export const querComprar = (pedido) => /\b(?:buy|purchase|order|rent|hire|pay (?:him|her|them|for|the)|spend|compr(?:o|ar|e)|alug(?:o|ar|ue)|pag(?:o|ar))\b/i.test(String(pedido || '').replace(/["“][^"”]*["”]/g, ' '));
