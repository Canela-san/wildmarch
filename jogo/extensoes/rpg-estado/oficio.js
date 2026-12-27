// O que ele fabrica com as skills de veneno e de seda, e por quanto vende. O código decide quantidade, custo e preço; o modelo só narra.
// Só age quando a mensagem dele fala nisso: nas outras respostas não acrescenta nada ao prompt. Testes: mundo/testes/oficio.mjs
import { RANKS } from './regras.js';
import * as EF from './efeitos.js';
import * as MT from './mente.js';
import { contar, guardarItem, tirarItem } from './linhas.js';
import { precoDoTrofeu } from './chefe.js';

const idx = (r) => Math.max(0, RANKS.indexOf(r));
const FAZER = /\b(?:brew\w*|mak(?:e|ing)|craft\w*|prepar\w*|distil\w*|bottl(?:e|ing)|extract\w*|milk\w*|mix\w*|produc\w*|weav\w*|spin(?:ning)?|sew\w*|concentrat\w*|refin\w*|fabric(?:o|ar)|fa[çc]o|fazer|engarraf\w*|extrai\w*|destil\w*|te[çc]o|tecer)\b/i;
const VIDRO = /\b(?:vials?|flasks?|bottles?|jars?|doses?|potions?|antidotes?|antivenoms?|salves?|balms?|draughts?|tonics?|reagents?|ingredients?|extracts?|powders?|drops|medicines?|remed(?:y|ies)|repellents?|sedatives?|venoms?|poisons?|toxins?|venenos?|po[çc](?:ão|ões|ao|oes)|reagentes?|rem[ée]dios?)\b/i;
const PANO = /\b(?:bowstrings?|veils?|aprons?|cloth|silk|shawls?|ribbons?|gowns?|dress(?:es)?|shirts?|scar(?:f|ves)|thread|rope|bandages?|fabric|tecidos?|pano|seda|roupas?|xale|fitas?)\b/i;
const NUM = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, um: 1, uma: 1, dois: 2, duas: 2, 'três': 3, quatro: 4, cinco: 5 };
// tipo de veneno -> [frasco de veneno, que nenhuma loja honesta compra; remédio ou reagente que sai do mesmo veneno, bem diluído]
const BENS = {
    poison: ['vial of wasting venom', 'flask of rat bane'], paralysis: ['vial of paralytic venom', 'numbing salve'], acid: ['vial of corrosive venom', 'flask of etching reagent'], sear: ['vial of blister venom', 'vial of cautery oil'],
    cold: ['vial of frost venom', 'cooling salve'], bleeding: ['vial of bleeding venom', 'vial of thinning drops'], blind: ['vial of dream venom', 'vial of dream reagent'], panic: ['vial of panic venom', 'flask of beast repellent'],
    rage: ['vial of berserk venom', 'draught of courage'], sleep: ['vial of sleep venom', 'sleeping draught'], hush: ['vial of hush venom', 'throat salve'], truth: ['vial of truth venom', 'vial of loose-tongue drops'], fever: ['vial of fever venom', 'draught of vigor'], hollow: ['vial of hollow venom', 'flask of ward-dampening reagent'],
};
const SEDA = { F: ['silk ribbon', 6], E: ['silk shawl', 25], D: ['yard of fine silk', 100], C: ['silk gown', 800], B: ['blade-proof silk shirt', 2500], A: ['silk sail', 7000], S: ['bolt of royal silk', 30000], 'S+': ['bolt of royal silk', 30000] };
// o que mais dá para tecer, do rank em diante: [nome, rank, cobre, a palavra que ele usa]. Sem palavra nenhuma, sai a peça de sempre (SEDA)
const TEAR = [["spool of surgeon's silk", 'D', 80, /\b(?:surgeon\w*|surgical|sutures?|stitching)\b/i], ['silk bowstring', 'D', 60, /\bbowstrings?\b/i], ['silk veil', 'C', 350, /\bveils?\b/i], ['fireproof silk apron', 'C', 900, /\baprons?\b|\bfire-?proof\b/i],
    ['silk ribbon', 'F', 6, /\bribbons?\b/i], ['silk shawl', 'E', 25, /\bshawls?\b/i], ['yard of fine silk', 'D', 100, /\byards?\b/i], ['silk gown', 'C', 800, /\b(?:gowns?|dress(?:es)?)\b/i], ['blade-proof silk shirt', 'B', 2500, /\bblade-?proof\b/i]];
const LUCRO = /\b(?:lucrativ\w*|profitabl\w*|valuable|expensive|worth (?:the )?most|best[- ](?:paid|price\w*|selling)|sells? (?:for )?(?:the )?(?:most|best|highest)|highest price|most money|rend\w* mais|mais car\w+)\b/i;
const VALE = { F: 20, E: 60, D: 200, C: 600, B: 2000, A: 7000, S: 30000, 'S+': 30000 }; const POR_DIA = { F: 1, E: 2, D: 3, C: 5, B: 8, A: 12, S: 20, 'S+': 20 };
const limpa = (n) => contar(n).n.toLowerCase().replace(/\s*\([^)]*\)\s*$/, '').replace(/^(?:the|my|some|your)\s+/, '').trim();
const TODOS = Object.values(BENS).flat(); const rankDe = (n) => String(n).match(/\((S\+|[SABCDEF])\)/)?.[1] || 'F';
export const ilegal = (n) => /\bvenom\b/i.test(n) && !/anti/i.test(n) || /\bgland\b/i.test(n) && false;

/** Preço justo de uma unidade, em cobre, ou null para o que este arquivo não conhece. Quem vende sempre a mesma coisa enche o mercado. */
export function preco(nome, e) {
    const premio = precoDoTrofeu(nome); if (premio) return premio;
    const n = limpa(nome), r = rankDe(contar(nome).n); let v = null; const seda = Object.values(SEDA).find(([s]) => s === n) || TEAR.map(([s, , c]) => [s, c]).find(([s]) => s === n);
    if (seda) v = seda[1]; else if (/\bantidote\b/.test(n)) v = VALE[r] * 1.5; else if (TODOS.includes(n)) v = VALE[r] * (ilegal(n) ? 2.5 : 1); else if (/\b(?:venom|poison|silk|scent) (?:glands?|sacs?)\b/.test(n)) v = 15;
    if (v === null) return null; const x = e?.vendas?.[n]; const cheio = x ? Math.max(0, x.n - Math.max(0, (e.dia || 1) - x.d)) : 0; return Math.max(1, Math.round(v * Math.max(0.4, 1 - 0.1 * cheio)));
}
/** "I brew three sleeping draughts to sell": o que sai, quanto custa de MP, ou o motivo de não dar. null = ele não pediu isso.
 *  Pano e frasco no mesmo dia: { ..., mais: o pano }. O mp do primeiro já é a soma dos dois. */
