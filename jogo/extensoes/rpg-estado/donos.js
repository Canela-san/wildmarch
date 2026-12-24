// De quem é a linha do Sistema? "Silt-Stalker hit. HP -22." é do bicho, "Mira casts Light. MP -10." é da Mira, "Hit by Silt-Stalker. HP -22." é do jogador.
// Só texto: quem muda a ficha é o motor.js. Testes: mundo/testes/donos.mjs
import { primeiro } from './nomes.js';

const rx = (t) => String(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const semFala = (t) => String(t).replace(/["“][^"”]*["”]/g, ' ');
// marcas: § 3 § = alguém que não é ele; @ = ele; & = "your ...", "Canela's ..."; ¤ = nome de skill
const N = '(?:§\\d+§|@|&)', O = '§\\d+§';
const FERE = '(?:hits?|str(?:ikes?|uck)|slash(?:es|ed)?|slic(?:es?|ed)|stab(?:s|bed)?|bit(?:es?|ten)?|claw(?:s|ed)?|cuts?|damag(?:es?|ed)|wound(?:s|ed)?|injur(?:es?|ed)|attack(?:s|ed)?|burn(?:s|ed|t)?|pierc(?:es?|ed)|crush(?:es|ed)?|rak(?:es?|ed)|maul(?:s|ed)?|sh(?:oots?|ot)|catch(?:es)?|caught|graz(?:es?|ed)|impal(?:es?|ed)|slam(?:s|med)?|smash(?:es|ed)?|kick(?:s|ed)?|punch(?:es|ed)?|poison(?:s|ed)?|stun(?:s|ned)?|sear(?:s|ed)?|scorch(?:es|ed)?|tears?|tore|torn|gash(?:es|ed)?|chok(?:es?|ed)|whip(?:s|ped)?|lash(?:es|ed)?|drain(?:s|ed)?|blind(?:s|ed)?|sting(?:s)?|stung|clip(?:s|ped)?)';
const CURA = '(?:heal(?:s|ed)?|cur(?:es?|ed)|treat(?:s|ed)?|restor(?:es?|ed)|revitali[sz](?:es?|ed)|mend(?:s|ed)?)';
const VERBO = `(?:${FERE}|${CURA})`;
// só o que alguém SOFRE: "Garret hit" é dele; "Wolf bite" e "Silt-Stalker attack" são a causa
const SOFREU = '(?:hit|struck|slashed|sliced|stabbed|bitten|clawed|cut|damaged|wounded|injured|hurt|burned|burnt|pierced|crushed|raked|mauled|shot|caught|grazed|impaled|slammed|smashed|kicked|punched|poisoned|stunned|seared|scorched|torn|gashed|choked|whipped|lashed|drained|blinded|stung|clipped|heals?|healed|cured|treated|restored|mended|killed)';
// o que pode vir logo depois do nome quando a linha é dele: "Garret takes", "Garret: HP", "Garret (Lv 8)". "Wolf bite" e "Spider venom" são a causa
const DEPOIS = `(?:['’]s\\s+(?:HP|MP|health|mana|condition|status|wounds?|injur\\w+|arm|leg|hand|shoulder|side|chest|head|flank|body)\\b|\\s*(?:$|[:.,;!()|–—-]|(?:current )?(?:HP|MP|health|mana|conditions?|status)\\b|(?:is|was|has|are|were|have|takes?|took|suffer\\w*|los(?:es?|t)|recover\\w*|regenerat\\w*|gain\\w*|bleed\\w*|bled|stagger\\w*|fully|partially|critically|badly|severely|lightly|slightly|now|receives?|received|regain\\w*|weaken\\w*|slow(?:s|ed)|collaps\\w*|fall\\w*|recoil\\w*|${SOFREU})\\b))`;
const GOLPE = `(?:${FERE}|opens?|sinks?|digs?|driv(?:es?|ing)|drove|plung(?:es?|ed|ing)|buri(?:es|ed)|bury|thrust(?:s|ing)?|tearing|slicing|cutting|catching|striking|hitting|raking|biting|piercing|carv(?:es?|ed|ing)|thuds?|lands?|connects?|knock(?:s|ed|ing)?|throw(?:s|n|ing)?|bowls?|snaps?|jabs?|jabbing|batter\\w*|splits?|goes? (?:through|into)|bash\\w*|ram(?:s|med|ming)?|cracks?|falls?(?= on\\b)|lands?(?= on\\b)|takes?(?= (?:${O}|it|him|her) (?:\\w+ )?(?:in|across|through|under|on)\\b))`;
const PARTE = '(?:arms?|legs?|side|shoulders?|chest|back|face|hands?|thighs?|ribs?|head|skull|neck|throat|cheek|skin|flesh|meat|knees?|foot|feet|ankles?|stomach|belly|gut|jaw|palms?|forearms?|hips?|eyes?|mouth|fingers?|wrists?|sleeve|spine|body)';
const ARMA = '(?:weapon|blade|dagger|knife|sword|stone|rock|axe|spear|bow|arrow|club|hammer|staff|fist|knuckles|web|webs|silk|light|horn|charge|weight|shoulder|boot|heel|foot|elbow|knee|magic|mana|power|flash|flame|venom|spell|skill|free hand|other hand)';

function distancia(a, b, max) {   // Levenshtein com parada: "Silt-Stacker" é o "Silt-Stalker"
    if (Math.abs(a.length - b.length) > max) return max + 1; let p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (Math.min(...q) > max) return max + 1; p = q; }
    return p[b.length];
}

/**
 * x: { jogador, gente: nomes de quem está na história, bichos: nomes de criaturas fora do bestiário (a da luta, as inventadas, as desta resposta),
 *      achar: (texto) => [{ nome, chaves }] do bestiário, skills: nomes de skills, ferido: (frase) => o jogador se machucou nela }
 */
export function criarDonos(x) {
    const [p, ...resto] = x.jogador.split(' '); const eu = `(?:you|the player|player|the host|host|the user|reincarnator|${rx(p)}(?:\\s+${rx(resto.join(' ') || '-')})?)`;
    const gente = [...new Set(x.gente)].filter(n => n && primeiro(n) !== primeiro(x.jogador)); const bichos = [...new Set(x.bichos)].filter(n => String(n).length > 2 && !gente.includes(n));
    const skills = [...new Set(x.skills)].sort((a, b) => b.length - a.length); const reSkill = skills.length && new RegExp(`(?<![\\w-])(?:${skills.map(rx).join('|')})(?![\\w-])(?:\\s*\\((?:S\\+|EX|[SABCDEF])\\))?`, 'g');

    /** Troca nomes por marcas. Devolve o texto marcado e quem é cada marca. */
    function marcar(texto) {
        const quem = []; const poe = (nome, pessoa) => { let i = quem.findIndex(q => q.nome === nome); if (i < 0) i = quem.push({ nome, pessoa }) - 1; return `§${i}§`; };
        let t = String(texto).replace(/\*\*/g, '').replace(/^\W*\[?System\]?\s*/i, ''); if (reSkill) t = t.replace(reSkill, '¤');
        for (const n of [...gente, ...bichos].sort((a, b) => b.length - a.length)) t = t.replace(new RegExp(`(?<![\\w§-])(?:[Tt]he )?${rx(n)}(?![\\w-])`, gente.includes(n) ? 'g' : 'gi'), () => poe(n, gente.includes(n)));
        for (const n of gente) { const c = String(n).split(' ').find(w => w.toLowerCase().replace(/[,'’]+$/, '') === primeiro(n))?.replace(/[,'’]+$/, ''); if (c && c.length > 1) t = t.replace(new RegExp(`(?<![\\w§-])${rx(c)}(?![\\w-])`, 'g'), () => poe(n, true)); }
        for (const b of x.achar(t)) for (const c of [b.nome, ...b.chaves].sort((a, z) => z.length - a.length)) t = t.replace(new RegExp(`(?<![\\w§-])(?:the )?${rx(c)}(?![\\w-])`, /^[A-Z]/.test(c) && c !== b.nome ? 'g' : 'gi'), () => poe(b.nome, false));
        for (const n of bichos) { const f = String(n).split(/[\s-]+/).pop(); if (f.length > 3 && f !== n) t = t.replace(new RegExp(`(?<![\\w§-])(?:the ${rx(f)}|${rx(f[0].toUpperCase() + f.slice(1))})(?![\\w-])`, 'gi'), (m) => (/^the /i.test(m) || /^[A-Z]/.test(m) ? poe(n, false) : m)); }
        t = t.replace(/(?<![\w§-])[A-Z][\w'’-]{5,}(?: [A-Z][\w'’-]+)*(?![\w-])/g, (m) => { const n = [...bichos, ...gente].find(n => n.length > 5 && distancia(m.toLowerCase(), n.toLowerCase(), n.length > 8 ? 2 : 1) <= (n.length > 8 ? 2 : 1)); return n ? poe(n, gente.includes(n)) : m; });
        t = t.replace(/(?<![\w-])(?:the |an? )?(?:enem(?:y|ies)|targets?|foes?|opponents?|creatures?|beasts?|monsters?)(?![\w-])/gi, () => poe('', false)).replace(/(?<![\w-])(?:the |an? |your )?(?:all(?:y|ies)|companions?|party members?|teammates?)(?![\w-])/gi, () => poe('', true));
        t = t.replace(new RegExp(`(?<![\\w-])(?:your|${rx(p)}(?:\\s+${rx(resto.join(' ') || '-')})?['’]s|the player['’]s)(?![\\w-])`, 'gi'), '&').replace(new RegExp(`(?<![\\w-])${eu}(?![\\w-])`, 'gi'), '@');
        return { t, quem };
    }
    const outro = (quem, marca) => ({ dele: false, ...(quem[+marca.replace(/§/g, '')] || { nome: '', pessoa: false }) }); const DELE = { dele: true, nome: x.jogador, pessoa: true };
    const de = (quem, marca) => (/^[@&]$/.test(marca) ? DELE : outro(quem, marca));

    /** Quem levou o golpe, a cura ou a condição, só pela linha. null = a linha não diz; { causa: true } = cita alguém, mas como causa. */
    function paciente(linha) {
        const { t, quem } = marcar(linha); let m; if (!new RegExp(N).test(t)) return /\bdamage (?:dealt|done|inflicted)\b/i.test(t) ? { dele: false, nome: '', pessoa: false } : new RegExp(`(?:^|[.!:]\\s*)(?:${VERBO}) by\\b`, 'i').test(t) ? DELE : null;
        const R = (s) => t.match(new RegExp(s, 'i'));
        if (/@/.test(t) && R(`(?:^|[^§])\\b(?:take|suffer|lose|recover|regain)\\s+\\d+`)) return DELE;   // "You hit the beast but take 22 damage"
        // "Dire Wolf escaped trap. HP -5.": preso, solto ou tropeçando, quem perde a vida é o bicho
        if (!/[@&]/.test(t) && (m = R(`^\\W*(${O}) (?:is |was |gets? |got )?(?:trapped|netted|snared|ensnared|pinned|webbed|entangled|restrained|paraly[sz]ed|escap\\w+|break\\w* (?:free|loose|out)|broke (?:free|loose|out)|struggl\\w+|thrash\\w*|tears? (?:free|loose)|tore (?:free|loose)|stumbl\\w+|limp\\w*|triggers? (?:the |a )?trap|falls? into)\\b`))) return outro(quem, m[1]);
        if ((m = R(`(${N})(?:['’]s)?(?: (?!${N})[\\w'’-]+){0,3}? (?:${VERBO}|killed) by (?:the |an? )?${N}`))) return de(quem, m[1]);
        if (R(`(?:^|[.!:]\\s*)(?:${VERBO}) by (?:the |an? )?${O}`)) return DELE;
        if ((m = R(`(${N})[^.!:;|§@&]{0,24}?\\b(?:takes?|took|suffers?|suffered|loses?|lost|recovers?|recovered|regains?|regained|regenerates?|regenerated)\\b\\D{0,14}\\d`))) return de(quem, m[1]);
        if ((m = R(`${N}(?:['’]s)?(?: (?!${N})[\\w'’¤-]+){0,3}? (?:${VERBO})(?: (?!${N})[\\w'’-]+){0,3}? (${N})`))) return de(quem, m[1]);
        if ((m = R(`¤ (?:${VERBO})(?: (?!${N})[\\w'’-]+){0,2}? (${N})`))) return de(quem, m[1]);
        if ((m = R(`\\((?:on |to )?(?:the )?(${N})(?:,? [^)]*)?\\)`))) return de(quem, m[1]);
        if ((m = R(`\\b(?:to|on|onto|against|inflicted on|applied to) (?:the )?(${N})`))) return de(quem, m[1]);
        if ((m = R(`(${N}) (?:deals?|dealt|does|did|inflicts?|inflicted)\\b`))) { const a = de(quem, m[1]); return a.dele || a.pessoa ? { dele: false, nome: '', pessoa: false } : { causa: true }; }
        const semCausa = t.replace(new RegExp(`(?:\\b(?:from|by)|(?<!HP |health )\\bof) (?:the |an? )?${O}(?:['’]s)?`, 'gi'), ' '); if (!new RegExp(N).test(semCausa)) return DELE;
        if ((m = semCausa.match(new RegExp(`(${N})(?=${DEPOIS})`, 'i')))) return de(quem, m[1]);
        if (/[@&]/.test(semCausa)) return DELE;
        return /\b(?:uses?|used|casts?|attacks?|activates?|unleash\w*|lunges?|charges?)\b|§['’]s|§ \w+/i.test(semCausa) ? { causa: true } : null;
    }
    /** A condição é de outro? Antes da palavra "condition" vale quem apanhou; depois dela, só "(Garret)", "to Garret" e "Garret is ...": "Goblin fever" é doença dele. */
    function condicaoDeOutro(linha, paragrafo, nome) {
        const { t, quem } = marcar(linha); const i = t.search(/\b(?:conditions?|status effects?|debuffs?)\b/i); if (i < 0) return null; const cab = t.slice(0, i), rabo = t.slice(i); let m;
        if ((m = cab.match(/§\d+§/)) && !/[@&]/.test(cab) && !/\b(?:by|from) (?:the )?§\d+§\W*$/i.test(cab.replace(/[^§\w ]/g, ' ').trimEnd())) return outro(quem, m[0]);
        if (/[@&]/.test(t)) return null;
        if ((m = rabo.match(/\((?:on |to )?(§\d+§)\)/)) || (m = rabo.match(/^[\w ]{0,40}\b(?:to|on|for) (§\d+§)/)) || (m = rabo.match(/[:–—-]\s*(§\d+§)(?: (?:is|was|has)\b|\s*[,:])/))) return outro(quem, m[1]);
        if (/§/.test(t) || !/\b(?:bleed\w*|stun\w*|blind\w*|slow\w*|poison\w*|burn\w*|immobili\w*|entangl\w*|snared|rooted|trapped|netted|restrained|paraly\w*|dazed?|weaken\w*|crippl\w*|disorient\w*|confus\w*|froz\w*|pinned|wound\w*|injur\w*|broken|gash|cut)\b/i.test(nome || rabo)) return null;
        // "Trapped." com o bicho debaixo da rede que ele jogou: preso é quem a rede pegou
        if (/\b(?:trapped|netted|restrained|pinned|entangl\w*|snared|rooted|immobili\w*)\b/i.test(nome || rabo)) {
            const f = semFala(paragrafo); if (/\b(?:nets?|mesh|ropes?|webs?|silk|vines?|roots?|snares?|jaws|traps?|chains?|weight|rubble|beam|hands?|it|he|she|they)\b[^.!?]{0,60}\b(?:you|your)\b(?! (?:threw|throw|set|cast|laid|tied|wove|made|left|shot|spun|own))|\byou (?:are|cannot|can't|fall|struggle|strain|thrash|hang)\b/i.test(f)) return null;
            const m2 = marcar(f); const k = m2.t.match(/§(\d+)§/); return k ? outro(m2.quem, k[0]) : null;
        }
        if (semFala(paragrafo).split(/(?<=[.!?…])\s+/).some(f => x.ferido(f))) return null; const p = peloTexto(paragrafo); return p && !p.dele ? p : null;   // "Condition gained: Blinded." logo depois de ele cegar o bicho
    }
    /** Quem gastou o MP, só pela linha. */
    function pagador(linha) {
        const { t, quem } = marcar(linha); let m; const R = (s) => t.match(new RegExp(s, 'i')); if (!new RegExp(N).test(t)) return /¤/.test(t) && skills.length && x.minhas?.some(s => String(linha).includes(s)) ? DELE : null;
        if ((m = R(`\\bby (?:the )?(${N})`)) || (m = R(`\\((${N})\\)`)) || (m = R(`(${N})[^.!;|§@&]{0,24}?\\b(?:uses?|used|casts?|activat\\w+|channel\\w*|spends?|spent|loses?|lost|unleash\\w*|shoots?|throws?|summons?|conjures?|heals?|healed)\\b`)) || (m = R(`(${N})(?:['’]s)?\\s*(?:[:|–—-]\\s*)?(?:current )?(?:[-−–]\\s*\\d+\\s*)?(?:MP|mana)\\b`)) || (m = t.match(new RegExp(`^(?:the )?(${N})\\s*:`, 'i')))) return de(quem, m[1]);
        return x.minhas?.some(s => String(linha).includes(s)) ? DELE : null;
    }
    // "you drive your dagger into it", "you slam your shoulder into the thing": a arma é dele, a ferida não
    const limpaArma = (f) => f.replace(new RegExp(`\\b(you (?:[\\w'’-]+ ){0,3}?)([\\w'’-]+) your (?:\\w+ ){0,2}?${ARMA}\\b`, 'gi'), '$1$2 the thing').replace(new RegExp(`\\byour (?:\\w+ ){0,2}?${ARMA}\\b(?=[^.!?]{0,40}\\b${GOLPE}\\b)`, 'gi'), 'the thing');
    const EM_MIM = new RegExp(`\\b(?:finds|found|meets|opens|into|through|across|against|inside) your (?:\\w+ ){0,2}${PARTE}\\b|\\b(?:then|and|at|on|into|with) you\\s*[.,;!]|\\byou (?:\\w+ )?(?:go down|crash|sprawl|hit the \\w+|land (?!on your feet)|are (?:thrown|flung|bowled|knocked))\\b|\\b(?:all|both|each) of you\\b|\\byour (?:\\w+ )?(?:ears?|teeth|nose) (?:ring|runs?|bleeds?)`, 'i');
    /** Quem apanhou no parágrafo logo antes da linha. Uma frase em que ELE se fere basta para ser dele; de outro, só quando outro apanha e ele não. */
    function peloTexto(paragrafo) {
        const frases = semFala(paragrafo).replace(/\b(?:(?:black|clear|thick|gr[ae]y|green|cold|pale|wet) slime|slime (?=runs|oozes|drips|leaks|sprays|wells|pours|spills|coats))/gi, 'ichor ').split(/(?<=[.!?…])\s+/).slice(-5).map(limpaArma).reverse(); if (frases.some(f => x.ferido(f) || EM_MIM.test(f))) return DELE;
        const pessoaEm = (t, quem, ate) => [...t.slice(0, ate).matchAll(/§(\d+)§/g)].map(k => quem[+k[1]]).filter(q => q.pessoa).at(-1); const marcadas = frases.map(marcar);
        for (const { t, quem } of marcadas) for (const g of t.matchAll(new RegExp(`\\b${GOLPE}(?![\\w-])`, 'gi'))) {
            const d = t.slice(g.index + g[0].length, g.index + g[0].length + 70).split(/[.;!?]/)[0]; const m = d.match(new RegExp(`${N}|\\b(?:its|it|his|her|him|their|them)\\b`, 'i')); if (!m) continue;
            if (/^[@&]$/.test(m[0])) { if (new RegExp(`@ (?:[\\w'’-]+ ){0,3}$`).test(t.slice(0, g.index))) continue; return DELE; }
            if (/^§/.test(m[0])) return outro(quem, m[0]);
            if (/^its?$/i.test(m[0])) return { dele: false, nome: '', pessoa: false };
            return { dele: false, nome: pessoaEm(t, quem, g.index + g[0].length)?.nome || '', pessoa: true };
        }
        // sinais mais fracos: alguém grita, sangra, ou o golpe entra "in the grey hide"
        for (const { t, quem } of marcadas) {
            if (/[@&]/.test(t.replace(/^@ [^.;,]*[.;,]/, ''))) continue;
            let m = t.match(new RegExp(`(${O}|\\b(?:it|the thing))(?: \\w+)? (?:shrieks?|screams?|recoils?|staggers?|howls?|reels?|buckles?|writhes?|thrashes|whimpers?|yelps?|squeals?|bleeds?)\\b`, 'i')) || t.match(new RegExp(`\\b(?:blood|slime|ichor|ink|fluid|wound|gash|cut)\\b[^.;]{0,40}?(${O}|\\bits\\b)`, 'i'));
            if (m) return /^§/.test(m[1]) ? outro(quem, m[1]) : { dele: false, nome: '', pessoa: false };
            if (new RegExp(`\\b(?:on|into|through|across|against|over|under|in|to) the (?:[\\w-]+ ){0,2}(?:${PARTE}|hide|flank|pelt|scales|shell|carapace|wings?|tail|maw|hilt)\\b`, 'i').test(t)) return { dele: false, nome: '', pessoa: false };
        }
        return null;
    }
    /** Quem usou magia ou bebeu no parágrafo: sem "you" nem skill dele, é quem está citado. */
    function agente(paragrafo) {
        const f = semFala(paragrafo); if (!f.trim()) return null; const { t, quem } = marcar(f);
        if (/[@&]/.test(t) || x.minhas?.some(s => f.toLowerCase().includes(s.toLowerCase()) || s.split(' ').some(w => w.length > 3 && !/^(?:hard|shot|minor|great|true)$/i.test(w) && new RegExp(`\\b${rx(w)}`, 'i').test(f)))) return null;
        const ps = [...new Set([...t.matchAll(/§(\d+)§/g)].map(m => +m[1]))].map(i => quem[i]); const g = ps.filter(q => q.pessoa && q.nome);
        return g.length ? { dele: false, ...g[0] } : ps.length ? { dele: false, ...ps[0] } : /\b(?:it|she|he|they)\b/i.test(f) ? { dele: false, nome: '', pessoa: false } : null;
    }
    /** "Sela received 5 silver.", "Item obtained: silver ring (Sela).", "Mira leveled up!": o que outra PESSOA ganhou, gastou ou aprendeu. */
    function ganhoDeOutro(linha) {
        const { t, quem } = marcar(linha); const m = t.match(/^(?:the )?§(\d+)§(?:\s*\([^)]*\))?\s*(?:[:–—-]\s*(?=(?:new )?(?:items?|skills?|loot|equipment|money|conditions?|level|HP|MP|[+\-−]\s*\d)\b)|(?:has |have |had )?(?:obtain|receiv|acquir|found|finds|gain|loot|pick(?:s|ed) up|learn|los(?:es|t)\b|leveled|levels|reach|us(?:es|ed)\b|drinks?\b|drank|earn|unlock|absorb|paid|pays|spent|spends))/i) || t.match(/^(?:new )?(?:items?|skills?|loot|equipment|money|level|title)\b[^§]*\(§(\d+)§\)\s*[.!]*$/i);
        return m && quem[+m[1]].pessoa && quem[+m[1]].nome ? { dele: false, ...quem[+m[1]] } : null;
    }
    return { marcar, paciente, condicaoDeOutro, pagador, peloTexto, agente, ganhoDeOutro };
}
