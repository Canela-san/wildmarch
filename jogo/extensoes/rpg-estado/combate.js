// Lutas: rank e nível do inimigo, HP, dano, EXP, e o dado que decide se a ação do jogador dá certo.
// O modelo só narra. Os inimigos vêm do bestiário (mundo/bestiario.py) e só o que está em cena vai para o prompt.
// Um inimigo que não está no bestiário também funciona: vale o nível que o modelo deu, com as mesmas contas.
import { RANKS, NIVEL_MIN, PCT, DANO, CORTE_POR_RANK, DEFESA_MAX, DEFESA_EXTRA } from './regras.js';
import * as EF from './efeitos.js';
import * as MT from './mente.js';
import * as SB from './sombra.js';
import * as SE from './sentidos.js';
import * as CV from './covil.js';
import * as RS from './resiste.js';
import * as CH from './chefe.js';
import { arma as armaDele, armadura as armaduraDele, facas } from './oficio.js';
import * as RG from './regenera.js';
import { bonus } from './atributos.js';
import { mesmaPessoa } from './nomes.js';

export const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function sorteio(texto) {   // número fixo para o mesmo texto
    let h = 2166136261;
    for (const c of texto) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
}
const limita = (x, a, b) => Math.max(a, Math.min(b, x));
const cinco = (x) => Math.max(5, Math.round(x / 5) * 5);

/** EXP para passar do nível lv para o próximo. Os dois primeiros são baratos, depois cresce sem explodir. */
export function precisa(lv) {
    if (lv <= 1) return 5;
    if (lv === 2) return 35;
    return Math.round(100 * Math.pow(lv / 3, 2.2) / 5) * 5;
}
export const rankDoNivel = (lv) => RANKS.findLast(r => lv >= NIVEL_MIN[r]) || 'F';
const idx = (r) => (r === 'EX' ? RANKS.length : Math.max(0, RANKS.indexOf(r)));

// dura: respostas antes de a luta poder acabar
export const PORTE = {
    enxame: { hp: 0.2, dano: 0.35, exp: 0.25, dura: 0 }, pequeno: { hp: 0.6, dano: 0.7, exp: 0.6, dura: 0 }, normal: { hp: 1, dano: 1, exp: 1, dura: 0 },
    bruto: { hp: 1.8, dano: 1.6, exp: 1.6, dura: 0 }, chefe: { hp: 4, dano: 2.2, exp: 4, dura: 1 }, apice: { hp: 7, dano: 3.6, exp: 7, dura: 2 },
};
export const vida = (lv, porte = 'normal') => cinco((20 + 25 * lv) * PORTE[porte].hp);
export const golpe = (lv, porte = 'normal') => { const m = (3 + 4.5 * lv) * PORTE[porte].dano; return [Math.max(1, Math.round(m * 0.75)), Math.max(1, Math.round(m * 1.25))]; };
export function expAbate(lvInimigo, lvJogador, porte = 'normal') {
    const dif = lvJogador - lvInimigo;
    const vale = dif >= 20 ? 0.02 : dif >= 10 ? 0.15 : dif >= 5 ? 0.5 : 1;
    return Math.max(1, Math.round(precisa(lvInimigo) / 9 * PORTE[porte].exp * vale));
}

/** Nível de uma criatura que o modelo só marcou com a letra do rank: perto do nível dele, dentro da faixa da letra. */
export function nivelDoRank(rank, meuLv, nome) {
    const i = Math.max(0, idx(rank)); const max = (NIVEL_MIN[RANKS[i + 1]] || 100) - 1;
    return limita(meuLv - 1 + sorteio(`nivel${nome}`) % 4, NIVEL_MIN[RANKS[i]] || 1, max);
}
/** % de dano que as skills de defesa tiram, contra um inimigo do rank dado. */
export function reducao(e, tabela, rankInimigo) {
    const v = e.skills.filter(s => { const arte = RS.artesDe(s, tabela); if (arte.length && !arte.includes('rbody')) return false; if (RS.mestre(s, tabela)) return arte.length > 0; const t = tabela[s.nome]; const x = t ? t.base : s.desc || ''; return (!t || /defense/.test(t.tipo)) && /\{p\}% (?:less|of) .*damage|\{p\}% less|by \{p\}%/.test(x); })
        .map(s => (RS.mestre(s, tabela) ? { ...s, rank: RS.rankDaArte(s, 'rbody') } : s)).map(s => (PCT[s.rank] ?? PCT[RANKS.at(-1)]) * Math.pow(CORTE_POR_RANK, Math.max(0, idx(rankInimigo) - idx(s.rank)))).sort((a, b) => b - a);
    return Math.min(DEFESA_MAX, (v[0] || 0) + DEFESA_EXTRA * v.slice(1).reduce((a, b) => a + b, 0));
}
export function golpeNoJogador(e, tabela, luta) {
    const k = (1 - reducao(e, tabela, rankDoNivel(luta.lv)) / 100) * (1 - bonus(e, 'VIT')) * (1 - (armaduraDele(e)?.corte || 0));
    return golpe(luta.lv, luta.porte).map(x => Math.max(1, Math.round(x * k)));
}
function golpesParaMatar(e, luta) {
    return Math.ceil(vida(luta.lv, luta.porte) / ((5 + 1.4 * Math.max(e.STR, 0.7 * e.AGI)) * (1 + 0.1 * ((armaDele(e)?.q || 1) - 1))));
}

// ------------------------------------------------------------------ bestiário

