// Decide que imagens entram em uma resposta do Narrador, e depois de qual parágrafo. Código puro (testado em Node).
//
// Uma imagem só entra se TRÊS coisas baterem no mesmo trecho da narração:
//   1. o assunto está ali (nome do monstro, do lugar, da pessoa), fora das falas e das janelas do Sistema;
//   2. as palavras exigidas dela também, quando existem;
//   3. a cena tem o mesmo sentido da legenda da imagem (nota do plugin rpg-imagens, de 0 a 1).
// E ela precisa ser da região onde a história está: a taverna de Greywater não aparece em Saltmere.
// Lugares e pessoas usam a ficha do motor (lugar atual e quem está junto), e não palavras soltas.
// As adultas seguem outra regra, a do clima da cena inteira: ver intimo.js. As de habilidade em uso, ver poderes.js. As de momento
// ("quando": morte, fio, preso) saem do que mudou na ficha nesta resposta, sem depender de palavra.

import { clima, parceira, criancaNaCena } from './intimo.js';
import { poderes } from './poderes.js';
import { bebidaDeVida, contar } from '../rpg-estado/linhas.js';
import { ehArma, ehArmadura, qualidade, ehRemedio, ehSeda, ehFrasco } from '../rpg-estado/oficio.js';
import { primeiro } from '../rpg-estado/nomes.js';   // "Old Mother Bortha" e "Bortha" são a mesma pessoa

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const re = (lista, f = 'i') => lista?.length ? new RegExp(`(?<![\\w-])(?:${lista.map(esc).join('|')})(?![\\w-])`, f) : null;

// porMensagem: o normal. Chegar a um lugar novo ou dar de cara com uma criatura nova abre uma vaga a mais, até o teto.
export const LIMITES = { cena: 0.42, batalha: 0.42, chefe: 0.42, geral: 0.5, retrato: 0.40, novidade: 0.3, porMensagem: 2, teto: 3 };
// g.adulta vem do exportador (retratos/adultas.py)
const TITULO = /^(?:mother|father|sister|brother|captain|lord|lady|old|the|sergeant|king|queen|baron|master|mistress|dame|sir|young|big|little|red|black|white|high|prince|princess)$/i;
const nomeCurto = (c) => { const p = c.split(/\s+/); return (p.find(x => !TITULO.test(x)) || p[0]).toLowerCase(); };
let ELAS = new Set(); let GENTE = new Set();   // quem tem imagem adulta; todo nome conhecido

export function preparar(galeria) {
    for (const g of galeria) {
        const nomes = g.chaves.filter(c => /^[A-Z]/.test(c)); const resto = g.chaves.filter(c => !/^[A-Z]/.test(c));
        // nomes próprios diferenciam maiúsculas: "Rook" é ela, "rook" é a ave
        g.res = [re(nomes, ''), re(resto)].filter(Boolean);
        g.reReq = re(g.requer);
        g.termos = (g.requer || []).map(t => ({ re: re([t]), peso: t.split(/\s+/).length }));
        g.provas = g.chaves.map(c => ({ re: re([c], /^[A-Z]/.test(c) ? '' : undefined), peso: /^[A-Z]|\s/.test(c) ? 2 : 1 }));
        g.grupo ||= g.id; g.adulta ??= '';
        if (g.adulta && !g.grupo.startsWith('adulta:')) g.grupo = `adulta:${g.grupo}`;   // o retrato de ontem não segura a imagem de hoje
        g.reEvita = re(g.evita); g.reLocal = re(g.local);
        g.classe = g.adulta ? 'adulta' : g.poder ? 'poder' : g.quando ? 'momento' : !g.legenda && !g.geral ? 'palavras'
            : g.grupo === 'roubo' ? 'roubo' : g.grupo === 'nivel' ? 'nivel'
                : g.tipo === 'npc' ? 'npc'
                    : g.geral ? 'geral'
                        : /^c_/.test(g.id) && !g.requer?.length && nomes.length && g.id === g.grupo && !g.evento ? 'lugar' : 'cena';
    }
    const nomes = (l) => new Set(l.flatMap(g => g.chaves.filter(c => /^[A-Z]/.test(c)).map(nomeCurto)));
    ELAS = nomes(galeria.filter(g => g.adulta && g.adulta !== 'cativeiro')); GENTE = nomes(galeria.filter(g => g.tipo === 'npc'));
    return galeria;
}

