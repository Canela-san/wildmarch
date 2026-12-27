// O modelo anuncia a mesma coisa de vinte jeitos ("You have been robbed of 2 silver", "Money lost: 2 silver"; "Restored 40 HP", "HP +40"). Aqui cada
// jeito vira UMA linha que o motor entende. Só texto: quem muda a ficha é o motor.js. Testes: mundo/testes/perdas.mjs e ganhos.mjs
import { mesmaPessoa, primeiro } from './nomes.js';

const rx = (t) => String(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const QTD = '\\d[\\d,]*\\s*(?:gold|silver|copper)(?:\\s+(?:coins?|pieces?))?(?:(?:\\s*,\\s*|\\s+and\\s+|\\s+)\\d[\\d,]*\\s*(?:gold|silver|copper)(?:\\s+(?:coins?|pieces?))?)*';
const SUMIU = '(?:lost|stolen|taken|confiscated|seized|gone|forfeited)';
const PARTE = '(?:(?:left|right|index|little|ring|middle|one|two|three|both)\\s+){0,2}(?:hands?|eyes?|arms?|legs?|foot|feet|ears?|tongue|fingers?|thumbs?|toes?|nose|teeth|tooth)';
// o que ele mesmo andou fazendo: "Money stolen: 30 copper" de um ladrão é lucro
const LADRAO = /\b(?:steal\w*|stole|rob(?:s|bed|bing)?|pickpocket\w*|pick\b[^.!?]{0,40}\bpockets?|loot\w*|snatch\w*|swip\w*|lift\b[^.!?]{0,25}\b(?:purse|coins?|ring|keys?)|cut\b[^.!?]{0,20}\bpurse|(?:take|grab) (?:the|his|her|their|its|everything|all)\b|roub\w*|furt\w*)\b/i;
// alguma coisa na cena tira a skill dele: sem isso, "Skill lost" é engano do modelo
const ARRANCA = /\b(?:drain\w*|drink\w*|drank|devour\w*|suck\w*|siphon\w*|rip\w*|tear\w*|tore|torn|strip\w*|pull\w*|burn\w* (?:it |them )?out|carv\w*|cut\w*|curs\w*|seal\w*|collar|brand\w*|steal\w*|stole|tak(?:e|es|ing)|took|eats?|ate|swallow\w*|trade\w*|price|bargain|pay|offer\w*)\b[^.!?]{0,90}\b(?:skill|power|gift|shell|light|magic|(?:out of|from|inside|under) (?:you|your)|yours?)\b|\b(?:skill|power|gift|light|magic|it)\b[^.!?]{0,40}\b(?:leaves you|goes out of you|is (?:gone|no longer yours))\b/i;

/** Condição que não passa sozinha. */
export const PARA_SEMPRE = new RegExp(`\\b(?:sever\\w*|amputat\\w*|maim\\w*|mutilat\\w*|(?:lost|missing|no)\\s+${PARTE}|${PARTE}\\s+(?:lost|gone|missing|cut off)|one[- ](?:eyed|handed|armed|legged)|(?:half[- ])?blind in|permanent\\w*|brand(?:ed)?|slave mark|marked (?:by|of|for)|disfigur\\w*|scar(?:s|red)?|curs(?:e|ed)|geas|blood (?:oath|debt|pact)|pact|vampir\\w*|lycanthrop\\w*|exiled?|banished|wanted|outlaw\\w*)\\b`, 'i');
const DOENCA = /\b(?:fever|plague|pox|rot(?:ting)?|infect\w*|sepsis|gangrene|disease\w*|sickness|illness|ill|parasit\w*|worms?|consumption|withdrawal|addict\w*|cough)\b/i;
const FUNDO = /\b(?:broken|fractur\w*|shatter\w*|crushed|dislocat\w*|punctur\w*|crack\w*|torn|deep|stab\w*|gash|concuss\w*|burn(?:s|ed|t)?|mauled|mangled|gouged|sprain\w*)\b/i;
/** Quantos dias a condição dura sem tratamento. */
export const dura = (c) => (PARA_SEMPRE.test(c) ? { fix: true, dias: 99999 } : DOENCA.test(c) ? { dias: 5 } : FUNDO.test(c) ? { dias: 3 } : { dias: 1, leve: true });
/** "Fever" fala da "Marsh fever". Devolve a condição que ele tem, ou ''. */
export function qualCondicao(dita, minhas) {
    const pal = (t) => (String(t).toLowerCase().match(/[a-zà-ú]{3,}/g) || []).filter(w => !/^(?:the|your|his|has|been|from|and|of|curse|cursed|condition)$/.test(w));
    const n = String(dita).trim().toLowerCase(); const igual = minhas.find(m => m.toLowerCase() === n); if (igual) return igual;
    if (/^(?:the )?curse[ds]?$/i.test(n)) return minhas.find(m => /^curse/i.test(m)) || '';
    const a = pal(dita); if (!a.length) return '';
    return minhas.find(m => { const b = pal(m); return b.length && (a.every(w => b.includes(w)) || b.every(w => a.includes(w))); }) || '';
}
const CURANDEIRO = /\b(?:healers?|physicians?|surgeons?|doctors?|medics?|apothecar\w+|herbalists?|bone-?setters?|barber-?surgeons?|clerics?|priest(?:ess)?(?:es)?|midwi(?:fe|ves)|nurses?|shamans?|temple|infirmary|healing (?:potion|draught|magic|light|spell|salve)|antidote)\b/i;
const PEDIU_CURA = /\b(?:heal\w*|cur(?:e|es|ed|ing)|treat\w*|medic\w*|doctor|physician|surgeon|apothecary|herbalist|bandag\w*|stitch\w*|splint\w*|potion|antidote|remedy|salve|poultice|temple|infirmary|priest\w*|cleric|patch(?:ed|es)? (?:me|us|my)|look at my (?:\w+ ){0,2}(?:wounds?|arm|ribs?|leg|shoulder|hand|head|side)|curandeir\w*|trat(?:o|a|ar)\b|po[cç][aã]o|rem[eé]dio)\b/i;
const TRATOU = /\b(?:sets?|stitch(?:es)?|sews?|binds?|bandages?|splints?|treats?|heals?|mends?|closes?|cleans?|cures?|knits?|salves?|smears?|packs?|wraps?|lays (?:her|his|their|a) hands? on)\b[^.!?\n]{0,70}\b(?:you|your|the (?:ribs?|wounds?|bones?|cuts?|gash|arm|leg|shoulder|fingers?|burns?|bite|fever|flesh|skin))\b|\b(?:the (?:fever|pain|swelling|poison)|your (?:ribs?|wounds?|bones?|arm|leg|shoulder|fingers?|skin|flesh|side))\b[^.!?\n]{0,40}\b(?:breaks|eases|fades|closes?|knits?|heals?|mends?)\b/i;
/** Ele pediu cura, há quem cure, e o texto mostra o tratamento. */
export const tratado = (msg, prosa) => PEDIU_CURA.test(msg) && CURANDEIRO.test(`${msg}\n${prosa}`) && TRATOU.test(prosa.replace(/["“][^"”]*["”]/g, ' ')) && !/\b(?:refuses?|turns? you away|no coin,? no|will not (?:treat|touch|heal)|won't (?:treat|touch|heal)|cannot (?:heal|treat|help)|can't (?:heal|treat|help))\b/i.test(prosa);

// ---------------------------------------------------------------- a bolsa: "health potion x2" é um nome e uma quantidade
const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, a: 1, an: 1 };
const EMPILHA = /\b(?:potions?|draughts?|elixirs?|tonics?|vials?|flasks?|antidotes?|salves?|poultices?|arrows?|bolts?|herbs?|roots?|mushrooms?|berr(?:y|ies)|rations?|jerky|apples?|loa(?:f|ves)|torch(?:es)?|candles?|fangs?|claws?|t(?:oo|ee)th|hides?|pelts?|horns?|feathers?|scales?|cores?|crystals?|gems?|ores?|ingots?|bandages?|bombs?|scrolls?|eggs?|glands?|knives|jars?|ribbons?|shawls?|yards?|gowns?|veils?|aprons?|spools?|bowstrings?|powders?|panaceas?|spinnerets?|trophy|trophies)\b/i;
/** "two health potions", "health potion (x2)", "3 arrows" -> { n: 'health potion', q: 2 } */
export function contar(i) {
    let t = String(i).trim().replace(/\.$/, ''), q = 1, m;
    if ((m = t.match(/^(.+?)\s*(?:[x×]\s*(\d+)|\(\s*[x×]?\s*(\d+)\s*\))$/i))) { t = m[1]; q = +(m[2] || m[3]); }
    else if ((m = t.match(/^(\d+(?=\s*[x×]?\s)|one|two|three|four|five|six|seven|eight|nine|ten|an?)\s*(?:[x×]\s+|\s)(.+)$/i))) { t = m[2]; q = NUM[m[1].toLowerCase()] || +m[1]; }
    t = t.replace(/^(?:the|some|your|his|her)\s+/i, ''); if (q > 1 && EMPILHA.test(t)) t = t.replace(/\bknives$/i, 'knife').replace(/\bteeth$/i, 'tooth').replace(/([^s])s$/i, '$1');
    return { n: t, q: Math.max(1, Math.min(999, q || 1)) };
}
/** O nome que cabe numa frase: "health potion x2" -> "health potion", "stone (crude weapon)" -> "stone". */
export const nomeDoItem = (i) => contar(i).n.replace(/\s*\([^)]*\)\s*$/, '');
/** Frase de usar: poção se bebe. */
export const fraseDoItem = (i) => `I ${/\b(?:potion|elixir|draught|tonic)\b/i.test(i) ? 'drink' : 'use'} my ${nomeDoItem(i)}`;
const chaveItem = (t) => contar(t).n.toLowerCase().replace(/[^a-z0-9]+/g, '').replace(/s$/, '');
const comQuantia = (n, q) => (q > 1 ? `${n} x${q}` : n);
/** Põe na bolsa. O que se junta (poção, flecha, dente) soma; o resto não repete. Devolve se mudou. */
export function guardarItem(itens, nome) {
    const a = contar(nome); if (!a.n) return false; const k = chaveItem(a.n); const i = itens.findIndex(z => chaveItem(z) === k);
    if (i < 0) { itens.push(comQuantia(a.n.slice(0, 60), a.q)); return true; }
    if (!EMPILHA.test(a.n)) return false; const b = contar(itens[i]); itens[i] = comQuantia(b.n, b.q + a.q); return true;
}
/** Tira da bolsa: a quantidade dita, ou tudo. Devolve a lista nova. */
export function tirarItem(itens, nome, tudo) {
    const a = contar(nome), k = chaveItem(a.n); if (k.length < 3) return itens; let falta = a.q; const exato = itens.some(z => chaveItem(z) === k);
    return itens.flatMap(z => { const kz = chaveItem(z); if (!(exato ? kz === k : kz.includes(k) || k.includes(kz))) return [z]; if (tudo) return []; if (!falta) return [z]; const b = contar(z); const usa = Math.min(falta, b.q); falta -= usa; return b.q > usa ? [comQuantia(b.n, b.q - usa)] : []; });
}
const VIDRO = '(?:potions?|draughts?|elixirs?|tonics?|philtres?|vials?|flasks?|salves?)';
const DE_MANA = new RegExp(`\\b(?:mana|magic|ether|blue)\\b[^,]*\\b${VIDRO}\\b|\\b${VIDRO} of (?:mana|magic)\\b`, 'i'); const DE_VIDA = new RegExp(`\\b(?:heal\\w*|health|life|red|restorative|mending|vitality)\\b[^,]*\\b${VIDRO}\\b|\\b${VIDRO} of (?:healing|health|life|mending|vitality)\\b`, 'i');
export const bebidaDeVida = (i) => DE_VIDA.test(i);
const BEBE = new RegExp(`\\b(?:drink|down|gulp|swallow|quaff|chug|use|take|apply|pour|bebo|tomo|uso)\\b[^.!?\\n]{0,40}?\\b((?:[\\w-]+ ){0,3}(?:${VIDRO}|po[cç][aã]o|poc[oõ]es)(?: of \\w+)?)`, 'i');
export const BEBEU = /\byou\b[^.!?\n]{0,70}\b(?:drink|swallow|gulp|down|drain|empty|tip|pour|smear|rub|knock (?:it|the)|toss (?:it|the)|choke (?:it|the))\b|\b(?:the|a) (?:potion|draught|liquid|stuff|mouthful|salve|brew)\b[^.!?]{0,40}\b(?:burns?|slides?|goes down|runs?|spreads?|tastes?|coats?|floods?|hits)\b|\b(?:it|the (?:potion|draught)) tastes\b|\b(?:the|your) (?:bottle|vial|flask) is empty\b/i;
/** Ele bebeu uma poção que tem e o texto mostra: { item, tipo: 'HP'|'MP', parte } ou null. */
export function bebeuPocao(msg, prosa, itens) {
    const m = String(msg || '').replace(/["“][^"”]*["”]/g, ' ').match(BEBE); if (!m || !BEBEU.test(prosa.replace(/["“][^"”]*["”]/g, ' '))) return null;
    const pediuMana = /\b(?:mana|magic|blue|ether)\b/i.test(m[1]); const item = itens.find(i => (pediuMana ? DE_MANA : DE_VIDA).test(i)); if (!item) return null;
    return { item, tipo: pediuMana ? 'MP' : 'HP', parte: /\b(?:minor|lesser|weak|small|cheap|watered)\b/i.test(item) ? 0.2 : /\b(?:greater|strong|superior|high|large)\b/i.test(item) ? 0.7 : /\b(?:supreme|full|perfect|grand)\b/i.test(item) ? 1 : 0.4 };
}
/** Sinal, no texto, de que o corpo dele se recuperou: sem isso, HP que sobe só na linha de cena é engano. */
export const SAROU = /\b(?:heal\w*|mend\w*|knits?\b|potion|elixir|draught|salve|poultice|medicine|remedy|bandag\w*|stitch\w*|rest(?:ed|ing|s)?\b|sleep\w*|slept|wak(?:e|es|ing)|woke|bath|hot spring|warmth (?:spreads|goes)|regenerat\w*|recover\w*|closes? (?:over|up)|healer|priest\w*|blessing|level(?:s|ed)? up|leech\w*|drain\w*)\b/i;

