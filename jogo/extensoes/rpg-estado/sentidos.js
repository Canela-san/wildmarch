// Perceber: som, cheiro, calor, tremor, magia, perigo... O código sabe o que há de verdade em volta (o bicho sorteado, quantos restam no ninho,
// quem quer mal a ele) e entrega isso a quem tem o sentido certo; o modelo só mostra. A Argus junta os sentidos numa skill que nunca dorme.
// O que cada um alcança em cada rank está em mundo/skills.py (sente="heat", "tremor"...).
import { RANKS, NIVEL_MIN } from './regras.js';

// n: nome para a tela. As chaves não podem repetir as de sombra.js e mente.js
export const ARTES = {
    sound: { n: 'echoes' }, hear: { n: 'whispers' }, scent: { n: 'scents' }, dark: { n: 'the dark' }, far: { n: 'far sight' }, track: { n: 'tracks' }, heat: { n: 'warmth' }, tremor: { n: 'tremors' }, thread: { n: 'threads' },
    danger: { n: 'danger' }, omen: { n: 'the blow to come' }, mana: { n: 'magic' }, appraise: { n: 'the worth of things' }, past: { n: 'memories of things' }, life: { n: 'lives' }, ways: { n: 'hidden ways' }, flaw: { n: 'weak points' },
    air: { n: 'the air' }, spark: { n: 'nerves' }, north: { n: 'the way back' }, taste: { n: 'poisons' },
};
const idx = (r) => Math.max(0, RANKS.indexOf(r)); const rankDoNivel = (lv) => RANKS.findLast(r => lv >= NIVEL_MIN[r]) || 'F';
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ACHA = new Set(['sound', 'hear', 'scent', 'dark', 'far', 'track', 'heat', 'tremor', 'thread', 'life', 'air', 'spark', 'danger', 'omen']);   // dizem que há alguém ali
const OCO = new Set(['ways', 'tremor', 'sound', 'air', 'heat', 'mana', 'flaw']);   // dizem que a parede é oca

// skill inventada, que não está na tabela: quem diz o sentido é o nome
const PELO_NOME = [
    [/\b(?:thermal|heat|infra ?red|warmth) ?(?:vision|sight|sense|sensing|eyes?)\b/i, 'heat'], [/\b(?:seismic|tremor|vibration|earth|ground) ?(?:sense|sensing|sight|feel\w*|reading)?\b.*(?:sense|sensing|sight|feel\w*|reading)/i, 'tremor'], [/\b(?:danger|threat|hostility|killing intent) (?:sense|detection|sensing)\b/i, 'danger'],
    [/\b(?:sixth sense|premonition|foresight|precognition|future sight)\b/i, 'omen'], [/\b(?:mana|magic|arcane|spell|aura) (?:sight|sense|vision|eyes?|detection|sensing)\b/i, 'mana'], [/\b(?:apprais\w*|identify|analy[sz]\w*)\b/i, 'appraise'], [/\b(?:psychometry|object memory)\b/i, 'past'],
    [/\b(?:echo ?locat\w*|sonar|echo (?:sight|sense))\b/i, 'sound'], [/\b(?:sharp|keen|acute|enhanced|super) (?:ears?|hearing)\b/i, 'hear'], [/\b(?:keen|sharp|blood) (?:nose|scent|smell)\b/i, 'scent'], [/\b(?:dark ?vision|dark ?sight|night (?:sight|eyes?)|low[- ]light vision)\b/i, 'dark'],
    [/\b(?:hawk|eagle|far|sharp|keen) ?(?:eyes?|sight|vision)\b/i, 'far'], [/\b(?:life|blood|heartbeat|pulse) (?:sense|sight|detection|sensing)\b/i, 'life'], [/\b(?:weakness|flaw|weak ?point) (?:sight|sense|detection|eyes?)\b/i, 'flaw'], [/\b(?:whisker|air|wind) (?:sense|sensing|reading)\b/i, 'air'],
    [/\b(?:electro\w*|static) ?(?:sense|sensing|reception)?\b(?=.*(?:sens|recept))/i, 'spark'], [/\b(?:direction|compass|homing) (?:sense|instinct)\b/i, 'north'], [/\b(?:poison|venom|toxin) (?:taste|sense|detection)\b/i, 'taste'],
];
/** Os sentidos de uma skill: os que ela guardou, os da tabela, ou o que o nome diz. [] = não é um sentido. */
export function artesDe(skill, tabela) {
    const g = (skill?.tipos || []).filter(t => ARTES[t]); if (g.length) return g; const s = tabela?.[skill?.nome]; if (s) return s.sente || [];
    if (/\b(?:mind|emotion|intent|truth|thought|resist\w*|ward|attack|strike)\b/i.test(skill?.nome || '')) return []; const m = PELO_NOME.find(([re]) => re.test(skill?.nome || '')); return m ? [m[1]] : [];
}
export const mestreDosSentidos = (k, tabela) => (k?.faz || tabela?.[k?.nome]?.faz) === 'sentido';
export const ingrediente = (nome, tabela) => { const t = tabela[nome]; return !t?.faz && !t?.unica && artesDe({ nome }, tabela).length > 0; };
const rankDaArte = (k, a) => (idx(k.rk?.[a] || 'F') > idx(k.rank) ? k.rk[a] : k.rank);
/** O melhor que ele tem deste sentido: { s, r } ou undefined. */
export const maior = (e, tabela, a) => (e.skills || []).filter(k => artesDe(k, tabela).includes(a)).map(k => ({ s: k.nome, a, r: mestreDosSentidos(k, tabela) ? rankDaArte(k, a) : k.rank })).sort((x, y) => idx(y.r) - idx(x.r))[0];