export function preparar(todos) {
    const bichos = todos.filter(b => !b.miudo), miudos = todos.filter(b => b.miudo); const porMiudo = new Map(); for (const b of miudos) for (const c of [b.nome, ...b.chaves]) porMiudo.set(c.toLowerCase(), b);
    const porChave = new Map();
    for (const b of bichos) for (const c of b.chaves) { const k = c.toLowerCase(); const x = porChave.get(k); if (x) x.outros = [...(x.outros || [x.b]), b]; else porChave.set(k, { b, exata: /^[A-Z]/.test(c) ? c : null }); }   // "crawlers" e "mimic" são de mais de um bicho
    for (const b of bichos) if (!porChave.has(b.nome.toLowerCase())) porChave.set(b.nome.toLowerCase(), { b, exata: null });
    const chaves = [...porChave.keys()].sort((a, b) => b.length - a.length);
    return { bichos, porChave, porNome: new Map(todos.map(b => [b.nome, b])), miudos, porMiudo, reMiudo: new RegExp(`(?<![\\w'-])(?:${[...porMiudo.keys()].sort((a, b) => b.length - a.length).map(esc).join('|') || '-'})(?![\\w-])`), re: new RegExp(`(?<![\\w'-])(?:${chaves.map(esc).join('|')})(?![\\w-])`, 'gi') };
}
/** Quais inimigos do bestiário aparecem no texto, do mais citado ao menos. "goblin hunter" não conta como "goblin". */
/** Bicho comum numa linha de abate ("Field Mouse killed"): só aí ele conta. Solto no texto, um corvo é um corvo. */
export function acharMiudo(l, B) { const m = String(l).toLowerCase().match(B.reMiudo); return m ? B.porMiudo.get(m[0]) : null; }
const MORREU = /\b(?:killed|slain|crushed|dead|dies|died|defeated|squashed)\b/i;
/** Dois bichos com o mesmo nome curto: o que vive neste terreno e nesta região; na caverna é o de caverna, na mata o da mata. */
const daqui = (lista, onde) => (onde && (lista.find(b => b.onde.includes(onde.terr) && vive(b, onde.reg)) || lista.find(b => !b.r?.length && vive(b, onde.reg)))) || lista.find(b => !b.r?.length) || lista[0];
/** Diz ao bestiário onde a cena está. Chamar antes de procurar inimigos no texto. */
export function estamosEm(B, e) { if (B) B.aqui = { terr: terreno(e?.lugar, e?.terr), reg: e?.regiao || '' }; }
const PARTE = /^ (?:fangs?|silk|spinnerets?|pelts?|hides?|furs?|leather|trophy|trophies|chitin|glands?|mandibles?|meat|stew|bones?)\b(?! (?:clos|sink|snap|tear|flash|bit|find|open|come|lunge)\w*)/i;
export function achar(texto, B) {
    const n = new Map();
    for (const m of String(texto).matchAll(B.re)) {
        const x = B.porChave.get(m[0].toLowerCase());
        if (x.exata && !m[0].startsWith(x.exata[0])) continue;   // "Butcher" sim, "butcher" não
        if (PARTE.test(String(texto).slice(m.index + m[0].length))) continue;   // "Nest mother silk", "wolf pelt": é o que se tirou dele, e não ele
        if (/^mimics?$/.test(m[0]) && !/(?:^|[.!?:"“(]\s*|\b(?:an?|the|this|that|another|one|two|three|some|more|of|its|dead|hungry|chest|kill|attack|hit|fight|my|and|or)\s+)$/i.test(String(texto).slice(0, m.index))) continue;   // "the river seems to mimic a child's laughter" é verbo
        if (/^mimics?$/.test(m[0]) && /^\s+(?:an?|the|its|his|her|their|your|it|him|human|voices?|sounds?)\b/.test(String(texto).slice(m.index + m[0].length)) && !/\b(?:kill|attack|hit|fight)\s+$/i.test(String(texto).slice(0, m.index))) continue;
        // "Sludge Crawler" é outro bicho, que a história inventou: "crawler" sozinho só vale depois de artigo, número ou adjetivo comum
        if (/^crawlers?$/i.test(m[0]) && !/(?:^|[.!?:;,"“(]\s*|\b(?:an?|the|this|that|another|one|two|three|four|five|six|some|more|many|several|other|first|second|third|last|nearest|closest|small|little|big|dead|dying|wounded|blind|eyeless|of|its|these|those|kill|attack|hit|fight|my|and|or|by|with|at)\s+)$/i.test(String(texto).slice(0, m.index))) continue;
        const b = x.outros ? daqui(x.outros, B.aqui) : x.b; n.set(b, (n.get(b) || 0) + 1);
    }
    return [...n].sort((a, b) => b[1] - a[1]).map(([b, vezes]) => ({ b, vezes }));
}
// ---- as skills que só existem uma vez (mundo/singulares.py): de vez em quando um bicho ou uma pessoa comum nasce com uma, e é três níveis mais forte
let TAB = {}; let SOLTAS = [];
export function usarSkills(tabela) { TAB = tabela; SOLTAS = Object.entries(tabela).filter(([, s]) => s.unica && s.em).map(([n, s]) => ({ n, em: s.em })); }
const POR_MIL = 25, A_MAIS = 3;   // um em cada quarenta, por espécie e por dia de jogo
/** A skill singular deste inimigo hoje: { n, r } ou null. A mesma resposta o dia todo, e nunca uma que já passou por ele. */
export function unicaDe(b, e, semente) {
    if (!SOLTAS.length || !b || b.miudo || b.p || ['enxame', 'chefe', 'apice'].includes(b.porte)) return null;
    if (e.luta?.raro && e.luta.id === b.nome) return { n: e.luta.raro, r: e.luta.skills?.[e.luta.raro] || 'F' };
    if (sorteio(`${semente}unica${b.nome}${e.dia}`) % 1000 >= POR_MIL) return null;
    const serve = SOLTAS.filter(x => x.em.includes(b.corpo === 'humano' ? 'gente' : 'besta') && !(e.unicas || []).includes(x.n)); if (!serve.length) return null;
    return { n: serve[sorteio(`${semente}qual${b.nome}${e.dia}`) % serve.length].n, r: rankDoNivel(b.lv[0] + A_MAIS) };
}
/** O que uma skill da tabela faz neste rank, para o modelo. */
export function oQueFaz(n, r) { const s = TAB[n]; if (!s) return ''; const i = Math.max(0, RANKS.indexOf(r)); const ate = RANKS.slice(0, i + 1).filter(x => s.ranks[x]).at(-1); return (s.base + (ate ? `: ${s.ranks[ate]}` : '')).replaceAll('{p}', PCT[r]).replaceAll('{d}', DANO[r]); }
const skillsDe = (b, e, semente) => { const u = unicaDe(b, e, semente); return u ? { ...b.skills, [u.n]: u.r } : b.skills; };
const listaDe = (b, e, semente) => { const u = unicaDe(b, e, semente); return Object.entries(b.skills).map(([s, r]) => `${s} ${r}`).join(', ') + (u ? `, ${u.n} ${u.r}: ONE OF A KIND, nothing else in the world has it: ${oQueFaz(u.n, u.r)}` : ''); };
/** Quanto as singulares e as dos renascidos pesam no dado dele: passiva sempre, ativa quando ele a chama. */
function pesoDasUnicas(e, tipo, pedido) {
    const l = e.skills.filter(k => TAB[k.nome]?.dado?.includes(tipo) && (/passive/.test(TAB[k.nome].tipo) || new RegExp(`\\b${esc(k.nome)}\\b`, 'i').test(pedido || '') && e.mp >= +(TAB[k.nome].base.match(/(\d+) MP/)?.[1] || 0)));
    return { chance: Math.min(0.3, l.reduce((t, k) => t + 0.03 * (idx(k.rank) + 1), 0)), nomes: l.map(k => `${k.nome} (${k.rank}): ${oQueFaz(k.nome, k.rank)}`) };
}
export function nivelDe(b, e, semente) { const mais = unicaDe(b, e, semente) ? A_MAIS : 0; const v = e.nv?.[b.nome]; if (v && e.dia - v.d <= 2 && v.lv >= b.lv[0] + mais && v.lv <= b.lv[1] + mais) return v.lv;   /* o mesmo bando não muda de nível porque a cena andou uma rua */ return mais + b.lv[0] + sorteio(`${semente}${b.nome}${e.dia}${e.lugar}`) % (b.lv[1] - b.lv[0] + 1); }
/** O nível que as últimas respostas anunciaram, da mais nova para a mais velha. A luta pode ter saído da ficha: sem isto, a aranha "Lv 4" era sorteada de novo e pagava como Lv 7. */
export function nivelVisto(b, textos) { for (const t of [...textos].reverse()) { const n = nivelDito(b, t); if (n !== null) return n; } return null; }
/** Nível que a história já disse deste bicho ("the spider... Lv 4"): vale mais que o sorteio. */
export function nivelDito(b, texto) {
    const t = String(texto || ''); let melhor = null;
    for (const c of b.chaves) for (const m of t.matchAll(new RegExp(`\\b${esc(c)}\\b`, 'gi'))) {
        for (const l of t.slice(Math.max(0, m.index - 40), m.index + 170).matchAll(/\bLv\.?\s*(\d+)|\blevel (\d+)/gi)) {
            const lv = +(l[1] || l[2]); const d = Math.abs(l.index - 40);
            if (lv >= b.lv[0] - 2 && lv <= b.lv[1] + 3 && (!melhor || d < melhor.d)) melhor = { lv, d };
        }
    }
    return melhor?.lv ?? null;
}
export function novaLuta(b, lv, e = null, semente = '') { const u = e && unicaDe(b, e, semente); return { id: b.nome, lv: limita(lv, b.lv[0], b.lv[1] + (u ? A_MAIS : 0)), porte: b.porte, r: 0, ...(u ? { skills: { ...b.skills, [u.n]: u.r }, raro: u.n } : {}) }; }

// ------------------------------------------------------------------ onde estamos

const LUGARES = [
    ['subsolo', /\b(caves?|cavern|dungeon|barrow|crypt|tunnels?|mines?|warren|sewers?|catacombs?|underground|vault|grotto|burrow|cellar|floor \d+|deep halls?|labyrinth|lair|hive|tomb)\b/],
    ['mar', /\b(ship|deck|boat|sea|ocean|reef|sails?|aboard|shore|beach|coast|galley|cove|island)\b/],
    ['corte', /\b(palace|castle|manor|moldehall|citadel|court|throne|ballroom|keep|fortress|cathedral|embassy)\b/],
    ['ruina', /\b(ruins?|ruined|spire|tower|shattered|standing stones|aerendal|sky empire)\b/],
    ['pantano', /\b(swamp|bog|marsh|fen|mire|wetlands?)\b/],
    ['neve', /\b(snow\w*|ice|icy|glacier|frozen|tundra|blizzard)\b/],
    ['deserto', /\b(desert|dunes?|wastes?|wasteland|badlands?)\b/],
    ['montanha', /\b(mountains?|volcan\w*|lava|ashpeaks|peaks?|cliffs?|ridge|summit|highlands?|ironspine|crag)\b/],
    ['cidade', /\b(greywater|saltmere|millbrook|valecrest|khar-durim|lumenhold|nocturne|bakery|bakehouse|workshop|mermaid|last lantern|rookery|terrace|brinewalk|stables?|town|city|village|market|streets?|tavern|inn|guild|shop|smithy|forge|square|harbou?r|port|docks?|gates?|house|chapel|church|temple|hall|alley|district|quarter|brothel|bath\w*|hamlet|warehouse|orphanage|arena|greywater|saltmere|valecrest|millbrook|lumenhold|nocturne|lantern)\b/],
    ['campo', /\b(fields?|farm\w*|meadow|steppes?|grass\w*|heath|valley|plains?|pasture|barley|orchard|hills?|barn|war camp|battlefield)\b/],
    ['estrada', /\b(road|highway|crossroads|bridge|caravan|waystation|milestone|wagon)\b/],
    ['mata', /\b(forest|woods?|grove|glade|thicket|wildmarch|jungle|trail|clearing|stream|river|canopy|ravine|hollow|creek|greenveil|webwood)\b/],
];
let MUNDO = null; let TERRAS = []; let POVOADOS = null;
/** mundo.js entrega as regiões: nomes de cidades e de lugares cujo nome engana ("Guest Glade" é povoado, não mata). */
export function usarMundo(M) {
    MUNDO = M; const alt = (l) => new RegExp(`(?<![\\w'’-])(?:${[...l].sort((a, b) => b.length - a.length).map(k => esc(k.replace(/^the /, ''))).join('|')})(?![\\w-])`);
    TERRAS = M.regioes.flatMap(r => (r.terras || []).map(t => ({ t: t.t, re: alt(t.k) })));
    for (const r of M.regioes) for (const f of r.fundos || []) f.re = alt(f.k);
    POVOADOS = alt(new Set([...M.regioes.flatMap(r => r.povoados.flatMap(p => p.nomes.filter(n => /^(?:the )?[A-Z]/.test(n)))), ...M.entradas.filter(x => x.em && x.y === 'lugar').flatMap(x => x.k.filter(k => /^[A-Z]/.test(k)))]));
}
/** Tipo de lugar, tirado do nome que está na linha de cena. Primeiro a parte específica, depois a região. */
// "Hollow Barrow, first hall", "The Drowned Shrine, altar": salão, altar e corredor de masmorra não são cidade
const FUNDURA = /\b(?:barrow|crypt|tomb|catacombs?|dungeon|labyrinth|maze|warren|necropolis|lair|undercroft|mines?|sewers?|catacomb)\b/i;
const RUINARIA = /\b(?:sunken|drowned|buried|ruined|abandoned|forgotten|cursed|haunted|collapsed|lost|overgrown|burned.out) (?:\w+ )?(?:temple|shrine|chapel|hall|fort|keep|tower|manor|city|monastery|abbey|library|village|mill)\b/i;
export function terreno(lugar, anterior = '') {
    // "Amidst the ruins of the Nest Mother" é onde ela caiu, e não uma ruína de pedra
    lugar = String(lugar || '').replace(/\b(?:ruins?|remains|wreck(?:age)?) of (?:the |an? )?(?:[\w'’-]+ )?(?:nests?|mothers?|broodmother|beasts?|spiders?|creatures?|monsters?|nursery|hives?|webs?|queen|camp|corpses?|bod(?:y|ies)|battle|fight)(?: mother)?\b/gi, 'spot');
    const [regiao, ...resto] = String(lugar || '').split(/,|:| - /);
    for (const p of [regiao, resto.join(' ')]) {
        if (!p.trim() || TERRAS.some(x => x.re.test(p)) || !(FUNDURA.test(p) || RUINARIA.test(p)) || /\b(?:inn|tavern|streets?|gates?|market|square|outside|near|above|road to|entrance to)\b/i.test(lugar)) continue;
        const c = p === regiao && resto.length ? LUGARES.find(([, re]) => re.test(resto.join(' ').toLowerCase()))?.[0] : ''; if (!c || ['cidade', 'corte', 'estrada', 'campo'].includes(c)) return FUNDURA.test(p) ? 'subsolo' : 'ruina';
    }
    for (const p of [resto.join(' '), regiao]) {
        // "Road to Valecrest" e "second day out of Greywater" são estrada, não cidade; "Wildmarch, near Greywater" é mata
        const semRumo = String(p || '').replace(/\b(?:to|toward|towards|for|from|out of|away from|outside|past|beyond|near|leaving|(?:north|south|east|west) of)\s+(?:the\s+)?[A-Z].*$/, ''); const parte = /\w/.test(semRumo) ? semRumo : p === regiao ? p : '';
        if (!parte?.trim()) continue; if (p === regiao && !/\w/.test(semRumo) && /^\s*(?:just )?(?:outside|past|beyond|near)\s/i.test(p)) return 'estrada';   // "Outside Khar-Durim"
        const dito = TERRAS.find(x => x.re.test(parte)); if (dito) return dito.t;
        const t = parte.toLowerCase(); const comum = LUGARES.find(([, re]) => re.test(t))?.[0];
        if (POVOADOS?.test(parte) && !['subsolo', 'corte'].includes(comum)) return 'cidade';
        if (comum === 'mata' && p !== regiao && POVOADOS?.test(regiao || '') && !/\b(?:forest|woods?|grove|glade|thicket|wildmarch|jungle|greenveil|webwood|clearing|canopy)\b/.test(t)) return 'cidade';   // "Valecrest, the river stairs" não é mata
        if (comum === 'montanha' && p !== regiao && /^(?:the )?(?:Wildmarch|Greenveil|Webwood)$/i.test(regiao.trim()) && !/\b(?:mountains?|peaks?|summit|volcan\w*|lava)\b/.test(t)) return 'mata';   // "Wildmarch, the Ridge Trail" é mata: não é lugar de yeti
        if (comum) return comum;
    }
    return anterior || 'qualquer';
}
export const BRAVO = new Set(['mata', 'campo', 'estrada', 'pantano', 'montanha', 'neve', 'deserto', 'subsolo', 'ruina', 'mar']);
const PERIGO = { mata: 14, campo: 10, estrada: 14, pantano: 24, montanha: 30, neve: 34, deserto: 30, subsolo: 16, ruina: 28, mar: 20, cidade: 14, corte: 34, qualquer: 14 };
export function perigo(lugar, terr, reg = '') {   // nível até onde vai o que é comum ali; o mundo não acompanha o nível do jogador
    const t = lugar.toLowerCase(); const r = MUNDO?.porId[reg];
    if (/\b(shallow|edge|outskirts|entrance|first floor|floor 1)\b/.test(t)) return 10 + Math.round(Math.max(0, r?.perigo || 0) / 2);
    const longe = r ? r.perigo + (r.fundos || []).filter(f => f.re.test(lugar)).reduce((a, f) => a + f.n, 0) : /ironspine|shattered reach|ashpeaks|nocturne|black sea|abyss|crimson labyrinth/.test(t) ? 25 : 0;
    return PERIGO[terr] + longe + (/\b(deep|deepest|heart|depths|lair|floor [3-9])\b/.test(t) ? 18 : 0);
}
/** Corpo do inimigo, para sortear a morte. Criatura inventada: pelo nome, e fera na dúvida. */
function corpoDe(luta, B) {
    const c = B.porNome.get(luta.id)?.corpo; if (c) return c; const n = luta.id.toLowerCase();
    return /\b(bandit|soldier|guard|knight|hunter|mercenary|cultist|priest|captain|thief|assassin|man|woman|raider|pirate|mage|warrior)\b/.test(n) ? 'humano' : /beetle|spider|ant\b|wasp|moth|mantis|centipede|scorpion|crawler|weaver|swarm/.test(n) ? 'inseto' : 'fera';
}
/** Três moradores deste lugar, evitando os últimos vistos, e às vezes um grande demais que só passa por perto. */
/** Bicho que existe nesta região: os de outra não aparecem, e alguns nem existem ali (goblin na floresta dos elfos). */
export function vive(b, reg) { return (!b.r?.length || b.r.includes(reg)) && !(MUNDO?.porId[reg]?.sem || []).some(x => b.chaves.some(k => k.toLowerCase().includes(x))); }
function moradores(e, terr, B, rnd) {
    const rouba = /thief|plunder|steal/i.test(`${e.unica} ${e.unicaTexto}`); const tem = new Set(e.skills.map(s => s.nome)); const teto = perigo(e.lugar, terr, e.regiao); const doLugar = (b) => (b.r?.length ? 0.35 : 0) + (rouba && Object.keys(b.skills).some(s => !tem.has(s)) ? 0.15 : 0);   // os que só vivem aqui saem um pouco mais, e para quem rouba skill, os que têm uma que falta
    const seco = ['subsolo', 'ruina'].includes(terr) && !/\b(?:water\w*|flood\w*|sea|river|pools?|lake|sewers?|shore|tidal|drowned|sunken|sunk|grotto|caves?|cistern|well|canal)\b/i.test(e.lugar || '');   // enguia num túmulo seco não
    const daqui = B.bichos.filter(b => b.onde.includes(terr) && !['chefe', 'apice'].includes(b.porte) && vive(b, e.regiao) && !(seco && /\b(?:eels?|leech|crab|squid|jellyfish|shark|lurker|drowned|ray|kraken|siren|mermaid|fish)\b/i.test(b.nome)));
    let comuns = daqui.filter(b => b.lv[0] <= teto && b.lv[1] >= teto - 22);
    const serios = comuns.filter(b => b.lv[1] >= e.lv - 12);   // bicho fraco demais não rende cena para quem já é forte
    if (serios.length || e.lv > teto + 12) comuns = serios;
    const saco = comuns.map(b => ({ b, x: rnd() + ((e.vistos || []).includes(b.nome) ? 1 : 0) - doLugar(b) })).sort((p, q) => p.x - q.x).slice(0, 3).map(x => x.b);
    const grandes = daqui.filter(b => b.lv[0] > teto && b.lv[0] <= teto + 22);
    return { vazio: !comuns.length && e.lv > teto + 12, comuns: saco, grande: grandes.length && rnd() < 0.12 ? grandes[Math.floor(rnd() * grandes.length)] : null };
}

// ------------------------------------------------------------------ o dado

/** "(OOC: remind me what I own)": a mensagem inteira é uma pergunta ao narrador; a história não anda. */
export function soPergunta(pedido) {
    const p = String(pedido || '').trim(); if (!/^[([\s]*OOC\b/i.test(p) || p.replace(/^[([][\s\S]*?[)\]]/, '').replace(/^OOC\b[\s\S]*$/i, '').trim()) return false;
    return /\?|\b(?:remind|explain|list|tell me|show me|summari[sz]e|recap|what|which|who|how (?:much|many|does|do)|lembr\w+|expli\w+|qua(?:l|is|nto)|resum\w+|o que)\b/i.test(p)
        && !/\b(?:skip|ahead|later|from now on|change|make|write|let|stop|continue|go back|retcon|instead|pula\w*|mude|faça|escreva|continue)\b/i.test(p);
}
export const OUTRO = /\b(?:another|others?|second|next|more|rest of|remaining|new one|outr[oa]s?|próxim[oa])\b/i;
const FUNDE = /\b(?:fus(?:e|es|ing|ion)|merg\w+|combin\w+|blend\w*|fund(?:o|ir)|junt(?:o|ar))\b/i;
const ATACA = /\b(attack\w*|strikes?|hit|kill\w*|stab\w*|punch\w*|slash\w*|shoot\w*|shot|throw\w*|charge\w*|fight\w*|finish\w*|crush\w*|stomp\w*|ambush\w*|cut|smash\w*|hunt\w*|swing\w*|kick\w*|bite|horn charge|atac\w*|mat(?:o|ar)|lut(?:o|ar)|bash\w*|headbutt\w*|break\w* (?:its|his|her|their|the) (?:\w+ )?(?:head|neck|skull|legs?|arms?|jaw|back|spine|shell|knees?|ribs?|nose|teeth)|blind\w* (?:it|him|her|them|the)|arrows? in(?:to)? (?:its|his|her|their|the)|go for (?:its|his|her|their|the) (?:\w+ )?(?:throat|belly|eyes?|neck|legs?|heart|head|knees?))\b/i;
const FURTIVO = /\b(sneak\w*|hide|hiding|spy\w*|steal (?!skill)\w*|pickpocket\w*|slip (?:past|in|out)|unseen|stealth\w*|eavesdrop\w*|creep\w*|tiptoe\w*|(?:palm|pocket|swipe|filch|pilfer|nick|snatch) (?:the|a|an|his|her|their|one|some)|follow (?:him|her|them) (?:quietly|from))\b/i;
const CONVERSA = /\b(convince|persuade|lie to|bluff\w*|threaten\w*|negotiate|bargain|haggle|trick|deceive|bribe|intimidate|pretend)\b/i;
const ARRISCADO = /\b(climb\w*|jump\w*|leap|swim|break (?:in|down|out|open|(?:the|my|his|her|a) (?:\w+ )?(?:doors?|locks?|windows?|chains?|seals?|walls?|gates?|bars?|ropes?|shackles?|cage|collar|glass))|pick the lock|escape|flee|run away|dig|jump over|cross the)\b/i;
const PLANO = /\b(traps?|ambush|flash|blind|lure|bait|from behind|high ground|rope|fire|net|wait until|distract\w*|flank|weak (?:point|spot)|together|cover|dodge|aim|first|then|when (?:it|he|she|they)|(?:throw|toss|lob|flick|kick)\w* (?:a|the|some|my)(?: \w+)? ?(?:stones?|rocks?|pebbles?|sticks?|bottles?|helmet|branch|bones?|gravel) (?:to one side|to the (?:left|right|side)|far|away|past|over|behind|into the))\b/gi;

const GOLPEAR = 'attack|kill|hit|shoot|shot|cut|stab|slash|strike|struck|punch|crush|fight|fought|hunt|ambush|bite|bit|charge|smash|kick';
/** O pedido sem os ataques que não são dele: o de que se pergunta, o assunto da conversa, o substantivo e o dos outros.
    "ask what attacked the village", "the evening of the attack", "who killed him", "I talk to the hunter", "I finish my ale". */
export function soDele(pedido) {
    return String(pedido || '')
        .replace(/["“]([^"”]*)["”]/g, (q, f) => new RegExp(`(?:^|[.!,;…]\\s*|\\b(?:let's|let us|now|go|then|and|please|quick(?:ly)?)\\s+)(?:${GOLPEAR}|finish|throw)\\b(?! (?:of|on|in|at)\\b)`, 'i').test(f) && !/\?\s*$/.test(f) && !/\b(?:tomorrow|later|tonight|someday|next (?:day|time|week)|in the morning|yesterday)\b/i.test(f) ? q : ' “…” ')
        // perguntar, contar, ouvir, querer saber: até o fim daquele trecho. "ask Mira to shoot it" e "tell her when to shoot" são ordens
        .replace(new RegExp(`\\b(?:ask\\w*|wonder\\w*|know|learn|find out|figure out|understand|hear|remember|recall|talk\\w*|chat\\w*|speak\\w*|discuss\\w*|listen\\w*|inquire\\w*|tell (?:me|us)|told|explain\\w*|describe\\w*)\\b(?:(?!\\b(?:and|then) (?:I |then )?(?:${GOLPEAR}|throw|finish)\\b)[^,.;!?\\n])*?\\b(?:about|what|who|whom|whose|why|how|where|when|which|whether|if|of)\\b(?:(?!\\b(?:and|then|while|before) (?:I |then )?(?:${GOLPEAR}|throw|finish|run|jump|grab|draw)\\b)[^,.;!?\\n])*`, 'gi'), ' ')
        .replace(new RegExp(`\\b(?:what|who|whoever|whatever|which|that|how many \\w+|how much \\w+) (?:(?:has|have|had|just|did|do|does|is|are|was|were|been|\\w+ly) )*(?:attacked|attacks|killed|kills|hits?|shot|cuts?|stabbed|struck|fights|fought|hunts|hunted|ambushed|bit|bites|kicked|smashed|crushed|slashed)\\b`, 'gi'), ' ')
        .replace(new RegExp(`\\b(?:was|were|been|being|got|get|gets) (?:\\w+ly )?(?:attacked|killed|hit|shot|cut|stabbed|struck|crushed|ambushed|hunted|slashed|kicked)\\b`, 'gi'), ' ')
        .replace(/\b(?:about|of|after|before|during|since|from|for|on|over|until|regarding|survived?|witness(?:ed)?) (?:(?:the|this|that|his|her|their|its|your|my|our|last|first|second|recent|yesterday's|all|these|those|any|another) )+(?:(?!(?:I|and|then|or|but) )[\w'’-]+ ){0,2}?(?:attacks?|fights?|hunts?|killings?|kills?|shots?|cuts?|strikes?|ambush(?:es)?)\b/gi, ' ')
        .replace(/\b(?:hunters?|huntress(?:es)?|fighters?|killers?|attackers?|shooters?|fighting (?:pits?|rings?|styles?|stances?)|hunting (?:knife|knives|lodge|party|parties|dogs?|trips?|bows?|gear|grounds?|trails?|horns?)|shooting (?:range|stars?)|cutting boards?)\b/gi, ' ')
        .replace(/\bfinish\w* (?:up |off )?(?:my|our|\w+ing|the (?:\w+ )?(?:meal|food|drink|ale|beer|wine|tea|soup|stew|bread|plate|bowl|cup|mug|work|chores?|quest|story|tale|conversation|talk|book|page|letter|lesson|class|training|exam|test|dinner|breakfast|lunch|supper|prayer|song|bath|shift|preparations?|repairs?|potion|contract))\b/gi, ' ');
}
export function tipoDeAcao(pedido, temLuta) {
    const p = String(pedido || '').replace(/OOC.*/is, '');
    if (ATACA.test(soDele(p)) && !/\b(don't|do not|won't|avoid|without)\b[^.]{0,20}\b(attack|fight|kill)/i.test(p)) return 'luta';
    if (FURTIVO.test(p)) return 'furtivo'; if (ARRISCADO.test(p)) return 'arriscado'; if (CONVERSA.test(p)) return 'conversa';
    return temLuta ? 'luta' : null;
}
/** Ele luta com uma skill que gasta mana? Então a magia dele também pesa. */
const comMana = (e, pedido) => { const p = String(pedido || '').toLowerCase(); return (e.skills || []).some(k => p.includes(k.nome.toLowerCase()) && /\d+ MP/.test(TAB[k.nome]?.base || k.desc || '')); };
/** O que os atributos somam nesta tentativa. */
const dosAtributos = (e, tipo, pedido) => (tipo === 'luta' ? Math.min(0.2, bonus(e, 'STR') + (comMana(e, pedido) ? bonus(e, 'MAG') : 0)) : tipo === 'conversa' ? bonus(e, 'INT') : bonus(e, 'AGI'));
export function chance(e, luta, pedido, tipo = 'luta') {
    const aliados = e.com.map(n => Object.entries(e.npcs).find(([k]) => mesmaPessoa(k, n))?.[1].lv || 2).reduce((a, b) => a + Math.min(12, b * 0.4), 0);
    const arma = Math.max(0, ...e.skills.map(s => idx(s.rank))) * 1.5;
    const lv = luta ? luta.lv + (luta.porte === 'apice' ? 12 : luta.porte === 'chefe' ? 5 : luta.porte === 'bruto' ? 2 : 0) : e.lv + 1;
    const plano = Math.min(0.14, (String(pedido).match(PLANO) || []).length * 0.035); const aco = tipo === 'luta' ? armaDele(e) : null; const fio = aco ? 0.02 * (aco.q - 1) + (aco.veneno && /\bvenom|poison\b/i.test(pedido) ? 0.02 : 0) : 0;   // a arma melhor: +2% por degrau
    return limita(0.5 + 0.04 * (e.lv + arma + aliados - lv) + fio + plano + dosAtributos(e, tipo, pedido) - (['furtivo', 'arriscado'].includes(tipo) && armaduraDele(e)?.pesada ? 0.05 : 0) - (e.hp < e.hpMax * 0.3 ? 0.12 : 0) - Math.min(0.16, (e.feridas || []).reduce((t, f) => t + (!f.fix ? 0.04 * (1 - (f.c || 0)) : /\b(?:hand|arm|eye|leg|foot|feet|fingers?|thumb|blind|curse)/i.test(f.n) ? 0.03 : 0), 0)), 0.04, 0.93);   // sem uma mão, tudo fica um pouco pior
}
/** Sair vivo pesa menos que vencer: contam as pernas, e não a diferença de força. */
export function chanceDeFugir(e, luta, pedido) {
    const plano = Math.min(0.14, (String(pedido).match(PLANO) || []).length * 0.035);
    return limita(0.52 + 0.015 * (e.lv - luta.lv) + Math.min(0.14, (e.AGI || 0) * 0.004) + bonus(e, 'AGI') + plano - (luta.porte === 'enxame' ? 0.05 : 0) - (e.feridas || []).filter(f => /\b(?:thigh|leg|foot|feet|knee|ankle)/i.test(f.n)).length * 0.08 - (e.com.length > 2 ? 0.05 : 0), 0.12, 0.9);
}
/** Joga o dado: otimo, bom, misto ou ruim, e quanto HP custa. */
/** No meio da luta ele recua, se cobre ou toma fôlego, sem atacar: "I fall back behind Garret's shield and let Mira shoot her". Devolve null, 'so' ou 'grupo' (mandou os outros atacarem). */
const RECUA = /\b(?:(?:fall|step|drop|move|get|pull|stay|hang|back) back|back (?:off|away)|(?:stay|get|hide|crouch|duck|move|drop|step|wait|stand|fall back) (?:down )?behind|take cover|keep (?:my|our) distance|stay out of (?:its|his|her|their|the) (?:reach|way)|out of reach|defend (?:myself|us|her|him|them)|on the defensive|block|brace|guard myself|shield (?:myself|her|him|them)|(?:raise|hold up) my (?:shield|arms?|guard|hard carapace|carapace)|shell up|catch my breath|recover|rest|breathe|bandage|let my regeneration|me defendo|recuo|me protejo|atr[áa]s d[aeo])\b/i;
const MANDA = /\b(?:let|while|as|tell|ask|order|shout (?:to|at|for)|call (?:to|on|for)|signal|deixo|mando)\b[^.;!?]*?\b(?:[A-Z][a-z]+|them|the others|everyone|everybody|the group)\b[^.;!?]*/g;
export function recua(pedido) {
    const p = String(pedido || '').replace(/\(?\s*OOC\b[\s\S]*/i, '').replace(/["“][^"”]*["”]/g, ' '); if (!RECUA.test(p)) return null;
    const ordens = (p.match(MANDA) || []).filter(x => ATACA.test(x)); const dele = p.replace(MANDA, ' '); return ATACA.test(soDele(dele)) ? null : ordens.length ? 'grupo' : 'so';
}
export function rolar(e, tabela, luta, tipo, pedido, rnd, ajuste = { chance: 0, golpe: 1 }) {
    const foge = luta && tipo === 'fuga'; const p = limita((foge ? chanceDeFugir(e, luta, pedido) : chance(e, luta, pedido, tipo)) + ajuste.chance, 0.04, 0.95); const r = rnd();
    const res = r < p * 0.3 ? 'otimo' : r < p ? 'bom' : r < p + (1 - p) * 0.5 ? 'misto' : 'ruim';
    let dano = 0;
    if (luta && tipo === 'luta') {
        const [a, b] = golpeNoJogador(e, tabela, luta); const g = a + (b - a) * rnd();
        dano = Math.round(g * ajuste.golpe * (res === 'ruim' ? 1.6 : res === 'misto' ? 1 : res === 'bom' && rnd() < 0.35 ? 0.4 : 0));
    }
    if ((foge || luta && e.luta && tipo === 'furtivo') && (res === 'ruim' || foge && res === 'misto')) { const [a, b] = golpeNoJogador(e, tabela, luta); dano = Math.round((a + (b - a) * rnd()) * ajuste.golpe * (res === 'misto' ? 0.4 : foge ? 1.1 : 0.7)); }   // virar as costas também custa
    return { tipo, res, dano, p: Math.round(p * 100) };
}

// ------------------------------------------------------------------ o que vai para o prompt

const nomeCurto = (b) => b.nome.replace(/^The /, 'the ');
/** Notas da luta para a próxima resposta. Devolve { linhas, escolhas }. */
const RESULTADO = { otimo: 'works better than planned', bom: 'works, at a small cost', misto: 'half works, and it costs you', ruim: 'FAILS and makes things worse' };
const b0 = (luta, B) => B.porNome.get(luta.id)?.nome || luta.id; const nomeSimples = (n) => n.replace(/^The /, '').replace(/^./, c => (/ /.test(n) && /^[A-Z][a-z]+ [A-Z]/.test(n) ? c : c.toLowerCase()));
/** Skills que o pedido usa e a ficha não tem ("my Web Shot"). Fundir, aprender e perguntar não contam. */
export function naoTem(pedido, e, tabela) {
    if (caca(pedido, tabela, null)) return [];   // "a snake with Thermal Vision": a skill é do bicho
    const p = String(pedido || '').replace(/\(?\s*OOC\b[^)]*\)?/gi, ' ').replace(/["“][^"”]*["”]/g, ' ');
    if (!/\bI\b|\bmy\b|\b(?:uso|usar|minha)\b/i.test(p) || /\b(?:fuse|fusion|merge|combine|learn|train|teach|steal|absorb|buy|want|wish|what|which|how|if only|its|his|her|their)\b/i.test(p)) return [];
    return Object.keys(tabela).filter(n => n.includes(' ') && new RegExp(`\\b${esc(n)}\\b`, 'i').test(p) && !e.skills.some(k => k.nome.toLowerCase() === n.toLowerCase() || EF.faz(k, tabela) && EF.ingrediente(n, EF.faz(k, tabela), tabela) && (EF.faz(k, tabela) !== 'sentido' || SE.artesDe({ nome: n }, tabela).some(a => (k.tipos || []).includes(a))))).slice(0, 2);   // a que a mestra absorveu continua dele
}
// "I attack the wolf" e mais nada: ele não disse com o quê. Às vezes o código escolhe uma skill dele que caiba: ativa, de ataque ou controle, que o MP
// pague, que pegue neste inimigo, e de preferência não a da resposta passada. O modelo só recebe o nome dela; quem disse a arma manda.
const COM_QUE = /\b(?:with|using|uses?|by|through|aim\w*|only|just|without|bare|fists?|punch\w*|kick\w*|knife|dagger|blade|sword|stone|rock|axe|spear|bow|arrows?|club|torch|throat|neck|eyes?|legs?|head|trap|careful\w*|slow\w*|distract\w*|com|usando|uso|faca|adaga|espada|pedra|soco|chute)\b/i;
export function skillSozinha(e, luta, pedido, ultima, tabela, B, semente) {
    const p = String(pedido || '').replace(/\(?\s*OOC\b[\s\S]*/i, '').replace(/["“][^"”]*["”]/g, ' ').trim(); if (!p || !ATACA.test(soDele(p)) || p.split(/\s+/).length > 14 || COM_QUE.test(p) || EF.usadas(e, p, tabela).length) return null;
    if (e.skills.some(k => p.toLowerCase().includes(k.nome.toLowerCase()) || k.nome.split(' ').some(w => w.length > 3 && !/^(?:hard|shot|call|step|strike|body|touch)$/i.test(w) && new RegExp(`\\b${esc(w)}`, 'i').test(p)))) return null;
    const dado = sorteio(`${semente}sozinha${e.dia}${e.hora}${String(ultima).length}${p}`); if (dado % 100 >= 65) return null;
    const bicho = B.porNome.get(luta.id), rk = rankDoNivel(luta.lv); const saco = [];
    for (const k of e.skills) {
        if (SB.artesDe(k, tabela).length) continue;   // golpe de surpresa não sai sozinho
        const t = tabela[k.nome]; const txt = t ? t.base : k.desc || ''; const mp = Math.max(0, ...[...txt.matchAll(/(\d+) MP/g)].map(x => +x[1]).slice(0, 1)); const ts = EF.tiposDaSkill(k, tabela);
        if (t ? !/active/.test(t.tipo) || !/attack|control/.test(t.tipo) : !mp || !(ts.length || /\b(?:hits?|blow|strike|damage|weapon)\b/i.test(txt))) continue; if (mp > e.mp * 0.4) continue;
        const pega = ts.length ? Math.max(...ts.map(x => EF.peso({ s: k.nome, t: x, r: k.rank }, bicho, rk))) : 1; if (!pega) continue;
        saco.push({ k, mp, x: (idx(k.rank) + 2) * pega * (String(ultima).includes(k.nome) ? 0.25 : 1) });
    }
    let r = (dado >>> 8) % 1000 / 1000 * saco.reduce((a, b) => a + b.x, 0); for (const s of saco) if ((r -= s.x) < 0) return s; return saco.at(-1) || null;
}
/** Ele quer um tipo de bicho: "I look for something venomous", "I hunt for silk". Devolve o teste para o nome da skill, ou null. */
/** "creatures that breathe fire", "ice skills": a palavra perto de bicho ou de skill. "I look for a dry place to light a fire" não é caça. */
const deBicho = (w) => { const b = '(?:creatures?|monsters?|beasts?|animals?|things?|skills?|attacks?|magic|powers?|breath\\w*|elementals?|criaturas?|monstros?|bichos?)'; return new RegExp(`\\b(?:${w})[- ](?:[\\w-]+ ){0,2}?${b}\\b|\\b(?:${b}|something|anything|one) (?:of|with|that|which|de|com|que)\\b[^.!?,;]{0,30}\\b(?:${w})\\b`, 'i'); };
const QUER = [[/\b(?:stealth\w*|sneaky|shadows?|camouflag\w*|invisib\w*|hid(?:e|es|ing|den)|assassin\w*|silent\w*|unseen|furtiv\w*|sombras?)\b/i, 'sombra'], [/\b(?:psychic\w*|minds?|mental\w*|telepath\w*|thoughts?|emotions?|illusions?|mente|ps[íi]quic\w*)\b/i, /^(?:Emotion Sense|Thought Reading|Intent Sense|Truth Sense|Mind (?:Sense|Link|Spike|Break)|Phantasm|Suggestion|Stir Emotion|Sense Twist|Lull|Hypnosis|Memory Touch|Mental Torment|Domination|Hex of Fear|Charm)$/],
    [/\b(?:venom\w*|poison\w*|toxic|toxins?|venenos\w*|veneno)\b/i, /venom|poison|toxi/i], [/\b(?:webs?|silk\w*|seda|teia)\b/i, /web|silk/i], [/\b(?:regenerat\w*|regrow\w*|heals? (?:itself|themselves)|regenera\w*)\b/i, /regenerat|hibernat|royal jelly/i], [/\b(?:sounds?|noises?|clicks?)\b/i, /clicker|echo|mimicry|shriek|roar/i], [/\b(?:acid\w*|corrosive)\b/i, /acid|rot venom/i],
    [/\b(?:corruption|corrupting|blight\w*|necro\w*|decay\w*|wither\w*)\b/i, /blight|corruption (?!resist)|unmending|wither/i],
    [deBicho('fire|flames?|fiery|fogo|chamas?'), /^(?:fire b|burning|cinder|searing|ember)/i], [deBicho('lightning|thunder|storm|electric\\w*|raios?'), /shock|lightning(?! resist)|thunder|static skin/i], [deBicho('wind|vento'), /^(?:wind blade|gust|wind step)$/i], [deBicho('frost|cold|ice|icy|gelo|frio'), /^(?:frost(?! resist)|ice )/i],
    [/\b(?:attack|offensive|combat|destructive) (?:skills?|powers?|magic|arts?)\b/i, 'ataque']];
/** A skill deste nome é do tipo que ele procura? */
const doTipo = (q, n, tabela) => (q === 'sombra' ? SB.artesDe({ nome: n }, tabela).length > 0 : q === 'ataque' ? /active, attack|attack, control/.test(tabela[n]?.tipo || '') && /\d+ MP/.test(tabela[n].base) && !/venom/i.test(n) : q.test(n));
/** O que ele diz que NÃO vai fazer sai antes de procurar caça no pedido: "without hunting anything on the way". */
export const semNega = (t) => String(t || '').replace(/\b(?:without|not|never|don't|do not|won't|instead of|avoid\w*|no longer|sem|n[ãa]o)\s+(?:\w+\s+){0,2}?(?:hunt|look|search|seek|find|track|want|need|ca[çc]|procur)\w*\b[^.!?;,]*/gi, ' ');
/** "We walk to Coldwater and hunt": a caçada é no lugar aonde ele vai, e não onde a última resposta terminou. */
const RUMO = /\b(?:go|goes|going|walk\w*|head\w*|travel\w*|rid(?:e|es|ing)|return\w*|leav(?:e|ing)|set (?:out|off)|hik(?:e|ing)|march\w*|move|enter\w*|vou|vamos)\b[^.!?;]{0,60}?\b(?:to|toward|towards|into|for|in|enter|at[ée]|para)\s+(?:the\s+)?([^.!?;,]{3,50})/gi;
export function rumo(pedido, tabela, B) {
    const p = semNega(pedido).replace(/["“][^"”]*["”]/g, ' '); if (!querCacar(p, tabela, B)) return '';
    for (const m of p.matchAll(RUMO)) { const a = m[1].split(/\b(?:and|to|where|then|with|e)\b/i)[0]; const t = TERRAS.find(x => x.re.test(a))?.t || LUGARES.find(([, re]) => re.test(a.toLowerCase()))?.[0]; if (BRAVO.has(t)) return t; }
    return '';
}
/** "I hunt a snake with Thermal Vision": o bicho pelo nome, pela família ou pela skill que ele tem. Devolve { serve(b), nome } ou null. */
const TIPO_DE_BICHO = [[/\b(?:snakes?|serpents?|vipers?|cobras?|serpentes?)\b/i, /viper|adder|\bboa\b|python|serpent/i], [/\b(?:moles?|toupeiras?)\b/i, /mole/i], [/\b(?:bats?|morcegos?)\b/i, /bat$/i], [/\b(?:cats?|lynx\w*|gatos?)\b/i, /cat$|lynx/i], [/\b(?:fox(?:es)?|raposas?)\b/i, /fox/i], [/\b(?:eels?|enguias?)\b/i, /eel/i], [/\b(?:hounds?|dogs?)\b/i, /hound/i], [/\b(?:rats?|ratos?)\b/i, /rat$/i], [/\b(?:wol(?:f|ves)|lobos?)\b/i, /wolf/i], [/\b(?:spiders?|aranhas?)\b/i, /spider|widow/i], [/\b(?:mantis\w*|louva)\b/i, /mantis/i]];
const SENTE = [[/\b(?:thermal|infra ?red|heat[- ](?:vision|sight|sens\w+)|sees? (?:heat|warmth)|vis[ãa]o t[ée]rmica|calor)\b/i, 'heat'], [/\b(?:seismic|vibrations?|tremors?|vibra[çc][ãõo]\w*)\b/i, 'tremor'], [/\b(?:danger|killing intent|perigo)\b/i, 'danger'], [/\b(?:sixth sense|premonition|foresight|sexto sentido)\b/i, 'omen'], [/\b(?:sees? magic|mana sight|senses? (?:magic|mana)|detect\w* magic)\b/i, 'mana'], [/\b(?:apprais\w*|identify)\b/i, 'appraise'], [/\b(?:weak (?:points?|spots?)|flaws?)\b/i, 'flaw'], [/\b(?:good ears|hearing|sharp ears)\b/i, 'hear'], [/\b(?:whiskers?)\b/i, 'air'], [/\b(?:sens(?:e|es|ing|ory)|perception|detection|sentidos?)\b/i, '']];
const TERRA = { mata: 'the woods', campo: 'open fields', pantano: 'the marsh', montanha: 'the mountains', neve: 'the snow country', deserto: 'the desert', subsolo: 'caves and dungeons', ruina: 'ruins', mar: 'the sea', cidade: 'the back streets of towns', estrada: 'the roads' };
/** "Where do most of the psychic monsters live?": quem conhece o assunto (a guilda, um caçador) responde com o que é verdade no bestiário. */
const ONDE = /\bwhere\b[^.!?]{0,90}\b(?:lives?|find|found|nests?|hunt|gathers?|most|concentrat\w*|common|dwell|see|meet|get|go)\b|\b(?:which|what) (?:places?|regions?|areas?|lands?|forests?|dungeons?|towns?)\b|\b(?:which|what) (?:monsters?|creatures?|beasts?|enem(?:y|ies)|kinds?)\b[^.!?]{0,40}\b(?:regenerat\w*|strongest|heals?|resist\w*|best|most)\b|\bonde\b/i;
export function ondeVivem(pedido, e, tabela, B) {
    const p = String(pedido || ''); if (!B || !ONDE.test(p)) return ''; const c = caca(`I look for ${p.slice(p.search(ONDE)).replace(/^\W*(?:where|onde)\b/i, '')}`, tabela, B); const q = !c && QUER.find(([re]) => re.test(p)); if (!c && !q) return '';
    const serve = c ? c.serve : (b) => Object.keys(b.skills).some(s => doTipo(q[1], s, tabela)); const l = B.bichos.filter(b => !b.p && b.corpo !== 'humano' && serve(b)); if (!l.length) return '';
    const pede = /\b(?:strongest|best|highest|greatest|most powerful|fastest|mais forte|maior)\b/i.test(p), comoMata = /\b(?:weak\w*|kill|stop\w*|beat|counter|fear|hurt|fraque\w*|matar|deter)\b/i.test(p); const daSkill = c?.alvo?.n || [], tipoQ = q || pede && QUER.find(([re]) => re.test(p)); const certa = Object.keys(tabela).filter(n => new RegExp(`\\b${esc(n)}\\b`, 'i').test(p) && l.some(b => b.skills[n])); const eh = (s) => (certa.length ? certa.includes(s) : daSkill.length ? daSkill.includes(s) : doTipo(tipoQ[1], s, tabela));
    if (pede && (daSkill.length || tipoQ)) {   // "the strongest regeneration": uma escada, um bicho por rank, do que ele alcança até o que ninguém matou
        const melhor = (b) => Object.entries(b.skills).filter(([s]) => eh(s)).map(([, r]) => r).sort((x, y) => idx(y) - idx(x))[0]; const jaTem = Math.max(-1, ...e.skills.filter(k => eh(k.nome)).map(k => idx(k.rank))); const degrau = {};
        for (const b of [...l].sort((x, y) => x.lv[0] - y.lv[0])) { const r = melhor(b); if (r && idx(r) > jaTem && (!degrau[r] || !vive(degrau[r], e.regiao) && vive(b, e.regiao))) degrau[r] = b; }
        const onde = (b) => `${b.onde.filter(o => TERRA[o]).slice(0, 2).map(o => TERRA[o]).join(' or ')}${b.r?.length && !b.r.includes(e.regiao) ? `, only in ${b.r.map(r => MUNDO?.porId[r]?.curto || r[0].toUpperCase() + r.slice(1)).join(' or ')}` : ''}`;
        const escada = Object.keys(degrau).sort((x, y) => idx(x) - idx(y)).map(r => { const b = degrau[r], n = Object.entries(b.skills).filter(([s]) => eh(s)).sort((x, y) => idx(y[1]) - idx(x[1]))[0]; return `${n[0]} ${r}: ${nomeCurto(b)}, Lv ${b.lv[0] === b.lv[1] ? b.lv[0] : b.lv.join('-')}, ${onde(b)}${comoMata && b.fraco ? `, dies to: ${b.fraco}` : ''}`; });
        if (escada.length) return `{{user}} asks for the strongest of a kind. This is the true ladder, from what he can hunt now to what nobody has killed; the guild's oldest hunter or its books know it, and tell it for a price, a favor or a story, in their own words and with one memory of somebody who did not come back: ${escada.join(' | ')}.${/regenerat|regrow|heal/i.test(p) ? ` ${RG.REGRA}` : ''} Whoever tells it says plainly which one is within his reach (up to about Lv ${e.lv + 6}) and which would kill him today. Nothing of it shows up in this reply.`;
    }
    const conta = (f) => { const n = {}; for (const b of l) for (const k of f(b)) n[k] = (n[k] || 0) + 1; return Object.entries(n).sort((x, y) => y[1] - x[1]); };
    const terras = conta(b => b.onde.filter(o => TERRA[o])).slice(0, 3).map(([o, n]) => `${TERRA[o]} (${n} kinds)`), so = conta(b => b.r || []).filter(([r]) => r !== e.regiao).slice(0, 2).map(([r]) => `${r[0].toUpperCase()}${r.slice(1)} (its own: ${l.filter(b => b.r?.includes(r)).slice(0, 2).map(b => `${nomeCurto(b)}, Lv ${b.lv.join('-')}`).join('; ')})`);
    const diz = (x) => x.map(b => `${nomeCurto(b)} (Lv ${b.lv[0]}-${b.lv[1]}, ${Object.keys(b.skills).slice(0, 3).join(', ')}; ${b.onde.filter(o => TERRA[o]).slice(0, 2).map(o => TERRA[o]).join(' or ')}${comoMata && b.fraco ? `; dies to: ${b.fraco}` : ''})`).join(' | '); const ordem = [...l].sort((x, y) => x.lv[0] - y.lv[0]);
    const perto = ordem.filter(b => b.lv[0] <= e.lv + 6 && b.lv[1] >= e.lv - 8).slice(-4), fortes = ordem.filter(b => b.lv[0] > e.lv + 6 && b.lv[0] <= e.lv + 25).slice(0, 3), longe = ordem.filter(b => b.lv[0] > e.lv + 25)[0];
    return `{{user}} asks where a kind of creature lives. This is what is true; the guild's books, a hunter or a priest would know most of it, a farmer a tenth, a stranger nothing. Give it in that person's own words, with a price or a warning, never as a list. Most kinds live in: ${terras.join(', ')}.${so.length ? ` Some live only in ${so.join(' and ')}.` : ''}${perto.length ? ` Within his strength: ${diz(perto)}.` : ''}${fortes.length ? ` Too strong for now, and the best prey later: ${diz(fortes)}.` : ''}${longe ? ` A name spoken quietly: ${nomeCurto(longe)}, and nobody who went looking has come back to say where.` : ''} Nothing of it shows up in this reply.`;
}
export function caca(pedido, tabela, B) {
    const p = semNega(pedido).replace(/\(?\s*OOC\b[\s\S]*/i, '').replace(/["“][^"”]*["”]/g, ' '); if (!PROCURA.test(p)) return null;
    const alvo = p.slice(p.search(PROCURA)); const pelaMao = /\b(?:us(?:e|ing)|with my|my)\b[^.!?,]{0,14}$/i;   // "I use Night Vision to hunt": essa é dele
    const nomes = Object.keys(tabela).filter(n => { const i = alvo.search(new RegExp(`\\b${esc(n)}\\b`, n.includes(' ') ? 'i' : '')); return i >= 0 && !tabela[n].unica && !tabela[n].faz && !pelaMao.test(alvo.slice(0, i)); });
    // "a liar's magpie, then a jay, then a mirage fox": com o nome inteiro, vale o primeiro que ele disse, e não o tipo de um dos outros
    const primeiro = !B ? null : B.bichos.filter(b => !b.p && !b.miudo && b.corpo !== 'humano' && alvo.toLowerCase().includes(b.nome.toLowerCase().replace(/^the /, ''))).sort((x, y) => alvo.toLowerCase().indexOf(x.nome.toLowerCase().replace(/^the /, '')) - alvo.toLowerCase().indexOf(y.nome.toLowerCase().replace(/^the /, '')) || y.nome.length - x.nome.length)[0];
    const tipo = primeiro ? null : TIPO_DE_BICHO.find(([re]) => re.test(alvo)); const sente = !nomes.length && SENTE.find(([re, a]) => re.test(alvo) && (a || /\b(?:creatures?|beasts?|monsters?|something|anything|things?|animals?|criaturas?|monstros?|algo|bichos?)\b/i.test(alvo)));
    const certo = primeiro ? [primeiro] : (B ? achar(alvo, B) : []).map(x => x.b).filter(b => !b.p && !b.miudo && b.corpo !== 'humano' && !(tipo && !tipo[1].test(b.nome))); for (const n of RS.pedidas(alvo, tabela)) if (!nomes.includes(n) && !certo.length) nomes.push(n);   // "something with mental resistance"
    const temSkill = nomes.length ? (b) => nomes.some(n => b.skills[n]) : sente ? (b) => Object.keys(b.skills).some(n => (tabela[n]?.sente || []).some(a => !sente[1] || a === sente[1])) : null;
    const ehBicho = certo.length ? (b) => certo.includes(b) : tipo ? (b) => tipo[1].test(b.nome) : null; if (!temSkill && !ehBicho) return null;
    return { exato: certo.some(b => alvo.toLowerCase().includes(b.nome.toLowerCase())), serve: (b) => (!temSkill || temSkill(b)) && (!ehBicho || ehBicho(b)), folga: temSkill, alvo: nomes.length || sente && sente[1] ? { n: nomes, ...(sente && sente[1] ? { a: sente[1] } : {}) } : null, nome: nomes[0] || certo[0]?.nome || alvo.match((tipo || sente)[0])?.[0] || '' };
}
const PROCURA = /\b(?:look(?:ing|s)?|search(?:ing|es)?|hunt(?:ing|s)?|seek(?:ing|s)?|find(?:ing)?|track(?:ing)?|want|need|procur\w*|ca[çc]\w*|quero|achar)\b/i;
// "Four men step out from between the crates with nets and clubs": gente sem nome de bicho também é inimigo, e sem isto a luta saía sem dado
/** Ele foi atrás de um bicho, com qualquer palavra: a escolha é dele, e o sossego dá lugar. */
export const querCacar = (pedido, tabela, B) => { const p = semNega(pedido).replace(/["“][^"”]*["”]/g, ' '); return !!B && !ONDE.test(p) && PROCURA.test(p) && (!!caca(p, tabela, B) || QUER.some(([re, q]) => re.test(p) && (q !== 'sombra' || SB.PROCURA.test(p))) || MIUDO.test(p)); };
const GENTE_ARMADA = /\b(?:m[ae]n|wom[ae]n|figures?|strangers?|attackers?|assailants?|toughs?|brutes?|gang|captors?|jailers?|handlers?|sentr(?:y|ies)|guards?|raiders?|riders?|soldiers?|lookouts?)\b/i;
const ARMA_NA_MAO = /\b(?:nets?|clubs?|cudgels?|kni(?:fe|ves)|blades?|swords?|daggers?|cutlass(?:es)?|crossbows?|axes?|whips?|chains|saps?|hatchets?|spears?|maces?|bows?)\b/i;
const AMEACA = /\b(?:steps? out|surround\w*|block\w*|clos(?:e|es|ing) in|draws?|drew|raises?|lunges?|charges?|circl\w*|corner\w*|rush\w*|swings?|advance\w*|attack\w*|leaps? at|come[s]? at|spread out|bars? the|fan out|behind you|trap\w*|ambush\w*|grabs?)\b/i;
export function genteHostil(pedido, cena, e, B, semente = '') {
    const p = String(pedido || ''); if (/\b(?:spar\w*|practi[cs]e|train\w*|dummy|target|arm.?wrestl\w*|playful\w*|joking\w*)\b/i.test(p)) return null;
    if (!GENTE_ARMADA.test(p) && !/\b(?:him|her|them|leader|one|ones|both|all|nearest|closest|first|boss|captain)\b/i.test(p) && !/\b(?:fight|attack|charge)\b/i.test(p)) return null;
    const fr = cena.split(/(?<=[.!?…])\s+/).slice(-14); const nomes = (e.com || []).map(n => n.split(' ')[0]); const doOutro = (f) => !nomes.some(n => f.includes(n)) && !/\b(?:friend|ally|allies|beside you)\b/i.test(f);
    const hostis = fr.filter(f => GENTE_ARMADA.test(f) && ARMA_NA_MAO.test(f) && doOutro(f)); const ameaca = fr.some(f => GENTE_ARMADA.test(f) && AMEACA.test(f) && doOutro(f)); if (!hostis.length || !ameaca) return null;
    const t = fr.join(' '), terr = terreno(e.lugar, e.terr); const tem = (r) => r.test(t);
    const nome = tem(/\b(?:nets?|cages?|shackles|slave\w*|merchandise|the cargo|collars?)\b/i) ? 'Slaver' : tem(/\b(?:tabards?|badges?|city watch|town watch|halberds?|in the name of|under arrest|uniform\w*)\b/i) ? 'Town guard' : tem(/\b(?:robes?|chant\w*|ritual|masks?)\b/i) ? 'Cultist' : tem(/\b(?:cutlass\w*|deck|boarding)\b/i) ? 'Pirate' : BRAVO.has(terr) ? 'Bandit' : 'Cutthroat';
    const b = B.porNome.get(nome); return b ? { ...novaLuta(b, b.lv[0] + sorteio(`${semente}${nome}${e.dia}${e.lugar}`) % 4), gente: true } : null;   // gente comum daquele ofício, e não o melhor deles
}
/** O que o modelo precisa saber do ninho: de quem é, quantos faltam, e que nada mais mora ali. */
function notaDoNinho(c, casa, mae) {
    const f = CV.nomeDe(c); const quanto = casa.resta > 8 ? 'more than he can count' : casa.resta > 3 ? 'still many, but fewer every time' : 'only a few left';
    return `This is a nest of ${f.nome}${c.onde ? `, and it fills ${c.onde}` : ''}: silk, shells, eggs, prey. Nothing else lives here, so every creature that turns up is one of them, never another kind of beast and never one alone; the grown ones: ${quanto}.${mae ? ' The mother of the nest has come out, and she is the biggest thing in the room.' : c.n >= c.t * 0.5 ? ' Something much bigger is awake behind them and does not show itself yet.' : ''}`;
}
export function notas(e, op) {   // op: { pedido, ultima, tabela, B, N (narração), semente, rnd, carta }
    const { pedido, ultima, tabela, B, N, semente, rnd, carta } = op;
    const linhas = []; const escolhas = {};
    const terr0 = terreno(e.lugar, e.terr); const la = !e.luta && rumo(pedido, tabela, B); const terr = la ? la : ['ruina', 'campo', 'estrada', 'pantano'].includes(terr0) && /\b(?:in|into|through|back to|enter)\w* (?:the )?(?:deep |dark |thick )?(?:woods?|forest|trees)\b/i.test(String(pedido || '').replace(/["“][^"”]*["”]/g, ' ')) ? 'mata' : ['mata', 'campo', 'estrada'].includes(terr0) && /\b(?:marsh\w*|swamp\w*|bog|mire|fen)\b/i.test(`${ultima} ${e.lugar}`) && /\b(?:in|into|through|back to|enter|wade)\w* (?:back )?(?:into |through |in )?(?:the )?(?:\w+ )?(?:marsh|swamp|bog|mire|fen)\b/i.test(String(pedido || '').replace(/["“][^"”]*["”]/g, ' ')) ? 'pantano' : terr0; estamosEm(B, e);   // ele disse que entra na mata, ou no brejo que a cena mostrou: é lá que ele caça
    // "(OOC: skip ahead 3 days)": o inimigo de antes ficou para trás
    const pulou = /\(\s*OOC\b[^)]*\b(?:skip|later|ahead|pass(?:es|ed)?|days?|weeks?|months?)\b/i.test(pedido || '');
    let luta = e.luta && !pulou ? { ...e.luta } : null;
    // "I fuse Poison Bite and ..." não é ataque, e o corpo do que acabou de morrer não volta a lutar
    const derruba = !!e.covil && !op.paz && CV.emMassa(pedido);   // "I bring the roof down on them": num ninho, isso também é atacar
    // "I hunt a lantern owl" é sair atrás dela, e não o golpe: o bicho ainda não está na cena. "I hunt a lantern owl and stab it" é tudo de uma vez
    const cacado = !luta && !pulou ? caca(pedido, tabela, B) : null; const naCena = cacado && achar(String(ultima).replace(/["“][^"”]*["”]/g, ' ').slice(-1500), B).some(x => cacado.serve(x.b));
    const soCaca = !!cacado && !naCena && !ATACA.test(soDele(pedido).replace(/\bhunt\w*/gi, ' '));
    const falaDeMatar = derruba || !soCaca && ATACA.test(soDele(FUNDE.test(pedido || '') ? Object.keys(tabela).reduce((t, n) => t.replace(new RegExp(esc(n), 'gi'), ' '), pedido) : pedido || ''));
    const sombra = SB.pagas(e, SB.usadas(e, pedido, tabela)).pode; const pedidas = SB.artesPedidas(pedido); const calado = sombra.some(SB.fere) || pedidas.includes('strike') || pedidas.includes('kill');   // "I backstab the guard"
    const cacaSombra = SB.PROCURA.test(pedido || '') && QUER[0][0].test(pedido);
    const comMente = MT.ataca(e, pedido, tabela);   // "I send a psychic pulse at the wolf" não tem palavra de golpe
    // a cena é um ninho: quem aparece aqui é da casa (covil.js), e o dado diz quantos caem
    const ninho = op.paz ? null : CV.achar(e, { pedido, ultima, B, terr, bravo: BRAVO.has(terr), sorteio, vive, semente }); const covil = ninho?.x && querCacar(pedido, tabela, B) && !CV.falaDele(ninho, pedido) ? null : ninho;   // o ninho está morto, e ele sai para caçar outra coisa
    const casa = covil && CV.elenco(e, covil, { terr, B, vive, sorteio, semente, pedido }); if (covil) escolhas.covil = covil;
    const jaMorto = (b) => (e.abatidos?.ids || []).includes(b.nome) && !OUTRO.test(String(pedido || '').replace(/\b(?:tell|told|warn|ask|let|leave|join|wake|with|to|from) (?:all )?(?:the |my )?others\b/gi, ' ')) || casa?.limpo && CV.daCasa(covil, b.nome);
    // "my dagger goes for the panther's throat" com a luta marcada na coruja: o dado é contra o mais forte dos que ele atacou
    if (falaDeMatar && !pulou) {
        const p = soDele(pedido).toLowerCase(); const x = achar(String(ultima).replace(/["“][^"”]*["”]/g, ' '), B).map(x => x.b).filter(b => b.nome !== luta?.id && b.corpo !== 'humano' && !b.p && !jaMorto(b) && new RegExp(`\\b${esc(b.nome.toLowerCase().split(' ').at(-1))}(?:s|es)?\\b`).test(p))
            .map(b => ({ b, lv: nivelDito(b, ultima) ?? op.visto?.(b) ?? nivelDe(b, e, semente) })).sort((a, b) => b.lv - a.lv)[0];
        if (x && luta && x.lv > luta.lv) luta = novaLuta(x.b, x.lv, e, semente);
        else if (x && !luta && !casa) luta = novaLuta(x.b, x.lv, e, semente);
    }
    if (casa && !casa.limpo && !luta && (falaDeMatar || calado || comMente)) {
        const citado = achar(pedido, B).map(x => x.b).find(b => (!jaMorto(b) || CV.daCasa(covil, b.nome)) && (!CV.daCasa(covil, b.nome) || b.chaves.some(k => / |ling/.test(k) && pedido.toLowerCase().includes(k.toLowerCase()))));
        // a mãe sai no fim de uma resposta e só luta na seguinte: ele a vê antes de apanhar dela, e pode acabar com os outros primeiro
        const outros = /\b(?:them|two|three|several|small\w*|little|spiders?|ants?|wasps?|beetles?|others?|rest|both|all|swarm|nearest)\b/i.test(pedido) && casa.resta > 0; const nela = casa.mae && (casa.chama || casa.resta <= 0 || covil.m === 1 && !outros);
        if (casa.mae && !nela && covil.m !== 1) escolhas.covil = { ...covil, sai: true };
        const b = nela ? casa.mae : citado || casa.grande; luta = novaLuta(b, op.visto?.(b) ?? nivelDe(b, e, semente), e, semente);
    }
    if (!luta && !cacaSombra && (falaDeMatar || calado || comMente && achar(pedido, B).length)) {   // o jogador ataca algo que apareceu na última resposta ou que ele mesmo citou
        // da última cena só vale o bicho que está nela: fala, comparação ("like a troll") e boato não; e quem vai procurar "algo pequeno" não ataca o que passou
        const procura = /\b(?:look(?:ing)?|search(?:ing)?|hunt(?:ing)?|scout(?:ing)?|seek|find|wait) (?:around )?(?:for|out|down)?\b/i.test(pedido) && !/\b(?:it|him|her|them|the (?:beast|creature|monster|thing|same))\b/i.test(pedido) || MIUDO.test(pedido);
        const cena = String(ultima).replace(/["“][^"”]*["”]/g, ' ').replace(/\b(?:like|than|as if|of) (?:an?|the|some|two)\b[^,.;!?\n]{0,50}/gi, ' ').slice(-1500);
        const alvo = achar(pedido, B).find(x => !jaMorto(x.b)) || !pulou && !procura && achar(cena, B).find(x => !jaMorto(x.b) && !x.b.p);
        if (alvo) { luta = novaLuta(alvo.b, nivelDito(alvo.b, `${ultima}\n${pedido}`) ?? op.visto?.(alvo.b) ?? nivelDe(alvo.b, e, semente), e, semente);
            if (cacado?.serve(alvo.b)) escolhas.alvo = { n: [], ...(cacado.alvo || {}), id: alvo.b.nome };   // foi atrás dela e já a matou: ela dá tudo o que sabe do mesmo jeito
        }
        else if (!pulou && !procura) luta = genteHostil(pedido, cena, e, B, semente);
    }
    // amarrado, falar com o guarda ou esperar que ele durma não é luta: só apanha quem ataca
    const preso = (e.condicoes || []).includes('Captive'); if (preso && luta && !falaDeMatar && !calado && !comMente) luta = null;
    // "I fuse all my stealth skills": juntar não é usar. O trecho da fusão sai da conta; o que ele fizer depois ainda vale
    const semSkills = String(pedido || '').replace(/\b(?:fus(?:e|es|ing)|merg(?:e|ing)|combin(?:e|ing)|fundo|junto)\b.*?(?=[,;]?\s+(?:and )?then\b|[.;!?]|\band I\b|$)/gi, (t) => (/\b(?:skills?|powers?|arts?|call(?:ed)?)\b/i.test(t) || Object.keys(tabela).some(n => t.toLowerCase().includes(n.toLowerCase())) ? ' ' : t));
    // "I hunt a lantern owl, then a mirage fox": as presas que ele nomeou além da primeira, na ordem dele
    const fila = (id) => { const trecho = String(pedido || '').replace(/["“][^"”]*["”]/g, ' ').toLowerCase(); return B.bichos.filter(b => b.nome !== id && !b.p && b.corpo !== 'humano' && !['chefe', 'apice'].includes(b.porte) && trecho.includes(b.nome.toLowerCase()) && (b.onde.includes(terr) || (B.porNome.get(id)?.onde || []).some(o => b.onde.includes(o))) && vive(b, e.regiao) && b.lv[0] <= e.lv + 4).sort((p, q) => trecho.indexOf(p.nome.toLowerCase()) - trecho.indexOf(q.nome.toLowerCase())).slice(0, 3); };
    let tipo = (comMente || calado || derruba && casa && !casa.limpo) && luta ? 'luta' : tipoDeAcao(semSkills, !!luta);
    // "I vanish and come out under its belly, and drive my dagger into it": sumiu para atacar, e não para ir embora
    const some = String(pedido || '').replace(/["“][^"”]*["”]/g, ' ').split(new RegExp(SB.FOGE.source, 'gi')).at(-1); const voltou = !!e.luta && SB.FOGE.test(String(pedido || '')) && new RegExp(`\\b(?:${GOLPEAR}|driv|plung|thrust|sink|slam)\\w* (?:\\w+ ){0,2}?(?:it|its|him|his|her|them|(?:my|the) (?:\\w+ )?(?:dagger|knife|blade|sword|spear|axe|horns?|fangs?|fists?|claws?|weapon|stone)|the (?:\\w+ )?${esc(e.luta.id.toLowerCase().split(' ').at(-1))})\\b`, 'i').test(some);
    if (voltou) tipo = 'luta';
    if (luta && e.luta && !calado && !comMente && !voltou && SB.FOGE.test(String(pedido || '').replace(/["“][^"”]*["”]/g, ' ')) && (tipo !== 'luta' || !ATACA.test(soDele(pedido)) || sombra.some(SB.some))) tipo = 'fuga';
    if (!luta && tipo !== 'luta') {   // apagar rastro e mudar a janela não têm contra quem dar errado; sumir para passar por alguém tem
        if (cacaSombra || sombra.length && sombra.every(x => ['trail', 'mask'].includes(x.a))) tipo = tipo === 'furtivo' ? null : tipo;
        else if (sombra.some(x => x.a === 'slip')) tipo = 'arriscado';
        else if (!tipo && sombra.length && /\b(?:past|guards?|sentr\w+|into|inside|behind|follow\w*|watch\w*|listen\w*|steal\w*|doors?|camp|enem\w+|them|him|her|soldiers?|patrol\w*)\b/i.test(pedido)) tipo = 'furtivo';
    }
    const bando = !!casa && !casa.limpo && !!luta && CV.daCasa(covil, luta.id) && !['chefe', 'apice', 'enxame'].includes(luta.porte); let caem = 0;
    if (escolhas.covil?.sai) { const b = casa.mae; linhas.push(`At the very end of this reply the mother of the nest comes out, and it ends on her standing there, not yet attacking. Announce her: **[System] Detected: ${nomeCurto(b)} (Lv ${nivelDe(b, e, semente)}) | Skills: ${Object.entries(skillsDe(b, e, semente)).map(([s, r]) => `${s} (${r})`).join(', ')}**`); }
    if (casa && !casa.limpo && luta && CV.daCasa(covil, luta.id)) linhas.push(notaDoNinho(covil, casa, luta.porte === 'chefe' || covil.m === 1) + (casa.miudos.length && !['enxame', 'chefe'].includes(luta.porte) ? ` Small ones run underfoot while he fights and he can crush several, counted on one line: **[System] ${casa.miudos[0].nome} killed (xN).**` : ''));
    const trivial = luta && (luta.lv <= e.lv - 5 || (luta.porte === 'enxame' && luta.lv <= e.lv + 1));
    let resiste = null;   // o que ele aguenta do que este inimigo faz
    if (luta) {
        const b = B.porNome.get(luta.id); const rank = rankDoNivel(luta.lv);
        const rs = RS.ajuste(e, { skills: luta.skills || b?.skills, rank, tabela, tipos: (n) => EF.tiposDaSkill({ nome: n }, tabela), daMente: (n) => MT.artesDe({ nome: n }, tabela).length > 0 }); resiste = rs;
        const [a, z] = golpeNoJogador(e, tabela, luta).map(x => Math.max(1, Math.round(x * rs.golpe))); const n = golpesParaMatar(e, luta); const longe = idx(rank) - idx(rankDoNivel(e.lv));
        const skills = Object.entries(luta.skills || b?.skills || {}).map(([s, r]) => `${s} (${r})`).join(', ');
        linhas.push(`Enemy: ${b ? nomeCurto(b) : luta.id}, Lv ${luta.lv}, rank ${rank}, HP ${vida(luta.lv, luta.porte)}${skills ? `, skills ${skills}` : ''}. One clean hit from it costs {{user}} ${a}-${z} HP${z >= e.hp ? ': IT CAN KILL HIM NOW' : ''}. ${n > 25 ? "{{user}}'s plain blows barely mark it" : n > 6 ? '{{user}} cannot simply trade blows with it: tricks, terrain and weak points are what bring it down' : 'A few solid blows from {{user}} bring it down'}. Each one killed: ${expAbate(luta.lv, e.lv, luta.porte)} EXP.`
            + (luta.raro ? ` ONE OF A KIND: its ${luta.raro} (${(luta.skills || {})[luta.raro]}) is a skill that nothing else in the world has: ${oQueFaz(luta.raro, (luta.skills || {})[luta.raro])}. Let it be seen at work before it is understood; it makes this one different from every other of its kind.` : '')
            + (b?.luta ? ` How it fights: ${b.luta}.` : '') + (b?.fraco ? ` Weak point, for {{user}} to discover and never announced: ${b.fraco}.` : '')
            + (b && CH.ehChefe(b.porte) ? ` ${CH.nota(b, rank)}` : '')
            + (longe >= 1 ? ` It is ${longe} rank${longe > 1 ? 's' : ''} above {{user}}: his skills lose half their effect per rank, and running is a sane choice. Make that felt before it is too late.` : ''));
    }
    if (tipo && !trivial && (luta || tipo !== 'luta' && !op.paz)) {
        const bicho = luta && B.porNome.get(luta.id); const rk = luta && rankDoNivel(luta.lv);
        const aj = luta ? EF.conta(luta.ef, bicho, rk) : { chance: 0, golpe: 1, dura: 0 };   // veneno, fogo, teia... que já estão nele
        const eu = EF.contaEmMim(op.eu || e.dose, e.hpMax); aj.chance += eu.chance; aj.golpe += eu.golpe;   // a dose que está no sangue dele
        const sb = SB.ajuste(e, { tipo, luta, bicho, rk, tabela, pedido, lista: sombra }); aj.chance += sb.chance; aj.golpe *= sb.golpe;
        const se = SE.ajuste(e, { tipo, tabela, fraco: bicho?.fraco, lista: SE.usadas(e, pedido, tabela), soOlha: SE.usadas(e, pedido, tabela).length > 0 && !falaDeMatar }); aj.chance += se.chance; aj.golpe *= se.golpe; linhas.push(...se.linhas); if (resiste) { aj.chance += resiste.chance; aj.golpe *= resiste.golpe; linhas.push(...resiste.linhas); }
        const guarda = tipo === 'luta' && luta && e.luta ? recua(pedido) : null; const caiu = (d, dura) => !guarda || guarda === 'grupo' && (d.res === 'otimo' || d.res === 'bom' && luta.r > dura);   // quem só se cobre não mata; o grupo mata, mas demora mais
        if (guarda) { aj.chance += 0.12; aj.golpe *= 0.3; linhas.push(`{{user}} gives ground and protects himself in this reply; he does not strike. What it wins him is cover, breath and a clear look at the enemy${guarda === 'grupo' ? ', while the others do as he said and hurt it' : ''}. Whoever fights beside him takes risks for it, and it shows.`); }
        if (bando) aj.golpe *= 1.25;   // vêm de vários lados
        const un = pesoDasUnicas(e, tipo, pedido); aj.chance += un.chance - (luta?.raro || bicho?.p ? 0.05 : 0); if (un.nomes.length) linhas.push(`Something only {{user}} has is at work here; show it, briefly and concretely: ${un.nomes.slice(0, 2).join(' | ')}.`); linhas.push(...sb.linhas);
        // carne que se refaz: o que já arde nela e o que ele usa agora contam (fogo fraco também atrasa); um golpe grande demais também
        const rg = luta && tipo === 'luta' ? RG.ajuste(luta.skills || bicho?.skills, [...(luta.ef || []), ...EF.usadas(e, pedido, tabela)].filter(x => RG.PARA[x.t] && EF.peso({ ...x, r: rk }, bicho, rk)).map(x => ({ t: x.t, forte: EF.peso(x, bicho, rk) > 0 })), golpesParaMatar(e, luta)) : null; if (rg?.linha) { aj.chance += rg.chance; linhas.push(rg.linha); }
        const fc = luta && tipo === 'luta' ? facas(e, pedido, tabela) : null; if (fc) { aj.chance += fc.chance; aj.golpe *= 0.85; linhas.push(fc.linha); }
        const dura = luta ? Math.max(0, PORTE[luta.porte].dura - aj.dura - eu.dura - sb.dura) + (rg?.dura || 0) : 0;
        const d = rolar(e, tabela, luta, tipo, pedido, rnd, aj); escolhas.dado = d; if (fc && !fc.preso && ['misto', 'ruim'].includes(d.res)) d.faca = fc.item; if (sb.surpresa) d.surpresa = true; if (sb.mata && !['chefe', 'apice'].includes(luta.porte) && d.res !== 'ruim') d.mata = sb.mata.s;
        if (preso && luta && d.dano) { d.dano = Math.max(0, Math.min(d.dano, e.hp - 1, Math.round(e.hpMax * 0.2))); d.preso = true; }   // surra em mercadoria não mata
        if (bando && tipo === 'luta' && !d.mata) { caem = CV.lote(covil, d.res, { ...casa, guarda: luta.lv >= e.lv + 3 }, rnd); if (caem && derruba) caem = Math.max(caem, Math.min(casa.resta, caem * 2)); if (caem) d.lote = caem; }
        if (luta) {
            const so = tipo === 'luta' && skillSozinha(op.fundindo ? { ...e, skills: e.skills.filter(k => !op.fundindo.includes(k.nome.toLowerCase())) } : e, luta, pedido, ultima, tabela, B, semente); if (so) escolhas.sozinha = so.k.nome;
            const ap = EF.aplicar(luta.ef, d.res === 'ruim' ? [] : EF.usadas(e, so ? so.k.nome : pedido, tabela).filter(x => !(op.eu && x.t === op.eu.t && (x.s === op.eu.s || x.s === 'what is at hand'))), bicho, rk);
            d.ef = ap.lista; if (ap.texto) linhas.push(ap.texto);
        }
        // quem vende gente não mata a mercadoria; os outros que prendem, na maioria das vezes
        const cai = luta && d.dano >= e.hp; if (cai && bicho?.leva) d.leva = bicho.nome === 'Slaver' || sorteio(`${semente}leva${e.dia}${e.lugar}${pedido}`) % 10 < 7;
        let t = `The dice have fallen for what {{user}} is trying to do, and they are final: ${op.so ? carta(`dado_${tipo}_${d.res}_so`, N.dado[tipo][d.res].filter(x => !/\b(?:somebody|someone)\b/i.test(x))) : carta(`dado_${tipo}_${d.res}`, N.dado[tipo][d.res])}`;
        if (escolhas.sozinha) t += ` He named no weapon, so he fights with his own ${escolhas.sozinha}: show it at work.`;
        if (d.dano) t += ` He loses ${d.dano} HP: write **[System] HP -${d.dano}.** right where the blow lands.${d.dano >= e.hp ? d.leva ? ' It puts him on the ground for good, and they take him ALIVE: bound, searched, carried off. No rescue, no lucky escape.' : ' It is a killing blow. Do not save him: no rescue, no lucky escape.' : ''}`;
        if (tipo === 'fuga') t += ['otimo', 'bom'].includes(d.res) ? ' He gets away: before this reply ends the enemy has lost him, and he is somewhere else, breathing. It does not find him again here.' : d.res === 'misto' ? ' He gets out of its reach, not out of its mind: it is still hunting him when this reply ends, and he has a moment to use.' : ' He does not get away: it is on him again.';
        if (d.mata) t += ` ${d.mata} is one blow, one life: the enemy dies from it${d.res === 'misto' ? ', but not quietly: somebody or something heard' : ', before it knows'}. Let it be like this: ${carta(`morte_${corpoDe(luta, B)}`, N.mortes[corpoDe(luta, B)] || N.mortes.humano)}.`;
        else if (luta && tipo === 'luta') {
            const pode = luta.r >= dura && d.res !== 'ruim' && caiu(d, dura);
            // a primeira de várias presas escapou: a caça não vira duelo, e as outras ainda contam
            const escapa = !pode && !caem && !preso && !covil && !e.luta && d.dano < e.hp && escolhas.alvo?.id === luta.id && fila(luta.id).length > 0; if (escapa) d.escapou = true;
            const corpo = corpoDe(luta, B);
            const uma = carta(`morte_${corpo}`, N.mortes[corpo] || N.mortes.humano);
            t += caem ? ` ${caem === 1 ? 'This one dies' : `Exactly ${caem} of them die`} in this reply${d.res === 'misto' ? ', at a price' : ''}${caem > 1 ? ', in ones and twos, each death shown and no two alike' : ''}; one of them like this: ${uma}. After the last of these deaths comes one line: **[System] ${b0(luta, B)} killed${caem > 1 ? ` (x${caem})` : ''}.** ${derruba ? 'What he brought down, burned or flooded kills them, and each of those deaths is his kill, inside that number. ' : ''}${escolhas.covil.sai ? '' : 'Others are still coming when the reply ends.'}` : pode ? ` The enemy may die in this reply${d.res === 'misto' ? ', at a price' : ''}; if it does, let it be like this and like no death before it: ${uma}.` : escapa ? ` The ${nomeSimples(b0(luta, B))} is NOT killed: it hurts him or slips him, gets away alive, and does not come back in this reply. He goes on to the next one.` : ' The enemy does NOT die in this reply.';
        }
        if (d.dano >= e.hpMax * 0.35 && d.dano < e.hp && (e.feridas || []).filter(f => !f.leve).length < 3) {
            d.ferida = carta('ferida', N.feridas.filter(f => !e.condicoes.includes(f)));
            t += ` That blow leaves a real wound: ${d.ferida}. Show how it happens and what he can no longer do; the engine announces the condition.`;
        }
        if (preso && luta && d.res === 'ruim') t += " {{user}} is already bound: he is beaten for it and pays in what he is allowed (food, light, a hand kept tied). Then time passes: before this reply ends hours have gone by and they have moved him on to the next place of his captivity (the cart on the road, a pen, a hold, a cellar), where he sees one thing he can use.";
        linhas.push(t);
        const vive = luta && tipo === 'luta' && !(luta.r >= dura && d.res !== 'ruim' && caiu(d, dura));
        d.vive = !!vive; d.mortal = !!luta && d.dano >= e.hp && !d.leva && !d.preso;
        if (vive && !d.escapou) escolhas.vive = luta.id;   // o gerador fica sem as palavras de abate (diretor.proibidas)
        // o modelo obedece mais ao que lê por último: o resultado vai de novo, curto, no fim de tudo
        escolhas.fim = `[Tell this reply to the hero as "you", in the present tense. Already decided: what you try${escolhas.sozinha ? ` with ${escolhas.sozinha}` : ''} ${RESULTADO[d.res]}.${d.dano ? ` You lose ${d.dano} HP${d.dano >= e.hp ? d.leva ? ' and go down, and they take you alive: the reply ends with you bound and in their hands' : ' and go down' : ''}${d.ferida ? ` and are left with: ${d.ferida}` : ''}.` : ''}${d.escapou ? ` The ${nomeSimples(b0(luta, B))} gets away alive: no kill, no EXP, no skill from it, and it does not come back in this reply.` : vive ? ` The ${nomeSimples(b0(luta, B))} is alive and dangerous when this reply ends: no kill, no EXP, no stolen skill. ${preso ? 'End the reply hours later, still a prisoner, in a new place.' : 'End the reply in the middle of the fight, in this same place, on its next move.'}` : ''}${caem ? ` ${caem === 1 ? `One ${nomeSimples(b0(luta, B))} dies` : `Exactly ${caem} ${CV.nomeDe(covil).nome} die by your hand, one after another`}, then the line **[System] ${b0(luta, B)} killed${caem > 1 ? ` (x${caem})` : ''}.** ${escolhas.covil.sai ? `Then the mother of the nest comes out, with her **[System] Detected** line, and the reply ends on her.` : 'The nest is not empty: more of them are coming when the reply ends, in this same place.'}` : ''}${!vive && tipo === 'luta' && CH.ehChefe(luta?.porte) && !d.mortal ? ' If it dies here, nothing new comes after it: the reply ends in the silence, with everybody still standing where they were.' : ''}${d.mata ? ` The ${nomeSimples(b0(luta, B))} dies from this one blow.` : ''}${tipo === 'fuga' ? ['otimo', 'bom'].includes(d.res) ? ` You get away from the ${nomeSimples(b0(luta, B))}: the reply ends with you in another place, and it has lost you.` : d.res === 'misto' ? ` The ${nomeSimples(b0(luta, B))} is still hunting you when this reply ends, near, and you are out of its reach for a moment.` : ` You do NOT get away: the reply ends with the ${nomeSimples(b0(luta, B))} on you again.` : ''}]`;
        if (luta && tipo === 'luta') linhas.push(`The way to write this fight, different from the last ones: ${carta('angulo', N.angulos)}.`);
    } else if (trivial && tipo === 'fuga') {
        escolhas.dado = { tipo, res: 'otimo', dano: 0, p: 95 }; linhas.push('{{user}} can simply leave this one behind, and does: one or two sentences, then what comes next.');
    } else if (trivial && tipo === 'luta') {
        if (bando) { caem = Math.min(Math.max(1, casa.resta), 5 + Math.floor(rnd() * 4)); linhas.push(`${caem} of them die in this reply, on one line: **[System] ${b0(luta, B)} killed (x${caem}).**`); }
        if (luta.porte === 'enxame') linhas.push('They come many at a time and one blow or stomp can kill several. Count them on one line: **[System] NAME killed (xN).**');
        linhas.push(`These are no match for {{user}}: two or three sentences for all of them, no blow-by-blow, then ${op.so ? 'on to the next thing he set out to do' : 'move on to something that matters'}. If one death is shown: ${carta(`morte_${corpoDe(luta, B)}`, N.mortes[corpoDe(luta, B)] || N.mortes.humano)}.`);
    }
    if (covil && !luta) {
        if (casa.limpo) linhas.push(`The nest of ${CV.nomeDe(covil).nome} here is dead and silent: nothing more comes out of it, and nothing else has moved in. What it caught is still here, with whatever the victims carried.`);
        else {
            const l = [casa.mae, casa.grande, ...casa.miudos].filter(Boolean).slice(0, 3); escolhas.oferta = l.map(b => ({ n: b.nome, lv: nivelDe(b, e, semente), ...(unicaDe(b, e, semente) ? { s: skillsDe(b, e, semente) } : {}) }));
            linhas.push(`${notaDoNinho(covil, casa, !!casa.mae)} Who is here: ${l.map(b => `${nomeCurto(b)} Lv ${nivelDe(b, e, semente)} (${listaDe(b, e, semente)}${b.sinal ? `; first sign: ${b.sinal}` : ''})`).join(' | ')}. {{user}} ${covil.acha ? 'finds the nest in this reply and' : ''} sees several of them at once before it ends. Announce each kind once, like this: **[System] Detected: ${nomeCurto(l[0])} (Lv ${nivelDe(l[0], e, semente)}) | Skills: ${Object.entries(skillsDe(l[0], e, semente)).map(([s, r]) => `${s} (${r})`).join(', ')}**${DELE}`);
            if (!escolhas.fim) escolhas.fim = `[Told to "you", in the present tense. Already decided: this is a nest of ${CV.nomeDe(covil).nome}${covil.onde ? `, in ${covil.onde}` : ''}, and every creature in this reply is one of them. Several are in sight and alive when it ends, and the next move is yours.]`;
        }
    }
    if (!luta && !covil && !op.paz && MIUDO.test(pedido) && /thief|plunder|steal/i.test(`${e.unica} ${e.unicaTexto}`)) {   // quem rouba skill caça bichinho: cada um rende uma coisa pequena
        const tem = new Set(e.skills.map(s => s.nome)); const l = B.miudos.filter(b => b.onde.includes(terr)).map(b => ({ b, x: rnd() + ((e.vistos || []).includes(b.nome) ? 1 : 0) + (Object.keys(b.skills).some(s => tem.has(s)) ? 0.5 : 0) })).sort((p, q) => p.x - q.x).slice(0, 3).map(x => x.b);
        if (l.length) linhas.push(`Small life here, harmless, one quick blow and no fight: ${l.map(b => `${b.nome} (${Object.keys(b.skills)[0]} F)`).join(' | ')}. After a kill write **[System] NAME killed.**`);
    }
    let invento = false; const sabido = !luta && ondeVivem(pedido, e, tabela, B); if (sabido) linhas.push(sabido);
    const vem = op.podeAparecer !== false || falaDeMatar; if (!luta && !covil && BRAVO.has(terr) && !op.paz && !vem) linhas.push('No enemy shows up in this reply, and nothing threatens: no growl, no eyes, no snapped branch, nobody bursting out of the trees. The wild is only the wild: weather, light, small life, what grows here, who walks beside him. What {{user}} does fills the reply.');
    if (!luta && !covil && BRAVO.has(terr) && !op.paz && vem) {
        const m = moradores(e, terr, B, rnd);
        // "I look for venomous things": o que ele procura existe aqui, e ele acha
        const deAtaque = QUER.at(-1)[0].test(pedido || ''); const semMao = semNega(pedido).replace(/\b(?:with|using) my [^.!?,;]*/gi, ' '); const quer = PROCURA.test(semMao) && QUER.find(([re, q]) => re.test(semMao) && (q !== 'sombra' || cacaSombra)); const soBicho = /\b(?:animals?|critters?|bugs?|insects?|birds?|rodents?|prey|vermin|animais|bichinhos?|insetos?)\b/i.test(pedido || ''); const achou = quer ? B.bichos.filter(b => b.onde.includes(terr) && !(soBicho && (!['inseto', 'fera', 'escamoso'].includes(b.corpo) || /kobold/i.test(b.nome))) && vive(b, e.regiao) && !['chefe', 'apice'].includes(b.porte) && b.lv[0] <= e.lv + 6 && Object.keys(b.skills).some(s => doTipo(quer[1], s, tabela) && (!deAtaque || doTipo('ataque', s, tabela)))) : [];
        if (achou.length) {   // quem quer pisar em bichinho acha bichinho; quem só procura acha no máximo um que dê trabalho
            const tipos = [...EF.tiposPedidos(pedido), ...MT.artesPedidas(pedido), ...SB.artesPedidas(pedido)]; const serve = (b) => tipos.length && Object.keys(b.skills).some(n => EF.tiposDaSkill({ nome: n }, tabela).some(t => tipos.includes(t)));   // "something whose venom brings sleep"
            const sorte = (l) => l.map(b => ({ b, x: rnd() + ((e.vistos || []).includes(b.nome) ? 0.6 : 0) - (serve(b) ? 2 : 0) })).sort((p, q) => p.x - q.x).map(x => x.b); const fracos = sorte(achou.filter(b => b.lv[0] <= Math.max(3, e.lv - 2))), duros = sorte(achou.filter(b => !fracos.includes(b)));
            const miudo = MIUDO.test(pedido) || /\b(?:small\w*|tiny|little|mini|weak\w*|insects?|bugs?|spiders?|stomp\w*|step on|smash\w*|crush\w*|squash\w*|pequen\w*|frac\w*|insetos?|aranh\w*|pis(?:o|ar))\b/i.test(pedido); achou.miudo = miudo && fracos.length > 0; m.comuns = (miudo && fracos.length ? fracos : [...fracos.slice(0, 2), ...duros.slice(0, 1), ...fracos.slice(2), ...duros.slice(1)]).slice(0, achou.miudo ? 2 : 1);   // com três para escolher e mais uma lista de bichinhos, o modelo não entregava nenhuma
            const i = linhas.findIndex(l => l.startsWith('Small life here')); if (i >= 0) linhas.splice(i, 1);
        }
        const cz = caca(pedido, tabela, B); const alvo = cz && (!achou.miudo || cz.alvo || cz.exato) ? cz : null; let longeDaqui = ''; if (alvo) { achou.length = 0; achou.miudo = false; }   // o pedido com nome vale mais que o genérico
        if (alvo) {   // disse o que quer caçar: acha, se vive aqui e não é loucura; se vive em outro lugar, descobre onde
            const viavel = (b) => vive(b, e.regiao) && !b.miudo && !b.p && !['chefe', 'apice'].includes(b.porte) && b.lv[0] <= e.lv + 8; const todos = B.bichos.filter(b => viavel(b) && alvo.serve(b)); const l = todos.length ? todos : alvo.folga ? B.bichos.filter(b => viavel(b) && alvo.folga(b)) : [];
            const vale = (b) => 1.5 * Math.max(0, ...(alvo.alvo?.n || []).map(n => (b.skills[n] ? idx(b.skills[n]) : 0)));   // entre dois à altura dele, o que tem a skill mais forte
            const aqui = l.filter(b => b.onde.includes(terr)).map(b => ({ b, x: Math.abs((b.lv[0] + b.lv[1]) / 2 - e.lv - 1) - vale(b) + rnd() })).sort((p, q) => p.x - q.x).map(x => x.b);
            if (aqui.length) { achou.push(...aqui); m.comuns = aqui.slice(0, 1); escolhas.alvo = { n: [], ...(alvo.alvo || {}), id: aqui[0].nome }; } else if (l.length) { const b = l.sort((p, q) => p.lv[0] - q.lv[0])[0]; longeDaqui = `What {{user}} looks for does not live here. The nearest thing of that kind is the ${nomeCurto(b)} (Lv ${b.lv[0]}-${b.lv[1]}, ${Object.keys(b.skills).join(', ')}), and it lives in ${b.onde.filter(o => TERRA[o]).slice(0, 2).map(o => TERRA[o]).join(' or ')}. He learns that in this reply, from a sign or from somebody who knows.`; }
        }
        // a presa que ele escolheu é dele: ninguém a mata no lugar dele, e quase sempre ele a vê primeiro
        const presa = achou.length && !achou.miudo && m.comuns.length ? m.comuns[0] : null; const antes = presa && sorteio(`${semente}presa${e.dia}${e.hora}${pedido}`) % 100 < 65 + 10 * (SE.vigia(e, tabela) ? 1 + idx(SE.vigia(e, tabela).r) : 0);
        if (presa) { escolhas.vive = presa.nome; if (antes) escolhas.achei = { id: presa.nome, n: 3 }; }
        const janela = (b) => `**[System] Detected: ${nomeCurto(b)} (Lv ${nivelDe(b, e, semente)}) | Skills: ${Object.entries(skillsDe(b, e, semente)).map(([s, r]) => `${s} (${r})`).join(', ')}**`;
        if (m.vazio) linhas.push("Nothing that lives here would dare to attack {{user}}: beasts slip away before he sees them. Trouble in this place comes from people, weather, hunger, or something that followed him here.");
        escolhas.oferta = m.comuns.filter(b => b.corpo !== 'humano').map(b => ({ n: b.nome, lv: nivelDe(b, e, semente), ...(unicaDe(b, e, semente) ? { s: skillsDe(b, e, semente) } : {}) }));
        const lista = m.comuns.map(b => `${nomeCurto(b)} Lv ${nivelDe(b, e, semente)} (${listaDe(b, e, semente)}${b.sinal ? `; first sign: ${b.sinal}` : ''})`).join(' | ');
        // a lista é o chão comum; de vez em quando a criatura é nova, inventada pelo modelo dentro do nível do lugar
        const quieto = !achou.length && !falaDeMatar && !!lista && (op.varre || SB.escondido(e) || SB.presenca(e, tabela) > 0 && rnd() < SB.presenca(e, tabela));   // Faint Presence: o que caça passa perto e não vê
        const meus = Object.entries(e.bichos || {}).filter(([, b]) => b.t === terr && (!b.r || b.r === e.regiao)); const novo = !quieto && m.comuns.length && rnd() < 0.3 && !achou.length && !longeDaqui;
        if (novo && !longeDaqui) invento = true; if (longeDaqui) linhas.push(longeDaqui);
        if (novo) {
            // casca de árvore no deserto e corça no mar não: a lista de pontos de partida se ajusta ao lugar
            const fora = terr === 'mar' ? /\b(?:bark|trees?|leaves|branches|nests?|deer|horse|hound|stump|bat|bird|toad|rivers?|ground|path|roads?|pits?|land|fox|track|claw marks|cart|stones on|animals|nothing grows)\b/ : terr === 'mata' ? /$^/ : /\b(?:bark|trees?|leaves|branches|nests|stump)\b/; const daqui = (l) => { const x = l.filter(t => !fora.test(t)); return x.length > 2 ? x : l; };
            const lvs = m.comuns.map(b => nivelDe(b, e, semente)); const de = Math.min(...lvs), ate = Math.max(de + 2, Math.min(Math.max(...lvs), de + 8));
            linhas.push(`If something hostile is met here, let it be a creature with no name in the guild's books: invent it, born of this place and unlike any stock monster. Lv ${de}-${ate}. Start from this and make it yours: ${carta(`c_corpo_${terr}`, daqui(N.criatura.corpo))}; ${carta(`c_vida_${terr}`, daqui(N.criatura.vida))}; first sign: ${carta(`c_sinal_${terr}`, daqui(N.criatura.sinal))}. Name it as a frightened farmer would, one or two plain words. Decide where it can be hurt, and one or two skills of rank ${rankDoNivel(ate)} or lower, each with a clever use outside a fight. Tell only what he can see it do; never explain it or point out its weak spot. Announce it like this: **[System] Detected: NAME (Lv N) | Skills: SKILL (rank)**${DELE}`);
        } else if (quieto) linhas.push(`What hunts here does not notice {{user}}. If the scene gives room for it, he sees one of these first, from near, going about its life, and it never turns on him unless he starts it: ${lista}. Announce it like this: **[System] Detected: NAME (Lv N) | Skills: SKILL (rank)**`);
        else if (lista) linhas.push(`${achou.length ? `{{user}} is looking for exactly this and finds it in this reply${achou.miudo ? ' (small things live in numbers: he can crush several, counted on one line, **[System] NAME killed (xN).**)' : ''}` : 'If something hostile is met here, use one of these'}: ${lista}${meus.length ? ` | ${meus.slice(-2).map(([n, b]) => `${n} Lv ${b.lv} (${Object.entries(b.s).map(([s, r]) => `${s} ${r}`).join(', ')}; met before)`).join(' | ')}` : ''}. Announce${achou.length ? ` it with this line as soon as he sees it: ${m.comuns.map(janela).join(' or ')}` : `: **[System] Detected: NAME (Lv N) | Skills: SKILL (rank)**${DELE}`}`);
        if (achou.length && lista && !escolhas.fim) escolhas.fim = `[Told to "you", in the present tense. Already decided: you find what you are looking for early in this reply, ${m.comuns.map(b => `the ${nomeSimples(b.nome)}`).join(' or ')}, near enough to act, and its **[System] Detected** line is there.${presa ? ` ${antes ? 'It has not noticed you, and it does not attack in this reply.' : 'It notices you at the same moment and does not run; no blow has fallen yet.'} It is alive when the reply ends: the others hold still and leave it to you, and the first blow is yours to choose.` : ''}]`;
        if (m.grande && !cacaMiuda(pedido) && !escolhas.alvo) linhas.push(`Far off, and far too strong for {{user}}: ${nomeCurto(m.grande)}. Only a sign of it, a warning.`);
    }
    // na cidade o perigo é gente: assassino, duelista e valentão de beco nunca entravam na oferta
    if (!luta && !covil && !op.paz && !tipo && !SB.escondido(e) && (terr === 'cidade' || terr === 'corte')) {
        const feio = /\b(?:alley\w*|docks?|slums?|warehouses?|low city|piers?|wharf|back ?streets?|cellar|chain market|rookery|lampless|undergate|gambling|arena)\b/i.test(e.lugar || ''), escuro = /night|evening|dusk/.test(e.hora || '');
        if (sorteio(`${semente}gente${e.dia}${e.hora}${pedido}`) % 100 < (feio ? 20 : 0) + (escuro ? 12 : 3)) {
            const l = B.bichos.filter(b => b.onde.includes(terr) && vive(b, e.regiao) && !['chefe', 'apice', 'enxame'].includes(b.porte) && b.lv[0] <= e.lv + 12 && b.lv[1] >= e.lv - 6 && !(terr === 'cidade' && b.nome === 'Town guard')).map(b => ({ b, x: sorteio(`${semente}${b.nome}${e.dia}${pedido}`) % 1000 + ((e.vistos || []).includes(b.nome) ? 1000 : 0) })).sort((p, q) => p.x - q.x).slice(0, 2).map(x => x.b);
            if (l.length) linhas.push(`If trouble finds {{user}} here, and only if the scene leads there, it has a face: ${l.map(b => `${nomeCurto(b)} Lv ${nivelDe(b, e, semente)} (${listaDe(b, e, semente)}${b.sinal ? `; first sign: ${b.sinal}` : ''})`).join(' | ')}.`);
        }
    }
    // "I hunt a thought louse, then a sorrow finch and a liar's magpie": as outras, se a primeira caiu e estão ao alcance dele
    const primeira = escolhas.alvo?.id; const caiu = primeira && luta?.id === primeira && escolhas.dado?.tipo !== 'fuga' && (escolhas.dado?.escapou || !escolhas.dado?.vive && escolhas.dado?.res !== 'ruim');
    if (caiu) {
        const mais = fila(primeira);
        const vai = mais.map(b => { const l = novaLuta(b, nivelDe(b, e, semente), e, semente); return { b, id: b.nome, lv: l.lv, ok: l.lv <= e.lv - 5 || rnd() < limita(chance(e, l, pedido) + 0.15, 0.1, 0.97) }; }); const sim = vai.filter(x => x.ok), nao = vai.filter(x => !x.ok);
        if (sim.length) { escolhas.presas = sim.map(({ id, lv }) => ({ id, lv })); linhas.push(`The hunt goes on in this same reply. After the ${nomeSimples(primeira)}${escolhas.dado?.escapou ? ' has got away' : ''}, {{user}} finds and kills each of these, in this order, one short paragraph for each, all of them different in place and in death: ${sim.map(x => `${nomeCurto(x.b)} Lv ${x.lv}, knows ${Object.entries(x.b.skills).map(([s, r]) => `${s} (${r})`).join(', ')}${x.b.sinal ? ` (first sign: ${x.b.sinal})` : ''}`).join(' | ')}. After each one, its own line and no other: **[System] NAME killed.** What they knew is added to {{user}} by the game: no skill lines for them. Nothing else hunts him tonight, and he is still alone in the woods when the reply ends.`); }
        if (nao.length) { escolhas.naoAchou = nao.map(x => nomeSimples(x.id)); linhas.push(`He also looks for the ${escolhas.naoAchou.join(' and the ')}, and does NOT find it in this reply: a cold track, a feather, a warm hollow, and it is gone. It does not appear, does not die, and nothing is taken from it; it is still out there for another day.`); }
        if (sim.length && escolhas.fim) escolhas.fim = escolhas.fim.replace(/\]\s*$/, ` Then you go on and ${escolhas.dado?.escapou ? '' : 'also '}kill, one after the other: the ${sim.map(x => nomeSimples(x.id)).join(', the ')}.]`);
    }
    return { linhas, escolhas, luta, terr, casa: covil ? { resta: casa.resta, mae: !!casa.mae } : null, invento };
}

// ------------------------------------------------------------------ conferência da resposta (chamada pelo motor.js)

/** Este parágrafo mata o inimigo? Usado pelo servidor (plugins/rpg-fila) quando o dado disse que ele continua vivo. */
export function parMata(p, nome, bicho) {   // bicho: não é gente, e "he does not move" fala de outra pessoa
    const s = String(p).replace(/[*_]/g, '');
    if (/^\s*\[?System\]?/i.test(s)) return /\b(?:killed|slain|defeated|dies|dead|vanquished|destroyed|stolen|acquired|level up|gains? (?:a )?level)\b|\+\s*[\d,]+\s*E?XP/i.test(s) && !/vital signs|\bquest\b/i.test(s);
    const n = esc(String(nome).toLowerCase().split(' ').at(-1)); const quem = `(?:the |its |this |that )?(?:\\w+ )?(?:${n}|creature|beast|monster|thing|brute|it${new RegExp(`\\b(?:${n}|creature|beast|brute)\\b`, 'i').test(s) && !bicho ? '|he|she' : ''}|body|carcass)`;   // ele/ela só quando o parágrafo fala do inimigo
    const re = new RegExp([`${quem} (?:\\w+ )?(?:\\w+(?: \\w+ly)?,? and )?(?:topples|crumples|collapses|dies|drops dead|falls dead|goes (?:still|limp|slack)|stops (?:moving|breathing|twitching)|falls (?:still|silent)|hits the ground and)`,
        `${quem} (?:does not|doesn't|never|will not|won't) (?:get (?:back )?up|rise|move|stir|breathe)(?: again)?(?! (?:toward|towards|to|away|from|closer|forward|back|at|against|for|past|aside|out|like|when|until)\\b)`, `${quem} (?:is|lies) (?:\\w+ )?(?:dead|still(?=\\s*(?:[.,;!]|now|$))|motionless|lifeless|finished)`, `${quem} (?:crashes|falls|pitches|goes) (?:down )?(?:face-first|face first|forward) (?:in|on)to`,
        `(?:dead|fallen|lifeless|slain) (?:${n}|creature|beast)`, `(?:${n}|creature|beast)(?:'s)? (?:corpse|carcass|dead body)`, `(?:${n}|creature|beast)'s remains`, `(?:then|and|finally) (?:goes|falls|lies|is) (?:still|limp|slack|silent)(?=\\s*(?:[.,;!]|$))`, `(?:last|final|dying) breath`, `life (?:leaves|drains|fades|goes out)`, `(?:check|checks|search|searches|over|beside) the (?:body|corpse|carcass)`, `(?:kill|finish)(?:s|ed)? (?:it|him|her|the ${n})\\b`].map(x => `\\b${x}`).join('|'), 'gi');
    for (const m of s.matchAll(re)) {
        const antes = s.slice(Math.max(0, m.index - 28), m.index);
        if (/\b(?:not|never|isn't|won't|can't|cannot|almost|nearly|as if|like|if|until|before|to|could|might|should|would|play(?:s|ing)?)\b[^.!?]{0,16}$/i.test(antes)) continue;
        if (/["“][^"”]*$/.test(s.slice(0, m.index).split(/["”]\s/).at(-1)) && !/\bdead\b/i.test(m[0])) continue;   // dentro de fala
        return true;
    }
    return false;
}
const GOLPE = 'stab|driv|slash|cut|strik|crush|smash|swing|slam|bring|shoot|throw|hit|kill|finish|plung|thrust|chok|strangl|punch|kick|burn|blast|bur(?:y|ies)|hurl|bash|ram|twist|loos|releas|lung|charg|attack|spit|snap|pin|drown|push|step on|stomp|heav|launch|fling|flung|lob|batter|bludgeon|skewer|impal';
/** O modelo pôs na cena uma criatura que o código ofereceu e esqueceu a janela: sem ela o jogador não sabe com o que lida, e o nível mudava na resposta seguinte. */
export function anunciar(cru, e, oferta, B) {
    if (!oferta?.length || !B || e.luta || e.hp <= 0 || /\[System\][^\n]*\b(?:detected|encounter\w*|killed|slain|appears?|Lv \d+)\b/i.test(cru)) return cru;
    const PRESENTE = /\b(?:turns?|points?|stares?|watch(?:es)?|lowers?|crouch\w*|lung\w+|leaps?|charg\w+|snarls?|growls?|hiss\w*|emerges?|steps?|crawls?|creeps?|circles?|waits?|tilts?|rears?|snaps?|moves?|drops?|blocks?|stands?|sniffs?|bares?|strikes?|bites?|freezes|scuttles?|slides?|is merely|is (?:close|here|on you))\b/i, RASTRO = /\b(?:tracks?|prints?|spoor|skulls?|pelts?|hides?|bones?|carcass\w*|corpse|dead|droppings|nests?|story|stories|tales?|like an?|as an?|heard of|kind of)\b/i;
    const ps = cru.split(/\n{2,}/);
    for (let i = 0; i < ps.length; i++) {
        if (/^\W*\[?(?:System|Scene)\b/i.test(ps[i])) continue;
        for (const f of ps[i].replace(/["“][^"”]*["”]/g, ' ').split(/(?<=[.!?…])\s+/)) {
            const b = achar(f, B).map(x => x.b).find(b => oferta.some(o => o.n === b.nome)); if (!b || !PRESENTE.test(f) || RASTRO.test(f)) continue;
            const sk = Object.entries(oferta.find(o => o.n === b.nome).s || b.skills || {}).map(([n, r]) => `${n} (${r})`).join(', ');
            ps.splice(i + 1, 0, `**[System] Detected: ${b.nome} (Lv ${oferta.find(o => o.n === b.nome).lv})${sk ? ` | Skills: ${sk}` : ''}**`); return ps.join('\n\n');
        }
    }
    return cru;
}
/** Caça pequena morta só na narração ("The rat twitches once, then goes still"): entra a linha do abate, que vale EXP e skill como outra qualquer. */
export function presa(cru, e, msg, B) {
    if (e.luta || e.hp <= 0 || !B?.reMiudo || !/\b(?:hunt|trap|snare|catch|fish|kill|shoot|stalk|prey|rats?|rabbits?|hares?|birds?)\w*\b/i.test(msg || '') || /\[System\][^\n]*\b(?:killed|slain|dead|caught|captured|detected)\b/i.test(cru)) return cru;
    const ps = cru.split(/\n{2,}/); const FIM = /\b(?:goes|falls|lies|hangs) (?:still|limp|dead)\b|\b(?:is|drops) dead\b|\bdies\b|\bstops (?:moving|kicking|twitching|struggling|breathing)\b/i;
    for (let i = 0; i < ps.length; i++) {
        if (/^\W*\[?(?:System|Scene)\b/i.test(ps[i])) continue; const p = ps[i].replace(/["“][^"”]*["”]/g, ' '); const fs = p.split(/(?<=[.!?…])\s+/); const k = fs.findIndex(f => FIM.test(f) && !/\b(?:almost|nearly|as if|like|not|never|before|until)\b[^.!?]{0,20}$/i.test(f.slice(0, f.search(FIM)))); if (k < 0) continue;
        if (!/\byour?\b/i.test(`${ps.slice(0, i).filter(x => !/^\W*\[?System\b/i.test(x)).at(-1) || ''} ${p}`)) continue;
        const b = [fs[k], ...fs.slice(0, k).reverse()].map(f => acharMiudo(f, B) || achar(f, B)[0]?.b).find(Boolean); if (!b || b.corpo === 'humano' || b.lv[0] > 2) continue;
        ps.splice(i + 1, 0, `**[System] ${b.nome} killed.**`); return ps.join('\n\n');
    }
    return cru;
}
/** Ele lutou nesta resposta? "You drive the knife..." sim; "You watch as Varrick..." não. */
/** "I hunt small animals": bichinho, e nada maior. */
export const cacaMiuda = (pedido) => { const p = String(pedido || '').replace(/["“][^"”]*["”]/g, ' '); return PROCURA.test(p) && MIUDO.test(p); };
const MIUDO = /\b(?:small|little|tiny|weak|minor)\w*\b[^.!?\n]{0,24}\b(?:animals?|creatures?|things?|critters?|prey|monsters?|enem(?:y|ys|ies)|beasts?)\b|\b(?:bugs?|insects?|critters?|vermin|mice|mouse|frogs?|birds?|squirrels?|rodents?)\b|\b(?:bichinhos?|insetos?|animais pequenos|ratos?)\b/i;
export function lutou(prosa, msg) {
    const t = prosa.replace(/["“][^"”]*["”]/g, ' ');
    if (new RegExp(`\\byou (?:\\w+ ){0,3}?(?:${GOLPE})\\w*\\b|\\byour (?:\\w+ )?(?:blade|knife|dagger|sword|stone|rock|spear|arrow|axe|fist|skill|spell|flame|venom|web|horn|charge)\\w* (?:\\w+ ){0,2}(?:\\w+s|sinks?|bites?|finds?)\\b`, 'i').test(t)) return true;
    const m = String(msg || '').replace(/["“][^"”]*["”]/g, ' ');
    if (/\bI\b[^.!?\n]{0,30}\b(?:hunt|trap|snare|catch|fish|stalk)\w*\b/i.test(m) && /\b(?:strike|blow|stone|rock|blade|dagger|knife|trap|snare|hook|spear|throw|noose)\b[^.!?]{0,60}\b(?:connect|land|sink|find|crush|hit|snap|clos|bit|pin|tak)\w*/i.test(t)) return true;   // "The strike is quick, the stone connecting with a dull thud"
    return new RegExp(`\\bI (?:\\w+ ){0,3}?(?:${GOLPE}|fight)\\w*\\b`, 'i').test(m)
        || new RegExp(`\\bI\\b[^.!?\\n]*?(?:,|\\band|\\bthen) (?:\\w+ ){0,2}?(?:${GOLPE}|fight)\\w* (?:it|him|her|them|one|at|its|his|the)\\b`, 'i').test(m);   // "I hide, wait for it to come close and hit it with a stone"
}
/** "Mira puts a boot on its neck. The ogre doesn't move": morreu na narração, mesmo sem a linha do Sistema. */
const MORREU_GENTE = /\b(?:m[ae]n|wom[ae]n|leader|attacker|brute|slaver|bandit|thug|guard|cultist|pirate|he|she)\b[^.!?]{0,60}\b(?:dies|is dead|(?:falls|drops|lies|slumps) dead|stops breathing|(?:does not|doesn't|will not|won't|never) (?:get up|rise|move|breathe) again)\b|\b(?:last|dying|final) breath\b|\b(?:life|light) (?:leaves|drains from|goes out of|fades from) (?:his|her) (?:eyes|face)\b/i;
const ACABOU = "(?:\\w+ly )?(?:dies(?! (?:laughing|of (?:laughter|shame|boredom)))|is dead|(?:falls|drops|lies|slumps) (?:dead|lifeless)|stops (?:breathing|moving)|(?:does not|doesn't|will not|won't|never) (?:get up|rise|move|breathe) again|(?:takes|draws|breathes|lets out) (?:his|her|its|a) (?:last|final) breath)";
/** Gente com nome só morre quando a frase diz que foi ela: "the beast dies" ao lado dela não é a morte dela. */
function morreuGente(prosa, b) {
    const q = `(?:${b.chaves.map(esc).join('|')})`; const fs = prosa.replace(/["“][^"”\n]*["”]/g, '“…”').split(/(?<=[.!?…])\s+|\n+/).filter(f => f.trim() && !/^\W*\[?System/i.test(f));
    const nome = new RegExp(`\\b${q}\\b`, 'i'), dela = new RegExp(`\\b${q} ${ACABOU}\\b|\\b(?:life|light) (?:leaves|drains from|goes out of|fades from) (?:the )?${q}|\\b${q}['’]s (?:last|final) breath\\b`, 'i'), ele = new RegExp(`^\\W*(?:(?:and|then|but),? )*(?:he|she|it) ${ACABOU}\\b|\\b(?:life|light) (?:leaves|drains from|goes out of|fades from) (?:his|her|its) (?:eyes|face)\\b`, 'i');
    return fs.some((f, i) => !/\b(?:almost|nearly|as if|if|until|before|not) (?:\w+ ){0,3}(?:dead|dies)\b/i.test(f) && (dela.test(f) || ele.test(f) && nome.test(`${fs[i - 1] || ''} ${f}`)));
}
export function mortoNaProsa(prosa, luta, m) {
    const pessoa = m?.B?.porNome.get(luta.id); if (pessoa?.p) return morreuGente(prosa, pessoa);
    const fim = luta.id.toLowerCase().replace(/^the /, '').split(' ').at(-1); const nome = luta.gente ? `(?:${fim}|man|woman|leader|attacker|brute|guard)` : esc(fim); const mata1 = (p) => (luta.gente ? MORREU_GENTE.test(p) && !/\b(?:almost|nearly|not|as if|like) (?:\w+ ){0,2}(?:dead|dies)\b/i.test(p) : parMata(p, luta.id, !!m?.B?.porNome.get(luta.id) && m.B.porNome.get(luta.id).corpo !== 'humano')); /* cair ou desmaiar não é morrer */ const n = `(?:the |its |this )?(?:\\w+ )?${nome}`;
    const pega = m?.B?.porNome.get(luta.id)?.corpo; const ele = pega && pega !== 'humano' ? 'it' : 'it|he|she';
    const VIVO = new RegExp(`\\b(?:(?:${n}|(?:the|its|this|that) (?:\\w+ )?(?:creature|beast|monster|thing|brute)) (?:\\w+ )?(?:rises|gets (?:back )?up|moves again|stirs|lunges|roars|charges|opens (?:its|his|her) eyes|twitches|turns|snaps|leaps|circles|snarls|growls|attacks|swings|crawls|keeps (?:coming|moving)|is (?:back|still) (?:up|alive|breathing|moving))|(?:${ele}) (?:rises|gets up|moves again|stirs|lunges|roars|charges|opens (?:its|his|her) eyes|is (?:back|still) (?:up|alive|breathing)))\\b`, 'i');
    const pars = prosa.replace(/["“][^"”\n]*["”]/g, '“…”').split(/\n+/); const mata = pars.findLastIndex(p => !/^\W*\[?System/i.test(p) && mata1(p));
    if (mata >= 0 && !/\b(?:not|never|isn't) (?:quite )?dead\b/i.test(pars[mata]) && !(() => { const fs = pars[mata].split(/(?<=[.!?…])\s+/); const k = fs.findIndex(f => mata1(f)); return VIVO.test(fs.slice(Math.max(0, k)).join(' ')); })() && (luta.gente || !new RegExp(`\\b(?:the others|the rest of them|more of them|(?:another|other|second|more) ${nome}s?)\\b`, 'i').test(pars.slice(mata).join('\n')) && !VIVO.test(pars.slice(mata + 1).join('\n')))) return true;
    if (luta.gente) return false;   // "the fallen man", no meio de vários: só vale a frase que mata, e não o jeito de falar do caído
    const t = prosa.slice(-2600); if (new RegExp(`\\b(?:the others|the rest of them|more of them|(?:another|other|second|more) ${nome}s?)\\b`, 'i').test(t.slice(-900))) return false;
    const re = new RegExp([`${n}(?:'s)? (?:body|corpse|carcass)`, `${n}'s remains`, `(?:dead|fallen|lifeless) ${nome}`, `${n} (?:does not|doesn't|no longer) (?:move|breathe|get up)`, `${n} (?:is|lies|falls|drops|goes) (?:dead|still(?=\\s*(?:[.,;!]|now|$))|limp|lifeless|silent)`,   // "the wolf is still out there" está vivo
        `${n} dies\\b`, `(?:check|checks|search|searches|loots?|over|beside|by) the (?:body|corpse|carcass)`, `(?:it|he|she) (?:stops moving|does not get up|doesn't get up|dies|goes (?:still|limp))`, `life (?:leaves|drains from|fades from)`].map(x => `\\b${x}`).join('|'), 'gi');
    const ult = [...t.matchAll(re)].filter(x => !/\b(?:not|never|isn't|almost|nearly|as if|like|if|until|before)\b[^.!?]{0,18}$/i.test(t.slice(0, x.index))).at(-1); if (!ult) return false;
    // levantou de novo depois disso?
    const depois = t.slice(ult.index + ult[0].length); if (VIVO.test(depois) || new RegExp(`\\b(?:${n}|it) (?:\\w+ )?(?:growls|snarls|crouches|circles|watches|waits|retreats|limps|backs (?:away|off)|prepares|leaps|bares|sniffs)\\b`, 'i').test(depois)) return false;
    return !new RegExp(`\\b(?:${n}|it|he|she) (?:rises|gets up|moves again|stirs|lunges|roars|charges|opens (?:its|his|her) eyes|twitches|is (?:back|still) (?:up|alive|breathing))\\b`, 'i').test(t.slice(ult.index + ult[0].length));
}
const COISA = /\b(?:flowers?|blossoms?|moonbells?|herbs?|moss|mushrooms?|fung(?:us|i)|berr(?:y|ies)|seeds?|fruits?|bush(?:es)?|stones?|rocks?|crystals?|ore|vein|doors?|gates?|chests?|traps?|tripwires?|snares?|statues?|altars?|tracks?|footprints?|trail|camp|village|town|building|cave|entrance|ruins?|barrow|artifacts?|relics?|weapon|blade|sword|dagger|books?|scrolls?|scents?|smells?|sounds?|mana|aura|curse|ward|seal|rune|poison|blood|corpses?|bod(?:y|ies)|bones|remains|fire|smoke|water|river|bridge|wagon|boat|ship)$/i;
/** Janela "Detected: X (Lv 4) HP 50 | Skills: ...": nível, HP e ranks certos. Muda as linhas e abre a luta. */
export function corrigirDetectado(e, linhas, m) {
    const tudo = linhas.join('\n'); const alvo = achar(linhas[0].split(/\||\bSkills?\s*:/i)[0], m.B)[0]?.b;   /* só o nome: "Bark-Gnasher | Skills: Slime Trail" não é um slime */ const dito = Number(tudo.match(/\bLv\.?\s*(\d+)/i)?.[1]) || 0;
    if (!alvo && COISA.test(limpoNome(linhas[0]))) return linhas.map(l => l.replace(/\s*\(Lv\.?\s*\d+(?:\s*[-–]\s*\d+)?\)/gi, ''));   // "Detected: Moonbell Flower (Lv 5)": flor, porta e pegada não brigam
    if (!alvo && !dito) return linhas;
    const luta = alvo ? novaLuta(alvo, dito || (m.visto?.(alvo) ?? nivelDe(alvo, e, m.semente)), e, m.semente) : { id: limpoNome(linhas[0]), lv: Math.min(dito, 99), porte: 'normal', r: 0 };
    if (!alvo && m.morreAqui?.(luta.id)) luta.lv = Math.min(luta.lv, e.lv + 4);   // inventada e morta na mesma resposta: não podia ser tão acima dele
    const velho = !alvo && e.bichos?.[luta.id]; if (velho) luta.lv = Math.max(velho.lv - 2, Math.min(velho.lv + 4, luta.lv));   // inventada e já vista: continua a mesma
    const teto = Math.min(RANKS.length - 1, idx(rankDoNivel(luta.lv)) + 1); const achadas = {};
    const novas = linhas.map(l => l.replace(/\bLv\.?\s*\d+(?:\s*[-–]\s*\d+)?/gi, `Lv ${luta.lv}`).replace(/\bHP\s*:?\s*\d+(?:\s*\/\s*\d+)?/gi, `HP ${vida(luta.lv, luta.porte)}`)
        .replace(/([A-Z][\w'’-]*(?: (?:of|the|[A-Z][\w'’-]*))*)\s*\((?:Rank\s*)?(EX|S\+|SS|S|A|B|C|D|E|F)\)/g, (t, nome, r) => {
            const certo = alvo?.skills[nome] || velho?.s?.[nome] || RANKS[Math.min(teto, idx(r === 'SS' ? 'S+' : r))]; achadas[nome] = certo; return `${nome} (${certo})`;
        }));
    if (velho && !Object.keys(achadas).length) Object.assign(achadas, velho.s);
    // "Dire Wolf | Skills: Strong Jaw (D), Pack Hunter (E)": ele está na lista, e as skills dele são as da lista (Keen Nose, Pack Tactics)
    const minhas = Object.entries(alvo?.skills || {}); if (minhas.length && Object.keys(achadas).length && !Object.keys(achadas).some(n => alvo.skills[n])) {
        const k = novas.findIndex(l => Object.keys(achadas).some(n => l.includes(`${n} (`))); const certas = minhas.map(([n, r]) => `${n} (${r})`).join(', '); const nomes = Object.keys(achadas).map(esc).join('|');
        if (k >= 0) { novas[k] = novas[k].replace(new RegExp(`(?:${nomes}) \\([^)]*\\)(?:\\s*(?:,|and|&)\\s*(?:${nomes}) \\([^)]*\\))*`), certas); for (const n of Object.keys(achadas)) delete achadas[n]; Object.assign(achadas, alvo.skills); }
    }
    if (alvo && !dito) novas[0] = novas[0].replace(/^(\W*(?:\[System\]\W*)?[^:\n]*:\s*)([^|(.,*\n]+?)(?=\s*(?:[|(.,*]|$))/, (_, x, n) => `${x}${n} (Lv ${luta.lv})`);   // sem nível na janela: o jogador precisa saber com quem lida
    if (luta.raro && !achadas[luta.raro]) {   // o modelo esqueceu justamente a que ninguém mais tem
        const r = luta.skills[luta.raro], k = novas.findIndex(l => /\bSkills?\s*:/i.test(l)); achadas[luta.raro] = r; if (Object.keys(achadas).length === 1) Object.assign(achadas, luta.skills);
        const t = `${luta.raro} (${r})`; if (k >= 0) novas[k] = novas[k].replace(/(\s*\**\s*)$/, `, ${t}$1`); else novas[0] = novas[0].replace(/(\s*\**\s*)$/, ` | Skills: ${t}$1`);
    }
    if (Object.keys(achadas).length) luta.skills = achadas;   // o que a janela mostrou é o que ele pode levar
    const humano = !alvo && /\b(human|elf|dwarf|man|woman|merchant|villager|hunter|child|adventurer)\b/i.test(linhas[0]);
    if (!humano) e.luta = { ...luta, nova: true };
    if (!humano && !alvo && luta.id) {   // entra no bestiário deste jogo e pode voltar a aparecer
        e.bichos = { ...(e.bichos || {}), [luta.id]: { lv: luta.lv, s: { ...(velho?.s || {}), ...achadas }, t: terreno(e.lugar), ...(e.regiao ? { r: e.regiao } : {}), ...(velho?.d ? { d: velho.d } : {}) } };
        const ns = Object.keys(e.bichos); if (ns.length > 24) delete e.bichos[ns[0]];
    }
    return novas;
}
const limpoNome = (l) => l.replace(/^[^:]*:\s*/, '').replace(/[*(\[].*$/, '').replace(/\bLv\b.*$/i, '').replace(/\bx\s*\d+.*$/, '').trim().slice(0, 40) || 'the enemy';

/** Inimigo de que a linha fala: o citado, o da luta atual, ou o que tem nível escrito. */
function daLinha(l, e, m) {
    const b = achar(l, m.B)[0]?.b || MORREU.test(l) && acharMiudo(l, m.B); const dito = Number(l.match(/\bLv\.?\s*(\d+)/i)?.[1]) || 0;
    if (b) return e.luta?.id === b.nome ? e.luta : novaLuta(b, dito || (m.visto?.(b) ?? nivelDe(b, e, m.semente)), e, m.semente);
    if (e.luta) return e.luta;
    return dito ? { id: '', lv: Math.min(dito, e.lv + 25), porte: 'normal', r: 0 } : null;
}
const NUM = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, dozen: 12 };
export const quantos = (l) => limita(Number(l.match(/\bx\s*(\d+)/i)?.[1] || l.match(/\b(\d+)\s*(?:x\b|(?:[a-z-]+ ){0,2}[a-z]+(?:s|ies)\b[^.]*(?:killed|slain|defeated|crushed))/i)?.[1]) || NUM[l.match(/\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|dozen) (?:[a-z-]+ ){0,2}[a-z]+(?:s|ies)\b[^.]*(?:killed|slain|defeated|crushed)/i)?.[1]?.toLowerCase()] || 1, 1, 12);
/** EXP certo para uma linha de [System]. abate: a linha fala de morte. */
export function expCerta(l, x, e, m, abate) {
    const teto = precisa(e.lv);
    if (!abate) return Math.min(x, Math.max(3, Math.round(teto * (/\bquest|mission|contract|bounty\b/i.test(l) ? 0.2 : 0.05))));   // reconhecer um mimic não vale um sexto do nível
    const luta = daLinha(l, e, m);
    if (!luta) return Math.min(x, expAbate(e.lv + 2, e.lv));
    if (quantos(l) >= 3 && PORTE[luta.porte].exp >= 4) return Math.min(expAbate(Math.min(luta.lv, e.lv + 1), e.lv, 'enxame') * quantos(l), Math.round(teto * 0.6));   // doze de uma vez não são doze chefes
    return Math.min(expAbate(luta.lv, e.lv, luta.porte) * quantos(l), Math.round(teto * (PORTE[luta.porte].exp >= 4 ? 2.5 : 1.05)));
}
/** Rank com que uma skill pode ser roubada: o do bestiário, ou no máximo o do inimigo. */
export function rankDoRoubo(nome, rank, l, e, m) {
    if (m.daSerie?.[nome]) return m.daSerie[nome];   // várias presas na mesma mensagem: o rank é o do bicho que sabia
    const luta = daLinha(l, e, m) || m.ultimo; const b = luta && m.B.porNome.get(luta.id);
    if (b?.skills[nome]) return b.skills[nome];
    const dele = luta?.skills || m.bichos?.[luta?.id]?.s || {}; const igual = Object.keys(dele).find(k => k.toLowerCase() === nome.toLowerCase()); if (igual) return dele[igual];   // criatura inventada: a skill sai com o rank que ela mostrou
    const teto = luta ? idx(rankDoNivel(luta.lv)) : idx(rankDoNivel(e.lv)) + 1;
    return RANKS[Math.min(idx(rank), teto, RANKS.length - 1)];
}
/** O bicho apareceu sem ele procurar: lutar, se esconder ou dar a volta é escolha do jogador, e não da Mira. */
const DELE = ' Once it has shown itself it is still there, near and alive, when the reply ends: the others get ready, warn or argue, but nobody kills it, slips past it or pulls {{user}} away. To fight it or leave it is his choice.';
/** Dano dito pelo modelo, trazido para a faixa que esse inimigo pode causar. */
export function danoCerto(n, l, e, m, dado = null) {
    // o dado disse que deu certo e sem custo: o espinho ou o tropeço que o modelo inventou é um arranhão
    if (!e.luta && dado && dado.tipo !== 'luta' && !dado.dano && ['otimo', 'bom'].includes(dado.res) && !/\b(?:fall|fell|poison\w*|venom\w*|burn\w*|fever|bleed\w*|hunger|cold|drown\w*|cost|price)\b/i.test(l)) return Math.min(n, Math.max(2, Math.round(e.hpMax * 0.02)));
    if (!e.luta || /\b(fall|fell|poison|venom|burn|hunger|cold|drown|cost|price|thorns?|branch(?:es)?|brambles?|splinters?|roots?|gravel|scrapes?|stumbles?|trip(?:s|ped)?|nail|broken glass|exhaustion)\b/i.test(l)) return Math.min(n, Math.max(5, Math.round(e.hpMax * 0.4)));
    const [a, b] = golpeNoJogador(e, m.tabela, e.luta);
    return limita(n, Math.max(1, Math.round(a * 0.4)), Math.round(b * 1.9));
}

const FOI = /\b(?:flees?|fled|fleeing|bolts?|vanish\w*|disappear\w*|retreats?|(?:darts?|scurr(?:y|ies)|slinks?|slithers?|runs?|lopes?|flies|flaps?|hops?|trots?|bounds?|scuttles?) (?:away|off|back into|into the)|(?:is|are) gone)\b/i;
/** O bicho apareceu e fugiu na mesma resposta, e a história seguiu: não há luta esperando por ele. */
function foiEmbora(luta, corpo, nivel = 0) {
    const nome = luta.id.toLowerCase().split(' ').at(-1); const i = corpo.toLowerCase().lastIndexOf(nome); if (i < 0) return false;
    const depois = corpo.slice(i); if (depois.length > 900 && FOI.test(corpo.slice(Math.max(0, i - 40), i + 260))) return true;
    return depois.length > 1100 && (luta.porte === 'pequeno' || luta.lv < nivel);   // bicho fraco de que a história já se esqueceu
}
const BRIGA = /\b(lunges?|attacks?|charges?|leaps?|snarls?|hisses|draws? (?:a|his|her|its) (?:knife|sword|blade|bow)|blocks? (?:your|the) (?:way|path)|claws?|fangs?|swings?|circles?|crouch\w*|surrounds?|raises? (?:a|his|her|its) (?:club|axe|spear|sword)|hasn't noticed|has not noticed)\b/i;
const CHEGOU = /\b(?:emerges?|steps? (?:out|from|into|forward)|appears?|comes? (?:out|through|at)|bursts?|drops? (?:from|down)|watch(?:es)? you|rush(?:es)?|closes? in|moves? (?:in|toward)|stands? (?:over|between|in))\b/i;
const MORTA = /\b(?:falls?|fell|dead|dies|died|collapses?|lifeless|bod(?:y|ies)|corpses?|carcass(?:es)?|slumps?|flees?|fled|runs? (?:off|away)|vanish\w*|disappears?|retreats?|scrambles? (?:off|away|back)|gone|remains of|could|might|may|would|if)\b/i;
/** Frases do fim da resposta em que há outro inimigo do mesmo tipo de pé, depois de um morrer. Fala não conta: "or we fight another one". */
function outroDe(id, corpo) {
    const nome = esc(String(id || 'enemy').toLowerCase().split(' ').at(-1));
    const re = new RegExp(`\\b(?:more of them|the others|the rest of them|(?:another|(?:a|the) (?:other|second|third|new|fresh|larger|bigger|taller|smaller|last|next)|remaining|more|two|three|four|five) (?:\\w+ )?(?:${nome}|one)s?(?! (?:of|after|immediately)))\\b`, 'i');
    return corpo.slice(-1100).replace(/["“][^"”]*["”]/g, ' ').replace(/another one,/gi, '').split(/(?<=[.!?…])\s+|\n+/).filter(f => re.test(f) && !MORTA.test(f));
}
/** Depois da resposta: a luta continua, muda de inimigo ou acabou. */
export function atualizarLuta(e, corpo, m, morreu) {
    e.terr = terreno(e.lugar, e.terr);
    if (morreu.length) {
        e.vistos = [...(e.vistos || []), ...morreu].slice(-5);
        if (!e.luta || morreu.includes(e.luta.id)) {
            const id = e.luta?.id || morreu.at(-1); if (CH.ehChefe(m.B.porNome.get(id)?.porte)) { e.luta = null; return; }   // chefe é um só: "another, and another" são os pequenos fugindo
            const frases = outroDe(id, corpo);
            if (!frases.length || !e.luta) {
                e.luta = null; const b = m.B.porNome.get(id);
                if (b && frases.some(f => BRIGA.test(f) || CHEGOU.test(f))) e.luta = novaLuta(b, nivelDe(b, e, m.semente), e, m.semente);   // "A second goblin emerges from the mist"
                else {   // morreu um lobo e chegou outra coisa
                    const resto = corpo.slice(Math.max(corpo.length - 1500, corpo.search(/\b(?:killed|slain|defeated)\b(?![\s\S]*\[System\][^\n]*\b(?:killed|slain|defeated)\b)/i))).replace(/["“][^"”]*["”]/g, ' ');
                    const x = achar(resto, m.B).find(x => !morreu.includes(x.b.nome) && x.b.corpo !== 'humano');
                    if (x && resto.split(/(?<=[.!?…])\s+|\n+/).some(f => !/\[System\]|\[Scene/.test(f) && achar(f, m.B).some(y => y.b === x.b) && BRIGA.test(f) && !MORTA.test(f))) e.luta = novaLuta(x.b, nivelDito(x.b, resto) ?? nivelDe(x.b, e, m.semente), e, m.semente);
                }
                return;
            }
        }
    }
    if (e.luta?.nova) { delete e.luta.nova; if (foiEmbora(e.luta, corpo, e.lv)) e.luta = null; return; }
    const fim = corpo.slice(-1800);
    if (!e.luta) {   // luta que começou sem janela "Detected": precisa de palavras de briga perto do nome
        const frases = fim.split(/(?<=[.!?…"”])\s+|\n+/); const cita = achar(fim, m.B).find(x => !x.b.p);
        if (cita && !((e.abatidos?.ids || []).includes(cita.b.nome) && !OUTRO.test(fim)) && frases.some(f => achar(f, m.B).some(x => x.b === cita.b) && BRIGA.test(f))
            && !(cita.b.corpo === 'humano' && e.com.some(n => achar(n, m.B).length))) e.luta = novaLuta(cita.b, nivelDito(cita.b, fim) ?? m.visto?.(cita.b) ?? nivelDe(cita.b, e, m.semente), e, m.semente);
        return;
    }
    const b = m.B.porNome.get(e.luta.id); const nome = e.luta.id.toLowerCase().split(' ').at(-1);
    // vale o fim da resposta: lembrar do bicho no começo ("the creature's eyes linger in your mind") não é continuar lutando
    const final = corpo.slice(-Math.max(1300, Math.round(corpo.length * 0.45)));
    // "the man with the club": a história não diz "slaver", e a luta é a mesma
    const cena = m.segue === e.luta.id /* o dado disse que ela está de pé: "the spider", "the thing" é ela */ || (b ? achar(final, m.B).some(x => x.b === b) : final.toLowerCase().includes(nome)) || !!e.luta.gente && final.replace(/["“][^"”]*["”]/g, ' ').split(/(?<=[.!?…])\s+/).some(f => (GENTE_ARMADA.test(f) || /\b(?:the others|the rest of them|they)\b/i.test(f)) && (BRIGA.test(f) || AMEACA.test(f) || ARMA_NA_MAO.test(f)));
    if (!cena) { e.luta.some = (e.luta.some || 0) + 1; if (e.luta.some >= 1) e.luta = null; return; }
    e.luta.r++;
    if (e.luta.r > 8) e.luta = null;   // ninguém luta oito respostas: ficou para trás
}