/** linha: sem "[System]". x: { jogador, nomes, itens, skills, condicoes, lugar, cidades, msg, prosa }. Devolve as linhas que valem no lugar dela (vazio = não aconteceu). */
const ESTADOS = 'poisoned|envenomed|bleeding|burned|burning|burnt|frozen|frostbitten|chilled|paraly[sz]ed|stunned|dazed|blinded|deafened|slowed|weakened|exhausted|trapped|entangled|netted|restrained|pinned|grappled|rooted|immobili[sz]ed|silenced|cursed|infected|feverish|crippled|confused|nauseous|drugged|sedated|hypothermic|concussed|winded|off.balance|prone|knocked down|disarmed|terrified|frightened|charmed|marked';
export function traduzir(linha, x) {
    const t = String(linha).replace(/\*\*/g, '').replace(/^\W*\[?System\]?\s*/i, '').trim(); if (!t || /^(?:Detected|SKILL|Scan|Appraisal)\b/.test(t)) return [linha];
    const eu = `(?:you|player|host|the host|user|reincarnator|${rx(x.jogador.split(' ')[0])}(?:\\s+${rx(x.jogador.split(' ').slice(1).join(' ') || '-')})?)`;
    const RE = (s, f = 'i') => new RegExp(s, f); const ladrao = LADRAO.test(x.msg || ''); let m;
    const minha = (n) => { const k = String(n).toLowerCase().replace(/[^a-z0-9]+/g, ''); return k.length > 2 ? x.itens.find(i => { const z = i.toLowerCase().replace(/[^a-z0-9]+/g, ''); return z.includes(k) || k.includes(z); }) : ''; };
    const junto = (canon) => {   // a frase do modelo fica, e a linha que o motor lê vem logo depois; o resto dela também é lido
        const resto = t.split(/(?<=[.!?])\s+/).slice(1).map(r => traduzir(r, x)).filter(l => !(l.length === 1 && t.includes(l[0]))).flat().filter(l => !t.includes(l));
        return [t, canon, ...resto.filter(l => l !== canon)];
    };
    const cidade = () => { const c = (x.cidades || []).find(c => t.toLowerCase().includes(c.toLowerCase())); return c || String(x.lugar || '').split(/\s*,\s*/)[0] || 'these lands'; };

    // "Canela: Condition gained: Bleeding.", "Item received from Sela: silver ring.": a mesma linha de sempre, com o nome a mais
    if ((m = t.match(RE(`^${eu}\\s*[:\\-–]\\s*(?=(?:new )?(?:conditions?|items?|skills?|loot|money|HP|MP)\\b)(.+)$`)))) { const r = traduzir(m[1], x); return r.length === 1 && r[0] === m[1] ? [m[1]] : r; }
    if ((m = t.match(/^(items?) (?:received|obtained|acquired|gained) from [^:]{2,40}:\s*(.+)$/i))) return [`Item received: ${m[2]}`];
    // ---- cura: dele, e não do bicho nem de quem está junto
    const deOutro = x.deOutro?.(t); const resto = (de) => { const i = t.match(/^(?:your |the )?([\w' -]{3,40}?)\s+(?:has been |was )?(?:used|consumed|drunk)\b/i) || t.match(/^items? (?:used|consumed)\s*[:\-–]\s*([^.]+)/i); const it = i && x.itens.find(z => chaveItem(z).includes(chaveItem(i[1])) || chaveItem(i[1]).includes(chaveItem(z))); return [...(it ? [`Item used: ${contar(it).n}.`] : []), de].flat(); };
    if (!deOutro && !/\b(?:enemy|target|its|her|his)\b/i.test(t)) {
        const V = { HP: '(?:HP|health|hit points|vitality)', MP: '(?:MP|mana|magic points)' };
        if (RE(`\\b(?:fully|completely|entirely)\\s+(?:healed|restored|recovered|replenished)\\b|\\b(?:restored|recovered|healed)\\s+(?:to\\s+)?(?:full|max(?:imum)?)\\b|\\b(?:restored|recovered)\\s*[:\\-–]\\s*(?:full|100 ?%|max\\w*)|^full (?:HP|health|recovery)\\b`).test(t) && !/\d+\s*\/\s*\d+/.test(t)) {
            const mp = RE(`\\b${V.MP}\\b`).test(t), hp = RE(`\\b${V.HP}\\b|\\bhealed\\b|\\bwounds?\\b`).test(t) || !mp; return resto([...(hp ? ['HP fully restored.'] : []), ...(mp ? ['MP fully restored.'] : [])]);
        }
        const ganhou = (v) => { let k = t.match(RE(`\\+\\s*(\\d+)\\s*${v}\\b`)) || t.match(RE(`\\b${v}\\s*:?\\s*\\+\\s*(\\d+)\\b`)) || t.match(RE(`\\b${v}\\s*(?:restored|recovered|healed|regained|replenished)\\s*(?:by|:|-|–)?\\s*\\+?(\\d+)\\b(?!\\s*[/%])`)) || t.match(RE(`\\b(?:restor|recover|heal|regain|replenish)(?:e?d|e?s|e)?\\s+(?:you\\s+)?(?:for\\s+)?(\\d+)\\s*(?:points of )?${v}\\b`)); if (k) return +k[1]; k = t.match(RE(`\\b${v}\\s*:?\\s*(\\d+)(?:\\s*/\\s*\\d+)?\\s*(?:→|->|=>|to)\\s*(\\d+)`)); return k && +k[2] > +k[1] ? k[2] - k[1] : 0; };
        if (!/\bmax(?:imum)?\b|\bLv\b|\blevel\b|\bper\b|\bcosts?\b|\bpoints? (?:spent|gained|left|to)\b|\bstats?\b|\b(?:STR|AGI|DEX|INT|VIT|MAG|WIS|CON|CHA|LUK)\b/i.test(t)) { const h = ganhou(V.HP), g = ganhou(V.MP); if (h || g) return resto([...(h ? [`HP +${h}.`] : []), ...(g ? [`MP +${g}.`] : [])]); }
    }
    // ---- livre
    if ((x.condicoes || []).includes('Captive') && RE(`^${eu}\\s+(?:(?:have|has)\\s+|are\\s+|is\\s+)?(?:now\\s+)?(?:been\\s+)?(?:escaped|free|freed|released|rescued|liberated|no longer (?:an? )?(?:captive|prisoner|slave|captured|imprisoned|enslaved))\\b|^(?:captivity|imprisonment|enslavement)\\s+(?:has )?(?:ended|over|lifted)\\b|^status\\s*:\\s*free\\b|^(?:escaped|freed|released|rescued)\\s*[.!]?$`).test(t)) return junto('Condition removed: Captive.');
    // ---- devolveram o que era dele
    if (/^all (?:of )?(?:your |his |the )?(?:belongings|possessions|items?|gear|equipment|things)\b[^.]{0,30}\b(?:returned|recovered|retrieved|given back)\b/i.test(t) && x.tomado?.length) return [`Item received: ${x.tomado.join(', ')}.`];
    if ((m = t.match(/^(?:(?:items?|belongings|possessions|equipment|gear|weapons?|things|money)\s*)?(?:recovered|returned|retrieved|regained|reclaimed)\s*[:\-–]\s*(.+)$/i))) return [`Item received: ${m[1]}`];
    // ---- item que entra
    const NAO_COISA = /\b(?:blessings?|curses?|wounds?|titles?|skills?|quests?|rewards?|messages?|EXP|XP|levels?|points?|damage|offers?|warnings?|invitations?|permission|hits?|blows?|rivals?|enem(?:y|ies)|all(?:y|ies)|friends?|companions?|attention|respect|trust|reputation|fame|scars?|bruises?|class|rank|status|notice|summons|promise|debts?|clues?)\b/i;
    if ((m = t.match(/^(?:(?:you(?:'ve| have)?|player|host)\s+)?(?:acquired|gained|picked up|collected|obtained|received|found|looted)\s*[:\-–]\s*(.+)$/i)) && !/^(?:obtained|looted|found|received)/i.test(t) && !NAO_COISA.test(m[1]) && !/\((?:Rank )?(?:S\+|S|A|B|C|D|E|F|EX)\)/.test(m[1])) return [`Item acquired: ${m[1]}`];
    // "Locket acquired: silver.": a coisa veio antes do verbo
    if ((m = t.match(/^([A-Z][\w'’ -]{2,30}?)\s+(?:acquired|obtained|stolen|looted|taken)\s*[:\-–]\s*(.+?)\.?$/)) && !NAO_COISA.test(m[1]) && !/^(?:new |rare )?(?:items?|loot|equipment|gear|weapons?|unique|abilit|power|track|trail|debt|clue|evidence|information|intel|location|knowledge|memory|secret|target|money|coins?|gold|silver|copper|life|lives|time|prisoners?|child|children|stat|buff|debuff|condition|achievement|badge|contract|job|key item)/i.test(m[1]) && !/\((?:Rank )?(?:S\+|S|A|B|C|D|E|F|EX)\)/.test(m[2])) {
        const nome = m[1].trim().toLowerCase(); const fim = nome.split(/\s+/).pop(); if (new RegExp(`\\b${fim}`, 'i').test(`${x.prosa || ''} ${x.msg || ''}`)) return [`Item acquired: ${new RegExp(`\\b${fim}\\b`, 'i').test(m[2]) ? m[2] : /^[a-z]{3,12}$/i.test(m[2].trim()) ? `${m[2].trim().toLowerCase()} ${nome}` : nome}.`];
    }
    if ((m = t.match(/^(.{3,50}?)\s+(?:has been |have been |was |were |is )?(?:added to|placed in|stored in|stowed in)\s+(?:your |the |his )?(?:inventory|bag|pack|backpack|pouch|satchel)\b/i)) && !NAO_COISA.test(m[1])) return [`Item acquired: ${m[1].replace(/^(?:items?|loot)\s*[:\-–]\s*/i, '')}.`];
    if ((m = t.match(RE(`^${eu}\\s+(?:have |has |'ve )?(?:received|obtained|acquired|gained|found|picked up|looted)\\s+((?:an?|the|some|one|two|three|four|five|\\d+)\\s+[^.:,!?]{3,40})[.!]?$`))) && !NAO_COISA.test(m[1]) && !/\b(?:gold|silver|copper)\b(?!\s+\w)/i.test(m[1])) return [`Item acquired: ${m[1].replace(/^(?:an?|the|some)\s+/i, '')}.`];
    // ---- classe
    if ((m = t.match(/^(?:(?:your |new )?class\s*(?:acquired|gained|unlocked|changed|obtained|selected|assigned|advanced|evolved|upgraded|chosen|set|confirmed|granted|awakened|registered)\s*(?:to\b|into\b|[:\-–])|new class\s*[:\-–])\s*["“']?([A-Z][\w' -]{2,30}?)["”']?\s*(?:\(.*\))?\s*(?:[.!].*)?$/i)) && !/^none$/i.test(m[1])) return [`Class acquired: ${m[1].trim()}.`];
    // ---- preso
    if (RE(`^(?:status|(?:new )?condition(?: gained| added| applied)?)\\s*[:\\-–]\\s*(?:captured|imprisoned|enslaved|prisoner|jailed|caged|slave(?!\\s+(?:brand|mark|collar|scar))|in chains|arrested|detained|taken (?:prisoner|captive))\\b`).test(t)) return ['Condition gained: Captive.'];
    // "Mirage fox encountered. Phantasm (E), Suggestion (E).", "Encounter: Mirage fox, Lv 8": é a janela de inimigo com outra roupa
    if (x.bicho && !/^(?:Quests?|Items?|Skills?|Condition|HP|MP)\b/i.test(t) && !/\b(?:killed|slain|defeated|dies|dead|fled|flees|escapes?|lost)\b/i.test(t)) {
        const m = t.match(/^(?:(?:warning|alert|caution|danger)\s*[:!-]\s*)?(?:the |an? )?([A-Z][\w' -]{2,30}?)(?:,? \(?Lv\.? ?(\d+)\)?)?\s*(?:(?:has|have|is|are)\s+)?(?:been\s+)?(?:encountered|appears?|appeared|spotted|sighted|approach(?:es|ing)?|nearby|emerges?|engaged|detected|ahead)\b\W*(.*)$/i) || t.match(/^(?:encounter|new encounter|threat|foe|hostile)\s*[:\-–]\s*(?:the |an? )?([A-Z][\w' -]{2,30}?)(?:,? \(?Lv\.? ?(\d+)\)?)?\s*(?:[.|,]\s*(.*))?$/i);
        const nome = m && x.bicho(m[1]); if (nome) { const sk = [...(m[3] || '').matchAll(/([A-Z][\w' -]+?)\s*\((?:Rank )?(S\+|S|A|B|C|D|E|F)\)/g)].map(k => `${k[1].replace(/^(?:Skills?\s*:?\s*)/i, '').trim()} (${k[2]})`); return [`Detected: ${m[1].trim()}${m[2] ? ` (Lv ${m[2]})` : ''}${sk.length ? ` | Skills: ${sk.join(', ')}` : ''}`]; }
    }
    // "Sold: 3 wolf pelts for 4 silver.", "You sold the wolf pelts for 4 silver."
    if ((m = t.match(RE(`^(?:${eu}\\s+(?:have |has )?)?sold\\s*[:\\-–]?\\s*(?:the |your |all (?:the |your )?)?(.{3,60}?)\\s*(?:for|[.,;(]*\\s*\\+)\\s*(\\d+ (?:gold|silver|copper)\\b.*)$`))) && !/\b(?:into|slave|out)\b/i.test(m[1])) return [`Item sold: ${m[1]}. +${m[2]}`];
    // "Poisoned.", "Trapped: Canela.", "Status: Poisoned", "You are paralyzed": o estado sem a palavra condição também vai para a ficha
    if ((m = t.match(RE(`^(?:(?:status|effect|debuff|state)\\s*[:\\-–]\\s*|${eu}\\s+(?:(?:have|has)\\s+been|are|is)\\s+(?:now\\s+)?|${eu}\\s*[:\\-–]\\s*)?((?:(?:badly|heavily|lightly|severely|partially|slightly) )?(?:${ESTADOS}))(?:\\s*[:\\-–]\\s*${eu})?\\s*[.!]?$`)))) return [`Condition gained: ${m[1][0].toUpperCase()}${m[1].slice(1).toLowerCase()}.`];
    if (RE(`^(?:captured|taken|abducted|enslaved|imprisoned|arrested)\\s*[:\\-–]\\s*${eu}\\b`).test(t) || /^(?:captured|imprisoned|enslaved|arrested)\s*[.!]?$/i.test(t)) return ['Condition gained: Captive.'];
    if (RE(`^${eu}\\s+(?:(?:have|has|had)\\s+been|are|is|were|was)\\s+(?:now\\s+)?(?:an?\\s+)?(?:captured|imprisoned|enslaved|jailed|caged|abducted|kidnapped|arrested|detained|taken (?:prisoner|captive|hostage)|sold (?:in)?to slavery|sold as a slave|prisoner|captive|slave)\\b`).test(t)) return junto('Condition gained: Captive.');
    // ---- missão com o verbo no fim, ou largada
    if ((m = t.match(/^(?:\w+ )?Quest\s*(complete[d]?|failed|accepted|updated?)\s*[!.]+\s*(?:[-–:]\s*)?["“']?([A-Z][^.!"”]{2,70})(.*)$/))) return [`Quest ${/^complete/i.test(m[1]) ? 'completed' : m[1].toLowerCase()}: ${m[2].trim()}${m[3] || '.'}`];
    if (/^(?:\w+ )?Quest\s*(?:complete[d]?|failed)\s*[.!]*$/i.test(t) && x.missoes?.length === 1) return [`Quest ${/failed/i.test(t) ? 'failed' : 'completed'}: ${x.missoes[0]}.`];   // sem nome, e só há uma aberta
    if (!/^(?:\w+ )?Quest\s*(?:accepted|available|received|started|updated?|progress|complete[d]?|failed|new)\s*[:\-–]/i.test(t)) {
        if ((m = t.match(/^(?:\w+ )?Quest\s*(?:abandoned|cancell?ed|expired|lost|forfeited)\s*[:\-–]\s*(.+)$/i))) return [`Quest failed: ${m[1]}`];
        if ((m = t.match(/^(?:(?:New|Main|Side|Daily|Hidden|Your|The)\s+)?Quest\s*[:\-–]?\s*["“']?([^.:!?"”]{3,80}?)["”']?\s*[-–(]?\s*(?:has |have |is |was )?(?:been )?(failed|abandoned|cancell?ed|expired|completed?|finished)\)?\s*(?:[.!]\s*(.*))?$/i))) return [`Quest ${/compl|finish/i.test(m[2]) ? 'completed' : 'failed'}: ${m[1].trim()}.${m[3] ? ` ${m[3]}` : ''}`];
    }
    // ---- dinheiro
    if (RE(`^(?:all (?:of )?(?:your |his |the )?(?:money|coins?|gold|silver|copper|savings)\\s*(?:has |have |was |were |is |are )?(?:been )?${SUMIU}\\b|(?:money|coins?|gold|savings)\\s*${SUMIU}\\s*[:\\-–]\\s*(?:all|everything|100 ?%))`).test(t)) return ['Money lost: all.'];
    if (RE(`^(?:your |the |his )?(?:coin |money )?(?:purse|pouch|wallet)\\s+(?:has been |was |is )?(?:lost|stolen|taken|cut|gone)\\b`).test(t)) return ['Item lost: coin purse.'];
    m = t.match(RE(`^(?:money|coins?|gold|silver|copper)\\s*(${SUMIU})\\s*[:\\-–]\\s*(${QTD})`)) || t.match(RE(`^(${QTD})\\s*(?:has been |have been |was |were )?(${SUMIU})\\b`)) || t.match(RE(`^(lost|robbed of|stolen)\\s*[:\\-–]?\\s*(${QTD})`)) || t.match(RE(`^(fined?|fee|toll|tax|bribe)\\s*(?:paid|of)?\\s*[:\\-–]?\\s*(${QTD})`));
    if (m) { const [a, b] = /^\d/.test(m[1]) ? [m[2], m[1]] : [m[1], m[2]]; return [`Money ${ladrao && /stolen|taken|seized/i.test(a) ? 'gained' : 'lost'}: ${b}.`]; }
    if ((m = t.match(RE(`^${eu}\\s+(?:have |has |had )?(?:been )?(?:lost|lose|loses|robbed of|fined|forfeit\\w*)\\s+(${QTD})`)))) return [`Money lost: ${m[1]}.`];
    // ---- coisas
    if (RE(`^(?:all (?:of )?(?:your |his |the )?(?:belongings|possessions|items?|gear|equipment|things)|everything)\\b[^.:]{0,24}?\\b${SUMIU}\\b`).test(t)) return ['Item lost: everything.'];
    if ((m = t.match(RE(`^(?:items?|equipment|weapons?|gear|belongings|possessions|armou?r|inventory)\\s*(${SUMIU}|destroyed|broken)\\s*[:\\-–]\\s*(.+)$`))) && !/^items? (?:lost|broken)/i.test(t)) return [`Item ${ladrao && /stolen|taken|seized/i.test(m[1]) && !minha(m[2].split(/,/)[0].replace(/\.$/, '')) ? 'obtained' : 'lost'}: ${m[2]}`];
    if ((m = t.match(/^(?:lost|confiscated|destroyed|stolen)\s*[:\-–]\s*(.+)$/i)) && m[1].replace(/\.$/, '').split(/\s*,\s*/).some(minha) && !(ladrao && /^stolen/i.test(t))) return [`Item lost: ${m[1]}`];
    if ((m = t.match(RE(`^(?:your |the |his )?([A-Za-z][\\w' -]{2,40}?)\\s+(?:has been |was |is )?(?:${SUMIU}|destroyed|broken|shattered)\\s*[.!]?$`))) && minha(m[1])) return [`Item lost: ${minha(m[1])}.`];
    // ---- procurado
    const NAO_MAIS = RE(`^${eu}\\b[^.]{0,20}\\bno longer\\b[^.]{0,20}\\b(?:wanted|an? outlaw|a fugitive|banished|exiled)\\b`);
    const cond = x.condicoes || []; const pro = cond.find(c => /^Wanted in /.test(c));
    if (NAO_MAIS.test(t) || /^(?:the |your )?(?:bounty|warrant|wanted status|exile|banishment)\b[^.:]{0,40}?\b(?:lifted|removed|cleared|dropped|cancell?ed|paid(?: off)?|forgiven|withdrawn)\b/i.test(t)) return pro ? [t, `Condition removed: ${cond.find(c => /^Wanted in /.test(c) && t.includes(c.slice(10))) || pro}.`] : [t];
    if (RE(`^${eu}\\s+(?:(?:have|has)\\s+been|are|is)\\s+(?:now\\s+|officially\\s+)?(?:declared\\s+|branded\\s+|named\\s+|marked\\s+(?:as\\s+)?|listed\\s+as\\s+)?(?:an?\\s+)?(?:wanted|outlaw(?:ed)?|fugitive|banished|exiled|hunted by the law)\\b`).test(t) || RE(`^(?:wanted\\b|(?:new )?bounty (?:placed|posted|issued|set|raised)\\b|(?:arrest )?warrant (?:issued|signed)\\b)[^.]*\\b${eu}\\b`).test(t)) return [t.replace(/\brewards?\b/gi, 'Bounty'), `Condition gained: Wanted in ${cidade()}.`];
    if (/^wanted\s*[:\-–]/i.test(t)) return [t.replace(/\brewards?\b/gi, 'Bounty')];   // o cartaz é de outra pessoa: o preço da cabeça não é dinheiro dele
    // ---- corpo
    if ((m = t.match(RE(`^${eu}\\s+(?:have |has |had )?(?:permanently )?(?:lost|loses?)\\s+(?:your |his |the |an? )?(${PARTE})\\b`))) || (m = t.match(RE(`^(?:limb|body part|organ|hand|eye|finger)s?\\s+lost\\s*[:\\-–]\\s*(?:your |the )?(${PARTE})\\b`)))) return [`Condition gained: Lost ${m[1].toLowerCase()} (permanent).`];
    if ((m = t.match(RE(`^(?:your |the |his )?(${PARTE})\\s+(?:has been |have been |was |is |are )?(severed|lost|destroyed|cut off|gouged out|torn off|amputated)\\b`)))) return [`Condition gained: Lost ${m[1].toLowerCase()} (permanent).`];
    if ((m = t.match(/^(?:the |your )?curse\s*(?:gained|received|inflicted|applied|acquired|placed)?\s*[:\-–]\s*([^.(]{3,60})/i))) return [`Condition gained: Curse: ${m[1].trim()} (until it is broken).`];
    if ((m = t.match(/^((?:(?:new|permanent|serious|grave|severe|critical|major|minor|lasting)\s+)*)(?:injur(?:y|ies)|wounds?|mutilation|disfigurement|disease|illness|infection|affliction|ailment)\s*(?:gained|suffered|received|sustained|contracted|acquired|inflicted|applied)?\s*[:\-–]\s*([^.(]{3,70})/i)) && !/\b(?:healed|cured|removed|treated)\b/i.test(t)) return [`Condition gained: ${m[2].trim()[0].toUpperCase()}${m[2].trim().slice(1)}${/permanent/i.test(t) || PARA_SEMPRE.test(m[2]) ? ' (permanent)' : ''}.`];
    if ((m = t.match(/^(?:new )?conditions?\s*(?:gained|added|applied|inflicted)?\s*[:\-–]\s*([^.(]+)\.?\s*$/i))) {   // "Poisoned, Bleeding": duas
        const p = m[1].split(/\s*,\s*(?:and\s+)?|\s+and\s+/).map(s => s.trim()).filter(Boolean); if (p.length > 1 && p.length < 5 && p.every(s => s.split(/\s+/).length <= 3 && !/^(?:the|your|his|of|in)\b/i.test(s))) return p.map(s => `Condition gained: ${s[0].toUpperCase()}${s.slice(1)}.`);
    }
    if ((m = t.match(/^(?:the |your |his )?(curses?|brand|mark|fever|disease|plague|infection|poison(?:ing)?|illness|sickness|wounds?|injur(?:y|ies))\b[^.:]{0,40}?\b(?:lifted|removed|cleared|cured|broken|healed|purged|gone)\b\s*[:\-–]?\s*([^.]*)/i))) {
        const re = /^curse/i.test(m[1]) ? /^curse/i : /^poison/i.test(m[1]) ? /poison/i : /^(?:wound|injur)/i.test(m[1]) ? null : RE(m[1]); const c = (m[2] && qualCondicao(m[2], cond)) || (re && cond.find(c => re.test(c))); if (c) return [`Condition removed: ${c}.`];
    }
    if ((m = t.match(/^(?:conditions?|status effects?|debuffs?)\s*(?:removed|cured|healed|cleared|ended|lifted|expired|gone)\s*[:\-–]\s*([^.(]+)/i))) {
        const cs = m[1].split(/\s*,\s*(?:and\s+)?|\s+and\s+/).map(c => qualCondicao(c, cond)).filter(Boolean); if (cs.length) return [...new Set(cs)].map(c => `Condition removed: ${c}.`);
    }
    // ---- skill arrancada ou selada
    const minhaSkill = (n) => x.skills.find(s => s.toLowerCase() === String(n).toLowerCase().replace(/\s*\(.*$/, '').replace(/\.$/, '').trim());
    if ((m = t.match(/^(?:skills?\s*(?:sealed|suppressed|blocked|disabled)\s*[:\-–]\s*([^.(]+)|([A-Z][\w' -]{2,40}?)(?:\s*\(\w\+?\))?\s+(?:has been |was |is )?(?:now )?(?:sealed|suppressed|blocked|disabled)\b)/i)) && minhaSkill(m[1] || m[2])) return [`Condition gained: ${minhaSkill(m[1] || m[2])} sealed.`];
    if ((m = t.match(/^skills?\s*(?:lost|drained|forgotten|devoured|destroyed|removed|erased)\s*[:\-–]\s*(.+)$/i))) {
        const ns = m[1].split(/\s*,\s*|\s+and\s+/).map(minhaSkill).filter(Boolean); if (!ns.length) return [];
        if (/\b(?:sealed|suppressed|blocked|disabled|temporar\w+|for \d+|until)\b/i.test(t)) return ns.map(n => `Condition gained: ${n} sealed.`);
        return ARRANCA.test(x.prosa || '') ? ns.map(n => `Skill lost: ${n}.`) : [];
    }
    // ---- alguém entrou ou foi embora
    if ((m = t.match(/^([A-Z][\w'’-]+(?: [A-Z][\w'’-]+)*)(?:\s*\([^)]*\))?\s+(?:has |have )?(?:joined|joins)\s+(?:the |your |his )?(?:party|group|company|team|side|you)\b/)) || (m = t.match(/^(?:new )?(?:companions?|party members?|all(?:y|ies))\s*(?:joined|gained|acquired|recruited)?\s*[:\-–]\s*([A-Z][\w'’-]+(?: [A-Z][\w'’-]+)*)/)))  return [`${m[1]} has joined the party.`];
    const quem = (n) => x.nomes.find(k => mesmaPessoa(k, n) || primeiro(k) === primeiro(n));
    if ((m = t.match(/^([A-Z][\w'’-]+(?: [A-Z][\w'’-]+)*)(?:\s*\([^)]*\))?\s+(?:has |have )?(?:left|leaves|departed|departs|abandoned|abandons|deserted|deserts|quit)\s+(?:from\s+)?(?:the |your |his )?(?:party|group|company|team|side|you)\b/)) || (m = t.match(/^(?:companions?|party members?|all(?:y|ies)|followers?)\s+(?:left|departed)\s*[:\-–]\s*([A-Z][\w'’-]+(?: [A-Z][\w'’-]+)*)/i))) { const n = quem(m[1]); if (n) return [`${n} has left the party.`]; }
    return [linha];
}