// ------------------------------------------------------------------ os que nunca dormem

const AVISA = {   // quanto cada sentido ajuda a perceber antes, em cada tipo de cilada
    noite: { danger: 1, omen: 0.6, tremor: 0.5, hear: 0.5, thread: 0.6, life: 0.4, heat: 0.35, sound: 0.35, scent: 0.35, air: 0.3, spark: 0.2, dark: 0.15 },
    traicao: { danger: 1, omen: 0.6, hear: 0.45, past: 0.2, spark: 0.2, scent: 0.2, heat: 0.15, life: 0.1 },
    copo: { taste: 1.2, danger: 0.8, omen: 0.6, scent: 0.35, mana: 0.2, hear: 0.2 },
};
/** A chance de perceber antes: { p: 0 a 0,85, s: a skill que percebeu, r, a }. */
export function alerta(e, tabela, oque) {
    let falha = 1, melhor = null; for (const [a, w] of Object.entries(AVISA[oque])) { const m = maior(e, tabela, a); if (!m) continue; const v = Math.min(0.85, w * (0.12 + 0.11 * idx(m.r))); falha *= 1 - v; if (!melhor || v > melhor.v) melhor = { ...m, v }; }
    return { p: Math.min(0.85, 1 - falha), ...(melhor || {}) };
}
const PERCEBE = { danger: 'the skin of his neck goes tight before he knows why', omen: 'his body has already moved half a step before he understands it', tremor: 'a weight that should not be there comes up through the ground', hear: 'he hears what was not meant for him', thread: 'a thread trembles', life: 'one life too many, close', heat: 'a warm shape where there should be cold', sound: 'an echo comes back wrong', scent: 'a smell that does not belong', air: 'the air moves where nobody moved', spark: 'a muscle tightens, near', dark: 'the dark has an edge in it', taste: 'the tongue knows it first', mana: 'a thin color of magic on it', past: 'the thing in his hand remembers another hand' };
/** Ele percebeu a cilada: a linha para o modelo. */
export const avisado = (m, oque) => `{{user}} is warned in time by ${m.s} (${m.r}): ${PERCEBE[m.a]}. What was about to happen: ${oque}. It has NOT happened yet. Show the warning through that sense and the one thing he notices because of it, then stop there: what he does about it is his choice.`;
/** O sentido que entrega quem se esconde: o melhor dos que servem. */
export const vigia = (e, tabela) => [...ACHA].map(a => maior(e, tabela, a)).filter(Boolean).sort((x, y) => idx(y.r) - idx(x.r))[0] || null;

