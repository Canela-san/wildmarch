// Ninhos: quando a cena vira um ninho, ele tem um dono, um tamanho e às vezes uma mãe.
// Sem isto o sorteio era o do terreno, e de um quarto cheio de casulos saíam um mímico e um bicho de graveto.
// A história (ou o jogador) diz que há um ninho; o código descobre de quem pelos sinais, guarda na ficha quantos ainda
// vivem ali, e o dado decide quantos caem em cada resposta. Quando acaba, acabou: um ninho limpo não enche de novo.

const FAMILIAS = {
    aranha: { nome: 'spiders', um: 'spider', re: /\b(?:spiders?|spiderlings?|arachnids?|widows?|broodmother|aranhas?|aranhinhas?)\b/gi, sinal: /\b(?:cobwebs?|webs?|webbing|webbed|cocoon\w*|silk\w*|egg sacs?|spinnerets?|teias?|casulos?)\b/gi, bicho: /spider|widow|broodmother|nest mother/i },
    formiga: { nome: 'ants', um: 'ant', re: /\b(?:ants?|formigas?)\b/gi, sinal: /\b(?:ant ?hills?|mandibles|formigueiro)\b/gi, bicho: /\bant\b/i },
    vespa: { nome: 'wasps', um: 'wasp', re: /\b(?:wasps?|hornets?|vespas?|marimbondos?)\b/gi, sinal: /\b(?:paper (?:walls?|cells?|comb)|honeycombs?|wax|buzzing|hives?)\b/gi, bicho: /wasp|hornet/i },
    besouro: { nome: 'beetles', um: 'beetle', re: /\b(?:beetles?|besouros?)\b/gi, sinal: /\b(?:larvae?|grubs?|pupae?|larvas?)\b/gi, bicho: /beetle/i },
    lobo: { nome: 'wolves', um: 'wolf', re: /\b(?:wol(?:f|ves)|lobos?)\b/gi, sinal: /\b(?:howl\w*|gnawed bones?|paw ?prints?|cubs?|uivos?)\b/gi, bicho: /wolf|wolves/i },
    cobra: { nome: 'snakes', um: 'snake', re: /\b(?:snakes?|vipers?|serpents?|adders?|cobras?|serpentes?|v[ií]boras?)\b/gi, sinal: /\b(?:shed skins?|hiss\w*|coils?)\b/gi, bicho: /viper|adder|snake|serpent/i },
    kobold: { nome: 'kobolds', um: 'kobold', re: /\bkobolds?\b/gi, sinal: /\b(?:snares?|pit traps?|little hand ?prints?)\b/gi, bicho: /kobold/i },
};
const LAR = /\b(?:nests?|lairs?|hives?|dens?|burrows?|broods?|colony|infested|infestation|ninhos?|covil|tocas?|infestad[oa]s?)\b/i;
const LAR_CENA = /\b(?:nests?|lairs?|hives?|infested|infestation)\b/i;   // na narração, "a colony of ants around a dead bird" ainda não é um ninho
// "a nest of blankets", "a bird's nest", "like a den": não são ninho de monstro
const FIGURA = /\b(?:bird'?s|robin'?s|crow'?s|owl'?s|mouse|squirrel|like an?|as an?) (?:\w+ )?(?:nests?|dens?|lairs?|hives?)\b|\b(?:nests?|dens?|hives?) of (?:blankets?|furs?|pillows?|straw|hay|thieves|vice|lies|activity|roots?|branches|scars|wires|vipers in)\b/gi;
const MUITOS = /\b(?:full of|filled with|crawling with|packed with|covered in|teeming with|overrun (?:by|with)|(?:hundreds?|dozens?|thousands?|lots|tons|plenty|loads) of|so many|too many|many|all (?:the|these|those|of the)|every|each|cheio d[eao]s?|lotad\w+ d[eao]s?|muit[ao]s|tod[ao]s [ao]s|centenas de|dezenas de)\b/i;
const PROCURA = /\b(?:look(?:ing|s)?|search(?:ing|es)?|hunt(?:ing|s)?|seek(?:ing|s)?|find(?:ing)?|track(?:ing)?|follow(?:ing)?|procur\w*|ca[çc]\w*|ach(?:o|ar))\b/i;
const NEGA = /\b(?:no|not|isn't|aren't|don't|never|without|avoid|leave|away from|n[ãa]o|sem)\b[^.!?,;]{0,30}$/i;
const PALAVRA_VAZIA = /^(?:the|and|near|inside|among|under|over|into|from|with|beneath|below|above|outside|entrance|interior|edge|deep|dark|empty|first|second|old)$/;

const semFala = (t) => String(t || '').replace(/["“][^"”]*["”]/g, ' ').replace(/\*\*\[System\][^\n]*|\[Scene:[^\]]*\]/gi, ' ');
const conta = (re, t) => (String(t).match(re) || []).length;
const palavras = (l) => new Set(String(l || '').toLowerCase().match(/[a-zà-ú]{3,}/g)?.filter(w => !PALAVRA_VAZIA.test(w)) || []);
const mesmoLugar = (a, b) => { const x = palavras(a); return [...palavras(b)].some(w => x.has(w)); };

/** Quem deixa estes sinais? A família mais presente no texto, ou ''. */
function dono(texto, minimo) {
    const l = Object.entries(FAMILIAS).map(([id, f]) => ({ id, n: conta(f.sinal, texto) + conta(f.re, texto) * 2 })).sort((a, b) => b.n - a.n);
    return l[0].n >= minimo && l[0].n > l[1].n ? l[0].id : '';
}
/** Os bichos desta família que cabem nesta região e neste terreno. */
function daFamilia(id, e, terr, B, vive) {
    const todos = B.bichos.filter(b => FAMILIAS[id].bicho.test(b.nome) && !b.p && vive(b, e.regiao)); const aqui = todos.filter(b => b.onde.includes(terr)); return aqui.some(b => !['enxame', 'chefe', 'apice'].includes(b.porte)) ? aqui : todos;
}

/** O ninho em que a cena está, novo ou já conhecido. null: nenhum. op: { pedido, ultima, B, terr, bravo, sorteio, vive, semente } */
export function achar(e, op) {
    const { pedido = '', ultima = '', B, terr, bravo, sorteio, vive, semente = '' } = op; if (!B || terr === 'mar') return null;
    const prosa = semFala(ultima).replace(FIGURA, ' '); const dito = String(pedido).replace(/\(?\s*OOC\b[\s\S]*$/i, ' ').replace(FIGURA, ' '); const c = e.covil;
    const pulou = /\bOOC\b[^)]*\b(?:skip|later|ahead|days?|weeks?|months?)\b/i.test(pedido);
    if (c && !pulou && e.dia - c.d <= 2) {
        const f = FAMILIAS[c.f]; if (f && (e.lugar === c.l || mesmoLugar(e.lugar, c.l) || mesmoLugar(e.lugar, c.onde) || !c.x && conta(f.sinal, prosa) + conta(f.re, prosa) * 2 >= 2)) return c;
    }
    if (pulou) return null; const morto = c?.x && e.dia - c.d <= 2 ? c.f : '';   // o que sobrou de um ninho morto não vira outro ninho
    const novo = (f, acha) => {
        const l = daFamilia(f, e, terr, B, vive); if (!l.some(b => !['enxame', 'chefe', 'apice'].includes(b.porte) && b.lv[0] <= e.lv + 8)) return null;
        return { f, l: e.lugar, d: e.dia, n: 0, t: 12 + sorteio(`${semente}covil${f}${e.lugar}${e.dia}`) % 7, ...(acha ? { acha: true } : {}) };
    };
    // ele disse: "this place is full of spiders", "I look for a spider nest"
    for (const [id, f] of Object.entries(FAMILIAS)) {
        const m = [...dito.matchAll(f.re)][0]; if (!m || NEGA.test(dito.slice(0, m.index)) || /\?\s*$/.test(dito.trim())) continue;
        const lar = LAR.test(dito), muitos = MUITOS.test(dito); if (!lar && !muitos) continue;
        if (conta(f.sinal, prosa) + conta(f.re, prosa) * 2 >= 2 || LAR.test(prosa) && !dono(prosa, 3)) return novo(id);   // e a cena concorda
        if (lar && bravo && PROCURA.test(dito) && !LAR.test(prosa) && daFamilia(id, e, terr, B, vive).some(b => b.onde.includes(terr))) return novo(id, true);
    }
    // a história disse: "it is a nest, and you have just stepped into the center of it"
    // o ninho que ele deixou para trás morto ("you turn away from the ruined nest") não vira o ninho do próximo bicho que aparecer
    const frase = prosa.split(/(?<=[.!?…])\s+|\n+/).some(x => LAR_CENA.test(x) && !/\b(?:ruin(?:ed|s)|silent|destroyed|broken|slaughtered|dead (?:nest|hive|mother|nursery)|turn\w* (?:away )?from|leav(?:e|es|ing)|left|behind you|away from)\b/i.test(x) && (!morto || Object.entries(FAMILIAS).some(([id, f]) => id !== morto && conta(f.re, x))) && !/\b(?:miles?|far|once|used to|years? ago|could|might|stories|tales?|heard|abandoned|long dead|(?<!not )(?<!far from )empty)\b/i.test(x));
    if (frase) { const id = dono(`${prosa}\n${e.lugar}`, 3); if (id && id !== morto) return novo(id); }
    return null;
}

/** Que bichos saem do ninho agora. grande: o que ele enfrenta; miudos: os que se esmagam; mae: quando a casa está quase vazia. */
export function elenco(e, c, op) {
    const { terr, B, vive, sorteio, semente = '', pedido = '' } = op; const l = daFamilia(c.f, e, terr, B, vive);
    const adultos = l.filter(b => !['enxame', 'chefe', 'apice'].includes(b.porte) && b.lv[0] <= e.lv + 5).sort((a, b) => a.lv[0] - b.lv[0]); const miudos = l.filter(b => b.porte === 'enxame' && b.lv[0] <= e.lv);
    const parte = c.n / c.t; const chama = /\b(?:mother|queen|matriarch|brood ?mother|m[ãa]e|rainha)\b/i.test(pedido);
    const mae = !c.x && l.filter(b => b.porte === 'chefe' && b.lv[0] <= e.lv + 8).sort((a, b) => Math.abs(a.lv[0] - e.lv) - Math.abs(b.lv[0] - e.lv))[0] || null;
    // os comuns primeiro; da metade em diante, uma vez sim e outra não, um guarda mais forte
    const base = adultos.filter(b => b.lv[0] <= e.lv + 1).at(-1) || adultos[0]; const fortes = adultos.filter(b => b !== base && b.lv[0] > base.lv[0]);
    const guarda = parte >= 0.4 && fortes.length && c.n % 2 === 1 ? fortes[sorteio(`${semente}guarda${c.n}`) % fortes.length] : null;
    const pequenos = [...miudos].sort((a, b) => sorteio(`${semente}${a.nome}${c.n}`) - sorteio(`${semente}${b.nome}${c.n}`)).slice(0, 2);
    return { grande: guarda || base, guarda: !!guarda, miudos: pequenos, mae: mae && (parte >= 0.75 || chama) ? mae : null, chama, resta: Math.max(0, c.t - c.n), limpo: !!c.x || !mae && c.n >= c.t };   // vazio: a mãe morreu, ou não há mãe e todos caíram
}

/** Derrubar a casa em cima deles, pôr fogo ou alagar: morre muito mais do que na faca, e quem fez isso foi ele. */
const MASSA = /\b(?:collaps(?:e|es|ing)|cave[- ]?in|bring(?:ing)? (?:\w+ ){0,5}down|(?:roof|ceiling|house|shack|beams?|walls?|floor|cellar)\b[^.!?]{0,30}\b(?:down|falls?|fall(?:ing)?|on top of (?:them|it))|bury (?:them|it|the)|(?:burn|torch) (?:\w+ ){0,3}(?:them|it|nest|webs?|house|shack|cellar|silk|eggs?|place|down)|(?:set|sets|setting) (?:\w+ ){0,4}(?:on fire|ablaze|alight)|set fire|flood (?:\w+ ){0,2}(?:them|it|nest|cellar)|explo(?:de|sion)|desab\w*|derrub\w*|desmoron\w*|incendi\w*|(?:queim\w*|bot\w* fogo|taco fogo|ponho fogo))\b/i;
export const emMassa = (pedido) => MASSA.test(String(pedido || '').replace(/["“][^"”]*["”]/g, ' '));
/** "then I kill every single monster that is here" */
export const matarTodos = (pedido) => /\b(?:kill|slay|crush|stomp|slaughter|cut down|finish|butcher)\w*\b[^.!?]{0,24}\b(?:every|all|each|the rest|them all|everything|the (?:little|small|tiny) ones|the young|the spiderlings)\b/i.test(String(pedido || '').replace(/["“][^"”]*["”]/g, ' '));
/** Ele abriu o saco de ovos, e a história mostrou. */
const OVOS = '(?:egg[ -]?sacs?|sacs?|eggs?|clutch|brood (?:sac|chamber))';
export const abriuOvos = (pedido, prosa) => new RegExp(`\\b(?:destroy|crush|cut|slash|rip|tear|burn|smash|break|stab|pop|open|pierce|slice)\\w*\\b[^.!?]{0,40}\\b${OVOS}\\b`, 'i').test(String(pedido || '')) && semFala(prosa).split(/(?<=[.!?…])\s+/).some((f, i, l) => /\b(?:tear|tore|torn|ruptur|slash|burst|split|spill|breach|ruin|broken|collaps|open)\w*/i.test(f) && new RegExp(`\\b(?:${OVOS}|membrane)\\b`, 'i').test(`${l[i - 1] || ''} ${f}`));
/** Quantos caem nesta resposta, pelo dado. guarda: um bicho bem mais forte do que ele (três níveis ou mais) cai um por vez, mesmo com a luta já começada. */
export function lote(c, res, el, rnd) {
    if (el.guarda) return res === 'ruim' ? 0 : 1; const [a, b] = { otimo: [4, 6], bom: [3, 4], misto: [2, 2], ruim: [0, 0] }[res] || [3, 4]; return Math.min(Math.max(1, el.resta), a + Math.floor(rnd() * (b - a + 1))) * (res === 'ruim' ? 0 : 1);
}
export const falaDele = (c, texto) => new RegExp(FAMILIAS[c.f].re.source, 'i').test(String(texto || '')); export const nomeDe = (c) => FAMILIAS[c.f]; export const daCasa = (c, id) => !!c && FAMILIAS[c.f].bicho.test(String(id));

/** O dado disse quantas caem. O modelo às vezes anuncia uma a uma e depois soma tudo de novo ("killed", "killed", "killed (x3)"): valem as do dado. */
export function contarUmaVez(cru, lote, daCasaNaLinha, quantos) {
    let resta = lote; if (!lote) return cru;
    return String(cru).split('\n').map(l => {
        if (!/^\W*\[?System\b/i.test(l) || !/\b(?:killed|slain|defeated)\b/i.test(l) || !daCasaNaLinha(l)) return l;
        const k = quantos(l), vale = Math.min(k, resta); resta -= vale; if (vale === k) return l; if (!vale) return null;
        const semConta = l.replace(/\s*[([]?\s*\bx\s*\d+\s*[)\]]?/i, '').replace(/\s*[+]\s*[\d,]+\s*(?:EXP|XP)\b\.?/i, ''); return semConta.replace(/\b(killed|slain|defeated)\b\s*\.?/i, vale > 1 ? `$1 (x${vale}).` : '$1.');
    }).filter(l => l !== null).join('\n');
}
/** Depois da resposta: quantos morreram, e se a mãe caiu. abates: { id: { k } } */
export function depois(c, abates, B, e) {
    const x = { ...c }; delete x.acha; delete x.sai; if (c.sai) x.m = 1; if (!c.onde && e.lugar && c.acha) x.l = e.lugar;
    for (const [id, a] of Object.entries(abates)) { if (!daCasa(c, id)) continue; const p = B.porNome.get(id)?.porte; if (p === 'chefe' || p === 'apice') x.x = 1; else if (p !== 'enxame') x.n += a.k; }
    return x;
}