export function fazer(e, pedido, tabela, sorte = 0) {
    const p = String(pedido || '').replace(/\(?\s*OOC\b[\s\S]*/i, '').replace(/["“][^"”]*["”]/g, ' ').replace(/\b(?:ask\w*|learn\w*|want to know|find out|perguntar?|pergunto)\b[^.!?]*/gi, ' '); if (!FAZER.test(p) || e.luta || /\?\s*$/.test(p.trim()) || /\b(?:don't|do not|won't|not going to|used? to|if I)\b/i.test(p)) return null;
    const soVidro = p.replace(new RegExp(PANO.source, 'gi'), ' '); const vidro = VIDRO.test(soVidro), pano = PANO.test(p); if (!vidro && !pano) return null;
    if (!vidro) return tecer(e, p, tabela); const f = destilar(e, p, tabela, sorte);
    const tece = pano && /\b(?:weav\w*|spin(?:ning)?|sew\w*|te[çc]\w*)\b|\b(?:mak\w*|craft\w*|produc\w*|fa[çc]o)\b[^.,;]{0,40}\b(?:silk|seda)\b/i.test(p) ? tecer(e, p, tabela, f?.mp || 0) : null;
    if (!tece || tece.nada) return f || tece; if (!f || f.nada) return tece; return { ...f, mp: f.mp + tece.mp, mais: tece };
}
const forca = (tabela) => (k) => idx(k.rank) * 2 + (EF.faz(k, tabela) ? 1 : 0); const maior = (l, tabela) => l.sort((a, b) => forca(tabela)(b) - forca(tabela)(a))[0]; const hoje = (e, c) => (e.oficio?.d === e.dia ? e.oficio[c] || 0 : 0);
const NUMERO = Object.keys(NUM).join('|'); const quantas = (p, re, cabe) => { const dito = p.match(new RegExp(`\\b(\\d+|${NUMERO})\\s+(?:[\\w-]+\\s+){0,5}?(?:${re.source.slice(2, -2)})`, 'i'))?.[1]; const quer = dito ? NUM[dito.toLowerCase()] || +dito : /\b(?:some|as many|all|several|few|to sell|vender)\b/i.test(p) ? 99 : 1; return Math.max(1, Math.min(cabe, quer || 1)); };
/** Pano de seda: a peça que ele disse, a que paga mais hoje, ou a de sempre do rank. */
function tecer(e, p, tabela, gasto = 0) {
    const k = maior(e.skills.filter(s => EF.faz(s, tabela) === 'teia' || s.nome === 'Silk Weaving' || s.nome === 'Web Shot' && idx(s.rank) >= idx('C')), tabela); if (!k) return null;
    const cabe = 1 + (EF.faz(k, tabela) && idx(k.rank) >= idx('D') ? 1 : 0) - hoje(e, 's'), custo = 8, mp = e.mp - gasto;
    if (cabe <= 0) return { nada: `{{user}} has woven all that ${k.nome} (${k.rank}) can give in one day; the next piece has to wait for tomorrow` }; if (mp < custo) return { nada: `{{user}} has too little mana left to weave anything with ${k.nome}` };
    const sei = TEAR.filter(([, r]) => idx(k.rank) >= idx(r)); const nome = sei.find(([, , , re]) => re.test(p))?.[0] || (LUCRO.test(p) ? [...sei].sort((a, b) => preco(b[0], e) - preco(a[0], e))[0][0] : SEDA[k.rank][0]);
    const q = Math.min(quantas(p, /\b(?:pieces?|bolts?|cloths?|silks?|veils?|aprons?|gowns?|dress(?:es)?|shawls?|ribbons?|yards?|spools?|bowstrings?|shirts?|bandages?|tecidos?|pe[çc]as?)\b/, cabe), Math.floor(mp / custo)); return { nome, q, mp: q * custo, skill: k.nome, pano: true };
}
function destilar(e, p, tabela, sorte) {
    const k = maior(e.skills.filter(s => EF.faz(s, tabela) === 'veneno' || EF.ingrediente(s.nome, 'veneno', tabela)), tabela); if (!k) return null;
    const mestre = !!EF.faz(k, tabela); const cabe = (mestre ? POR_DIA[k.rank] : 1) - hoje(e, 'n'), custo = 6;
    if (cabe <= 0) return { nada: `{{user}} has made all that ${k.nome} (${k.rank}) can give in one day; the next bottle has to wait for tomorrow` }; if (e.mp < custo) return { nada: `{{user}} has too little mana left to make anything with ${k.nome}` };
    const q = Math.min(quantas(p, VIDRO, cabe), Math.floor(e.mp / custo));
    const sabe = EF.tiposDaSkill(k, tabela).filter(t => BENS[t]); const pediu = EF.tiposPedidos(p).filter(t => BENS[t]); const pelo = Object.entries(BENS).find(([, l]) => l.some(n => p.toLowerCase().includes(n.split(' of ').at(-1))))?.[0];
    const vende = LUCRO.test(p) && !pediu.length ? [...sabe].sort((a, b) => preco(`${BENS[b][1]} (${EF.rankDoTipo(k, b)})`, e) - preco(`${BENS[a][1]} (${EF.rankDoTipo(k, a)})`, e))[0] : null; const t = pelo || pediu[0] || vende || sabe[sorte % Math.max(1, sabe.length)] || 'poison';
    if (!mestre && !sabe.includes(t)) return { nada: `${k.nome} alone cannot make that; it only gives ${EF.nomesDosTipos(sabe)}` };
    const novo = !sabe.includes(t); const r = novo ? RANKS[Math.max(0, idx(k.rank) - 1)] : mestre ? EF.rankDoTipo(k, t) : k.rank;
    if (/\b(?:antidotes?|antivenoms?|ant[íi]dotos?)\b/i.test(p)) return !mestre || idx(k.rank) < idx('E') ? { nada: `antidotes need a Poison Maker of rank E or better` } : { nome: `vial of antidote (${r})`, q, mp: q * custo, skill: k.nome };
    const remedio = !!vende || /\b(?:potions?|salves?|balms?|draughts?|tonics?|reagents?|ingredients?|powders?|drops|medicines?|remed(?:y|ies)|repellents?|sedatives?|po[çc]\S*|reagentes?|rem[ée]dios?|legal|honest|harmless|shops?|apothecary)\b/i.test(p) || pelo && BENS[pelo][1] && p.toLowerCase().includes(BENS[pelo][1].split(' of ').at(-1));
    return { nome: `${BENS[t][remedio ? 1 : 0]} (${r})`, q, mp: q * custo, skill: k.nome, ...(novo ? { novo: t } : {}) };
}
// quanto rende o que se tira de bicho ou se acha por aí, em cobre, vendido numa loja comum
const GERAL = [[/\b(?:dire|giant|shadow|frost|winter|glow\w*)\b.*\b(?:pelt|hide|fur|skin)s?\b/i, 250], [/\b(?:bear|owlbear|drake|wyvern|lynx)\b.*\b(?:pelt|hide|fur|skin|scale)s?\b/i, 300], [/\b(?:hare|rabbit|rat|squirrel)\b.*\b(?:pelt|fur|skin|hide|tail)s?\b/i, 6], [/\b(?:pelts?|hides?|furs?)\b/i, 60],
    [/\b(?:fangs?|claws?|teeth|tooth|tusks?|horns?|antlers?|stingers?|mandibles?)\b/i, 20], [/\bfeathers?\b/i, 4], [/\b(?:scales?|shells?|carapaces?|chitin)\b/i, 30], [/\b(?:cores?|mana stones?|crystals?)\b/i, 200], [/\b(?:gems?|gemstones?|ruby|rubies|sapphires?|emeralds?|pearls?|diamonds?)\b/i, 800], [/\b(?:herbs?|roots?|mushrooms?|moss|flowers?|berr(?:y|ies))\b/i, 8],
    [/\b(?:rings?|necklaces?|bracelets?|brooch(?:es)?|pendants?|earrings?|amulets?)\b/i, 150], [/\bpotions?\b/i, 1500], [/\b(?:daggers?|knife|knives|short ?bow|spears?|clubs?|hatchets?)\b/i, 60], [/\b(?:swords?|axes?|maces?|long ?bows?|crossbows?|hammers?|shields?)\b/i, 300], [/\b(?:chain ?mail|breastplates?|plate armou?r)\b/i, 1200], [/\b(?:leather armou?r|boots|cloaks?|helmets?|gloves|jerkins?)\b/i, 80]];
/** Preço por alto do que a tabela de frascos e sedas não conhece. null = não dá para saber. */
export function porAlto(nome) {
    const n = limpa(nome), g = GERAL.find(([r]) => r.test(n)); if (!g) return null; const r = contar(nome).n.match(/\((?:Rank )?(S\+|S|A|B|C|D|E|F)\)/)?.[1];
    return Math.max(1, Math.round(g[1] * (r ? VALE[r] / VALE.F : 1) * (/\b(?:rusty|old|broken|torn|cracked|cheap|worn|crude|chipped|ragged)\b/i.test(n) ? 0.35 : 1) * (/\b(?:enchanted|rune\w*|magic\w*)\b/i.test(n) ? 8 : /\bgold(?:en)?\b/i.test(n) ? 6 : /\bsilver\b/i.test(n) ? 2 : 1)));
}
// ---- a arma dele: do que é feita diz quanto ajuda. Ferro é o normal (1); a melhor da bolsa vale
const ARMAS = /\b(?:daggers?|knife|knives|swords?|blades?|rapiers?|sabers?|axes?|hatchets?|spears?|halberds?|maces?|hammers?|bows?|crossbows?|staff|stiletto|dirk|scythe|whip|claws? of|gauntlets?)\b/i;
const FEITA = [[/\b(?:mith?ril|mythril|adamant\w*|orichalc\w*|star[- ]?(?:metal|iron)|dragon\w*|legendary)\b/i, 5], [/\b(?:rune\w*|enchant\w*|magic\w*|spell\w*|artifact)\b/i, 4], [/\b(?:master\w*|dwarven|dwarf-made|fang|mandible|chitin|spinneret|stinger|talon|black steel|royal)\b/i, 3], [/\b(?:steel|fine|well-made|balanced|silver\w*|tempered)\b/i, 2]];
export const ehArma = (n) => ARMAS.test(limpa(n)) && !/\b(?:toy|broken|snapped|sheath|scabbard|oil)\b/i.test(n);
export const qualidade = (n) => Math.max(1, FEITA.find(([re]) => re.test(n))?.[1] || 1, idx(contar(n).n.match(/\((?:Rank )?(S\+|S|A|B|C|D|E|F)\)/)?.[1] || 'F') + 1);
const DE_ATIRAR = /\bthrowing\b/i;   // faca de arremesso é outra conta (facas)
/** A melhor arma da bolsa: { n, q, veneno }. q 1 = ferro comum, não muda nada. */
export function arma(e) { const l = (e.itens || []).filter(n => ehArma(n) && !DE_ATIRAR.test(n)).map(n => ({ n: contar(n).n, q: qualidade(n), veneno: /\b(?:venom\w*|groov\w*|fluted|channel\w*|envenom\w*)\b/i.test(n) })).sort((a, b) => b.q - a.q || b.veneno - a.veneno); return l[0] || null; }
const VESTE = /\b(?:armou?r|jerkin|breastplate|cuirass|brigandine|gambeson|hauberk|chain ?(?:mail|shirt)|(?:scale|plate|ring) ?mail|coat of plates|blade-proof (?:\w+ )?shirt)\b/i, PESADA = /\b(?:chain|plates?|scale mail|ring ?mail|mail|breastplate|cuirass|hauberk|iron|full)\b/i;
export const ehArmadura = (n) => VESTE.test(limpa(n)) && !/\b(?:torn|ruined|broken|toy|polish|oil|stand|straps?)\b/i.test(n);
/** A melhor armadura da bolsa: { n, q, pesada, corte }. corte: quanto do golpe ela tira. A leve não atrapalha; a pesada segura mais e faz barulho. */
export function armadura(e) { const l = (e.itens || []).filter(ehArmadura).map(n => { const q = qualidade(n), pesada = PESADA.test(limpa(n)) && !/\blight\b/i.test(n); return { n: contar(n).n, q, pesada, corte: Math.min(pesada ? 0.35 : 0.24, q * (pesada ? 0.07 : 0.04)) }; }).sort((a, b) => b.corte - a.corte || a.pesada - b.pesada); return l[0] || null; }
/** Ele atira facas que tem: { item, preso, chance, linha } ou null. Presa num fio de seda, a faca volta para a mão. */
export function facas(e, pedido, tabela) {
    const p = String(pedido || '').replace(/["“][^"”]*["”]/g, ' '); if (!/\b(?:throw\w*|toss\w*|hurl\w*|fling\w*|flick\w*|arremess\w*|lan[çc]\w*|atir\w*)\b[^.!?]{0,60}\b(?:kni(?:fe|ves)|daggers?|facas?|adagas?)\b/i.test(p)) return null;
    const item = (e.itens || []).filter(n => ehArma(n) && DE_ATIRAR.test(n)).sort((a, b) => qualidade(b) - qualidade(a))[0]; if (!item) return null; const c = contar(item);
    const fio = /\b(?:silk|thread|string|line|webs?|seda|fio|teia)\b/i.test(p) && (e.skills || []).some(k => EF.faz(k, tabela) === 'teia' || /web|silk/i.test(k.nome)); const doce = /\b(?:venom\w*|poison\w*|coat\w*|dipped|veneno)\b/i.test(p);
    return { item: c.n, preso: fio, chance: 0.03 + 0.01 * qualidade(item) + (doce ? 0.02 : 0) + (fio ? 0.01 : 0), linha: `He fights from a distance with his throwing knives (${c.q} in the belt${c.q === 1 ? ', the last one' : ''}): the enemy has to cross open ground to reach him, and it shows.${fio ? ' Each knife trails a silk thread, so it comes back to his hand, or drags what it bit.' : ' Knives that miss are somewhere in the dark behind it.'}` };
}
// ---- encomendar: o que decide a peça é o material, o que a trata e a cabeça de quem bate o martelo. O código diz o nome, o preço e o prazo; o modelo só negocia
const COMPRA = /\b(?:buy(?:ing)?|purchase|commission\w*|order|forge|(?:make|craft) me|(?:to|he|she|will|you|bran) (?:make|craft)s?|trade|swap|exchange|(?:have|get) (?:\w+ ){0,6}made|compr\w+|encomend\w+|forj\w+|troc\w+)\b/i;
const OBRA = /\b(?:best|finest|greatest|master-?(?:piece|work)|hero(?:'s|es)?|legend\w*|incredible|better than (?:any\w*|everything)|never (?:made|forged)|work of (?:a|his) li(?:fe|ves)|melhor|incr[íi]vel|obra-prima)\b/i;
const METAL = /\b(?:star iron|cold iron|moon silver|black iron|dwarven steel|rare (?:metals?|minerals?|ores?)|minerals?|min[ée]rios?|minerais)\b/i, REAGENTE = /\b(?:reagents?|quench\w*|etching|cautery oil|flux|chemicals?|salts|reagentes?)\b/i, DOBRA = new Set(['plant', 'mood', 'trance', 'charm']);
const dobra = (e, pedido, tabela) => MT.usadas(e, pedido, tabela).filter(x => DOBRA.has(x.a)).sort((a, b) => idx(b.r) - idx(a.r))[0];
const partes = (e, re) => (e.itens || []).map(i => contar(i).n).filter(i => re.test(i) && !ehArma(i) && !ehArmadura(i)); const chefao = (n) => /\btrophy\)|\b(?:mother|queen|king|lord|royal|crown|heart)\b/i.test(n);
const soNome = (n) => n.replace(/\s*\([^)]*\)\s*$/, '').trim();
/** A faca que sai da forja: { nome, r, prata, dias, falta }. */
export function obra(e, pedido, tabela, resistiu) {
    const p = String(pedido || ''); const parte = partes(e, /\b(?:fangs?|mandibles?|stingers?|talons?|claws?|horns?|chitin|spinnerets?)\b/i).sort((a, b) => /fang|mandible|horn/i.test(b) - /fang|mandible|horn/i.test(a) || chefao(b) - chefao(a))[0]; const metalMeu = partes(e, METAL)[0], metal = metalMeu || METAL.test(p), meu = partes(e, REAGENTE)[0], reag = meu || REAGENTE.test(p), cabeca = !resistiu && dobra(e, pedido, tabela), foco = cabeca && idx(cabeca.r) >= idx('D');
    const pontos = (parte ? 1 : 0) + (metal ? 1 : 0) + (reag ? 1 : 0) + (foco ? 1 : 0); const r = pontos >= 4 ? 'C' : pontos >= 2 ? 'D' : 'E'; const oque = p.replace(/\bthrowing (?:kni(?:fe|ves)|daggers?)\b/gi, ' ').match(/\b(daggers?|kni(?:fe|ves)|swords?|spears?|axes?|bows?)\b/i)?.[1].toLowerCase().replace(/^knives$/, 'knife').replace(/s$/, '') || 'dagger';
    const nome = `${parte ? `${soNome(parte).replace(/ of (?:a |the )?(.+)$/, '').replace(/^royal /, '')} ${oque}` : `${metal ? 'star iron' : 'tempered steel'} ${oque}`}${/dagger|knife/.test(oque) ? ' with a venom groove' : ''} (${r})`;
    const trabalho = (foco ? 6 : 12) * (/sword|axe|spear/.test(oque) ? 2 : 1), prata = trabalho + (metal && !metalMeu ? 15 : 0) + (reag && !meu ? 5 : 0);
    return { nome, r, prata, trabalho, metal: metal && !metalMeu ? 15 : 0, reag: reag && !meu ? 5 : 0, meu, metalMeu, parte, foco, dias: foco ? 1 : 2, falta: [!parte && 'the part of a boss', !metal && 'a rare metal (star iron, 15 silver)', !reag && 'something to quench and etch it (reagents, 5 silver, or his own)', !foco && 'a smith who thinks of nothing else until it is done'].filter(Boolean) };
}
/** A armadura leve, de couro e seda: { nome, r, prata, dias }. */
export function couro(e, pedido, tabela, resistiu) {
    const teia = (e.skills || []).filter(k => EF.faz(k, tabela) === 'teia' || k.nome === 'Silk Weaving').sort((a, b) => idx(b.rank) - idx(a.rank))[0]; const bobina = partes(e, /\bsilk\b/i).filter(i => /\b(?:coils?|bolt|nest|mother|royal)\b/i.test(i))[0] || partes(e, /\bspinnerets?\b/i)[0]; const foco = !resistiu && dobra(e, pedido, tabela);
    const pontos = (bobina ? 1 : 0) + (teia && idx(teia.rank) >= idx('D') ? 1 : 0) + (foco ? 0.5 : 0); const r = pontos >= 2 ? 'D' : pontos >= 1 ? 'E' : 'F'; return { nome: pontos ? `${bobina ? 'nest-silk' : 'silk-lined'} leather armor (${r})` : 'leather jerkin', r, prata: pontos ? (foco ? 8 : 12) : 4, dias: 1, bobina, teia };
}
const DO_JEITO = (n, q) => `write **[System] Item obtained: ${n}.** and **[System] -${q} silver.**`;
/** Ele vai atrás de arma, armadura ou facas: { texto, encomenda } com os preços, e o nome que a peça deve ter na bolsa para contar. */
export function encomenda(e, pedido, tabela = {}, resistiu = false) {
    const p = String(pedido || '').replace(/["“]([^"”]*)["”]/g, ' $1 '); if (e.luta || !COMPRA.test(p)) return null; const linhas = [], pede = [];
    const facaDeAtirar = /\bthrowing (?:kni(?:fe|ves)|daggers?)\b|\bfacas? de (?:arremesso|atirar)\b/i.test(p); const semFacas = p.replace(/\bthrowing (?:kni(?:fe|ves)|daggers?)\b/gi, ' ');
    if (ARMAS.test(semFacas) && !/\b(?:buy|sell|trade)\b[^.]{0,20}\b(?:my|old) \w*\s?(?:dagger|knife|sword)\b/i.test(semFacas)) {
        const a = arma(e), o = obra(e, p, tabela, resistiu);
        if (OBRA.test(p) || o.foco || METAL.test(p)) {
            linhas.push(`{{user}} wants a weapon beyond what this smith has ever made. What the piece will be is already decided by what goes into it: ${o.nome}. It costs ${o.prata} silver in all: ${o.trabalho} for the work${o.foco ? ' (half of what it is worth: he has come to see it as an investment in this man)' : ''}${o.metal ? `, ${o.metal} for the rare metal, which is sold in this town` : ''}${o.reag ? `, ${o.reag} for the reagents` : ''}${o.meu ? `; for quenching and etching he uses {{user}}'s own ${o.meu}` : ''}${o.parte ? `; the ${soNome(o.parte)} becomes the blade` : ''}. ${o.foco ? 'The idea that he planted holds the smith: he sends the apprentice home, bars the door, forgets food and sleep and talks to the metal; it is ready the next morning, his hands are burned, and he does not want to let go of it.' : 'It takes two days.'}${o.falta.length ? ` It would be better still with: ${o.falta.join('; ')}; a proud smith says so.` : ''} The smith asks for the money first. If the money is short, he names what is missing or a job that covers it.`); pede.push({ o: 'arma', n: o.nome, p: o.prata, dias: o.dias, usa: [o.parte, o.metalMeu, o.meu].filter(Boolean) });
        } else {
            const dele = partes(e, /\b(?:fangs?|mandibles?|stingers?|talons?|claws?|horns?|spinnerets?|chitin|trophy)\b/i);
            linhas.push(`{{user}} wants a weapon. What such work costs from a good smith, for a dagger (a sword is three times that): iron 2 silver, tempered steel 8 silver, one made from the part of a boss that he brings himself 12 silver for the work, a rune cut into any of them 2 gold more and rarely done outside a big city.${dele.length ? ` He carries what a smith would want to work with: ${dele.join(', ')}.` : ''}${a ? ` He has now: ${a.n}; the smith may take it in part payment for a few coppers.` : ''} If he cannot pay it all, the smith names what is missing or a job that would cover it. If the deal closes and the piece is in his hand, write its line with what it is made of in the name, like this: **[System] Item obtained: tempered steel dagger.** or **[System] Item obtained: spider-fang dagger with a venom groove (E).** and **[System] -8 silver.** Work of this kind takes a smith from an afternoon to two days.`);
        }
    }
    if (/\b(?:armou?r|jerkin|breastplate|brigandine|gambeson|chain ?(?:mail|shirt)|armadura)\b/i.test(p)) { const c = couro(e, p, tabela, resistiu); linhas.push(`{{user}} wants armor. The light one that can be made for him here, already decided: ${c.nome}, ${c.prata} silver, ready the next day: boiled leather cut close, quiet, nothing on the shoulders or the knees${c.bobina || c.teia ? `, lined with ${c.bobina ? `the ${soNome(c.bobina)} that he brings` : 'his own silk'}, which stops an edge better than iron rings` : ''}. A chain shirt costs 25 silver, holds more, and is heard at thirty steps.`); pede.push({ o: 'armadura', n: c.nome, p: c.prata, dias: c.dias, usa: [c.bobina].filter(Boolean) }); }
    if (facaDeAtirar) linhas.push(`Throwing knives are sold here ready made: a belt of six for 3 silver, plain steel, balanced. When he pays: **[System] Item bought: steel throwing knives x6. -3 silver.**`);
    if (!linhas.length) return null; if (pede.length) linhas.push(`Work that is ordered is paid now and collected when it is ready. If time passes inside this reply and he collects it, ${pede.map(x => DO_JEITO(x.n, x.p)).join(' and ')} If he only orders and pays, write the price line alone (**[System] -${pede.reduce((t, x) => t + x.p, 0)} silver.**) and no item line: the engine keeps the order.`);
    return { texto: linhas.join(' '), facas: facaDeAtirar, pedidos: pede.map(x => ({ o: x.o, n: x.n, p: x.p, usa: x.usa, d: e.dia + x.dias, l: String(e.lugar || '').split(',')[0], r: e.regiao })) };
}
const doTipo = (x) => (x.o === 'arma' ? ehArma : ehArmadura);
/** Depois da resposta: a encomenda paga fica anotada; a que chegou à mão dele sai da lista. */
export function anotar(e, antes, pedidos, prosa, pagou) {
    const novos = (e.itens || []).filter(i => !(antes.itens || []).includes(i)); const chegou = (x) => novos.some(i => doTipo(x)(i) && !DE_ATIRAR.test(i)); const nega = /\b(?:shakes? his head|refus\w*|not enough|come back when you have)\b/i.test(prosa);
    const fechou = nega ? [] : (pedidos || []).filter(x => pagou || chegou(x)); const soma = (l, n) => l.reduce((t, i) => t + (contar(i).n === n ? contar(i).q : 0), 0);
    for (const n of fechou.flatMap(x => x.usa || [])) {   // a presa, a seda e o reagente ficam com quem vai fazer a peça: uma unidade de cada, mesmo que o modelo tenha tirado todas ou nenhuma
        const tinha = soma(antes.itens || [], n); if (!tinha || soma(e.itens, n) === tinha - 1) continue; e.itens = e.itens.filter(i => contar(i).n !== n); if (tinha > 1) guardarItem(e.itens, tinha > 2 ? `${n} x${tinha - 1}` : n);
    }
    const l = [...(e.encomendas || []).filter(x => !chegou(x)), ...(pagou && !nega ? (pedidos || []).filter(x => !chegou(x)) : [])]; const ultimo = new Map(l.map(x => [x.o, x])); if (ultimo.size) e.encomendas = [...ultimo.values()]; else delete e.encomendas;
}
/** O que ele já pagou e ainda não buscou. */
export function prontas(e, pedido) {
    const l = (e.encomendas || []).filter(x => !x.r || x.r === e.regiao); if (!l.length || !/\b(?:smith\w*|forge|bran|tanner\w*|tam|collect|pick up|fetch|order\w*|ready|dagger|blade|knife|armou?r|ferreir\w*|forja|busc\w*|encomenda)\b/i.test(String(pedido || ''))) return '';
    return l.map(x => (e.dia >= x.d ? `Already paid by {{user}} and ready to collect: ${x.n}. If he goes for it in this reply it is put into his hands, shown and tried: **[System] Item obtained: ${x.n}.** Nothing more is owed for it.` : `Already paid by {{user}} and still being made: ${x.n}; it is ready on the morning of day ${x.d}, not before.${x.d === e.dia + 1 && /\b(?:sleep|rest|night|morning|tomorrow|dawn|wait|next day|dorm\w*|amanh\w*)\b/i.test(pedido) ? ` If the night passes in this reply and he goes for it, it is put into his hands: **[System] Item obtained: ${x.n}.** Nothing more is owed for it.` : ''}`)).join(' ');
}
// ---- o que cura condição, e o que se paga por isso numa cidade pequena
const REMEDIOS = [
    [/\bantidotes?\b/i, 'vial of antidote (E)', 120, /\b(?:poison\w*|venom\w*|toxi\w*|paraly\w*|numb\w*|hallucinat\w*)\b/i, 'poison, venom, numb limbs'], [/\b(?:burn|cooling) salves?\b/i, 'burn salve', 100, /\b(?:burn\w*|scald\w*|sear\w*|blister\w*|scorch\w*|acid\w*)\b/i, 'burns and acid'],
    [/\bwarming (?:draught|potion)s?\b/i, 'warming draught', 100, /\b(?:frost\w*|froz\w*|chill\w*|hypotherm\w*|cold)\b/i, 'frostbite and chill'], [/\bclotting powders?\b/i, 'clotting powder', 150, /\b(?:bleed\w*|blood loss|deep cut|gash\w*|lacerat\w*|puncture\w*|torn|slash\w*|cut\b)/i, 'bleeding and open cuts'],
    [/\bclear-?head(?:ed)? (?:draught|potion|drops)s?\b/i, 'clear-head draught', 200, /\b(?:concuss\w*|daz\w*|confus\w*|dizz\w*|stun\w*|blind\w*|headache|terrif\w*|frighten\w*|charm\w*|hypnoti\w*|nightmare\w*|madness)\b/i, 'concussion, fear, a mind that is not his own'],
    [/\bpurging tonics?\b/i, 'purging tonic', 250, /\b(?:fever\w*|diseas\w*|infect\w*|sick\w*|nause\w*|parasit\w*|rot\w*|cough|blight\w*|corrupt\w*|wither\w*)\b/i, 'fever, infection, rot and corruption'], [/\bbone-?knit (?:draught|potion)s?\b/i, 'bone-knit draught', 800, /\b(?:broken|fractur\w*|cracked|dislocat\w*|sprain\w*|ribs?)\b/i, 'broken bones, by morning'],
    [/\bpanaceas?\b/i, 'vial of panacea', 2500, /./, 'everything the body can suffer, except a curse or a lost limb'],
];
export const ehRemedio = (n) => REMEDIOS.some(([re]) => re.test(n));
export const ehSeda = (n) => /\bsilk\b/i.test(n) && !ehArmadura(n) && !ehArma(n) && !/\b(?:coils?|raw|nest|mother|royal)\b/i.test(n);
export const ehFrasco = (n) => /\b(?:oil|reagent|salve|vials?|bottles?|flask|antidotes?|draughts?|tonic|tincture|venom|poison)\b/i.test(n) && !ehArma(n) && !/\b(?:healing|health|mana) potion\b/i.test(n);
const NAO_CURA = /\b(?:curse\w*|captive|wanted|brand\w*|collar\w*|debt|missing|lost|severed|oath|pact|starv\w*|exhaust\w*)\b/i;
/** Ele usa um remédio que tem: { item, some } (some: as condições que ele fecha), ou null. */
export function remedio(e, pedido) {
    const p = semFala(pedido); if (!/\b(?:drink|use|take|swallow|apply|rub|pour|smear|gulp|down|spread|bebo|uso|tomo|passo|aplico)\b/i.test(p)) return null;
    for (const [re, , , cura] of REMEDIOS) { if (!re.test(p)) continue; const item = (e.itens || []).find(i => re.test(i)); const some = (e.condicoes || []).filter(c => cura.test(c) && !NAO_CURA.test(c)); if (item && some.length) return { item: contar(item).n, some }; }
    return null;
}
export const notaDoRemedio = (x) => (x ? `The ${soNome(x.item)} works, already decided: ${x.some.join(' and ')} ${x.some.length > 1 ? 'are' : 'is'} gone before this reply ends. Show the taste, the sting and the relief; the engine takes the bottle and writes the line.` : '');
/** Ele quer comprar remédio: a lista, com preço e o que cada um cura. */
export function balcao(e, pedido, dinheiro) {
    const p = semFala(pedido); if (e.luta || !querComprar(p) || !/\b(?:potions?|draughts?|salves?|antidotes?|remed(?:y|ies)|medicines?|tonics?|cures?|powders?|po[çc]\S*|rem[ée]dios?|ant[íi]dotos?)\b/i.test(p)) return ''; const so = REMEDIOS.filter(([re]) => re.test(p)); const vende = so.length ? so : REMEDIOS; const faz = (e.skills || []).some(k => k.nome === 'Poison Maker' || k.faz === 'veneno');
    return `What a herbalist or healer here sells against conditions, at the usual price: ${vende.map(([, n, c, , t]) => `${n}, ${dinheiro(c)} (${t})`).join('; ')}; healing potion, 30 silver. One dose closes the condition it is made for. Use exactly these names in the line: **[System] Item bought: NAME xN. -PRICE.**${faz && !so.length ? ' A good herbalist also notices that {{user}} could brew his own antidotes, and says so.' : ''}`;
}
const semFala = (t) => String(t || '').replace(/\(?\s*OOC\b[\s\S]*/i, '').replace(/["“][^"”]*["”]/g, ' ');
const cita = (n, p) => n.split(/\W+/).some(w => w.length > 3 && !/^(?:iron|rough|leather|silver|small|with|from)$/.test(w) && new RegExp(`\\b${w.replace(/(?:es|s)$/, '')}`, 'i').test(p));
/** Ele disse que isto não está à venda: "the two fangs stay with me", "I keep the fangs", "not for sale". */
const GUARDA = /\b(?:not for sale|not selling|(?:do not|don't|won't|will not|never) sell|stays? with me|I(?: will|'ll)? keep|n[ãa]o (?:vendo|est[áã]o? [àa] venda)|fic(?:a|am) comigo)\b/i;
export function naoVende(pedido, nome) {
    const n = contar(String(nome).replace(/^Items?\s*sold\s*[:\-–]\s*/i, '').replace(/[\s.,;(]*(?:for|\+)\s*\d.*$/i, '')).n.replace(/\s*\([^)]*\)/g, ''); const fim = n.replace(/ of .*$/, '').split(/\s+/).at(-1)?.replace(/s$/, ''); if (!fim || fim.length < 3) return false;
    return semFala(pedido).split(/(?<=[.!?;])\s+/).some(f => GUARDA.test(f) && new RegExp(`\\b${fim.replace(/[^\w]/g, '')}`, 'i').test(f));
}
/** Ele quer vender: os preços justos do que tem na bolsa. null se não pediu ou não tem nada disso. */
export function vender(e, pedido) {
    const p = String(pedido || '').replace(/["“][^"”]*["”]/g, ' '); if (e.luta || !/\b(?:sell(?:ing)?|trade|for sale|find a buyer|vend(?:o|er)|negoci\w+)\b/i.test(p)) return null;
    const tudo = e.itens.filter(i => !naoVende(pedido, i)).map(i => ({ i, n: limpa(i), q: contar(i).q, v: preco(i, e) ?? porAlto(i), certo: preco(i, e) !== null })).filter(x => x.v !== null); const tem = tudo.filter(x => x.certo || cita(x.n, p)); if (!tem.length) return null;
    const citou = tem.filter(x => cita(x.n, p) || ehFrasco(x.i) && /\b(?:bottles?|vials?|flasks?|brews?|alchem\w*|reagents?|remed(?:y|ies))\b/i.test(p) || ehSeda(x.i) && /\bsilks?\b/i.test(p)); return (citou.length ? citou : tem).slice(0, 5);
}
/** "Item sold: numbing salve (E) x2. +3 silver.": tira da bolsa, corrige o preço que fugiu da conta e devolve { linha, cobre }, ou null se não é coisa daqui. */
export function fechar(e, linha, lerDinheiro, dinheiro, teto = 1.25) {   // teto: até onde a barganha leva o preço; com a mente do comprador na mão, vai mais longe
    const m = String(linha).match(/^Items?\s*sold\s*[:\-–]\s*(.+)$/i); if (!m) return null; const txt = m[1].replace(/[\s.,;(]*(?:for|\+)\s*\d.*$/i, '').replace(/[.\s]+$/, '');
    const a = contar(txt), n = limpa(txt); const z = e.itens.find(i => limpa(i) === n) || e.itens.find(i => preco(i) !== null && (limpa(i).includes(n) || n.includes(limpa(i)))); if (!z || preco(z, e) === null) return null;
    const tem = contar(z), q = Math.min(tem.q, /\b(?:all|every)\b/i.test(txt) ? tem.q : a.q), justo = preco(z, e) * q, dito = lerDinheiro(m[1].slice(txt.length)) || 0; const cobre = !dito ? justo : dito > justo * (teto + 0.05) ? Math.round(justo * teto) : dito;
    e.itens = tirarItem(e.itens, `${tem.n} x${q}`); const k = limpa(z), v = (e.vendas ||= {})[k]; e.vendas[k] = { n: (v ? Math.max(0, v.n - Math.max(0, e.dia - v.d)) : 0) + q, d: e.dia };
    return { linha: `Item sold: ${tem.n}${q > 1 ? ` x${q}` : ''}. +${dinheiro(cobre)}.`, cobre };
}
/** As frases para o modelo, só nas respostas em que ele fabrica ou vende. */
const BUSCA = /\b(?:collect|pick (?:it |them )?up|fetch|busc\w*|pegar)\b/i;
export function notas(e, pedido, tabela, dinheiro, sorte, resistiu) {   // resistiu: ele tentou mexer na cabeça de quem compra ou forja, e não pegou
    const linhas = []; const f = fazer(e, pedido, tabela, sorte), cabeca = !resistiu && dobra(e, pedido, tabela);
    if (f?.nada) linhas.push(`${f.nada}. Say so in one plain sentence.`);
    else if (f) linhas.push(`{{user}} makes ${[f, f.mais].filter(Boolean).map(x => `${x.q > 1 ? `${x.q} x ` : ''}${x.nome} with ${x.skill}`).join(' and ')}, already decided: show the work of his hands, the smell and the color of it, and what could go wrong with it later. The engine writes the item and the mana; do not write System lines for them.`);
    if (f?.mais?.nada) linhas.push(`${f.mais.nada}.`);
    const enc = encomenda(e, pedido, tabela, resistiu); const pronta = prontas(e, pedido); if (pronta) linhas.push(pronta); const novas = (enc?.pedidos || []).filter(x => !(e.encomendas || []).some(y => y.o === x.o)); const pede = enc && !(pronta && BUSCA.test(pedido)) && (enc.pedidos.length ? novas.length : !pronta || enc.facas); if (pede) linhas.push(enc.texto); const loja = balcao(e, pedido, dinheiro); if (loja) linhas.push(loja);
    const v = vender(e, pedido);
    if (v) linhas.push(`Fair prices for what {{user}} has to sell: ${v.map(x => `${x.i}, ${dinheiro(x.v)}${x.q > 1 ? ' each' : ''}`).join('; ')}. ${cabeca ? `{{user}} is working on the buyer's mind while they talk: if it takes hold, the price moves by half in his favor and the buyer is pleased with himself; if it does not, not by a coin.` : 'Haggling moves a price by a quarter at most.'}${v.some(x => ilegal(x.n)) ? ' Venom is not sold openly: an honest shop refuses it and remembers his face; only a fence or an alchemist\'s back door pays that.' : ''} ${v.some(x => precoDoTrofeu(x.i)) ? ' A boss trophy is the talk of the room: a village shop cannot pay for it; a guild house, a collector or a master armorer can, and the armorer may offer one good piece of gear made from it instead of coin.' : ''} When a deal closes write **[System] Item sold: NAME xN. +PRICE.**`);
    return { linhas, oficio: f && !f.nada ? f : null, encomenda: pede && novas.length ? novas : null };
}
/** Depois da resposta: o que ele fez entra na bolsa, o MP sai, e o dia conta. Devolve as linhas do Sistema. */
export function guardar(e, f) { const c = e.oficio?.d === e.dia ? e.oficio : { d: e.dia, n: 0 }; const l = [{ ...f, mp: f.mp - (f.mais?.mp || 0) }, f.mais].filter(Boolean); for (const x of l) { guardarItem(e.itens, x.q > 1 ? `${x.nome} x${x.q}` : x.nome); c[x.pano ? 's' : 'n'] = (c[x.pano ? 's' : 'n'] || 0) + x.q; } e.oficio = c; return l.map(x => `Item obtained: ${x.nome}${x.q > 1 ? ` x${x.q}` : ''}. MP -${x.mp}.`); }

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

// ---------------------------------------------------------------- o negócio que o modelo contou e não anunciou
const PALAVRA = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, 'twenty-five': 25, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const VALOR = new RegExp(`\\b(\\d+|${Object.keys(PALAVRA).sort((a, b) => b.length - a.length).join('|')})[\\s-]+(copper|silver|gold)s?\\b`, 'gi');
const emCobre = (m) => (Number(m[1]) || PALAVRA[m[1].toLowerCase()]) * { copper: 1, silver: 100, gold: 10000 }[m[2].toLowerCase()];
const PAGOU_A_ELE = /\b(?:drops?|counts?|presses|slides?|hands?|tosses|puts|pours|pushes|gives|passes|flicks|sets|lays|throws|shoves)\b[^.!?]{0,60}\b(?:coins?|coppers?|silvers?|gold|them|pouch|purse|payment)\b[^.!?]{0,50}\b(?:your|you)\b|\b(?:drops?|counts?|presses|slides?|tosses|pours|pushes)\b[^.!?]{0,20}\binto your (?:\w+ )?(?:palm|hand)\b[^.!?]{0,40}\b(?:coins?|coppers?|silvers?|gold)\b|\byou (?:\w+ )?(?:take|pocket|accept|collect|count|scoop up) (?:the |his |her |their )?(?:\w+ )?(?:coins?|coppers?|silvers?|money|payment|pouch)\b/i;
const ELE_PAGOU = /\byou (?:\w+ )?(?:pay|hand|count out|count|drop|press|slide|give|toss|push|set|put|lay|pass)\b[^.!?]{0,40}\b(?:coins?|coppers?|silvers?|gold|money|payment|price)\b/i;
const semAspas = (t) => t.replace(/["“][^"”]*["”]/g, ' '); const falas = (t) => (t.match(/["“][^"”]*["”]/g) || []);
/** O último preço dito por alguém antes do pagamento; "each" multiplica. */
function precoDito(pars, ate, q) {
    for (let i = ate; i >= Math.max(0, ate - 5); i--) for (const f of falas(pars[i]).reverse()) { const m = [...f.matchAll(VALOR)][0]; if (m) return emCobre(m) * (/\b(?:each|apiece|a piece|per \w+|for one)\b/i.test(f) ? q : 1); }
    return null;
}
const quantosPede = (pedido, n, tem) => { const w = `(?:${[n, n.replace(/ of .*$/i, '')].map(x => x.trim().split(/\W+/).pop().replace(/s$/, '')).join('|')})`; /* "spinneret of a Nest mother": vale spinneret */ if (new RegExp(`\\bboth\\s+(?:of )?(?:(?:the|my|these) )?(?:[\\w-]+ ){0,2}${w}`, 'i').test(pedido)) return Math.min(tem, 2); const m = String(pedido).match(new RegExp(`\\b(\\d+|${Object.keys(PALAVRA).join('|')})\\s+(?:of (?:the|my) )?(?:[\\w-]+ ){0,2}${w}`, 'i')); return m && !/^an?$/i.test(m[1]) ? Math.min(tem, Number(m[1]) || PALAVRA[m[1].toLowerCase()]) : m || !new RegExp(`${w}(?:s|es)\\b|\\ball\\b`, 'i').test(pedido) ? 1 : tem; };
/** Ele pediu para vender, e as moedas caíram na mão dele sem linha do Sistema: { item, q, cobre, onde } ou null. pars: os parágrafos da narração. */
export function vendaNaProsa(e, pedido, pars) {
    const v = vender(e, pedido); if (!v?.length) return null; const p = semAspas(String(pedido)); const x = v.find(x => cita(x.n, p)); if (!x) return null;
    const onde = pars.findIndex(t => PAGOU_A_ELE.test(semAspas(t))); if (onde < 0) return null; const q = quantosPede(p, x.n, x.q); const dito = precoDito(pars, onde, q); const justo = x.v * q; return { item: contar(x.i).n, q, cobre: dito === null ? justo : Math.min(dito, justo * (x.certo ? 1.25 : 6)), onde };
}
/** O mesmo para a compra: { nome, cobre, onde } ou null. O nome é o que ele pediu. */
export function compraNaProsa(e, pedido, pars) {
    const p = semAspas(String(pedido || '')); const m = p.match(/\b(?:buy|purchase|compro)\s+((?:(?:an?|the|some|one|two|three|four|five|\d+)\s+)?[\w' -]{3,50}?)(?=\s+(?:from|for|and|at|with|before|then|to)\b|[.,;!?]|$)/i); if (!m || NAO_VAI_NA_BOLSA.test(m[1]) || /\b(?:it|him|her|them|this|that|something|anything|everything|information|time)$/i.test(m[1])) return null;
    const c = contar(m[1]), w = c.n.split(/\W+/).pop().replace(/s$/, ''); const onde = pars.findIndex(t => ELE_PAGOU.test(semAspas(t))); if (onde < 0) return null; const perto = pars.slice(Math.max(0, onde - 1), onde + 3).map(semAspas).join(' ');
    if (!new RegExp(`\\b(?:${w}\\w*|vial|bottle|flask|bundle|package|it)\\b[^.!?]{0,50}\\b(?:your|you)\\b|\\byou (?:\\w+ )?(?:take|pocket|tuck|slip|stow|hold|pick up)\\b[^.!?]{0,30}\\b(?:${w}|vial|bottle|flask|bundle|package|it)`, 'i').test(perto)) return null;
    const cobre = precoDito(pars, onde, c.q); return cobre === null || cobre > e.cobre ? null : { nome: c.q > 1 ? `${c.n} x${c.q}` : c.n, cobre, onde };
}

// o preço mais baixo que o mundo cobra (mundo/lore.py): se ele não tem isso, o modelo fica sabendo antes de escrever a cena
const LOJA = [[/\b(?:healing|health) (?:potion|draught)s?\b/i, 3000], [/\bmana (?:potion|draught)s?\b/i, 4000], [/\b(?:good |steel |new )?(?:long ?|broad ?)?swords?\b/i, 800], [/\bchain ?mail\b/i, 2500], [/\bplate armou?r\b/i, 20000], [/\bhorses?\b(?! (?:meat|hair|shoe))/i, 150000], [/\bskill ?books?\b/i, 200000], [/\b(?:house|manor)\b/i, 1000000]];
export const caroDemais = (pedido, cobre) => { const p = semAspas(String(pedido || '')).match(/\b(?:buy|purchase|compr(?:o|ar))\b([^.!?]*)/i)?.[1] || ''; const x = LOJA.map(([r, v]) => ({ m: p.match(r), v })).find(x => x.m && x.v > cobre); return x ? { nome: x.m[0], preco: x.v } : null; };
