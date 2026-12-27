// As skills da mente: ler, sentir, iludir, sugerir, hipnotizar, ferir, mandar, quebrar. O código decide se pegou (rank contra rank, com dado),
// cobra o MP e lembra de quem ficou com uma ideia, uma ordem ou uma memória mexida; o modelo só mostra. O alcance de cada rank está em mundo/skills.py.
import { bonus } from './atributos.js';
import { RANKS, NIVEL_MIN, PCT } from './regras.js';
import { primeiro, mesmaPessoa } from './nomes.js';

// n: nome para a tela. luta: o efeito que deixa num inimigo (efeitos.js) e k: com que força. fica: continua valendo depois da cena
export const ARTES = {
    emotion: { n: 'feelings' }, read: { n: 'thoughts', luta: 'read' }, intent: { n: 'intentions', luta: 'read', k: 0.7 }, verity: { n: 'lies' }, detect: { n: 'minds nearby' }, link: { n: 'silent speech' },
    mirage: { n: 'illusions', luta: 'mirage', fica: true }, plant: { n: 'planted ideas', luta: 'charm', k: 0.5, fica: true }, mood: { n: 'emotions', luta: 'charm', k: 0.6, fica: true }, sense: { n: 'sensations', luta: 'agony', k: 0.6, fica: true },
    lull: { n: 'sleep of the mind', luta: 'lull', fica: true }, trance: { n: 'hypnosis', luta: 'charm', k: 0.8, fica: true }, memory: { n: 'memories', luta: 'mirage', k: 0.5, fica: true }, agony: { n: 'torment', luta: 'agony', fica: true },
    dread: { n: 'terror', luta: 'dread', fica: true }, spike: { n: 'psychic pulse', luta: 'spike' }, charm: { n: 'control', luta: 'charm', fica: true }, shatter: { n: 'broken minds', luta: 'agony', k: 1.2, fica: true },
};
const PASSIVA = new Set(['emotion', 'intent', 'verity']); const FERE = new Set(['spike', 'agony', 'shatter', 'dread']);
const idx = (r) => Math.max(0, RANKS.indexOf(r)); const rankDoNivel = (lv) => RANKS.findLast(r => lv >= NIVEL_MIN[r]) || 'F';
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// skill inventada, que não está na tabela: quem diz a arte é o nome
const PELO_NOME = [
    [/\b(?:telepath\w*|(?:mind|thought)[- ]?read\w*|thoughts?)\b/i, 'read'], [/\b(?:hypno\w*|mesmer\w*|trance)\b/i, 'trance'], [/\b(?:illusion\w*|phantasm\w*|phantom\w*|mirage\w*)\b/i, 'mirage'],
    [/\b(?:mind[- ]?control\w*|dominat\w*|dominion|puppet\w*|enthrall\w*|brainwash\w*)\b/i, 'charm'], [/\b(?:nightmare\w*|torment\w*|(?:mind|mental|psychic) (?:tortur\w*|agony))\b/i, 'agony'], [/\b(?:mind|mental|will)[- ]?(?:break\w*|shatter\w*|breaker)\b/i, 'shatter'],
    [/\b(?:empath\w*|emotion sense|heart sense)\b/i, 'emotion'], [/\b(?:emotion\w*|mood)\b/i, 'mood'], [/\b(?:memor(?:y|ies)|amnesia|oblivion)\b/i, 'memory'], [/\b(?:suggest\w*|whispered thought)\b/i, 'plant'], [/\b(?:lull\w*|dream weav\w*|dream walk\w*)\b/i, 'lull'],
    [/\bintent\b/i, 'intent'], [/\b(?:truth sense|lie detect\w*|lie sense)\b/i, 'verity'], [/\b(?:mind (?:sense|radar)|presence sense)\b/i, 'detect'], [/\bmind[- ]?link\b/i, 'link'], [/\b(?:psychic|psionic|psycho\w*|mental|mind|brain)\b/i, 'spike'],
];
/** As artes da mente de uma skill: as que ela guardou, as da tabela, ou a que o nome diz. [] = não é da mente. */
export function artesDe(skill, tabela) {
    const g = (skill.tipos || []).filter(t => ARTES[t]); if (g.length) return g; const s = tabela[skill.nome]; if (s) return (s.ef || []).filter(t => ARTES[t]);
    if (/\b(?:venom|poison|toxin|ward|resist\w*|shield)\b/i.test(skill.nome || '')) return []; const m = PELO_NOME.find(([re]) => re.test(skill.nome || '')); return m ? [m[1]] : [];
}
export const mestreDaMente = (k, tabela) => (k?.faz || tabela[k?.nome]?.faz) === 'mente';

// ------------------------------------------------------------------ o que ele pediu