// O que a imagem mostra não pode contradizer a cena: cada par é [o que a legenda diz, o que a cena precisa ter].
const EXIGE = [
    [/\b(cave|crystals|dungeon|crypt|tunnel|underground)\b/i, /\b(cave|cavern|tunnel|dungeon|mine|crypt|tomb|underground|barrow|warren|cellar|vault|corridor|sewer)/i],
    [/\b(rain|storm)\b/i, /\b(rain|storm|drizzl|downpour|thunder|soaked)/i],
    [/\bsnow\b/i, /\b(snow|ice|winter|frost)/i],
    [/\bhilltop\b/i, /\b(hill|ridge|cliff|mountain|slope)/i],
];
// As cenas gerais entram por sentido parecido; a coisa principal da imagem precisa estar na resposta: pegadas pedem pegadas, ponte pede ponte.
const NUCLEO = [
    [/\bfootprints\b/i, /\b(?:footprints?|tracks?|prints?|trail)\b/i], [/\bsymbol carved\b/i, /\b(?:symbol|carv|mark(?:s|ed|ing)|scratch|rune|sigil|arrow)/i], [/\bspider web\b/i, /\b(?:webs?|silk|spider)/i],
    [/\bbridge\b/i, /\bbridge/i], [/\bbarn\b/i, /\b(?:barn|hay|loft|stable)/i], [/\bchapel\b/i, /\b(?:chapel|church|temple|shrine|altar|pews?)\b/i], [/\bsailing ship at sea|on a ship at sea\b/i, /\b(?:ship|deck|sails?|boat|vessel)\b/i],
    [/\bharbor\b/i, /\b(?:harbou?r|docks?|quay|piers?|wharf|port|ships?)\b/i], [/\balley\b/i, /\b(?:alley|lane|passage|backstreet|side street)/i], [/\bpotion bottles\b/i, /\b(?:potions?|herbs?|remed|healer|apothecary|salve|vials?|poultice)/i],
    [/\btreasure chest\b/i, /\b(?:chest|coffer|strongbox|hoard|treasure)/i], [/\bletter or an old journal\b/i, /\b(?:letters?|journal|diary|notes?|pages?|parchment|books?|scrolls?)\b/i], [/\bcounting coins\b/i, /\b(?:coins?|coppers?|silver|gold|purse|pays?|paid|reward)\b/i],
    [/\btrail of blood\b/i, /\b(?:blood|bloody|bled|gore)\b/i], [/\bdead animal\b/i, /\b(?:carcass|dead|corpse|remains|torn open)\b/i], [/\bangry crowd\b/i, /\b(?:crowd|mob|villagers|torches)\b/i], [/\bprison cell\b/i, /\b(?:cell|prison|bars|dungeon|captive)\b/i],
    [/\bcard table\b/i, /\b(?:cards?|dice|gambl|wager|bets?)/i], [/\btown gate\b/i, /\b(?:gates?|palisade)\b/i], [/\bshop with weapons\b/i, /\b(?:shop|smith|forge|armou?r|weapons?|merchant|stall)/i], [/\bcrossroads\b/i, /\b(?:crossroads?|fork|signpost|splits?|diverge|two (?:roads|paths|ways))\b/i],
    [/\briver barge\b/i, /\b(?:barge|packet|ferry|river ?boat)/i], [/\bmountain pass\b/i, /\b(?:mountains?|pass|peaks?|slopes?|cliffs?)\b/i], [/\bgrass plains\b/i, /\b(?:grass|plains?|steppes?|meadow)/i], [/\bpractice dummy\b/i, /\b(?:train|spar|practi[cs]e|dummy|drill)/i],
    [/\bfull moon\b/i, /\bmoon/i], [/\binn room\b/i, /\b(?:room|bed|mattress|pallet|cot)\b/i], [/\btavern\b/i, /\b(?:tavern|inn|ale|barkeep|bar|common room|brewhall|taproom|stew)\b/i], [/\bsmall farm\b/i, /\b(?:farm|fields?|barley|wheat|crops?|plough)/i],
    [/\bbandaging a wound\b/i, /\b(?:bandag\w*|wounds?|stitch\w*|poultice|clean\w* (?:the|your|his|her) (?:cut|gash))/i], [/\bmeat roasting\b/i, /\b(?:roast\w*|cook\w*|spit|meat|supper|fat drips?)\b/i], [/\bkeeping watch\b/i, /\b(?:watch|awake|on guard|sleepless|embers)\b/i],
    [/\bwatching a camp\b/i, /\b(?:camp|tents?|campfires?)\b/i], [/\bwatching a camp\b/i, /\b(?:hid\w*|watch\w*|crouch\w*|lie|lying|spy\w*|observ\w*|peer\w*)\b/i], [/\brunning for his life\b/i, /\b(?:run|runs|running|flee\w*|sprint\w*|chas\w*|bolt)\b/i],
    [/\bthick fog\b/i, /\b(?:fog\w*|mist\w*|haze)\b/i], [/\bold map\b/i, /\b(?:maps?|chart)\b/i], [/\bnotice board\b/i, /\b(?:board|notices?|postings?|quest sheets?|posters?)\b/i], [/\bfresh graves\b/i, /\b(?:graves?|bury|buries|buried|burial|burying|funeral|coffins?|cemetery|graveyard)\b/i],
    [/\bblack swamp\b/i, /\b(?:swamp|bog|marsh|fen|mire)\b/i], [/\bstone stairs going down\b/i, /\b(?:stairs?|steps|stairwell|descend\w*)\b/i], [/\bold bones and skulls\b/i, /\b(?:bones?|skulls?|skeletons?|ribs)\b/i], [/\bbrick sewer\b/i, /\b(?:sewers?|drains?|culvert)\b/i],
    [/\bshelves of old books\b/i, /\b(?:librar\w*|shelves|bookshel\w*|archive|stacks|books)\b/i], [/\bfeast in a noble hall\b/i, /\b(?:feast|banquet|high table|long table|nobles?|lord'?s (?:table|hall))\b/i], [/\bon the anvil\b/i, /\b(?:anvil|forge|smith\w*|hammer\w*)\b/i],
    [/\bmerchant's wagon\b/i, /\b(?:wagons?|carts?|caravan)\b/i], [/\bedge of a cliff\b/i, /\b(?:cliffs?|ledge|gorge|ravine|precipice|chasm|long drop)\b/i], [/\bwaterfall\b/i, /\b(?:waterfall|falls|cascade)\b/i], [/\binsect eggs\b/i, /\b(?:eggs?|larvae?|cocoons?|clutch)\b/i],
    [/\britual circle\b/i, /\b(?:ritual|circle|rite|altar|summon\w*)\b/i], [/\biron-bound door\b/i, /\bdoor\b/i], [/\biron-bound door\b/i, /\b(?:lock\w*|bolted|key|barred|shut)\b/i], [/\bwashing blood\b/i, /\bblood/i],
    [/\brushing river\b/i, /\briver/i], [/\bglowing mushrooms\b/i, /\b(?:fung\w*|mushrooms?|glowcaps?|spores?)\b/i], [/\babandoned logging\b/i, /\b(?:logging|loggers?|lumber\w*|stumps?|felled)\b/i], [/\bin single file\b/i, /\b(?:single file|in a line|in file|the (?:group|party|others|line|column)|your companions)\b/i],
    [/\bdead raven\b/i, /\b(?:raven|crow|messenger|dead bird)\b/i], [/\bdead raven\b/i, /\b(?:dead|feathers?|broken|snapped|blood\w*)\b/i], [/\bden dug under\b/i, /\b(?:den|burrow|hollow|hole|nest|lair|dug)\b/i], [/\bden dug under\b/i, /\b(?:roots?|tree|oak|trunk)\b/i],
    [/\bshallow stream\b/i, /\b(?:streams?|brook|creek|rivers?|riverbank|ford)\b/i], [/\bruins\b/i, /\bruin/i], [/\btunnel\b/i, /\btunnel|\bpassage|\bcorridor/i],
];
const NOITE = /\b(night|midnight|moon|moonlight|starry|stars|starlit)\b/i;
const DE_NOITE = /\b(?:at night|tonight|that night|midnight|moonlight|moonlit|night (?:falls|fell|has fallen|air|watch|sky)|(?:the|all|by|through the) night|the moon (?:is|hangs|rises|climbs|rose))\b/i;
const DIA = /\b(daylight|sunny|sunbeams|morning|blue sky|midday|noon|afternoon)\b/i;
const PEQUENO = /\b(beetles?|ants?|firefl(?:y|ies)|insects?|bugs?|moths?|rats?|rabbits?|birds?|frogs?|lizards?|grubs?)\b/i;
const GRANDE = /\b(giant|huge|massive|enormous|dire|monstrous|(?:dog|horse)-sized)\b/i;

const DE_LONGE = /\bhear\b[^.!?]{0,40}\b(?:distant|muffled|faint)\b|\b(?:voice|singing|song|whistl\w*|laugh\w*|scream\w*|call)\b[^.!?]{0,30}\b(?:drifts?|carr(?:y|ies)|echo(?:es)?|floats?|comes? from|from (?:the|somewhere|far))\b|\bfrom the direction of\b|\bin the distance\b|\bfar (?:off|away)\b|\bor (?:someone|somebody) (?:imitating|pretending)\b|\b(?:you|he|she) (?:remembers?|thinks? of|recalls?)\b|\b(?:stor(?:y|ies)|rumou?rs?|tales?) (?:about|of)\b/i;
// Onde a cena está de verdade (a ficha guarda o tipo de lugar). Ouvir falar da floresta dentro da taverna não pede a foto da floresta.
const BRAVO = new Set(['mata', 'campo', 'estrada', 'pantano', 'montanha', 'neve', 'deserto', 'subsolo', 'ruina', 'mar']);
const PAISAGEM = /\b(?:forest|stream|grass plains|mountain pass|cave)\b/i;   // lavoura e estrada de terra existem em volta de vila: só não dentro de casa
const ROCA = /\b(?:barley|dirt road)\b/i; const DENTRO = /\b(?:inn|tavern|rooms?|hall|shop|cellar|chapel|temple|library|office|kitchen|cell|lantern|mermaid|bakery|forge|smithy|guild|house)\b/i;
const POVOADO = /\b(?:village street|tavern|inn room|big stone city|alley|shop with|village chapel|town gate|in the square)\b/i;
const outroLugar = (g, terras, onde) => DENTRO.test(onde) && ROCA.test(g.legenda || '') || terras.length && (terras.some(t => BRAVO.has(t)) ? terras.every(t => BRAVO.has(t)) && POVOADO.test(g.legenda || '') : PAISAGEM.test(g.legenda || ''));
// "Wildmarch, Mira's camp" é chegar ao acampamento; "hollow near the stream" não é chegar ao riacho, e o acampamento dos goblins não é um descanso
const AO_LADO = /\b(?:near|by|above|below|behind|beyond|outside|towards?|past|opposite|overlooking|across from|(?:road|path|trail|way) to|(?:edge|side) of)\s+(?:the\s+|an?\s+)?(?:[\w']+\s+)?$/i;
// "River bank, opposite the bone-white grove": ele está no rio, e não no bosque
const LONGE_DE = /\b(?:opposite|across from|far from|away from|beyond|past|(?:road|path|trail|way) to(?:ward)?|towards?)\s+(?:the\s+)?(?:[\w']+\s+)?$/i;
export const doOutroLado = (g, lugar) => g.res.every(r => { const x = r.exec(lugar); return !x || LONGE_DE.test(lugar.slice(0, x.index)); });
const DE_INIMIGO = /\b(?:goblins?|orcs?|slav\w+|prison\w*|war|army|bandits?|hounds'?|raiders?|cult\w*)['’]?s?\s+$/i;
const noLocal = (g, lugar) => { const x = g.reLocal?.exec(lugar || ''); if (!x) return false; const a = lugar.slice(0, x.index); return !AO_LADO.test(a) && !DE_INIMIGO.test(a); };
// a criatura anunciada precisa estar à vista: um estalo no mato ainda não tem cara
const A_VISTA = /\b(?:emerg\w*|appears?|steps? (?:out|into)|crawls?|creeps? (?:out|into)|lung\w+|leaps?|bursts?|slithers?|drops? (?:from|down)|charges?|lumbers?|prowls?|shambles?|blocks? (?:the|your)|rises?|hangs?|sits|squats|perched|comes? (?:out|into)|its (?:\w+ )?(?:eyes?|teeth|body|skin|shell|carapace|legs|fur|head|jaws?|mandibles|claws|maw|snout|tusks|wings|hide))\b/i;
/** Quanto a imagem destoa do lugar, do tempo e da hora: 0 = nada, 1 = não pode sair, 0.08 = perde força. */
export function destoa(g, contexto, hora) {
    const l = g.legenda || ''; if (!l) return 0;
    if (EXIGE.some(([a, b]) => a.test(l) && !b.test(contexto))) return 1;
    if (g.classe === 'geral' && NUCLEO.some(([a, b]) => a.test(l) && !b.test(contexto))) return 1;
    const h = `${hora || ''}`; const escuro = /night|midnight|evening|dusk/i.test(h) || (!h && NOITE.test(contexto));
    const claro = /morning|noon|midday|afternoon|dawn/i.test(h);
    if (NOITE.test(l) && claro && !DE_NOITE.test(contexto)) return 0.1;   // "lights like trapped stars" ao meio-dia não é noite
    if (DIA.test(l) && escuro && !DIA.test(contexto)) return 0.1;
    return 0;
}

const SISTEMA = /^\s*(\*\*)?\[System\]|^\s*\*\*[^*]+ - [^*]+\*\*\s*$|^\s*(Lv\.?\s*\d+|HP[: ]|STR\b|Skills:|Unique Skill)|^\s*\[Scene:|^\s*\[/i;

/** Divide a resposta em trechos de narração. Cada um: { par: número do parágrafo, texto: sem falas, cheio: com falas }. */
export function trechos(mes) {
    const pars = String(mes).split(/\n\s*\n/).map((t, par) => ({ par, cheio: t.trim() })).filter(p => p.cheio);
    const narr = []; const sistema = [];
    for (const p of pars) {
        if (SISTEMA.test(p.cheio)) { sistema.push(p); continue; }
        // fala e pensamento em itálico ("*Fucking goblins,* you think") não são o que está acontecendo
        const texto = p.cheio.replace(/["“][^"”]*["”]/g, ' ').replace(/(?<!\*)\*(?![*\s])[^*\n]{2,200}?[.!?…,]\*(?!\*)/g, ' ').replace(/[*_]/g, '').replace(/\s+/g, ' ').trim();
        narr.push({ ...p, texto });
    }
    // parágrafo curto demais (uma fala, uma frase) empresta o anterior para ter contexto
    const saida = [];
    for (let i = 0; i < narr.length; i++) {
        let t = narr[i].texto;
        if (t.split(' ').length < 14 && i) t = `${narr[i - 1].texto.split(' ').slice(-40).join(' ')} ${t}`;
        if (t.split(' ').length < 6) continue;
        saida.push({ par: narr[i].par, texto: t, cheio: narr[i].cheio });
    }
    return { narr: saida, sistema };
}

/** Linha do Sistema que anuncia cada momento: a imagem entra logo antes dela. */
const ANUNCIO = { luto: /\b(?:died|dead|killed|slain|lost|fallen)\b/i, procurado: /\bwanted\b/i, doente: /condition gained/i, mutilado: /condition gained/i, livre: /captive|free|escaped/i, pago: /quest completed/i, pocao: /\bHP \+/i, curado: /condition removed/i, roubado: /\blost\b/i, preso: /captive|captured/i,
    arma: /item (?:obtained|bought)/i, armadura: /item (?:obtained|bought)/i, facas: /item (?:obtained|bought)/i, encomenda: /-\d+ (?:silver|gold)/i, remedio: /condition removed/i, vendaseda: /item sold/i, vendafrasco: /item sold/i, vendatrofeu: /item sold/i };
const PEDACO = /\b(?:hands?|eyes?|arms?|legs?|foot|feet|ears?|tongue|fingers?|thumbs?|toes?|nose)\b/i, DOENCA = /\b(?:fever|plague|pox|rot|infect\w*|sepsis|gangrene|disease\w*|sickness|illness|parasit\w*|consumption)\b/i;
/** O que aconteceu com ele nesta resposta, pela ficha: morreu, ficou por um fio, foi preso, fugiu, perdeu alguém... */
function momentos(m) {
    const a = m.antes || {}, e = m.estado || {}; const r = new Set(); const preso = (x) => (x.condicoes || []).includes('Captive');
    if (m.antes && m.estado && !e.morto) {
        const novas = (e.condicoes || []).filter(c => !(a.condicoes || []).includes(c)); const fixa = (c) => (e.feridas || []).some(f => f.n === c && f.fix);
        if (preso(a) && !preso(e)) r.add('livre');
        if (novas.some(c => /^Wanted in /.test(c))) r.add('procurado');
        if (novas.some(c => DOENCA.test(c))) r.add('doente');
        if (novas.some(c => fixa(c) && PEDACO.test(c))) r.add('mutilado');
        if ((e.mortos || []).some(x => !(a.mortos || []).some(y => y.n === x.n) && (a.com || []).some(n => primeiro(n) === primeiro(x.n)))) r.add('luto');
        if ((e.missoes || []).some(q => q.feita && !(a.missoes || []).find(y => y.nome === q.nome)?.feita)) r.add('pago');
        const frascos = (x) => (x.itens || []).reduce((t, i) => t + (bebidaDeVida(i) ? contar(i).q : 0), 0); if (frascos(e) < frascos(a) && /\[System\] HP (?:\+\d|fully)/i.test(m.mes || '')) r.add('pocao');
        if ((a.feridas || []).some(f => !f.leve && !f.fix && !(e.condicoes || []).includes(f.n)) && /\b(?:healers?|physician|surgeon|doctor|apothecary|herbalist|cleric|priest(?:ess)?|chapel|infirmary)\b/i.test(m.mes || '')) r.add('curado');
        if (a.cobre > 0 && e.cobre < a.cobre * 0.34 && !preso(e) && /\[System\] (?:Money lost|Item lost: (?:the |your )?coin purse)/i.test(m.mes || '')) r.add('roubado');
        // a volta à cidade: a peça que ficou pronta, a que ele encomendou, o que vendeu e o remédio que usou
        const nomes = (x) => (x.itens || []).map(i => contar(i).n), tinha = nomes(a), tem = nomes(e); const novo = tem.filter(i => !tinha.includes(i)), atira = (i) => /\bthrowing\b/i.test(i);
        if (novo.some(i => ehArma(i) && !atira(i) && qualidade(i) >= 2)) r.add('arma');
        if (novo.some(i => ehArma(i) && atira(i))) r.add('facas');
        if (novo.some(ehArmadura)) r.add('armadura');
        if ((e.encomendas || []).some(x => x.o === 'arma' && !(a.encomendas || []).some(y => y.n === x.n))) r.add('encomenda');
        const soma = (x, f) => (x.itens || []).reduce((t, i) => t + (f(i) ? contar(i).q : 0), 0), menos = (f) => soma(e, f) < soma(a, f);
        if (menos(ehRemedio) && (e.condicoes || []).length < (a.condicoes || []).length) r.add('remedio');
        if (e.cobre > a.cobre) { if (menos(i => /\btrophy\)/i.test(i))) r.add('vendatrofeu'); else if (menos(ehSeda)) r.add('vendaseda'); else if (menos(ehFrasco)) r.add('vendafrasco'); }
    }
    if (e.morto && !a.morto) r.add('morte');
    else if (e.hpMax && a.hp !== undefined && e.hp > 0 && e.hp <= e.hpMax * 0.15 && a.hp > e.hpMax * 0.15) r.add('fio');
    if (preso(e) && !preso(a)) r.add('preso');
    return r;
}

/** O trecho em que a imagem adulta cabe, ou null. humor: clima(narr, m), que já é null com criança ou luta na cena. */
function trechoAdulto(g, humor, narr, m) {
    let melhor = null; const nomes = g.chaves.filter(c => /^[A-Z]/.test(c)).map(nomeCurto);
    (humor || []).forEach((h, k) => {
        let f = 0;
        if (g.adulta === 'cativeiro') { if (!h.certo || (g.reReq && !g.reReq.test(h.texto)) || forca(g, h.texto) < 2) return; f = 1 + forca(g, h.texto) / 10; }
        else {
            if (h.nivel < (g.adulta === 'sexo' ? 2 : 1)) return;
            if (nomes.length) { const p = Math.max(...nomes.map(n => parceira(n, h, narr, m, ELAS, GENTE))); if (!p) return; f = 2 + p / 10; }
            else if (h.limpo && temNome(g, h.texto)) f = 1; else return;   // sem nome de mulher: só com sinal pleno e nada esfriando
            f += (g.adulta === 'sexo' ? 0.5 : 0) + h.total / 100 + pontos(g, h.texto) / 100;   // as palavras que ele pôs na linha ajudam a escolher, mas não decidem
        }
        if (!melhor || f > melhor.forca) melhor = { k, forca: f };
    });
    return melhor;
}
// Retrato alegre não entra em hora ruim, e o ousado (toalha, lingerie, cama) só entra onde isso está acontecendo.
const ALEGRE = /\b(?:laugh\w*|smil\w*|smirk\w*|playful|relaxed|cheerful|delighted|happy|grin\w*)\b/i;
const GRAVE = /\b(?:not breathing|corpses?|dying|dies|drown\w*|scream(?:s|ing)|bleed(?:s|ing)|blood|funeral|graves?|sob(?:s|bing)|fever\w*|unconscious)\b/i;
const OUSADA = [
    [/\b(?:lingerie|bare legs)\b/i, null],   // só em cena sensual de verdade
    [/\b(?:towel|bathtub|hot spring|bathhouse|wet white shirt|splashing)\b/i, /\b(?:bath\w*|tub|hot springs?|swim\w*|swam|wad(?:es?|ing)|soak\w*|steam|splash\w*)\b/i],
    [/\b(?:lying in bed|under a blanket|white sheet)\b/i, /\b(?:in bed|(?:the|her|your) bed|under the (?:blankets?|sheets?)|mattress|pillow)\b/i],
];
const BORDEL = /\b(?:brothel|Rosehip|courtesans?|Mermaid|pleasure house|madam)\b/i;
function foraDeHora(g, perto, h, comCrianca) {
    const l = g.legenda || ''; if (ALEGRE.test(l) && GRAVE.test(perto)) return true;
    return OUSADA.some(([mostra, pede]) => mostra.test(l) && (comCrianca || (pede ? !pede.test(perto) || (!/bandag|wound/i.test(l) && GRAVE.test(perto)) : !h?.nivel)));
}
// "The brood pit is empty": a imagem cheia de gente não serve
const VAZIO = /\b(?:empty|abandoned|deserted|long gone|left in a hurry|nobody (?:here|left|home))\b/i; const COM_GENTE = /\b(?:wom[ae]n|m[ae]n|captives?|prisoners?|goblins?|crowd|villagers|people|soldiers)\b/i;
const semMaterial = (t) => t.replace(/\b[a-z]+ (?:hides?|pelts?|leather|furs?|dung|droppings|meat|stew|steaks?|skins?)\b/gi, ' ');
const temNome = (g, t) => g.res.some(r => r.test(t));
/** Força das palavras achadas: nome próprio ou expressão vale 2, palavra comum vale 1; repetida não soma. */
const forca = (g, t) => g.provas.reduce((n, p) => n + (p.re.test(t) ? p.peso : 0), 0);
const pontos = (g, t) => g.termos.reduce((s, x) => s + (x.re.test(t) ? x.peso : 0), 0);
/** Imagem de outra região. Retrato de quem está viajando com ele vale em qualquer lugar. */
export function deFora(g, estado) {
    if (!g.regiao?.length || !estado?.regiao || g.regiao.includes(estado.regiao)) return false;
    return !(g.tipo === 'npc' && (estado.com || []).some(n => g.chaves.some(c => /^[A-Z]/.test(c) && n.toLowerCase().split(/\s+/).includes(primeiro(c)))));
}

/**
 * m: { mes, estado, antes } (fichas do motor depois e antes da resposta; podem faltar)
 * hist: { vistos: Map id -> índice, grupos: Map grupo -> índice, i: índice desta mensagem }
 * notas: [ {id: nota} ] na mesma ordem de trechos(mes).narr (vazio = plugin fora do ar: usa só palavras, mais rígido)
 */
export function escolher(m, galeria, hist, notas) {
    if (m.pergunta) return [];   // resposta a uma pergunta fora do personagem: não há cena para ilustrar
    const { narr, sistema } = trechos(m.mes);
    const tudo = narr.map(n => n.texto).join('\n');
    const sis = sistema.map(s => s.cheio).join('\n');
    const semNotas = !notas?.length;
    const nota = (g, k) => semNotas ? 0 : (notas[k]?.[g.id] ?? 0);
    const descanso = (g) => { const u = hist.grupos.get(g.grupo); return u !== undefined && hist.i - u <= (g.repetir || 12); };
    const repetida = (g) => { const u = hist.vistos.get(g.id); return u !== undefined && hist.i - u <= 60; };
    const cand = [];
    const por = (g, k, forca, prioridade, novo = '') => cand.push({ g, par: narr[k]?.par ?? 0, k, forca, prioridade, novo });

    const roubou = /(?<!unique )skill (stolen|acquired|gained)|stolen skill|absorbed/i.test(sis);   // a habilidade única da abertura não foi roubada de ninguém
    const subiu = /level up|leveled up|reached level|level \d+ reached/i.test(sis);
    const mortos = [...sis.matchAll(/\[System\]\**\s*([^.\n]+?) (?:killed|slain|defeated)/gi)].map(x => x[1]).join(' ');

    const hora = m.estado?.hora || ''; const ondeEsta = m.estado?.lugar || '';
    const visto = narr.flatMap(n => n.texto.split(/(?<=[.!?…])\s+/)).filter(f => !DE_LONGE.test(f)).join(' ');   // "you hear the distant sound of a stream" não é estar no riacho
    // quem está mesmo brigando ou morreu nesta resposta: goblin vestido de "rat hide" não chama a imagem de ratos
    const inimigos = [m.estado?.luta?.id, m.antes?.luta?.id, mortos, ...[...sis.matchAll(/(?:detected|encounter)\W+([^([|\n]+)/gi)].map(x => x[1])].filter(Boolean).join(' ');
    // criatura que o Sistema acabou de anunciar, e que não era a da luta de antes: a imagem dela tem vaga própria, no parágrafo em que ela surge
    const surgiu = sistema.flatMap(s => [...s.cheio.matchAll(/\bdetected\W+([^([|\n]+)/gi)].map(x => ({ nome: x[1].trim(), par: s.par }))).filter(x => x.nome && !(m.antes?.luta?.id && x.nome.toLowerCase().includes(m.antes.luta.id.toLowerCase())));
    const dela = (g) => ['batalha', 'chefe', 'cena'].includes(g.tipo) && g.classe === 'cena' && !g.leve ? surgiu.find(x => temNome(g, x.nome)) : null;
    const humor = galeria.some(g => g.adulta) ? clima(narr, m) : null; const comCrianca = criancaNaCena(m.mes);
    const usos = poderes(narr, m); const mudou = momentos(m);
    const terras = [m.antes?.terr, m.estado?.terr].filter(t => t && t !== 'qualquer');   // de onde saiu e aonde chegou
    for (const g of galeria) {
        if (g.so_fundo || descanso(g) || deFora(g, m.estado)) continue;   // "so_fundo": paisagem que só vai atrás da tela
        if (g.classe === 'adulta') {
            const c = trechoAdulto(g, humor, narr, m); if (c) por(g, c.k, c.forca - (hist.vistos.has(g.id) ? 0.4 : 0), g.adulta === 'sensual' ? 0.95 : 0.8);   // a que ele já viu fica para depois
            continue;
        }
        if (g.classe === 'poder') {
            const u = usos.get(g.poder); if (!u || repetida(g)) continue; const perto = `${narr[u.k - 1]?.texto || ''} ${narr[u.k].texto}`;
            if ((g.reReq && !g.reReq.test(perto)) || destoa(g, `${ondeEsta} ${tudo}`, hora) === 1) continue;
            const bate = g.reReq ? g.termos.filter(t => t.re.test(perto)).length : 0;   // entre duas da mesma família, a que tem mais a ver com o trecho
            por(g, u.k, u.forca + (g.reReq ? 0.3 + Math.min(0.15, 0.04 * (bate - 1)) : 0), hist.grupos.has(g.grupo) ? 2.2 : 0.7);   // a primeira vez que ele usa aquilo vale mais que o monstro
            continue;
        }
        if (g.classe === 'momento') {
            if (!mudou.has(g.quando) || repetida(g) || (g.reReq && !g.reReq.test(tudo)) || !narr.length) continue;
            const linha = sistema.findLast(s => ANUNCIO[g.quando]?.test(s.cheio)); const antes = linha ? narr.findLastIndex(n => n.par < linha.par) : -1;
            // duas versões do mesmo momento se revezam (sorteio fixo por resposta); a morte tem vaga própria, para a imagem do combate caber junto
            const vez = [...`${g.id}${m.mes.length}`].reduce((n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619), 2166136261) >>> 8;
            por(g, antes >= 0 ? antes : narr.length - 1, 0.5 + (g.reReq ? 0.3 : 0) + (vez % 1000) / 1e4, /^(?:morte|preso|luto|mutilado|livre)$/.test(g.quando) ? 0.2 : 0.75, g.quando === 'morte' ? 'morte' : '');
            continue;
        }
        if (comCrianca && /brood/i.test(g.titulo)) continue;
        if (g.classe === 'palavras') {   // linha sem legenda (as do /cena): assunto e palavra exigida na narração
            // sem palavra exigida, uma palavra comum sozinha não basta: "broken branches" não é "broken"
            if (temNome(g, tudo) && (g.reReq ? g.reReq.test(tudo) : forca(g, tudo) >= 2)) {
                let k = narr.findIndex(n => g.reReq?.test(n.texto)); if (k < 0) k = 0;
                por(g, k, 1 + pontos(g, tudo) / 10, 2.5);
            }
            continue;
        }
        if (g.classe === 'roubo' || g.classe === 'nivel') {
            if (!(g.classe === 'roubo' ? roubou : subiu)) continue;
            // o bicho da imagem precisa ser o que morreu; as genéricas servem para qualquer um
            const alvo = g.requer?.length ? g.reReq.test(mortos || tudo) : null;
            if (alvo === false) continue;
            let k = narr.length - 1, melhor = -1;
            narr.forEach((n, j) => { const v = nota(g, j); if (v > melhor) { melhor = v; k = j; } });
            if (!semNotas && melhor < 0.3) continue;
            if (alvo === null) {   // genérica: não pode mostrar caverna na mata, nem monstro enorme quando morreu um inseto
                if (destoa(g, `${ondeEsta} ${tudo}`, hora) === 1) continue;
                if (g.classe === 'roubo' && /\b(monsters?|beast|enemy)\b/i.test(g.legenda) && PEQUENO.test(mortos || tudo) && !GRANDE.test(mortos || tudo)) continue;
                melhor -= destoa(g, `${ondeEsta} ${tudo}`, hora);
            }
            // entra logo antes da janela que anuncia o roubo ou o nível, e não no meio da luta que veio antes
            const janela = sistema.findLast(s => (g.classe === 'roubo' ? /(?<!unique )skill (?:stolen|acquired|gained)|stolen skill|absorbed/i : /level up|leveled up|reached level/i).test(s.cheio));
            if (janela) { const antes = narr.findLastIndex(n => n.par < janela.par); if (antes >= 0) k = antes; }
            por(g, k, (alvo ? 0.6 : 0.3) + Math.max(0, melhor), g.classe === 'nivel' ? 2 : alvo ? 1.5 : 3);   // o bicho que acabou de morrer diz mais que o brilho de nível
            continue;
        }
        if (g.classe === 'lugar') {   // só quando a história chega ao lugar
            const agora = m.estado?.lugar || ''; const antes = m.antes?.lugar || '';
            if (!agora || !temNome(g, agora) || temNome(g, antes) || repetida(g) || doOutroLado(g, agora)) continue;
            const especifico = Math.max(...g.chaves.filter(c => agora.toLowerCase().includes(c.toLowerCase())).map(c => agora.toLowerCase().indexOf(c.toLowerCase())));
            let k = narr.findIndex(n => temNome(g, n.texto));
            if (k < 0) { let s = 0.3; k = 0; narr.forEach((n, j) => { const v = nota(g, j); if (v > s) { s = v; k = j; } }); }   // o nome só está na ficha: vai no parágrafo que descreve o lugar
            por(g, k, 0.6 + especifico / 1000, 1, 'lugar');
            continue;
        }
        if (g.classe === 'npc') {
            const chama = g.chaves.filter(c => /^[A-Z]/.test(c)).map(primeiro);
            const junto = (m.estado?.com || []).some(n => chama.includes(primeiro(n)));
            const naCena = narr.map((n, k) => temNome(g, n.texto) ? k : -1).filter(k => k >= 0);
            const perto = junto ? naCena : naCena.filter(k => !DE_LONGE.test(narr[k].texto));   // "A voice drifts on the wind. It's Mother Hesper": ouviu, não viu
            if (!naCena.length || !(junto || perto.length >= 2)) continue;   // só citada ou só em fala: não aparece
            const nova = !hist.grupos.has(g.grupo);
            if (nova) { if (g.id === g.grupo) por(g, perto[0], 2, 0); continue; }   // primeira vez: o retrato que apresenta
            if (g.id === g.grupo || repetida(g)) continue;
            for (const k of naCena) {
                if (foraDeHora(g, `${narr[k - 1]?.texto || ''} ${narr[k].texto}`, humor?.[k], comCrianca)) continue;
                const s = nota(g, k) - destoa(g, `${ondeEsta} ${tudo}`, hora); const req = g.reReq ? g.reReq.test(narr[k].texto) : false;
                if (semNotas ? req && pontos(g, narr[k].texto) >= 2 : s >= LIMITES.retrato + (req ? 0 : 0.08)) por(g, k, s + (req ? 0.08 : 0), 4);
            }
            continue;
        }
        // cenas, batalhas, chefes e cenas gerais: assunto, exigidas e sentido no mesmo trecho
        const bicho = (g) => !inimigos || temNome(g, inimigos) || narr.filter(n => temNome(g, semMaterial(n.texto))).length >= 2;
        if (repetida(g)) continue;
        // chegou a um lugar deste tipo: basta a cena não contradizer a imagem
        if (g.reLocal && m.antes && noLocal(g, ondeEsta) && !noLocal(g, m.antes.lugar) && !destoa(g, `${ondeEsta} ${tudo}`, hora) && !(/\bforest\b/i.test(g.legenda) && /^(?:neve|deserto|montanha|mar|subsolo)$/.test(m.estado?.terr || ''))) {
            let k = -1, s = 0; narr.forEach((n, j) => { const v = nota(g, j); if (v > s) { s = v; k = j; } });
            if (k >= 0 && s >= LIMITES.novidade) { por(g, k, s, 1.2, 'lugar'); continue; }
        }
        const novo = dela(g);
        if (novo) {   // sozinha na imagem, serve na hora em que ela aparece; a que mostra a luta pede uma luta no texto
            const k = Math.max(0, narr.findLastIndex(n => n.par < novo.par)); const j = [k, k + 1].find(x => narr[x] && (temNome(g, narr[x].texto) || A_VISTA.test(narr[x].texto) && !DE_LONGE.test(narr[x].texto))) ?? -1; const perto = `${narr[j - 1]?.texto || ''} ${narr[j]?.texto || ''}`;
            if (j >= 0 && !g.reEvita?.test(perto) && (g.vazia && g.tipo !== 'cena' || !g.reReq || g.reReq.test(perto))) {
                const s = nota(g, j) - destoa(g, `${ondeEsta} ${tudo}`, hora); if (s >= LIMITES.novidade) por(g, j, s + (g.vazia ? 0.1 : 0), 0.85, 'criatura');   // passa na frente da cena geral: é o que ele quer ver
            }
        }
        narr.forEach((n, k) => {
            const perto = `${narr[k - 1]?.texto || ''} ${n.texto}`;
            if (g.tipo === 'batalha' && !bicho(g)) return;
            if (g.classe !== 'geral' && !(temNome(g, n.texto) || (temNome(g, perto) && nota(g, k) >= 0.5))) return;
            if (g.reReq && !g.reReq.test(perto)) return; if (g.reEvita?.test(n.texto)) return;
            if (OUSADA.some(([mostra]) => mostra.test(g.legenda || '')) && foraDeHora(g, perto, BORDEL.test(`${ondeEsta} ${perto}`) ? { nivel: 1 } : humor?.[k], comCrianca)) return;
            if (COM_GENTE.test(g.legenda || '')) { const doAssunto = perto.split(/(?<=[.!?…])\s+/).filter(f => temNome(g, f)); if (doAssunto.length && doAssunto.every(f => VAZIO.test(f))) return; }
            const d = destoa(g, `${ondeEsta} ${g.classe === 'geral' ? visto : tudo}`, hora); if (g.classe === 'geral' && (d || outroLugar(g, terras, ondeEsta))) return;   // cena geral na hora errada do dia: melhor nenhuma
            const s = nota(g, k) - d;
            if (semNotas ? g.classe === 'geral' || !g.reReq || pontos(g, perto) < 2 : s < (LIMITES[g.classe === 'geral' ? 'geral' : g.tipo] ?? 0.42)) return;
            por(g, k, s, g.leve ? (g.res.some(r => r.test(m.pedido || '')) ? 1.8 : 4.8) : s >= 0.6 ? 0.9 : g.classe === 'geral' ? 5 : s >= 0.5 ? 2 : 3, novo ? 'criatura' : '');   // bichinho só aparece se nada maior acontece, ou se é ele que o jogador caça
        });
    }
    // a melhor de cada grupo, depois as melhores da resposta, sem duas no mesmo parágrafo
    const doGrupo = new Map();
    for (const c of cand) { const a = doGrupo.get(c.g.grupo); if (!a || c.forca > a.forca) doGrupo.set(c.g.grupo, c); }
    const noLugar = (g) => temNome(g, ondeEsta) && !doOutroLado(g, ondeEsta);   // "logging camp" não é nome próprio, mas é onde ele está
    // um retrato de lugar por resposta, o mais específico: com a imagem do acampamento da Mira, o acampamento genérico não entra (a trilha até lá, sim)
    const temLugar = [...doGrupo.values()].some(c => c.g.classe === 'lugar' || /^c_/.test(c.g.id) && c.g.vazia && noLugar(c.g)); const generica = (g) => g.classe === 'geral' && (g.reLocal || POVOADO.test(g.legenda || ''));
    // inimigo à vista passa na frente da paisagem, por mais que a névoa do caminho combine com o texto
    const inimigo = [...doGrupo.values()].some(c => c.g.classe === 'cena' && (c.g.tipo === 'batalha' || c.g.tipo === 'chefe') && !c.g.leve);
    if (inimigo) for (const c of doGrupo.values()) if (c.g.classe === 'geral' && c.g.vazia && !c.novo) c.prioridade = Math.max(c.prioridade, 3.5);
    const ordem = [...doGrupo.values()].filter(c => !(temLugar && c.g.classe === 'geral' && (generica(c.g) || c.forca < 0.6))).sort((a, b) => a.prioridade - b.prioridade || b.forca - a.forca);
    const saida = []; let cenas = 0; let gente = 0; let evento = 0;
    for (const c of ordem) {
        const cl = c.g.classe;
        if (cl === 'npc' && c.prioridade !== 0 && saida.some(x => x.g.classe === 'adulta')) continue;   // na cena íntima, só a imagem dela
        if (cl === 'npc') { if (gente >= (c.prioridade === 0 ? 2 : 1)) continue; }
        else if (cl === 'roubo' || cl === 'nivel') { if (evento) continue; }
        else if (c.novo ? saida.some(x => x.novo === c.novo) : cenas >= 1) continue;   // lugar novo e criatura nova não gastam a vaga da cena
        const novas = saida.some(x => x.prioridade === 0 || x.novo) || c.novo;
        if (saida.length >= (novas ? LIMITES.teto : LIMITES.porMensagem)) break;
        const junta = saida.find(x => x.par === c.par && x.g.tipo !== 'npc' && c.g.tipo !== 'npc');
        if (junta) {   // o mesmo parágrafo conta o caminho e a chegada: a imagem do lugar passa para o parágrafo seguinte
            const lugar = [c, junta].find(x => x.novo === 'lugar'); const seguinte = lugar ? narr.find(n => n.par > lugar.par)?.par : undefined;
            if (seguinte === undefined || saida.some(x => x !== lugar && x.par === seguinte)) continue;
            lugar.par = seguinte;
        }
        if (cl === 'npc') gente++; else if (cl === 'roubo' || cl === 'nivel') evento++; else if (!c.novo) cenas++;
        saida.push(c);
    }
    return saida.map(c => ({ id: c.g.id, par: c.par, nota: Math.round(c.forca * 100) / 100 })).sort((a, b) => a.par - b.par);
}

export function anotar(hist, itens, galeria, i) {
    for (const x of itens) { const g = galeria.find(g => g.id === x.id); if (!g) continue; hist.vistos.set(g.id, i); hist.grupos.set(g.grupo, i); }
}
