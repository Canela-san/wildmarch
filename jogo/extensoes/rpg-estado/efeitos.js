// Veneno, fogo, ácido, gelo, teia... no inimigo. O código lembra o que está ativo, quanto dura e o que combina; o modelo só mostra.
// Cada efeito: { s: skill que o causou, t: tipo, r: rank, n: respostas desde que pegou, f: quantas respostas ainda dura }
import { RANKS } from './regras.js';
import * as MT from './mente.js';
import * as SB from './sombra.js';
import * as SE from './sentidos.js';
import * as RS from './resiste.js';

const TIPOS = {   // vale para skill da tabela, inventada ou fundida: quem decide é o nome e, se ele não disser, o efeito
    // a ordem decide: "Frost Venom" é frio, "Rot Venom" corrói, "Blood Venom" sangra; veneno puro fica por último
    sear: /\b(?:sear\w*|scald\w*|blister\w*|burning (?:venom|poison|toxin))\b/i, acid: /\b(?:acid\w*|corros\w*|corrod\w*|rot venom)\b/i,
    fire: /\b(?:fire(?!-?proof)\w*|flam\w*|burn(?!ing (?:acid|venom|poison|toxin))\w*|ember\w*|blaz\w*|torch\w*|inferno|lava|magma)\b/i, cold: /\b(?:frost\w*|ice|icy|freez\w*|frozen|cold)\b/i,
    shock: /\b(?:shock\w*|lightning|electr\w*|thunder\w*)\b/i, web: /\b(?:web\w*|silk\w*|net|snare\w*|entangl\w*)\b/i,
    paralysis: /\b(?:paraly\w*|numb\w*|petrif\w*)\b/i, bleeding: /\b(?:bleed\w*|maul|blood venom)\b/i, blind: /\b(?:blind\w*|dazzl\w*|flash\w*|dream venom|hallucinat\w*)\b/i,
    blight: /\b(?:blight\w*|corrupt(?:ion|ing)?|wither\w*|necro\w*|unmending)\b/i,
    // estes só pelo nome da skill: "don't panic" e "I sleep" não são venenos
    panic: /\b(?:panic|terror|fear) (?:venom|poison|toxin)\b/i, rage: /\b(?:rage|berserk\w*|madness|fury) (?:venom|poison|toxin)\b/i, fever: /\b(?:fever|quickblood|battle|vigou?r) (?:venom|poison|toxin)\b/i, sleep: /\b(?:sleep\w*|slumber) (?:venom|poison|toxin)\b/i, hush: /\b(?:hush|silence|mute) (?:venom|poison|toxin)\b/i, truth: /\btruth (?:venom|poison|toxin|serum)\b/i, hollow: /\b(?:hollow|mana[- ]\w+) (?:venom|poison|toxin)\b/i,
    poison: /\b(?:poison\w*|venom\w*|toxi\w*|disease\w*|plague|rot(?:ting)?)\b/i,
};
const DURA = { read: 2, spike: 2, agony: 2, dread: 2, lull: 2, mirage: 2, charm: 2, frenzy: 2, fever: 2, panic: 2, rage: 2, sleep: 2, hush: 3, truth: 3, hollow: 4, sear: 3, poison: 4, bleeding: 4, acid: 9, blight: 4, fire: 2, cold: 2, web: 2, paralysis: 2, shock: 1, blind: 1 };
const DESGASTA = new Set(['fever', 'poison', 'bleeding', 'fire', 'acid', 'sear', 'blight', 'spike', 'agony']);   // encurta a luta
const PSI = ['read', 'spike', 'agony', 'dread', 'lull', 'mirage', 'charm', 'frenzy'];   // só pegam em quem tem mente (mente.js)
const IMUNE = { mortovivo: ['blight', 'poison', 'paralysis', 'bleeding', 'panic', 'rage', 'sleep', 'hush', 'fever'], construto: ['blight', 'poison', 'paralysis', 'bleeding', 'cold', 'sear', 'panic', 'rage', 'sleep', 'hush', 'fever'], espirito: ['blight', 'poison', 'paralysis', 'bleeding', 'web', 'acid', 'sear', 'panic', 'rage', 'sleep', 'hush', 'fever'], gosma: ['poison', 'paralysis', 'bleeding', 'web', 'panic', 'rage', 'sleep', 'hush', 'fever'], planta: ['bleeding', 'paralysis', 'blind', 'panic', 'rage', 'sleep', 'hush', 'fever'], demonio: ['fire'] };
const FRACO = { inseto: ['fire', 'cold'], planta: ['fire', 'acid', 'blight'], mortovivo: ['fire'], escamoso: ['cold'], gosma: ['fire', 'cold'], construto: ['acid', 'shock'], gigante: ['poison'] };
for (const c of ['mortovivo', 'construto', 'gosma', 'planta']) IMUNE[c] = [...(IMUNE[c] || []), ...PSI];
const COMO = {
    read: ['its next move is known before it starts', 'every feint is wasted', 'fighting somebody who answers first'], spike: ['jerks, blood at the nose', 'has lost the thread of what it was doing', 'one eye gone red, turning in circles'], agony: ['flinches at nothing', 'fights something only it can see', 'curls around a pain that has no wound'],
    dread: ['ears back, looking for a way out', 'backs away from an empty place', 'cannot look at {{user}}'], lull: ['blinks slowly', 'sways, knees folding', 'asleep on its feet'], mirage: ['strikes at a thing beside {{user}}', 'does not know which of them is real', 'fights the air'],
    charm: ['a blow stops halfway, as if it had been told to', 'waits for an order it does not want', 'moves like a puppet with one string cut'], frenzy: ['snaps at whatever is nearest', 'has forgotten who its friends are', 'tears at its own side'],
    fever: ['eyes too wide, faster than before', 'burning up, hitting wildly', 'its heart stumbling'], panic: ['ears back, looking for a way out', 'bolting at shadows', 'running into trees'], rage: ['foam at the mouth', 'striking whatever is nearest', 'tearing at its own wounds'], sleep: ['blinking slowly', 'swaying, knees folding', 'asleep on its feet'],
    hush: ['a call that comes out as air', 'mouth open, no sound', 'alone, nobody hears it'], truth: ['talking too fast', 'saying what it meant to hide', 'unable to stop'], hollow: ['its glow stutters', 'its magic comes out thin', 'empty'],
    blight: ['a grey stain where it landed', 'the wound dry and grey at the edges, not closing', 'a limb thin and cold, hanging like a dead branch'],
    sear: ['skin blistering where it landed', 'raw, flinching from its own weight', 'half its hide gone to blisters'],
    poison: ['the first trembling', 'slower, drooling, misjudging distances', 'barely able to stand'], bleeding: ['leaving a trail', 'weaker with every move', 'nearly empty'],
    acid: ['hide or armor hissing and pitted', 'a raw hole where the armor was', 'soft parts open to any blade'], fire: ['burning in one place', 'scorched and half blind with smoke', 'blackened and desperate'],
    cold: ['stiff on one side', 'slow, cracking when it moves', 'almost rigid'], web: ['one limb stuck', 'tangled and furious', 'wrapped tight'], paralysis: ['one limb not answering', 'dragging half its body', 'close to still'],
    shock: ['muscles jumping', 'missing every other beat', 'locked for a moment'], blind: ['seeing nothing for a moment', 'seeing shapes', 'lost'],
};
const COMBINA = [   // [a, b, o que acontece, muda(lista)]
    ['fire', 'web', 'the silk goes up like a wick: the web is gone and the burn is worse', l => l.filter(x => x.t !== 'web').map(x => (x.t === 'fire' ? { ...x, n: x.n + 1, f: x.f + 1 } : x))],
    ['fire', 'cold', 'fire and frost cancel out, and hide and armor crack from the shock of it', l => l.filter(x => x.t !== 'fire' && x.t !== 'cold')],
    ['acid', 'poison', 'the venom goes in where the acid opened the way', null], ['bleeding', 'poison', 'the blood carries the venom faster', null], ['acid', 'cold', 'frozen and pitted, the armor breaks like glass', null],
    ['web', 'poison', 'the silk keeps the venom against the skin', null], ['sear', 'cold', 'blisters and frostbite on the same skin: it comes away', null], ['blight', 'bleeding', 'the wound turns grey and stays open: nothing in that body can close it', null], ['blind', 'paralysis', 'it dreams on its feet and does not run', null],
];
const idx = (r) => Math.max(0, RANKS.indexOf(r));
// ---- skills que criam e aprendem (Poison Maker, Silk Maker, ou outro nome que ele der ao fundir)
export const TIPOS_VENENO = ['poison', 'paralysis', 'acid', 'sear', 'cold', 'bleeding', 'blind', 'panic', 'rage', 'sleep', 'hush', 'truth', 'hollow', 'fever'];
const NOME_TIPO = { poison: 'pain', paralysis: 'paralysis', acid: 'corrosion', sear: 'burning', cold: 'frostbite', bleeding: 'bleeding', blind: 'visions', panic: 'panic', rage: 'berserk rage', sleep: 'sleep', hush: 'silence', truth: 'loose tongues', hollow: 'mana drain', fever: 'fever strength', web: 'silk', fire: 'fire', shock: 'shock', blight: 'corruption' };
for (const [a, x] of Object.entries({ ...SB.ARTES, ...MT.ARTES, ...SE.ARTES, ...RS.ARTES })) NOME_TIPO[a] = x.n;
export const nomesDosTipos = (l) => (l || []).map(t => NOME_TIPO[t] || t).join(', ');
export const ehArte = (t) => !!MT.ARTES[t]; export const ehSombra = (t) => !!SB.ARTES[t]; export const ehSentido = (t) => !!SE.ARTES[t]; export const ehDefesa = (t) => !!RS.ARTES[t];
/** O que ela cria: 'veneno', 'teia', 'mente', 'sombra', 'sentido', 'defesa' ou ''. */
export const faz = (skill, tabela) => skill?.faz || tabela[skill?.nome]?.faz || '';
// ---- as mestras (Poison Maker, Mind Sovereign, Nightwalker) crescem devagar: começa no F e vive do que ele põe nela. Tipo novo enche uma boa parte da barra; o mesmo veneno de novo, um pouco.
export const META_MESTRE = { F: 14, E: 20, D: 30, C: 45, B: 60, A: 84, S: null, 'S+': null };
const TIPO_NOVO = [0.4, 0.2, 0.1, 0.05], MESMO = [2, 1, 0.25];   // por quantos ranks o veneno está abaixo dela; acima dela vale 0.6 e 4
export const FAMILIAS = ['veneno', 'mente', 'sombra', 'sentido', 'defesa'];
export const mestreDeVeneno = (k) => FAMILIAS.includes(k?.faz) || ['Poison Maker', 'Mind Sovereign', 'Nightwalker', 'Argus', 'Adamant'].includes(k?.nome);
const daFamilia = (mestre, tabela) => ({ mente: ehArte, sombra: ehSombra, sentido: ehSentido, defesa: ehDefesa }[faz(mestre, tabela)] || ((t) => TIPOS_VENENO.includes(t)));
/** A força de cada veneno que ela faz: o rank dela, ou o do veneno que entrou, se for maior. */
export const rankDoTipo = (k, t) => (idx(k.rk?.[t] || 'F') > idx(k.rank) ? k.rk[t] : k.rank);
/** Põe `copias` de um veneno na mestra. Devolve { pontos, novos }. `somar` é a conta de rank do motor. */
export function alimentar(mestre, skill, copias, tabela, somar, base = false) {
    const sei = tiposDaSkill(mestre, tabela).filter(() => !base), dele = (faz(mestre, tabela) === 'sentido' ? SE.artesDe(skill, tabela) : tiposDaSkill(skill, tabela)).filter(daFamilia(mestre, tabela)); const novos = dele.filter(t => !sei.includes(t)); let pontos = 0, n = copias;
    const abaixo = () => idx(mestre.rank) - idx(skill.rank); const meta = () => META_MESTRE[mestre.rank]; const poe = (v) => { if (!meta()) return; mestre.grao = (mestre.grao || 0) + v; const x = Math.floor(mestre.grao + 1e-9); mestre.grao = Math.round((mestre.grao - x) * 100) / 100; pontos += v; if (x) somar(mestre, x); };
    if (novos.length) { mestre.tipos = [...sei, ...novos]; if (!base) for (let i = 0; i < novos.length; i++) if (meta()) poe(Math.max(1, Math.round(meta() * (abaixo() < 0 ? 0.6 : TIPO_NOVO[Math.min(3, abaixo())])))); n--; }
    for (; n > 0; n--) poe(abaixo() < 0 ? 4 : MESMO[abaixo()] ?? 0);
    for (const t of dele) if (idx(skill.rank) > idx(mestre.rk?.[t] || 'F')) (mestre.rk ||= {})[t] = skill.rank;
    if (!mestre.grao) delete mestre.grao; return { pontos, novos };
}
/** "pain, frostbite (E)": o rank só aparece no veneno que é mais forte do que ela. */
export const oQueSabe = (k) => (k.tipos || []).map(t => `${NOME_TIPO[t] || t}${mestreDeVeneno(k) && rankDoTipo(k, t) !== k.rank ? ` (${rankDoTipo(k, t)})` : ''}`).join(', ');
/** Esta skill serve de ingrediente? "Frost Venom" para quem faz veneno, "Web Prison" para quem faz teia. */
export function ingrediente(nome, oque, tabela) {
    if (faz({ nome }, tabela)) return false; if (oque === 'mente') return MT.artesDe({ nome }, tabela).length > 0; if (oque === 'sombra') return SB.ingrediente(nome, tabela); if (oque === 'sentido') return SE.ingrediente(nome, tabela); if (oque === 'defesa') return RS.ingrediente(nome, tabela);
    return oque === 'veneno' ? /\b(?:venom|poison\w*|toxi\w*|toxin|acid)\b/i.test(nome) && !/resist|immun|ward|silk|web/i.test(nome) || /Poison Maker/.test(tabela[nome]?.funde || '') && !/silk|web/i.test(nome) : oque === 'teia' && /\b(?:web|silk|thread|spinner|cocoon)\w*\b/i.test(nome) && !/venom|poison/i.test(nome);
}
/** Todos os efeitos de uma skill: os guardados na fusão, os da tabela, ou o que o nome diz. */
export function tiposDaSkill(skill, tabela) { const d = RS.artesDe(skill, tabela); if (d.length) return d; const m = MT.artesDe(skill, tabela); if (m.length) return m; const t = tabela[skill.nome]; if (skill.tipos?.length) return skill.tipos; if (t?.ef) return t.ef; const s = SB.artesDe(skill, tabela); if (s.length) return s; const v = SE.artesDe(skill, tabela); if (v.length) return v; const u = tipoDoEfeito(skill, tabela); return u ? [u] : []; }
const PEDE = {   // o veneno que ele descreve, com as palavras dele
    paralysis: /\b(?:paraly\w*|numb\w*|nerve|stiffen\w*|(?:can(?:no|')?t|unable to|not) move|lock\w* (?:its|his|her|their|the) \w+|paralis\w*)\b/i, acid: /\b(?:corro\w*|acid\w*|rot\w*|melt\w*|dissolv\w*|eats? (?:through|away)|corroe\w*)\b/i, sear: /\b(?:burn\w*|sear\w*|scald\w*|blister\w*|boil\w*|queima\w*)\b/i,
    cold: /\b(?:frost\w*|cold|freez\w*|chill\w*|ic[ey]|congela\w*)\b/i, bleeding: /\b(?:bleed\w*|clot\w*|blood venom|sangra\w*)\b/i, blind: /\b(?:hallucin\w*|dream\w*|visions?|confus\w*|see things|alucina\w*)\b/i,
    panic: /\b(?:panic\w*|terror|terrif\w*|fear|scare\w*|frighten\w*|p[âa]nico|medo)\b/i, rage: /\b(?:rage|berserk\w*|mad(?:ness|den\w*)?|fury|furious|frenz\w*|turns? (?:it )?(?:on|against) (?:its|his|her|their|the)|attacks? (?:its|his|her|their) (?:own|pack|friends?|allies)|f[úu]ria|enlouque\w*)\b/i, sleep: /\b(?:sleep\w*|drows\w*|slumber|sedat\w*|knock(?:s|ing)? (?:it|him|her|them) out|sono|dormir)\b/i,
    hush: /\b(?:silenc\w*|mute|hush|throat clos\w*|cannot (?:call|scream|roar|speak|cast)|can't (?:call|scream|roar|speak|cast)|sil[êe]ncio|calar)\b/i, truth: /\b(?:truth\w*|honest\w*|confess\w*|loose[- ]tongue|verdade)\b/i, hollow: /\b(?:mana|magic|drain\w*|ward-dampening)\b/i, fever: /\b(?:fever\w*|stimulant\w*|adrenal\w*|vigou?r|strength|stronger|agility|faster|speed|for[çc]a|agilidade|velocidade)\b/i, poison: /\b(?:deadly|lethal|agony|pain\w*|kill(?:s|ing)? it slowly|heart)\b/i,
};
const LIMITE = { F: 1, E: 2, D: 2, C: 3, B: 3, A: 4, S: 5, 'S+': 5 }; const forteDe = (p) => (/\b(?:strong\w*|concentrat\w*|pure|thick|maximum|max|heavy|potent|full dose|overdose|forte|concentrad\w*)\b/i.test(p) ? 1.35 : /\b(?:weak|dilut\w*|thin|mild|light dose|slow|drop|fraco|dilu[ií]d\w*)\b/i.test(p) ? 0.6 : 0);
export const tiposPedidos = (p) => Object.entries(PEDE).filter(([, re]) => re.test(p)).map(([t]) => t);
/** As doses que ele pediu: dos tipos que conhece saem no rank dela; o que ele nunca roubou sai pela metade, porque é invenção. */
function doses(k, p, tabela) {
    const sabe = tiposDaSkill(k, tabela); let quer = Object.entries(PEDE).filter(([, re]) => re.test(p)).map(([t]) => t); if (quer.length > 1) quer = quer.filter(t => t !== 'poison' || /\b(?:deadly|lethal|agony)\b/i.test(p));
    if (!quer.length) quer = [sabe[0] || 'poison']; const f = forteDe(p);
    return quer.sort((a, b) => sabe.includes(b) - sabe.includes(a)).slice(0, LIMITE[k.rank] || 1).map(t => { const q = (f || 1) * (sabe.includes(t) ? 1 : 0.5); return { s: k.nome, t, r: sabe.includes(t) ? rankDoTipo(k, t) : k.rank, ...(q !== 1 ? { k: q } : {}) }; });
}
export function tipoDoEfeito(skill, tabela) {
    if (RS.artesDe(skill, tabela).length || MT.artesDe(skill, tabela).length) return null;   // as da mente têm o caminho delas
    const s = tabela[skill.nome]; const meus = (skill.tipos || []).filter(t => !ehSombra(t) && !ehSentido(t)); if (meus.length) return meus[0]; if (skill.tipos?.length || !s?.ef && (SB.artesDe(skill, tabela).length || SE.artesDe(skill, tabela).length)) return null; if (s?.ef) return s.ef[0]; if (s && !/attack|control/.test(s.tipo)) return null;
    for (const [t, re] of Object.entries(TIPOS)) if (re.test(skill.nome)) return t;
    const texto = s ? '' : skill.desc || ''; if (/less (?:\w+ )?damage|resist|heals?\b/i.test(texto)) return null;
    for (const [t, re] of Object.entries(TIPOS)) if (re.test(texto)) return t;
    return null;
}
/** Skills de efeito que o jogador usou nesta mensagem: pelo nome, ou pela palavra ("coat my blade with venom"). */
export function usadas(e, pedido, tabela) {
    const mente = MT.usadas(e, pedido, tabela); const daMente = MT.naLuta(mente, String(pedido || ''));
    const p = mente.reduce((t, x) => t.replace(new RegExp(x.s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), ' '), String(pedido || '').replace(/\(?OOC.*/is, '')); const baixa = p.toLowerCase(); const out = [...daMente];
    const com = e.skills.map(k => ({ k, t: tipoDoEfeito(k, tabela) })).filter(x => x.t);
    const mestre = com.map(x => x.k).find(k => faz(k, tabela) === 'veneno');
    for (const { k } of com) if (k !== mestre && baixa.includes(k.nome.toLowerCase())) for (const t of tiposDaSkill(k, tabela).filter(t => !ehSombra(t) && !ehSentido(t)).slice(0, 3)) out.push({ s: k.nome, t, r: k.rank });
    if (mestre && (baixa.includes(mestre.nome.toLowerCase()) || /\b(?:venom\w*|poison\w*|toxin\w*|veneno\w*|brew\w*|dose)\b/i.test(out.reduce((t, o) => t.replaceAll(o.s, ' '), p)))) { out.push(...doses(mestre, p.replace(new RegExp(mestre.nome, 'gi'), ' '), tabela)); return seda(out, p, e, tabela).slice(0, 5); }
    let resto = p; for (const o of out) resto = resto.replace(new RegExp(o.s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), ' ');
    resto = resto.replace(/\b(?:among|amid|through|in|inside|under|on|over|from|of|past|between) (?:the|her|its|their|this|that|dead|old|broken|torn) (?:\w+ ){0,2}?(?:silk|webs?|webbing)\b/gi, ' ');   // "I sit among the dead silk" é o lugar, e não a skill dele
    for (const [t, re] of Object.entries(TIPOS)) {
        if (!re.test(resto) || out.some(o => o.t === t) || new RegExp(`\\b(?:avoid|dodge|against|from) (?:its |the |his |her )?(?:\\w+ )?${re.source}`, 'i').test(resto)) continue;
        const minha = com.filter(x => x.t === t).sort((a, b) => idx(b.k.rank) - idx(a.k.rank))[0];
        if (t === 'blight' && !minha) continue;   // "the corrupt guard" não é a skill dele, e corrupção não se acha no chão
        if (mente.length && !minha) continue;   // "I burn its mind" não é fogo
        const luz = t === 'blind' && e.skills.find(k => /light|lumin|flash|glow/i.test(k.nome));
        out.push(minha ? { s: minha.k.nome, t, r: minha.k.rank } : luz ? { s: luz.nome, t, r: luz.rank } : { s: 'what is at hand', t, r: 'F' });
    }
    return seda(out, p, e, tabela).slice(0, 4);
}
/** O tipo de seda que ele pediu: à prova de fogo, ou fio de ferro que corta. Só com rank para isso. */
function seda(out, p, e, tabela) {
    const w = out.find(o => o.t === 'web'); const k = w && e.skills.find(x => x.nome === w.s); if (!k) return out; const sabe = (r) => idx(k.rank) >= idx(faz(k, tabela) === 'teia' ? r[0] : r[1]);
    if (/\b(?:fire-?proof|heat-?proof|(?:does not|doesn't|won't|cannot|can't) burn|à prova de fogo)\b/i.test(p) && sabe(['D', 'C'])) w.fp = true;
    if (/\b(?:iron|wire|razor|steel|cut(?:s|ting)?|slic\w*|hair-?thin)\b/i.test(p) && sabe(['E', 'C']) && !out.some(o => o.t === 'bleeding')) out.push({ s: w.s, t: 'bleeding', r: w.r });
    return out;
}
// ---- uma dose pequena no próprio sangue: Fever Venom dá força e agilidade, Rage Venom só força. Cobra HP a cada resposta
const EM_MIM = /\b(?:on|in|into|inside|through|to|at) (?:myself|me|my (?:own )?(?:body|blood|veins?|arms?|legs?|thigh|tongue|neck|skin|wrist|heart|muscles?|chest|hand))\b|\b(?:dos(?:e|ing)|inject\w*|bit(?:e|ing)|prick\w*|sting\w*|poison\w*|drug\w*) (?:myself|my own)\b|\bmy own (?:blood|veins?|body)\b|\bI (?:take|drink|swallow|lick|taste|down) (?:a |an |one |some |my |the |of )*(?:\w+ ){0,2}(?:dose|drops?|sips?|bit|vial|venom|poison)\b|\b(?:em mim|no meu (?:pr[óo]prio )?(?:sangue|corpo|bra[çc]o)|nas minhas veias)\b/i;
const FEBRE = { fever: { chance: 0.07, golpe: -0.08, hp: 0.04 }, rage: { chance: 0.05, golpe: 0.12, hp: 0.02 } };
export function emMim(e, pedido, tabela) {
    const p = String(pedido || '').replace(/\(?\s*OOC\b[\s\S]*/i, '').replace(/["“][^"”]*["”]/g, ' '); if (!EM_MIM.test(p) || /\?\s*$/.test(p.trim()) || /\b(?:don't|do not|never|won't|without)\b[^.,;]{0,25}\b(?:myself|me|my)\b/i.test(p)) return null;
    const tem = (t) => e.skills.filter(k => faz(k, tabela) !== 'veneno' && tiposDaSkill(k, tabela).includes(t)).sort((a, b) => idx(b.rank) - idx(a.rank))[0]; const mestre = e.skills.find(k => faz(k, tabela) === 'veneno'); const baixa = p.toLowerCase();
    const cita = (k) => k && baixa.includes(k.nome.toLowerCase()); const deVeneno = /\b(?:venom\w*|poison\w*|toxin\w*|dose|drops?|veneno\w*)\b/i.test(p); const f = tem('fever'), r = tem('rage');
    const t = cita(f) || PEDE.fever.test(p) ? 'fever' : cita(r) || PEDE.rage.test(p) ? 'rage' : null; if (!t || !deVeneno && !cita(f) && !cita(r) && !cita(mestre)) return null;
    const k = t === 'fever' ? f || mestre : r || mestre; if (!k || e.mp < 5) return null;
    return { s: k.nome, t, r: mestreDeVeneno(k) ? rankDoTipo(k, t) : k.rank, k: (forteDe(p) || (/\b(?:tiny|small|little|single|pequena|pouco)\b/i.test(p) ? 0.7 : 1)) * (tiposDaSkill(k, tabela).includes(t) ? 1 : 0.5), f: 3 };
}
/** O que a dose muda na conta, e quanto HP ela cobra por resposta. */
export function contaEmMim(d, hpMax = 100) {
    if (!d) return { chance: 0, golpe: 0, dura: 0, hp: 0 }; const b = FEBRE[d.t]; const alto = 1 + 0.25 * idx(d.r);
    return { chance: Math.min(0.2, b.chance * alto * d.k), golpe: b.golpe * d.k, dura: d.k >= 1 ? 1 : 0, hp: Math.max(1, Math.round(hpMax * b.hp * d.k)) };
}
/** A frase para o modelo enquanto ela dura. */
export const notaEmMim = (d) => `{{user}} has ${d.s} in his own blood: ${d.t === 'rage' ? 'he hits far harder and guards nothing' : 'he hits harder and moves faster than a body should'}, and it eats him from inside (nosebleed, a heart too loud, hands that shake afterwards). Show both; it is already counted, no System line for it.`;
/** Quanto um efeito pesa neste inimigo: 0 = não pega. */
export function peso(x, bicho, rankInimigo) {
    const corpo = bicho?.corpo || 'humano'; if (DURA[x.t] === undefined || (IMUNE[corpo] || []).includes(x.t)) return 0;
    if (PSI.includes(x.t) && Object.entries(bicho?.skills || {}).some(([n, r]) => n === 'Mind Ward' && idx(r) > idx(x.r) || n === 'Mind Sovereign' && idx(r) >= idx(x.r))) return 0;
    for (const [nome, r] of Object.entries(bicho?.skills || {})) if (Object.entries(TIPOS).find(([, re]) => re.test(nome))?.[0] === x.t && (idx(r) > idx(x.r) || idx(r) === idx(x.r) && (x.t !== 'poison' || !x.s || nome === x.s))) return 0;   // quem cospe fogo não queima; veneno de outra espécie, no mesmo rank, pega
    if (x.t === 'truth') return 0;   // solta a língua, não fere
    if ((x.t === 'rage' || x.t === 'frenzy') && !emBando(bicho) && idx(rankInimigo) - idx(x.r) < 2) return 0.3;
    const tem = Object.keys(bicho?.skills || {}).join(' '); const voz = x.t === 'hush' ? (/call|mimic|click|shriek|roar|howl|song|cry|command|charm|hex|curse|bolt/i.test(tem) ? 1.6 : 0.5) : x.t === 'hollow' ? (/bolt|hex|curse|light|frost|fire|phase|glamour|dead|spirit|ward|charm|shock/i.test(tem) ? 1.6 : 0.4) : 1;
    const longe = idx(rankInimigo) - idx(x.r); if (longe >= 2) return 0; const muro = PSI.includes(x.t) && bicho?.skills?.['Mind Ward'] === x.r ? 0.5 : 1;   // muro do mesmo rank segura metade
    return muro * voz * (longe === 1 ? 0.5 : longe < 0 ? 1.5 : 1) * ((FRACO[corpo] || []).includes(x.t) ? 2 : 1) * (corpo === 'inseto' && (x.t === 'charm' || x.t === 'mirage') ? 0.5 : 1);   // mente pequena demais para uma mentira grande
}
const emBando = (b) => !!b?.bando && !/^\s*(?:alone|solitary)/i.test(b.bando) || b?.porte === 'enxame';
/** O que os efeitos ativos mudam na conta desta resposta. */
export function conta(lista, bicho, rankInimigo) {
    const ts = new Set((lista || []).map(x => x.t)); let soma = 0, gasta = 0, sozinho = 0; const visto = {};
    for (const x of lista || []) {
        let v = peso(x, bicho, rankInimigo) * (visto[x.t] ? 0.5 : 1) * (x.k || 1); visto[x.t] = true;   // dois venenos somam, o segundo pela metade
        if (x.t === 'poison' && (ts.has('acid') || ts.has('bleeding'))) v *= 1.5;
        if (x.t === 'rage' || x.t === 'frenzy') { if (emBando(bicho)) { v *= 1.5; gasta += v; } else sozinho = 0.25; }
        if (x.t === 'fever') sozinho = Math.max(sozinho, 0.12);   // no inimigo também dá força, até o coração falhar   // no meio do bando ele ataca os seus; sozinho, toda a fúria vem para quem deu
        soma += v; if (DESGASTA.has(x.t) && x.n >= 1) gasta += v;
    }
    soma = Math.min(3.5, soma);
    return { chance: soma * 0.05, golpe: 1 - Math.min(0.35, soma * 0.1) + sozinho, dura: gasta >= 2.5 ? 2 : gasta >= 1 ? 1 : 0 };
}
/** Junta o que já estava no inimigo com o que entrou agora. Devolve { lista, texto }. */
export function aplicar(antigos, novos, bicho, rankInimigo) {
    let lista = (antigos || []).map(x => ({ ...x, n: x.n + 1, f: x.f - 1 })).filter(x => x.f > 0); const avisos = [];
    for (const x of novos) {
        if (!peso(x, bicho, rankInimigo)) { avisos.push(idx(rankInimigo) - idx(x.r) >= 2 ? `${x.s} does not take hold: it is too far above {{user}}` : `${x.t} does nothing to it; let {{user}} find that out`); continue; }
        const ja = lista.find(y => y.s === x.s && y.t === x.t); const dura = DURA[x.t] + (x.k && x.k < 1 ? 1 : 0); if (ja) { ja.f = dura; ja.r = x.r; if (x.k) ja.k = x.k; else delete ja.k; } else lista.push({ ...x, n: 0, f: dura });
        if (!ja && (x.t === 'rage' || x.t === 'frenzy')) avisos.push(emBando(bicho) ? 'it no longer knows its own: it turns on the nearest of its pack first' : 'there is nobody else near it: all that fury comes at {{user}}, fast and without guard');
        if (!ja && (x.t === 'panic' || x.t === 'dread')) avisos.push('fear takes it: it may break and run instead of fighting');
    }
    for (const [a, b, o, muda] of COMBINA) if (a === 'fire' && b === 'web' && lista.some(x => x.fp) && lista.some(x => x.t === 'fire' && x.n === 0)) { avisos.push('the silk does not burn: it holds the fire against the skin'); lista = lista.map(x => (x.t === 'fire' ? { ...x, n: 1, f: x.f + 1 } : x)); } else if (lista.some(x => x.t === a) && lista.some(x => x.t === b) && lista.some(x => x.n === 0 && (x.t === a || x.t === b))) { avisos.push(o); if (muda) lista = muda(lista); }
    lista = lista.sort((p, q) => idx(q.r) - idx(p.r)).slice(0, 5);
    const ativos = lista.map(x => `${x.t}${x.s === 'what is at hand' ? '' : ` from ${x.s}`} (${COMO[x.t][Math.min(2, x.n)]})`);
    return { lista, texto: [ativos.length ? `On the enemy now: ${ativos.join('; ')}. Show it in how it moves and fights; it is already counted.` : '', ...avisos.map(a => a[0].toUpperCase() + a.slice(1) + '.')].filter(Boolean).join(' ') };
}

/** Lista de skills para o modelo: inteiras só as que importam agora; o resto vai pelo nome. Assim 60 skills não atrapalham. */
export function skillsDaVez(e, pedido, ultima, tabela, limite = 12) {
    const mental = new Set([...MT.usadas(e, pedido, tabela), ...SB.usadas(e, pedido, tabela), ...SE.usadas(e, pedido, tabela)].map(x => x.s)), falaDeMente = /\b(?:minds?|psychic|mental|thoughts?|mente|ps[íi]quic\w*)\b/i.test(pedido || '');
    const p = String(pedido || '').toLowerCase(), u = String(ultima || '').toLowerCase(); const tipos = Object.entries(TIPOS).filter(([, re]) => re.test(p)).map(([t]) => t);
    const nota = (k, i) => (p.includes(k.nome.toLowerCase()) ? 100 : 0) + (tipos.includes(tipoDoEfeito(k, tabela)) || tipos.includes('poison') && (ingrediente(k.nome, 'veneno', tabela) || faz(k, tabela) === 'veneno') ? 40 : 0) + (u.includes(k.nome.toLowerCase()) ? 15 : 0)
        + (mental.has(k.nome) || falaDeMente && MT.artesDe(k, tabela).length ? 40 : 0) + (/defense/.test(tabela[k.nome]?.tipo || '') ? 6 : 0) + idx(k.rank) * 4 + i / Math.max(1, e.skills.length) * 5;
    const ordem = e.skills.map((k, i) => ({ k, v: nota(k, i) })).sort((a, b) => b.v - a.v);
    const dentro = new Set(ordem.slice(0, limite).map(x => x.k));
    return { inteiras: e.skills.filter(k => dentro.has(k)), nomes: e.skills.filter(k => !dentro.has(k)) };
}

// ------------------------------------------------------------------ a parte da mensagem em que ele funde
const NOME_DADO = "\\bcall(?:ed)?\\s+(?:it\\s+|this\\s+|the result\\s+)?[\"'“‘]?[A-Z][\\w'’-]*(?: (?:of |the )?[A-Z][\\w'’-]*){0,3}[\"'”’]?";
const FUSAO = new RegExp(`\\b(?:I\\s+)?(?:fus(?:e|ing)|merg(?:e|ing)|(?:combin(?:e|ing)|blend)(?=[^.!?;]*(?:${NOME_DADO}|\\binto (?:one|a new)\\b)))\\b(?:[^.!?;]*?${NOME_DADO}|(?:(?!,?\\s+(?:and\\s+)?then\\b)[^.!?;])*)`, 'g');
/** "I fuse Web Shot and Web Prison, call it Silk Maker": cada fusão que ele pediu, sem o resto da mensagem. */
export const frasesDaFusao = (pedido) => String(pedido || '').match(FUSAO) || [];
/** O resto da mensagem: citar uma skill para fundir não é usá-la, não custa mana e não acerta ninguém. */
export const semFusao = (pedido) => String(pedido || '').replace(FUSAO, ' ');