/** O que os sentidos mudam no dado. Devolve { chance, golpe, linhas }. */
export function ajuste(e, op) {
    const { tipo, tabela, lista = [] } = op; const r = { chance: 0, golpe: 1, linhas: [] }; const n = (a) => { const m = maior(e, tabela, a); return m ? idx(m.r) + 1 : 0; };
    if (tipo === 'luta') {
        const omen = maior(e, tabela, 'omen'), flaw = maior(e, tabela, 'flaw'); r.chance = 0.012 * n('flaw') + 0.01 * n('omen') + 0.006 * Math.max(n('spark'), n('air'), n('danger')) + (lista.length ? 0.04 : 0); r.golpe = 1 - 0.04 * n('omen'); if (op.soOlha) { r.chance += 0.08; r.golpe *= 0.75; r.linhas.push('He spends this moment reading the enemy instead of striking: he sees the next blow coming better than he would have.'); }
        if (omen) r.linhas.push(`${omen.s} (${omen.r}): {{user}}'s body starts to move before the blow does. Where he dodges in this reply, that is how.`);
        if (flaw && op.fraco) r.linhas.push(`${flaw.s} (${flaw.r}) shows him where it gives way: ${op.fraco}.`);
    } else if (['furtivo', 'fuga', 'arriscado'].includes(tipo)) r.chance = 0.012 * Math.max(...[...ACHA].map(n)) + (tipo === 'arriscado' ? 0.01 * Math.max(n('flaw'), n('ways')) : 0) + (lista.length ? 0.04 : 0);
    r.chance = Math.min(op.soOlha ? 0.2 : 0.15, r.chance); r.golpe = Math.max(op.soOlha ? 0.5 : 0.68, r.golpe); return r;
}

// ------------------------------------------------------------------ quando ele procura de propósito

