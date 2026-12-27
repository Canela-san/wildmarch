// Motor da ficha: recebe a resposta crua do modelo e a ficha anterior, devolve o texto consertado e a ficha nova.
// Não usa nada do navegador, então dá para testar no terminal (mundo/testes/teste_motor.mjs).
//
// Ideia: o modelo é pequeno e erra números. Ele só narra e anuncia o que aconteceu em linhas [System];
// quem soma EXP, sobe nível, guarda skills, HP, hora do dia e lugar é este arquivo.

import { RANKS, PCT, DANO, META, PONTOS_COPIA } from './regras.js';
import * as C from './combate.js';
import * as CV from './covil.js';
import * as RS from './resiste.js';
import { regenerar } from './cura.js';
import * as CH from './chefe.js';
import * as W from './mundo.js';
import { citado, mesmaPessoa, primeiro, semHomonimos } from './nomes.js';
import * as EF from './efeitos.js';
import * as OF from './oficio.js';
import * as MT from './mente.js';
import * as SB from './sombra.js';
import * as SE from './sentidos.js';
export { mesmaPessoa } from './nomes.js';
import { levar } from './diretor.js';
import { criarDonos } from './donos.js';
import { emVoce } from './pessoa.js';
import { BEBEU, SAROU, bebeuPocao, contar, dura, guardarItem, tirarItem, tratado, traduzir } from './linhas.js';
export { RANKS } from './regras.js';
export const { precisa } = C;
export const STATS = ['STR', 'AGI', 'INT', 'VIT', 'MAG'];
const RK = '(EX|S\\+|SS|S|A|B|C|D|E|F)';
const rankLido = (r) => (r === 'SS' ? 'S+' : r);
// dias que passam na narração ("three days later", "for weeks"); "he's been dead for weeks", na fala de alguém, não conta
const DIAS_PASSAM = /\b(?:days?|weeks?|months?|fortnight)\b[^.!?\n]{0,25}\b(?:pass\w*|later|go(?:es)? by|went by|slip\w*|blur\w*|drag\w*|crawl\w*|of (?:walking|travel\w*|riding|marching|sailing|rain|road|waiting|work\w*|rest|training))\b|\b(?:after|for|over|through|within|in|the next|the following|another|these) (?:\w+ ){0,3}(?:days|weeks?|months?|fortnight)\b|\b(?:by|on|until) the (?:second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|\w+th|last) (?:day|morning|evening|night)\b|\bthe (?:second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|\w+th|next few) (?:days?|morning|evening|night)\b/i;
// pagou sem dizer quanto na narração; e o preço que alguém oferece a ele não é conta para ele pagar
const ENTREGOU = /\byou pay(?: (?:her|him|them|up|the \w+))?\b(?! (?:no|attention|for it later|with))|\byou (?:\w+ ){0,2}?(?:pay|hand|toss|slide|drop|count out|give|set|put|press|flick|push|slap|lay|leave)\b[^.!?\n]{0,30}\b(?:coins?|coppers?|money|silver|the price|the fee)\b|\b(?:takes?|counts? out|sweeps? up|picks?|plucks?) (?:the|your) (?:coins?|coppers?|money|silver)\b[^.!?\n]{0,30}\bfrom your (?:hand|palm|fingers)\b/i;
// recebe em cena: "He counts three silver into your palm"; "a silver ring" não é dinheiro
const NUM = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, eighty: 80, ninety: 90 };
const VALE = { copper: 1, silver: 100, gold: 10000 }; const quantia = (n, m) => (Number(n) || NUM[n.toLowerCase()]) * VALE[m.toLowerCase()];
const MOEDAS = `(\\d+|${Object.keys(NUM).join('|')}) (?:(?!or|and|of|the)\\w+ ){0,2}?(copper|silver|gold)s?\\b(?=\\s*(?:coins?|pieces?|bits?)?\\s*(?:[.,;:!?…—–-]|$|(?:and|into|onto|to|in|on|from|for|across|toward|towards|at|over|with|without|before|as|while|that|back|down|out)\\b))`;
const DEU = new RegExp(`(?<!\\b(?:would|could|will|might|not|never|you|to) )\\b(?:hands|gives|pays|tosses|throws|flips|slides|passes|counts|counting|presses|pressing|drops|dropping|sets|puts|lays|pushes|pushing|pulls|places|shoves|slaps)\\b[^.!?\\n]{0,60}?\\b${MOEDAS}`, 'gi');
const PEGOU = new RegExp(`\\byou (?:\\w+ )?(?:take|pocket|accept|collect|pick up|scoop up|gather) (?:the |his |her |their )?${MOEDAS}`, 'gi');
const PRA_ELE = /\b(?:to|into|in|onto|on|at|toward|towards|against|before|in front of) (?:you|your \w+)\b|\b(?:hands|gives|pays|tosses|throws|flips|slides|passes) you\b/i;
// "Six silver," diz ele, e empurra a bolsinha para você: a quantia está na fala, a entrega na narração. "The pouch of nails" não é pagamento
const BOLSA = /\b(?:hands|gives|pays|tosses|throws|flips|slides|passes|counts|presses|drops|sets|puts|lays|pushes|places|shoves|slaps)\b[^.!?\n]{0,40}\b(?:pouch|purse|coins?|money|payment|pay|reward|bounty|silver|coppers?)\b(?! of (?!coins?|silver|copper|gold|money))[^.!?\n]{0,45}?\b(?:to|toward|towards|into|in front of|across to|at) (?:you|your \w+)\b|\b(?:hands|gives|tosses|throws|slides|passes|pays) you (?:the|a|your|his|her|their) (?:\w+ ){0,3}?(?:pouch|purse|coins?|money|payment|pay|reward|bounty|silver)\b(?! of (?!coins?|silver|copper|gold|money))/i;
const LEVAR = /\b(?:bring|deliver|collect|gather|return|fetch|retrieve|recover|harvest|carry|hand (?:in|over)|proof)\b/i;
const raizes = (t) => [...new Set((String(t).toLowerCase().match(/[a-z]{4,}/g) || []).map(w => w.replace(/(?:ies|s)$/, m => (m === 'ies' ? 'y' : ''))))].filter(w => !/^(?:the|with|from|into|quest|what|that|this|bring|deliver|collect|gather|return|fetch|retrieve|recover|find|kill|slay|clear|talk|speak|reach|back|guild|clerk|reward|silver|copper|gold|five|four|nine|seven|eight|three|proof|before|after|them|their|town|giant|large|small|report|follow)$/.test(w));
const PROMETE = new RegExp(`\\b(?:I['’]?ll|I will|we['’]?ll|I|we) (?:\\w+ )?(?:give|pay|owe) you (?:\\w+ ){0,2}?${MOEDAS}`, 'gi');
const OFERTA = /\b(?:I['’]?ll|I will|we['’]?ll|we will|they|he|she|the guild|the baron|the duke) (?:\w+ )?(?:pays?|gives?|offers?|owes?)\b|\breward\b|\bbounty\b|\bfor your (?:time|trouble)\b|\bif you\b|\bused to\b|\bapiece for\b/i;
export const ROUPA = /\b(?:tunic|breeches|boots?|shirt|trousers|pants|cloak|robes?|sandals?|shoes?|belt|rags|cloth(?:es|ing)|coat|hood)\b/i;
/** Quem o prende fica com armas, tralha e dinheiro; a roupa do corpo fica. Devolve se havia o que tirar. */
function tomarTudo(e) {
    const vai = e.itens.filter(i => !ROUPA.test(i)); if (!vai.length && !e.cobre) return false;
    e.tomado = [...(e.tomado || []), ...vai, ...(e.cobre ? [dinheiro(e.cobre)] : [])]; e.itens = e.itens.filter(i => ROUPA.test(i)); e.cobre = 0; return true;
}
// machucou o jogador: a dor é numa parte dele, ou o golpe termina em "you/your"
const CORPO = '(?:arms?|legs?|side|shoulders?|chest|back|face|hands?|thighs?|ribs?|head|skull|neck|throat|cheek|skin|flesh|knees?|foot|feet|ankles?|stomach|belly|gut|temple|jaw|lips?|palms?|forearms?|calf|hips?|scalp|brow|eyes?|nose|mouth|fingers?|wrists?|elbow|lungs|spine|body)';
const SINAL_MAGIA = /\b(?:mana|magic\w*|spell\w*|cast(?:s|ing)? (?:a |an |the |your )?(?:\w+ )?(?:spell|bolt|ward|charm|curse|hex|barrier)|conjur\w*|channel\w*|summon\w*|glow\w*|venom|webs?|silk|flash|skill|heal\w*|fire bolt|your (?:power|light))\b/i;
const FERIU = [
    new RegExp(`\\byour (?:\\w+ ){0,2}${CORPO}\\b[^.!?]{0,60}\\b(?:pain|hurts?|bleed\\w*|bled|blood\\w*|burn\\w*|sting\\w*|(?:splits?|tears?|cracks?|breaks?|snaps?)(?! (?:second|through)\\b)|bruis\\w*(?! (?:plum|purple|violet|blue|black|gr[ae]y|sky|light|colou?rs?|sort|clouds?|dusk|horizon|glow|fog|mist)\\b)|numb|screams?|goes dead|on fire|gash\\w*|swell\\w*)\\b`, 'i'),
    /\b(?:pain|agony|blood|acid|venom)\b[^.!?]{0,50}\b(?:in|down|up|through|from|across|along|into|over|at) your\b/i, /\b(?:fire|flames?|sting)\b[^.!?]{0,30}\b(?:up|down|across|along|through) your\b/i,
    /\b(?:bit(?:es?|ing)|claws?|cut(?:s|ting)?|slash(?:es|ing)?|stabs?|gash(?:es)?|rak(?:es?|ing)|tear(?:s|ing)?|scratch(?:es)?|pierc(?:es?|ing)|hits?|strik(?:es?|ing)|slam(?:s|ming)?|knock(?:s|ing)?|throw(?:s|ing)?|catch(?:es)?|graz(?:es?|ing)|punch(?:es)?|kicks?|smash(?:es|ing)?|clips?|burns?|scalds?|whips?|sinks?|digs?|drives?|crush(?:es|ing)?|chok(?:es?|ing))\b (?:\w+ ){0,4}?(?:you|your)\b(?! (?:\w+ )?(?:eyes?|attention|gaze|breath|name|voice|drift|meaning|curiosity|ears?|interest|path|way|thoughts?|mind|nose|nostrils|senses|sleeve|daggers?|kni(?:fe|ves)|blades?|swords?|weapons?|spears?|axe|bow|arrows?|staff|club|boots?|cloak|tunic|pack|webs?|silk|lantern|torch|coin|first|off(?! your)|an? (?:\w+ )?(?:look|glance|smile|nod|coin|wink|grin|towel|rope|blanket)|as (?:odd|strange|an?|if)))/i,
    /\byou (?:\w+ )?(?:bleed|stagger|chok\w*|cough\w*|scream|cry out|gasp|are (?:hit|struck|cut|stabbed|wounded|burned|bitten|thrown|knocked|bleeding))\b/i,
];
const IDEIA = /\b(?:realization|understanding|truth|thought|memory|idea|fact|knowledge|sight|smell|scent|stench|odou?r|reek|taste|silence|quiet|name|meaning|irony) (?:\w+ )?$/i;   // "the realization hits you"
const CONTATO = /\b(?:hits?|str(?:ikes?|uck)|slam\w*|bit(?:es?|ten)|claw\w*|slash\w*|rak\w+|tear\w*|tore|cut\w*|catch\w*|caught|graz\w*|thrown?|throws|knock\w*|pain\w*|blood\w*|burn\w*|sting\w*|stung|numb\w*|impact|blows?|crash\w*|falls?|fell|wound\w*|hurts?|skin|flesh|ribs|gash\w*|pierc\w*|stab\w*|whip\w*|lash\w*|kick\w*|punch\w*|crush\w*|chok\w*|slip\w*|trip(?:s|ped)?|stumbl\w*|shriek\w*|roar\w*|(?:in|to|at|meets?|through) (?:all of )?you(?! (?:can|could|see|hear|know|need))|bruis\w*(?! (?:plum|purple|violet)))\b/i;
const RASCUNHO = /\bwait\b[^a-z]*(?:no\b|\d|let me|$)|\b(?:let me (?:re)?(?:calculate|count|check)|re-?calculat\w+|total\s*\?)|\d+\s*[x*]\s*\d+\s*=\s*\d+|\d\s*(?:-->|=>)\s*[+]?\d/i;
/** O texto mostra ele ferido? "You drive your heel into it" é ele batendo; "you slam your knee into the rock" machuca do mesmo jeito. */
export function feriu(prosa) {
    const t = prosa.replace(/["“][^"”]*["”]/g, ' ');
    const mexe = /\byou (?:\w+ly )?(?:lift|move|raise|shift|set|put|plant|place|press|drag|slide|lower|swing|pull|push|wipe|turn|hold|reach|stretch|extend|open|close|rest|lay|keep|use|bring|draw|tilt|tuck|cup|run)\s+$/i;   // "you lift your foot to reveal a split shell": o que rachou foi o bicho
    if ([...t.matchAll(new RegExp(FERIU[0].source, 'gi'))].some(m => !mexe.test(t.slice(Math.max(0, m.index - 40), m.index)))) return true;
    return FERIU.some((re, i) => { if (!i) return false; if (i !== 3) return re.test(t); const g = new RegExp(re.source, 'gi'); let m; while ((m = g.exec(t))) { const antes = t.slice(Math.max(0, m.index - 60), m.index).split(/[.!?;\n]/).at(-1); if (IDEIA.test(antes)) continue; if (!/(?:\byou|\byou\b[^,]*(?:,| and| then))\s+(?:\w+ly\s+)?$/i.test(antes) || /^\w+ (?:\w+ ){0,2}?your (?:\w+ )?(?:head|knee|shin|elbow|toe|forehead|skull|ribs)\b/i.test(m[0] + t.slice(g.lastIndex, g.lastIndex + 14)) && /\b(?:hit|slam|smash|knock|strike)/i.test(m[0])) return true; } return false; });
}
export const HORAS = ['dawn', 'early morning', 'morning', 'mid-morning', 'late morning', 'noon', 'early afternoon',
    'afternoon', 'late afternoon', 'dusk', 'evening', 'night', 'late night', 'midnight'];
const SINONIMOS = { 'sunrise': 'dawn', 'daybreak': 'dawn', 'midday': 'noon', 'mid-day': 'noon', 'mid morning': 'mid-morning',
    'mid-afternoon': 'afternoon', 'sunset': 'dusk', 'twilight': 'dusk', 'early evening': 'evening', 'nightfall': 'evening',
    'late evening': 'night', 'deep night': 'late night', 'day': 'morning' };

// ------------------------------------------------------------------ skills
// Progresso: pontos dentro do rank atual (regras em mundo/poder.py). Cópia do mesmo rank vale 3, do rank logo abaixo 1,
// mais fraca não ensina nada; cópia de rank maior leva a skill direto para o rank dela. S -> S+ só por fusão.
/** Quantos pontos faltam para o próximo rank. Aceita o rank ou a skill: a Poison Maker tem uma régua própria, mais longa. */
export const metaDoRank = (x) => (typeof x === 'object' ? (EF.mestreDeVeneno(x) ? EF.META_MESTRE : META)[x.rank] : META[x]) ?? null;

export function efeito(skill, tabela, rank = skill.rank) {
    const s = tabela[skill.nome]; const pct = PCT[rank] ?? PCT['S+']; const dano = DANO[rank] ?? DANO['S+'];
    const sabe = skill.tipos?.length ? `. Knows: ${EF.oQueSabe(skill)}` : '';
    const por = (t) => t.replaceAll('{p}', pct).replaceAll('{d}', dano).replace(/\. Knows: [^.]*$/, '') + sabe;
    if (!s) return por(skill.desc || '');
    const i = RANKS.indexOf(rank) < 0 ? RANKS.length - 1 : RANKS.indexOf(rank);
    const tem = RANKS.slice(0, i + 1).filter(r => s.ranks[r]).map(r => s.ranks[r]);
    return por(s.base + (tem.length ? (s.ranks.F ? ': ' + tem.at(-1) : '; ' + tem.join('; ')) : ''));
}
/** Skill que o modelo inventou: os números dele viram os da régua do mundo, então ela também cresce com o rank. */
export function descNaRegua(desc) {
    return limpo(desc).replace(/\b\d+(?:\.\d+)?\s*%/g, '{p}%').replace(/\b(?:x\s*)?\d+(?:\.\d+)?\s*(?:x|times)\b|\bx\s*\d+(?:\.\d+)?/gi, '{d}x')
        .replace(/\b(double|triple|quadruple)\b/gi, '{d}x').replace(/\b(\d+)\s*(MP|mana)\b/gi, (_, n) => `${Math.max(3, Math.min(40, +n))} MP`)
        .replace(/\b(?:invulnerable|invincible|immune to (?:all|physical|any) damage|cannot (?:die|be (?:hurt|harmed|killed)))\b/gi, 'takes {p}% less damage').slice(0, 220);
}

const limpo = (s) => String(s).replace(/[*_`"“”]/g, '').replace(/\s+/g, ' ').trim();
const chaveNome = (s) => limpo(s).toLowerCase().replace(/[^a-z0-9]+/g, '');

function distancia(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        }
    }
    return d[a.length][b.length];
}

/** Corrige "Biomiluminescence" -> "Bioluminescence" e "Thorn Charge" -> "Horn Charge". */
// gente citada dentro de um lugar: "Madam Osk-Tirel, who studied humans"
const TRATA = /\b(?:Madam|Master|Mistress|Lord|Lady|Captain|Sergeant|Commander|Father|Mother|Sister|Brother|Old|Doctor|Professor|Judge|Baron|Baroness|Count|Countess|Duke|Duchess|Prince|Princess|King|Queen|Elder|Uncle|Aunt|Inspector|Archivist|Magister|Widow)\s+([A-Z][A-Za-z]+(?:-[A-Z][A-Za-z]+)*)/g;
/** "Madam Osk-Tirels voice", "Osk-Tirelis is gone": o modelo erra o fim de um nome que acabou de escrever certo. */
export function nomesCertos(texto, conhecidos) {
    const base = new Set(conhecidos.flatMap(n => String(n).split(' ')).filter(p => /^[A-Z]/.test(p) && p.replace(/[^A-Za-z]/g, '').length >= 5));
    const inteiras = new Set(texto.match(/[A-Z][A-Za-z]+(?:-[A-Z][A-Za-z]+)*/g) || []);
    return texto.replace(/[A-Z][A-Za-z]+(?:-[A-Z][A-Za-z]+)*/g, (w, i) => {
        if (base.has(w)) return w;
        const b = [1, 2, 3].map(k => w.slice(0, -k)).find(x => base.has(x) && inteiras.has(x)); if (!b) return w;
        if (/\b(?:the|two|both|all|these|those|three|other|many|of) $/i.test(texto.slice(Math.max(0, i - 8), i))) return w;   // "the Moldes" é a família
        const resto = w.slice(b.length); const dep = texto.slice(i + w.length);
        if (resto === 's') {   // "Osk-Tirels is small" é ela; "Osk-Tirels voice" é a voz dela; "Moldes are" é a família
            if (!/^ [a-z]/.test(dep) || /^ (?:are|were|have|and|or|who|do)\b/.test(dep)) return w;
            return /^ (?:is|was|has|had|does|did|will|would|can|could|must|may|might|\w+s)\b/.test(dep) && !/^ (?:eyes|hands|fingers|horns|ears|lips|shoulders|words|guests|steps|footsteps|teeth|arms|legs|knuckles|nails|claws|wings|men|orders|lands|farms|glass|dress|business|face|voice)\b/.test(dep) ? b : `${b}'s`;
        }
        return /^(?:n|an|en|r|er|ns|ian|ish|ite)$/.test(resto) ? w : b;   // "Aurelian", "Moldeer": pode ser outra palavra
    });
}
export function nomeCerto(nome, conhecidos) {
    const n = limpo(nome).replace(/^(the|a|new)\s+/i, '');
    const k = chaveNome(n);
    let melhor = null; let menor = 3;
    for (const c of conhecidos) {
        const kc = chaveNome(c);
        if (kc === k) return c;
        const dist = Math.abs(kc.length - k.length) > 2 ? 9 : distancia(k, kc);
        if (dist < menor && k.length >= 7) { menor = dist; melhor = c; }
    }
    return melhor || n.replace(/(?<!['’])\b[a-z]/g, l => l.toUpperCase());
}

// skill inventada sem explicação ("Scurry (F)"): ganha um efeito simples pelo nome, dentro da régua de ranks
const PADRAO = [
    [/\b(?:scurr|scuttl|skitter|dash|sprint|dart|rush|haste|speed|swift|quick|bound|hop|glide)/i, 'a burst of speed over a few meters, 5 MP; {p}% faster while it lasts'],
    [/claw|fang|bite|jaw|talon|tusk|horn|spike|sting|needle|blade|slash|strike|punch|kick|lash|whip|gore|rend|crush|smash|slam|cleav/i, 'a natural weapon, 5 MP; one blow hits {d}x as hard'],
    [/shell|hide|scale|carapace|exoskel|chitin|armou?r|plate|skin|shield|ward|bark|husk/i, 'toughens the body for one blow, 5 MP; that blow does {p}% less'],
    [/venom|poison|toxi|acid|spore|rot|blight|spit|ink|gas|miasma/i, 'a foul dose by touch or spit, 5 MP; the target is {p}% weaker for a minute'],
    [/click|buzz|drone|chirp|chitter|rattle|sonic|sound|resonan|vibrat|puls(?:e|ing)\b/i, 'noises made in the throat, 3 MP: the echo shows what is close in the dark, and the noise draws or unsettles what hunts by ear; {p}% better at both'],
    [/sense|sight|vision|eye|smell|scent|nose|hear|echo|feel|whisper|instinct/i, 'notices what others miss within a few dozen meters; {p}% harder to surprise'],
    [/blind|dazzl|daze|flash|glare/i, 'something thrown, spat or flashed at the eyes, 5 MP; the target aims {p}% worse for a few breaths'],
    [/song|whistl|melod|\btune|call|lure|scream|shriek|howl|roar|croak|chant|voice|hum|wail/i, 'a sound that draws or unsettles weaker creatures, 5 MP; they are {p}% worse at everything while it lasts'],
    [/hide|cloak|shadow|blend|vanish|fade|camou|silen|stealth|mist|veil/i, 'harder to notice while moving slowly; {p}% better at staying unseen'],
    [/grip|grasp|grab|hold|cling|climb|root|web|thread|silk|bind|coil|constrict/i, 'holds on or holds others, 5 MP; {p}% stronger grip'],
    [/stick|slim|goo|glue|tar\b|mud|sludge|trail|mire/i, 'leaves a smear on the ground, 5 MP; whatever steps in it is {p}% slower for a minute'],
    [/burrow|\bdig|tunnel|delv/i, 'digs through loose earth by hand, 5 MP a minute; {p}% faster than with a shovel'],
    [/swim|gill|aqua|water|dive/i, 'at home in water; {p}% faster swimming and longer without air'],
    [/heal|mend|regrow|knit|feed|drain|leech/i, 'closes a small wound, 10 MP; gives back {p}% of HP, once per fight'],
    [/flame|fire|ember|spark|frost|ice|cold|bolt|light|glow|shock|storm|wind/i, 'a small burst of its element, 5 MP; hits {d}x a normal blow'],
    [/charge|pounce|leap|jump|spring|tackle|\bram\b|lunge/i, 'a short rush that ends in a blow, 5 MP; hits {d}x as hard and carries him past the target'],
    [/frenzy|blood|rage|fury|berserk|wrath|savage/i, 'for three breaths pain stops mattering, 8 MP: hits {p}% harder, and feels every wound afterwards'],
    [/command|control|tame|alpha|leader|hypno|puppet|swarm|hive|brood/i, 'one weaker creature of that kind hesitates or obeys a single gesture, 10 MP; {p}% better at being followed'],
    [/pack|hunt|prey|stalk|ambush|predat/i, 'picks out the weakest or the wounded one at a glance; {p}% harder hit on whatever is hurt, alone or running'],
    [/fear|intimidat|terror|menac|presence|glare|stare|dread/i, 'a look that makes a weaker creature step back once, 5 MP; {p}% easier to frighten people'],
    [/strength|might|muscle|power|drag|lift|carry|haul|heavy|brawn|bulk/i, 'pulls, lifts and drags {p}% more than his body should allow'],
    [/reflex|dodge|evad|agil|balance|nimble|step/i, 'the body moves before he decides; {p}% harder to hit in the first moments of a fight'],
    [/taste|tongue|metal|\bore\b|stone|rock|earth/i, 'knows by touch or tongue what a thing is made of and where it will break; {p}% better at finding ore and flaws'],
    [/curse|hex|doom|death|soul|grave|bone|wither/i, 'leaves something cold on whoever it touches, 8 MP; the target is {p}% slower until dawn or a prayer'],
];
/**
 * "Skills: Clicker (F). Clicker: Emits sound to map surroundings": a janela do inimigo explica a skill que o modelo inventou, respostas antes
 * de ela ser roubada. Guarda a frase com a criatura (bichos[nome].d) para a ficha não ficar com o texto genérico.
 */
export function explicacoes(cru, bichos, tabela) {
    const linhas = String(cru).split('\n').filter(l => /\[System\]|^\W*(?:[-•]|Skills?\b)/i.test(l)).map(l => limpo(l.replace(/\[System\]/gi, ' ')));
    for (const b of Object.values(bichos || {})) for (const n of Object.keys(b.s || {})) {
        if (tabela[n] || b.d?.[n]) continue; const nome = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        for (const l of linhas) {
            const m = l.match(new RegExp(`(?:^|[^\\w])${nome}(?: \\((?:Rank )?(?:${RK})\\))?\\s*[:–—]\\s+([^|]{12,})`, 'i')); if (!m) continue;
            // para na próxima skill explicada ("... in the dark. Wet Step: ...") e nas linhas de número
            const t = m.at(-1).split(/(?<=[.;])\s+(?=[A-Z][\w' -]{2,28}(?: \([^)]*\))?\s*:)|\s+(?=(?:HP|MP|Lv\.?|EXP|Weakness(?:es)?)\b\s*:?\s*\d*)/)[0].replace(/[.\s]+$/, '');
            if (t.length >= 12 && !/\d+\s*\/\s*\d+|\bnow at\b/i.test(t)) { b.d = { ...(b.d || {}), [n]: t.slice(0, 220) }; break; }
        }
    }
}
/** O que a criatura mostrou desta skill, ou ''. O que não diz força nenhuma ganha a porcentagem do rank, para também crescer. */
function explicada(estado, nome) {
    const t = Object.values(estado.bichos || {}).map(b => Object.entries(b.d || {}).find(([n]) => chaveNome(n) === chaveNome(nome))?.[1]).find(Boolean); if (!t) return '';
    return /\d+\s*%|\d\s*x\b/.test(t) ? t : `${t}; {p}% stronger with this rank`;
}
const descPadrao = (nome) => (PADRAO.find(([re]) => re.test(nome)) || [0, 'works for him the way it worked for the creature he took it from; {p}% stronger with this rank'])[1];
/** Nome pela metade ("Carapace"): vale a skill inteira do bicho morto, ou a única da tabela com essa palavra. */
export function nomeInteiro(nome, minhas, tabela, doBicho = []) {
    const certo = nomeCerto(nome, [...minhas, ...Object.keys(tabela)]); if (tabela[certo] || minhas.includes(certo)) return certo;
    const ws = certo.toLowerCase().split(/\s+/); const cabe = (c) => { const cs = c.toLowerCase().split(/\s+/); return cs.length > ws.length && ws.every(w => cs.includes(w)); };
    const b = doBicho.filter(cabe); if (b.length === 1) return b[0];
    const t = Object.keys(tabela).filter(cabe); return t.length === 1 ? t[0] : certo;
}
export function ganharSkill(estado, nome, rank, vezes, tabela, desc = '') {
    const certo = nomeCerto(nome, [...estado.skills.map(s => s.nome), ...Object.keys(tabela)]);
    const n = Math.max(1, Math.min(20, vezes || 1));
    let s = estado.skills.find(x => x.nome === certo);
    // quem tem a Poison Maker não coleciona vidros soltos: o veneno roubado entra nela, e o tipo novo ela aprende
    const mestre = !s && estado.skills.find(k => EF.faz(k, tabela) && EF.ingrediente(certo, EF.faz(k, tabela), tabela));
    if (mestre && EF.mestreDeVeneno({ ...mestre, faz: EF.faz(mestre, tabela) })) {
        const de = mestre.rank; const r = EF.alimentar(mestre, { nome: certo, rank, desc }, n, tabela, somar); return { s: mestre, nova: false, valeu: r.pontos, subiu: mestre.rank !== de ? de : null, veio: certo, novos: r.novos };
    }
    if (mestre) {
        const de = mestre.rank; const sei = EF.tiposDaSkill(mestre, tabela); const novos = EF.tiposDaSkill({ nome: certo, desc }, tabela).filter(t => !sei.includes(t)); if (novos.length) mestre.tipos = [...sei, ...novos];
        let valeu = 0; for (let i = 0; i < n; i++) valeu += umaCopia(mestre, rank); return { s: mestre, nova: false, valeu, subiu: mestre.rank !== de ? de : null, veio: certo, novos };
    }
    const nova = !s; if (!desc && !tabela[certo]) desc = explicada(estado, certo);
    if (!s) { s = { nome: certo, rank, prog: 0 }; estado.skills.push(s); }
    if (desc && !tabela[certo] && (!s.desc || s.padrao)) { s.desc = descNaRegua(desc); delete s.padrao; }
    if (nova && !tabela[certo] && !s.desc) { s.desc = descPadrao(certo); s.padrao = true; }
    const antes = s.rank; let valeu = 0;
    for (let i = 0; i < n; i++) valeu += umaCopia(s, rank);
    return { s, nova, valeu, subiu: !nova && s.rank !== antes ? antes : null };
}
/** As linhas do Sistema para uma captura: skill nova, cópia, rank que subiu, ou veneno que entrou na Poison Maker. */
function linhasDoGanho(r, rank, tabela, x = '') {
    const meta = metaDoRank(r.s); const n = `${r.s.nome} (${r.s.rank})`; const l = [];
    if (r.veio) l.push(`${r.s.nome} absorbs ${r.veio} (${rank})${x}${r.novos.length ? ` and learns a new kind: ${EF.nomesDosTipos(r.novos)}` : ''}.${!r.subiu && meta ? (r.valeu ? ` ${n} is now at ${r.s.prog}/${meta}.` : ' Something this weak adds nothing more to it.') : ''}`);
    if (r.subiu) l.push(`SKILL RANK UP! ${r.s.nome} (${r.subiu} → ${r.s.rank}): ${efeito(r.s, tabela)}`);
    else if (r.nova) l.push(`SKILL ACQUIRED! ${textoSkill(r.s, tabela).replace(/\):/, `)${x}:`)}`);
    else if (!r.veio) l.push(r.valeu ? `Skill stolen again: ${r.s.nome} (${rank})${x}. ${n} is now at ${r.s.prog}/${meta}.` : `Skill stolen again: ${r.s.nome} (${rank})${x}. ${meta ? `Prey this weak has nothing left to teach ${n}.` : `${n} cannot grow from copies any more.`}`);
    return l;
}
function umaCopia(s, rank) {
    const c = RANKS.indexOf(rank), k = RANKS.indexOf(s.rank);
    if (c < 0 || k < 0) return 0;
    if (c > k) { s.rank = rank; s.prog = 0; return PONTOS_COPIA; }
    const vale = c === k ? PONTOS_COPIA : c === k - 1 ? 1 : 0;
    return vale && somar(s, vale) ? vale : 0;
}
/** "Bioluminescent Beetle killed (x4)": para o EXP vale como besouro, mas as skills são as dele, e não as do Stag beetle. */
const DE_QUALQUER = /^(?:the|an?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|dozen|giant|young|old|dead|wounded|small|little|tiny|large|huge|big|wild|hungry|alpha|second|third|last|first|another|enemy|adult|baby|\d+)$/i;
function outroBicho(linha, b) {
    let n = limpo(linha).replace(/^\W*(?:killed|slain|defeated)\s*:\s*/i, '').split(/\s*(?:[([+:.,]|\b(?:x ?\d+|has|have|was|were|is|are|killed|slain|defeated|destroyed|crushed|dead)\b)/i)[0];
    for (const c of [b.nome, ...b.chaves].sort((x, y) => y.length - x.length)) n = n.replace(new RegExp(`\\b${c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'), ' ');
    return n.split(/\s+/).some(w => /^[A-Z][a-z]{2,}/.test(w) && !DE_QUALQUER.test(w));
}
const TREINA = /\b(?:practi[cs]\w*|train(?:s|ing)?|drill\w*|treino|treinar|pratico)\b/i;
/** "I practise throwing my web at a branch": a skill treinada ganha um ponto por dia (uma cópia roubada vale três). Devolve a linha do Sistema ou ''. */
function treinar(e, msg, tabela) {
    const m = String(msg || '').replace(/["“][^"”]*["”]/g, ' '); if (!TREINA.test(m) || /\b(?:trainer|training (?:yard|ground|hall)|teach|taught)\b/i.test(m)) return '';
    const LUZ = /\b(?:light|glow\w*|shine)\b/i; const k = e.skills.find(k => new RegExp(`\\b${k.nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(m)) || e.skills.find(k => k.nome.split(' ').some(w => w.length > 2 && !/^(?:hard|horn|shot|touch|bite|step|the|of|strike|body|form|sense)$/i.test(w) && new RegExp(`\\b${w}`, 'i').test(m)) || /biolum/i.test(k.nome) && LUZ.test(m));
    if (!k || !metaDoRank(k) || (e.treinos ??= {})[k.nome] === e.dia) return '';
    e.treinos[k.nome] = e.dia; const de = k.rank; somar(k, 1);
    return k.rank !== de ? `SKILL RANK UP! ${k.nome} (${de} → ${k.rank}): ${efeito(k, tabela)}` : `${k.nome} (${k.rank}) grows with practice: ${k.prog}/${metaDoRank(k)} to rank ${RANKS[RANKS.indexOf(k.rank) + 1]}.`;
}
/** Soma pontos e sobe o rank quando enche. */
export function somar(s, pontos) {
    if (!metaDoRank(s)) return false;
    s.prog += pontos;
    while (metaDoRank(s) && s.prog >= metaDoRank(s)) { s.prog -= metaDoRank(s); s.rank = RANKS[RANKS.indexOf(s.rank) + 1]; }
    if (!metaDoRank(s)) s.prog = 0;
    return true;
}
/** Ficha gravada com a conta antiga de progresso (cópias somadas desde o F). */
/** Ferimento tem nome curto. Uma frase inteira é a condição de uma missão ("Quest triggered: X. Condition: reach the camp without...") que já foi lida como ferimento. */
const FRASE = (c) => String(c).trim().split(/\s+/).length > 8;
/** A ferida só pesa no dado enquanto a condição está na ficha: quem apagou o nome, ou foi curado, não carrega a penalidade escondida. */
function acertarFeridas(e) { if (e.feridas?.length) e.feridas = e.feridas.filter(f => e.condicoes.some(c => chaveNome(c) === chaveNome(f.n))); return e; }
export function migrar(e) {
    if (e.condicoes?.some(FRASE)) e.condicoes = e.condicoes.filter(c => !FRASE(c));
    acertarFeridas(e);
    if ((e.v || 1) >= 2) { for (const s of e.skills || []) if (metaDoRank(s) && s.prog >= metaDoRank(s)) somar(s, 0); return e; }   // a régua ficou mais curta: o que ele já juntou conta
    const base = { F: 0, E: 5, D: 25, C: 125, B: 625, A: 3125 };
    for (const s of e.skills) {
        if (s.rank === 'SS') s.rank = 'S+';
        const m = metaDoRank(s); const sobra = Math.max(0, (s.prog || 0) - (base[s.rank] ?? 0));
        s.prog = !m ? 0 : Math.min(m - 1, s.rank === 'F' ? sobra * PONTOS_COPIA : Math.round(sobra / (Math.max(1, base[s.rank]) / 5)));
    }
    e.v = 2; return e;
}

export function textoSkill(s, tabela) {
    const e = efeito(s, tabela);
    return `${s.nome} (${s.rank})${e ? ': ' + e : ''}`;
}

// ------------------------------------------------------------------ ficha: texto <-> objeto

export function estadoInicial() {
    return { v: 2, lv: 1, exp: 0, hp: 50, hpMax: 50, mp: 25, mpMax: 25, classe: 'none',
        STR: 1, AGI: 5, INT: 3, VIT: 5, MAG: 8, pontos: 0, unica: '', unicaTexto: '', skills: [], titulos: [],
        itens: [], cobre: 0, missoes: [], condicoes: [], dia: 1, hora: 'late morning', lugar: '', com: [], npcs: {}, fios: {},
        provisorio: 3 };
}

export const dinheiro = (c) => {
    const g = Math.floor(c / 10000), s = Math.floor((c % 10000) / 100), b = c % 100;
    return [g && `${g} gold`, s && `${s} silver`, (b || (!g && !s)) && `${b} copper`].filter(Boolean).join(', ');
};
export function lerDinheiro(txt) {
    let total = 0; let achou = false;
    for (const m of String(txt).matchAll(/(\d[\d,]*)\s*(gold|silver|copper|gp|sp|cp|g|s|c)\b/gi)) {
        const n = Number(m[1].replace(/,/g, '')); const u = m[2][0].toLowerCase();
        total += n * (u === 'g' ? 10000 : u === 's' ? 100 : 1); achou = true;
    }
    return achou ? total : null;
}

const lista = (txt) => limpo(txt).split(/\s*[,;]\s*/).map(s => s.trim()).filter(s => s && !/^(none|nothing|empty|-)$/i.test(s));

/** Lê uma janela de status escrita em texto. Devolve só os campos que achou. */
export function lerJanela(txt) {
    const t = String(txt).replace(/\*/g, '');
    const o = {};
    let m;
    if ((m = t.match(/\b(?:Lvl?|Level)\.?\s*:?\s*(\d+)/i))) o.lv = +m[1];
    if ((m = t.match(/\bEXP?\s*:?\s*(\d+)\s*\/\s*\d+/i) || t.match(/\bXP\s*:?\s*(\d+)\s*\/\s*\d+/i))) o.exp = +m[1];
    if ((m = t.match(/\bHP\s*:?\s*(\d+)\s*\/\s*(\d+)/i))) { o.hp = +m[1]; o.hpMax = +m[2]; }
    if ((m = t.match(/\bMP\s*:?\s*(\d+)\s*\/\s*(\d+)/i))) { o.mp = +m[1]; o.mpMax = +m[2]; }
    for (const s of STATS) if ((m = t.match(new RegExp(`\\b${s}\\s*:?\\s*(\\d+)`, 'i')))) o[s] = +m[1];
    if ((m = t.match(/\bClass\s*:\s*([^|\n]+)/i))) o.classe = limpo(m[1]);
    if ((m = t.match(/\bFree points\s*:\s*(\d+)/i))) o.pontos = +m[1];
    if ((m = t.match(/^\s*Unique Skill[ \t]*:[ \t]*(.+)$/im)) && !/not chosen|\?\?\?/i.test(m[1])) {
        const [nome, ...resto] = limpo(m[1]).split(/(?<=\((?:EX|SS|S)\))\s*:?\s*/);
        o.unica = nome.replace(/:$/, ''); if (resto.join(' ')) o.unicaTexto = resto.join(' ');
    }
    if ((m = t.match(/^\s*Titles?[ \t]*:[ \t]*(.+)$/im))) o.titulos = lista(m[1]);
    if ((m = t.match(/^\s*Inventory[ \t]*:[ \t]*(.+)$/im))) o.itens = lista(m[1]).filter(x => !/^\(.*\)$/.test(x));
    if ((m = t.match(/^\s*(?:Money|Gold|Coins)[ \t]*:[ \t]*(.+)$/im))) o.cobre = lerDinheiro(m[1]) ?? (Number(m[1]) || 0);
    if ((m = t.match(/^\s*Conditions?[ \t]*:[ \t]*(.+)$/im))) o.condicoes = lista(m[1]);
    // skills: uma linha "Skills: A (F), B (E)" e/ou linhas "- A (E, 6/25): efeito"
    const sk = [];
    if ((m = t.match(/^\s*Skills?[ \t]*:[ \t]*(.+)$/im))) for (const x of m[1].matchAll(new RegExp(`([A-Z][\\w' -]+?)\\s*\\(${RK}(?![A-Za-z])[^)]*\\)`, 'g'))) sk.push({ nome: x[1].trim(), rank: rankLido(x[2]) });
    for (const x of t.matchAll(new RegExp(`^\\s*[-•]\\s*([A-Z][\\w' -]+?)\\s*\\(${RK}(?:,\\s*(\\d+)\\/\\d+)?\\)\\s*:?\\s*(.*)$`, 'gm'))) {
        sk.push({ nome: x[1].trim(), rank: rankLido(x[2]), prog: x[3] ? +x[3] : undefined, desc: x[4] || undefined });
    }
    if (sk.length || /^\s*Skills?\s*:\s*none/im.test(t)) o.skills = sk;
    return o;
}

export function aplicarJanela(estado, o, tabela) {
    for (const k of ['lv', 'exp', 'hp', 'hpMax', 'mp', 'mpMax', 'classe', 'pontos', 'unica', 'unicaTexto', 'titulos', 'itens', 'cobre', 'condicoes', ...STATS]) {
        if (o[k] !== undefined) estado[k] = o[k];
    }
    if (o.skills) {
        const velhas = estado.skills;
        estado.skills = o.skills.map(s => {
            const nome = nomeCerto(s.nome, Object.keys(tabela));
            const v = velhas.find(x => x.nome === nome);
            const prog = s.prog ?? (v && v.rank === s.rank ? v.prog : 0); const m = metaDoRank({ nome, rank: s.rank, faz: v?.faz });
            const r = { nome, rank: s.rank, prog: m ? Math.min(prog, m - 1) : 0 };
            const desc = s.desc || v?.desc;
            if (v?.tipos) r.tipos = v.tipos; if (v?.faz) r.faz = v.faz; if (v?.tenta) r.tenta = v.tenta; if (v?.rk) r.rk = v.rk; if (v?.grao) r.grao = v.grao;
            if (desc && !tabela[nome]) r.desc = v?.desc && efeito({ ...v, rank: s.rank }, tabela) === desc ? v.desc : descNaRegua(desc);
            return r;
        });
    }
    estado.hp = Math.min(estado.hp, estado.hpMax); estado.mp = Math.min(estado.mp, estado.mpMax);
    return estado;
}

/** Ficha em texto, no formato que o jogador edita no painel. */
export function paraTexto(e, tabela) {
    return [
        `Lv ${e.lv} | EXP ${e.exp}/${precisa(e.lv)} | Class: ${e.classe} | HP ${e.hp}/${e.hpMax} | MP ${e.mp}/${e.mpMax}`,
        STATS.map(s => `${s} ${e[s]}`).join(' | ') + ` | Free points: ${e.pontos}`,
        `Unique Skill: ${e.unica || '(not chosen yet)'}${e.unicaTexto ? ': ' + e.unicaTexto : ''}`,
        'Skills:' + (e.skills.length ? '' : ' none'),
        ...e.skills.map(s => { const m = metaDoRank(s); return `- ${s.nome} (${s.rank}${m ? `, ${s.prog}/${m}` : ''}): ${efeito(s, tabela)}`; }),
        `Titles: ${e.titulos.join(', ') || 'none'}`,
        `Inventory: ${e.itens.join(', ') || 'nothing'}`,
        `Money: ${dinheiro(e.cobre)}`,
        `Conditions: ${e.condicoes.join(', ') || 'none'}`,
        `Day: ${e.dia}, ${e.hora}`,
        `Place: ${e.lugar || '?'}`,
        `With: ${comVisivel(e).join(', ') || 'nobody'}`,
        ...(e.mortos?.length ? [`Dead: ${e.mortos.map(x => x.n).join(', ')}`] : []),
        'Quests:' + (e.missoes.length ? '' : ' none'),
        ...e.missoes.map(q => `* ${q.nome}${q.feita ? ' [done]' : ''}${q.obj ? ' -> ' + q.obj : ''}`),
        ...(e.mentes?.length ? ['Minds:', ...MT.paraLinhas(e)] : []),
    ].join('\n');
}

/** Janela mostrada no chat quando faz sentido (começo, nível novo ou quando o jogador pede). */
export function janelaCurta(e, jogador) {
    return [`**${jogador} - Status**`,
        `Lv ${e.lv} | EXP ${e.exp}/${precisa(e.lv)} | HP ${e.hp}/${e.hpMax} | MP ${e.mp}/${e.mpMax}`,
        STATS.map(s => `${s} ${e[s]}`).join(' | ') + (e.pontos ? ` | Free points: ${e.pontos}` : ''),
        `Unique Skill: ${e.unica || 'none'}`,
        `Skills: ${e.skills.map(s => `${s.nome} (${s.rank})`).join(', ') || 'none'}`].join('\n');
}

export function deTexto(txt, anterior, tabela) {
    const e = structuredClone(anterior); MT.deLinhas(txt, e); txt = txt.replace(/^\s*(?:~.*|Minds\s*:.*)$/gm, '');   // o texto dele não pode virar skill nem item
    aplicarJanela(e, lerJanela(txt), tabela);
    let m;
    if ((m = txt.match(/^\s*Day\s*:\s*(\d+)\s*,?\s*(.*)$/im))) { e.dia = +m[1]; const h = lerHora(m[2]); if (h) e.hora = h; }
    if ((m = txt.match(/^\s*Place\s*:\s*(.+)$/im))) e.lugar = m[1].trim() === '?' ? '' : m[1].trim();
    if ((m = txt.match(/^\s*With\s*:\s*(.+)$/im))) e.com = comDoTexto(m[1], e);
    if (e.mortos?.length) { const d = txt.match(/^\s*Dead\s*:\s*(.*)$/im)?.[1] || ''; e.mortos = e.mortos.filter(x => d.split(/\s*,\s*/).some(n => n && mesmaPessoa(n, x.n))); }   // apagou o nome: a pessoa volta a existir
    e.missoes = [...txt.matchAll(/^\s*\*\s*(.+?)(\s*\[done\])?(?:\s*->\s*(.+))?$/gim)].map(x => ({ nome: x[1].trim(), obj: x[3]?.trim() || '', feita: !!x[2] }));
    e.provisorio = 0;
    return acertarFeridas(e);
}

// ------------------------------------------------------------------ hora, lugar, companhia

export function lerHora(txt) {
    const t = String(txt).toLowerCase().replace(/[.*]/g, '').trim();
    const todas = [...HORAS, ...Object.keys(SINONIMOS)].sort((a, b) => b.length - a.length);
    const h = todas.find(x => new RegExp(`\\b${x}\\b`).test(t));
    return h ? (SINONIMOS[h] || h) : null;
}
const semNomeProprio = (t) => t.replace(/\b(?:Unnamed|Unknown|Nameless|Mysterious|Hooded|Masked) [A-Z]?[a-z]+\b/g, (x) => x.toLowerCase());   // "Unnamed Man" não é nome
const lerCom = (txt) => semNomeProprio(limpo(txt)).split(/\s*(?:,|;|&| and )\s*/).map(s => s.replace(/\(.*?\)/g, '').trim())
    .filter(s => s && s.length < 40 && /^[A-Z]/.test(s) && !/^(nobody|no one|none|alone|unknown|you|N\/A)$/i.test(s)).slice(0, 6);

const TURMA = /^(?:the )?(?:(?:whole|rest of the) )?(?:groups?|party|others|team|companions?|allies|everyone|rest|crew|company)$/i;
/**
 * "With: Mira, Sela, Gap" com o Garret andando ao lado: o modelo errou o nome na linha de cena, e nascia uma pessoa que não existe.
 * Nome novo que a narração não diz, parecido com quem estava junto e continua na narração, é essa pessoa. "Group" são os que faltam na lista.
 */
export function semFantasmas(com, antes, prosa) {
    const saida = []; const por = (n) => { if (!saida.some(x => mesmaPessoa(x, n))) saida.push(n); };
    const certos = com.filter(n => antes.some(a => mesmaPessoa(a, n)) || !TURMA.test(n) && citado(n, prosa));
    const faltam = () => antes.filter(a => ![...certos, ...saida].some(x => mesmaPessoa(x, a)) && citado(a, prosa));
    for (const n of com) {
        if (certos.includes(n)) { por(n); continue; }
        if (TURMA.test(n)) { faltam().forEach(por); continue; }
        const p = primeiro(n); const eu = faltam().find(a => { const q = primeiro(a); return p.slice(0, 2) === q.slice(0, 2) || p[0] === q[0] && distancia(p, q) <= 2; });
        por(eu || n);
    }
    return saida;
}
const CENA = /^\W*\[?\s*Scene\s*[:|]\s*(.+?)\s*\]?\W*$/i;
const GENTE_VAGA = /\b(?:wom[ae]n|m[ae]n|girls?|boys?|child(?:ren)?|kids?|bab(?:y|ies)|guards?|merchants?|sailors?|soldiers?|priest(?:ess)?|travell?ers?|riders?|hunters?|elders?|clerks?|drivers?|innkeeper|monks?|nuns?|knights?|dwarf|elf|widow|farmer|miller|smith|prisoners?|captives?|survivors?|refugees?|apprentice|servants?|messenger|healer|bard|archer|pilgrims?|beggar|orphans?|villagers?|horse|mule|dog)\b/i;
/** Quem está na cena, como o jogador conhece: pessoa que ainda não disse o nome é "a stranger". */
export function comVisivel(e) {
    const s = (e.semNome || []).filter(n => e.com.includes(n)); const v = e.com.filter(n => !s.includes(n)); return [...v, ...(s.length ? [s.length === 1 ? 'a stranger' : `${s.length} strangers`] : []), ...(e.vagos || [])];
}
/** Volta de "Mira, a stranger" (texto que o jogador editou) para os nomes da ficha. */
export const comDoTexto = (t, e) => [...lerCom(t), ...(/\bstrangers?\b/i.test(t) ? (e.semNome || []).filter(n => e.com.includes(n)) : [])];
export function linhaCena(e) {
    return `[Scene: Day ${e.dia}, ${e.hora} | ${e.lugar || 'unknown place'} | With: ${comVisivel(e).join(', ') || 'nobody'} | HP ${e.hp}/${e.hpMax} | MP ${e.mp}/${e.mpMax}]`;
}

// tontura, susto e confusão passam em duas respostas; ferimento fica dias
const PASSAGEIRA = /\b(?:unconscious|drowsy|asleep|faint(?:ed|ing)?|confus\w*|dazed?|stun\w*|disorient\w*|dizz\w*|winded|nause\w*|startled|shaken|blinded|dazzled|frightened|afraid|terrified|off.?balance|prone|staggered|numb(?:ed)?|breathless|trapped|(?:en)?tangled|netted|restrained|pinned|grappled|rooted|immobili[sz]ed|slowed|chilled|silenced|charmed|disarmed|knocked down|itch\w*|sneez\w*|annoyed|embarrassed|nervous|uneasy|unsettled|on edge|wary|flustered|soaked|wet|muddy|filthy|sticky|smelly|tipsy|full|hungry|thirsty)\b/i;
// preso que tentou fugir e está longe: o modelo quase nunca escreve que a prisão acabou
const TENTOU_FUGIR = /\b(?:escap\w*|free|loose|run|bolt|flee|sprint|roll|jump|leap|dive|slip|cut (?:the|my)|pick the lock|climb|wriggle|squeeze|crawl|swim|bite|get (?:out|away)|break (?:out|the|away)|fujo|escapo|pulo|corro)\b/i;
const LIVROU = /\b(?:you(?:r body)? (?!watch|see|hear|tell|let|make|order|beg)(?:\w+ ){0,3}?|you (?!watch|see|hear|tell|let|make|order|beg)[^.!?\n]{4,120}(?:,|\band\b|\bthen\b) (?:and |then )?)(?:roll|tumble|dive|plunge|fall|leap|jump|drop|scramble|sprint|run|bolt|race|swim|crawl|slip|wriggle|twist|burst|crash|surface|emerge|stagger|climb|squeeze)(?:s|es)?\b[^.!?\n]{0,70}\b(?:free|away|outside|off (?:the|its)|into the (?:water|river|night|dark\w*|trees|forest|street|crowd|alley|fog|brush|sea|reeds|woods|snow|rain|undergrowth|mist|thickets?|ferns|bushes|bracken|marsh|ravine|tree ?line)|downstream|through the (?:window|door\w*|gate|hatch|trees|gap|crowd|fence)|over the (?:edge|rail\w*|wall|side|fence)|through the (?:last |final |first )?(?:line of )?(?:ferns|brush|reeds|bushes|tents|hedge)|past (?:him|her|them|the guards?|the sentr\w+))\b/i;
const PRESO = /\b(?:drag|haul|pull|shove|throw|carr(?:y|ie)|pin|hold|tie|bind|chain|lock|catch|grab|seize|march|push)(?:s|es)? you\b|\byou(?:'re| are) (?:\w+ )?(?:dragged|hauled|pinned|tied|bound|chained|caught|held|surrounded|trapped|locked|a prisoner|recaptured)\b|\byour (?:wrists|hands|ankles|arms) (?:are|is) (?:\w+ )?(?:tied|bound|chained|cuffed)\b|\b(?:in|into|inside|behind|against|back to|back in) (?:the|your|a) (?:cell|cage|bars|chains|shackles|pit|hold|pens?|kennel)\b|\b(?:shackles|chains|manacles|ropes?|bonds|collar|bars|door|gate) (?:holds?|bites?|closes?|tightens?|snaps? shut|clicks?|slams?)\b/i;   // coleira no pescoço de quem fugiu não prende
const SOLTO = /\b(?:you (?:are|'re) (?:free|loose|released)|(?:unlock|unchain|unshackle|untie|free|release)(?:s|d|es)? you|(?:chains?|shackles?|ropes?|collar|bonds|manacles?) (?:fall|falls|drop|drops|snap|snaps|give|gives|come|comes|part|parts) ?(?:away|loose|off|open|way|free|to|apart)?|(?:unlocks?|cuts?|breaks?|removes?|slips?|strikes?) (?:off )?(?:your|the) (?:chains?|shackles?|ropes?|collar|bonds|manacles?|bindings)|you (?:escape|slip (?:through|out|past|away)|run for|break free|get away|crawl out|climb out)|lets? you go|set free|escaped?)\b/i;
/** A última coisa que a cena mostra é a porta fechando com ele dentro? */
const TRANCA = /\b(?:door|gate|hatch|grate|lid|bars?|cage)\b[^.!?]{0,40}\b(?:slams?|clangs?|swings?|bangs?|closes|shuts?|drops?)\b[^.!?]{0,20}\b(?:shut|closed|behind|home|on you|over you)?|\b(?:bolts?|locks?|keys?|latch|bar)\b[^.!?]{0,30}\b(?:slides?|clicks?|turns?|falls?|snaps?|drops?|grinds?)\b|\b(?:throw|toss|shove|push|drag|dump|haul|lock|march)(?:s|es)? you (?:\w+ ){0,3}?(?:in|into|inside|onto|down)\b/gi;
export function trancado(prosa) {
    const t = prosa.replace(/["“][^"”]*["”]/g, ' '); const k = [...t.matchAll(TRANCA)].filter(m => !/\b(?:open|unlock\w*|opens)\b/i.test(t.slice(m.index, m.index + m[0].length + 25))).at(-1); if (!k) return false;
    const depois = t.slice(k.index + k[0].length); return !SOLTO.test(depois) && !/\byou (?:\w+ ){0,3}?(?:slip|squeeze|climb|crawl|run|step|stumble|sprint|walk|burst|break|dive|jump) (?:\w+ )?(?:out|free|outside|away|into the (?:street|night|rain|trees|forest|alley)|through the (?:gap|window|hole|door))\b/i.test(depois);
}
const SAIU = /\b(?:leaves?|left|gone|walks? (?:away|off)|rides? (?:away|off)|disappears?|vanish\w*|parts? ways|stays? behind|heads? (?:home|back|off)|says? goodbye|dies?|dead|killed|slips? away|turns? back(?! (?:to|toward|around|and))|without)\b/i;
// "his left hand", "the smile disappears": ninguém foi embora
const NAO_SAIU = /\b(?:left|other) (?:hand|arm|side|eye|shoulder|leg|foot|knee|wrist|cheek|ear|boot|fist|temple|palm|hip)s?\b|\b(?:moment|smile|grin|smirk|look|expression|warmth|humou?r|\w+ness|\w+ity|anger|color|colour)\b[^.!?;]{0,30}\b(?:vanish\w*|disappears?|gone|dies|left)\b|\bnothing left\b|\bis left of\b/gi;
const saiu = (f) => SAIU.test(f.replace(NAO_SAIU, ' '));
/** O modelo escreveu "With: nobody", mas quem estava com ele ainda age ou fala no fim do texto: continua junto. */
const DE_LONGE = /\b(?:sounds? like|voices? (?:calls?|carr(?:y|ies)|echo(?:es)?|drifts?|comes?)|in the distance|distant|far (?:off|away|behind|above|below)|you (?:think|thought) of|remember\w*|memory of|left behind)\b/i;
export function aindaJunto(antes, agora, prosa) {
    const fim = prosa.slice(-Math.max(900, Math.round(prosa.length * 0.3))); const fr = fim.split(/(?<=[.!?…]["”]?)\s+/);
    // "A voice calls from downstream. It sounds like Tamarisk": ouvir ou lembrar de alguém não é estar com ele
    const ficou = antes.filter(n => { if (agora.some(x => mesmaPessoa(x, n))) return false; if (primeiro(n).length < 3) return false; const suas = fr.filter(f => citado(n, f.replace(/["“][^"”]*["”]/g, ' ')) && !DE_LONGE.test(f)); return suas.length > 0 && !suas.some(f => saiu(f)); });
    return [...agora, ...ficou];
}
// quem fala ou se mexe como gente; "Rain drums" e "Smoke rises" não contam
const FALA = 'says?|asks?|replies|answers?|mutters?|whispers?|calls?|shouts?|grunts?|snorts?|sighs?|laughs?|interrupts?|adds?|growls?|snaps?|murmurs?|chuckles?';
const GESTO = `${FALA}|turns?|looks?|hands?|smiles?|nods?|leans?|shakes?|watches|takes?|pulls?|holds?|steps?|walks?|sits?|stands?|grins?|reaches|points?|shrugs?|wipes?|pours?|taps?|opens?|closes?|offers?|glances?|glares?|winks?|swallows?|drains?|frowns?|raises?|lifts?|stares?|slams?|pushes|tosses`;
const NAO_E_NOME = /^(?:The|She|Her|His|You|Your|They|Their|It|Its|He|Him|This|That|These|Those|One|Two|Three|Nobody|Somebody|Someone|Something|Nothing|Everyone|Everybody|Everything|Another|Both|Neither|Each|Some|Few|Many|Most|All|None|Then|When|Now|There|Here|And|But|For|Not|What|Who|Father|Mother|Sister|Brother|Captain|Lord|Lady|Old|Master|Madam|Sergeant|Reeve|Baron|King|Queen|Prince|Princess|System|Day|Scene|Outside|Inside|Behind|Rain|Wind|Silence|Smoke|Light|Laughter|Thunder|Steam|Dust|Night|Death)$/;
const FOI_PELA_PORTA = /\b(?:walks?|moves?|goes|heads?|strides?|stalks?|storms?|hurries|slips?|steps?|makes? (?:his|her|their) way)\b[^.!?]{0,30}\b(?:(?:to|toward|towards|for|through|out|up)\b[^.!?]{0,15}\b(?:door|stairs|exit)\b|out (?:into|of)\b|upstairs\b)|\bfollowing (?:him|her|them) out\b|\bdoor\b[^.!?]{0,60}\b(?:shuts?|closes|slams)\b[^.!?]{0,20}\b(?:behind|after) (?:him|her|them)\b/i;
/** Com a linha "With: nobody", quem de fato conversou ou agiu e ainda está ali no fim: até três, dos mais presentes. Vale também para quem o modelo acabou de inventar. */
export function quemFicou(prosa, conhecidos, e, jogador) {
    const nar = prosa.replace(/["“][^"”]*["”]/g, ' "" '); const fr = nar.split(/(?<=[.!?…])\s+/); const ditos = new Map();
    for (const m of nar.matchAll(/\b([A-Z][a-z]{2,})\b/g)) if (!NAO_E_NOME.test(m[1])) ditos.set(m[1], (ditos.get(m[1]) || 0) + 1);
    const lugar = `${e.lugar || ''}`.split(/[^A-Za-z]+/); const achados = []; const amigo = (p) => [...(e.andou || []), ...Object.keys(e.npcs || {})].find(n => n.split(' ')[0] === p);
    for (const [p, n] of ditos) {
        const velho = amigo(p); if (n < 2 && !velho || lugar.includes(p) || mesmaPessoa(p, jogador)) continue;
        const inteiro = velho || (conhecidos || []).filter(x => x.split(' ')[0] === p).sort((a, b) => b.length - a.length)[0]; const agiu = (v) => (nar.match(new RegExp(`\\b${p}\\b(?: [A-Z][a-z]+)?(?:, [^,.]{2,30},|,)? (?:[a-z]+ly )?(?:${v})\\b|(?:""|,) (?:${FALA}) ${p}\\b`, 'g')) || []).length;
        if (velho ? agiu(GESTO) < 1 : inteiro ? agiu(GESTO) < 1 || n < 3 : agiu(GESTO) < 2) continue;   // nome que ninguém conhece precisa de mais prova
        const ult = fr.findLastIndex(f => new RegExp(`\\b${p}\\b`).test(f)); const resto = []; for (let k = ult; k < fr.length && k < ult + 4; k++) { if (k > ult && [...ditos.keys()].some(o => o !== p && fr[k].includes(o))) break; resto.push(fr[k]); }
        if (fr.slice(0, ult + 1).join(' ').length < nar.length * 0.4) continue;   // apareceu só no começo
        if (fr.some((f, k) => k >= ult - 3 && new RegExp(`\\b${p}\\b`).test(f) && saiu(f)) || resto.some(f => saiu(f) || FOI_PELA_PORTA.test(f))) continue;
        achados.push({ n: inteiro || p, v: n });
    }
    return achados.sort((a, b) => b.v - a.v).slice(0, 3).map(x => x.n);
}
const QUANTOS = { a: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, 'a couple of': 2, 'a few': 3, several: 4 };
/** Teclado de celular escreve I’m e “aspas” curvas; as regras leem as retas. */
export const reto = (t) => String(t ?? '').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\r\n?/g, '\n');
/** Dias que o jogador mandou passar: "(OOC: four days pass...)", "(OOC: skip ahead two weeks)". */
export function diasPulados(msg) {
    const ooc = (String(msg || '').match(/\(\s*OOC\b[^)]*\)/gi) || []).join(' '); if (!ooc || !/\b(?:pass(?:es|ed)?|skip|later|jump|ahead|go(?:es)? by|time ?skip)\b/i.test(ooc)) return 0;
    const m = ooc.match(new RegExp(`\\b(\\d+|${Object.keys(QUANTOS).sort((a, b) => b.length - a.length).join('|')})\\s+(day|week|month)s?\\b`, 'i')); if (!m) return 0;
    return Math.min(400, (Number(m[1]) || QUANTOS[m[1].toLowerCase()] || 0) * { day: 1, week: 7, month: 30 }[m[2].toLowerCase()]);
}
function lerCena(conteudo, e, textoTodo, jogador, pulo = 0, dormiu = false) {
    const r = {};
    for (const campo of conteudo.split('|').map(s => limpo(s.replace(/\]$/, '')))) {
        let m;
        if ((m = campo.match(/^Day\s*(\d+)\s*,?\s*(.*)$/i))) { r.dia = +m[1]; r.hora = lerHora(m[2]); }
        else if ((m = campo.match(/^With\s*:?\s*(.*)$/i))) { const dele = m[1].match(/^([A-Z][\w'’-]+)\s*:\s*/); if (dele && mesmaPessoa(dele[1], jogador)) m[1] = m[1].slice(dele[0].length);   // "With: Canela: Mira, Sela"
            r.com = [...new Set(lerCom(m[1]))].filter(n => !mesmaPessoa(n, jogador)); r.vagos = semNomeProprio(limpo(m[1])).split(/\s*(?:,|;|&| and )\s*/).map(n => n.replace(/\(.*?\)/g, '').trim()).filter(n => /^(?:an?|the|two|three|four|\d+)\s|^[a-z]/i.test(n) && !/^[A-Z][a-z]+(?: [A-Z]|$)/.test(n) && !/^(?:nobody|no one|none|alone|unknown|you|n\/a|everyone|others?)\b/i.test(n) && n.length < 41).map(n => n.toLowerCase()).filter((n, i, l) => l.indexOf(n) === i); }
        else if ((m = campo.match(/^HP\s*:?\s*(\d+)(?:\s*\/\s*(\d+))?/i))) { r.hp = +m[1]; if (m[2]) r.hpDe = +m[2]; }
        else if ((m = campo.match(/^MP\s*:?\s*(\d+)(?:\s*\/\s*(\d+))?/i))) { r.mp = +m[1]; if (m[2]) r.mpDe = +m[2]; }
        else if (!r.lugar && campo && campo.length <= 90 && !/^(time|weather)\b/i.test(campo)) r.lugar = campo.replace(/^([A-Z][\w' -]{2,30}?)\s*\/\s*(?=[A-Za-z])/, '$1, ');   // "Greywater/the Last Lantern"
        else if (!r.hora && lerHora(campo)) r.hora = lerHora(campo);
    }
    // o relógio só anda para a frente; saltos grandes precisam estar escritos na narração
    const abs = (d, h) => d * HORAS.length + HORAS.indexOf(h);
    let dia = r.dia ?? e.dia; let hora = r.hora ?? e.hora;
    if (r.dia === undefined && r.hora && HORAS.indexOf(r.hora) < HORAS.indexOf(e.hora) && /next (morning|day)|dawn|wake|slept|sleep/i.test(textoTodo)) dia = e.dia + 1;
    // "Day 1, morning" depois de "Day 1, night": amanheceu, e o modelo esqueceu de virar o dia
    if (dia === e.dia && r.hora && HORAS.indexOf(r.hora) <= HORAS.indexOf('noon') && HORAS.indexOf(e.hora) >= HORAS.indexOf('dusk') && /\b(?:dawn|morning|sunrise|daybreak|first light|daylight|sun (?:rises|climbs|begins|is up)|woke|wakes?|slept|sleep)\b/i.test(textoTodo)) dia = e.dia + 1;
    if (dia > e.dia + 1 && !DIAS_PASSAM.test(textoTodo.replace(/["“][^"”]*["”]/g, ' '))) dia = e.dia + 1;
    if (abs(dia, hora) < abs(e.dia, e.hora)) { dia = e.dia; hora = e.hora; }
    // dormiu e o modelo deixou o relógio parado: à noite vira manhã, de dia passam algumas horas
    if (!pulo && dia === e.dia && hora === e.hora && dormiu) { if (HORAS.indexOf(hora) >= HORAS.indexOf('evening')) { dia++; hora = 'dawn'; } else hora = HORAS[Math.min(HORAS.indexOf('night'), HORAS.indexOf(hora) + 4)]; }
    // "Hours pass" na narração com o relógio parado: anda umas três horas (uma, se foi uma hora só), sem passar da noite
    else if (!pulo && dia === e.dia && hora === e.hora) {
        const nar = textoTodo.replace(/["“][^"”]*["”]/g, ' '); const h = HORAS.indexOf(hora); const teto = Math.max(h, HORAS.indexOf('late night'));
        const n = /\b(?:several |a few |two |three |four |the |long )?hours (?:pass|slip|crawl|go by|drag|later|wear|bleed|stretch)\w*\b/i.test(nar) ? 3 : /\b(?:an|one|another|the) hour (?:pass|slip|crawl|goes by|later)\w*\b/i.test(nar) ? 1 : 0;
        if (n) hora = HORAS[Math.min(teto, h + n)];
    }
    if (pulo && dia < e.dia + pulo) { dia = e.dia + pulo; hora = r.hora || hora; }
    return { ...r, dia, hora };
}



// ------------------------------------------------------------------ conserto do texto

const EH_SYS = /^\W*\[\s*system\s*\]\s*:?/i;
const CAMPO = /^\s*[-•*]?\s*\**\s*(Lv\b|Lvl\b|Level\b|HP\b|MP\b|EXP\b|XP\b|STR\b|AGI\b|INT\b|VIT\b|MAG\b|Class\b|Unique Skill|Skills?\b|Titles?\b|Inventory\b|Equipment\b|Money\b|Gold\b|Warning\b|Reward\b|Danger\b|Status\b|Objective\b|Current\b|Cost\b|Limit\b|Effect\b|Location\b|Recommendation\b|Weakness\b|Threat|Time\b|Note\b)/i;
const tirarAstericos = (s) => s.replace(/\*\*/g, '').replace(/^\s*\*(?!\s)|(?<!\s)\*\s*$/g, '').trim();
function tirarColcheteSolto(s) {
    let t = s.trim();
    while (/\]\s*$/.test(t) && (t.match(/\]/g) || []).length > (t.match(/\[/g) || []).length) t = t.replace(/\s*\]\s*$/, '');
    return t;
}

/** Separa a resposta em blocos: { tipo: 'prosa'|'sistema'|'janela'|'cena', linhas }. */
// notas secretas do pedido que o modelo copiou para a resposta: "[Director's note: ...]", "[GAME STATE ..."
// O modelo falando consigo mesmo sobre a tarefa: "Wait, I caught a typo...", "(Self-correction: the prompt asks...)". Fala de personagem não conta.
const CONSIGO = /\bself-?correction\b|\b(?:the|this|your) prompt (?:asks?|says|requires?|wants|specif\w+|instruct\w+)\b|^\W*(?:wait|sorry|oops|hold on|hmm+|okay|ok|actually|note)\b[^\n]*\b(?:typo|scene line|format(?:ting)?|word count|prompt|my (?:last|previous|next) (?:response|reply)|mental notes?)\b|^\W*let me (?:rewrite|redo|reformat|correct|fix) (?:that|this|it|the)\b|\bas an? (?:AI|language model)\b/i;
const semConsigo = (texto) => String(texto).split('\n').filter(l => !CONSIGO.test(l.replace(/["“][^"”]*["”]/g, ' '))).join('\n');
const VAZOU = /(?:^|\n)[ \t]*[*_]*[\[(][ \t]*(?:Director(?:['’]s)? notes?|GAME STATE|Already decided|Secret(?: notes?)?|System Note|Reply rules?|Narrator(?:['’]s)? notes?|GM(?:['’]s)? notes?)\b(?:[^\]]*\][*_)]*|[^\n]*(?:\n(?!\s*\n)[^\n]*)*)|(?:^|\n)[ \t]*[*_]*\[(?!\s*(?:System|Scene)\b)[A-Z][^\]\n]{12,}\][*_]*[ \t]*(?=\n|$)|(?:^|\n)\W{0,4}(?:Director(?:['’]s)? notes?|GAME STATE)\s*:[^\n]*/gi;
// linha do Sistema que explica o mistério em vez de anunciar um acontecimento
const ENTREGA = /^\W*(?:(?:new|important|quest|hidden|additional|key) )*(?:clues?|evidence|hints?|leads?|details?|information|info|secrets?|rumou?rs?|intel|insights?|observations?|observed|spotted|(?:tracks?|footprints?|trail|markings?|symbol) (?:discovered|found|spotted|identified|detected)|discover(?:y|ies)|knowledge|deductions?|conclusions?|investigations?|inspections?|examinations?|analysis|notes?|noticed|search results?|mystery|anomaly)\b[^:.\d]{0,30}[:.]|\bclues?\b|\b(?:skill|perception|stealth|strength|agility|luck|observation) (?:check|roll)\b|\broll(?:ed|s)?\b[^.]{0,12}\d|\b\d?d(?:4|6|8|10|12|20|100)\b|cannot both be true|\b(?:suggests?|implies|motive|culprit|suspects?)\b/i;
// o Sistema não lista escolhas, não narra a caminhada nem diz o humor de alguém
const PALPITE = /^\W*(?:(?:decision|choice|action)s?\b[^:]{0,20}|options?|choose|movement|traveling|(?:npc |current )?(?:status|attitude|disposition|mood|relationship)): ?(?=\D*$|press\b|.*\b(?:miles?|km)\b)(?!.*\b(?:HP|MP|poison\w*|bleed\w*|burn\w*|stun\w*|paraly\w*|exhaust\w*|curs\w*|wound\w*|broken|sick|infect\w*)\b)/i;
// leitura de sensor ("Temperature dropping", "Unknown sound detected to the West") e modificador que não existe ("Movement speed reduced by 10%")
const NOMES_MAL = 'bleeding|poisoned|burning|stunned|paraly[sz]ed|paralysis|exhausted|exhaustion|fatigued?|blinded|infected|infection|nausea|nauseated|concussed|concussion|sick|fever|hypothermia|frostbite|dazed|weakened|slowed|overheated|dehydrated|starving|intoxicated|drugged';
const MAL = new RegExp(`^\\W*(?:(?:new )?(?:skill|condition|status(?: effect)?|debuff|effect)s?\\b[^:!]{0,20}[:!]\\s*|(?:gained|acquired|received|inflicted)\\s*:\\s*)(${NOMES_MAL})\\s*\\((?:Rank )?(?:EX|S\\+|S|A|B|C|D|E|F)\\).*$`, 'i');
const SENSOR = /^\W*(?:(?:new|current|unknown|possible|potential|system) )*(?:time|alert|danger|threat|environment\w*|weather|temperature|visibility|terrain|ambient\w*|atmosphere|sounds?|noise|scent|smell|presence|movement|motion|objects?|reputation|escape|stealth|perception|encounter\w*|event|objective|critical(?: hit)?|combat|approaching|(?:possible )?paths?|heat(?: wave)?|cold(?: wave)?|oxygen|light level|distance|direction|location status)\b[^:.!\d]{0,40}[:.!]/i;
const MODIFICA = /\b(?:speed|resistance|visibility|stealth|accuracy|perception|morale|evasion|awareness|bonus|penalty)\b[^.]{0,30}\b(?:reduced|increased|decreased|applied|lowered|raised|improved|active)\b|\b(?:reduced|increased|decreased) by \d+ ?%/i;
/** Nome da pessoa que a linha do System diz que morreu, ou ''. "Mira has been slain by the ogre" sim; "Mira killed the ogre" não. */
export function pessoaMorta(linha, nomes) {
    const l = limpo(linha).replace(/^\[?System\]?\s*/i, '');
    for (const n of nomes) {
        const alt = [...new Set([n, n.split(' ')[0], primeiro(n)])].filter(x => x.length > 2).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'); if (!alt) continue;
        const quem = `(?:(?:the|your|an?)\\s+)?(?:(?:ally|companion|party member|friend|follower|npc|comrade|guide)\\s*:?\\s+)?(?:${alt})(?:\\s+[A-Z][\\w'’-]+)?\\s*(?:\\([^)]*\\))?`;
        if (new RegExp(`^${quem}\\s*(?:has |have |had |is |was )?(?:died\\b|dies\\b|dead\\b|deceased\\b|perished\\b|fallen\\b|(?:been |was |is |got )?(?:killed|slain|defeated|murdered|executed|beheaded|hanged|torn apart)\\s*(?:by\\b|in\\b|[.!*,+]|$))`, 'i').test(l)
            || new RegExp(`^(?:ally|companion|party member|friend|comrade|npc)s?\\s+(?:lost|killed|defeated|fallen|dead|slain|died|down)\\s*:\\s*(?:${alt})\\b`, 'i').test(l)) return n;
    }
    return '';
}
/** O texto mostra esta pessoa morrendo, e depois disso ela não age mais. Só vale quando a linha de cena também não a põe com ele. */
function morreuNaProsa(nome, prosa) {
    const n = primeiro(nome); if (n.length < 3) return false; const N = `${n[0].toUpperCase()}${n.slice(1)}`.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const fr = prosa.replace(/["“][^"”]*["”]/g, ' ').split(/(?<=[.!?…])\s+|\n+/); const talvez = /\b(?:not|never|isn't|almost|nearly|as if|like|if|unless|until|would|could|might|should|pretend\w*|play\w*|thought|think|afraid|look\w*|seem\w*)\b/i;
    const re = new RegExp(`\\b${N}(?:['’]s)? (?:\\w+ ){0,2}?(?:is dead\\b|dies\\b|stops breathing|does not breathe|corpse\\b|dead body\\b|body (?:goes (?:limp|still|cold)|lies|hangs)|heart (?:stops|has stopped)|eyes (?:go|are) (?:empty|glassy|lifeless)|last breath)`, '');
    const k = fr.findLastIndex(f => re.test(f) && !talvez.test(f)); if (k < 0) return false;
    return !fr.slice(k + 1).some(f => new RegExp(`\\b${N} (?:\\w+ ){0,2}?(?:says?|whispers?|asks?|turns?|nods?|stands?|rises|gets up|coughs?|groans?|breathes?|opens (?:her|his|their) eyes|smiles?|looks?|grabs?|pulls?|runs?|walks?|laughs?)\\b`).test(f));
}
const MORRI_NA_PROSA = /\b(?:you die\b|you are dead|you(?:'re| are) gone|(?:your|the) heart (?:stops|gives out|does not beat)|(?:your )?last breath|you (?:stop|cease) breathing|lifeless|the last thing you (?:see|hear|feel|smell|taste|know)|you (?:do not|don't|never) (?:get up|rise|wake|open your eyes)|everything (?:goes|turns|fades (?:in)?to) (?:dark|black|quiet|nothing)|(?:darkness|the dark|nothing(?:ness)?) (?:takes|swallows|closes over|claims) you|your (?:body|corpse) (?:goes (?:limp|still|cold)|lies|is found)|your corpse)\b/i;
const ACONTECEU = /\b(?:HP|MP|EXP|XP|killed|slain|skills?|items?|quest|title|condition|captured|taken|detected: ?[A-Z]|gold|silver|copper|world|poison\w*|dies|died|class)\b/i;
/** "EXP 175/190. HP 100/145 (minus bleeding). MP 100/125.": leitura solta de totais; quem mostra totais é o código. */
const soConta = (t) => /\d+ *\/ *\d+/.test(t) && !/[+\-−–] *\d/.test(t) && !/@FICHA/.test(t) && !t.replace(/\([^)]*\)/g, '').replace(/\b(?:time|hours?|floor)\b[^.|]*/gi, '').replace(/\b(?:current|total|EXP|XP|HP|MP|Lv|level|and)\b|[^A-Za-z]/gi, '');
/** "HP +60, MP +45, and 5 points spent" (nível inventado) e "Formic Acid (C) applied." (a narração já mostrou): sobram. */
const SOBRA = new RegExp(`\\bpoints? (?:spent|allocated|distributed)\\b|^(?:HP|MP) ?\\+ ?\\d+,? (?:and )?(?:HP|MP) ?\\+ ?\\d+|\\b(?:WIS|CON|DEX|CHA|LUK) ?\\+ ?\\d|^\\+ ?\\d+ ?(?:to )?(?:WIS|CON|DEX|CHA|LUK|wisdom|charisma|constitution|dexterity|luck)\\b|^[A-Z][\\w' -]{2,30} \\((?:Rank )?(?:EX|S\\+|S|A|B|C|D|E|F)\\) (?:is |was |has been )?(?:applied|used|activated|active|triggered|cast|initiated)\\b(?!.*\\b(?:MP|HP)\\b)|^skills? (?:tested|used|activated|applied)\\b`, 'i');
// o ponto fraco é para o jogador descobrir
const FRAQUEZA = /\b(?:is |are )?(?:vulnerable|weak|susceptible) (?:to|against)\b|\bweak(?:ness(?:es)?| ?(?:point|spot)s?)\b\s*(?::|detected|found|identified|is|are)|\bcan disrupt\b/i;
const AMEACA = /^\W*(?:total hp\b|timer\b|[\w' -]{2,30} (?:prepares?|readies)\s*:|(?:death|survival|permanent)\b.*\b(?:imminent|status|critical)|[\w' -]{2,30}(?: \(Lv \d+\))? (?:is|looks|seems|becomes|grows) (?:\w+ )?(?:groggy|annoyed|angry|enraged|furious|confused|stunned|hurt|wounded|weakened|aware|alert|dying)\b|[\w' -]{2,30} uses? [A-Z][\w' -]+\(|[\w' -]{2,30} (?:descriptions?|profile)\s*:|(?:relationship|trust|attitude|bond)s?(?: \w+)? ?(?:change|update|increase|decrease)?\w*\s*:|(?:the |a |an )?[\w' -]{2,30} is (?:preparing|watching|approaching|waiting|about to|getting)\b|(?:descending|ascending|entering|exiting|leaving)\b[^.]*\.{0,3}\W*$|a (?:distant|faint|low|strange) \w+)/i;
const soEnfeite = (l) => { const t = l.replace(/^\W*\[system\]\W*/i, ''); return soConta(t) || /^\W*(?:Day \d+\b[^:]{0,30}\.|(?:current )?(?:location|weather|time|date)\s*:)/i.test(t) && !/\b(?:HP|EXP|quest|skill)\b/i.test(t) || /^\W*Detected:? [a-z]/.test(t) || FRAQUEZA.test(t) && !/killed|acquired|HP ?-/i.test(t) || AMEACA.test(t) || SOBRA.test(t.replace(/\*+$/, '')) && !/LEVEL UP|^SKILL|killed/i.test(t) || MODIFICA.test(t) && !/\b(?:skill|item|potion|elixir|condition|title|ring|amulet|armou?r|weapon)\b/i.test(t) || SENSOR.test(t) && !ACONTECEU.test(t.replace(/^\W*(?:alert|environment\w*)[^:]*:/i, '')) || /^\W*(?:warning|caution)\b.*\b(?:recommended|advised|approaching|unknown|unidentified|presence|hazard|anomal\w*)\b/i.test(t); };
const ESCONDE = /\s*[([][^)\]]*\b(?:(?:trying|attempting|tries|wants) to (?:hide|conceal)|hid(?:es|ing) (?:it|this|his|her|their)|conceal\w*|secretly|pretend\w*|disguis\w*|undercover|lying|liar|false name|real name|true identity)\b[^)\]]*[)\]]/i;
/** "Ruk: Thief (Lv 4 - attempting to hide it)": o que a pessoa esconde não aparece na janela. */
const semSegredo = (l0) => { const l = /^\W*(?:\*\*)?(?:\[System\])?\W*(?:new )?(?:npc|person|human|detected|scan)\b/i.test(l0) ? l0.replace(/[.|,]?\s*(?:relation(?:ship)?|attitude|disposition|mood|intent(?:ions?)?|feelings?)\s*:\s*[^.|*]+/gi, '') : l0; return semSegredo1(l); };
const semSegredo1 = (l) => !ESCONDE.test(l) ? l : l.includes(' | ') ? l.split(' | ').filter(x => !ESCONDE.test(x)).join(' | ').replace(/([^*])$/, (m) => l.trim().endsWith('**') ? m + '**' : m) : /:\s*\w+\s*[([]/.test(l) ? '' : l.replace(ESCONDE, '');
const MORAL = /^(?:you are (?:a|the) (?:ghost|witness|shadow|stranger|survivor|man)\b|this is the world\b|.*\bhas(?:n't| not) even begun\b|you (?:are|feel like) (?:no longer|now more than|(?:just |only )?beginning)\b|you realize (?:then |now )?that\b.*\b(?:not|but)\b|the (?:mystery|truth|hunt|game|town|village|city|capital|camp|market|harbou?r|port|street|steppe|mountain|night|forest|world|silence|pattern|quiet|case|road|line between)s?\b.{0,60}\b(?:is|are|was|has|feels|seems)\b.{0,80}\b(?:puzzle|predator|fragile|beginning|begun|complicated|blur\w*|breath|watching|waiting|whispers?|secrets?|heavier|half-truths|alive|organism|poised|threshold|pregnant|coiled)\b|.*\byou are (?:just|only|merely) (?:another|one more|a)\b|.*\bthe line between\b.*\bblur|(?:it|this|that) (?:is|was) (?:only|just) the (?:beginning|start)\b)/i;
/** Frase de efeito no fim ("You are no longer just a traveler..."): o texto termina no que aconteceu. */
export function semMoral(prosa) {
    const par = prosa.split(/\n\s*\n/); let tirou = 0;
    while (par.length > 3 && tirou < 4) {
        const u = par.at(-1); if (/["“”]/.test(u) || /\[System\]|\[Scene/.test(u)) break;
        const fr = u.split(/(?<=[.!?…])\s+/);
        // "..., a reminder that the cold is always waiting." -> a frase para antes do recado
        const cauda = fr.at(-1).match(/^(.{25,}?)(?:,| —|—| –) ?(?:a|another|one more|a grim|a cold|a constant|a silent|a quiet) (?:\w+ )?(?:reminder|testament) (?:that|of|to)\b.*$/i);
        if (cauda) { fr[fr.length - 1] = `${cauda[1]}.`; par[par.length - 1] = fr.join(' '); break; }
        if (!MORAL.test(fr.at(-1).trim())) break;
        fr.pop(); tirou++; if (fr.length) par[par.length - 1] = fr.join(' '); else par.pop();
    }
    return par.join('\n\n');
}
// "You lunged forward" no meio de uma narração no presente: o modelo escorrega sempre nos mesmos verbos
const PASSADO = { lunged: 'lunge', stepped: 'step', moved: 'move', turned: 'turn', reached: 'reach', grabbed: 'grab', swung: 'swing', pulled: 'pull', pushed: 'push', looked: 'look', walked: 'walk', ran: 'run', ducked: 'duck', rolled: 'roll', slashed: 'slash', stabbed: 'stab', struck: 'strike', dropped: 'drop', raised: 'raise', nodded: 'nod', felt: 'feel', saw: 'see', heard: 'hear', took: 'take', grit: 'grit', gripped: 'grip', twisted: 'twist', dodged: 'dodge', waited: 'wait', crouched: 'crouch' };
export function naHora(blocos) {
    const nar = blocos.filter(b => b.tipo === 'prosa').map(b => b.linhas[0].replace(/["“][^"”]*["”]/g, ' ')).join('\n'); const re = new RegExp(`(^|[.!?…]["”]?\\s+)(You) (${Object.keys(PASSADO).join('|')})\\b`, 'g');
    const passado = (nar.match(re) || []).length; const presente = (nar.match(/(?:^|[.!?…]\s+)You (?:are|feel|step|move|turn|reach|look|walk|take|pull|push|hear|see|grab|lean|press|keep|don't|do not|can|stand|watch|crouch|wait|drive|twist|slide|stumble|roll|pin|swing|hack|crush|follow|catch|hold|draw|pick|tuck|set|approach|stare|clutch)\b/gm) || []).length;
    if (!passado || presente < passado * 2) return;
    for (const b of blocos) if (b.tipo === 'prosa') b.linhas[0] = b.linhas[0].split(/(["“][^"”]*["”])/).map((p, i) => i % 2 ? p : p.replace(re, (_, a, y, v) => `${a}${y} ${PASSADO[v]}`)).join('');
}
/** "Clue found: a smear of blood on the glass. The lamp was tampered with." -> "A smear of blood on the glass." (só o que se vê) */
function achadoDaPista(linha, saida) {
    const m = linha.match(/^\W*(?:new |hidden )?(?:clue|evidence)\b[^:]{0,24}:\s*([^.!?]{8,160})/i); if (!m) return '';
    const x = m[1].trim(); if (/\b(?:dead|fled|killed|murder\w*|either|must|because|tampered|lies|lying|lied|secret\w*|missing|not|never|someone|both)\b/i.test(x)) return '';
    const antes = saida.join(' ').toLowerCase(); const ws = [...new Set(x.toLowerCase().match(/[a-z]{4,}/g) || [])].filter(w => !/^(?:with|from|that|this|they|have|enough|plus|extra)$/.test(w));
    if (!ws.length || ws.filter(w => antes.includes(w)).length >= ws.length / 2) return '';   // já está na cena
    return `${x[0].toUpperCase()}${x.slice(1)}.`;
}
export function emBlocos(texto) {
    const linhas = semConsigo(texto).replace(VAZOU, '\n').replace(/\r/g, '').replace(/\bLvl\b\.?/g, 'Lv').split('\n');
    const blocos = [];
    let atual = null; let branco = true;
    const fecha = () => { atual = null; };
    for (const bruta of linhas) {
        const l = bruta.trim();
        if (!l) { if (atual) atual.vazio = true; branco = true; continue; }
        const colado = !branco; branco = false;
        if (/^```/.test(l)) continue;
        if (CENA.test(l) && !EH_SYS.test(l)) { blocos.push({ tipo: 'cena', linhas: [l.match(CENA)[1]] }); fecha(); continue; }
        if (EH_SYS.test(l)) {
            const c = tirarColcheteSolto(tirarAstericos(l.replace(/\*\*/g, '')).replace(EH_SYS, '').trim());
            atual = { tipo: 'sistema', linhas: [c] }; blocos.push(atual); continue;
        }
        // cabeçalho em negrito de uma janela: "**Canela - Reincarnator**", "**Mira Thornwood - Hunter**"
        const cab = l.match(/^\*\*([^*]{2,60})\*\*$/);
        if (atual && !atual.vazio && (atual.tipo === 'sistema' || atual.tipo === 'janela') && (CAMPO.test(l) || /^\s*[-•]\s+/.test(l) || (/\|/.test(l) && /\d|\?/.test(l)))) {
            atual.linhas.push(tirarColcheteSolto(tirarAstericos(l))); continue;
        }
        if (cab && !/[.!?:]$/.test(cab[1])) { atual = { tipo: 'cabecalho', linhas: [cab[1].trim()] }; blocos.push(atual); continue; }
        if (atual?.tipo === 'cabecalho' && !atual.vazio && CAMPO.test(l)) { atual.tipo = 'janela'; atual.linhas.push(tirarColcheteSolto(tirarAstericos(l))); continue; }
        if (/^\W*Lv\.?\s*\d+\b.*\bHP\b/i.test(l)) {   // janela sem cabeçalho
            const ant = blocos.at(-1);
            if (ant?.tipo === 'sistema' && /status/i.test(ant.linhas[0])) { ant.linhas.push(tirarColcheteSolto(tirarAstericos(l))); atual = ant; ant.vazio = false; continue; }
            atual = { tipo: 'janela', linhas: ['', tirarColcheteSolto(tirarAstericos(l))] }; blocos.push(atual); continue;
        }
        const titulo = l.match(/^#{1,6}\s+(.+)$/);
        if (titulo) { fecha(); continue; }   // títulos de capítulo inventados pelo modelo
        blocos.push({ tipo: 'prosa', linhas: [tirarColchetesDeFim(bruta.trimEnd())], colado }); fecha();
    }
    return blocos;
}
// parágrafo comum que termina com um "]" sem par
function tirarColchetesDeFim(l) {
    const t = l.trim();
    return /\]\**$/.test(t) && (t.match(/\]/g) || []).length > (t.match(/\[/g) || []).length ? t.replace(/\s*\](\**)$/, '$1') : l;
}

const EH_ERRO = /\berror\b.*\b(status|stat|data|values?)\b|inconsistent (stat|status)|using base (values|lv)/i;
const INTRO_STATUS = /^[^"“”]{0,90}\bstatus(?: window| screen)?\b[^"“”.]{0,60}:\s*$|^\W*status(?: update| reminder| window)?\W*$/i;

/** Tira "HP 180/??", "AGI ??" e "??? (E)" da janela de outra pessoa; o "Unique Skill: ???" fica (é regra do mundo). */
function limparInterrogacoes(l) {
    if (/unique skill/i.test(l)) return l;
    let t = l.replace(/\b(HP|MP)\s*:?\s*(\d+)\s*\/\s*\?+/gi, '$1 $2/$2');
    if (t.includes('|')) t = t.split('|').map(s => s.trim()).filter(s => !/^(HP|MP|EXP|STR|AGI|INT|VIT|MAG)\s*:?\s*\?+$/i.test(s)).join(' | ');
    const m = t.match(/^(\s*[-•]?\s*Skills?[^:]*:\s*)(.+)$/i);
    if (m) {
        const itens = m[2].split(/\s*,\s*/); const bons = itens.filter(s => !/^\?+/.test(s.trim()));
        if (bons.length) t = m[1] + bons.join(', ');
    }
    return t;
}

// ------------------------------------------------------------------ eventos das linhas [System]

const N = '(\\d[\\d,]*)';
const num = (s) => Number(String(s).replace(/,/g, ''));

function expDaLinha(l) {
    if (/\bto (?:the )?next level\b|level progress|current (?:XP|EXP)|reward/i.test(l) && !/gain|\+/i.test(l)) return 0;
    const m = l.match(new RegExp(`\\+\\s*${N}\\s*(?:EXP|XP|experience)\\b`, 'i'))
        || l.match(new RegExp(`(?:EXP|XP|experience)(?:\\s+points?)?\\s*(?:gained|earned|received)?\\s*:?\\s*\\+?\\s*${N}(?!\\s*\\/|\\d)`, 'i'))
        || l.match(new RegExp(`(?:gain(?:ed|s)?|earn(?:ed|s)?|receive[ds]?)\\s+${N}\\s*(?:EXP|XP|experience)\\b`, 'i'));
    return m ? num(m[1]) : 0;
}

const RE_GANHA = /\b(stolen|stole|steal(?:s|ed)?|acquired?|absorbed|learn(?:ed|t)|obtained|gained|received|taken|unlocked|plundered)\b/i;
const RE_OFERTA = /available|do you wish|would you like|can be stolen/i;
const RE_SKILL = new RegExp(`((?:[A-Z][\\w'’-]*)(?:\\s+(?:of|the|and|[A-Z][\\w'’-]*)){0,4})\\s*\\(\\s*(?:Rank\\s*)?${RK}\\s*(?:(?:→|->|to|=>)\\s*(?:Rank\\s*)?${RK}\\s*)?\\)\\s*(?:x\\s*(\\d+)|(?:stolen|acquired|taken)\\s*(?:x\\s*)?(\\d+)\\s*(?:times|x)?)?`, 'g');
const PREFIXO = /^(?:New |Unique )?(?:Skills?|Stolen|Stole|Acquired|Learned|Obtained|Gained|Absorbed|Copy|Copies|You|Rank|Upgraded?|Evolved?)\s+/i;

function skillsDaLinha(l) {
    const achadas = [];
    for (const m of l.matchAll(RE_SKILL)) {
        let nome = m[1]; while (PREFIXO.test(nome)) nome = nome.replace(PREFIXO, '');
        if (nome.length < 3 || /^(Lv|Level|Rank|Class|HP|MP)$/i.test(nome)) continue;
        achadas.push({ nome, rank: rankLido(m[2]), para: m[3] && rankLido(m[3]), vezes: +(m[4] || m[5] || 1) });
    }
    return achadas;
}

const nomeMissao = (s) => limpo(s).replace(/[.:]+$/, '').slice(0, 80);
const parecidas = (a, b) => {
    const pal = (s) => new Set(s.toLowerCase().split(/\W+/).filter(w => w.length > 3));
    const x = pal(a), y = pal(b); let n = 0; for (const w of x) if (y.has(w)) n++;
    return n > 0 && n >= Math.min(x.size, y.size) * 0.6;
};

// Coisa que se entrega na mão de alguém. Lista fechada de propósito: "I ask her for help" não vira item.
const ARMAS = 'dagger|knife|shortsword|longsword|sword|axe|hatchet|bow|crossbow|spear|club|mace|hammer|staff|machete|cleaver';
const COISAS = `${ARMAS}|shield|cloak|coat|boots|gloves|helmet|belt|blanket|bedroll|rope|lantern|torch|map|key|ring|amulet|pendant|charm|whistle|potion|vial|bandages?|waterskin|flask|satchel|backpack|tinderbox|flint|whetstone|shovel|lockpicks?|book|scroll|letter|mirror`;
const NOME_COISA = `((?:[a-z]+ ){0,2}?(?:${COISAS}))\\b(?! (?:hand|arm|shop|maker))`;
const PEDIU = [`\\b(?:ask|beg)\\w*\\b[^.!?\\n]{0,50}?\\bfor (?:an?|some|one of (?:her|his|their)|her|his|their|the) ${NOME_COISA}`, `\\b(?:give|lend|hand|pass|toss|throw) me (?:an?|some|the|your|that|one of your) ${NOME_COISA}`,
    `\\b(?:borrow|(?:can|could|may) I (?:have|take|use|get)) (?:an?|some|the|your|that) ${NOME_COISA}`].map(x => new RegExp(x, 'i'));
const DISSE_QUE_GANHOU = new RegExp(`\\b[Tt]h(?:e|at|is) ${NOME_COISA}(?: that| which)? (?:she|he|they|[A-Z][a-z]+) (?:gave|lent|handed|tossed|threw|passed) me\\b`);
/** "I ask Mira for a dagger" e ela entrega; ou ele usa "the dagger she gave me" e a cena mostra a coisa com ele. Devolve o nome e a frase onde aconteceu. */
function recebeu(msg, nar, e) {
    const pediu = PEDIU.map(re => msg.match(re)).find(Boolean); const disse = !pediu && msg.match(DISSE_QUE_GANHOU); if (!pediu && !disse) return null;
    const w = (pediu || disse)[1].toLowerCase().replace(/^(?:(?:good|better|decent|spare|real|proper|extra|new|simple|other|of|her|his|their)\s+)+/, ''); const fim = w.split(/\s+/).pop();
    if ([...e.itens, ...(e.tomado || [])].some(z => z.toLowerCase().includes(fim))) return null;
    const outro = new RegExp(`^(?:${ARMAS})$`).test(fim) ? `(?:${fim}|weapon|blade)` : fim; const perto = '[^.!?;,\\n]{0,40}';
    const PEGA = '(?:take|accept|catch|grab|pocket|retrieve|pick up|scoop up|snatch|sheathe?|tuck|strap|belt)'; const DA = '(?:hands|gives|passes|tosses|throws|lends|slides|presses|puts|drops|sets|lays|slaps|shoves)';
    const re = new RegExp(pediu ? [`\\byou (?:\\w+ ){0,2}?${PEGA} (?:up )?(?:the|her|his|their|an?) ${perto}\\b${outro}\\b(?! hand)`, `\\b${DA} you ${perto}\\b${outro}\\b`, `\\b${DA}\\b${perto}\\b${outro}\\b${perto}\\b(?:to you|(?:into|in|onto|to) your \\w+)\\b`, `\\b${fim} in(?:to)? your (?:\\w+ )?(?:hands?|palm|grip|fist|belt|pack)\\b`,
        `\\b${outro}\\b[^"\\n]{0,160}(?:\\byou (?:\\w+ ){0,2}?${PEGA} (?:it|them)\\b|\\b${DA} (?:it|them) (?:to you|(?:into|in|onto|to) your \\w+)\\b|\\b${DA} you (?:it|them)\\b)`].join('|')
        : `\\byour?\\b[^.!?\\n]{0,90}\\b${fim}\\b|\\b${fim}\\b[^.!?\\n]{0,90}\\byour?\\b`, 'i');
    const m = nar.match(re); if (!m) return null;
    const frase = nar.slice(nar.lastIndexOf('\n', m.index) + 1).split('\n')[0]; if (!pediu && new RegExp(`\\b(?:empty|no (?:such )?${fim}|not there|gone|missing|never)\\b`, 'i').test(frase)) return null;
    const feito = outro !== fim && !w.includes(' ') && nar.match(new RegExp(`\\b(iron|steel|bronze|copper|silver|bone|obsidian) ${outro}\\b`, 'i')); return { nome: feito ? `${feito[1].toLowerCase()} ${w}` : w, frase: frase.slice(0, 60) };
}

/** Pontos livres que o jogador distribuiu na mensagem dele: "+2 STR and 2 in agility", "all points into MAG". */
/** O jogador diz que está preso ("(OOC: the Red Hounds took me and I am chained in their camp)") ou livre: a ficha acompanha. */
export function situacao(estado, msg) {
    const t = String(msg || '').replace(/["“][^"”]*["”]/g, ' '); const c = estado.condicoes;
    if (/\b(?:I am|I'm|I was|keeps? me|hold(?:s|ing)? me|with me)\s+(?:still\s+|now\s+)?(?:chained|shackled|caged|a prisoner|prisoner|captive|captured|held (?:captive|prisoner)|in (?:chains|shackles|a cage|a cell)|tied (?:up|to))\b/i.test(t)) { if (!c.includes('Captive')) { c.push('Captive'); estado.tomado = [...(estado.tomado || []), ...estado.itens, ...(estado.cobre ? [dinheiro(estado.cobre)] : [])]; estado.itens = []; estado.cobre = 0; } }
    else if (/\(\s*OOC\b[^)]*\b(?:I (?:have )?escaped|I am free|I'm free|I was (?:freed|released|rescued)|they let me go)\b/i.test(t)) estado.condicoes = c.filter(x => x !== 'Captive');
}
export function distribuir(estado, msg) {
    if (estado.morto && /OOC\b[^)]*\b(?:alive|surviv\w*|reviv\w*|not dead|wakes? up|viv[oe]|sobreviv\w*)\b/i.test(msg || '')) { estado.morto = false; estado.hp = Math.max(1, Math.round(estado.hpMax * 0.1)); }   // só o jogador desfaz a própria morte
    situacao(estado, msg);
    if (!estado.pontos || !msg) return [];
    const nomes = { STR: 'str|strength|força', AGI: 'agi|agility|agilidade', INT: 'int|intelligence|inteligência', VIT: 'vit|vitality|vitalidade', MAG: 'mag|magic|magia' };
    const feito = [];
    for (const s of STATS) {
        const alvo = `(?:${nomes[s]})\\b`;
        const m = msg.match(new RegExp(`\\+?\\b(\\d+)\\s*(?:free\\s+)?(?:points?|pontos?)?\\s*(?:in(?:to)?|to|on|em|no|na|para)?\\s*${alvo}`, 'i'))
            || msg.match(new RegExp(`\\b${alvo}\\s*\\+\\s*(\\d+)`, 'i'));
        const tudo = new RegExp(`\\b(?:all|everything|tudo|todos)\\b[^.\\n]{0,30}\\b${alvo}`, 'i').test(msg) && /point|ponto/i.test(msg);
        let n = m ? +m[1] : tudo ? estado.pontos : 0;
        n = Math.min(n, estado.pontos);
        if (n > 0) { estado[s] += n; estado.pontos -= n; feito.push(`${s} +${n}`); }
    }
    return feito;
}

// Classe (Class Altar, a partir do Lv 10): pontos livres a mais em cada nível. As mesmas classes estão descritas em mundo/lore.py.
const CLASSES = [[], ['warrior', 'rogue', 'mage', 'cleric', 'ranger', 'tamer', 'alchemist', 'necromancer'], ['blademaster', 'berserker', 'assassin', 'shadowdancer', 'archmage', 'spellblade', 'inquisitor', 'beastlord'], ['sword saint', 'archon', 'sovereign', 'death knight']];
const grauPorNivel = (lv) => (lv >= 80 ? 3 : lv >= 40 ? 2 : lv >= 10 ? 1 : 0);
export const SEM_CLASSE = /^\W*(?:none|no class|classless|unknown|unassigned|n\/?a|commoner|civilian|nenhuma|sem classe|\?+|-*)\W*$/i;
/** Pontos livres que a classe soma a cada nível: básica 2, avançada 4, lendária 6; a que não está na lista é única e dá 1 a mais. O degrau nunca passa do nível dele. */
export function pontosDaClasse(classe, lv, lvDaClasse) {
    if (!classe || SEM_CLASSE.test(classe)) return 0; const n = classe.toLowerCase().trim(); const g = CLASSES.findIndex(l => l.includes(n));
    const degrau = Math.min(g > 0 ? g : grauPorNivel(lvDaClasse || lv) || 1, grauPorNivel(lv)); return degrau ? degrau * 2 + (g > 0 ? 0 : 1) : 0;
}
export function subirNiveis(e, auto) {
    const linhas = [];
    let guarda = 0;
    while (e.exp >= precisa(e.lv) && guarda++ < 5) {
        e.exp -= precisa(e.lv); const de = e.lv; e.lv++;
        e.hpMax += 30; e.mpMax += 25; for (const s of STATS) e[s] += 2; const daClasse = auto ? 0 : pontosDaClasse(e.classe, e.lv, e.classeLv), livres = 4 + daClasse; e.pontos += livres;
        e.hp = e.hpMax; e.mp = e.mpMax;
        if (auto) {   // só usado para reconstruir o começo do chat, com a distribuição que já tinha acontecido
            const gasto = Object.entries(auto).map(([s, n]) => { e[s] += n; e.pontos -= n; return `${s} +${n}`; });
            linhas.push(`LEVEL UP! Lv ${de} → Lv ${e.lv}. HP +30, MP +25, every stat +2, and 4 points spent: ${gasto.join(', ')}.`); continue;
        }
        linhas.push(`LEVEL UP! Lv ${de} → Lv ${e.lv}. HP +30, MP +25, every stat +2 and ${livres} free points to spend (${daClasse ? `${e.classe} +${daClasse}; ` : ''}${e.pontos} unspent).`);
        if ([10, 40, 80].includes(e.lv)) linhas.push(`Class Altar: ${e.lv === 10 ? 'at Lv 10 you can choose a class' : `at Lv ${e.lv} you can take ${e.lv === 40 ? 'an advanced' : 'a legendary'} class`} (guild halls, temples, dungeon cores). A class gives more free points at every level.`);
    }
    if (e.exp >= precisa(e.lv)) e.exp = precisa(e.lv) - 1;   // no máximo 5 níveis numa resposta: a sobra não fica acumulada
    return linhas;
}

// ------------------------------------------------------------------ a resposta inteira

/**
 * @param {string} cru texto do modelo
 * @param {object} anterior ficha antes desta resposta
 * @param {{jogador:string, tabela:object, msgUsuario?:string}} op
 */
/** Prêmios que a história não deu, tirados antes de qualquer conta. Uma linha do Sistema de cada vez. */
/** "+50 silver." numa linha e "Item sold: X x2." em outra são um negócio só; e "x2. +25 silver each" são 50. */
function vendaNumaLinha(cru) {
    const l = cru.split('\n'); const VENDA = /^\W*\[?System\]?\W*Items? sold\s*:/i, SOLTO = /^\W*\[?System\]?\W*\+\s*(\d[\d,]*\s*(?:gold|silver|copper)(?:\s*(?:,|and)\s*\d+\s*(?:silver|copper))*)\W*$/i, PRECO = /\d\s*(?:gold|silver|copper)\b/i;
    for (const [i, t] of l.entries()) if (VENDA.test(t)) { const q = +(t.match(/[x×]\s*(\d+)/)?.[1] || 1); l[i] = t.replace(/(\d[\d,]*)(\s*(?:gold|silver|copper))\s*(?:each|apiece|a piece|per piece)\b/i, (_, n, m) => `${+n.replace(/,/g, '') * q}${m}`); }
    const sem = l.map((t, i) => i).filter(i => VENDA.test(l[i]) && !PRECO.test(l[i])), pago = l.map((t, i) => i).filter(i => SOLTO.test(l[i])); if (!sem.length || pago.length !== 1) return l.join('\n');
    const vizinha = sem.some(i => !l.slice(Math.min(i, pago[0]) + 1, Math.max(i, pago[0])).some(x => x.trim())); if (/\b(?:Quest completed|Reward|Bounty)\b/i.test(cru) && !vizinha) return l.join('\n');   // o dinheiro pode ser da missão
    if (sem.length === 1) l[sem[0]] = l[sem[0]].replace(/[.\s]*(\**\s*)$/, (_, f) => `. +${l[pago[0]].match(SOLTO)[1]}.${f}`);
    l.splice(pago[0], 1); return l.join('\n');
}
function semPremioFalso(cru, anterior, op) {
    const luta = anterior.luta; const nomeDela = luta && String(luta.id).toLowerCase().split(' ').at(-1); const d = op.dado || {};
    const MATA = /\b(?:kill(?:ed|s)?\b(?! (?:you|canela))|kill confirmed|slain|defeated|vanquished|destroyed)\b/i;
    let derrubou = false;   // o golpe que mata já caiu: dali em diante ele não ganha nada
    return cru.split('\n').map(l => {
        if (!/^\W*\[?System\b/i.test(l)) return l;
        // "Egg sac destroyed. Massive EXP gain imminent.": coisa quebrada não é bicho morto, e o EXP quem conta é o código
        if (/^\W*\[?System\]?\W*(?:the |an? )?(?:[\w'-]+ ){0,3}?(?:egg ?sacs?|eggs?|sacs?|clutch|cocoons?|webs?|webbing|nests?)\b(?!['’]?s? ?(?:mother|spider|guard|queen|spinner|weaver|crawler|widow))[^.!:]{0,20}\b(?:destroyed|eliminated|killed)\b/i.test(l)) l = l.replace(/\b(destroyed|eliminated|killed)\b/i, 'broken open').replace(/[.!\s]*(?:massive |huge |bonus )*(?:EXP|XP)\b[^.!*]*[.!]?|\s*\+\s*[\d,]+\s*(?:EXP|XP)\b\.?/gi, '.');
        const t = l.replace(/^\W*\[?System\]?\W*/i, '').replace(/\*+\s*$/, '').trim();
        // "HP -42. (42 damage dealt by unknown source)": é o número que o dado mandou escrever, então o golpe é nele
        if (d.dano > 0 && new RegExp(`^HP\\s*[-−–]\\s*${d.dano}\\b[^A-Za-z]*\\(\\s*(?:\\d+ )?(?:HP |damage|points?|unknown|from|by|dealt|taken|source)`, 'i').test(t)) return `**[System] HP -${d.dano}.**`;
        if (/^(?:the |a )?(?:clean|perfect|silent|stealth|critical|flawless) (?:kill|strike|hit)\b|^(?:the )?kill (?:was|is) \w+/i.test(t)) l = l.replace(/[.!\s]*\+\s*[\d,]+\s*(?:EXP|XP)\b\.?(?:\s*\(EXP[^)]*\))?/gi, '.');   // o abate já rendeu na linha dele
        if (/^(?:mass|multi)[ -]?kill\b/i.test(t) && !/\bx\s*\d/i.test(t)) return '';
        if (/\b(?:stolen|acquired|gained|unlocked|learned|absorbed)\b/i.test(t)) {
            // "SKILL STOLEN: Nest Mother (E)": o nome do bicho não é uma skill
            const nomes = [...t.matchAll(/([A-Z][\w'’-]*(?: (?:of|the|[A-Z][\w'’-]*)){0,3})\s*\((?:EX|S\+|SS|[SABCDEF])\)/g)].map(x => x[1].toLowerCase()); if (nomes.length && nomes.every(n => op.B.bichos.some(b => b.nome.toLowerCase().replace(/^the /, '') === n.replace(/^the /, '')) && !op.tabela[Object.keys(op.tabela).find(k => k.toLowerCase() === n)])) return '';
            // "NEW UNIQUE SKILL ACQUIRED: Hive Mind (EX)": cada um nasce com a sua, e nenhuma cai de um bicho
            const ex = t.match(/([A-Z][\w'’ -]{2,30}?)\s*\(EX\)/); if (ex && !String(anterior.unica || '').toLowerCase().includes(ex[1].trim().toLowerCase())) return '';
        }
        // "SKILL ACQUIRED! Still heron's Mind Ward (E)": o dono não faz parte do nome
        if (/\b(?:stolen|acquired|gained|unlocked|learned|absorbed)\b/i.test(t)) l = l.replace(/((?:[:!]|\bacquired|\bstolen)\s*)(?:the )?([A-Z][\w-]*(?: [\w-]+){0,3})['’]s ([A-Z][\w' -]+?)(?=\s*\()/, (tudo, a, dono, n) => (op.tabela[n] && op.B.bichos.some(b => b.nome.toLowerCase() === dono.toLowerCase()) ? a + n : tudo));
        // numa caça em série o código entrega tudo o que cada presa sabia; "Light Lantern (F)" tirada de uma lantern owl é invenção
        if (op.presas?.length && op.tabela && /\bskills?\b/i.test(t) && /\b(?:stolen|acquired|gained|unlocked|learned|absorbed)\b/i.test(t) && !/fus/i.test(t)) { const sabiam = [op.alvo?.id, ...op.presas.map(p => p.id)].flatMap(id => Object.keys(op.B.porNome.get(id)?.skills || {})).map(n => n.toLowerCase()); if (sabiam.length && !sabiam.some(n => t.toLowerCase().includes(n))) return ''; }
        if (/\bHP\s*[-−–]\s*\d+/i.test(t) && d.mortal) derrubou = true;
        if (derrubou && /\b(?:EXP|XP|level up|skill|title|item|quest|kill\w*)\b/i.test(t) && !/\bHP\b/i.test(t)) return '';
        // o dado disse que a fera está viva no fim desta resposta
        if (d.vive && luta && MATA.test(t) && (t.toLowerCase().includes(nomeDela) || /\b(?:enemy|target|creature|beast|monster)\b/i.test(t))) return '';
        if (/^\W*(?:new )?(?:attribute|stat|status|free|skill) points?\s*(?:gained|earned|awarded|received|acquired|available|\+)?\s*[:+]\s*\+?\d+\W*$/i.test(t)) return '';   // quem dá ponto é o nível, e o código já escreve
        { const so = t.match(/^([A-Z][\w'’ -]{2,30}?)\s*\((?:EX|S\+|SS|S|[A-H])\)\W*$/); if (so && !(anterior.skills || []).some(k => k.nome.toLowerCase() === so[1].toLowerCase())) return ''; }   // "Blood Venom (E)" solta: repete a janela do inimigo e parece prêmio
        // "Kill confirmed: Glitched Beast. +92 EXP." e "Thought louse killed (3N)"
        l = l.replace(/\bKill confirmed\s*[:–-]\s*([A-Z][\w' -]+?)(?=\s*[.(*]|$)/i, '$1 killed').replace(/\((\d{1,2})\s*[Nn]\)/, '(x$1)').replace(/\b(killed|slain|crushed|defeated)\s*\((\d{1,2})\)/i, '$1 (x$2)');
        // "Black Silk rank up! (E → D)" depois de um treino: quem sobe rank é a conta do código, que anuncia sozinha
        const r = t.match(/^([A-Z][\w' -]+?) (?:rank(?:ed|s)?|level(?:ed|s)?)[ -]up\b/i); if (r && (anterior.skills || []).some(k => chaveNome(k.nome) === chaveNome(r[1]))) return '';
        // susto, esforço e arranhão não são golpe
        if (/^HP\s*[-−–]\s*\d{1,2}\b[^(]*\((?:[^)]*\b)?(?:exert\w*|startled?|stress|fear|adrenaline|fatigue|strain|scrape|effort|panic|surprise)\b[^)]*\)\W*$/i.test(t)) return '';
        // estados que não são condição de ninguém
        if (/^Conditions? (?:gained|added|updated|changed|removed)\s*[:–-]\s*(?:satiated|wary|unlucky|lucky|alert|focused|rested|calm|satisfied|determined|vigilant|cautious|refreshed|curious|hopeful|full)\W*$/i.test(t)) return '';
        return l;
    }).join('\n');
}
// o modelo às vezes pensa em voz alta antes da linha de cena: "The user's prompt had [Scene: Day 3...] but the narrative is Day 1. Let's adjust to..."
const BASTIDOR = /^\W*(?:(?:The|This|Since the|Because the|Given the|Based on the|As the|If the) (?:user|player|prompt|narrative|previous (?:post|turn|message)|instructions?)(?:'s|’s)?\b[^\n]*\b(?:prompt|post|instructions?|narrative|scene line|user|HP|message|turn)\b|(?:Let's|Let’s|Let me|I'll|I’ll|I will|I should|I need to|We need to) (?:just |now )?(?:adjust|fix|assume|use|write|make sure|check|keep|set|update|stick|go with|reflect|calculate|recalculate|double-check)\b[^\n]*\b(?:scene|narrative|user|prompt|HP|MP|EXP|instructions?|line|reply|response|format|Day \d+)\b)/i;
export function semBastidor(cru) {
    const ls = String(cru).split('\n'); if (!ls.some(l => BASTIDOR.test(l))) return cru;
    const fica = ls.filter(l => /^\s*["“*]*\[(?:Scene|System)/i.test(l) || !BASTIDOR.test(l)); const t = fica.join('\n').replace(/\n{3,}/g, '\n\n'); return t.trim().length > 200 ? t : cru;
}
/** Ele acerta o inimigo neste trecho, e nada o machuca: um "HP -42" logo abaixo não é dele. */
const ACERTOU = /\byou\b[^.!?]{0,60}\b(?:plunge|drive|stab|thrust|sink|bury|ram|slash|cut|strike|swing|hit|punch|kick|smash|crush|shoot|bite|slam|twist|jab|hack|cleave|pierce)\w*\b|\byour (?:\w+ ){0,2}(?:dagger|blade|sword|knife|axe|spear|stone|fist|horn|boot|teeth|venom|arrow|strike|blow|club)\b[^.!?]{0,40}\b(?:sink|bite|cut|hit|strike|slam|punch|pierc|tear|crack|land|find|drive|slide|enter|connect|bur)\w*/i;
const ehProsa = (l) => l.trim() && !/^\W*\[?(?:System|Scene)\b/i.test(l);
/** O dado disse "HP -130" e o modelo pôs a linha debaixo da facada dele, um parágrafo antes do golpe do inimigo: parecia que o dano dado voltou para ele. A linha vai para onde dói, e o troco do mesmo golpe some. */
export function golpeNoLugar(cru, anterior, dado) {
    if (!dado?.dano) return cru; const ls = String(cru).split('\n'); const i = ls.findIndex(l => new RegExp(`^\\W*\\[System\\]\\W*HP\\s*:?\\s*[-−–]\\s*${dado.dano}\\b\\W*$`, 'i').test(l)); if (i < 0) return cru;
    const cima = ls.slice(0, i).findLast(ehProsa); if (!cima || feriu(cima) || !ACERTOU.test(cima.replace(/["“][^"”]*["”]/g, ' '))) return cru;
    let k = -1; for (let j = i + 1; j < ls.length; j++) if (ehProsa(ls[j]) && feriu(ls[j])) { k = j; break; } if (k < 0) return cru;
    const leva = [ls[i]]; let f = i + 1; while (f < ls.length && /^\W*\[System\]\W*Condition gained\b/i.test(ls[f])) leva.push(ls[f++]);
    const pouco = Math.ceil((anterior.hpMax || 0) * 0.05); let z = k + 1; while (z < ls.length && !ls[z].trim()) z++;
    const depois = []; while (z < ls.length && /^\W*\[System\]/i.test(ls[z])) { const h = ls[z].match(/HP\s*:?\s*[-−–]\s*(\d+)\b\W*$/i); if (!(h && /^\W*\[System\]\W*HP\b/i.test(ls[z]) && +h[1] <= pouco)) depois.push(ls[z]); z++; }
    return [...ls.slice(0, i), ...ls.slice(f, k + 1), '', ...leva, ...depois, ...ls.slice(z)].join('\n').replace(/\n{3,}/g, '\n\n');
}
export function processar(cru, anterior, op) {
    const { jogador, tabela } = op; cru = vendaNumaLinha(golpeNoLugar(semBastidor(cru), anterior, op.dado)).replace(/\bSKILLS? ST[AEO]L{1,2}[A-Z]{2}\b/g, 'SKILL STOLEN');   // "SKILL STALEN", "SKILL STOLON"
    // a resposta acabou no meio da linha de cena ("With: Mira, Sela, Woods", de "Woodsman"): o último nome está pela metade
    cru = String(cru).replace(/(\[Scene:[^\]\n]*\|\s*With:[^\]\n|]*),\s*([^,|\]\n]+)$/i, (t, ini, n) => ([...(anterior.com || []), ...Object.keys(anterior.npcs || {})].some(c => c.toLowerCase().startsWith(n.trim().toLowerCase())) ? t : ini));
    const e = structuredClone(anterior);
    const hpAntes = e.hp, mpAntes = e.mp; C.estamosEm(op.B, anterior); explicacoes(cru, e.bichos, tabela);
    cru = String(cru).replace(/^\W*\[System\].*$/gim, l => l.replace(/(\d)\[\d{1,3}\]/g, '$1'));   // "HP -28[1].": número quebrado
    // "Skills (F): Sneak (F), Dirty-Fighting (F)": o rank do título não é de ninguém, e a skill se escreve sem hífen
    cru = cru.replace(/^\W*\[System\].*$/gim, l => l.replace(/\b(Skills?)\s*\((?:EX|S\+|SS|S|[A-F])\)\s*:/gi, '$1:').replace(/\b[A-Z][\w'’]+(?:-[A-Z][\w'’]+)+(?=\s*\()/g, n => { const x = n.replace(/-/g, ' '); return tabela && !tabela[n] && tabela[x] ? x : n; }));
    // o modelo evita repetir palavra e deforma o nome do bicho no meio da cena: "Silt-Skulky", "Silt-Skuller"
    for (const id of new Set([anterior.luta?.id, ...[...cru.matchAll(/\bDetected:\s*([A-Z][\w'’]+(?:[ -][A-Z][\w'’]+)+)/g)].map(x => x[1])])) {
        const p = String(id || '').match(/^(.*[ -])([A-Z][a-z]{4,})$/); if (!p) continue;
        cru = cru.replace(new RegExp(`${p[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}${p[2].slice(0, 4)}[a-z]*`, 'g'), t => (new RegExp(`^${p[2]}(?:e?s)?$`).test(t.slice(p[1].length)) ? t : id));
    }
    cru = cru.replace(/^[ \t*_]*\([^()\n]*\b(?:\d+\s*\/\s*\d+|remaining|active|cooldown)\b[^()\n]*\)[ \t*_]*$/gim, l => (/\b(?:remaining|active|cooldown|mins?|turns?|HP|MP)\b/i.test(l) ? '' : l));   // "(Poisoned: 15/30 mins remaining)"
    // recado do modelo sobre as contas, "(OOC: Note on HP - Orrin's drink...)": não é história, e o nome dentro dele não põe ninguém na cena
    if (!(op.B && C.soPergunta(op.msgUsuario))) { const limpo = cru.replace(/(?:^|\n)[ \t*_]*\(\s*(?:OOC|Note|N\.B\.)\b[^()]*(?:\([^()]*\)[^()]*)*\)[ \t*_]*(?=\n|$)/gi, '\n'); if (limpo.trim().length > 200) cru = limpo; }
    distribuir(e, op.msgUsuario);
    let trocas = {};   // nome de gente do mundo que o modelo não tinha como conhecer: coincidência
    if (op.sabe && op.gente && op.N?.nomes) { const g = op.M?.porId?.[e.regiao]?.gente; const h = semHomonimos(cru, { gente: op.gente, sabe: op.sabe, trocas: op.trocas, usado: op.jaDito, f: g?.f?.length ? g.f : op.N.nomes.f, m: g?.m?.length ? g.m : op.N.nomes.m, sorte: (x) => C.sorteio(`${op.semente || ''}${x}`) }); cru = h.texto; trocas = h.trocas; }
    if (op.B) cru = semPremioFalso(cru, anterior, op);
    // "Forest spider (x2) dead.", "Spiderling crushed (x4).": é um abate como os outros
    if (op.B) cru = String(cru).replace(/^(\W*\[System\]\W*)(?!HP|MP|EXP)([A-Z][\w' -]{2,40}?)\s*(\(\s*x\s*\d+\s*\))?\s*(?:is |are )?(?:dead|crushed|squashed)\b\s*(\(\s*x\s*\d+\s*\))?(?: below)?\.?/gim, (t, ini, nome, a, b) => (C.achar(nome, op.B).some(x => x.b.corpo !== 'humano') || C.acharMiudo(nome, op.B) ? `${ini}${nome} killed${a || b ? ` ${a || b}` : ''}.` : t));
    if (op.dado?.lote && op.covil && op.B) cru = CV.contarUmaVez(cru, op.dado.lote, (l) => C.achar(l, op.B).some(x => CV.daCasa(op.covil, x.b.nome) && !['enxame', 'chefe', 'apice'].includes(x.b.porte)), C.quantos);
    cru = C.presa(cru, anterior, op.msgUsuario, op.B);
    cru = C.anunciar(cru, anterior, op.oferta, op.B);
    const blocos = emBlocos(cru);
    // pergunta fora do personagem: só a resposta; a ficha, a hora e o lugar ficam como estavam
    if (op.B && C.soPergunta(op.msgUsuario)) {
        const fica = blocos.filter(b => b.tipo !== 'cena' && !(b.tipo === 'sistema' && /[-−–+] ?\d+|\b(?:condition|quest|detected|killed|acquired|stolen|level)\b/i.test(b.linhas.join(' ')))).map(b => b.tipo === 'sistema' ? b.linhas.map(l => sys(l)).join('\n') : b.linhas.join('\n')).join('\n\n').replace(/^\W*\[?Scene:.*$/gim, '').trim();
        return { texto: `${fica}\n\n${linhaCena(e)}`, corpo: fica, estado: e, niveis: [], faltouCena: false };
    }
    const jaMorreu = !!e.morto;
    if (jaMorreu && op.B) for (let i = blocos.length - 1; i >= 0; i--) if (blocos[i].tipo === 'sistema') blocos.splice(i, 1);   // morto não ganha EXP, nem passa o dele para ninguém
    const prosa = blocos.filter(b => b.tipo === 'prosa').map(b => b.linhas[0]).join('\n');
    const machucou = () => prosa.length < 1500 || feriu(prosa) || /\b(?:you (?:\w+ )?(?:fall|slip|trip|vomit|retch|faint|collapse|bruise)|poison\w*|venom|fever|starv\w*|frostbit\w*|whip\w*|lash\w*|beat(?:en|ing)s?|wounds?|(?:iron|blade|knife|brand|boot|fist|club|needle|hook|rope|teeth|claws?)\b[^.!?]{0,30}\byour)\b/i.test(prosa);
    const usouMagia = () => prosa.length < 1500 || (anterior.skills || []).some(k => new RegExp(`\\b${k.nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(`${cru}\n${op.msgUsuario || ''}`)) || SINAL_MAGIA.test(`${op.msgUsuario || ''}\n${prosa}`);
    const usos = new Set();
    const saida = []; let mpNegado = false, mpDaTabela = false;
    const pedacos = [...cru.matchAll(/^\W*\[System\]\W*HP\s*[-−–]\s*(\d+)/gim)].map(x => +x[1]); let faltamPedacos = 0; { let t = 0; const k = pedacos.findIndex(n => (t += n) === op.dado?.dano); if (op.dado?.dano && k > 0) faltamPedacos = k + 1; }   // -175 e -106: o golpe de 281 contado em dois; o número que vier depois já é outra coisa
    const ganhas = []; const copias = {}, abates = {};   // cópias de cada skill e quantos de cada bicho nesta resposta
    const RE_MORTE = /\b(killed|defeated|slain|dies|died|destroyed|eliminated)\b/i;
    // "You have died", "Canela was slain by the spider": é a morte DELE. "You have slain the spider" é a do inimigo.
    const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // de quem é cada linha do Sistema (donos.js): conhece o grupo, o bestiário, a criatura que o modelo acabou de inventar e o nome escrito errado
    const comCena = lerCom(blocos.find(b => b.tipo === 'cena')?.linhas[0].match(/\bWith:\s*([^|\]]*)/i)?.[1] || ''); const conhecidos = [...(anterior.com || []), ...e.com, ...Object.keys(e.npcs), ...comCena];
    const inventados = [anterior.luta?.id, e.luta?.id, ...Object.keys(e.bichos || {}), ...[...cru.matchAll(/\bDetected\s*:\s*([A-Z][^(|:.,\n*]{2,40}?)\s*(?=[(|:.,\n*]|$)/g)].map(m => m[1])].filter(Boolean);
    const citadosNoTexto = blocos.filter(b => b.tipo === 'sistema').flatMap(b => b.linhas).map(l => l.match(/^\W*((?:[A-Z][\w'’-]+)(?: [A-Z][\w'’-]+){0,2})(?= (?:is|was|has|hit|takes?|took|suffers?|loses?|lost|uses?|used|casts?|HP|MP)\b|['’]s (?:HP|MP)\b|\s*:)/)?.[1]).filter(n => n && !tabela[n] && !/^(?:HP|MP|EXP|Quest|Condition|Item|Skill|Warning|Detected|Status|Money|Loot|Level|Damage)\b/i.test(n) && new RegExp(`[a-z,] ${esc(n)}\\b`).test(prosa));
    const donos = op.B ? criarDonos({ jogador, gente: conhecidos, bichos: [...inventados, ...citadosNoTexto], achar: (t) => C.achar(t, op.B).map(x => x.b), skills: [...Object.keys(tabela), ...e.skills.map(s => s.nome), ...Object.keys({ ...(anterior.luta?.skills || {}), ...(e.luta?.skills || {}) })], minhas: e.skills.map(s => s.nome), ferido: (f) => FERIU.some(re => re.test(f)) }) : null;
    const ultimoPar = () => saida.findLast(x => x.trim() && !/^\*\*\[System\]|^@/.test(x)) || '';
    if (op.B) {   // cada jeito de anunciar uma perda vira a linha que o resto daqui entende (linhas.js)
        const x = { jogador, nomes: [...new Set([...(anterior.com || []), ...e.com, ...Object.keys(e.npcs)])], itens: e.itens, skills: e.skills.map(s => s.nome), condicoes: e.condicoes, tomado: e.tomado || [], missoes: e.missoes.filter(q => !q.feita).map(q => q.nome), msg: op.msgUsuario || '', prosa, bicho: (n) => C.achar(n, op.B)[0]?.b.nome,
            deOutro: (l) => { const p = donos.paciente(l); if (p && !p.causa) return !p.dele; return !!p || /\b(?:drinks?|drank|swallow\w*|gulp\w*|heal\w*|knits?|mends?|closes?|regenerat\w*|bandag\w*|salve|potion|bottle|draught)\b/i.test(antes.replace(/["“][^"”]*["”]/g, ' ')) && !/\b(?:potion|heal|cure|drink|rest|treat)\w*\b/i.test(op.msgUsuario || '') && !!donos.agente(antes); },
            lugar: blocos.find(b => b.tipo === 'cena')?.linhas[0].split('|')[1]?.trim() || e.lugar, cidades: (op.M?.regioes || []).flatMap(r => (r.povoados || []).map(p => p.nome.replace(/^The /, ''))) };
        let antes = '';
        for (let i = 0; i < blocos.length; i++) {
            const b = blocos[i]; if (b.tipo === 'prosa') antes = b.linhas[0]; if (b.tipo !== 'sistema' || donos.ganhoDeOutro(b.linhas[0])) continue; if (b.linhas.length > 1 && /\b(?:Lv\.? ?\d|Class\s*:|Race\s*:|HP\s*:?\s*\d+\s*\/)/i.test(b.linhas.join(' '))) continue;   // janela de alguém: não é notícia
            const novos = []; let igual = true;
            // "HP +40." logo depois de o Garret beber: a janela passa a dizer de quem é
            b.linhas = b.linhas.map(l => (/^\W*(?:(?:HP|MP)\s*:?\s*\+\s*\d+|\+\s*\d+\s*(?:HP|MP))\W*$/i.test(l) && x.deOutro(l) ? `${donos.agente(antes)?.nome || 'Ally'} ${l.replace(/^\W*(?=HP|MP|\+)/i, '')}` : l));
            for (const l of b.linhas) { const ls = traduzir(l, x); if (ls.length === 1 && ls[0] === l) { if (igual && novos.length) novos.at(-1).linhas.push(l); else novos.push({ ...b, linhas: [l] }); igual = true; } else { igual = false; for (const n of ls) novos.push({ ...b, linhas: [n] }); } }
            if (novos.length !== 1 || novos[0].linhas.length !== b.linhas.length || novos[0].linhas.some((l, k) => l !== b.linhas[k])) { blocos.splice(i, 1, ...novos); i += novos.length - 1; }
        }
    }
    // aceita também o jeito que o próprio motor escreve ("Canela, Lv 3. Died on Day 1"): copiada pelo modelo, a linha virava abate e dava nível
    const RE_MINHA_MORTE = new RegExp(`^\\W*(?:\\[?System\\]?\\W*)?(?:the )?(?:you|player|host|user|reincarnator|${esc(jogador.split(' ')[0])})\\b(?: ${esc(jogador.split(' ').slice(1).join(' ') || '-')})?(?:,?\\s*\\(?Lv\\.?\\s*\\d+\\)?[.,]?)?\\s*(?:(?:have|has|had)\\s+)?(?:died|dies?\\b|perished|(?:been|was|were|are|is|got)\\s+(?:killed|slain|defeated|destroyed|eliminated|dead)\\b|(?:killed|slain|defeated|eliminated)\\s*(?:by\\b|[.!*]|$))`, 'i');
    let disseQueMorri = false; const mortosAgora = []; const foramEmbora = []; const entraram = []; const cura = { HP: 0, MP: 0 }; const pagas = []; const pegou = {}; let usouItem = ''; let expMissao = false;
    const matou = blocos.some(b => b.tipo === 'sistema' && b.linhas.some(l => RE_MORTE.test(l) && !RE_MINHA_MORTE.test(l) || expDaLinha(l) > 0));
    const abateu = blocos.some(b => b.tipo === 'sistema' && b.linhas.some(l => RE_MORTE.test(l) && !RE_MINHA_MORTE.test(l)));   // "+12 EXP" sozinho não é abate
    const antesGanhas = anterior.ganhas || [];
    let nivelDito = 0;   // nível que o modelo anunciou; se a conta não confirmar, some também das falas
    const dadoEscrito = !!op.dado?.dano && new RegExp(`HP\\s*[-−–]\\s*${op.dado.dano}\\b|[-−–]\\s*${op.dado.dano}\\s*HP`, 'i').test(cru.replace(/^\s*\[Scene:.*$/gim, ''));   // na linha de cena não conta: "HP -281 (Critical)"
    const m0 = op.B ? { B: op.B, tabela, semente: op.semente || '', visto: (b) => op.presas?.find(p => p.id === b.nome)?.lv ?? op.visto?.(b), ultimo: null, daSerie: op.presas?.length ? [op.alvo?.id, ...op.presas.map(p => p.id)].reduce((t, id) => { for (const [n, r] of Object.entries(op.B.porNome.get(id)?.skills || {})) if (!t[n] || RANKS.indexOf(r) > RANKS.indexOf(t[n])) t[n] = r; return t; }, {}) : null, get bichos() { return e.bichos; } } : null; const morreu = [];
    let cena = null; let expTotal = 0; let danoHp = 0; let gastoMp = 0; let mpOutras = 0; let hpExato = null; let mpExato = null;
    const ehJogador = (cab) => { const n = limpo(cab).split(/\s+[-–(|]\s*|,/)[0]; return !n ? null : mesmaPessoa(n, jogador) || /^(you|your status|player)$/i.test(n) || /reincarnator/i.test(cab); };
    const sys = (t) => `**[System] ${t.replace(/\*\*/g, '').trim()}**`;

    const tirarIntro = () => {
        while (saida.length && INTRO_STATUS.test(tirarAstericos(saida.at(-1)))) saida.pop();
        if (saida.length && !/^\*\*\[System\]/.test(saida.at(-1))) {
            const t = saida.at(-1).replace(/(^|[.!?…]["”]?)\s*[^.!?…"“”\n]*\bstatus\b[^.!?…"“”\n]*:\s*$/i, '$1').trim();
            if (t) saida[saida.length - 1] = t; else saida.pop();
        }
    };
    let mostrarFicha = /\b(status|stats|ficha|character sheet)\b/i.test((op.msgUsuario || '').replace(/OOC.*/is, '')) || e.provisorio > 0;
    const janelaDoJogador = (linhas) => {
        tirarIntro();
        if (!saida.includes('@FICHA@')) saida.push('@FICHA@');
        if (e.provisorio > 0) {   // começo do jogo: a primeira janela que o modelo escreve define a ficha
            const o = lerJanela(linhas.join('\n'));
            if (o.hpMax) { o.hp = o.hpMax; o.mp = o.mpMax ?? e.mp; if (e.lv > 1 || e.skills.length) delete o.skills; aplicarJanela(e, o, tabela); e.provisorio = 0; }
        }
    };

    let ofereceu = false;   // a linha anterior do Sistema ofereceu uma missão: o "Reward:" seguinte é promessa, não pagamento
    let orfa = false;   // a linha do Sistema que o próximo parágrafo comentaria foi cortada
    let longe = false; let fora = 0; let mexeuDinheiro = false;
    if (m0) m0.morreAqui = (nome) => new RegExp(`\\[System\\][^\\n]*\\b${nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b[^\\n]*\\b(?:killed|slain|defeated|destroyed)\\b`, 'i').test(cru);
    if (m0 && e.luta && /\(\s*OOC\b[^)]*\b(?:skip|later|ahead|pass(?:es|ed)?|days?|weeks?|months?)\b/i.test(op.msgUsuario || '') && !new RegExp(`\\b${e.luta.id.toLowerCase().split(' ').at(-1).replace(/[^a-z]/g, '')}`, 'i').test(op.msgUsuario)) { e.luta = null; anterior.luta = null; }   // dias passaram: a luta ficou para trás
    if (m0) naHora(blocos);
    arrumarFusao();
    for (const b of blocos) {
        if (b.tipo === 'cena') { cena = b.linhas[0]; continue; }
        // "Clue found: ...", "Dessa is ill": com etiqueta e conclusão, o Sistema entrega o que era para o jogador perceber
        if (b.tipo === 'sistema') {
            // "Encountered: Horned rabbit (Lv 4). First sign: ...": é a janela de sempre
            b.linhas = b.linhas.map(l => l.replace(/^(\W*)(?:(?:boss |new |enemy )?encounter(?:ed)?|boss(?: room| fight| battle)?|enemy|hostile)\s*:\s*([A-Z][^.(]{2,40}\(Lv\.? ?\d+\)).*$/i, '$1Detected: $2'));
            // "Detected: Giant Ant (Lv 2). Skills: ... First sign: a line of leaves": o sinal veio da nota secreta, e a história já o mostra
            b.linhas = b.linhas.map(l => l.replace(/(?<=\S)\s*[;|,–—-]?\s*\bfirst signs?\s*:.*$/i, '')).filter(l => !/^\W*first signs?\s*:/i.test(l));
            // "Encounter: Severed Hand (F). HP 30. Skills: ...": sem nível, o rank vira nível perto do dele
            b.linhas = b.linhas.map(l => l.replace(new RegExp(`^(\\W*)(?:New )?(?:Encounter(?:ed)?|Detected)\\s*:\\s*([A-Z][^.(:|]{2,40}?)\\s*\\((?:Rank )?(${RK})\\)(?=\\W|$)`, 'i'), (t, ini, nome, r) => op.B && !/\bLv\.?\s*\d/i.test(l) ? `${ini}Detected: ${nome} (Lv ${C.nivelDoRank(r.toUpperCase(), e.lv, nome)})` : t));
            // "**[System] Forest Wolf (Lv 5)**" + HP e Skills, sem "Detected": é inimigo do mesmo jeito
            const nua = op.B && b.linhas[0]?.match(/^\W*([A-Z][^.(:|–]{2,40}?)\s*\(Lv\.? ?\d+\)\W*$/);
            if (nua && !ehJogador(nua[1]) && !e.com.some(n => mesmaPessoa(n, nua[1])) && !e.npcs[nua[1]] && !/\b(?:Class|Race)\b/i.test(b.linhas.join(' ')) && (C.achar(nua[1], op.B).some(x => x.b.corpo !== 'humano') || /\bHP\b/.test(b.linhas.slice(1).join(' ')) && /\bSkills?\b/i.test(b.linhas.slice(1).join(' ')))) b.linhas[0] = b.linhas[0].replace(nua[1], `Detected: ${nua[1]}`);
            // "Skill used: Web Shot (F). Failed." pela terceira vez na mesma resposta: a primeira já disse
            b.linhas = b.linhas.filter(l => { const u = l.match(/^\W*(?:Skill used\s*:\s*([A-Z][\w' -]+?)|([A-Z][\w' -]+?)\s*\([A-Z+]+\)\s+(?:fail\w*|ends|used|active|resist\w*))(?=\s*(?:[.(:]|$|\b(?:again|on)\b))/i); if (!u) return true; const k = chaveNome(u[1] || u[2]); if (usos.has(k)) return false; usos.add(k); return true; });
            // "Forest spider (x2) dead. +68 (136) total? No. 34x2=68. Wait...": a conta em voz alta sai, o fato fica
            b.linhas = b.linhas.map(l => (RASCUNHO.test(l) ? (l.match(/^.*?[a-z)][.!](?=\s|$)/)?.[0] || '').replace(/\s*\(?\s*\b(?:wait|let me)\b.*$/i, '') : l)).filter(l => /\w/.test(l));
            // "Pack leader killed. +55 EXP. (EXP 128/100 -> Level up!)" e "SKILL ACQUIRE! X (E)": a linha boa não some por causa do rabo nem da grafia
            b.linhas = b.linhas.map(l => l.replace(/([+\-−])\s+(?=\d+\s*(?:EXP|XP|HP|MP|gold|silver|copper)\b)/gi, '$1').replace(/([([])\s*(?:(?:total|current|now|new)\s*:?\s*)+(?=(?:EXP|XP)\b|\d+\s*\/\s*\d+\s*(?:EXP|XP)\b)/gi, '$1').replace(/\s*[([]\s*(?:EXP|XP)?\s*:?\s*\d+\s*\/\s*\d+[^)\]\n]*\blevel(?:ed)?[ -]?up\b[^)\]\n]*[)\]]/gi, '').replace(/\b(SKILLS?) (?:(?!ACQUIRED\b)(?:ACQ|AQU|ACU|AQC|ACK)[A-Z]{0,9}|STEAL|STOLE|GAIN|LEARN|OBTAIN)\b/i, '$1 ACQUIRED'));
            // machucado com letra de rank não é skill: "Condition gained: Bleeding (F)", "SKILL ACQUIRED! Bleeding (F)"
            b.linhas = b.linhas.map(l => MAL.test(l) ? l.replace(MAL, (_t, n) => `Condition gained: ${n}`).replace(/^(Condition gained: \w+).*$/, '$1.') : l).filter(l => !new RegExp(`^\\W*(?:${NOMES_MAL})\\s*\\((?:${RK})\\)\\s*:`, 'i').test(l));
            const deQuem = donos?.paciente(b.linhas[0]); if (!deQuem || deQuem.dele || deQuem.causa) for (const l of b.linhas) { const h = l.match(/^\W*(?:Current )?HP:? *(\d+) *\/ *(\d+)\W*$/i); if (h && +h[2] === anterior.hpMax) hpExato = +h[1]; }
            const todas = b.linhas; b.linhas = todas.filter(l => !ENTREGA.test(l) && !PALPITE.test(l) && !soEnfeite(l)).map(semSegredo).filter(l => /\w/.test(l));
            for (const l of todas) { const p = ENTREGA.test(l) && achadoDaPista(l, saida); if (p) saida.push(p); }
            if (!b.linhas.length) continue;
        }
        if (b.tipo === 'prosa') {
            ofereceu = false;
            // "---" e um "enquanto isso" em itálico: o que o jogador não vê, e às vezes o segredo de alguém
            if (/^\s*(?:-{3,}|\*{3,}|_{3,}|\* \* \*)\s*$/.test(b.linhas[0])) { longe = true; continue; }
            if (longe && /^\s*[*_][^*_].*[*_]\s*$/s.test(b.linhas[0]) && !/\byou\b/i.test(b.linhas[0].replace(/["“][^"”]*["”]/g, ''))) continue;
            const semFala = b.linhas[0].replace(/["“][^"”]*["”]/g, ' ');   // "Meanwhile, two miles away...": o que ele não vê sai, até a cena voltar para ele
            if (!jaMorreu && /^\W*(?:meanwhile|elsewhere|(?:some |a few |two |three |\w+ )?(?:miles|leagues|streets) away|far (?:away|from here)|across (?:town|the city|the forest))\b/i.test(semFala) && !/\b(?:you|your)\b/i.test(semFala)) { fora = 4; continue; }
            if (fora > 0) { if (/\b(?:you|your)\b/i.test(semFala) || /^\W*back (?:in|at|inside|on)\b/i.test(semFala)) fora = 0; else { fora--; continue; } }
            longe = false;
            if (orfa) { orfa = false; if (/^\W*(?:the|a) (?:prompt|message|window|notification|words?|text|quest|letters?)\b[^.]{0,60}\b(?:appears?|flash\w*|flickers?|fades?|hangs?|lingers?|glows?|blinks?|hovers?)\b/i.test(b.linhas[0])) continue; }   // falava da linha que saiu
            if (/^[\s*_]*[([]?\s*(?:(?:game master|gm|author|narrator|system)?['’]?s? ?note|ooc|p\.?s\.?)\s*:|\b(?:the player (?:can|may|decides?)|let the player|as the (?:GM|Game Master|narrator))\b/i.test(b.linhas[0]) && !/["“]/.test(b.linhas[0])) continue;   // recado do modelo para si mesmo
            if (/^\W*(?:roll|dice|check|dc)\b\s*[:=].*\d/i.test(b.linhas[0])) continue;   // dado inventado pelo modelo: quem joga é o código
            if (/^\s*\*{1,2}(?:[A-Z]{3,}(?:[ .!…-]+[A-Z]{2,})*|([A-Z][a-z]{2,10})(?:[ .!…-]+\1)*)[.!…]*\*{1,2}\s*$/i.test(b.linhas[0]) && (/[A-Z]{3}/.test(b.linhas[0]) || !/\s/.test(b.linhas[0].trim()))) continue;   // "*CRACK.*" sozinho num parágrafo
            if (op.pegarSempre && /^\W*do you (?:wish|want) to (?:steal|take|absorb)\b/i.test(b.linhas[0])) continue;
            // "*You have 5 points to allocate.*", "*Ability: spits silk up to 5 meters*": regra inventada fora da janela do Sistema
            if (/^[\s*_]*(?:you (?:now )?have )?\d+ (?:unspent |stat |free |attribute )*points? to (?:allocate|spend|distribute|assign)|^[\s*_]*(?:ability|effect|skill effect|description|cost|cooldown|stats?)\s*:/i.test(b.linhas[0]) && !/["“]/.test(b.linhas[0])) continue;
            // "What do you do?" no meio da resposta (o modelo ia parar ali e continuou): sobra
            if (/^\W*what (?:do|will|would) you (?:do|like to do)(?: next| now)?\?\W*$/i.test(b.linhas[0]) && blocos.slice(blocos.indexOf(b) + 1).some(x => x.tipo === 'prosa')) continue;
            b.linhas[0] = b.linhas[0].replace(/\*\*([^*\n]{1,60})\*\*/g, '$1');   // nome em negrito no meio da história: negrito é só do Sistema
            if (b.colado && saida.length) saida[saida.length - 1] += '\n' + b.linhas[0]; else saida.push(b.linhas[0]);
            continue;
        }
        if (b.tipo === 'cabecalho') { saida.push(`**${b.linhas[0]}**`); continue; }
        if (b.tipo === 'janela') {
            const dono = ehJogador(b.linhas[0]);
            if (dono || dono === null) { janelaDoJogador(b.linhas.slice(1)); continue; }
            saida.push(janelaNpc(e, b.linhas));
            continue;
        }
        // ---- bloco [System]
        if (m0 && donos.ganhoDeOutro(b.linhas[0]) && !b.linhas.some(l => RE_MORTE.test(l))) { saida.push(b.linhas.map(l => sys(l)).join('\n')); continue; }   // "Sela received 5 silver", "Mira used Quick Shot. MP -10": a janela fica, a ficha dele não muda
        if (m0) {
            const sk = b.linhas[0].match(/^Skill lost: (.+?)\.?$/); if (sk && e.skills.some(s => s.nome === sk[1])) { e.skills = e.skills.filter(s => s.nome !== sk[1]); saida.push(sys(b.linhas[0])); continue; }
            const cr = b.linhas[0].match(/^(HP|MP) (?:\+(\d+)|fully restored)\.$/);
            if (cr) {   // cura: o número do modelo vale até 60% do total; mais que isso, só quando ele diz que encheu
                const max = cr[1] === 'HP' ? e.hpMax : e.mpMax; const n = cr[2] ? Math.min(+cr[2], Math.round(max * 0.6)) : max; if (cura[cr[1]] && String(saida.at(-1)).includes(`${cr[1]} +${n}.`)) continue;
                cura[cr[1]] += n; saida.push(sys(cr[2] ? `${cr[1]} +${n}.` : b.linhas[0])); continue;
            }
            const ent = b.linhas[0].match(/^(.+) has joined the party\.$/); if (ent) { entraram.push(ent[1]); saida.push(sys(b.linhas[0])); continue; }
            const cl = b.linhas[0].match(/^Class acquired: (.+)\.$/); if (cl) { if (chaveNome(e.classe) !== chaveNome(cl[1])) e.classeLv = Math.max(10, e.lv); e.classe = cl[1]; const p = pontosDaClasse(e.classe, Math.max(10, e.lv), e.classeLv); saida.push(sys(`${b.linhas[0]}${p ? ` ${4 + p} free points at every level${e.lv < 10 ? ', from Lv 10 on' : ''}.` : ''}`)); continue; }
            const foi = b.linhas[0].match(/^(.+) has left the party\.$/); if (foi) { foramEmbora.push(foi[1]); saida.push(sys(b.linhas[0])); continue; }
            if (/\bpermanent/i.test(b.linhas[0])) {   // o que se perde de vez sai da ficha, no máximo três pontos por vez
                const DE = { strength: 'STR', agility: 'AGI', intelligence: 'INT', vitality: 'VIT', magic: 'MAG' }; let tirou = false;
                for (const x of b.linhas[0].matchAll(/\b(max(?:imum)? HP|STR|AGI|INT|VIT|MAG|strength|agility|intelligence|vitality|magic)\s*:?\s*(?:[-−–]\s*(\d+)|(\d+)\s*(?:→|->|to)\s*(\d+))/gi)) {
                    const n = +(x[2] || x[3] - x[4]); if (!(n > 0)) continue; tirou = true;
                    if (/HP/i.test(x[1])) { e.hpMax = Math.max(20, e.hpMax - Math.min(n, Math.round(e.hpMax * 0.2))); e.hp = Math.min(e.hp, e.hpMax); } else { const s = DE[x[1].toLowerCase()] || x[1].toUpperCase(); e[s] = Math.max(1, e[s] - Math.min(3, n)); }
                }
                if (tirou) { saida.push(sys(b.linhas[0])); continue; }
            }
        }
        if (m0 && b.linhas.some(l => RE_MINHA_MORTE.test(l))) { disseQueMorri = true; b.linhas = b.linhas.filter(l => !RE_MINHA_MORTE.test(l)); if (!b.linhas.length) continue; }   // quem anuncia a morte dele é o código, no fim
        if (m0) {   // morreu alguém que ele conhece: não é abate dele, a não ser que ele tenha atacado a pessoa
            const nomes = [...new Set([...(anterior.com || []), ...e.com, ...Object.keys(e.npcs)])]; const quem = b.linhas.map(l => pessoaMorta(l, nomes)).find(Boolean);
            if (quem) {
                mortosAgora.push(quem); const p = primeiro(quem);
                const foiEle = e.luta && mesmaPessoa(e.luta.id, quem) || new RegExp(`\\b(?:kill|attack|stab|strike|hit|slash|shoot|murder|execute|finish|choke|strangle|cut|push|shove|poison|fight|ambush)\\w*\\b[^.!?\\n]{0,40}\\b${p}\\b`, 'i').test(String(op.msgUsuario || '').replace(/["“][^"”]*["”]/g, ' '));
                if (!foiEle) { b.linhas = b.linhas.map(l => (pessoaMorta(l, nomes) ? l.replace(/[.\s]*[+(]?\s*\+?\s*\d+\s*(?:EXP|XP)\b[^.]*\.?/gi, '.') : l)); saida.push(b.linhas.map(l => sys(l)).join('\n')); continue; }
            }
            for (const l of b.linhas) if (/\b(?:revived|resurrected|brought back (?:to life|from the dead)|returns? from the dead)\b/i.test(l)) e.mortos = (e.mortos || []).filter(x => !citado(x.n, l));
        }
        // a mãe que ele acabou de matar não volta sozinha, e quem saiu para caçar bicho pequeno não topa com um chefe que o motor não sorteou
        if (m0 && !anterior.luta && !op.covil?.sai && /^(?:Detected|Scan|Appraisal|Target|Enemy|New enemy|Hostile|(?:An? |The )?[A-Z][\w'’ -]{2,40} (?:is approaching|approaches|appears|emerges|awakens))\b/i.test(b.linhas[0])) {
            const z = C.achar(b.linhas[0].split(/\||\bSkills?\s*:/i)[0], m0.B)[0]?.b; const pediu = z && C.achar(op.msgUsuario || '', m0.B).some(x => x.b === z) && !(e.chefes || {})[z.nome];
            if (z && CH.ehChefe(z.porte) && !pediu && !(op.oferta || []).some(o => o.n === z.nome) && ((e.chefes || {})[z.nome] || op.alvo || C.cacaMiuda(op.msgUsuario))) continue;
        }
        if (m0 && /^(?:Detected|Scan|Appraisal|Target|Enemy|New enemy|Hostile)\b/i.test(b.linhas[0])) { b.linhas = C.corrigirDetectado(e, b.linhas, m0); explicacoes(cru, e.bichos, tabela); }
        if (m0) { b.linhas = limparHp(b.linhas); if (!b.linhas.length) continue; }
        const [topo, ...resto] = b.linhas;
        if (EH_ERRO.test(topo)) continue;
        // janela do jogador dentro do bloco ("Status reminder:" + campos)
        if (INTRO_STATUS.test(topo) || /^(?:your )?(?:current )?status\b/i.test(topo) || (ehJogador(topo) && resto.some(l => /\bHP\b/.test(l)))) {
            if (resto.length || INTRO_STATUS.test(topo) || /\bHP\b/.test(topo)) { janelaDoJogador([topo, ...resto]); continue; }
        }
        if (/^your (?:current )?skills\b/i.test(topo) || (/^current skills\b/i.test(topo))) continue;   // lista de skills do jogador: está na barra
        // janela de NPC anunciada pelo System: "Mira Thornwood - Human - Ranger" + campos
        if (/^[A-Z][\w'’]+(?: [A-Z][\w'’]+)?\s*[-–(]/.test(topo) && resto.some(l => /\bHP\b/.test(l)) && !/^Detected/i.test(topo)) { saida.push(janelaNpc(e, b.linhas)); continue; }

        const eventos = lerEventos(topo, resto);
        saida.push(...eventos);
    }

    function janelaNpc(est, linhas) {
        const cab = limpo(linhas[0]); const nome = cab.split(/\s+[-–(|]\s*/)[0];
        const corpo = linhas.slice(1).map(limparInterrogacoes).filter(l => l.trim());
        const guardada = est.npcs[nome];
        const o = lerJanela(corpo.join('\n'));
        if (guardada && (!o.lv || o.lv === guardada.lv)) return [`**${cab}**`, ...guardada.linhas].join('\n');
        if (o.lv) {
            est.npcs[nome] = { lv: o.lv, linhas: corpo.slice(0, 6) };
            const nomes = Object.keys(est.npcs); if (nomes.length > 40) delete est.npcs[nomes[0]];
        }
        return [`**${cab}**`, ...corpo].join('\n');
    }

    function lerEventos(topo, resto) {
        const out = []; const junto = [topo, ...resto];
        const bullets = resto.filter(l => l.trim());
        let txt = topo;
        if (ofereceu && /^\W*Rewards?\s*[:\-–]/i.test(topo) && !/\b(?:received|obtained|claimed|granted|paid)\b/i.test(topo)) { ofereceu = false; return [sys(topo.replace(/^\W*Rewards?\s*[:\-–]\s*/i, 'Reward when it is done: ').replace(/\s*\(?\s*(?:EXP|XP)\s*:?\s*\d+\s*\/\s*\d+\s*\)?\.?/gi, '').replace(/\+\s*(?=\d)/g, ''))]; }
        // --- missões
        const q = topo.match(/^(?:New )?(?:Daily |Side |Main |Hidden )?Quest\s*(accepted|available|received|started|triggered|issued|assigned|given|gained|added|unlocked|updated?|progress|complete[d]?|failed|new)?\s*[:\-–]\s*(.+)$/i) || topo.match(/^(New) quest\s*(?:available|accepted)?\s*[:\-–]\s*(.+)$/i) || topo.match(/^Current quest\s*()[:\-–]\s*(.+)$/i);
        if (q) {
            const nome = nomeMissao(q[2].split(/\.\s|\s[-–]\s|\bReward\b/i)[0]); const verbo = (q[1] || '').toLowerCase();
            const obj = junto.map(l => l.match(/(?:objective|\bconditions?|\bgoal)\s*:\s*([^|]+)/i)?.[1]).find(Boolean);
            let m = e.missoes.find(x => parecidas(x.nome, nome));
            if (!m && /^(?:updated?|progress)$/.test(verbo)) {   // "Quest updated" de uma missão que ele nunca recebeu: se a história acabou de falar disso, é nova; senão veio do nada
                const dito = saida.filter(p => !/^\*\*\[System\]|^@/.test(p)).join('\n').toLowerCase(); const pal = (nome.toLowerCase().match(/[a-zà-ú]{4,}/g) || []).filter(w => !/^(?:the|with|from|into|quest|what|that|this)$/.test(w));
                if (!pal.length || !pal.every(w => dito.includes(w.slice(0, Math.max(4, w.length - 2))))) { orfa = true; return []; }
                txt = txt.replace(/\bQuest\s*(?:updated?|progress)/i, 'New quest');
            }
            ofereceu = !/complete|failed/.test(verbo);
            const promessa = lerDinheiro(junto.map(l => l.match(/\b(?:rewards?|pays?|payment|bounty)\b\s*[:\-–]?\s*(.*)$/i)?.[1]).find(Boolean) || '');
            if (/complete/.test(verbo)) {
                if (m) m.feita = true;
                // paga o que está escrito na linha; se ele já sabia o preço, o preço combinado é o que vale
                const n = lerDinheiro(topo); if (n && m0) { const vale = m?.paga && n > m.paga * 3 ? m.paga : n; if (vale !== n) txt = txt.replace(/\d[\d,]*\s*(?:gold|silver|copper)(?:(?:\s*,\s*|\s+and\s+)\d[\d,]*\s*(?:gold|silver|copper))*/i, dinheiro(vale)); if (!pagas.includes(vale)) { e.cobre += vale; pagas.push(vale); } mexeuDinheiro = true; }
            }
            else if (/failed/.test(verbo)) e.missoes = e.missoes.filter(x => x !== m);
            else if (!/available/.test(verbo) || m) {
                if (!m) { m = { nome, obj: '', feita: false }; e.missoes.push(m); }
                if (promessa) m.paga = promessa;
                if (obj) m.obj = nomeMissao(obj).slice(0, 140);
            }
            e.missoes = e.missoes.filter(x => !x.feita).concat(e.missoes.filter(x => x.feita).slice(-5)).slice(-14);
        }
        // --- título
        const t = topo.match(/\btitles?\s*(?:acquired|earned|gained|unlocked|obtained)\s*[:\-–]?\s*["“]?([^"”(.:]+)/i) || topo.match(/^New title\s*[:\-–]\s*["“]?([^"”(.:]+)/i);
        if (t) { const nome = limpo(t[1]).replace(/[\s!.\])]+$/, ''); if (nome && !e.titulos.some(x => chaveNome(x) === chaveNome(nome))) e.titulos.push(nome); }
        // --- subida de nível anunciada pelo modelo: só vale se faltava pouco; a janela certa é escrita pelo código
        if (/\blevel(?:ed)?[ -]?up\b|\b(?:reached|now) (?:lv|level)\b|\b(?:lv\.?|level)\s*\d+\s*(?:→|->|=>|to)\s*(?:lv\.?|level)?\s*\d+/i.test(topo) && !/mira|her |his |skill/i.test(topo)) {
            if (e.exp + expTotal >= precisa(e.lv) * 0.85) expTotal = Math.max(expTotal, precisa(e.lv) - e.exp);
            const x = expDaLinha(topo); if (x) expTotal += x;
            const ditos = [...topo.matchAll(/(?:lv\.?|level)\s*(\d+)/gi)].map(m => +m[1]); if (ditos.length) nivelDito = Math.max(nivelDito, ...ditos);
            return [];
        }
        // "Bioluminescence (F) merged into Bioluminescence (E).": é a mesma skill somando, e isso já foi contado
        const mesma = topo.match(new RegExp(`^(.+?)\\s*\\(${RK}\\) (?:has |was |is )?(?:been )?(?:merged|absorbed|fused|folded) into (.+?)\\s*\\(${RK}\\)\\W*$`, 'i'));
        if (mesma && chaveNome(mesma[1]) === chaveNome(mesma[mesma.length > 4 ? 3 : 2])) return [];
        // "Web Shot (E) progress: 1/24. (Current rank: F)": conta inventada; a certa é do código
        if (new RegExp(`^[A-Z][\\w' -]+?\\s*(?:\\(${RK}\\))?\\s*(?:progress|proficiency|mastery|skill experience|usage)\\b[^.]*\\d+\\s*(?:/\\s*\\d+|%)`).test(topo) && e.skills.some(k => topo.toLowerCase().startsWith(k.nome.toLowerCase()))) return [];
        // --- fusão
        const f = topo.match(new RegExp(`\\b(?:fusion|fused|fuse|merged?)\\b(?:[^:!→]*?[:!])?\\s*(?:(?:complete[d]?|success\\w*|of)\\b\\W*)?(.+?)\\s*(?:→|->|=>|=|\\binto\\b)\\s*([A-Z][\\w' -]+?)\\s*\\(${RK}\\)`, 'i'));
        if (f) {
            const partes = f[1].split(/\s*(?:\+|,|&|\band\b|\bwith\b)\s*/).map(p => limpo(p).replace(/\(.*?\)/g, '').replace(/^(?:skills?|complete[d]?)\W*/i, '').trim()).filter(Boolean);
            const antes = e.skills.length; const usados = [];
            for (const p of partes) { const c = nomeCerto(p, e.skills.map(s => s.nome)); usados.push(...e.skills.filter(s => s.nome === c)); e.skills = e.skills.filter(s => s.nome !== c); }
            const fim = nomeCerto(f[2], [...usados.map(k => k.nome), ...Object.keys(tabela)]); const percebem = usados.length > 1 && usados.every(k => SE.artesDe(k, tabela).length); const defende = usados.length > 1 && usados.every(k => RS.artesDe(k, tabela).length); const tipos = percebem ? [...new Set(usados.flatMap(k => SE.artesDe(k, tabela)))] : defende ? [...new Set(usados.flatMap(k => RS.artesDe(k, tabela)))] : [...new Set(usados.flatMap(k => EF.tiposDaSkill(k, tabela)))].filter(t => EF.TIPOS_VENENO.includes(t) || t === 'web' || EF.ehArte(t) || EF.ehSombra(t));
            // juntar um veneno à Poison Maker: ela continua a mesma e aprende
            const mesma = usados.find(k => k.nome === fim);
            if (mesma && usados.length > 1) {
                e.skills.push(mesma); const de = mesma.rank; const novos = tipos.filter(t => !EF.tiposDaSkill(mesma, tabela).includes(t)); if (tipos.length && (EF.faz(mesma, tabela) || mesma.tipos)) mesma.tipos = [...new Set([...EF.tiposDaSkill(mesma, tabela), ...tipos])];
                if (EF.FAMILIAS.includes(EF.faz(mesma, tabela))) { mesma.tipos = EF.tiposDaSkill(mesma, tabela).filter(t => !novos.includes(t)); for (const k of usados) if (k !== mesma) EF.alimentar(mesma, k, 1 + Math.floor((k.prog || 0) / PONTOS_COPIA), tabela, somar); }
                else for (const k of usados) if (k !== mesma) for (let i = 0; i < 1 + Math.floor((k.prog || 0) / PONTOS_COPIA); i++) umaCopia(mesma, k.rank);
                return [sys(`SKILL FUSION! ${partes.join(' + ')} → ${textoSkill(mesma, tabela)}${novos.length ? `. New: ${EF.nomesDosTipos(novos)}` : ''}${mesma.rank !== de ? ` (rank up from ${de})` : ''}`)];
            }
            const fabrica = usados.filter(k => EF.faz(k, tabela)); const venenos = tipos.filter(t => t !== 'web' && !EF.ehArte(t) && !EF.ehSombra(t) && !EF.ehSentido(t) && !EF.ehDefesa(t)); // a que cria não se gasta: a Poison Maker faz a teia venenosa e continua existindo
            if (e.skills.length < antes) {
                e.skills.push(...fabrica);
                const dita = bullets.map(tirarAstericos).join(' ').replace(/^[-•]\s*/, '');
                const desc = dita.length > 8 ? dita : `joins both: ${usados.map(k => efeito(k, tabela).split(/[;:]/).filter(x => !/^\s*\d+ MP/.test(x)).slice(0, 2).join(',').trim().slice(0, 90)).join('; ')}`;   // sem explicação, herda o efeito das duas
                const nv = usados.map(k => RANKS.indexOf(k.rank)).sort((a, b) => b - a);   // duas no mesmo rank rendem um rank a mais; é o único caminho para o S+
                const teto = Math.min(RANKS.length - 1, nv[0] + (nv[1] === nv[0] ? 1 : 0));
                const mudos = e.skills; e.skills = e.skills.filter(k => !EF.faz(k, tabela)); const { s } = ganharSkill(e, f[2], RANKS[teto], 1, tabela, desc); e.skills = [...mudos, ...e.skills.filter(k => !mudos.includes(k))];
                if (tipos.length > 1 || EF.faz(s, tabela) || tipos.some(EF.ehSombra)) s.tipos = [...new Set([...tipos, ...(s.tipos || [])])];
                if (!tabela[s.nome]?.faz && !tipos.includes('web') && (venenos.length >= 3 || venenos.length >= 2 && /\b(?:maker|forge|brew\w*|alchem\w*|craft\w*|factory|lab\w*|master\w*|creat\w*|gland|arsenal)\b/i.test(s.nome))) { s.faz = 'veneno'; if (dita.length <= 8) s.desc = tabela['Poison Maker']?.base || s.desc; }
                // duas artes da mente juntas, com o nome que ele quiser: nasce uma mestra; duas de furtividade também
                if (!tabela[s.nome] && usados.length > 1 && usados.every(k => EF.ingrediente(k.nome, 'sombra', tabela))) { s.faz = 'sombra'; if (dita.length <= 8) s.desc = tabela.Nightwalker?.base || s.desc; }
                if (percebem && !tabela[s.nome]) { s.faz = 'sentido'; if (dita.length <= 8) s.desc = tabela.Argus?.base || s.desc; }   // e dois sentidos
                if (defende && !tabela[s.nome]) { s.faz = 'defesa'; if (dita.length <= 8) s.desc = tabela.Adamant?.base || s.desc; }   // e duas defesas
                if (!s.faz && !tabela[s.nome]?.faz && usados.length > 1 && usados.every(k => MT.artesDe(k, tabela).length)) { s.faz = 'mente'; if (dita.length <= 8) s.desc = tabela['Mind Sovereign']?.base || s.desc; }
                if (EF.FAMILIAS.includes(EF.faz(s, tabela)) && !mudos.includes(s)) {   // nasce no F, com o que cada veneno trouxe; a força de cada um continua a dele
                    Object.assign(s, { rank: 'F', prog: 0, tipos: [] }); usados.filter(k => !fabrica.includes(k)).sort((a, b) => RANKS.indexOf(a.rank) - RANKS.indexOf(b.rank)).forEach((k, i) => EF.alimentar(s, k, 1 + Math.floor((k.prog || 0) / PONTOS_COPIA), tabela, somar, !i));
                    s.tipos.sort((a, b) => tipos.indexOf(a) - tipos.indexOf(b)); const m = metaDoRank(s); return [sys(`SKILL FUSION! ${partes.join(' + ')} → ${textoSkill(s, tabela)}${m ? `. ${s.prog}/${m} to rank ${RANKS[RANKS.indexOf(s.rank) + 1]}` : ''}`)];
                }
                return [sys(`SKILL FUSION! ${partes.join(' + ')} → ${textoSkill(s, tabela)}${fabrica.length ? ` (${fabrica.map(k => k.nome).join(' and ')} stays)` : ''}`)];
            }
        }
        // --- "Poison Bite (E): venom burns for 3 seconds...": o modelo reexplica uma skill com números inventados.
        // Se ela acabou de entrar nesta resposta, a linha sobra; se já era dele, vale o efeito da tabela.
        if (!/^(?:Detected|Scan|Appraisal|Target|Enemy)/i.test(topo) && !RE_GANHA.test(topo) && !/upgrad|evolv|rank(?:ed)? up|→|->|\b(?:HP|EXP|XP)\b/i.test(topo) && new RegExp(`\\(${RK}\\)\\s*:`).test(topo)) {
            const minhas = skillsDaLinha(topo).map(s => e.skills.find(k => k.nome === nomeCerto(s.nome, e.skills.map(k => k.nome))));
            if (minhas.length && minhas.every(Boolean)) {
                const velhas = minhas.filter(k => !ganhas.some(g => g.startsWith(k.nome + ' ')));
                return velhas.length ? [velhas.map(k => sys(textoSkill(k, tabela))).join('\n')] : [];
            }
        }
        // --- skills ganhas
        const deNpc = /^(?:Detected|Scan|Appraisal|Skills visible|Target|Enemy)/i.test(topo);
        const linhaSkill = !deNpc && (/\bskills?\b/i.test(topo) || !/^(?:new )?(?:items?|loot|equipment|conditions?|status|debuffs?|found|obtained|received|rewards?|materials?|quest)\b/i.test(topo)) && (/\bskills?\b/i.test(topo) || RE_GANHA.test(topo)) && ((RE_GANHA.test(topo) && !RE_OFERTA.test(topo)) || (op.pegarSempre && matou && RE_OFERTA.test(topo) && !/\bkill (?:these|them|it)\b|at least|\d+\/\d+/i.test(topo)) || /upgrad|evolv|rank(?:ed)? up/i.test(topo));
        // "Skill stolen: Echo Call" sem nenhum abate nesta resposta nem na anterior: Thief só tira de quem morreu
        const golpeou = /\b(?:you|your (?:\w+ )?(?:knife|blade|dagger|sword|spear|axe|arrow|stone|fist|horn))\b[^.!?]{0,40}\b(?:driv|stab|slash|cut|strik|sink|sank|thrust|plung|crush|slit|swing|hit|smash|stomp|kick|punch|bit|shoot|shot|impal|behead)\w*/i.test(prosa) && /\b(?:drops|falls|collapses|crumples|dies|dead|lifeless|goes (?:still|limp))\b/i.test(prosa);   // "You drive the knife into his neck and he drops."
        if (linhaSkill && m0 && op.pegarSempre && op.msgUsuario && !abateu && !golpeou && !morreu.length && !anterior.abatidos && skillsDaLinha(topo).length
            && !/\b(?:skill|system|learn|teach|train|practi[cs]|study|lesson|scroll|book|tome|fuse|fusion|merge|absorb|steal|kill|eat|drink|pray|pact|altar|touch|devour|bite)\w*/i.test(op.msgUsuario || '') && !/\b(?:taught|scroll|tome|reward|title|fusion|fused|blessing|pact|→|->)\b/i.test(topo) && !/\b(?:teach\w*|taught|lesson|scroll|tome|blessing|pact)\b/i.test(prosa)
            && !(e.luta && C.mortoNaProsa(prosa, e.luta, m0)) && !(anterior.luta && C.mortoNaProsa(prosa, anterior.luta, m0))) return [];
        // viu alguém apanhar e "ganhou" Intimidate: skill vem de abate, fusão, treino ou pedido dele
        if (linhaSkill && m0 && op.pegarSempre && !matou && !e.luta && !anterior.luta && skillsDaLinha(topo).some(k => !e.skills.some(y => chaveNome(y.nome) === chaveNome(k.nome)))
            && !C.lutou(prosa, op.msgUsuario) && !/\b(?:skill|system|learn|teach|train|practi[cs]|study|lesson|scroll|book|tome|fuse|fusion|merge|absorb|steal|kill)\w*/i.test(op.msgUsuario || '') && !/\b(?:taught|scroll|tome|reward|title|fusion|fused)\b/i.test(topo)) return [];
        if (linhaSkill && m0 && op.pegarSempre && !matou && (anterior.luta || e.luta) && skillsDaLinha(topo).length && !/stolen|steal|plunder|absorb|fus|merg|rank up|→|->/i.test(topo) && /\b(?:learn|gain|acquir|obtain|unlock)\w*/i.test(topo) && skillsDaLinha(topo).every(k => !e.skills.some(y => chaveNome(y.nome) === chaveNome(k.nome)))
            && !(anterior.luta && C.mortoNaProsa(prosa, anterior.luta, m0)) && !morreu.length && !/\b(?:skill|system|learn|teach|train|practi[cs]|study|lesson|scroll|book|tome|fuse|fusion|merge|absorb|steal|kill|eat|drink|pray|pact|altar|touch)\w*/i.test(op.msgUsuario || '') && !/\b(?:teach\w*|taught|scroll|tome|lesson|blessing|pact|altar|shrine|corpse|kills?|killed|dead|dies|lifeless|stops moving)\b/i.test(`${topo} ${prosa}`)) return [];
        if (linhaSkill) {
            const vistas = new Map();
            // "Skills available for theft:" traz as skills nos itens de baixo
            const fontes = skillsDaLinha(topo).length ? [topo] : junto;
            for (const l of fontes) for (const s of skillsDaLinha(l)) if (!vistas.has(chaveNome(s.nome))) vistas.set(chaveNome(s.nome), s);
            if (vistas.size) {
                let x = expDaLinha(topo); const linhas = []; let repetida = false;
                if (x && m0) x = C.expCerta(topo, x, e, m0, true);
                if (x) { expTotal += x; linhas.push(`${topo.split(/[.!]\s/)[0].replace(/\W*(?:\+\s*\d+\s*)?(?:EXP|XP)\b.*$/i, '').trim()}. +${x} EXP.`); }
                // "SKILL ACQUIRED! Beast Command (E): command one beast for an hour; 15 MP.": a explicação da skill inventada vem na mesma linha
                const naLinha = vistas.size === 1 ? (topo.match(new RegExp(`\\((?:Rank )?(?:${RK})\\)\\s*[:–—-]\\s*(.{9,})$`)) || [])[2] || '' : ''; const explica = /\d+\s*\/\s*\d+|\bEXP\b|\bnow at\b/i.test(naLinha) ? '' : naLinha.replace(/[.\s]+$/, '');
                const desc = explica || bullets.map(tirarAstericos).map(l => l.replace(/^[-•]\s*/, '')).filter(l => !/^(note|limit: none)/i.test(l)).join('; ');
                for (const s of vistas.values()) {
                    if (e.unica && chaveNome(e.unica).startsWith(chaveNome(s.nome))) continue;
                    if (s.rank === 'EX' && e.unica && m0 && tabela[nomeCerto(s.nome, Object.keys(tabela))]?.unica) s.rank = C.rankDoRoubo(nomeCerto(s.nome, Object.keys(tabela)), 'A', topo, e, m0);   // a Unique Skill de outro renascido, passada pela morte: deixa de ser EX
                    if (s.rank === 'EX') { if (!e.unica) { e.unica = `${s.nome} (${s.rank})`; e.unicaTexto = desc; } linhas.push(topo, ...bullets.map(l => l.startsWith('-') ? l : '- ' + l)); break; }
                    if (s.para) {   // "Bioluminescence (F → E)": o rank vem da conta, não do anúncio
                        const nome = nomeCerto(s.nome, [...e.skills.map(k => k.nome), ...Object.keys(tabela)]);
                        const k = e.skills.find(y => y.nome === nome);
                        if (!k) { ganharSkill(e, s.nome, s.para, 1, tabela, desc); linhas.push(`SKILL ACQUIRED! ${textoSkill(e.skills.at(-1), tabela)}`); continue; }
                        if (k.subiuAgora) continue;
                        const meta = metaDoRank(k);
                        if (meta && k.prog >= meta * 0.8 && RANKS.indexOf(s.para) > RANKS.indexOf(k.rank)) {
                            const de = k.rank; k.prog = 0; k.rank = RANKS[RANKS.indexOf(k.rank) + 1]; k.subiuAgora = true;
                            linhas.push(`SKILL RANK UP! ${k.nome} (${de} → ${k.rank}): ${efeito(k, tabela)}`);
                        } else if (meta) linhas.push(`${k.nome} (${k.rank}) grows: ${k.prog}/${meta} to rank ${RANKS[RANKS.indexOf(k.rank) + 1]}.`);
                        continue;
                    }
                    const presa = m0 && (C.achar(topo, m0.B)[0]?.b || C.acharMiudo(topo, m0.B) || m0.B.porNome.get((m0.ultimo || e.luta)?.id));
                    const certo = s.nome = nomeInteiro(s.nome, e.skills.map(k => k.nome), tabela, Object.keys(presa?.skills || {}));
                    // o modelo oferece numa resposta e confirma na outra: só conta uma vez
                    if (m0) s.rank = C.rankDoRoubo(certo, s.rank, topo, e, m0);
                    if (!matou && antesGanhas.includes(`${certo} ${s.rank}`)) { repetida = true; continue; }
                    // "SKILL STOLEN: X" e logo depois "New skill acquired: X": a mesma captura dita duas vezes
                    const ja = ganhas.filter(g => g.startsWith(`${certo} `)).length;
                    if (ja && ja >= Math.max(1, morreu.length)) { repetida = true; continue; }
                    ganhas.push(`${certo} ${s.rank}`);
                    const r = ganharSkill(e, s.nome, s.rank, s.vezes, tabela, desc.includes('Reduces') || desc.length > 8 ? desc : '');
                    copias[certo] = { n: (copias[certo]?.n || 0) + (s.vezes || 1), r: s.rank }; if (r.subiu) r.s.subiuAgora = true;
                    linhas.push(...linhasDoGanho(r, s.rank, tabela, s.vezes > 1 ? ` x${s.vezes}` : ''));
                }
                if (!linhas.length && repetida) return [];
                return [linhas.filter(Boolean).map(l => l.startsWith('- ') ? l : sys(l)).join('\n')];
            }
        }
        // --- EXP
        txt = txt.replace(/(\b(?:EXP|XP)) (?:each|apiece|per \w+)\b/gi, '$1');
        let x = junto.reduce((s, l) => s + expDaLinha(l), 0);
        const abate = RE_MORTE.test(topo) && !(morreu.length && /^(?:the |its |his |her )[\w' -]{0,30}?\b(?:body|corpse|carcass|flesh|remains|eyes|husk)\b/i.test(topo));   // "The fox's body hardens as it dies": é o corpo da que já foi contada
        // "Severed Hand killed" com um besouro sorteado que nem apareceu: a morte é da criatura que o modelo escreveu
        if (abate && m0 && !q && e.luta && !C.achar(topo, m0.B).length && !C.acharMiudo(topo, m0.B)) {
            const quem = limpo((topo.match(/^(?:killed|slain|defeated|destroyed)\s*:\s*([^.(,+]{3,40})/i) || topo.match(/^(?:the |a |an )?([^.(,+:]{3,40}?)\s*(?:\([^)]*\)\s*)?(?:has been |was |is )?(?:killed|slain|defeated|destroyed)\b/i) || [])[1] || '');
            const fala = (nome) => new RegExp(`\\b${nome.toLowerCase().split(' ').at(-1).replace(/[^a-z]/g, '')}`, 'i');
            if (/^[A-Z]/.test(quem) && !fala(e.luta.id).test(quem) && !fala(e.luta.id).test(prosa) && fala(quem).test(prosa) && !/\b(?:enemy|target|creature|monster|beast|foe|opponent)\b/i.test(quem)) e.luta = { id: quem, lv: e.luta.lv, porte: 'normal', r: 0, skills: {} };
        }
        if (abate && m0 && !q) { const b = C.achar(topo, m0.B)[0]?.b || C.acharMiudo(topo, m0.B); const id = b?.nome || e.luta?.id; const dito = Number(topo.match(/\bLv\.?\s*(\d+)/i)?.[1]); if (!id && dito) m0.ultimo = { id: '', lv: Math.min(dito, e.lv + 25), porte: 'normal', r: 0 }; if (id) { morreu.push(id); (abates[id] ??= { k: 0 }).k += C.quantos(topo); if (b && outroBicho(topo, b)) abates[id].outro = true; m0.ultimo = e.luta?.id === id ? { ...e.luta } : b ? C.novaLuta(b, m0.visto?.(b) ?? C.nivelDe(b, e, m0.semente), e, m0.semente) : null; } }
        // um matou o outro e ele só assistiu ("Kael killed" numa execução): não ensina nada a ele
        if (abate && m0 && !q && !e.luta && !anterior.luta && !op.presas?.length && !C.lutou(prosa, op.msgUsuario)) { txt = txt.replace(/[.\s]*\+\s*\d+\s*(?:EXP|XP)\b\.?/i, '.'); x = 0; if (morreu.length) { morreu.pop(); m0.ultimo = null; } return /killed|slain|dead|dies/i.test(txt) ? [] : [sys(txt)]; }
        if (m0 && !q && !x && /^\W*(?:(?:new )?(?:area|zone|region)\s*:|(?:area|location|place|region|zone) (?:entered|reached|updated|changed)\b|(?:entered|entering|arrived (?:at|in))\s*:)/i.test(topo) && !/\d+ ?(?:HP|MP|EXP|XP|gold|silver|copper)\b/i.test(topo)) return [];   // entrar num lugar já está na linha de cena; descobrir um fica
        if (m0 && (op.sombra || op.mente || op.oficio) && /^\W*(?:mana|MP)\s*(?:cost|spent|used|consumed)\s*:?\s*\d+\W*$/i.test(topo)) return [];   // a conta da mana já vem na linha do código
        if (x && !q && /\bwitness(?:ed)?\b|\bsurvived (?:the )?(?:night|watch)/i.test(topo) && !C.lutou(prosa, op.msgUsuario)) return [];
        // só assistiu: "Execution completed. +20 EXP." não é façanha dele
        if (x && m0 && !abate && !q && !e.luta && !anterior.luta && !C.lutou(prosa, op.msgUsuario) && /\b(?:execut\w*|death|killing|torture|punish\w*|beheading|hanging|massacre|slaughter|scene|event|spectacle)\b/i.test(topo)) return [];
        // medidor que o jogo não tem ("Mental fortitude -5", "Sanity 40/100")
        if (/^\W*(?:(?:hunger|thirst|fatigue|energy|stress|exhaustion|oxygen|body temperature|reputation)\b(?: level)?\s*:|(?:social )?(?:interaction|conversation|dialogue|encounter) (?:complete[d]?|ended|over|successful)\b)/i.test(topo) && !/\bEXP\b/i.test(topo) && !q) return [];
        if (/\b(?:mental (?:fortitude|strength|state)|sanity|morale|willpower|humanity|corruption|reputation|affection|stamina|fortitude)\b\s*:?\s*[+\-−]?\s*\d/i.test(topo) && !q) return [];
        // "+20 EXP." sozinho, sem dizer por quê: EXP vem de abate, missão ou descoberta
        const pagaExp = x && !abate && !q && m0 && !expMissao && e.missoes.some(z => z.feita && !(anterior.missoes || []).find(y => y.nome === z.nome)?.feita);   // "+20 EXP." solto logo depois da missão cumprida é o pagamento dela
        if (pagaExp) { expMissao = true; const teto = Math.round(precisa(e.lv) * 0.8); if (x > teto) { txt = txt.replace(new RegExp(`${N}(?=\\s*(?:EXP|XP)\\b)`, 'i'), String(teto)); x = teto; } }
        if (x && !abate && !q && !pagaExp && m0 && /^(?:the )?[\w' -]+\b(?:fed|calmed|distracted|avoided|observed|ignored|eats?|sleeps?|passes|retreat\w*|leaves|left|escaped|fled|notices?|watches|is \w+ing)\b/i.test(topo) && (e.luta?.id && citado(e.luta.id, topo) || C.achar(topo, m0.B).length)) return [];   // "Mud-Skulker fed. +12 EXP."
        if (x && !abate && !q && !pagaExp && !topo.replace(/@EXP@|[+\d\s().,/:*-]|\b(?:EXP|XP|gained|earned|experience|total|points?)\b/gi, '')) return [];
        if (m0 && !q && !pagaExp && (x || abate) && !/\b(?:you|your)\b.*\bdie/i.test(topo)) {   // o EXP vem do nível do inimigo, não do modelo
            const certo = C.expCerta(topo, x || 9e9, e, m0, abate);
            if (certo && certo < 9e9) {
                if (!x) txt = `${txt.replace(/[.!\s]+$/, '')}. +${certo} EXP.`;
                else if (certo !== x) txt = txt.replace(new RegExp(`(\\+?\\s*)\\b${N}(?=\\s*(?:EXP|XP|experience)\\b)|((?:EXP|XP|experience)\\s*:?\\s*\\+?\\s*)${N}\\b(?!\\s*/)`, 'i'), (_, a, _n, b) => (b ? `${b}${certo}` : `${a}${certo}`));
                if (bullets.length && x) for (const l of bullets) if (expDaLinha(l)) bullets.splice(bullets.indexOf(l), 1);
                x = certo;
            }
        }
        if (x && q && /complete/i.test(q[1] || '')) expMissao = true;
        if (x && q && /complete/i.test(q[1] || '') && m0) { const teto = Math.round(precisa(e.lv) * 0.8); if (x > teto) { txt = txt.replace(new RegExp(`${N}(?=\\s*(?:EXP|XP)\\b)`, 'i'), String(teto)); x = teto; } }
        if (x && !q) {
            expTotal += x; txt = txt.replace(/\bXP\b/g, 'EXP').replace(/\s*\((?:Total|Current|Now)\s*:?\s*\d+\s*\/\s*\d+(?:\s*EXP)?\)/gi, '');
        } else if (x && q && /complete/i.test(q[1] || '')) expTotal += x;
        txt = txt.replace(/\s*(?:Current )?(?:level progress|(?:XP|EXP) progress|XP|EXP)\s*:?\s*\d+\s*\/\s*\d+(?:\s*(?:XP|EXP))?(?: to next level)?\.?/gi, ' @EXP@')
            .replace(/\s*Next level\s*(?:at|in|:)?\s*\d+\s*(?:XP|EXP)?\.?/gi, '').replace(/\s*(?:Current )?rank progress\s*:[^.]*\.?/gi, '');
        // --- HP e MP do jogador (as do inimigo vêm com nome ou com outro máximo)
        let donoHp = null, donoMp = null, daLinha = null;
        for (const [l, linha] of junto.flatMap(l => ((l.match(/\b(?:HP|MP)\b/g) || []).length > 1 ? l.split(/\s*[|;]\s*|,\s*(?=[^,]*\b(?:HP|MP)\b)/) : [l]).map(p => [p, l]))) {
            // o pedaço sem nome é de quem o anterior falava: "Garret hit." + "HP -30.", "Mira: HP -10, MP -5"
            const pac = donos?.paciente(l), pag = donos?.pagador(l); if (linha !== daLinha && linha === topo) donoHp = donoMp = null; daLinha = linha; donoHp = pac || donoHp; donoMp = pag || (pac && !pac.causa ? pac : null) || donoMp;
            const doJogador = donos ? !!donoHp?.dele : new RegExp(`\\b(you|your|${jogador.split(' ')[0]})\\b`, 'i').test(l); const alheio = !!donoHp && !donoHp.dele && !donoHp.causa;
            let m = l.match(/\bHP\s*:?\s*(\d+)\s*\/\s*(\d+)/i);
            if (m && +m[2] === anterior.hpMax && !/detected|enemy/i.test(l) && !alheio) hpExato = +m[1];
            m = l.match(/\bMP\s*:?\s*(\d+)\s*\/\s*(\d+)/i);
            if (m && +m[2] === anterior.mpMax && !/detected|enemy/i.test(l) && !(donoMp && !donoMp.dele) && !alheio) mpExato = +m[1];
            m = l.match(/(?:^|[^\w])(?:-|−|–)\s*(\d+)\s*HP\b/i) || l.match(/\bHP\s*(?:-|−|–)\s*(\d+)/i) || (doJogador && l.match(/\b(?:take|took|suffer(?:ed)?|lose|lost)\s+(\d+)\s*(?:HP|damage|points of damage)/i)) || l.match(/^damage (?:taken|received)\s*:?\s*(\d+)/i);
            if (m && !alheio && (doJogador || m0 || !/\b(spider|goblin|beetle|wolf|enemy|target)\b/i.test(l))) {
                let n = +m[1]; if (!n && /^\W*HP\b/.test(topo)) return [];
                // a linha não diz de quem é ("HP -22."): quem apanhou no parágrafo acima? O dano que o dado mandou é sempre dele
                if (m0 && !doJogador && !(faltamPedacos > 0) && !(op.dado?.dano && n === op.dado.dano && !danoHp)) {
                    const par = ultimoPar(); const q = donos.peloTexto(par) || (donoHp?.causa && !/\b(?:you|your)\b/i.test(par.replace(/["“][^"”]*["”]/g, ' ')) ? { dele: false, nome: '', pessoa: false } : null);
                    if (q && !q.dele) {
                        if (/^\W*(?:HP\s*:?\s*[-−–]\s*\d+|[-−–]\s*\d+\s*HP)\W*$/i.test(topo)) { const nome = q.nome || (!q.pessoa && (e.luta?.id || anterior.luta?.id)) || ''; if (!nome) return []; txt = `${nome} ${txt.replace(/^\W*(?=HP|[-−–]\s*\d)/, '')}`; }
                        continue;
                    }
                }
                // "Arrow hit. -12 HP." depois de a Sela atirar: o golpe é do lado dele, e quem perde é o outro
                if (m0 && !doJogador && /^(?:[\w'-]+ ){0,3}(?:hits?|connects?|landed|lands|strikes?|struck|confirmed|successful)\b[^\d]*[-−–]\s*\d+\s*HP\b/i.test(topo) && !/\b(?:you|your|taken|received|suffered)\b/i.test(topo) && !/\b(?:you|your)\b/i.test(ultimoPar().replace(/["“][^"”]*["”]/g, ' '))) continue;
                const emPedacos = faltamPedacos > 0 && !doJogador && /^\W*HP\b/.test(topo); if (emPedacos) faltamPedacos--;
                // "HP -20." solto numa cena de taverna, sem golpe, queda nem veneno: sobra de exemplo
                if (m0 && /^\W*HP\s*:?\s*[-−–]\s*\d+\W*$/.test(topo) && !op.dado?.dano && (!e.luta && !anterior.luta || !op.dado && !(/\b(?:you|your)\b/i.test(ultimoPar().replace(/["“][^"”]*["”]/g, ' ')) && CONTATO.test(ultimoPar().replace(/["“][^"”]*["”]/g, ' ')))) && !machucou()) return [];   // com bicho à vista: só se o parágrafo de cima não mostra nada encostando nele
                // apanhou outro ("The blade takes Kael's hand... HP -15"), e não ele: a linha some
                if (m0 && !doJogador && !e.luta && !anterior.luta) {
                    const par = saida.filter(x => x.trim() && !/\[System\]/.test(x) && !/^@/.test(x)).slice(-2).join(' ').replace(/["“][^"”]*["”]/g, ' ');
                    if (par && !/\bcondition\b/i.test(topo) && !/\b(?:you|your|yours)\b/i.test(par) && /\b(?:his|her|their|him|them|man|woman|boy|girl|[A-Z][a-z]+)(?:'s|’s)?\b/.test(par) && /\b(?:blood|bleeds?|blade|axe|knife|sword|whip|strap|iron|hammer|club|boot|fist|strik\w*|blow|cuts?|sever\w*|slash\w*|stab\w*|kicks?|punch\w*|burn\w*|scream\w*|wound|bone|flesh)\b/i.test(par)) { txt = txt.replace(/\bHP\s*:?\s*[-−–]\s*\d+\.?|[-−–]\s*\d+\s*HP\b\.?/i, '').trim(); if (!/[A-Za-z]{3}/.test(txt)) return []; continue; }
                }
                // o dado já disse quanto o jogador perde: outro número sem dono é o dano que o INIMIGO levou
                if (m0 && op.dado?.tipo === 'luta' && !emPedacos && !doJogador && e.luta && n !== op.dado.dano && (!op.dado.dano || danoHp || dadoEscrito)) {
                    const antes = String(saida.at(-1) || '').split('\n').at(-1);
                    const emVoce = /\b(?:rak|claw|bit|tear|tore|slash|cut|stab|str[iu]k|hit|slam|catch|caught|graz|pierc|sink|burn|scorch|knock|throw|smash|crush|gash|goug|sear|clamp)\w*\b[^.!?]{0,40}\b(?:you|your)\b/i.test(antes.split(/(?<=[.!?…])\s+/).slice(-2).join(' '));
                    const dele = ACERTOU.test(antes.replace(/["“][^"”]*["”]/g, ' ')) && !feriu(antes);   // "You plunge the blade into the creature. HP -42": quem perdeu foi ela
                    if (!dele && (emVoce || /\b(?:you|your)\b/i.test(antes) && !C.achar(antes, m0.B).length)) {   // "Your side hurts... HP -5": é dele, mas é troco
                        const c = Math.min(n, Math.ceil(e.hpMax * 0.05)); txt = txt.replace(new RegExp(`\\b${n}\\b`), String(c)); danoHp += c; continue;
                    }
                    txt = txt.replace(/\bHP(?=\s*[-−–]\s*\d)/i, `${e.luta.id} HP`).replace(/([-−–]\s*\d+\s*)HP\b/i, `$1HP (${e.luta.id})`); continue;
                }
                if (m0 && !emPedacos) { const c = op.dado?.dano && !danoHp ? op.dado.dano : C.danoCerto(n, l, e, m0, op.dado); if (c !== n) { txt = txt.replace(new RegExp(`(\\bHP\\s*:?\\s*[-−–]\\s*)${n}\\b|\\b${n}\\b(?=\\s*(?:HP|damage|points)|\\D{0,3}$)`), (_, a) => `${a || ''}${c}`); n = c; } }   // "HP -4. (A branch whips your face.)": o número da tela é o que saiu da conta
                danoHp += n;
            }
            m = l.match(/(?:-|−|–)\s*(\d+)\s*MP\b/i) || l.match(/\bMP\s*(?:-|−|–)\s*(\d+)/i) || l.match(/\b(\d+)\s*MP (?:spent|used|consumed)/i);
            if (m && m0 && /^\W*MP\b[^(]*\((?:[^)]*\b)?(?:stamina|adrenaline|exert\w*|effort|movement|moving|running|hiding|fear|pain|stress|fatigue|struggl\w*)\b/i.test(topo)) return [];   // "MP -20. (Stamina used for movement)": correr não gasta magia
            if (m && m0 && /^\W*MP\s*:?\s*[-−–]\s*\d+\W*$/.test(topo) && !usouMagia()) return [];   // gastou MP sem usar nada
            // "MP -8. (Mind Sovereign - Awareness)" numa conversa em que ele não usou skill nenhuma, nem a narração mostra ele usando
            if (m && m0 && !op.mente && !op.sombra && !op.eu && !op.oficio && !(op.dado?.ef || []).length && /^\W*MP\s*:?\s*[-−–]\s*\d+\W*\([^)]+\)\W*$/.test(topo)) {
                const k = (anterior.skills || []).find(k => topo.toLowerCase().includes(k.nome.toLowerCase())); const nar = prosa.replace(/["“][^"”]*["”]/g, ' '); const tem = (t) => t.toLowerCase().includes(k.nome.toLowerCase()) || SINAL_MAGIA.test(t);
                if (k && !tem(String(op.msgUsuario || '')) && !nar.split(/(?<=[.!?…])\s+/).some(f => /\b(?:you|your)\b/i.test(f) && tem(f))) { mpNegado = true; return []; }
            }
            if (m && m0 && donoMp && !donoMp.dele) continue;   // quem gastou foi a Mira, ou o bicho
            if (m && m0 && !donoMp) { const q = !new RegExp(`\\b(?:${e.skills.map(k => esc(k.nome)).join('|') || '-'})\\b`, 'i').test(op.msgUsuario || '') && donos.agente(ultimoPar()); if (q) { if (!q.nome) return []; txt = /^\W*(?:MP|[-−–]\s*\d)/.test(topo) ? `${q.nome} ${txt.replace(/^\W*(?=MP|[-−–]\s*\d)/, '')}` : txt; continue; } }
            // "Horn Charge used. -10 MP." e a tabela diz 5: na tela e na ficha vale a tabela
            if (m && m0 && !op.mente && !op.sombra && !op.eu && !op.oficio) {
                const ks = (anterior.skills || []).filter(k => topo.toLowerCase().includes(k.nome.toLowerCase())); const cu = ks.length === 1 && !EF.faz(ks[0], tabela) ? Math.max(0, ...[...efeito(ks[0], tabela).matchAll(/(\d+) MP/g)].map(x => +x[1])) : 0;
                if (cu === +m[1]) mpDaTabela = true;
                if (cu && cu !== +m[1] && +m[1] < 60) { txt = txt.replace(new RegExp(`([-−–]\\s*)${m[1]}(?=\\s*MP\\b)|(\\bMP\\s*:?\\s*[-−–]\\s*)${m[1]}\\b`), (_, a, b) => `${a || b}${cu}`); m = [m[0], String(cu)]; mpDaTabela = true; }
            }
            if (m && !/cost|a minute|per/i.test(l)) gastoMp += +m[1];
        }
        // --- o que ele fabricou: quem conta é o código (oficio.js); a linha do modelo sobre o mesmo frasco sobra
        if (op.oficio && /^(?:New )?(?:Items?|Loot|Obtained|Crafted|Created|Brewed|Produced|Made)\b/i.test(topo) && !/\bsold\b/i.test(topo) && /\b(?:vials?|flasks?|bottles?|salves?|draughts?|venoms?|poisons?|potions?|antidotes?|reagents?|drops|oils?|silk|cloth|shawls?|ribbons?|gowns?|veils?|aprons?|spools?|bowstrings?|yards?)\b/i.test(topo)) return [];
        if (m0 && /^Items?\s*sold\b/i.test(topo) && OF.naoVende(op.msgUsuario, topo)) return [];   // ele disse que isto não está à venda
        const venda = m0 && OF.fechar(e, topo, lerDinheiro, dinheiro, (op.mente?.feito || []).some(x => x.res === 'sim') ? 1.5 : 1.25); if (venda) { e.cobre += venda.cobre; pagas.push(venda.cobre); mexeuDinheiro = true; return [sys(venda.linha)]; }
        const comp = m0 && !donos.ganhoDeOutro(topo) && OF.comprou(topo, jogador, lerDinheiro);
        if (comp) {
            if (comp.preco > e.cobre) { mexeuDinheiro = true; return [sys(`Not enough money: ${comp.nome} costs ${dinheiro(comp.preco)}, you carry ${dinheiro(e.cobre)}. No deal.`)]; }
            if (comp.preco) { e.cobre -= comp.preco; mexeuDinheiro = true; } if (comp.bolsa) for (const i of comp.nome.split(/\s*,\s*(?:and\s+)?|\s+and\s+(?=(?:an?|the|\d+|two|three)\s)/i)) guardarItem(e.itens, i);
            return [sys(`${comp.bolsa ? 'Item bought' : 'Paid'}: ${comp.nome}.${comp.preco ? ` -${dinheiro(comp.preco)}.` : ''}`)];
        }
        // "+2 silver." no meio de uma conversa em que ninguém falou de moeda: o modelo gosta de fechar a cena com um prêmio
        // "+2 silver (stolen from the bleeding man's pouch)": só se a história mostra a mão dele na bolsa
        if (m0 && (/^\W*\+\s*\d+\s*(?:gold|silver|copper)\s*\([^)]*\b(?:stolen|found|looted|picked|taken|pickpocket\w*)\b[^)]*\)\W*$/i.test(topo) || /^\W*\+?\s*\d+\s*(?:gold|silver|copper)\b[^.:]{0,30}\b(?:found|obtained|discovered|looted|recovered) (?:in|under|from|on|inside|behind|near|among)\b/i.test(topo)) && !/\byou(?:r)?\b[^.!?]{0,80}\b(?:tak|grab|snatch|pocket|lift|scoop|cut|rifl|search|pull|slip|palm|pick|find|steal|loot|clos)\w*\b[^.!?]{0,80}\b(?:coins?|pouch|purse|silver|copper|gold|money)\b/i.test(prosa.replace(/["“][^"”]*["”]/g, ' '))) return [];
        if (m0 && /^\W*\+\s*\d+\s*(?:gold|silver|copper)\W*$/i.test(topo) && !/\b(?:coins?|silver|gold|copper|pouch|purse|pay(?:s|ment|ing)?|paid|rewards?|bounty|sells?|sold|loot\w*|pockets?|wages?|tips?|share|earn\w*|w[io]ns?|winnings|bet|wager|clinks?|money|debt|half|fee)\b/i.test([...saida.filter(l => l.trim() && !/^\*\*\[System\]|^@/.test(l)).slice(-2)].join(' ')) && prosa.length > 1500 && !/\[System\][^\n]*\b(?:Quest|Reward|Bounty|sold|Loot)\b/i.test(saida.join('\n'))) return [];
        // --- itens e dinheiro
        const it = topo.match(/^(?:New )?(?:Items?|Loot|Equipment)\s*(?:obtained|acquired|gained|received|found|looted|added)?\s*[:\-–]\s*(.+)$/i) || topo.match(/^(?:Obtained|Looted|Found|Received)\s*[:\-–]\s*(.+)$/i);
        const grana = !q && /\+|obtained|received|gained|earned|looted|found|reward|loot|sold/i.test(topo) ? lerDinheiro(topo) : null;
        const gasto = !q && /\bpaid\b|\bspent\b|^Money lost:|[-−–]\s*\d+\s*(?:gold|silver|copper)/i.test(topo) ? (/^Money lost: all\b/i.test(topo) ? e.cobre : lerDinheiro(topo)) : null;
        // devolveram-lhe o dinheiro que tinham tirado, sem que a cena mostre bolsa nem moeda: engano do modelo; se mostrou, ele deixa de estar na lista do que falta
        const era = grana && m0 && (e.tomado || []).find(z => lerDinheiro(z) === grana);
        if (era) { if (!/\b(?:pouch|purse|coins?|silver|copper|gold|money|satchel|pack|belongings|things)\b/i.test(prosa)) return []; e.tomado = e.tomado.filter(z => z !== era); }
        if (gasto || grana) mexeuDinheiro = true;
        if (gasto) e.cobre = Math.max(0, e.cobre - gasto); else if (grana && m0 && pagas.includes(grana)) pagas.splice(pagas.indexOf(grana), 1); else if (grana) { e.cobre += grana; if (m0) pagas.push(grana); }   // "Reward: 3 silver" e "+3 silver" na mesma resposta são o mesmo pagamento
        const achou = !it && topo.match(/\b(?:found|obtained|picked up|received|discovered)\b[^:]{0,30}\b(?:object|item|trinket|keepsake)\s*:\s*(.+)$/i);
        if (it || achou) for (const i of lista((it || achou)[1].replace(/\.$/, '').replace(/\.\s+(?=[A-Z\d])/g, ', '))) {
            if (/\b(?:chests?|crates?|coffins?|sarcophag\w+|doors?|altars?|stair\w*|passages?|alcoves?|corpses?|bod(?:y|ies)|statues?|barrels?|tunnels?|rooms?|paths?|tracks?|footprints?)\b(?!\s+key)/i.test(i)) continue;   // não vai na bolsa
            if (lerDinheiro(i) !== null && /^\W*\d+\s*(gold|silver|copper)/i.test(i)) continue;
            const a = contar(/\(\s*[x×]?\s*\d+\s*\)$/i.test(i) ? i : i.replace(/\s*\(.*$/, '')); const k = chaveNome(a.n); if (!k) continue;
            // repetiu o que já tinha dado, nesta resposta ou na anterior sem ninguém entregar nada: é o mesmo item
            const falaDele = new RegExp(`\\b(?:tak|pick|pocket|buy|bought|hand|giv|gave|find|found|pull|grab|collect|gather|cut|loot|put|press|slid|toss|pass)\\w*\\b[^.!?\\n]{0,80}\\b(?:${esc(a.n.split(' ').at(-1))}|bottles?|it|them|one|another)\\b`, 'i').test(prosa.replace(/["“][^"”]*["”]/g, ' '));
            if (pegou[k] || (anterior.pegou?.[k] === a.q && !falaDele)) continue; pegou[k] = a.q; const posto = i.match(/\((?:Rank )?(S\+|[SA-F])\)/); guardarItem(e.itens, i.replace(/\s*\((?!\s*[x×]?\s*\d+\s*\)).*$/, '') + (posto && (OF.ehArma(i) || OF.ehArmadura(i)) ? ` (${posto[1]})` : ''));   // o rank da arma e da armadura é o que faz diferença na luta: fica no nome
            if (e.tomado?.length) e.tomado = e.tomado.filter(z => chaveNome(z) !== k);
        }
        const perde = topo.match(/^Items?\s*(?:lost|used|consumed|sold|broken|removed|given)\s*[:\-–]\s*(.+)$/i);
        if (perde && /\b(?:purse|money|coins?|wallet|pouch of (?:coins|gold|silver)|everything)\b/i.test(perde[1])) { e.cobre = 0; mexeuDinheiro = true; if (/\beverything\b/i.test(perde[1])) e.itens = e.itens.filter(i => ROUPA.test(i)); }
        // "Item lost: loose board": o que nunca foi dele, ou o que os captores já tinham levado, não se perde de novo
        if (perde && m0 && /^Items?\s*(?:lost|broken)\b/i.test(topo)) {
            const nomes = lista(perde[1].replace(/\.$/, '')).map(i => chaveNome(contar(i).n)).filter(Boolean); const tem = (l) => (l || []).some(z => { const c = chaveNome(z); return nomes.some(n => c.includes(n) || n.includes(chaveNome(contar(z).n))); });
            const grana1 = /\b(?:gold|silver|copper|coins?|purse|money|pouch|everything|all)\b/i.test(perde[1]);
            if (nomes.length && (tem(e.tomado) || grana1 && e.cobre === 0 && e.tomado?.length) && !tem(e.itens)) return [];
            if (nomes.length && !grana1 && !tem(e.itens) && /\b(?:boards?|planks?|locks?|doors?|bars?|ropes? (?:around|on)|chains?|cage|latch|straps?|gag|bindings?|wall|window)\b/i.test(perde[1])) return [];
        }
        // "Item lost: iron dagger" de quem só tinha uma pedra: é a arma que ele tinha
        const ARMA = /\b(?:dagger|sword|longsword|knife|weapon|blade|axe|spear|bow|club|staff|mace)\b/i;
        if (perde && ARMA.test(perde[1]) && !e.itens.some(z => lista(perde[1]).some(i => chaveNome(z).includes(chaveNome(i.replace(/\.$/, '')))))) e.itens = e.itens.filter(z => !ARMA.test(z));
        // dívida vira missão: o jogo cobra depois
        const deve = topo.match(/^(?:new )?debt\s*(?:acquired|incurred|owed|added|registered|signed|created)?\s*[:\-–]\s*([^.;]+)[.;]?\s*(.*)$/i);
        if (deve && m0) { const nome = `Debt: ${limpo(deve[1]).slice(0, 40)}`; if (!e.missoes.some(q => q.nome === nome)) e.missoes.push({ nome, obj: limpo(deve[2]).slice(0, 140) || 'Pay it back before it is collected', feita: false }); }
        if (perde && /^Items?\s*used/i.test(topo) && !/\b(?:potions?|draughts?|elixirs?|tonics?|vials?|flasks?|salves?|scrolls?|bombs?|powders?|bandages?|herbs?|food|rations?|bread|meat|cheese|oil|coins?|poisons?|venom|arrows?|bolts?|bait|torch(?:es)?|candles?|water|antidotes?|tokens?|tickets?|charms?|crystals?|stones?|seeds?|traps?|x\d+)\b/i.test(perde[1])) return [];   // "Item used: iron dagger.": usar não gasta
        if (perde) { const gastou = /^Items?\s*(?:used|consumed|sold|broken|given)/i.test(topo); for (const i of lista(perde[1].replace(/[\s.,;(]*(?:\bfor|\+)\s*\d.*$/i, '').replace(/\.$/, ''))) { const vende = /^Items?\s*(?:sold|given)/i.test(topo) && /[a-z][^s]s$/i.test(i) && e.itens.some(z => /[^s]\s*(?:x\d+)$/i.test(z));   // "wolf pelts": o monte todo
            e.itens = tirarItem(e.itens, i, (!gastou || vende) && !/[x×]\s*\d|\(\d|^(?:\d|(?:one|two|three|four|five|six|seven|eight|nine|ten)\b)/i.test(i)); if (gastou) usouItem = i; } }
        if (it && e.tomado?.length && grana && /^Item received:/.test(topo)) { e.tomado = e.tomado.filter(z => lerDinheiro(z) === null); }
        if (e.tomado && !e.tomado.length) delete e.tomado;
        const levado = topo.match(/^(?:Captured|Taken|Abducted)\s*[:\-–]\s*([A-Z][\w'’-]*(?: [A-Z][\w'’-]*)?)/); if (levado && !mesmaPessoa(levado[1], jogador)) levar(e, levado[1]);
        const cond = !q && topo.match(/(?:^|[.;,]\s*)(?:New\s+)?(?:Condition|Status effect|Debuff)\s*(?:gained|added|updated|worsened|applied|inflicted|removed|cured|healed|cleared|ended|lifted|expired|gone)?\s*[:\-–]\s*([^.(]+)/i);
        const doBicho = cond && m0 && !donos.paciente(topo.slice(0, cond.index + 1))?.dele && !/\b(?:you|your)\b/i.test(topo) && (C.achar(topo.slice(0, cond.index + 1), m0.B).length || e.luta?.id && topo.toLowerCase().startsWith(e.luta.id.toLowerCase()) || /\bHP:? *\d+ *\/ *(\d+)/i.test(topo) && +topo.match(/\bHP:? *\d+ *\/ *(\d+)/i)[1] !== anterior.hpMax);   // "Forest Wolf injured. HP 42/85. Condition: Crippled"
        // "Condition applied: Chilled (Slowed)" depois do veneno de gelo dele, que não levou golpe nenhum: quem gelou foi o bicho
        const gelouEla = cond && m0 && !doBicho && e.luta && op.dado?.tipo === 'luta' && op.dado.ef?.length && !op.dado.dano && !op.dado.ferida && !/removed|cured|healed|ended|cleared|lifted|expired|gone/i.test(topo) && !/\b(?:you|your)\b/i.test(topo) && /\b(?:chill|cold|frost|froze|slow|numb|stiff|poison|venom|blind|paraly|sleep|drows|fever|bleed|trembl|weak|web|stuck|entangl|daze|stun|burn|charm|confus)\w*/i.test(cond[1]);
        if (gelouEla) return [sys(`${e.luta.id.replace(/^The /, '')}: ${limpo(cond[1])}.`)];
        const condAlheia = cond && m0 && !doBicho ? donos.condicaoDeOutro(topo, ultimoPar(), cond[1]) : null; if (condAlheia && /^(?:New )?Condition/i.test(topo) && condAlheia.nome && !citado(condAlheia.nome, topo)) txt = `${condAlheia.nome}: ${txt}`;
        const hpDele = m0 && e.luta?.id && !/\b(?:you|your)\b/i.test(topo) && txt.match(/\bHP:? *(\d+) *\/ *(\d+)/i);
        if (hpDele && +hpDele[2] !== anterior.hpMax && +hpDele[2] !== e.hpMax && +hpDele[1] <= +hpDele[2]) { const max = C.vida(e.luta.lv, e.luta.porte); txt = txt.replace(hpDele[0], `HP ${+hpDele[1] ? Math.max(1, Math.round(hpDele[1] / hpDele[2] * max)) : 0}/${max}`); }
        if (cond && !doBicho && !condAlheia) { const c = limpo(cond[1].replace(/\s*[([].*$/, '')); const sai = topo.replace(/\(.*$/, '');
            if (m0 && /^(?:New )?Condition gained\s*:\s*[^.(]+\.?$/i.test(topo) && e.condicoes.includes(c) && saida.some(l => new RegExp(`Condition gained: ${esc(c)}\\b`, 'i').test(l))) return [];   // a mesma linha duas vezes   // "(... until healed)" é a explicação, e não a cura
            if (m0 && /^\W*Conditions? updated\b/i.test(topo) && c && (anterior.condicoes || []).some(z => chaveNome(z) === chaveNome(c)) && !/\(/.test(topo)) return [];   // "Condition updated: Muted." sem nada de novo
            if (m0 && /removed|cured|healed/i.test(sai) && c === 'Captive' && trancado(prosa)) return [];   // cortaram a corda e trancaram a porta: continua preso
            if (/removed|cured|healed/i.test(sai) && c === 'Captive' && !SOLTO.test(`${prosa.replace(/["“][^"”]*["”]/g, ' ')}\n${op.msgUsuario || ''}`) && !(TENTOU_FUGIR.test(op.msgUsuario || '') && !PRESO.test(prosa.replace(/["“][^"”]*["”]/g, ' ').slice(-700)))) return [];   // continua preso: ninguém o soltou
            if (/removed|cured|healed|cleared|ended|lifted|expired|gone\s*:/i.test(sai)) e.condicoes = e.condicoes.filter(z => chaveNome(z) !== chaveNome(c)); else if (c && !e.condicoes.includes(c)) { const rs = m0 && c !== 'Captive' && RS.segura(e, c, tabela, C.sorteio(`${m0.semente}segura${c}${e.dia}${cru.length}`) % 100); if (rs?.evita && !dura(c).fix) return [sys(`${rs.s} (${rs.r}) held: ${c} does not take.`)];
                e.condicoes.push(c); if (m0 && c === 'Captive' && tomarTudo(e)) txt = 'Condition gained: Captive. What you carried is gone.'; 
                if (m0 && c !== 'Captive' && !/^Wanted in /.test(c)) {   // o modelo esquece de tirar: susto passa no dia seguinte, osso em três, febre em cinco; mão perdida e maldição, nunca sozinhas
                    const d = dura(c); if (rs && !d.fix) d.dias = Math.max(1, Math.round(d.dias * (1 - rs.v))); (e.feridas ??= []).push({ n: c, ate: e.dia + d.dias, d: d.dias, nova: true, ...(d.leve ? { leve: true } : {}), ...(d.fix ? { fix: true } : {}) });
                    if (/\([^)]*\b(?:reduc\w*|lower\w*|stamina|AGI|STR|VIT|INT|MAG|max HP|HP|\d+ ?%|per (?:turn|minute|hour)|until (?:treated|healed|cured))\b[^)]*\)?/i.test(txt)) txt = txt.replace(/\s*\(.*$/, '').replace(/[.\s]*$/, '.');   // efeito com regra que o jogo não tem
                    if (!d.leve && !d.fix && !/\(/.test(txt)) txt = `${txt.replace(/[.\s]+$/, '')} (about ${['', 'one', 'two', 'three', 'four', 'five'][d.dias] || d.dias} day${d.dias === 1 ? '' : 's'}, or until a healer sees it).`;
                } } }

        // "Skill used: Hard Carapace" ao dar uma pedrada: skill passiva não se usa, a não ser que o golpe tenha caído nela
        const passiva = topo.match(/^\W*skills? (?:used|activated|triggered)\s*:\s*([A-Z][\w' -]+?)\s*(?:\([^)]*\))?\W*$/i); if (passiva && /passive/.test(tabela[passiva[1].trim()]?.tipo || '') && !/active/.test((tabela[passiva[1].trim()]?.tipo || '').replace(/passive/g, '')) && !/\byour (?:\w+ )?(?:plates?|skin|shell|carapace|hide|forearm|arm|chest|shoulder|ribs|back|side|leg|thigh)\b/i.test(prosa)) return [];
        // atributo só sobe com nível, item ou poção: "STR 5 → 6" por matar um besouro some da tela também
        if (!/equip|item|ring|amulet|weapon|armou?r|title|bless|curse|buff|potion|elixir|enemy|detected|scan|for \d+ (?:min|hour|sec)/i.test(topo)) {
            const ATR = '(?:STR|AGI|DEX|INT|VIT|MAG|LUK|WIS|CON|CHA|all stats|every stat|strength|agility|intelligence|vitality|magic|wisdom|charisma|constitution|dexterity|luck)';
            const limpa = txt.replace(new RegExp(`[,;.]?\\s*\\b(?:new stats?|stats? (?:increased?|up|gained|points?))\\b\\s*[:!-]?`, 'gi'), '')
                .replace(new RegExp(`[,;.]?\\s*(?:and\\s+)?(?:\\+\\s*\\d+\\s*(?:to\\s+)?${ATR}\\b|\\b${ATR}\\s*:?\\s*(?:\\+\\s*\\d+|\\d+\\s*(?:→|->|=>|to)\\s*\\d+)(?:\\s*\\(\\+?\\d+\\))?)`, 'gi'), '');
            if (limpa !== txt) { txt = limpa.replace(/^[\s,;.!:-]+/, '').trim(); if (!/[A-Za-z]{3}/.test(txt)) return []; if (!/[.!?]$/.test(txt)) txt += '.'; }
        }
        // "EXP 55/100. → 55/100. Level progress: 55%": só repete a conta que já saiu em outra linha
        if (!bullets.length && /@EXP@|\bEXP\b/.test(txt) && !expDaLinha(topo) && !txt.replace(/@EXP@|\b(?:EXP|XP|Level|Lv|progress|total|current|now|next|to|remaining|needed|for)\b|\d+\s*%?|[^A-Za-z]/gi, '')) return [];
        txt = txt.replace(/[.,;|]?\s*\b[A-Z][\w ]{2,18}:\s*\?{2,}/g, '');   // "Contains: ???"
        out.push(sys(limparInterrogacoes(txt)));
        for (const l of bullets) { const c = limparInterrogacoes(tirarAstericos(l)); if (c.trim() && !(/unknown$/i.test(c) && /reward/i.test(c))) out.push(c.replace(/^[•]\s*/, '- ')); }
        return [out.join('\n')];
    }

    /** "-3 HP per second" não é conta que se faça, e "Current HP: 110 → 82" contradiz a ficha: viram um golpe só, ou somem. */
    function limparHp(linhas) {
        const jaTem = /\bHP\s*[-−–]\s*\d|[-−–]\s*\d+\s*HP\b(?!\s*per)/i.test(cru.split('\n').filter(l => /\[System\]/i.test(l) && !/→|->|per (?:second|minute|turn|round|hour)/i.test(l)).join('\n'));
        return linhas.map(l => {
            if (C.achar(l, m0.B).length && !new RegExp(`\\b(?:you|your|${jogador.split(' ')[0]})\\b`, 'i').test(l)) return l;
            l = l.replace(/\s*\([^)]*\bper (?:second|minute|turn|round|hour)\b[^)]*\)/gi, '').replace(/(?:^|(?<=[.!:]))[^.!]*\d+\s*(?:HP|damage)[^.!]*\bper (?:second|minute|turn|round|hour)\b[^.!]*[.!]?/gi, '');
            const s = l.match(/\b(?:current )?HP\s*:?\s*(\d+)\s*(?:→|->|=>)\s*(\d+)[^.]*\.?/i);
            if (s) l = jaTem || +s[1] <= +s[2] ? l.replace(s[0], '') : l.replace(s[0], `HP -${s[1] - s[2]}.`);
            return l.trim();
        }).filter(l => /\w/.test(l));
    }

    /** "I cut out a coil of the silk and put it in my pack": o que o jogador guarda, e a resposta confirma, entra na mochila
     *  mesmo sem linha do Sistema. "I name my knife Debt" dá nome à coisa. */
    /** O nome que a tabela dá para esta fusão: "Clicker" + "Echo Call" = Resonance; dois venenos quaisquer = Poison Maker. */
    function destino(partes) {
        for (const p of partes) for (const x of (tabela[p]?.funde || '').split(/;\s*/)) { const m = x.match(/^(.+?) -> ([A-Z][\w' -]+)$/); if (!m) continue; if (partes.some(q => q !== p && m[1].split(/ or /).some(a => a.trim() === q)) && partes.length === 2) return m[2]; }
        const v = partes.filter(p => EF.ingrediente(p, 'veneno', tabela)), t = partes.filter(p => EF.ingrediente(p, 'teia', tabela));
        if (partes.every(p => EF.ingrediente(p, 'mente', tabela))) return 'Mind Sovereign';
        if (partes.every(p => EF.ingrediente(p, 'sombra', tabela))) return 'Nightwalker';
        if (partes.every(p => EF.ingrediente(p, 'sentido', tabela))) return 'Argus';
        if (partes.every(p => EF.ingrediente(p, 'defesa', tabela))) return 'Adamant';
        return v.length === partes.length ? 'Poison Maker' : t.length === partes.length ? 'Silk Maker' : v.length && t.length ? 'Venom Silk' : '';
    }
    /** "I fuse A and B, call it X": junta as linhas soltas do modelo em uma fusão só, ou faz a fusão se ele só narrou. */
    /** "I fuse A and B, call it X. Then I fuse C and D, call it Y": cada frase é uma fusão. */
    function arrumarFusao() {
        const todo = String(op.msgUsuario || ''); if (!m0) return; const JUNTA = /\b(?:fus(?:e|ing)|merg(?:e|ing)|combin(?:e|ing)|fundo|junto)\b/i;
        const l = todo.split(/(?<=[.!?;])\s+|,?\s+(?:and )?(?:then|after that|last|finally),?\s+(?=(?:I )?(?:fuse|merge|combine)\b)/i).filter(f => JUNTA.test(f)); if (l.length > 1 && l.every(f => /\b(?:call(?:ed)?|name|cham\w+)\b/i.test(f))) { for (const f of l) umaFusao(f, true); return; }
        // "I sit among the dead silk and fuse A, B and C, call it X. Then I use Shadow Step": só o trecho da fusão diz o que entra nela
        const so = EF.frasesDaFusao(todo); const quantas = so.length === 1 ? e.skills.filter(k => new RegExp(`\\b${esc(k.nome)}\\b`, 'i').test(so[0])).length : 0; umaFusao(quantas >= 2 && /\bcall/.test(so[0]) ? so[0] : todo);
    }
    function umaFusao(msg, varias = false) {
        // "I add Rot Venom to my Poison Maker": quem recebe é ela
        const mestra = e.skills.find(k => EF.FAMILIAS.includes(EF.faz(k, tabela)) && new RegExp(`\\b(?:in|into|to|with|na|no|à|com)\\W+(?:my |the |a |minha )*${k.nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(msg));
        if (!/\b(?:fus(?:e|ing)|merg(?:e|ing)|combin(?:e|ing)|blend|fundo|fundir|junto|juntar)\b/i.test(msg) && !(mestra && /\b(?:add|feed|pour|put|mix|absorb|coloco|colocar|ponho|adiciono|misturo)\w*\b/i.test(msg))) return;
        const citadas = e.skills.map(k => k.nome).filter(n => new RegExp(`\\b${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(msg));
        const todas = (re, oque) => (re.test(msg) ? e.skills.filter(k => EF.ingrediente(k.nome, oque, tabela)).map(k => k.nome) : []);   // "I fuse all my venom skills"
        const partes = [...new Set([...citadas, ...todas(/\b(?:all|every|both|the) (?:of )?(?:my |the )?(?:\w+ )?(?:resist\w*|defen[cs]\w*|immunit\w*|protect\w*)\b|\btod(?:os|as) (?:os |as )?(?:meus |minhas )?(?:\w+ )?(?:(?:de )?(?:resist[êe]ncias?|defesas?|imunidades?)|defensivas?)\b/i, 'defesa'), ...todas(/\b(?:all|every|both|the) (?:of )?(?:my |the )?(?:\w+ )?(?:venom|poison|toxin)s?\b|\btod(?:os|as) (?:os |as )?(?:meus |minhas )?(?:\w+ )?venenos?\b/i, 'veneno'), ...todas(/\b(?:all|every|both|the) (?:of )?(?:my |the )?(?:\w+ )?(?:web|silk)s?\b/i, 'teia'), ...todas(/\b(?:all|every|both|the) (?:of )?(?:my |the )?(?:\w+ )?(?:mind|psychic|mental)\b(?! sovereign)|\btod(?:os|as) (?:os |as )?(?:meus |minhas )?(?:\w+ )?(?:da mente|ps[íi]quic\w+|menta(?:l|is))\b/i, 'mente'), ...todas(/\b(?:all|every|both|the) (?:of )?(?:my |the )?(?:\w+ )?(?:stealth|shadow|assassin\w*|sneak\w*|hiding)\b(?! (?:attack|bolt|meld|step|pocket))|\btod(?:os|as) (?:os |as )?(?:meus |minhas )?(?:\w+ )?(?:furtiv\w+|de furtividade|das? sombras?)\b/i, 'sombra'), ...todas(/\b(?:all|every|both|the) (?:of )?(?:my |the )?(?:\w+ )?(?:sens(?:e|es|ing|ory)|detection|perception)\b(?! (?:sense|sight|vision))|\btod(?:os|as) (?:os |as )?(?:meus |minhas )?(?:\w+ )?(?:sentidos?|de detec[çc][ãa]o|de percep[çc][ãa]o)\b/i, 'sentido')])].filter(n => !EF.faz({ nome: n }, tabela) || citadas.includes(n) && !new RegExp(`\\b(?:call(?:ed)?|named?|into|as)\\W+(?:it |a |the )*${n}`, 'i').test(msg));
        if (mestra) { const soltos = partes.filter(n => n !== mestra.nome); if (!soltos.length || soltos.some(n => !EF.ingrediente(n, EF.faz(mestra, tabela), tabela))) { if (!soltos.length) return; } else partes.splice(0, partes.length, ...soltos, mestra.nome); }
        if (partes.length < 2) return;
        const junto = (b) => b.linhas.join(' '); const meuNome = varias && msg.match(/\bcall(?:ed)? (?:it |this )?["'“‘]?([A-Z][\w'’ -]{2,28}?)["'”’]?\s*(?:[.,;!?]|$)/)?.[1]; const sis = blocos.filter(b => b.tipo === 'sistema' && !b.fundiu && (!meuNome || junto(b).includes(meuNome)));
        const dele = msg.match(/\bcall(?:ed)? (?:it |this )?["'“‘]?([A-Z][\w'’ -]{2,28}?)["'”’]?\s*(?:[.,;!?]|$)/)?.[1]; const certa = sis.find(b => /\b(?:fusion|fused|fuse|merged?)\b[^:]*:?.+?(?:→|->|=>|\binto\b)\s*[A-Z]/i.test(junto(b)));
        // já veio no formato certo; mas se ele disse o nome e as partes, valem os dele
        if (certa && !(dele && partes.length >= 2 && (!junto(certa).toLowerCase().includes(dele.toLowerCase()) || partes.some(p => !junto(certa).toLowerCase().includes(p.toLowerCase())) || e.skills.some(k => !partes.includes(k.nome) && new RegExp(`\\b${esc(k.nome)}\\b[^→=]*(?:→|->|=>|\\binto\\b)`, 'i').test(junto(certa)))))) return;
        const LINHA = new RegExp(`(?:new skill|skill (?:created|born|formed|acquired|gained|unlocked)|result(?:ing skill)?|created|fusion (?:complete|successful))\\b[^:!]{0,24}[:!]\\s*\\**([A-Z][\\w' -]+?)\\**\\s*\\((?:Rank )?${RK}\\)[.:]?\\s*(.*)$`, 'i');
        const pediu = msg.match(/\b(?:call(?:ed)?|names?d?|cham\w+(?: de)?)\s+(?:(?:it|this|that|the result|the new skill|ela|isso|de)\s+)*["'“‘]?([A-Z][\w'’ -]{2,28}?)["'”’]?(?=\s*(?:[.,;!?)]|$)|\s+(?:and|then|e)\b)/)?.[1];
        let nome = '', desc = '', lugar = null; if (mestra && partes.at(-1) === mestra.nome && !/\b(?:fusion (?:fails?|failed)|(?:refuse|fail)s? to (?:fuse|merge|combine)|cannot be (?:fused|merged)|incompatible|will not merge)\b/i.test(cru)) nome = mestra.nome;
        for (const b of nome ? [] : sis) { const m = junto(b).match(LINHA); if (m && !partes.some(p => p.toLowerCase() === m[1].toLowerCase()) && (!dele || m[1].toLowerCase().includes(dele.toLowerCase()) || !sis.some(x => junto(x).toLowerCase().includes(dele.toLowerCase())))) { nome = m[1]; desc = m[3]; lugar = b; break; } }
        if (!nome && dele && !/\b(?:fusion (?:fails?|failed)|(?:refuse|fail)s? to (?:fuse|merge|combine)|cannot be (?:fused|merged)|incompatible|will not merge)\b/i.test(cru) && sis.some(b => junto(b).toLowerCase().includes(dele.toLowerCase()))) { nome = dele; lugar = sis.find(b => b.linhas.length === 1 && junto(b).toLowerCase().includes(dele.toLowerCase())) || null; }   // o nome que ele deu está numa linha: é essa, e não a skill de um abate
        // "call it poison maker", em minúsculas; ou nenhum nome, quando a tabela já diz no que essas duas dão
        const daTabela = Object.keys(tabela).find(n => !partes.includes(n) && new RegExp(`\\b${n}\\b`, 'i').test(msg)) || !pediu && destino(partes);
        if (!nome && daTabela && !/\b(?:fusion (?:fails?|failed)|(?:refuse|fail)s? to (?:fuse|merge|combine)|cannot be (?:fused|merged)|incompatible|will not merge)\b/i.test(cru) && /\b(?:fus\w*|merg\w*|blend\w*|combin\w*|becom\w*|one|together|single|new)\b/i.test(prosa)) nome = daTabela;
        if (!nome && pediu && new RegExp(pediu.replace(/[^\w ]/g, '.'), 'i').test(cru) && !/\b(?:fusion (?:fails?|failed)|(?:refuse|fail)s? to (?:fuse|merge|combine)|cannot be (?:fused|merged)|incompatible|will not merge)\b/i.test(cru)) nome = pediu;
        if (!nome) return;
        nome = limpo(pediu && nomeCerto(nome, [pediu]) === pediu ? pediu : nome);
        const citaFusao = (l) => /\b(?:fus(?:e|ed|ion|ing)|merged?|merging)\b/i.test(l) || l.includes(nome);
        for (const b of sis) if (b !== lugar) b.linhas = b.linhas.filter(l => !(citaFusao(l) && !/killed|level/i.test(l)));
        const d = limpo(desc.replace(/^(?:description|effect)\s*:\s*/i, '')); const novo = [`Fusion: ${partes.join(' + ')} → ${nome} (F)`, ...(d.length > 8 ? [`- ${d}`] : [])];
        if (lugar) { lugar.linhas = novo; lugar.fundiu = true; }
        else { let i = blocos.findIndex(b => b.tipo === 'prosa' && b.linhas.some(l => l.includes(nome))); if (i < 0) i = blocos.findIndex(b => b.tipo === 'prosa'); while (blocos[i + 1]?.fundiu) i++; blocos.splice(i + 1, 0, { tipo: 'sistema', linhas: novo, fundiu: true }); }
        for (let i = blocos.length - 1; i >= 0; i--) if (blocos[i].tipo === 'sistema' && !blocos[i].linhas.length) blocos.splice(i, 1);
    }

    function guardarDoJogador() {
        const msg = String(op.msgUsuario || '').replace(/["“][^"”]*["”]/g, ' '); const resp = cru.toLowerCase(); if (!/\bI\b/.test(msg)) return;
        const DET = "(?:a|an|the|some|both|two|three|four|five|\\d+)"; const ONDE = "\\s+(?:away\\b|(?:in|into|inside|under|on|to)\\s+my\\s+(?:pack|bag|backpack|pocket|pouch|belt|satchel|cloak|boot|tunic|shirt))";
        const achados = [];
        // "I cut out the Nest mother's two fangs and three coils of her silk and put them in my pack": cada peça com o nome e a conta dela
        const POSSE = "(?:its|her|his|their|the [A-Z]?[\\w' -]{2,30}?['’]s)"; const NUMERO = '(?:one|two|three|four|five|six|seven|eight|\\d+)';
        for (const f of msg.split(/(?<=[.!?;])\s+/)) {
            const c = f.match(new RegExp(`\\b(?:cut (?:out|off|loose)|cut|carve(?: out)?|pry (?:out|off|loose)|pull out|tear off|break off|harvest|take|skin)\\s+((?:${DET}|${POSSE})\\s+[^.;!?]{2,140}?),?\\s+and\\s+(?:then\\s+)?(?:put|tuck|stow|stuff|pack|slip|drop)\\s+(?:it all|it|them all|them|everything|that|both|all of it)${ONDE}`, 'i')); if (!c || !new RegExp(POSSE, 'i').test(c[1])) continue;
            const dono = c[1].match(/\bthe ([A-Z]?[\w' -]{2,30}?)['’]s\b/)?.[1] || ''; let pos = 0;
            for (const p of c[1].split(new RegExp(`\\s*,\\s*(?:and\\s+)?|\\s+and\\s+(?=(?:${DET}|${POSSE})\\s)`, 'i'))) {
                if (!new RegExp(`^(?:${DET}|${POSSE})\\s`, 'i').test(p)) continue; let n = p.replace(new RegExp(`^${POSSE}\\s+`, 'i'), '').replace(/^(?:a|an|the|some|both)\s+/i, ''); const q = n.match(new RegExp(`^(${NUMERO})\\s+`, 'i'))?.[1]; n = n.replace(new RegExp(`^${NUMERO}\\s+`, 'i'), '').replace(/\bof (?:its|her|his|their|the)\b/i, 'of').trim();
                const ws = n.toLowerCase().match(/[a-z]{4,}/g) || []; const veio = ws.some(w => resp.includes(w.replace(/s$/, ''))); if (!n || !ws.length || !veio && !/\byou\b[^.!?]{0,60}\b(?:pack|bag|pouch|satchel)\b/i.test(resp)) continue;
                const nome = `${dono && !n.toLowerCase().includes(dono.toLowerCase()) ? (/ of /.test(n) ? `${n} of a ${dono}`.replace(/ of silk of a (.+)$/, ' of $1 silk') : `${dono} ${n}`) : n}`; const certo = contar(`${q || 1} ${nome}`); const item = `${certo.n}${certo.q > 1 ? ` x${certo.q}` : ''}`;
                if (!e.itens.some(z => chaveNome(contar(z).n) === chaveNome(certo.n))) { guardarItem(e.itens, item); pos++; }
            }
            if (pos) { saida.push(sys(`Item obtained: ${e.itens.slice(-pos).join(', ')}.`)); }
        }
        for (const f of msg.split(/(?<=[.!?;])\s+/)) {
            if (new RegExp(`\\b${POSSE}\\s`, 'i').test(f) && /\b(?:cut|carve|pry|harvest|skin)\b/i.test(f)) continue;   // já contado acima
            const direto = f.match(new RegExp(`\\b(?:put|tuck|stow|stuff|slip|drop|hide|tie|hang)\\s+(${DET}\\s+[^,.;!?]{2,50}?)${ONDE}`, 'i'));
            const antes = f.match(new RegExp(`\\b(?:cut (?:out|off|loose)|cut|take|pick up|grab|gather|collect|pull out|pry (?:out|off|loose)|tear off|break off)\\s+(${DET}\\s+[^,.;!?]{2,50}?)(?:\\s+(?:from|out of|off)\\b[^,.;!?]*?)?,?\\s+and\\s+(?:then\\s+)?(?:put|tuck|stow|stuff|slip|drop|hide|tie|hang)\\s+(?:it|them|that|both)${ONDE}`, 'i'));
            const bolso = f.match(new RegExp(`\\bI\\s+(?:then\\s+)?pocket\\s+(${DET}\\s+[^,.;!?]{2,50}?)(?=\\s+(?:and|from|then)\\b|[,.;!?]|$)`, 'i'));
            for (const m of [direto, antes, bolso]) if (m) achados.push(m[1]);
        }
        // "(OOC: ... I bought an iron dagger, a lantern and a coil of rope ...)": é fato, entra na bolsa
        const compras = []; for (const o of String(op.msgUsuario || '').match(/\(\s*OOC\b[^)]*\)/gi) || []) {
            const c = o.match(/\bI(?:'ve| have| also| now)*\s+(?:bought|buy|got|carry|own|picked up|was given|packed)\s+((?:(?:a|an|the|some|my|two|three|four|five|\d+)\s+[^.;!?)]+))/i);
            if (c) for (const p of c[1].split(/\s*,\s*(?:and\s+)?|\s+and\s+/)) { if (!new RegExp(`^${DET}\\s+[a-z]`, 'i').test(p)) break; compras.push(p.replace(/\s+(?:with me|from|for|at|in)\b.*$/i, '')); }
        }
        for (const x of compras) { const n = x.replace(/^(?:a|an|the|some|both)\s+/i, '').trim().slice(0, 40); if (n && lerDinheiro(n) === null && !e.itens.some(z => chaveNome(z) === chaveNome(n))) e.itens.push(n); }
        for (const x of achados) {
            const n = x.replace(/^(?:a|an|the|some|both)\s+/i, '').replace(/\bof the\b/i, 'of').trim().slice(0, 60); const ws = n.toLowerCase().match(/[a-z]{3,}/g) || [];
            if (!ws.length || lerDinheiro(n) !== null || !ws.some(w => resp.includes(w.replace(/s$/, '')))) continue;
            // o bicho escapou, ou ele mesmo largou
            if (new RegExp(`\\blets? (?:it|the ${ws.at(-1)}) (?:drop|go|fall|down)\\b|\\b(?:it|the (?:\\w+ )?${ws.at(-1)}) (?:\\w+ly )?(?:wriggles|slips|squirms|twists|leaps|jumps|darts|bolts|tears|breaks|springs) (?:free|out|away|loose|from)\\b|\\byou (?:\\w+ )?(?:drop|release|set down|put down|let go of) (?:it|the (?:\\w+ )?${ws.at(-1)})\\b`, 'i').test(resp)) continue;
            if (!e.itens.some(z => chaveNome(z) === chaveNome(n))) e.itens.push(n);
        }
        const nome = msg.match(/\b(?:name|call|christen)\s+(?:my|the|this)\s+([a-z]+)\s+['‘]?([A-Z][\w'’-]+)/) || msg.match(/\bmy\s+([a-z]+)\b[^.!?]{0,30}\bgive it (?:a|the) name\W+(?:of )?['‘]?([A-Z][\w'’-]+)/);
        if (nome && cru.includes(nome[2])) {
            const i = e.itens.findIndex(z => new RegExp(`\\b${nome[1]}\\b`, 'i').test(z)); const novo = `${i >= 0 ? e.itens[i].replace(/\s*".*"$/, '') : nome[1]} "${nome[2]}"`;
            if (i >= 0) e.itens[i] = novo; else e.itens.push(novo);
        }
    }

    /** Golpe grande deixa ferimento por alguns dias; HP zero é morte ou cativeiro, sem milagre. */
    function consequencias() {
        const N = op.N; if (!N) return;
        if (jaMorreu) { e.hp = 0; e.morto = true; e.luta = null; return; }
        for (const f of e.feridas || []) if (f.leve && (anterior.condicoes || []).includes(f.n) && PASSAGEIRA.test(f.n)) f.v = (f.v || 0) + 1;
        // foi ao curandeiro e o texto mostra o tratamento: a ferida que já tinha fecha, mesmo que o modelo esqueça a linha
        if (tratado(op.msgUsuario || '', prosa)) {
            const fecha = (e.feridas || []).filter(f => !f.fix && (anterior.condicoes || []).includes(f.n) && e.condicoes.includes(f.n));
            if (fecha.length) { e.feridas = e.feridas.filter(f => !fecha.includes(f)); e.condicoes = e.condicoes.filter(x => !fecha.some(f => f.n === x)); saida.push(sys(`Condition removed: ${fecha.map(f => f.n).join(', ')}.`)); }
        }
        const venceu = (f) => !f.fix && (e.dia >= f.ate || f.v >= 2); const vence = (e.feridas || []).filter(venceu); e.feridas = (e.feridas || []).filter(f => !venceu(f));
        const nar = prosa.replace(/["“][^"”]*["”]/g, ' '); const livre = (re) => { const x = [...nar.matchAll(new RegExp(re.source, 'gi'))].at(-1); return !!x && !PRESO.test(nar.slice(x.index + x[0].length)); };   // vale o que vem depois: agarrado de novo continua preso
        if (e.hp > 0 && e.condicoes.includes('Captive') && (anterior.condicoes || []).includes('Captive') && !/\bCaptive\b/i.test(saida.filter(l => /^\*\*\[System\]/.test(l)).join('\n')) && (TENTOU_FUGIR.test(op.msgUsuario || '') && livre(LIVROU) || livre(SOLTO))) {
            e.condicoes = e.condicoes.filter(x => x !== 'Captive'); saida.push(sys('Condition removed: Captive.'));
        }
        e.condicoes = e.condicoes.filter(x => !vence.some(f => f.n === x));
        for (const i of [...(e.tomado || [])]) {   // "your fingers clamp around the hilt of the iron dagger": o que tiraram dele voltou para a mão
            if (lerDinheiro(i) !== null || e.itens.some(z => chaveNome(z) === chaveNome(i))) continue; const w = contar(i).n.toLowerCase().split(/\s+/).pop().replace(/[^a-z]/g, ''); if (w.length < 3) continue;
            const arma = /^(?:dagger|knife|sword|axe|blade|cleaver|machete|spear)$/.test(w) ? `(?:${w}|blade|weapon)` : w;
            const pega = new RegExp(`\\b(?:the|your|his) (?:\\w+ )?${arma} (?:gripped|clutched|held|heavy|tight|back|warm|cold)\\b[^.!?\\n]{0,24}\\b(?:tight|hand|hands|grip|fist|palm)\\b|\\b${arma} in your (?:\\w+ )?(?:hand|hands|grip|fist|palm)\\b|\\b(?:you (?:\\w+ ){0,3}?(?:grab|snatch|take|seize|rip|wrench|pull|pry|pick up|scoop|tear|yank|catch|recover|retrieve|reclaim)\\w*|your (?:\\w+ )?(?:fingers?|hands?|palm|grip) (?:\\w+ )?(?:clamp|clos|wrap|find|lock|tighten|curl)\\w*)\\b[^.!?\\n]{0,70}\\b${arma}\\b`, 'i'); const x = nar.match(pega); if (!x) continue;
            if (new RegExp(`\\b(?:you drop|slips? from your|(?:is |gets? )?(?:knocked|torn|kicked|wrenched) (?:from|out of) your)\\b[^.!?\\n]{0,40}\\b(?:it|${w}|hand|fingers|grip)\\b`, 'i').test(nar.slice(x.index + x[0].length))) continue;
            e.tomado = e.tomado.filter(z => z !== i); e.itens.push(i); const k = saida.findIndex(l => !/^\*\*\[System\]|^@/.test(l) && pega.test(l)); saida.splice(k < 0 ? saida.length : k + 1, 0, sys(`Item recovered: ${i}.`));
        }
        if (e.tomado && !e.tomado.length) delete e.tomado;
        // "palm the silver locket": o dado disse que deu certo, a cena mostra a coisa com ele, e o modelo não escreveu a linha
        const furto = op.dado?.tipo === 'furtivo' && op.dado.res !== 'ruim' && String(op.msgUsuario || '').match(/\b(?:palm|pocket|swipe|filch|pilfer|nick|snatch|steal|lift)\s+(?:the|an?|his|her|their|one|some)\s+([a-z][a-z' -]{2,40}?)(?=\s+(?:while|and|from|when|as|before|off|out|then|with|without|in|on|at|under)\b|[,.;!?]|$)/i);
        if (furto) { const w = furto[1].trim().toLowerCase(); const fim = w.split(/\s+/).pop(); if (!/^(?:purse|coins?|money|silver|gold|copper|skill|kiss|glance|look|show|horse|wagon)$/.test(fim) && !e.itens.some(z => z.toLowerCase().includes(fim)) && new RegExp(`\\b(?:${fim}\\b[^.!?\\n]{0,70}\\b(?:your (?:\\w+ )?(?:hand|palm|pocket|fingers|sleeve|belt|thigh|boot|fist|coat|shirt|skin|chest)|against skin)|(?:your (?:\\w+ )?(?:hand|palm|pocket|fingers|sleeve|fist)|you (?:\\w+ )?(?:feel|have|slip|close|tuck|palm|lift|take))\\b[^.!?\\n]{0,70}\\b${fim})\\b`, 'i').test(nar)) {
            e.itens.push(w); const k = saida.findIndex(l => !/^\*\*\[System\]|^@/.test(l) && new RegExp(`\\b${fim}\\b`, 'i').test(l)); saida.splice(k < 0 ? saida.length : k + 1, 0, sys(`Item obtained: ${w}.`)); } }
        // pediu e recebeu ("She tosses the dagger... You retrieve the weapon"), e o modelo não escreveu a linha
        const veio = recebeu(op.msgUsuario || '', nar, e);
        if (veio) { e.itens.push(veio.nome); const k = saida.findIndex(l => !/^\*\*\[System\]|^@/.test(l) && l.replace(/["“][^"”]*["”]/g, ' ').includes(veio.frase)); saida.splice(k < 0 ? saida.length : k + 1, 0, sys(`Item obtained: ${veio.nome}.`)); }
        const treino = !e.morto && !e.luta && treinar(e, op.msgUsuario, tabela); if (treino) { const k = saida.findIndex(l => /^\*\*\[System\]/.test(l)); saida.splice(k < 0 ? saida.length : k, 0, sys(treino)); }
        if (e.hp > 0) {
            // o modelo já anunciou o ferimento da pancada ("Dislocated shoulder"): é esse que vale, por três dias, e não mais um
            const contada = danoHp >= e.hpMax * 0.35 && e.feridas.find(f => !(anterior.condicoes || []).includes(f.n) && (f.n === op.dado?.ferida || /\b(?:bleed|broken|crack|fractur|dislocat|torn|tear|gash|concussi|sprain|crush|sever|shatter|punctur|stab|lacerat|ruptur|burn|scald|bite|bitten|maul|mangl|missing|lost|deep)/i.test(f.n)));
            if (contada) { delete contada.leve; delete contada.nova; if (!contada.fix) contada.ate = Math.max(contada.ate, e.dia + 3); const k = saida.findIndex(l => l.replace(/[.*]+$/, '') === `**[System] Condition gained: ${contada.n}`); if (k >= 0 && !contada.fix) saida[k] = sys(`Condition gained: ${contada.n} (about three days, or until a healer sees it).`); }
            else if (danoHp >= e.hpMax * 0.35 && e.feridas.filter(f => !f.leve && !f.fix).length < 3) {
                const livres = N.feridas.filter(f => !e.condicoes.includes(f)); const f = op.dado?.ferida && !e.condicoes.includes(op.dado.ferida) ? op.dado.ferida : livres[C.sorteio(`${m0.semente}${cru.length}${e.dia}`) % livres.length];
                e.feridas.push({ n: f, ate: e.dia + 3 }); e.condicoes.push(f);
                saida.push(sys(`Condition gained: ${f} (about three days, or until a healer sees it).`));
            }
            return;
        }
        const quem = m0.ultimo || e.luta || anterior.luta; const b = quem && op.B.porNome.get(quem.id);
        // já estava preso e o texto não o mata: quem tortura quer a resposta, não o corpo
        if (e.condicoes.includes('Captive') && !/\b(?:you die|your heart stops|last breath|lifeless|everything goes (?:dark|black) for good|slits? your throat|your corpse|your body goes (?:limp|still))\b/i.test(prosa.slice(-1800))) {
            e.hp = 1; saida.push(sys(`HP 1. ${jogador} is barely alive.`)); return;
        }
        // o texto mostra gente agarrando, amarrando ou negociando com ele: é captura, mesmo que o sorteio dissesse morte
        const fimCru = prosa.slice(-1800); const amarrou = /\b(?:binds?|ties?|shackles?|chains?|cuffs?) (?:you|your)\b|\b(?:ransom|sell you|take (?:him|you) alive|worth more alive|strip you|throw (?:him|you) (?:in|on|over))\b/i;   // de quem não está no bestiário só vale isto: "drags you down into the earth" é o monstro matando
        const vivo = (b ? b.corpo === 'humano' || b.leva : amarrou.test(fimCru))
            && /\b(?:grabs?|seizes?|yanks?|hauls?|drags?|lifts?|pulls?|holds?|pins?) (?:you|your (?:collar|hair|arms?|throat|wrists?))\b|\b(?:binds?|ties?|shackles?|chains?|ropes?) (?:you|your)\b|\b(?:loop|wrap|knot|tighten|wind)\w* (?:the |a )?(?:\w+ ){0,2}(?:rope|cord|chain|cuffs?|net)\b[^.!?]{0,40}\byour?\b|\b(?:buyer|captain|boss|master) wants (?:you|him|her|the \w+) (?:alive|intact|breathing|whole)\b|\b(?:ransom|sell you|take (?:him|you) alive|strip you|throw (?:him|you) (?:in|on|over))\b/i.test(fimCru)
            && !/\b(?:you die|your heart stops|last breath leaves|lifeless|everything goes (?:dark|black) (?:and|for good)|slits? your throat|corpse)\b/i.test(fimCru);
        const matou = /\b(?:you die|your heart stops|last breath leaves|lifeless|slits? your throat|your corpse)\b/i.test(fimCru);
        if (b?.leva !== false && (b?.leva || vivo) && !e.condicoes.includes('Captive') && (vivo || (op.dado?.leva ?? (C.sorteio(`${m0.semente}${cru.length}`) % 10 < 7)) && !matou)) {
            e.hp = Math.max(1, Math.round(e.hpMax * 0.1)); e.condicoes.push('Captive'); tomarTudo(e); e.luta = null;
            saida.push(`${sys(`HP ${e.hp}/${e.hpMax}. ${jogador} goes down and is taken alive.`)}\n${sys('Condition gained: Captive. Everything you carried is gone.')}`);
        } else { e.hp = 0; e.morto = true; saida.push(`${sys('HP 0. Vital signs lost.')}\n${sys(`${jogador}, Lv ${e.lv}. Died on Day ${e.dia}${e.lugar ? `, ${e.lugar}` : ''}.`)}`); }
    }

    // vendeu ou comprou, a cena mostra as moedas mudando de mão, e o modelo não escreveu a linha: o negócio vale do mesmo jeito
    if (m0 && !mexeuDinheiro && op.msgUsuario && !/\[System\][^\n]*\b(?:sold|bought|Not enough money|Items? (?:obtained|lost|given|removed))\b/i.test(saida.join('\n'))) {
        const quais = saida.map((l, i) => i).filter(i => saida[i].trim() && !/^\*\*\[System\]|^@/.test(saida[i])); const pars = quais.map(i => saida[i]); const v = OF.vendaNaProsa(e, op.msgUsuario, pars), k = v ? null : OF.compraNaProsa(e, op.msgUsuario, pars);
        if (v) { e.itens = tirarItem(e.itens, `${v.item} x${v.q}`); e.cobre += v.cobre; pagas.push(v.cobre); mexeuDinheiro = true; saida.splice(quais[v.onde] + 1, 0, sys(`Item sold: ${v.item}${v.q > 1 ? ` x${v.q}` : ''}. +${dinheiro(v.cobre)}.`)); }
        else if (k) { if (!e.itens.some(i => contar(i).n.toLowerCase() === contar(k.nome).n.toLowerCase() && !(anterior.itens || []).includes(i))) guardarItem(e.itens, k.nome); e.cobre -= k.cobre; mexeuDinheiro = true; saida.splice(quais[k.onde] + 1, 0, sys(`Item bought: ${k.nome}. -${dinheiro(k.cobre)}.`)); }
    }
    // só "+50 silver.", sem dizer o que saiu da mochila: o que ele vendeu sai
    const seco = m0 && mexeuDinheiro && op.msgUsuario && !/\[System\][^\n]*\b(?:sold|bought|Quest|Reward|Bounty|Items? (?:lost|given|removed))\b/i.test(saida.join('\n')) ? saida.findIndex(l => /^\*\*\[System\]\s*\+\s*[\d,]+ (?:gold|silver|copper)\.?\*\*$/.test(l.trim())) : -1;
    if (seco >= 0) { const pars = saida.filter(l => l.trim() && !/^\*\*\[System\]|^@/.test(l)); const v = OF.vendaNaProsa(e, op.msgUsuario, [...pars, 'She counts the coins into your palm.']), p = lerDinheiro(saida[seco]);   /* o pagamento é certo: a linha dele está aí */ if (v && Math.abs(v.cobre - p) <= p * 0.3) { e.itens = tirarItem(e.itens, `${v.item} x${v.q}`); saida[seco] = sys(`Item sold: ${v.item}${v.q > 1 ? ` x${v.q}` : ''}. +${dinheiro(p)}.`); } }
    // "You hand her two copper" sem linha do Sistema: o dinheiro sai do mesmo jeito
    if (m0 && !mexeuDinheiro && e.cobre > 0) {
        const PAGA = new RegExp(`\\byou (?:\\w+ ){0,2}?(?:pay|hand|toss|slide|drop|count out|give|set|put|press|flick|push|slap|lay)\\b[^.!?\\n]{0,34}?\\b(\\d+|${Object.keys(NUM).join('|')}) (copper|silver|gold)s?\\b`, 'gi'); let total = 0; let onde = -1;
        for (let i = 0; i < saida.length; i++) { if (/^\*\*\[System\]|^@/.test(saida[i])) continue; for (const x of saida[i].replace(/["“][^"”]*["”]/g, ' ').matchAll(PAGA)) { total += (Number(x[1]) || NUM[x[1].toLowerCase()]) * { copper: 1, silver: 100, gold: 10000 }[x[2].toLowerCase()]; onde = i; } }
        // "That's four copper," e depois "You drop the coins into her palm": o preço foi dito, e só um
        if (!total) for (let i = 0; i < saida.length && !total; i++) {
            if (/^\*\*\[System\]|^@/.test(saida[i]) || !ENTREGOU.test(saida[i].replace(/["“][^"”]*["”]/g, ' '))) continue;
            const falas = (saida.slice(Math.max(0, i - 2), i + 1).join('\n').match(/["“][^"”]*["”]/g) || []).filter(f => !OFERTA.test(f)); const precos = new Set();
            for (const f of falas) for (const x of f.matchAll(new RegExp(`\\b(\\d+|${Object.keys(NUM).join('|')}) (copper|silver|gold)s?\\b`, 'gi'))) precos.add((Number(x[1]) || NUM[x[1].toLowerCase()]) * { copper: 1, silver: 100, gold: 10000 }[x[2].toLowerCase()]);
            if (precos.size === 1) { total = [...precos][0]; onde = i; }
        }
        // "I pay for a room and a meal", ele dormiu e comeu, e ninguém falou de moeda: sai o preço do mundo
        if (!total && /\b(?:pay|buy|rent|order|book)\b/i.test(op.msgUsuario || '') && !/\b(?:on the house|no charge|free of charge|keep your (?:coins?|money|silver|coppers?)|your money is no good|put it on (?:your|the) tab)\b/i.test(prosa)) {
            const nar = prosa.replace(/["“][^"”]*["”]/g, ' '); const quer = (re) => re.test(op.msgUsuario);
            const dormiu = quer(/\b(?:room|bed|lodging|night)\b/i) && /\b(?:you (?:\w+ )?(?:sleep|slept|wake|lie down|climb (?:the|up the|to))|sleep (?:comes|takes|finds)|your room|the (?:mattress|bed) |you settle (?:in|down)|(?:exhaustion|weariness|sleep|tiredness) (?:\w+ )?(?:pulls|drags|carries) you)/i.test(nar);
            if (dormiu) {   // "Three copper for the night": vale o preço dito
                const dito = (prosa.match(/["“][^"”]*["”]/g) || []).filter(f => /\b(?:nights?|rooms?|beds?|loft|sleep|stay|key)\b/i.test(f)).flatMap(f => [...f.matchAll(new RegExp(`\\b(\\d+|${Object.keys(NUM).join('|')}) (copper|silver)s?\\b`, 'gi'))])[0];
                const v = dito ? (Number(dito[1]) || NUM[dito[1].toLowerCase()]) * (dito[2].toLowerCase() === 'silver' ? 100 : 1) : 0;
                total += v && v <= 200 ? v : quer(/\bcommon room\b|\bfloor\b|\bstables?\b/i) ? 10 : 30;
            }
            if (quer(/\b(?:meal|food|stew|supper|dinner|breakfast|bread|soup|eat)\b/i) && /\byou (?:\w+ )?(?:eat|ate|chew|finish|swallow|spoon)\b|\b(?:the|your) (?:stew|bowl|bread|meat|soup|plate)\b/i.test(nar)) total += 5;
            if (quer(/\b(?:ale|beer|wine|drink|mug|cider)\b/i) && /\byou (?:\w+ )?(?:drink|sip|drain|gulp)\b|\b(?:the|your) (?:ale|beer|mug|tankard|wine|cider)\b/i.test(nar)) total += 2;
            if (total) onde = saida.findIndex(l => !/^\*\*\[System\]|^@/.test(l) && /\b(?:you (?:\w+ )?(?:eat|sleep|climb|drink|sip|settle)|sleep (?:comes|takes|finds)|the (?:stew|bowl|ale|mattress|bed))\b/i.test(l.replace(/["“][^"”]*["”]/g, ' ')));
            if (onde < 0) onde = saida.length - 1;
        }
        if (total && total <= e.cobre) { e.cobre -= total; saida.splice(onde + 1, 0, sys(`-${dinheiro(total)}.`)); }
    }

    // o aviso do abate e da skill roubada sai onde o inimigo caiu, e não no fim da resposta, já em outro lugar
    const logoDepois = (linha, id) => {
        let k = id ? saida.findLastIndex(x => /^\*\*\[System\]/.test(x) && x.split('\n').some(l => /\bkilled\b/i.test(l) && l.toLowerCase().includes(String(id).toLowerCase()))) : -1;   // com várias mortes, embaixo da certa
        if (k < 0) k = saida.findLastIndex(x => /^\*\*\[System\]/.test(x) && /\bkilled\b/i.test(x)); if (k < 0) k = saida.findLastIndex(x => x.trim() && !/^\*\*\[System\]|^@/.test(x) && C.parMata(x, id || 'enemy'));
        saida.splice(k < 0 ? saida.length : k + 1, 0, linha);
    };
    if (m0 && !mexeuDinheiro) {   // o que ele recebe em cena entra na bolsa; cada quantia uma vez
        const promessa = new Set([...cru.matchAll(PROMETE)].map(x => quantia(x[1], x[2]))); const ganhos = new Map();
        for (let i = 0; i < saida.length; i++) {
            if (/^\*\*\[System\]|^@/.test(saida[i])) continue;
            for (const f of saida[i].replace(/["“][^"”]*["”]/g, ' “…” ').split(/(?<=[.!?…])\s+/)) {
                for (const x of f.matchAll(PEGOU)) ganhos.set(quantia(x[1], x[2]), i);
                for (const x of f.matchAll(DEU)) { const v = quantia(x[1], x[2]); if (PRA_ELE.test(f.slice(x.index)) || promessa.has(v)) ganhos.set(v, i); }
            }
        }
        // a bolsa entregue sem dizer quanto: vale a quantia da fala, se for a de uma missão aberta
        if (!ganhos.size) for (let i = 0; i < saida.length && !ganhos.size; i++) {
            if (/^\*\*\[System\]|^@/.test(saida[i]) || !BOLSA.test(saida[i].replace(/["“][^"”]*["”]/g, ' “…” '))) continue;
            const ditas = [...(saida.slice(Math.max(0, i - 3), i + 1).join('\n').match(/["“][^"”]*["”]/g) || []).join(' ').matchAll(new RegExp(MOEDAS, 'gi'))].map(x => quantia(x[1], x[2]));
            const q = e.missoes.find(z => (!z.feita || z.deve) && z.paga && ditas.includes(z.paga)); if (q) ganhos.set(q.paga, i);
        }
        const total = [...ganhos.keys()].reduce((a, b) => a + b, 0);
        if (total) { e.cobre += total; pagas.push(...ganhos.keys()); saida.splice(Math.max(...ganhos.values()) + 1, 0, sys(`+${dinheiro(total)}.`)); }
    }
    // o combinado foi pago e a cena fala do que ele foi fazer: a missão está cumprida, mesmo que o modelo não escreva a linha
    if (m0) {
        for (const q of e.missoes) if (q.feita && q.paga && !pagas.includes(q.paga) && !(anterior.missoes || []).find(y => y.nome === q.nome)?.feita) {   // o modelo fechou a missão e não falou do dinheiro
            const nar = prosa.replace(/["“][^"”]*["”]/g, ' '); const dita = [...prosa.matchAll(new RegExp(MOEDAS, 'gi'))].some(x => quantia(x[1], x[2]) === q.paga);
            if (dita && !mexeuDinheiro && /\b(?:pouch|purse|coins?|clink\w*|payment)\b/i.test(nar) && !/\b(?:keeps?|withholds?|takes? back|snatches|pockets) (?:the|your) (?:pouch|purse|coins?|payment|money|silver)\b/i.test(nar)) { e.cobre += q.paga; pagas.push(q.paga); const k = saida.findLastIndex(l => /^\*\*\[System\]/.test(l) && /Quest completed/i.test(l)); saida.splice(k < 0 ? saida.length : k + 1, 0, sys(`+${dinheiro(q.paga)}.`)); }
            else q.deve = true;
        }
        for (const q of e.missoes) if (q.deve && pagas.includes(q.paga)) delete q.deve;
        const cena = new Set(raizes(`${op.msgUsuario || ''} ${prosa}`));
        for (const q of e.missoes) {
            if (q.feita || !q.paga || !pagas.includes(q.paga) || !raizes(`${q.nome} ${q.obj || ''}`).some(w => cena.has(w))) continue;
            q.feita = true; let k = saida.findIndex(l => /^\*\*\[System\]/.test(l) && lerDinheiro(l) === q.paga); if (k < 0) k = saida.length;
            const x = expMissao ? 0 : Math.max(5, Math.round(precisa(e.lv) * 0.2)); expTotal += x; expMissao = true;
            saida.splice(k, 0, sys(`Quest completed: ${q.nome}.${x ? ` +${x} EXP.` : ''}`)); break;
        }
        // o que ele foi levar fica com quem pediu
        for (const q of e.missoes) if (q.feita && LEVAR.test(q.obj || '') && !(anterior.missoes || []).find(y => y.nome === q.nome)?.feita) {
            const alvo = raizes(q.obj); e.itens = e.itens.filter(i => { const fim = contar(i).n.replace(/\(.*?\)/g, '').trim().split(/\s+/).pop().toLowerCase(); if (/^[a-z]{3}$/.test(fim)) return !new RegExp(`\\b${fim}\\b`, 'i').test(q.obj || '');   // o gato, o ovo
                const w = raizes(fim); return !w.length || !alvo.includes(w[0]) || ROUPA.test(i); });   // "sack with ten rat tails": o que conta é a última palavra
        }
    }
    // ---- fecha a conta
    // o modelo matou o inimigo só na narração, sem a linha do Sistema: o abate vale do mesmo jeito
    const corpoVelho = e.luta && !e.luta.r && (e.abatidos?.ids || []).includes(e.luta.id) && !C.OUTRO.test(prosa);   // o cadáver da resposta passada citado de novo
    if (corpoVelho) e.luta = null;
    // recém-chegada, e ninguém bateu nela: não morreu, por mais parada que esteja
    const presaViva = !!op.alvo && !op.dado && op.vive === op.alvo.id && op.vive === e.luta?.id;   // ele só a achou: "motionless, staring at nothing" é o jeito dela, e não um cadáver
    if (m0 && e.luta && !presaViva && !op.dado?.escapou && !morreu.length && !(e.luta.nova && !C.lutou(prosa, op.msgUsuario) && !e.com.length) && !(op.dado?.tipo === 'luta' && (op.dado.res === 'ruim' || op.dado.mortal)) && !(e.luta.gente && op.dado?.dano >= anterior.hp) && !(op.dado?.vive && op.B.porNome.get(e.luta.id)?.p) && C.mortoNaProsa(prosa, e.luta, m0)) {
        const x = Math.min(C.expAbate(e.luta.lv, e.lv, e.luta.porte), Math.round(precisa(e.lv) * (C.PORTE[e.luta.porte].exp >= 4 ? 2.5 : 1.05))); morreu.push(e.luta.id); m0.ultimo = { ...e.luta }; expTotal += x;
        logoDepois(sys(`${e.luta.id} killed. +${x} EXP.`), e.luta.id);
    }
    // chefe: ele leva tudo o que o bicho sabia, um pouco da força dele e uma parte do corpo que vale dinheiro (chefe.js)
    if (m0 && op.pegarSempre) for (const id of new Set(morreu)) {
        const b = op.B.porNome.get(id); if (!b || !CH.ehChefe(b.porte)) continue; const linhas = [`BOSS SLAIN: ${id}. Everything it knew is yours.`];
        for (const [n, r] of Object.entries(b.skills)) if (!ganhas.some(g => g.startsWith(`${n} `))) { ganhas.push(`${n} ${r}`); copias[n] = { n: 1, r }; const g = ganharSkill(e, n, r, 1, tabela); if (g.valeu || g.nova || g.subiu || g.veio) linhas.push(...linhasDoGanho(g, r, tabela)); }
        const peca = CH.trofeu(b, 'E').split(' of ')[0].split(' ').at(-1).toLowerCase(); if (peca) { e.itens = e.itens.filter(i => (anterior.itens || []).includes(i) || !i.toLowerCase().includes(peca)); for (let i = 0; i < saida.length; i++) if (/Items? obtained/i.test(saida[i])) saida[i] = saida[i].split('\n').filter(l => !(/^\*\*\[System\] Items? obtained/i.test(l) && l.toLowerCase().includes(peca))).join('\n'); }
        logoDepois([...linhas, ...CH.premiar(e, b, C.rankDoNivel(m0.ultimo?.id === id ? m0.ultimo.lv : b.lv[0]), guardarItem, dinheiro)].map(sys).join('\n'), id);
    }
    // ele saiu para caçar um bicho ou uma skill ("a snake with Thermal Vision"): fica marcado até ele matar a presa, ou por dois dias
    if (op.alvo) e.alvo = { ...op.alvo, d: e.dia }; else if (e.alvo && e.dia - e.alvo.d > 2) delete e.alvo;
    const cacada = (n) => !!e.alvo && ((e.alvo.n || []).includes(n) || !!e.alvo.a && (tabela[n]?.sente || []).includes(e.alvo.a));
    const nomeadas = [...new Set(morreu)].filter(id => String(op.msgUsuario || '').toLowerCase().includes(id.toLowerCase())).length;   // o texto matou, com linha, mais de um dos que ele nomeou
    const serie = m0 && op.pegarSempre && (op.presas?.length || nomeadas > 1) && e.hp > 0 && (!op.dado?.vive || op.dado.escapou);
    // a skill Thief pega tudo sozinha, mesmo quando o modelo esquece de dizer
    if (m0 && !serie && op.pegarSempre && morreu.length && !ganhas.length && m0.ultimo) {
        const linhas = []; const minha = (n) => e.skills.some(s => chaveNome(s.nome) === chaveNome(n) || EF.faz(s, tabela) && EF.ingrediente(n, EF.faz(s, tabela), tabela) && (EF.faz(s, tabela) === 'sentido' ? SE.artesDe({ nome: n }, tabela) : EF.tiposDaSkill({ nome: n }, tabela)).every(t => (s.tipos || []).includes(t)));   // a que a mestra já sabe também é dele
        // uma skill por abate, como a Unique Skill diz: primeiro a que ele ainda não tem, e das novas a que o jogo conhece
        const dele = Object.entries(m0.ultimo.skills || op.B.porNome.get(m0.ultimo.id)?.skills || {}).map(([n, r]) => ({ n, r, x: (tabela[n]?.unica ? -5 : 0) - (cacada(n) ? 9 : 0) + (minha(n) ? 2 : 0) + (tabela[n] ? 0 : 1) - RANKS.indexOf(r) / 20 })).sort((a, b) => a.x - b.x).slice(0, morreu.length);
        for (const { n: nome, r: rank } of dele) {
            ganhas.push(`${nome} ${rank}`); const r = ganharSkill(e, nome, rank, 1, tabela); copias[nome] = { n: (copias[nome]?.n || 0) + 1, r: rank };
            if (r.valeu || r.nova || r.subiu || r.veio) linhas.push(...linhasDoGanho(r, rank, tabela));
        }
        if (linhas.length) logoDepois(linhas.map(sys).join('\n'), m0.ultimo.id);
    }
    // o bicho sabia algo que falta a ele, e o modelo só anunciou cópia do que ele já tem: vem a que falta
    if (m0 && !serie && op.pegarSempre) for (const id of new Set(morreu)) {
        const b = op.B.porNome.get(id); if (!b || CH.ehChefe(b.porte) || b.corpo === 'humano' && b.p || id === e.alvo?.id || anterior.luta?.id !== id && !cru.toLowerCase().includes(b.nome.toLowerCase().replace(/^the /, ''))) continue; /* "Bioluminescent Beetle" não é o Stag beetle */ const dele = Object.entries(m0.ultimo?.id === id && m0.ultimo.skills || b.skills).filter(([n]) => !tabela[n]?.unica);
        const sabia = (n, l) => l.some(s => chaveNome(s.nome) === chaveNome(n) || EF.faz(s, tabela) && EF.ingrediente(n, EF.faz(s, tabela), tabela) && (EF.faz(s, tabela) === 'sentido' ? SE.artesDe({ nome: n }, tabela) : EF.tiposDaSkill({ nome: n }, tabela)).every(t => (s.tipos || []).includes(t)));
        const faltava = dele.filter(([n]) => !sabia(n, anterior.skills || [])); if (!faltava.length || faltava.some(([n]) => sabia(n, e.skills))) continue;
        const deOutro = (n) => morreu.some(o => o !== id && op.B.porNome.get(o)?.skills[n]); if (e.skills.some(s => !(anterior.skills || []).some(y => chaveNome(y.nome) === chaveNome(s.nome)) && !deOutro(s.nome))) continue;   // o modelo já deu uma nova dela, mesmo inventada
        const [n, r] = faltava.sort((x, y) => RANKS.indexOf(y[1]) - RANKS.indexOf(x[1]))[0]; ganhas.push(`${n} ${r}`); copias[n] = { n: 1, r }; const l = linhasDoGanho(ganharSkill(e, n, r, 1, tabela), r, tabela); if (l.length) logoDepois(l.map(sys).join('\n'), id);
    }
    // a presa que ele escolheu e caçou dá tudo o que sabe; bicho que só apareceu no caminho dá uma skill
    if (m0 && !serie && op.pegarSempre && morreu.length && m0.ultimo && e.alvo) {
        const dele = Object.entries(m0.ultimo.skills || op.B.porNome.get(m0.ultimo.id)?.skills || {}).filter(([n]) => !tabela[n]?.unica);
        if (m0.ultimo.id === e.alvo.id || dele.some(([n]) => cacada(n))) {
            const linhas = []; for (const [n, r] of dele) if (!ganhas.some(g => g.startsWith(`${n} `))) { ganhas.push(`${n} ${r}`); copias[n] = { n: 1, r }; linhas.push(...linhasDoGanho(ganharSkill(e, n, r, 1, tabela), r, tabela)); }
            if (linhas.length) logoDepois([`The hunt was yours: everything the ${m0.ultimo.id} knew is taken.`, ...linhas].map(sys).join('\n'), m0.ultimo.id); delete e.alvo;
        }
    }
    // a skill que só existe uma vez vem sempre, mesmo que o modelo tenha contado outra; e ela não aparece em mais ninguém
    if (m0 && morreu.length && m0.ultimo) {
        const dele = m0.ultimo.skills || op.B.porNome.get(m0.ultimo.id)?.skills || {};
        for (const n of Object.keys(dele).filter(n => tabela[n]?.unica)) {
            if (op.pegarSempre && !e.skills.some(s => s.nome === n)) { ganhas.push(`${n} ${dele[n]}`); logoDepois(linhasDoGanho(ganharSkill(e, n, dele[n], 1, tabela), dele[n], tabela).map(sys).join('\n'), m0.ultimo.id); }
            e.unicas = [...new Set([...(e.unicas || []), n])];
        }
        // sem cópias no mundo, ela cresce quando ele vence alguém do nível dela, uma vez por dia
        for (const k of e.skills) if (tabela[k.nome]?.unica && !dele[k.nome] && metaDoRank(k) && RANKS.indexOf(C.rankDoNivel(m0.ultimo.lv)) >= RANKS.indexOf(k.rank) && (e.treinos ??= {})[k.nome] !== e.dia) {
            e.treinos[k.nome] = e.dia; const de = k.rank; somar(k, PONTOS_COPIA); if (k.rank !== de) logoDepois(sys(`SKILL RANK UP! ${k.nome} (${de} → ${k.rank}): ${efeito(k, tabela)}`), m0.ultimo.id);
        }
    }
    // "I hunt a thought louse, then a sorrow finch": cada presa da mensagem que o dado já deu a ele rende tudo o que sabia, uma vez
    if (serie) {
        const dadas = Object.fromEntries(Object.entries(copias).map(([n, c]) => [n, c.n]));   // o que as linhas do modelo já entregaram
        // a primeira morreu "a row of legs at a time" e o modelo esqueceu a linha: se o dado a deu e a caça seguiu para as outras, ela caiu
        const primeira = op.alvo?.id && (morreu.includes(op.alvo.id) || !op.dado?.escapou && op.dado?.res !== 'ruim') ? [{ id: op.alvo.id, lv: (anterior.luta?.id === op.alvo.id ? anterior.luta.lv : 0) || m0.visto(op.B.porNome.get(op.alvo.id)) || C.nivelDe(op.B.porNome.get(op.alvo.id), e, m0.semente) }] : [];
        // o dado disse que ele não a acharia, mas o texto a matou com linha e tudo: vale o que ele leu
        const lidas = [...new Set(morreu)].filter(id => id !== op.alvo?.id && !(op.presas || []).some(p => p.id === id) && String(op.msgUsuario || '').toLowerCase().includes(id.toLowerCase()) && !CH.ehChefe(op.B.porNome.get(id)?.porte)).map(id => ({ id }));
        for (const { id, lv } of [...primeira, ...(op.presas || []), ...lidas]) {
            const b = op.B.porNome.get(id); if (!b) continue; const linhas = [];
            if (!morreu.includes(id)) {
                if (!new RegExp(`\\b${esc(b.nome.split(' ').at(-1))}`, 'i').test(prosa)) continue;   // o texto nem chegou nela: fica para a próxima
                const x = C.expAbate(lv, e.lv, b.porte); expTotal += x; morreu.push(id); linhas.push(`${id} killed. +${x} EXP.`);
            }
            const dela = C.novaLuta(b, lv ?? m0.visto(b) ?? C.nivelDe(b, e, m0.semente), e, m0.semente).skills || b.skills;   // um indivíduo único sabe uma a mais
            for (const [n, r] of Object.entries(dela)) { if (tabela[n]?.unica) continue; if (dadas[n] > 0) { dadas[n]--; continue; } ganhas.push(`${n} ${r}`); copias[n] = { n: (copias[n]?.n || 0) + 1, r }; linhas.push(...linhasDoGanho(ganharSkill(e, n, r, 1, tabela), r, tabela)); }
            if (linhas.length) logoDepois(linhas.map(sys).join('\n'), id);
        }
        delete e.alvo;
    }
    const ninhada = op.covil || anterior.covil; const maeCaiu = !!ninhada && (morreu.some(id => CV.daCasa(ninhada, id) && CH.ehChefe(op.B?.porNome.get(id)?.porte)) || !!ninhada.x && ninhada.l && !ninhada.h);
    // "then I kill every single monster here": com a mãe morta, os filhotes caem junto, contados numa linha
    if (m0 && op.pegarSempre && ninhada && morreu.some(id => CH.ehChefe(op.B.porNome.get(id)?.porte)) && CV.matarTodos(op.msgUsuario) && !morreu.some(id => op.B.porNome.get(id)?.porte === 'enxame')) {
        const b = op.B.bichos.filter(b => b.porte === 'enxame' && CV.daCasa(ninhada, b.nome) && b.lv[0] <= e.lv).sort((a, c) => a.lv[0] - c.lv[0])[0];
        if (b) { const k = 8 + C.sorteio(`${m0.semente}${b.nome}${e.dia}${op.msgUsuario}`) % 9; const x = k * C.expAbate(b.lv[0], e.lv, b.porte); expTotal += x; morreu.push(b.nome); (abates[b.nome] ??= { k: 0 }).k += k; saida.push(sys(`${b.nome} killed (x${k}). +${x} EXP.`)); }
    }
    // o saco de ovos que a mãe guardava: aberto, com ela morta, dá o que só um ninho inteiro sabe
    const abriu = m0 && !!ninhada && CV.abriuOvos(op.msgUsuario, prosa);
    if (m0 && op.pegarSempre && ninhada && !ninhada.h && maeCaiu && (abriu || ninhada.s) && tabela['Hive Mind']) {
        ganhas.push('Hive Mind E'); saida.push(...['The heart of the nest is broken, and what it knew has nowhere else to go.', ...linhasDoGanho(ganharSkill(e, 'Hive Mind', 'E', 1, tabela), 'E', tabela)].map(sys));
    }
    // pisou em dez aranhinhas: são dez cópias, e não uma. As que o modelo não contou entram aqui, divididas entre as skills do bicho
    if (m0 && op.pegarSempre) for (const [id, { k, outro }] of Object.entries(abates)) {
        if (k < 2) continue; const b = outro ? [] : Object.entries(op.B.porNome.get(id)?.skills || e.bichos?.[id]?.s || (anterior.luta?.id === id && anterior.luta.skills) || {}); const tidas = Object.keys(copias);
        const dele = b.length ? b : Object.keys(abates).length === 1 && tidas.length === 1 ? [[tidas[0], copias[tidas[0]].r]] : []; if (!dele.length) continue;
        let falta = k - dele.reduce((t, [n]) => t + (copias[n]?.n || 0), 0); const mais = {};
        while (falta-- > 0) { const [n] = dele.reduce((a, c) => ((copias[c[0]]?.n || 0) + (mais[c[0]] || 0) < (copias[a[0]]?.n || 0) + (mais[a[0]] || 0) ? c : a)); mais[n] = (mais[n] || 0) + 1; }
        const linhas = []; for (const [n, r] of dele) if (mais[n]) { const g = ganharSkill(e, n, r, mais[n], tabela); if (!ganhas.includes(`${n} ${r}`)) ganhas.push(`${n} ${r}`); if (g.valeu || g.nova || g.subiu || g.veio) linhas.push(...linhasDoGanho(g, r, tabela, mais[n] > 1 ? ` x${mais[n]}` : '')); }
        if (!linhas.length) continue; const i = saida.findLastIndex(l => /^\*\*\[System\]/.test(l) && /Skill stolen|SKILL (?:ACQUIRED|RANK UP)|absorbs/i.test(l) && dele.some(([n]) => l.includes(n)));
        if (i >= 0) saida[i] += `\n${linhas.map(sys).join('\n')}`; else logoDepois(linhas.map(sys).join('\n'), id);   // a conta das cópias vem depois da que o modelo escreveu
    }
    {   // "Web Prison (D) grows: 3/18" e, mais abaixo, "is now at 6/18": fica a conta final
        const fim = saida.join('\n'); for (let i = 0; i < saida.length; i++) if (/ grows: \d/.test(saida[i])) saida[i] = saida[i].split('\n').filter(l => { const k = l.match(/^\*\*\[System\] (.+?) \([A-Z+]+\) grows: \d/)?.[1]; return !k || !new RegExp(`(?:${esc(k)} \\([A-Z+]+\\) is now at|RANK UP! ${esc(k)} )`).test(fim); }).join('\n');
        for (let i = saida.length - 1; i >= 0; i--) if (saida[i] === '') saida.splice(i, 1);
    }
    // "I hunt a giant centipede ... then I fuse all my venoms": o que ele roubou nesta mesma resposta entra na mestra que acabou de nascer, em qualquer ordem
    if (m0) for (const mestra of e.skills.filter(k => EF.faz(k, tabela) && !(anterior.skills || []).some(a => a.nome === k.nome))) {
        const linhas = []; for (const k of e.skills.filter(k => k !== mestra && !EF.faz(k, tabela) && !(anterior.skills || []).some(a => a.nome === k.nome) && EF.ingrediente(k.nome, EF.faz(mestra, tabela), tabela))) { e.skills = e.skills.filter(x => x !== k); linhas.push(...linhasDoGanho(ganharSkill(e, k.nome, k.rank, 1, tabela), k.rank, tabela)); }
        if (linhas.length) { const i = saida.findLastIndex(l => l.includes(`→ ${mestra.nome}`)); if (i >= 0) saida[i] += `\n${linhas.map(sys).join('\n')}`; else saida.push(...linhas.map(sys)); }
    }
    for (const s of e.skills) delete s.subiuAgora;
    const doNinho = op.covil || (e.covil && e.covil.d >= e.dia - 2 ? e.covil : null);
    if (m0 && doNinho) { const mortos = Object.fromEntries(Object.entries(abates).map(([id, a]) => [id, { k: a.k }])); for (const id of morreu) mortos[id] ??= { k: 1 }; e.covil = CV.depois(doNinho, mortos, op.B, e); if (abriu) { e.covil.s = 1; if (ganhas.includes('Hive Mind E')) e.covil.h = 1; } }
    if (expTotal) {
        e.exp += m0 ? expTotal : Math.min(expTotal, Math.round(precisa(e.lv) * 1.5) + 50);
    }
    const subiu = e.exp >= precisa(e.lv);
    const caiu = m0 && (op.dado?.mortal || danoHp >= hpAntes && !cura.HP && !op.dado?.leva); if (caiu) e.exp = Math.min(e.exp, precisa(e.lv) - 1);
    const niveis = caiu ? [] : subirNiveis(e, op.auto);   // o nível enchia o HP e desfazia a morte
    if (expTotal) {
        // escreve o total de EXP na última linha que falou de EXP e anuncia o nível logo abaixo
        for (let i = saida.length - 1; i >= 0; i--) {
            if (!/^\*\*\[System\]/.test(saida[i])) continue;
            const ls = saida[i].split('\n');
            const k = ls.findLastIndex(l => /\bEXP\b/i.test(l) && !l.includes('@EXP@')); if (k < 0) continue;
            if (!subiu) ls[k] = ls[k].replace(/[.!]*\s*\*\*$/, `. (EXP ${e.exp}/${precisa(e.lv)})**`);
            saida[i] = [...ls, ...niveis.map(sys)].join('\n'); niveis.escritos = true;
            break;
        }
    }
    // skill usada em luta contra alguém do rank dela (ou maior) também aprende
    if (m0 && (e.luta || m0.ultimo)) {
        const rk = RANKS.indexOf(C.rankDoNivel((m0.ultimo || e.luta).lv));
        for (const k of e.skills) {
            const usou = new RegExp(`\\b${k.nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(`${op.msgUsuario || ''}\n${prosa}`) || (danoHp > 0 && /defense/.test(tabela[k.nome]?.tipo || ''));
            if (!usou || RANKS.indexOf(k.rank) > rk || ganhas.some(g => g.startsWith(k.nome + ' '))) continue;
            const de = k.rank; somar(k, 1); if (k.rank !== de) saida.push(sys(`SKILL RANK UP! ${k.nome} (${de} → ${k.rank}): ${efeito(k, tabela)}`));
        }
    }
    // o dado mandou o golpe entrar e o modelo esqueceu de anunciar: a conta é feita do mesmo jeito
    const brigou = /\b(blow|hits?|slams?|bites?|claws?|slash\w*|stab\w*|blood|pain|strikes?|lunges?|fangs?|blade|charges?|wound\w*|swings?)\b/i.test(prosa);
    if (m0 && op.dado?.dano && !danoHp && hpExato === null && !niveis.length && brigou) { danoHp = op.dado.dano; saida.push(sys(`HP -${danoHp}.`)); }
    // HP e MP: vale o que o modelo escreveu na linha de cena; se ele só copiou o valor antigo, vale o dano anunciado
    const c = cena ? lerCena(cena, e, `${prosa}\n${op.msgUsuario || ''}`, jogador, diasPulados(op.msgUsuario), /\bI\b[^.!?"]{0,40}\b(?:sleep|fall asleep|go to bed|nap|spend the night)\b|\b(?:durmo|vou dormir)\b/i.test(op.msgUsuario || '') && /\b(?:you (?:\w+ )?(?:sleep|wake|dream|drift|doze|slept)|your dreams?|sleep (?:takes|comes|finds)|(?:shallow|fitful|deep|dreamless) (?:sleep|rest|slumber))\b/i.test(prosa)) : {};
    if (nivelDito > e.lv) {   // nível recusado: o HP e o MP da linha de cena são os do nível inventado
        c.hp = undefined; c.mp = undefined;
        const custo = gastoMp || mpExato !== null ? 0 : anterior.skills.filter(k => new RegExp(`\\b${k.nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(cru)).reduce((a, k) => a + Math.max(0, ...[...efeito(k, tabela).matchAll(/(\d+) MP/g)].map(x => +x[1])), 0);
        if (custo) c.mp = Math.max(0, mpAntes - custo);
    }
    /** Quanto custam as skills dele que aparecem na narração e não têm conta própria (sombra, mente, dose). */
    const outrasNaCena = () => { const minhas = new Set([...(op.sombra?.feito || []).map(x => x.s), ...(op.mente?.s || []), op.eu?.s].filter(Boolean)); return anterior.skills.filter(k => !minhas.has(k.nome) && new RegExp(`\\b${k.nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(prosa)).reduce((a, k) => a + +((tabela[k.nome]?.base || k.desc || '').match(/(\d+) MP(?! a minute)/)?.[1] || 0), 0); };
    if (!niveis.length) {
        // o modelo às vezes baixa HP e MP à toa na linha de cena: sem ferimento na história, o HP fica; o MP cai pelo custo da skill usada
        const ferido = danoHp > 0 || feriu(prosa);
        if (c.hp !== undefined && c.hp < hpAntes && !ferido) c.hp = hpAntes;
        // "HP 115/115" de quem tem 170 é número inventado; e quando o dado disse que ele não apanhou, não apanhou
        if (m0 && c.hp > 0 && c.hp < hpAntes && !danoHp && hpExato === null && (c.hpDe && c.hpDe !== e.hpMax || op.dado?.tipo === 'luta' && !op.dado.dano)) c.hp = hpAntes;
        if (m0 && c.mp < mpAntes && !gastoMp && mpExato === null && (mpNegado || c.mpDe && c.mpDe !== e.mpMax || op.eu || op.oficio || op.mente || op.sombra || /\b(?:SKILL FUSION|Skills? fus)/i.test(`${cru}\n${saida.join('\n')}`))) c.mp = m0 && !op.dado && (op.sombra || op.mente || op.eu) ? Math.max(c.mp, mpAntes - outrasNaCena()) : mpAntes;   // fundir não custa; a dose e o que ele fabrica o código já cobra
        if (c.mp !== undefined && c.mp < mpAntes && !gastoMp && mpExato === null) {
            const meu = cru.split('\n').filter(l => !/\bDetected\b|\bSkills:/i.test(l)).join('\n');   // a janela do inimigo cita "Poison Bite", e não foi ele que usou
            const custos = anterior.skills.filter(k => new RegExp(`\\b${k.nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(meu)).map(k => Math.max(0, ...[...efeito(k, tabela).matchAll(/(\d+) MP/g)].map(x => +x[1])));
            const custo = custos.reduce((a, b) => a + b, 0);
            if (custo && mpAntes - c.mp > custo * 2) c.mp = mpAntes - custo; else if (custos.length && !custo) c.mp = Math.max(c.mp, mpAntes - Math.ceil(e.mpMax * 0.1));   // só citou skills que não gastam: "MP 0/250" é invenção
            // nenhuma skill citada: sem sinal de magia dele, o MP não cai; com sinal, cai pouco
            if (!custos.length) {
                const magia = prosa.split(/(?<=[.!?…"”])\s+/).some(f => /\b(?:you|your)\b/i.test(f) && /\byour? (?:mana|magic|spell|power|venom)\b|\byou (?:\w+ )?(?:cast|conjure|channel|summon)\b|\byour (?:\w+ ){0,2}(?:palms?|hands?|skin|eyes|fingers?|arms?|body)\b[^.]{0,30}\b(?:glow|flar|shin|light)\w*|\byou (?:\w+ )?(?:shoot|spit|fire|throw|launch|spin)\b[^.]{0,24}\b(?:webs?|silk)\b/i.test(f))
                    || !op.vive && anterior.skills.some(k => k.nome.split(' ').some(w => w.length > 3 && new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i').test(op.msgUsuario || '')));
                c.mp = magia ? Math.max(c.mp, mpAntes - Math.ceil(e.mpMax * 0.1)) : mpAntes;
            }
        }
        if (mpDaTabela && !cura.MP && mpExato === null && c.mp !== undefined && c.mp > mpAntes - gastoMp && c.mp <= mpAntes) c.mp = mpAntes - gastoMp;
        if (gastoMp && mpExato === null && c.mp !== undefined && c.mp < mpAntes - gastoMp) c.mp = mpAntes - gastoMp;   // o gasto anunciado é o que ele vê
        // a poção que ele bebeu cura e sai da bolsa, mesmo que o modelo esqueça a linha
        const gole = m0 && bebeuPocao(op.msgUsuario, prosa, anterior.itens || []);
        if (gole) {
            if (!cura[gole.tipo]) { cura[gole.tipo] = Math.round((gole.tipo === 'HP' ? e.hpMax : e.mpMax) * gole.parte);
                const k = saida.findIndex(l => !/^\*\*\[System\]|^@/.test(l) && BEBEU.test(l.replace(/["“][^"”]*["”]/g, ' '))); saida.splice(k < 0 ? saida.length : k + 1, 0, sys(`${gole.tipo} +${cura[gole.tipo]}.`)); }
            if (!usouItem) e.itens = tirarItem(e.itens, contar(gole.item).n);
        }
        // HP ou MP que sobe só na linha de cena, sem nada na história que cure: engano de cópia
        if (m0 && !SAROU.test(`${prosa}\n${op.msgUsuario || ''}`) && !(c.dia > anterior.dia)) { if (c.hp > hpAntes && !cura.HP) c.hp = hpAntes; if (c.mp > mpAntes && !cura.MP) c.mp = mpAntes; }
        if (cura.HP) { c.hp = undefined; hpExato = null; } if (cura.MP) { c.mp = undefined; mpExato = null; }
        const mudou = c.hp !== undefined && c.hp !== hpAntes;
        if (m0 && danoHp) e.hp = hpAntes - danoHp;   // inimigo conhecido: vale a conta do código
        else if (hpExato !== null) e.hp = hpExato; else if (mudou) { e.hp = m0 ? Math.max(c.hp, hpAntes - (c.hp && !op.dado && e.luta ? C.danoCerto(hpAntes - c.hp, '', e, m0) : Math.round(e.hpMax * (!c.hp || op.dado || anterior.luta ? 0.35 : 0.15)))) : c.hp; if (m0 && e.hp < hpAntes) saida.push(sys(`HP -${hpAntes - e.hp}.`)); } else e.hp = hpAntes - danoHp;   // perdeu só na linha de cena: ele precisa ver quanto
        const mudouMp = c.mp !== undefined && c.mp !== mpAntes;
        // a skill que ele usou na luta custa o que a ficha diz, mesmo que o modelo esqueça: a que ele citou, a que o código escolheu, a teia ou o veneno que pegou
        if (m0 && op.dado && !gastoMp && mpExato === null && !mudouMp && !cura.MP) {   // as da sombra têm linha e conta próprias, logo abaixo
            const pedido = EF.semFusao(String(op.msgUsuario || '').replace(/["“][^"”]*["”]/g, ' ')).toLowerCase(); const agora = new Set((op.dado.ef || []).filter(x => x.n === 0).map(x => x.s)); const daSombra = new Set([...(op.sombra?.feito || []), ...(op.sentido?.feito || [])].map(x => x.s));
            const usadas = anterior.skills.filter(k => k.nome !== op.eu?.s && !daSombra.has(k.nome) && (k.nome === op.sozinha || agora.has(k.nome) || pedido.includes(k.nome.toLowerCase()))).map(k => [k.nome, +((tabela[k.nome]?.base || k.desc || '').match(/(\d+) MP(?! a minute)/)?.[1] || 0)]).filter(([, n]) => n);
            const total = Math.min(mpAntes, usadas.reduce((a, [, n]) => a + n, 0)); if (total) { gastoMp = mpOutras = total; saida.push(sys(`MP -${total}. (${usadas.map(([n]) => n).join(', ')})`)); }
        }
        if (mpExato !== null) e.mp = mpExato; else if (mudouMp) e.mp = c.mp; else e.mp = mpAntes - gastoMp;
        const descansou = /\b(slept|you sleep|you wake|woke up|a good night|full night|next morning)\b/i.test(prosa);
        const calmo = !(op.eu || e.dose) && !danoHp && hpExato === null && !mudou && !/\b(attack|blood|wound|claw|strike|fight|slash)/i.test(prosa);
        const cativo = (anterior.condicoes || []).includes('Captive') || e.condicoes.includes('Captive');
        if (descansou && !mudou && cativo) { if (!danoHp) e.hp = Math.min(e.hpMax, Math.max(e.hp, hpAntes + Math.round(e.hpMax * 0.12))); e.mp = Math.min(e.mpMax, e.mp + Math.round(e.mpMax * 0.25)); }   // no chão da carroça ninguém acorda inteiro
        else if (descansou && !mudou) { e.hp = e.hpMax; e.mp = e.mpMax; }
        else if (cura.HP || cura.MP) { e.hp += cura.HP; e.mp += cura.MP; }
        else if (calmo && !gastoMp && mpExato === null && !mudouMp) { e.hp += Math.ceil(e.hpMax * 0.05); e.mp += Math.ceil(e.mpMax * 0.1); }
    }
    // tentou de novo um veneno que nunca roubou: na terceira dose ela aprende sozinha, sem precisar achar o bicho
    if (m0) for (const x of [...(op.dado?.ef || []).filter(x => x.n === 0), ...(op.eu ? [op.eu] : []), ...(op.oficio?.novo ? [{ s: op.oficio.skill, t: op.oficio.novo }] : []), ...(op.mente?.feito || []).filter(x => x.novo && x.res !== 'nao').map(x => ({ s: x.s, t: x.a })), ...[...(op.sombra?.feito || []), ...(op.sentido?.feito || [])].filter(x => x.novo && x.res !== 'nao').map(x => ({ s: x.s, t: x.a }))]) {
        const k = e.skills.find(k => k.nome === x.s && EF.FAMILIAS.includes(EF.faz(k, tabela))); const sei = k && EF.tiposDaSkill(k, tabela); if (!k || sei.includes(x.t) || !({ mente: EF.ehArte, sombra: EF.ehSombra, sentido: EF.ehSentido, defesa: EF.ehDefesa }[EF.faz(k, tabela)]?.(x.t) ?? EF.TIPOS_VENENO.includes(x.t))) continue;
        const n = ((k.tenta ||= {})[x.t] || 0) + 1; if (n < 3) { k.tenta[x.t] = n; continue; } delete k.tenta[x.t]; if (!Object.keys(k.tenta).length) delete k.tenta; k.tipos = [...sei, x.t]; const m = metaDoRank(k), de = k.rank; if (m) somar(k, Math.max(1, Math.round(m * 0.1)));
        saida.push(sys(`${k.nome} works out a new kind on its own: ${EF.nomesDosTipos([x.t])}.${k.rank !== de ? ` RANK UP! (${de} → ${k.rank})` : m ? ` ${k.nome} (${k.rank}) is now at ${k.prog}/${m}.` : ''}`));
    }
    if (m0 && op.oficio && e.hp > 0) { saida.push(...OF.guardar(e, op.oficio).map(sys)); if (e.mp >= mpAntes || !gastoMp) e.mp = Math.min(e.mp, mpAntes - op.oficio.mp); }
    if (m0 && op.mente && e.hp > 0) {   // o que ele fez na cabeça dos outros: o MP, quem ficou preso, e a skill que aprende com quem está à altura dela
        // o modelo cobra a mana da mente do jeito dele ("MP -10"), e o código já cobrou pela tabela: vale a tabela, numa linha só
        if (op.mente.mp && !op.dado && gastoMp && e.mp < mpAntes - op.mente.mp && !(anterior.skills || []).some(k => !op.mente.s.includes(k.nome) && String(op.msgUsuario || '').toLowerCase().includes(k.nome.toLowerCase()))) {
            for (let i = saida.length - 1; i >= 0; i--) saida[i] = String(saida[i]).split('\n').filter(l => !/^\W*\[System\]\W*MP\s*[-−–]\s*\d+[^\n]{0,40}$/i.test(l)).join('\n'); for (let i = saida.length - 1; i >= 0; i--) if (!saida[i].trim()) saida.splice(i, 1);
            e.mp = Math.max(0, mpAntes - op.mente.mp);
        }
        saida.push(...MT.guardar(e, op.mente).map(sys)); if (op.mente.mp && (e.mp >= mpAntes || !gastoMp)) e.mp = Math.min(e.mp, mpAntes - op.mente.mp);
        for (const x of op.mente.feito || []) { const k = x.res === 'sim' && x.d >= 0 && x.n && e.skills.find(k => k.nome === x.s); if (!k || !metaDoRank(k) || (e.treinos ??= {})[k.nome] === e.dia) continue; e.treinos[k.nome] = e.dia; const de = k.rank; somar(k, 1); if (k.rank !== de) saida.push(sys(`SKILL RANK UP! ${k.nome} (${de} → ${k.rank}): ${efeito(k, tabela)}`)); }
    }
    MT.envelhecer(e);
    if (m0 && e.hp > 0 && (op.sombra || op.sentido || e.achei || e.oculto || ['furtivo', 'fuga'].includes(op.dado?.tipo))) {   // escondido, visto, ou longe dali; e a mana das artes da sombra
        // "Nightwalker (D) - Invisibility active. MP 142/160.": a linha do código já diz isso
        const feitos = [...(op.sombra?.feito || []), ...(op.sentido?.feito || [])]; const dela = feitos.map(x => x.s.toLowerCase()); const sobra = (l) => /^\W*\[System\]/i.test(l) && dela.some(n => l.toLowerCase().includes(n)) && /\b(?:used|using|activated?|active|spent|consumed|cast|success\w*|damage|MP)\b/i.test(l) && !/\b(?:rank up|acquired|fusion|level up|learned|earned|stolen|detected|killed|HP|EXP|item)\b/i.test(l);
        if (dela.length) for (let i = saida.length - 1; i >= 0; i--) { const l = String(saida[i]).split('\n').filter(l => !sobra(l)); if (l.length !== String(saida[i]).split('\n').length) { saida[i] = l.join('\n'); if (!saida[i].trim()) saida.splice(i, 1); } }
        const mp = (op.sombra?.mp || 0) + (op.sentido?.mp || 0); const alvo = Math.max(0, mpAntes - mpOutras - mp); if (mp && !op.dado?.ef?.length && gastoMp && e.mp < alvo) {   // o modelo cobrou do jeito dele: vale a tabela
            for (let i = saida.length - 1; i >= 0; i--) { saida[i] = String(saida[i]).split('\n').filter(l => !/^\W*\[System\]\W*MP\s*[-−–]\s*\d+[^\n]{0,40}$/i.test(l)).join('\n'); if (!saida[i].trim()) saida.splice(i, 1); }
            e.mp = alvo;
        } else if (mp && (e.mp >= mpAntes - mpOutras || !gastoMp)) e.mp = Math.min(e.mp, alvo);
        saida.push(...SB.guardar(e, op.sombra, op.dado).map(sys)); saida.push(...SE.guardar(e, op.sentido).map(sys));
        for (const x of feitos) { const k = x.res === 'sim' && (x.d ?? 0) >= 0 && e.skills.find(k => k.nome === x.s); if (!k || !metaDoRank(k) || (e.treinos ??= {})[k.nome] === e.dia) continue; e.treinos[k.nome] = e.dia; const de = k.rank; somar(k, 1); if (k.rank !== de) saida.push(sys(`SKILL RANK UP! ${k.nome} (${de} → ${k.rank}): ${efeito(k, tabela)}`)); }
    }
    if (m0 && e.hp > 0) {   // o remédio que ele usou fecha a condição e sai da bolsa, a faca que se perdeu também, e a peça paga na forja fica anotada
        const rem = OF.remedio(anterior, op.msgUsuario); if (rem) { const ainda = rem.some.filter(c => e.condicoes.includes(c)); e.condicoes = e.condicoes.filter(c => !rem.some.includes(c)); e.feridas = (e.feridas || []).filter(f => !rem.some.includes(f.n)); if (!usouItem) e.itens = tirarItem(e.itens, rem.item); if (ainda.length) saida.push(sys(`Condition removed: ${ainda.join(', ')}. (${rem.item})`)); }
        if (op.dado?.faca && e.itens.some(i => contar(i).n === op.dado.faca)) e.itens = tirarItem(e.itens, op.dado.faca);
        OF.anotar(e, anterior, op.encomenda, prosa, e.cobre < anterior.cobre || saida.some(l => /\[System\][^\n]*[-−–]\s*\d+ (?:gold|silver)/i.test(l)));
    }
    // Regeneration: a tabela diz quanto por minuto. Numa luta a resposta dura perto de um minuto; fora dela, uns três; se a hora do dia mudou, passou muito mais
    if (m0 && e.hp > 0 && e.hp < e.hpMax) {
        const porMin = Math.max(0, ...e.skills.map(k => (/regenerat|regrow|royal jelly/i.test(k.nome) ? +(efeito(k, tabela).match(/(\d+)% HP a minute/)?.[1] || (tabela[k.nome] ? 0 : 1 + RANKS.indexOf(k.rank))) : 0)));
        if (porMin) { const min = danoHp || e.luta || anterior.luta ? 1 : c.hora && c.hora !== anterior.hora ? 45 : 3; e.hp += Math.ceil(e.hpMax * Math.min(1, porMin * min / 100)); }
    }
    // o veneno no próprio sangue: força agora, HP a cada resposta. Não mata: antes disso o corpo o põe para fora
    if (m0 && (op.eu || e.dose)) {
        const nova = !!op.eu, d = op.eu ? { ...op.eu } : e.dose; const custo = EF.contaEmMim(d, e.hpMax).hp; d.f--; const acaba = d.f <= 0 || e.hp <= custo + 1 || !nova && !e.luta && !op.dado; const paga = e.hp > custo + 1 ? custo : 0;
        if (e.hp > 0) { e.hp = Math.min(e.hpMax, e.hp) - paga; if (nova) e.mp -= 5; const o = d.t === 'rage' ? 'stronger, with no guard' : 'stronger and faster'; const hp = paga ? ` HP -${paga}.` : ''; saida.push(sys(nova ? `${d.s} in your own blood: ${o} for ${d.f + 1} exchanges.${hp} MP -5.` : `${d.s} burns in your blood.${hp}${acaba ? ' It wears off.' : ''}`)); }
        if (acaba || e.hp <= 0) delete e.dose; else e.dose = d;
    }
    e.hp = Math.min(e.hpMax, Math.round(e.hp)); e.mp = Math.max(0, Math.min(e.mpMax, Math.round(e.mp)));
    
    // "Towards the Tannery", sem a cidade: ele não saiu dela
    if (c.lugar && !c.lugar.includes(',') && e.lugar.includes(',') && !op.viagem && /\b(?:tannery|alley\w*|streets?|square|market|docks?|inn|tavern|shed|gate|wharf|pier|warehouses?|guild\w*|chapel|shop|cellar|rooms?|stables?|smithy|forge|bridge|well|rooftops?|lane|palisade|barracks|jail|cells?)\b/i.test(c.lugar)) {
        const a = e.lugar.split(',')[0].trim(); if (!c.lugar.toLowerCase().includes(a.toLowerCase()) && !C.BRAVO.has(C.terreno(e.lugar, e.terr))) c.lugar = `${a}, ${c.lugar.replace(/^(?:towards?|near|heading (?:to|for)|outside|inside)\s+/i, '').replace(/^The /, 'the ')}`;
    }
    // "Deepening shadows" é a luz, e não um lugar
    if (c.lugar && e.lugar && /^(?:the )?(?:deep\w*|gather\w*|grow\w*|thick\w*|heavy|total|utter|near|cold|silent|quiet)?\s*(?:shadows?|darkness|dark|silence|gloom|twilight|dusk|dawn|night|fog|mist|rain|storm|day(?: \d+)?|morning|afternoon|evening|nowhere|same(?: place| location)?|unchanged)$/i.test(c.lugar.trim())) c.lugar = e.lugar;
    // "The Ridge Trail" dentro da mata: a mata continua na frente do nome, senão o jogo esquece em que terra está
    if (c.lugar && !c.lugar.includes(',') && !op.viagem && op.M) {
        const a = e.lugar.split(/,/)[0].trim(); const mata = /^(?:the )?(?:Wildmarch|Greenveil|Webwood|Ashen Steppes|Shattered Reach|Hollow Barrow)$/i.test(a); const nome = c.lugar.toLowerCase().replace(/^the /, '');
        const doMundo = op.M.entradas.some(x => x.k.some(k => /^[A-Z]/.test(k) && k.length > 3 && nome.includes(k.toLowerCase().replace(/^the /, '')))) || op.M.regioes.some(r => (r.povoados || []).some(p => p.nomes.some(n => /^[A-Z]/.test(n) && nome.includes(n.toLowerCase().replace(/^the /, '')))));
        if (mata && !doMundo && !/\b(?:road|gates?|town|city|village|inn|tavern|harbou?r|outside|outskirts|edge of)\b/i.test(c.lugar)) c.lugar = `${a}, ${c.lugar.replace(/^The /, 'the ')}`;
    }
    // "The Silver Grove" depois de "Wildmarch, the Silver Grove": é o mesmo lugar, e o nome completo fica
    if (c.lugar && !c.lugar.includes(',') && e.lugar.includes(',')) { const nu = (t) => t.trim().toLowerCase().replace(/^the /, ''); if (nu(e.lugar.split(',').slice(1).join(',')) === nu(c.lugar)) c.lugar = e.lugar; }
    // "Greywater docks" depois de "Greywater, docks": a cidade continua sendo a cidade
    if (c.lugar && !c.lugar.includes(',')) { const a = e.lugar.split(',')[0].trim(); const w = c.lugar.split(' ')[0]; if (w !== a && a.length > 5 && !/\s/.test(a) && c.lugar.includes(' ') && w.slice(0, 5) === a.slice(0, 5) && Math.abs(w.length - a.length) < 4 && !prosa.includes(w)) c.lugar = a + c.lugar.slice(w.length); if (a.length > 3 && c.lugar.startsWith(`${a} `) && /^[a-z]|^(?:The|Old|North|South|East|West|Upper|Lower|Market|Docks?|Gate|Square|Harbou?r)\b/.test(c.lugar.slice(a.length + 1))) c.lugar = `${a}, ${c.lugar.slice(a.length + 1)}`; }
    if (c.lugar && e.lugar) {   // "North of the slaver camp, the Wildmarch", "The Wildmarch, north...": a cidade ou a mata vem primeiro e sem artigo
        const a = e.lugar.split(',')[0].trim(); const sem = (t) => t.replace(/^the /i, '').trim().toLowerCase(); const ps = c.lugar.split(/\s*,\s*/);
        if (a.length > 3 && ps[0] !== a) { const i = ps.findIndex(p => sem(p) === sem(a)); if (i >= 0) c.lugar = [a, ...ps.filter((_, k) => k !== i)].join(', '); }
    }
    if (c.lugar && op.M) {   // "Greyweather, docks alleyway": nome de cidade deformado que não está no texto
        const n = c.lugar.split(/[ ,]/)[0]; const cidades = op.M.regioes.flatMap(r => (r.povoados || []).flatMap(p => p.nomes)).filter(x => /^[A-Z][a-z]{6,}$/.test(x));
        if (n.length > 6 && !cidades.includes(n) && !prosa.includes(n) && !op.M.entradas.some(x => x.k.some(k => k.includes(n)))) { const c1 = cidades.find(x => x.slice(0, 5) === n.slice(0, 5) && (e.lugar.includes(x) || distancia(x.toLowerCase(), n.toLowerCase()) <= 2)); if (c1) c.lugar = c1 + c.lugar.slice(n.length); }
        const c2 = cidades.find(x => c.lugar.startsWith(`${x} `) && /^[a-z]/.test(c.lugar.slice(x.length + 1))); if (c2) c.lugar = `${c2}, ${c.lugar.slice(c2.length + 1)}`;
    }
    if (c.lugar && e.lugar) {   // "Wildlife"  no lugar de "Wildmarch": nome parecido que não aparece no texto é erro de escrita
        const [n, a] = [c.lugar, e.lugar].map(x => x.split(',')[0].trim());
        if (n !== a && !/\s/.test(n) && !/\s/.test(a) && n.length > 5 && a.length > 5 && (n.slice(0, 4).toLowerCase() === a.slice(0, 4).toLowerCase() || nomeCerto(n, [a]) === a) && !prosa.includes(n)) c.lugar = a + c.lugar.slice(n.length);
        // "Astrasis Academy": só uma letra trocada ("Eastern Gate" e "Western Gate" têm duas de diferença)
        else if (n !== a && /\s/.test(a) && a.length > 9 && distancia(n.toLowerCase(), a.toLowerCase()) === 1 && !/\d/.test(n + a) && !prosa.includes(n)) c.lugar = a + c.lugar.slice(n.length);
    }
    // "The Gutted Mermaid" que vira "The Blackwake tavern" sem ninguém sair do lugar: o nome novo não está no texto, fica o antigo
    if (c.lugar && e.lugar) {
        const [cn, ...sn] = c.lugar.split(/\s*,\s*/), [ca, ...sa] = e.lugar.split(/\s*,\s*/); const CASA = /\b(?:tavern|inn|alehouse|pub|bar|taproom|hostel|mermaid|lantern)\b/i; const novo = sn.join(', '), velho = sa.join(', ');
        const liso = (t) => t.toLowerCase().replace(/^the /, '');
        if (cn === ca && novo && velho && liso(novo) !== liso(velho) && CASA.test(novo) && /^(?:The )?[A-Z]/.test(velho) && !/\b(?:street|square|dock|quay|gate|road|market|harbou?r|alley)\b/i.test(velho)
            && !prosa.toLowerCase().includes(liso(novo)) && !/\byou (?:\w+ )?(?:leave|left|exit|step (?:out|into|outside)|head (?:out|to)|walk (?:out|to|into)|enter|push (?:through|open)|cross the (?:street|square))\b/i.test(prosa)) c.lugar = e.lugar;
    }
    // "The Polite Deputy" logo depois de "The Polite Devil", sem a história falar em outra casa: o nome escorregou
    if (c.lugar && e.lugar && c.lugar !== e.lugar) {
        const casa = (l) => (l.includes(',') ? l.split(',').slice(1).join(',') : l).replace(/\(.*$/, '').trim(); const novo = casa(c.lugar), velho = casa(e.lugar); const pal = (t) => t.toLowerCase().replace(/^the /, '').split(/\s+/);
        const a = pal(velho), n = pal(novo); const quase = a.length >= 2 && a.length === n.length && a.join(' ') !== n.join(' ') && (a[0] === n[0] && a[0].length > 3 || a.at(-1) === n.at(-1) && a.at(-1).length > 3);
        if (quase && /^(?:The )?[A-Z]/.test(novo) && /^(?:The )?[A-Z]/.test(velho) && !/\b(?:north|south|east|west|upper|lower|old|new|first|second|third|inner|outer|floor|level|street|road|gate|quarter|district)\b/i.test(`${novo} ${velho}`) && !prosa.toLowerCase().includes(n.join(' '))) c.lugar = e.lugar;
    }
    // "slaver camp" que vira "sylvan clearing" e depois "north of Greywater" sem ele dar um passo: vale o nome que já estava
    if (c.lugar && e.lugar && c.lugar !== e.lugar && !op.viagem) {
        const [ca, ...ra] = e.lugar.split(/\s*,\s*/), [cn, ...rn] = c.lugar.split(/\s*,\s*/); const velho = ra.join(', '), novo = rn.join(', ').toLowerCase().replace(/^the /, '');
        const pediu = String(op.msgUsuario || '').replace(/\b(?:enter|(?:slip|step|reach|go|get|dive|push|move|crawl|walk) (?:in)?to)\b[^.!?\n]{0,40}\b(?:minds?|heads?|thoughts?|memor(?:y|ies)|dreams?)\b/gi, ' ').replace(/\bmake (?:him|her|it|them|the [\w ]{2,30}?)\b[^.!?\n]*/gi, ' ');   // "I enter the leader's mind", "make the guard walk away": quem anda não é ele
        const nar = prosa.replace(/["“][^"”]*["”]/g, ' '); const ANDA = /\b(?:walk|run|ran|move|go|went|head|step|follow|climb|crawl|ride|rode|sprint|flee|fled|leave|left|enter|cross|reach|arrive|return|travel|sail|swim|swam|march|creep|crept|slip|push|drag|carr(?:y|ied)|fall|fell|wake|woke|drop|jump|leap|land|emerge|descend|turn (?:back|into|down)|make your way)(?:s|es|ed|ped)?\b/i;
        if (cn === ca && velho && novo && !nar.toLowerCase().includes(novo) && !nar.split(/(?<=[.!?…])\s+/).some(f => /\b(?:you|your)\b/i.test(f) && ANDA.test(f)) && !ANDA.test(pediu) && !/\b(?:to|into|toward|escape|out|inside|vou|entro|saio|OOC)\b/i.test(pediu.replace(/\b(?:going|want\w*|try\w*|talk\w*|speak\w*|listen\w*|next|close) to\b/gi, ''))) c.lugar = e.lugar;
    }
    // "With: nobody", e a Juniper conversou com ele a cena inteira
    if (c.com && !c.com.length) c.com = quemFicou(prosa, op.N?.conhecidos, e, jogador);
    if (c.com && m0) c.com = c.com.filter(n => { const x = C.achar(n, m0.B)[0]?.b; return !x || x.corpo === 'humano' || e.com.includes(n) || n.toLowerCase().replace(/^the /, '') !== x.nome.toLowerCase().replace(/^the /, '') && !x.chaves.some(k => k.toLowerCase() === n.toLowerCase()); });   // bicho não é companhia
    const ocultos = (e.semNome || []).filter(n => e.com.includes(n));   // "With: the archer": é a pessoa que ainda não disse o nome
    const vagos = c.vagos || [];
    if (c.com && ocultos.length && vagos.length) for (const n of ocultos.filter(n => !c.com.some(x => mesmaPessoa(x, n)))) { if (!vagos.length) break; c.com = [...c.com, n]; if (!/strangers|people|women|men\b/.test(vagos[0])) vagos.shift(); }
    // "With: Mira Thornwood and the woman": quem ainda não tem nome continua na linha de cena, para o modelo não esquecer que ela está ali
    if (cena) { e.vagos = vagos.filter(n => GENTE_VAGA.test(n) && !(m0 && C.achar(n, m0.B).some(x => x.b.corpo !== 'humano')) && !/strangers?$/.test(n)).slice(0, 2); if (!e.vagos.length) delete e.vagos; }
    if (c.com) c.com = c.com.map(n => nomeCerto(n, e.com)).filter((n, i, a) => a.indexOf(n) === i);   // "Scarred Women" é a mesma "Scarred Woman"
    if (c.com) c.com = semFantasmas(c.com, anterior.com || [], prosa);
    if (cena) { e.dia = c.dia; e.hora = c.hora; if (c.lugar && !/^unknown(?: (?:place|location|area|land|region|realm))?$|^TOWN\b|\bexact place\b/i.test(c.lugar)) e.lugar = c.lugar; if (c.com) e.com = aindaJunto(e.com, c.com, prosa); if (e.com.length) e.andou = [...new Set([...e.com, ...(e.andou || [])])].slice(0, 8); }   // andou: quem já esteve com ele; basta um gesto para voltar à cena
    if (m0) {   // quem morreu fica morto: sai de perto dele e não volta por engano do modelo
        for (const n of anterior.com || []) if (!mortosAgora.some(x => mesmaPessoa(x, n)) && !(c.com || []).some(x => mesmaPessoa(x, n)) && morreuNaProsa(n, prosa)) mortosAgora.push(n);
        for (const n of entraram) if (!e.com.some(x => mesmaPessoa(x, n)) && !mesmaPessoa(n, jogador)) e.com.push(n);
        if (foramEmbora.length) e.com = e.com.filter(n => !foramEmbora.some(x => mesmaPessoa(x, n)));
        for (const n of mortosAgora) if (!(e.mortos || []).some(x => mesmaPessoa(x.n, n))) e.mortos = [...(e.mortos || []), { n: Object.keys(e.npcs).find(k => mesmaPessoa(k, n)) || n, d: e.dia, l: e.lugar }].slice(-40);
        // a missão que dependia dela muda de rumo: senão o modelo a traz de volta para cumprir o combinado
        for (const n of mortosAgora) for (const q of e.missoes) if (!q.feita && q.obj && citado(n, q.obj) && !/\bis dead\b/.test(q.obj)) q.obj = `${n} is dead. Find another way.`;
        if (e.mortos?.length) { e.com = e.com.filter(n => !e.mortos.some(x => mesmaPessoa(x.n, n))); if (e.levados) e.levados = e.levados.filter(y => !e.mortos.some(x => mesmaPessoa(x.n, y.n))); }
    }
    if (op.M) {   // pessoa escrita do mundo que chegou agora e ninguém chamou pelo nome: ele ainda não sabe quem é
        const gente = op.M.entradas.filter(x => x.y === 'gente' || x.y === 'quem'); const dito = (n) => citado(n, `${prosa}\n${op.msgUsuario || ''}`) || !!op.jaDito?.(n);
        e.semNome = e.com.filter(n => (ocultos.includes(n) || !anterior.com.some(a => mesmaPessoa(a, n))) && gente.some(x => x.k.some(k => mesmaPessoa(k, n))) && !dito(n)); if (!e.semNome.length) delete e.semNome;
    }
    if (op.M) {   // região nova, dias de estrada, quem ficou para trás
        const dias = W.depois(e, anterior, op.viagem, op.M, prosa, op.msgUsuario || '');
        if (dias >= 1 && op.viagem && !danoHp && hpExato === null) { e.hp = e.hpMax; e.mp = e.mpMax; }
    }
    // quem anda com ele de um lugar para outro é companhia; se ele a deixa num canto da cidade, ela não some do mundo
    if (cena) {
        const de = (n, l) => (l || []).some(x => mesmaPessoa(x, n)); const mudou = anterior.lugar && e.lugar !== anterior.lugar;
        const segue = {}; for (const n of e.com) segue[n] = (anterior.segue?.[n] || 0) + (mudou && de(n, anterior.com) ? 1 : 0); for (const [n, q] of Object.entries(anterior.segue || {})) if (q > 0 && !(n in segue) && Object.keys(segue).length < 10) segue[n] = q;
        const perdido = (n) => (e.mortos || []).some(x => mesmaPessoa(x.n, n)) || (e.levados || []).some(x => mesmaPessoa(x.n, n));
        let ficou = (anterior.ficou || []).filter(x => !de(x.n, e.com) && !perdido(x.n) && e.dia - x.d <= 4 && (!x.r || !e.regiao || x.r === e.regiao));
        for (const n of anterior.com || []) if ((anterior.segue?.[n] || 0) >= 2 && !de(n, e.com) && !perdido(n) && !ficou.some(x => mesmaPessoa(x.n, n))) ficou = [...ficou, { n, l: anterior.lugar, d: anterior.dia, h: anterior.hora, ...(e.regiao ? { r: e.regiao } : {}) }].slice(-3);
        const segura = Object.fromEntries(Object.entries(segue).filter(([, q]) => q > 0)); if (Object.keys(segura).length) e.segue = segura; else delete e.segue; if (ficou.length && e.hp > 0) e.ficou = ficou; else delete e.ficou;
    }
    acertarFeridas(e);
    if (m0) { const fechou = regenerar(e, anterior, danoHp > 0 || !!e.luta || !!anterior.luta); if (fechou.length) saida.push(sys(`Condition removed: ${fechou.join(', ')}. Regeneration closed ${fechou.length > 1 ? 'them' : 'it'}.`)); }
    for (const f of e.feridas || []) if (f.nova) { if (!f.fix) f.ate = e.dia + (f.d || 1); delete f.nova; delete f.d; }   // conta a partir do dia em que a resposta terminou
    if (Object.keys(pegou).length) e.pegou = pegou; else delete e.pegou;
    // o System disse que ele morreu e o fim do texto mostra isso: a ficha acompanha, mesmo sem a linha de HP
    if (disseQueMorri && e.hp > 0 && MORRI_NA_PROSA.test(prosa.slice(-1800))) e.hp = 0;
    if (m0) consequencias(); guardarDoJogador(); e.hp = Math.max(0, e.hp);
    if (morreu.length) e.abatidos = { ids: [...new Set(morreu)], n: 2 }; else if (e.abatidos && --e.abatidos.n <= 0) delete e.abatidos;
    if (e.provisorio > 0) e.provisorio--;
    { const l = e.luta || anterior.luta; if (l?.id && l.lv) e.nv = Object.fromEntries(Object.entries({ ...(e.nv || {}), [l.id]: { lv: l.lv, d: e.dia } }).filter(([, x]) => e.dia - x.d <= 2).slice(-6)); }
    if (m0 && op.dado?.tipo === 'luta' && op.dado.vive && !op.dado.escapou && e.hp > 0) m0.segue = anterior.luta?.id;
    if (m0) C.atualizarLuta(e, blocos.flatMap(b => b.linhas).join('\n'), m0, morreu);
    if (m0 && op.dado?.escapou && op.alvo?.id && !morreu.includes(op.alvo.id)) { if (e.luta?.id === op.alvo.id) e.luta = null; saida.push(sys(`The ${op.alvo.id.replace(/^The /, '').toLowerCase()} got away.`)); }   // a caça seguiu sem ela
    // "Detected: Old Marrow (Lv 5)" e "With: Old Marrow": quem está ao lado dele conversando não é o inimigo
    if (m0 && e.luta && !e.luta.r && !anterior.luta && (e.com || []).some(n => mesmaPessoa(n, e.luta.id))) e.luta = null;
    if (e.luta && op.dado?.ef) e.luta.ef = op.dado.ef;
    // o dado disse que ele escapou: a luta acaba aqui, mesmo que o nome do bicho volte no fim do texto
    if (m0 && op.dado?.tipo === 'fuga' && anterior.luta && !morreu.length) {
        if (!['otimo', 'bom'].includes(op.dado.res)) e.luta ||= { ...anterior.luta, ...(op.dado.ef ? { ef: op.dado.ef } : {}) };
        else if (!e.luta || e.luta.id === anterior.luta.id) { e.luta = null; e.vistos = [...(e.vistos || []), anterior.luta.id].slice(-5); saida.push(sys(`You got away from the ${anterior.luta.id.replace(/^The /, '')}.`)); }
    }

    // nível recusado: o parágrafo que descreve o corpo ficando mais forte também sai
    if (nivelDito > e.lv && !niveis.length) for (let i = saida.length - 1; i >= 0; i--) {
        const sinais = saida[i].match(/surge of (?:power|energy|strength)|(?:grow|becom|feel)\w* (?:stronger|faster)|reflexes sharpen|capacity expands|muscles? (?:tighten|swell|harden)|level(?:ed)?[ -]?up|new strength/gi);
        if (!/^\*\*|^@FICHA@|["“]/.test(saida[i]) && sinais?.length >= 2 && saida[i].length < 400) saida.splice(i, 1);
    }
    if (nivelDito > e.lv) for (let i = 0; i < saida.length; i++) {
        if (!/^\*\*|^@FICHA@/.test(saida[i])) saida[i] = saida[i].replace(new RegExp(`\\b(Lv\\.?|level)\\s*${nivelDito}\\b`, 'gi'), `$1 ${e.lv}`);
    }
    if (niveis.length && !niveis.escritos) for (const l of niveis) saida.push(sys(l));
    e.ganhas = ganhas;
    mostrarFicha ||= niveis.length > 0;
    const iF = saida.indexOf('@FICHA@');
    if (iF >= 0) { if (mostrarFicha) saida[iF] = janelaCurta(e, jogador); else saida.splice(iF, 1); }
    // pergunta de fora da história no fim ("What do you do as you walk? Try to...?"): some; quem decide é o jogador
    const iQ = saida.findLastIndex(x => x.trim() && !/^\*\*|^@/.test(x));
    if (iQ > 1 && !/["“”]/.test(saida[iQ]) && saida[iQ].split(/\s+/).length < 60 && /^\W*(?:so,?\s*)?(?:what|how) (?:do|will|would|should) you\b[^.!]*\?/i.test(saida[iQ])) saida.splice(iQ, 1);
    // a pergunta final fica no fim mesmo, e não antes de uma janela do Sistema
    const iP = saida.findLastIndex(x => /^\W*(?:so,?\s*)?what (?:do|will) you do\s*(?:now|next)?\?\W*$/i.test(x));
    if (iP >= 0 && iP < saida.length - 1 && saida.slice(iP + 1).every(x => !x.trim() || /^\*\*/.test(x))) saida.push(...saida.splice(iP, 1));
    // duas mortes na mesma resposta: o total só aparece na última linha
    for (let i = saida.length - 1, fica = true; i >= 0; i--) {
        if (!saida[i].includes('@EXP@')) continue;
        const ls = saida[i].split('\n');
        for (let j = ls.length - 1; j >= 0; j--) if (ls[j].includes('@EXP@')) { ls[j] = ls[j].replace(/\s*(\(?)\s*@EXP@\s*\.?\s*\)?/g, (_, abre) => (!fica ? '' : abre ? ` (EXP ${e.exp}/${precisa(e.lv)})` : ' @EXP@')); if (!/[A-Za-z]{3}/.test(ls[j].replace(/\[System\]/i, '')) && !fica) ls.splice(j, 1); fica = false; }
        saida[i] = ls.join('\n');
    }
    // resposta que acabou no meio de uma frase ("The slaver's"): o pedaço sai, e fica a última frase inteira
    const iU = saida.findLastIndex(x => x.trim() && !/^\*\*|^@|^- /.test(x)); if (iU > 1 && m0) {
        const u = saida[iU].trimEnd(); if (!/[.!?…"”'’)*:;—\]-]$/.test(u) || /\b\w+['’]s$/.test(u)) { const f = u.match(/^[\s\S]*[.!?…]["”'’)*]*(?=\s)/)?.[0] || ''; if (f.split(/\s+/).length >= 4) saida[iU] = f; else saida.splice(iU, 1); }
    }
    // "HP -16. (16/220)": o que sobra de vida quem sabe é a ficha
    if (m0) for (let i = saida.length - 1, ja = false; i >= 0; i--) saida[i] = String(saida[i]).split('\n').reverse().map(l => (/^\W*\[System\]\W*(?:HP|[-−–+]\s*\d+ HP)\b/i.test(l) ? l.replace(/\s*\((?:HP:?\s*)?(\d+)\s*\/\s*(\d+)\)/, (t, a, b) => { if (+b !== e.hpMax && +b !== anterior.hpMax) return t; const r = ja ? '' : ` (${e.hp}/${e.hpMax})`; ja = true; return r; }) : l)).reverse().join('\n');
    let texto = saida.map(t => t.replace(/ @EXP@/g, ` EXP ${e.exp}/${precisa(e.lv)}.`)).map(s => s.replace(/[ \t]+$/gm, '')).filter(s => s.trim()).join('\n\n');
    // linhas [System] seguidas ficam juntas na mesma janela
    texto = texto.replace(/(\*\*\[System\][^\n]*\*\*)\n\n(?=\*\*\[System\])/g, '$1\n');
    texto = texto.replace(/\n{3,}/g, '\n\n').trim();
    texto = texto.replace(/(?<![\w*])\*{1,2}(["“][^"”*\n]+["”])\*{1,2}(?![\w*])/g, '$1');   // *"fala em itálico"* vira fala comum
    texto = nomesCertos(emVoce(semMoral(texto), jogador), [...(op.N?.conhecidos || []), ...e.com, ...Object.keys(e.npcs || {}), ...(op.M?.entradas || []).filter(x => x.r.includes(e.regiao)).flatMap(x => [...x.x.matchAll(TRATA)].map(m => m[1]))]);
    // fugiu, e a resposta veio sem linha de cena: ele não está mais no acampamento
    if (!cena && (anterior.condicoes || []).includes('Captive') && !e.condicoes.includes('Captive') && e.lugar === anterior.lugar && TENTOU_FUGIR.test(op.msgUsuario || '')) e.lugar = e.lugar.split(/\s*,\s*/).filter(x => !/\b(?:camp|cells?|cage|pens?|hold|prison|dungeon|jail|cart|wagon|pit|kennel|cellar)\b/i.test(x)).join(', ') || e.lugar;
    if (!e.lugar && op.berco) e.lugar = op.berco;   // história nova e o modelo esqueceu a linha de cena
    // na luta, "HP -130." sem dono deixava dúvida de quem perdeu: a linha diz que é ele
    if (m0 && (anterior.luta || e.luta)) texto = texto.replace(/^(\*\*\[System\] HP -\d+)\.\*\*$/gm, '$1. (you)**');
    return { texto: `${texto}\n\n${linhaCena(e)}`, corpo: texto, estado: e, niveis, trocas, faltouCena: !cena };
}