const ALGUEM = "(?:him|her|them|it|everyone|everybody|someone|the (?:\\w+ ){0,2}\\w+|(?:a|an|one|this|that|each|every) (?:\\w+ )?\\w+|[A-Z]\\w+)";
const R = (t, f = 'i') => new RegExp(t.replaceAll('~', '[^.!?]{0,34}').replaceAll('@', ALGUEM), f);
const PEDE = {
    memory: R('\\b(?:memor(?:y|ies)|mem[óo]rias?)\\b|\\bmake @ (?:forget|remember)\\b|\\bfa[çc]o ~\\b(?:esquec|lembr)\\w+'),
    shatter: R('\\bmind[- ]?break\\w*|\\b(?:break|shatter|crack|unmake|rebuild|rewrite|empty|erase|destroy|remake|reshape|take apart|quebr\\w*|destru\\w*|reescrev\\w*)\\b~\\b(?:minds?|will|personality|psyche|sense of self|mentes?|vontade|personalidade)\\b'),
    spike: R('\\b(?:psychic|mental|mind|psionic|telepathic) (?:pulse|spike|blast|lance|attack|shock|scream|burst|hammer|wave|strike|damage|bolt)s?\\b|\\b(?:crush|burst|melt|liquef\\w*|boil|fry|cook|explode|pop|pierce|stab|hit|strike|attack|blast|derret\\w*|liquef\\w*)\\b~\\b(?:brains?|minds?|c[ée]rebro|mente)\\b|\\bpulso (?:ps[íi]quico|mental)\\b'),
    agony: R('\\b(?:tortur\\w*|torment\\w*|hurt)\\b~\\b(?:minds?|mentally|psychically|thoughts|mente)\\b|\\b(?:mental|psychic) (?:tortur\\w*|torment|agony|pain)\\b|\\bnightmares?\\b|\\bpesadelos?\\b'),
    trance: R('\\b(?:hypnoti\\w*|hypnosis|mesmeri\\w*|trance|hipnot\\w*|hipnose)\\b'),
    lull: R('\\b(?:put|send|push|drag|lull)\\b~\\b(?:to|into|in) (?:a )?(?:\\w+ )?(?:sleep|slumber)\\b|\\bmake @ (?:sleep|fall asleep|doze)\\b|\\b(?:ponho|coloco|fa[çc]o)\\b~\\bdormir\\b'),
    mirage: R('\\b(?:illusions?|hallucinat\\w*|phantoms?|phantasms?|mirages?|ilus(?:[ãa]o|[õo]es))\\b|\\bmake @ (?:see|hear)\\b|\\bfa[çc]o ~\\b(?:ver|ouvir)\\b'),
    sense: R("\\b(?:sensitiv\\w*|sens[íi]ve(?:l|is)|sensibilidade)\\b|\\b(?:heighten|sharpen|dull|numb|raise|lower|amplify|double|halve|deaden|take away|steal|remove|turn (?:up|down|off))\\b~\\b(?:senses?|pain|touch|sensations?|nerves?|sight|hearing|taste|smell|hunger|cold|heat)\\b"),
    dread: R('\\b(?:psychic|mental) (?:fear|dread|terror)\\b|\\b(?:fear|terror|dread|medo|terror)\\b~\\b(?:into|in|inside|na|no|dentro d[ae]) (?:his|her|its|their|the \\w+\'s|[A-Z]\\w+\'s|mente|cabe[çc]a)\\b|\\bmake @ (?:afraid|terrified|panic)\\b'),
    mood: R("\\b(?:calm|soothe|stir|raise|lower|push|twist|change|shift|feed|amplify|dampen|turn|swap|control|modific\\w*|alter\\w*|insir\\w*)\\b~\\b(?:emotions?|feelings?|mood|anger|rage|fear|joy|grief|sadness|love|hate|hatred|desire|trust|jealousy|courage|affection|emo[çc](?:[ãa]o|[õo]es)|sentimentos?)\\b|\\bmake @ (?:feel|angry|furious|calm|sad|happy|jealous|brave|love|hate|adore|fall in love)\\b"),
    plant: R('\\b(?:plant|insert|implant|slip|push|put|place|whisper|drop|leave|send)\\b~\\b(?:ideas?|thoughts?|suggestions?|beliefs?)\\b|\\bmake @ (?:think|believe|want|trust|decide)\\b|\\bsuggest\\w*\\b~\\bminds?\\b|\\b(?:insir\\w*|inserir|implant\\w*|plant\\w*|coloco)\\b~\\b(?:ideias?|pensamentos?|sugest\\w*)\\b'),
    charm: R("\\bmind[- ]?control\\w*|\\b(?:dominat\\w*|possess|puppet|take (?:over|control of)|enslave|enthrall|command|control(?! (?:my|myself))\\w*|dominar?|domino|controlar?|controlo)\\b~\\b(?:minds?|will|body|limbs?|him|her|them|it|mentes?|vontade|corpo)\\b|\\bmake @ (?:obey|serve|kneel|walk|attack|fight|open|drop|stop|come|give|do)\\b"),
    link: R("\\b(?:telepath\\w*|mind[- ]?link|mind to mind)\\b|\\b(?:speak|talk|whisper|say|call|answer|tell)\\b~\\b(?:in|into|inside|through) (?:his|her|their|its|[A-Z]\\w+'s) (?:mind|head|thoughts)\\b"),
    detect: R('\\b(?:sense|detect|feel(?: for)?|scan|search|sweep|reach out|count|look|find|locate|detect\\w*|sinto|procuro)\\b~\\b(?:minds|any mind|other minds|presences?|mentes)\\b'),
    read: R("\\b(?:read|hear|listen (?:in)?to|peek|look|reach|slip|dive|go|enter|search|probe|dig|touch|see|leio|ler|lendo|ouvir|entr\\w*)\\b~\\b(?:thoughts?|mind|minds|head|pensamentos?|mente)\\b|\\bwhat ~\\b(?:thinking|thinks|hiding)\\b"),
    emotion: R('\\b(?:feel|sense|read|check|measure|taste|sinto|sentir|leio|ler)\\b~\\b(?:emotions?|feelings?|mood|emo[çc][õo]es|sentimentos?)\\b|\\bhow @ (?:really |truly )?feels?\\b'),
    intent: R('\\b(?:intentions?|intents?|inten[çc](?:[ãa]o|[õo]es))\\b|\\bwhat @ (?:plans?|means?|intends?) to do\\b'),
    verity: R("\\b(?:sense|feel|taste|smell|catch|detect|know|tell|check|see|find out|sei|sinto|descubro)\\b~\\b(?:lies?|lying|(?:telling|the) truth|honest|mentir\\w*|mentind\\w*|verdade)\\b"),
};
// sem o nome da skill, só vale quando a frase fala de mente: "I calm her fear with a joke" é conversa
const MENTAL = /\b(?:minds?|mental\w*|psychic\w*|psionic\w*|telepath\w*|hypno\w*|mesmer\w*|thoughts?|brains?|illusions?|phantoms?|phantasms?|trance|memor(?:y|ies)|nightmares?|(?:my|a) (?:power|skill|gift)s?|will ?power|(?:his|her|their|its) will|mentes?|mental|ps[íi]quic\w*|pensamentos?|c[ée]rebro|hipno\w*|ilus[\wãõç]+|mem[óo]rias?|pesadelos?)\b/i;
export const artesPedidas = (p) => Object.entries(PEDE).filter(([, re]) => re.test(semFala(p))).map(([a]) => a);
const SEMPRE = new Set(['link', 'trance', 'mirage', 'spike', 'agony']);   // estas já dizem que é na mente
const PROCURA = /\b(?:look|search|hunt|seek|find|track|procur\w*|ca[çc]\w*)\b[^.!?]{0,40}\b(?:creatures?|beasts?|monsters?|animals?|bugs?|insects?|things?|something|prey|criaturas?|bichos?|monstros?)\b/i;   // "I look for creatures with mind powers"
const LIMITE = { F: 1, E: 2, D: 3, C: 3, B: 4, A: 4, S: 5, 'S+': 5 };
const semFala = (p) => String(p || '').replace(/\(?\s*OOC\b[\s\S]*/i, '').replace(/["“][^"”]*["”]/g, ' ');
const rankDaArte = (k, a) => (idx(k.rk?.[a] || 'F') > idx(k.rank) ? k.rk[a] : k.rank);
/** As artes que ele usou nesta mensagem: [{ s: skill, a: arte, r: rank, k: força }]. As passivas só entram se ele pedir. */
export function usadas(e, pedido, tabela) {
    const p = semFala(pedido); if (!p.trim()) return []; const meus = (e.skills || []).filter(k => artesDe(k, tabela).length); if (!meus.length) return [];
    if (/\b(?:don't|do not|won't|never|without)\b[^.,;!?]{0,18}\b(?:use|read|touch|control|hypnoti\w*|enter)\b/i.test(p)) return [];
    const baixa = p.toLowerCase(); const mestre = meus.find(k => mestreDaMente(k, tabela)); const cita = (n) => new RegExp(`\\b${esc(n)}\\b`, 'i').test(p); const out = []; if (PROCURA.test(p) && !meus.some(k => cita(k.nome))) return [];
    let resto = p; for (const n of new Set([...meus.map(k => k.nome), ...Object.keys(tabela).filter(n => baixa.includes(n.toLowerCase()) && artesDe({ nome: n }, tabela).length)])) resto = resto.replace(new RegExp(`\\b${esc(n)}\\b`, 'gi'), ' ');
    const pediu = Object.entries(PEDE).filter(([, re]) => re.test(resto)).map(([a]) => a);
    for (const k of meus) if (k !== mestre && cita(k.nome)) { const ts = artesDe(k, tabela); const a = pediu.find(x => ts.includes(x)) || ts[0]; out.push({ s: k.nome, a, r: k.rank }); }
    const engolidas = mestre ? Object.keys(tabela).filter(n => !tabela[n].faz && cita(n) && !out.some(o => o.s === n)).flatMap(n => artesDe({ nome: n }, tabela)) : [];   // "I use Mind Spike", que já entrou na mestra
    if (mestre && (cita(mestre.nome) || engolidas.length || pediu.some(a => SEMPRE.has(a)) || MENTAL.test(resto) && pediu.length)) {
        const sabe = artesDe(mestre, tabela); let quer = [...new Set([...engolidas, ...pediu])].filter(a => !out.some(o => o.a === a)).sort((a, b) => sabe.includes(b) - sabe.includes(a));
        if (!quer.length && !out.length) quer = [e.luta ? sabe.find(a => FERE.has(a)) || sabe.find(a => ARTES[a].luta) || 'spike' : sabe.find(a => a === 'read') || sabe[0] || 'plant'];
        for (const a of quer.slice(0, LIMITE[mestre.rank] || 1)) out.push({ s: mestre.nome, a, r: sabe.includes(a) ? rankDaArte(mestre, a) : mestre.rank, ...(sabe.includes(a) ? {} : { k: 0.5, novo: true }) });
    } else for (const a of pediu) {
        if (out.some(o => o.a === a) || !SEMPRE.has(a) && !MENTAL.test(resto)) continue; const k = meus.filter(k => artesDe(k, tabela).includes(a)).sort((x, y) => idx(y.rank) - idx(x.rank))[0]; if (k) out.push({ s: k.nome, a, r: k.rank });
    }
    return out.slice(0, 4);
}
/** Os mesmos usos como efeitos numa luta. Emoção vira fúria ou medo conforme a palavra dele. */
export function naLuta(lista, pedido) {
    return lista.filter(x => ARTES[x.a].luta).map(x => {
        const t = x.a === 'mood' ? (/\b(?:anger|rage|fur\w+|hat\w+|mad|raiva|[óo]dio)\b/i.test(pedido) ? 'frenzy' : /\b(?:fear|terror|panic|medo)\b/i.test(pedido) ? 'dread' : 'charm') : x.a === 'charm' && /\b(?:each other|its own|their own|the others?|pack|allies)\b/i.test(pedido) ? 'frenzy' : ARTES[x.a].luta;
        const k = (x.k || 1) * (x.a === 'mood' && t !== 'charm' ? 1 : ARTES[x.a].k || 1); return { s: x.s, t, r: x.r, ...(k !== 1 ? { k } : {}) };
    }).filter((x, i, l) => l.findIndex(y => y.t === x.t) === i);
}
/** Ele está atacando com a mente? ("I send a psychic pulse at the wolf" não tem nenhuma palavra de golpe) */
export const ataca = (e, pedido, tabela) => usadas(e, pedido, tabela).some(x => FERE.has(x.a) || ['charm', 'lull', 'mirage', 'trance', 'mood', 'sense'].includes(x.a));
/** Quanto uma skill custa: o primeiro número da tabela; na mestra, segurar ou quebrar alguém custa mais. */
const custo = (x, e, tabela) => { const k = e.skills.find(k => k.nome === x.s); if (k && mestreDaMente(k, tabela)) return ['charm', 'shatter'].includes(x.a) ? 15 : 6; return PASSIVA.has(x.a) ? 0 : +((tabela[x.s]?.base || k?.desc || '').match(/(\d+) MP/)?.[1] || 5); };

// ------------------------------------------------------------------ em quem

const GENTE = [   // [palavra, nível]: quem não tem ficha
    [/\b(?:one|m[ae]n|wom[ae]n|guy) (?:on (?:watch|guard|the (?:left|right))|(?:by|at|near|with|behind|holding) the \w+)\b/i, 11], [/\b(?:lookouts?|watchm[ae]n|jailers?|wardens?)\b/i, 11], [/\b(?:leaders?|boss(?:es)?|chief(?:tain)?s?|warlords?)\b/i, 17],
    [/\b(?:king|queen|archmage|pontiff)\b/i, 55], [/\b(?:knight|captain|inquisitor|commander|noble(?:man|woman)?|lord|lady|baron\w*|mage|sorcere\w+|wizard|assassin)s?\b/i, 30], [/\b(?:mercenar(?:y|ies)|soldiers?|priest\w*|hunters?|rangers?|cultists?|slavers?|bandit (?:chief|leader))\b/i, 15],
    [/\b(?:guards?|sentr(?:y|ies)|thugs?|bandits?|thie(?:f|ves)|sailors?|smugglers?|bounc\w+|blacksmith)\b/i, 11], [/\b(?:merchants?|shopkeepers?|innkeepers?|barkeep\w*|clerks?|farmers?|villagers?|peasants?|beggars?|servants?|maids?|m[ae]n|wom[ae]n|boys?|girls?|child(?:ren)?|strangers?|travell?ers?|drunks?|prisoners?|crowd|people|patrons?|everyone|everybody)\b/i, 4],
];
const nivelDaFicha = (x) => +(String(x?.x || '').match(/\bLv\.? (\d+)/)?.[1] || 0);
/** Em quem ele mirou: { nome, lv, ficha?, carta?, varios }. null = ninguém dá para saber. */
/** Nome que também é palavra comum: "i will read his mind" não é o Will. Esses só valem com maiúscula. */
const PALAVRA = /^(?:will|may|hope|grace|mark|rose|gap|faith|joy|art|rich|pat|dawn|sage|hunter|group|bran|wren|reed|ash|cole|drew|bill|jack|robin|ivy|iris|pearl|ruby)$/i;
export function alvo(e, pedido, { M, N, semente = '', sorteio }) {
    const p = semFala(pedido); const lvDe = (n) => Object.entries(e.npcs || {}).find(([k]) => mesmaPessoa(k, n))?.[1]?.lv || nivelDaFicha(M?.entradas?.find(x => x.y === 'gente' && x.k.some(k => mesmaPessoa(k, n)))) || 3 + sorteio(`${semente}mente${n}`) % 6;
    const cartaDe = (n) => { const k = Object.keys(e.elenco || {}).find(x => primeiro(x) === primeiro(n)); return k && N ? e.elenco[k] : null; };
    const onde = (n) => { const w = String(n).split(' ').find(x => primeiro(x) === primeiro(n)) || n; return p.search(new RegExp(`\\b${esc(w)}\\b`, !PALAVRA.test(w) && (e.com || []).includes(n) ? 'i' : '')); };   // quem está na cena vale também em minúscula: "i read sela's mind"
    const nomes = [...new Set([...(e.com || []), ...Object.keys(e.npcs || {}), ...(M?.entradas || []).filter(x => x.y === 'gente' && (!e.regiao || x.r.includes(e.regiao))).flatMap(x => x.k.filter(k => /^[A-Z]/.test(k)))])];
    const dito = nomes.map(n => ({ n, i: onde(n) })).filter(x => x.i >= 0).sort((a, b) => a.i - b.i)[0]; const inteiro = dito && ((e.com || []).find(c => mesmaPessoa(c, dito.n)) || dito.n);
    if (dito) return { nome: inteiro, lv: lvDe(inteiro), carta: cartaDe(inteiro) };
    // nome que ele escreveu e que nenhuma lista conhece: "I use Thought Reading on Orrin", o guarda que o modelo acabou de criar
    const novo = [...p.matchAll(/\b(?:on|into|at|inside|of|to|from|with|against|make|makes|making|tell|control|calm|read|force|convince) ([A-Z][a-z]{2,})\b|\b([A-Z][a-z]{2,})'s (?:\w+ )?(?:mind|head|thoughts?|memor(?:y|ies)|emotions?|fears?|will)\b/g)].map(m => m[1] || m[2]).find(n => !(e.skills || []).some(k => k.nome.split(' ').includes(n)) && !String(e.lugar || '').includes(n) && !/^(?:The|His|Her|Their|My|Mind|Thought|System)$/.test(n));
    if (novo) return { nome: novo, lv: lvDe(novo), carta: cartaDe(novo) };
    const g = GENTE.map(([re, lv]) => ({ m: p.match(re), lv })).filter(x => x.m).sort((a, b) => a.m.index - b.m.index)[0];
    if (g) { const w = g.m[0].toLowerCase(); const varios = /\b(?:crowd|people|patrons|everyone|everybody|men|women|children|guards|soldiers|bandits|villagers|sailors|thugs|strangers)\b/.test(w); return { nome: /^every/.test(w) ? w : `the ${w}`, lv: g.lv + sorteio(`${semente}${w}${e.dia}${e.lugar}`) % 4, varios }; }
    if (/\b(?:him|her|his|them|their|someone|somebody|ele|ela|dele|dela)\b/i.test(p) && e.com?.length) { const n = e.com[0]; return { nome: n, lv: lvDe(n), carta: cartaDe(n) }; }
    return null;
}
/** O que a arte alcança neste rank, com as palavras da tabela. */
export function alcance(arte, r, tabela) {
    const s = Object.values(tabela).find(s => s.ef?.[0] === arte && !s.faz && s.ranks?.F); if (!s) return ''; for (let i = Math.min(idx(r), RANKS.length - 1); i >= 0; i--) if (s.ranks[RANKS[i]]) return s.ranks[RANKS[i]]; return '';
}

// ------------------------------------------------------------------ as notas para o modelo e o que fica guardado

const COMO = {
    read: 'What comes through is written in italics, short and broken, in the target\'s own words, and it belongs to this moment. Only that one mind is open: nobody else\'s thoughts are heard.', emotion: 'It comes as heat, weight or taste, one feeling at a time.', intent: 'It comes as pressure and direction, before the body moves.', verity: 'He tastes the false word the moment it is said; the true one he has to find himself.',
    detect: 'Each mind is a point of light with a size and a distance; somebody hidden here shows too.', link: 'No lips move. The answer comes back in the other one\'s manner.', mirage: 'Show what the target sees, then what everybody else sees.', plant: 'The target explains it to itself as its own idea.',
    mood: 'It shows in the breath, the hands and the voice before any word.', sense: 'Show it in how the body reacts to the next small thing that touches it.', lull: 'The body lets go piece by piece.', trance: 'The face empties, the voice goes flat, and what it is told it does.', memory: 'Show the moment the gap appears and what the target puts there to fill it.',
    agony: 'Nobody else sees anything but a face.', dread: 'The target sees it, he does not.', spike: 'No light, no sound: one body jerks, bleeds from the nose, forgets what it was doing.', charm: 'The eyes stay awake while the body belongs to somebody else.', shatter: 'What is gone does not come back by itself; show what is left.',
};
const DURA = { F: 0, E: 0, D: 1, C: 4, B: 15, A: null, S: null, 'S+': null };   // dias a mais; null = até ele soltar
const FRACO = /\b(?:asleep|sleeping|drunk|unconscious|exhausted|wounded|bleeding|tied|bound|chained|dying|broken|dormindo|b[êe]bad[oa]|amarrad[oa]|ferid[oa])\b/i;
const NOTA_LEITURA = (c, r, N) => { if (!c || !N) return ''; const i = idx(r), l = []; if (i >= 1) l.push(`wants ${N.quer[c.q]}`); if (i >= 2) l.push(`hides ${N.esconde[c.e]}`); if (i >= 2 && c.i >= 2) l.push(N.intencao[c.i][1]); return l.length ? ` What is really there: ${l.join('; ')}. He gets as much of it as the reach above allows, as a piece, not as a statement.` : ''; };
const presaDe = (e, nome) => (e.mentes || []).filter(x => mesmaPessoa(x.n, nome));
/** O pedido dele, curto: a frase em que a arte aparece. É o que o alvo carrega depois. */
function ordem(pedido, a) {
    const f = String(pedido || '').replace(/\(?\s*OOC\b[\s\S]*/i, '').split(/(?<=[.!?;])\s+|\n+/).map(x => x.trim()).filter(Boolean); const x = f.find(t => PEDE[a]?.test(t)) || f.find(t => MENTAL.test(t)) || f[0] || ''; return x.length > 150 ? `${x.slice(0, 147).replace(/\s+\S*$/, '')}...` : x;
}
/** "in sela and Mira's minds": os outros que ele citou junto do primeiro, com ou sem maiúscula. */
function juntos(e, pedido, a0) {
    if (!a0) return []; const p = semFala(pedido); const nome = (n) => esc(chama(n)); const LIGA = "(?:['’]s)?(?:\\s*,\\s*(?:and\\s+|e\\s+)?|\\s+(?:and|&|e)\\s+)";
    const gente = (e.com || []).filter(c => !mesmaPessoa(c, a0.nome)); const meio = `(?:(?:${[a0.nome, ...gente].map(nome).join('|')})${LIGA}){0,3}`;
    return gente.filter(c => new RegExp(`\\b(?:${nome(a0.nome)}${LIGA}${meio}${nome(c)}|${nome(c)}${LIGA}${meio}${nome(a0.nome)})\\b`, 'i').test(p)).slice(0, 3);
}
/** "from now on", "always": da rank C para cima fica até ele soltar. */
const PRA_SEMPRE = /\b(?:always|forever|from now on|permanent\w*|for good|for the rest of (?:his|her|their) (?:life|lives)|para sempre|sempre|permanente\w*)\b/i;
/** Como a presa aparece no pedido: "Mira", "one on watch". */
const chama = (n) => { const x = n.replace(/^the /, ''); return /^[A-Z]/.test(x) ? x.split(' ')[0] : x; };
const citou = (p, n) => new RegExp(`\\b${esc(chama(n))}\\b`, PALAVRA.test(chama(n)) ? '' : 'i').test(p);
// soltar é uma frase com o verbo e, logo depois, o que ele solta: "I end at the door" e "I let go of the rope" não mexem na cabeça de ninguém
const SOLTAR = /\b(?:release|let go of|set(?:ting)? (?:\w+ )?free|stop controlling|undo|liberto|solto|desfa[çc]o)\b|\b(?:I|and|then|to) free\b|\b(?:lift|end|take back) (?:my|the|this|that|his|her|their) (?=(?:\w+ ){0,2}?(?:control|hold|commands?|spell|orders?|influence|ideas?|suggestions?)\b)/i;
const O_QUE = /(?:\b(?:my|the|this|that|his|her|their|its|all|every|minha|meu|a|o)|'s)\s+(?:(?!(?:and|to|or|with|while)\b)\w+\s+){0,2}?(?:control|hold|commands?|spell|orders?|influence|belie\w+|ideas?|suggestions?|minds?|will|controle|ordem|ordens|ideias?|mente)\b|\bstop controlling\b/i;
/** Solta quem ele mandar soltar. Devolve os nomes. */
export function soltar(e, pedido) {
    const vai = new Set(); if (!e.mentes?.length) return [];
    for (const f of semFala(pedido).split(/(?<=[.!?;])\s+/)) {
        const m = f.match(SOLTAR); if (!m) continue; const resto = f.slice(m.index, m.index + 100); const daMente = O_QUE.test(resto) || MENTAL.test(resto);
        if (!daMente && !/\b(?:release|set (?:\w+ )?free|undo|liberto|solto|desfa[çc]o)\b/i.test(m[0])) continue;   // o que foi posto para sempre só sai se ele falar da mente
        const citados = e.mentes.filter(x => citou(f, x.n) && (daMente || !x.sempre)); const todos = /\b(?:all|every\w*|them|both|todos)\b/i.test(resto) || e.mentes.length === 1 && (daMente || !e.mentes[0].sempre && /\b(?:him|her|it)\b/i.test(resto));
        for (const x of citados.length ? citados : todos ? e.mentes.filter(x => daMente || !x.sempre) : []) vai.add(x.n);
    }
    return [...vai];
}
/** O que ele deixou dentro da cabeça de quem está em cena, dito em toda resposta: é isto que impede o modelo de esquecer. */
function presos(e, pedido, solta) {
    const aqui = (e.mentes || []).filter(x => !solta.includes(x.n) && ((e.com || []).some(c => mesmaPessoa(c, x.n)) || new RegExp(`\\b${esc(chama(x.n))}\\b`, 'i').test(pedido))); const grupos = [];
    for (const x of aqui.slice(-6)) { const g = grupos.find(g => g[0].q === x.q && g[0].a === x.a && g[0].r === x.r && g[0].d === x.d && !!g[0].sempre === !!x.sempre); if (g) g.push(x); else grupos.push([x]); }
    return grupos.slice(-4).map(g => { const x = g[0], n = g.map(y => y.n).join(' and '), v = g.length > 1; return `Still in ${v ? `the minds of ${n}` : `${n}'s mind`}, put there by {{user}}${x.d === e.dia ? ' today' : ` on day ${x.d}`}, ${ARTES[x.a].n} of rank ${x.r}: "${x.q}". ${x.sempre ? `It does not fade: it is part of who ${v ? 'they are' : `${n} is`} now, until {{user}} takes it back. ` : ''}It holds in this reply: ${v ? 'each of them acts' : `${n} acts`} on it${v ? ' in their own way' : ''}${idx(x.r) < idx('C') ? ', and once a small crack shows' : ' and finds good reasons for it'}.`; });
}
/** Fora de luta. op: { pedido, tabela, rnd, M, N, semente, sorteio, brigando, conversa }. Devolve { linhas, fim, mente }. */
export function notas(e, op) {
    const { pedido = '', tabela, rnd } = op; const linhas = []; let fim = ''; let mente = null;
    const lista = op.brigando ? [] : usadas(e, pedido, tabela);
    if (lista.length) {
        const a0 = alvo(e, pedido, op); const mais = juntos(e, pedido, a0).map(n => ({ ...alvo(e, chama(n), op), nome: n })); // uma mente a mais é mais uma conta de mana
        const comAlvo = lista.some(x => !['detect', 'link'].includes(x.a));
        const mp = [...new Map(lista.map(x => [x.s + (mestreDaMente(e.skills.find(k => k.nome === x.s), tabela) ? x.a : ''), custo(x, e, tabela)])).values()].reduce((a, b) => a + b, 0) * (comAlvo ? 1 + mais.length : 1); const feito = [];
        if (mp > e.mp) { linhas.push(`{{user}} reaches out with his mind and there is not enough mana left (${e.mp} of ${mp}): nothing answers but a headache. Tell it in one plain sentence.`); linhas.push(...presos(e, pedido, [])); return { linhas, fim, mente }; }
        mente = { mp, s: [...new Set(lista.map(x => x.s))], feito, presas: [], solta: [] };
        for (const x of lista) for (const quemE of ['detect', 'link'].includes(x.a) ? [null] : [a0, ...mais]) {
            const semAlvo = ['detect', 'link'].includes(x.a); const t = semAlvo ? null : quemE; const rAlvo = t ? rankDoNivel(t.lv) : 'F'; const preso = t && presaDe(e, t.nome).length;
            let d = idx(rAlvo) - idx(x.r); if (x.a === 'shatter' && t && !preso && !FRACO.test(pedido)) d++;   // quebrar pede uma mente já presa, cansada ou com dor
            let p = d <= -2 ? 0.97 : d === -1 ? 0.92 : d === 0 ? 0.78 : d === 1 ? 0.35 : d === 2 ? 0.08 : 0; if (x.k) p -= 0.2; if (t && p > 0 && (preso || FRACO.test(pedido))) p += 0.2; if (t?.varios) p -= 0.1; if (p > 0) p = Math.min(0.97, p + bonus(e, 'INT')); if (semAlvo) p = x.k ? 0.7 : 1;
            const r = rnd(); const res = r < p ? 'sim' : d >= 0 && r < p + (1 - p) * 0.35 && d < 3 ? 'meio' : d >= 3 || r >= p ? 'nao' : 'meio';
            const ate = alcance(x.a, x.r, tabela); const quem = t ? `${t.nome} (Lv ${t.lv}, rank ${rAlvo})` : semAlvo ? '' : 'whoever is in front of him';
            feito.push({ s: x.s, a: x.a, r: x.r, n: t?.nome || '', res, d, ...(x.novo ? { novo: true } : {}) });
            linhas.push(`{{user}} uses ${x.s} (${x.r}), ${ARTES[x.a].n}${quem ? `, on ${quem}` : ''}. Already decided: it ${res === 'sim' ? 'WORKS' : res === 'meio' ? 'HALF works: a crooked, partial result' : 'does NOT take hold'}.${res === 'nao' ? '' : ` How far it reaches at this rank: ${ate || 'a small push'}. ${COMO[x.a]}${['read', 'memory', 'trance'].includes(x.a) ? NOTA_LEITURA(t?.carta, res === 'meio' ? RANKS[Math.max(0, idx(x.r) - 1)] : x.r, op.N) : ''}`}${
                t && (res === 'nao' && d >= 0 || res !== 'nao' && d >= 1) ? ` ${t.nome} feels a cold touch behind the eyes, and knows somebody did it.` : res === 'sim' && t ? ' Nobody notices.' : ''} The mana is already counted: no System line for it.`);
            fim += `${fim ? ' ' : ''}${x.s}${t ? ` on ${t.nome}` : ''} ${res === 'sim' ? 'works, and this reply shows what it does' : res === 'meio' ? 'only half works' : 'does not take hold'}.`;
            if (t && res !== 'nao' && ARTES[x.a].fica) mente.presas.push({ n: t.nome, a: x.a, r: res === 'meio' ? RANKS[Math.max(0, idx(x.r) - 1)] : x.r, d: e.dia, q: ordem(pedido, x.a), ...(res === 'sim' && idx(x.r) >= idx('C') && PRA_SEMPRE.test(semFala(pedido)) ? { sempre: true } : {}) });
        }
    }
    const solta = soltar(e, pedido); if (solta.length) { (mente ||= { mp: 0, s: [], feito: [], presas: [], solta: [] }).solta = solta; linhas.push(`{{user}} takes his hold out of ${solta.join(' and ')}: show the moment the will comes back, and what is remembered of it.`); }
    // quem ainda carrega o que ele pôs lá dentro
    linhas.push(...presos(e, pedido, solta));
    // as que nunca dormem
    const pas = (a) => (e.skills || []).filter(k => artesDe(k, tabela).includes(a)).map(k => ({ s: k.nome, r: mestreDaMente(k, tabela) ? rankDaArte(k, a) : k.rank })).sort((x, y) => idx(y.r) - idx(x.r))[0];
    const usou = new Set(lista.map(x => x.a)); const mau = Object.entries(e.elenco || {}).find(([n, c]) => c.i >= 2 && (e.com || []).some(m => mesmaPessoa(m, n))); const sente = [];
    const vi = pas('intent'); if (vi && !usou.has('intent') && mau && !op.brigando) sente.push(`${vi.s} (${vi.r}) presses behind his eyes: ${idx(vi.r) >= 1 ? mau[0] : 'somebody close to him'} means him harm${idx(vi.r) >= 2 ? ` (${op.N?.intencao?.[mau[1].i]?.[1] || 'soon'})` : ''}`);
    if (op.conversa && !op.brigando) {
        const vv = pas('verity'); if (vv && !usou.has('verity')) sente.push(`${vv.s} (${vv.r}): if somebody lies to him in this reply (${alcance('verity', vv.r, tabela)}), he tastes it; the truth itself is not given to him`);
        const ve = pas('emotion'); if (ve && !usou.has('emotion') && !vv) sente.push(`${ve.s} (${ve.r}): once in this reply he feels what the other one feels (${alcance('emotion', ve.r, tabela)})`);
    }
    if (sente.length) linhas.push(`Without trying, {{user}} notices: ${sente.slice(0, 2).join('. ')}. One sentence of it, felt and not explained.`);
    return { linhas, fim, mente };
}
/** Quanto ele é difícil de pegar de surpresa (Intent Sense): 0 a 0,75. */
export function alerta(e, tabela) { return Math.max(0, ...(e.skills || []).filter(k => artesDe(k, tabela).includes('intent')).map(k => (PCT[mestreDaMente(k, tabela) ? rankDaArte(k, 'intent') : k.rank] ?? 75) / 100)); }
/** Depois da resposta: guarda quem ficou preso, solta quem ele soltou. Devolve as linhas do Sistema. */
export function guardar(e, m) {
    const l = []; e.mentes = (e.mentes || []).filter(x => !(m.solta || []).includes(x.n));
    for (const x of m.presas || []) { const extra = DURA[x.r]; e.mentes = [...e.mentes.filter(y => !(mesmaPessoa(y.n, x.n) && y.a === x.a)), { ...x, ...(extra === null || x.sempre ? {} : { ate: e.dia + extra }) }]; while (e.mentes.length > 8) { const i = e.mentes.findIndex(y => !y.sempre); e.mentes.splice(Math.max(0, i), 1); } }   // cabem oito; as que são para sempre saem por último
    for (const [s, fs] of Object.entries((m.feito || []).reduce((o, f) => ((o[f.s] ||= []).push(f), o), {}))) l.push(`${s} (${fs[0].r})${fs[0].n ? ` on ${[...new Set(fs.map(f => f.n))].filter(Boolean).join(' and ')}` : ''}: ${[['sim', 'it works'], ['meio', 'it half works'], ['nao', 'it does not take hold']].map(([k, t]) => [t, fs.filter(f => f.res === k)]).filter(([, l], i, tudo) => l.length).map(([t, l]) => { const artes = [...new Set(fs.map(f => f.a))].length > 1, gente = new Set(fs.map(f => f.n)).size > 1 && l.length < fs.length; return artes || gente ? `${t} (${[...new Set(l.map(f => [artes ? ARTES[f.a].n : '', gente ? f.n : ''].filter(Boolean).join(' on ')))].join(', ')})` : t; }).join(', ')}${(m.presas || []).some(p => p.sempre) ? ', and it stays until you release it' : ''}.`);
    if (l.length && m.mp) l[l.length - 1] += ` MP -${m.mp}.`; for (const n of m.solta || []) l.push(`${n} is free of your hold.`);
    if (!e.mentes.length) delete e.mentes; return l;
}
/** As linhas de Minds em Editar ficha: "~ Sela [planted ideas, C, always]: o texto que o modelo lê". */
export const paraLinhas = (e) => (e.mentes || []).map(x => `~ ${x.n} [${ARTES[x.a]?.n || x.a}, ${x.r}, ${x.ate === undefined ? 'always' : `until day ${x.ate}`}]: ${x.q}`);
/** Volta do texto que ele editou. Linha apagada solta a pessoa; linha nova prende; sem a parte Minds no texto, nada muda. */
export function deLinhas(txt, e) {
    const l = [...String(txt).matchAll(/^[ \t]*~[ \t]*([^\[\]:\n]+?)[ \t]*(?:\[([^\]\n]*)\])?[ \t]*:[ \t]*(\S.*)$/gm)]; if (!l.length && !/^\s*Minds\s*:/im.test(txt)) return;
    const antes = e.mentes || []; const novas = l.map(([, n, dentro = '', q]) => {
        const p = dentro.split(/\s*,\s*/).map(x => x.trim()); const a = Object.keys(ARTES).find(k => p.some(x => x.toLowerCase() === ARTES[k].n.toLowerCase() || x.toLowerCase() === k)) || 'plant';
        const velha = antes.find(y => mesmaPessoa(y.n, n) && y.a === a); const r = p.map(x => x.toUpperCase()).find(x => RANKS.includes(x)) || velha?.r || 'C'; const ate = dentro.match(/until day (\d+)/i)?.[1];
        return { n: velha?.n || n, a, r, d: velha?.d ?? e.dia, q: q.trim(), ...(ate ? { ate: +ate } : { sempre: true }) };
    }).slice(0, 8);
    if (novas.length) e.mentes = novas; else delete e.mentes;
}
/** O tempo passa: o que era para durar um dia acaba, e morto não carrega ordem. */
export function envelhecer(e) { if (!e.mentes) return; e.mentes = e.mentes.filter(x => (x.ate === undefined || e.dia <= x.ate) && !(e.mortos || []).some(m => mesmaPessoa(m.n, x.n))); if (!e.mentes.length) delete e.mentes; }