const R = (t) => new RegExp(t.replaceAll('~', '[^.!?]{0,34}'), 'i'); const VER = '(?:sense|feel|detect|look|search|check|scan|find|seek|see|study|read|watch|sinto|sentir|procuro|vejo|detecto)\\w*';
const PEDE = {
    sound: R('\\becho ?locat\\w*|\\bclick(?:s|ing)?\\b~\\b(?:tongue|throat|listen|echo\\w*|dark)\\b|\\blisten\\b~\\bechoe?s?\\b'), hear: R('\\blisten(?:s|ing)?\\b (?:for|at|closely|carefully|hard|through|behind)\\b|\\beavesdrop\\w*|\\b(?:put|press)\\b~\\bears?\\b~\\b(?:to|on|against)\\b|\\bescuto\\b~\\b(?:porta|parede|passos)\\b'),
    scent: R('\\bsniff\\w*|\\bsmell (?:for|the air|around|them|it|him|her|out)\\b|\\b(?:follow|catch|pick up|track|find)\\b~\\b(?:scent|smell)\\b|\\bfarej\\w+'), dark: R('\\b(?:see|look|peer|stare)\\b~\\b(?:in|into|through) the (?:dark|darkness|night)\\b'),
    heat: R(`\\b(?:thermal|heat) (?:vision|sight|sense)\\b|\\b(?:body heat|heat signatures?|warm bod(?:y|ies))\\b|\\b${VER}\\b~\\b(?:heat|warmth|calor)\\b`), tremor: R('\\b(?:vibrations?|vibra[çc](?:[ãa]o|[õo]es)|seismic)\\b|\\b(?:put|press|lay|place|set|rest)\\b~\\b(?:hands?|palms?|feet|foot|fingers?|ear)\\b~\\b(?:on|to|against) the (?:ground|floor|earth|stones?|wall)\\b|\\bfeel the (?:ground|earth|floor)\\b'),
    danger: R(`\\b${VER}\\b~\\b(?:danger|killing intent|hostil\\w+|threats?|traps?|ambush\\w*|bad intentions?|perigo|armadilhas?)\\b|\\b(?:am I|are we|if (?:I am|I'm|we are|we're)|somebody|someone)\\b~\\bfollow(?:ed|ing)\\b`),
    mana: R(`\\b${VER}\\b~\\b(?:magic\\w*|mana|enchant\\w*|spells?|runes?|formulas?|wards?|curses?|magia)\\b`), appraise: R("\\bapprais\\w*|\\b(?:check|read|see)\\b~\\b(?:his|her|its|their|the \\w+'s) (?:level|status|window|skills?)\\b|\\bavali(?:o|ar)\\b"),
    past: R('\\b(?:what|who|whose)\\b~\\b(?:used|owned|held|made|touched)\\b~\\b(?:this|it|the)\\b|\\bmemor(?:y|ies) of (?:this|the|it)\\b'), life: R(`\\b${VER}\\b~\\b(?:life|living things?|heartbeats?|lives|anyone alive|vida)\\b`),
    ways: R('\\b(?:secret|hidden|concealed) (?:doors?|passages?|rooms?|ways?|compartments?|exits?|levers?|tunnels?|cellars?|caches?)\\b|\\b(?:passagens?|portas?) secretas?\\b|\\b(?:hollow (?:walls?|floors?|spots?))\\b'), far: R('\\b(?:scan|search|study|watch|look (?:at|over))\\b~\\b(?:horizon|distance|treelines?|rooftops?|hills|valley)\\b'),
    flaw: R('\\b(?:find|look|search|study|see|read|spot|watch)\\b~\\b(?:weak (?:points?|spots?)|weakness\\w*|flaws?|openings?|pontos? fracos?)\\b'), air: R('\\bfeel\\b~\\b(?:the air|a draft|drafts?|air (?:move|current)\\w*|breeze)\\b'), north: R('\\b(?:which way is|find|know) north\\b|\\bfind (?:my|our|the) way (?:back|out|home)\\b|\\bget (?:my|our) bearings\\b'),
    taste: R('\\b(?:taste|smell|check|test)\\b~\\b(?:for poison|poison(?:ed|s)?|drugged|venom)\\b'), track: R('\\b(?:look for|follow|read|search for|find|study)\\b~\\b(?:tracks?|footprints?|trail|pegadas?|rastros?)\\b'), thread: R('\\bfeel\\b~\\b(?:threads?|my webs?|my silk)\\b'),
};
const TUDO = R('\\bscan(?:s|ning)?\\b(?! the (?:book|page|letter|crowd for a))|\\b(?:use|open|sharpen|focus|extend|spread|stretch|sweep|reach out with|uso|abro)\\b~\\b(?:my |all |the |meus )(?:my )?senses|\\bsense my surroundings\\b|\\buso (?:todos )?(?:os )?meus sentidos\\b');
const semFala = (p) => String(p || '').replace(/\(?\s*OOC\b[\s\S]*/i, '').replace(/["“][^"”]*["”]/g, ' ');
export const artesPedidas = (p) => Object.entries(PEDE).filter(([, re]) => re.test(semFala(p))).map(([a]) => a);
/** Os sentidos que ele usou de propósito: [{ s, a: [artes], r, mp, novo }]. */
export function usadas(e, pedido, tabela) {
    const p = semFala(pedido); if (!p.trim()) return []; const meus = (e.skills || []).filter(k => artesDe(k, tabela).length); if (!meus.length) return [];
    if (/\b(?:fuse|fusing|merge|combine|fundo|fundir|junto|steal|learn|sell|buy)\b/i.test(p) || /\b(?:don't|do not|won't|never|without)\b[^.,;!?]{0,12}\b(?:use|using|look|scan|listen)\b/i.test(p)) return [];
    const cita = (n) => new RegExp(`\\b${esc(n)}\\b`, 'i').test(p); const mestre = meus.find(k => mestreDosSentidos(k, tabela)); const PROC = /\b(?:hunt|look(?:ing)? for|search(?:ing)? for|find|seek)\b[^.!?]{0,30}\b(?:with|that has|that have|who has)\b/i.test(p);   // "a snake with Thermal Vision": é a skill do bicho
    const citados = meus.filter(k => cita(k.nome) && !(PROC && !new RegExp(`\\b(?:use|using|with my|my)\\b[^.!?]{0,12}\\b${esc(k.nome)}\\b`, 'i').test(p))); if (/\?\s*$/.test(p.trim()) && !/\b(?:I|we|uso)\b[^.!?]{0,16}\b(?:use|open|focus|click|sniff|listen|scan|look|search|feel|sense|uso)\b/i.test(` ${p}`)) return [];
    let resto = p; for (const n of meus.map(k => k.nome)) resto = resto.replace(new RegExp(`\\b${esc(n)}\\b`, 'gi'), ' '); const pediu = PROC ? [] : Object.entries(PEDE).filter(([, re]) => re.test(resto)).map(([a]) => a); const tudo = TUDO.test(resto); const out = [];
    const engolidas = mestre && !PROC ? Object.keys(tabela).filter(n => ingrediente(n, tabela) && !meus.some(k => k.nome === n) && cita(n)).flatMap(n => tabela[n].sente || []) : [];   // "I use Night Vision", que já entrou na Argus
    if (mestre && (citados.includes(mestre) || engolidas.length || pediu.length || tudo)) {
        const sabe = artesDe(mestre, tabela); const quer = [...new Set([...engolidas, ...pediu])]; const tem = quer.filter(a => sabe.includes(a)), falta = quer.filter(a => !sabe.includes(a) && !meus.some(k => k !== mestre && artesDe(k, tabela).includes(a)));
        const a = tem.length ? tem : falta.length && !tudo && !citados.includes(mestre) ? [] : sabe; if (a.length) out.push({ s: mestre.nome, a, r: a.map(x => rankDaArte(mestre, x)).sort((x, y) => idx(y) - idx(x))[0], mp: 5 });
        if (falta.length) out.push({ s: mestre.nome, a: falta.slice(0, 1), r: mestre.rank, mp: out.length ? 0 : 5, k: 0.5, novo: true });
    }
    for (const k of meus) if (k !== mestre && !out.some(o => o.s === k.nome)) { const as = artesDe(k, tabela); if (citados.includes(k) || tudo || pediu.some(x => as.includes(x) && !out.some(o => o.a.includes(x)))) out.push({ s: k.nome, a: as, r: k.rank, mp: /passive/.test(tabela[k.nome]?.tipo || 'passive') ? 0 : +((tabela[k.nome]?.base || k.desc || '').match(/(\d+) MP/g)?.at(-1)?.match(/\d+/)[0] || (tabela[k.nome] ? 0 : 3)) }); }
    return out.slice(0, tudo ? 20 : 5);
}
const METROS = { F: 15, E: 30, D: 60, C: 150, B: 800, A: 3000, S: 10000, 'S+': 30000 }; const longe = (m) => (m >= 1000 ? `${m / 1000} km` : `${m} m`);
const LADO = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
const ESCONDIDO = ['a hollow behind three loose stones, with a purse in it: a handful of copper and something small and personal', 'a narrow way behind the wall, wide enough for one body, and it goes on', 'a trapdoor under what was put there to cover it, shut for years', 'a wire as thin as a hair across the way: an old trap, still set', 'a false back in a chest or a cupboard, with papers behind it', 'a passage that somebody bricked up in a hurry; the mortar is bad', 'a small cellar that no stair leads to, dry, with old supplies in it', 'a mark cut where only fingers would find it: somebody left a sign here for somebody else'];
/**
 * O que há de verdade em volta, para quem procurou de propósito. op: { lista, luta, bicho, covil, oferta, B, lugar, terr, calmo, sorteio, semente, invento }
 * Devolve { fatos: [para o modelo], diz: [para a linha do Sistema], achei, oculto }.
 */
export function achados(e, op) {
    const { lista, luta, bicho, oferta = [], B, terr, sorteio, semente } = op; const tem = new Set(lista.filter(x => !x.novo).flatMap(x => x.a)); const r = lista.map(x => x.r).sort((x, y) => idx(y) - idx(x))[0]; const alcance = METROS[r]; const fatos = [], diz = []; let achei = null, oculto = null;
    const dado = (x) => sorteio(`${semente}sentido${e.dia}${e.hora}${x}`); const v = [...ACHA].some(a => tem.has(a));
    if (luta) {
        const b = bicho; const le = tem.has('appraise') || idx(r) >= idx('D'); fatos.push(`the ${b?.nome || luta.id}: Lv ${luta.lv}${le ? `, skills ${Object.entries(luta.skills || b?.skills || {}).map(([s, x]) => `${s} (${x})`).join(', ')}` : ''}${(tem.has('flaw') || idx(r) >= idx('D')) && b?.fraco ? `; he perceives where it is weak: ${b.fraco}` : ''}; nothing else is coming to join it`);
        diz.push(`${b?.nome || luta.id}, Lv ${luta.lv}${(tem.has('flaw') || idx(r) >= idx('D')) && b?.fraco ? `, weak to: ${b.fraco.split(/[;:]/)[0]}` : ''}`);
    } else if (op.covil && op.covil.resta > 0 && v) {
        fatos.push(`the nest: about ${op.covil.resta} of them still alive in it${op.covil.mae ? ', and the big one at the far end, awake' : ''}, and none of them right behind him`); diz.push(`about ${op.covil.resta} still alive in the nest${op.covil.mae ? ', and the big one behind them' : ''}`);
    } else if (oferta.length && v && !op.calmo) {
        const o = oferta[0]; const b = B?.porNome?.get(o.n); const some = Object.entries(b?.skills || {}).filter(([n]) => op.arteDeSombra?.(n)).sort((x, y) => idx(y[1]) - idx(x[1]))[0]; const lado = LADO[dado('lado') % 8], m = Math.max(5, Math.round(Math.min(alcance, 300) * (0.4 + (dado('m') % 50) / 100) / 5) * 5);
        if (some && idx(some[1]) > idx(r) + 1) { fatos.push(`one thing ${m} m to the ${lado} does not fit: something is there and hides better than he can sense. He knows that, and no more`); diz.push(`something hidden, ${m} m to the ${lado}`); }
        else { achei = { id: o.n, n: 3 }; fatos.push(`one ${o.n}, Lv ${o.lv}, ${m} m to the ${lado}. It has not noticed him, and it goes on with what it is doing: he can hunt it, watch it or go around. Show its **[System] Detected** line`); diz.push(`${o.n} (Lv ${o.lv}), ${m} m to the ${lado}, unaware of you`); }
    } else if (op.invento && v && !op.calmo) { fatos.push('the creature of this place that has no name yet: he perceives it before it perceives him, and it has not noticed him'); diz.push('something alive, close, unaware of you'); }
    const mau = (op.gente || []).find(x => x.i >= 2); if (tem.has('danger') || tem.has('omen')) { if (mau) { fatos.push(`${mau.n} means him harm. There is no proof, only the feeling, and it does not say when`); diz.push(`${mau.n} means you harm`); } else if ((op.gente || []).length) fatos.push('nobody beside him means him harm right now'); }
    if (['subsolo', 'ruina', 'cidade', 'corte'].includes(terr) && [...OCO].some(a => tem.has(a)) && !luta && !(e.varridos || []).includes(op.lugar)) { oculto = op.lugar; if (sorteio(`${semente}oculto${op.lugar}`) % 100 < (tem.has('ways') ? 45 : 25)) { const x = ESCONDIDO[sorteio(`${semente}qual${op.lugar}`) % ESCONDIDO.length]; fatos.push(`something hidden here: ${x}. He finds where it is; what he does with it is his choice`); diz.push('something hidden here'); } }
    if (!diz.length) { fatos.push(v ? 'nothing dangerous within reach: small animals, weather, the people he already knows about. The place is safe for now' : 'nothing out of the ordinary'); diz.push(v ? 'nothing hostile' : 'nothing unusual'); }
    return { fatos, diz, achei, oculto, alcance: longe(alcance) };
}
/** O que o sentido alcança neste rank, com as palavras da tabela. */
export function alcance(a, r, tabela) { const s = Object.values(tabela).find(s => s.sente?.[0] === a && !s.faz && !s.unica && s.ranks?.F); if (!s) return ''; for (let i = Math.min(idx(r), RANKS.length - 1); i >= 0; i--) if (s.ranks[RANKS[i]]) return s.ranks[RANKS[i]]; return ''; }
/** Notas para o modelo. Devolve { linhas, sentido, fim }. */
export function notas(e, op) {
    const { tabela, lista = [] } = op; const linhas = []; if (!lista.length) return { linhas, sentido: null, fim: '' }; let mp = 0; const pode = lista.filter(x => (mp + x.mp > e.mp ? false : ((mp += x.mp), true)));
    if (!pode.length) return { linhas: [`{{user}} reaches for ${lista[0].s} and there is not enough mana left: it does not open. One plain sentence.`], sentido: null, fim: '' };
    const novo = pode.filter(x => x.novo), certo = pode.filter(x => !x.novo); const f = achados(e, { ...op, lista: certo.length ? certo : pode.map(x => ({ ...x, novo: false, r: 'F' })) });
    const nomes = [...new Set(pode.map(x => `${x.s} (${x.r})`))].slice(0, 4).join(' and '); const quais = [...new Set(certo.flatMap(x => x.a))]; const chave = quais.slice().sort((a, b) => 0.5 - (op.sorteio(`${op.semente}${e.hora}${a}`) % 100) / 100 - (0.5 - (op.sorteio(`${op.semente}${e.hora}${b}`) % 100) / 100)).slice(0, 3);
    linhas.push(`{{user}} opens his senses: ${nomes}, reaching about ${f.alcance}${chave.length ? `. Tell it through ${chave.map(a => ARTES[a].n).join(', ')}${quais.length > 3 ? ' (and the others behind them)' : ''}: ${chave.map(a => alcance(a, certo.find(x => x.a.includes(a)).r, tabela)).filter(Boolean).slice(0, 2).join('; ')}` : ''}. What is really there, already decided: ${f.fatos.join('. Also: ')}. He gets it only through the senses named here, never as a list, early in this reply. Nothing else is hidden here: invent no other threat. The mana is already counted: no System line for it.`);
    for (const x of novo) linhas.push(`He also tries to perceive ${ARTES[x.a[0]].n}, which he never took from anybody: half of it comes, blurred, at the edge.`);
    return { linhas, sentido: { mp, alcance: f.alcance, diz: f.diz, achei: f.achei, oculto: f.oculto, feito: pode.map(x => ({ s: x.s, a: x.a[0], r: x.r, res: x.novo ? 'meio' : 'sim', ...(x.novo ? { novo: true } : {}) })) }, fim: `${nomes} ${pode.length > 1 ? 'show' : 'shows'} "you" what is there, early in this reply.` };
}
/** Depois da resposta: o que ele achou primeiro, os lugares já varridos. Devolve a linha do Sistema. */
export function guardar(e, x) {
    if (e.achei && (--e.achei.n <= 0 || e.luta?.id === e.achei.id && e.luta.r > 0)) delete e.achei; if (!x) return [];
    if (x.achei) e.achei = { ...x.achei }; if (x.oculto) e.varridos = [...(e.varridos || []), x.oculto].slice(-12);
    const s = x.feito.find(f => !f.novo) || x.feito[0]; return [`${s.s} (${s.r}), ${x.alcance}: ${x.diz.join('; ')}.${x.mp ? ` MP -${x.mp}.` : ''}`];
}
