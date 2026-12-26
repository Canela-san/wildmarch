// Não ser visto, ferir sem ser visto e sumir. O código decide se ele está escondido, quanto vale o golpe que ninguém espera e se a fuga deu certo;
// o modelo só mostra. O que cada skill alcança em cada rank está em mundo/skills.py (arte="hide", "strike", "vanish"...).
import { RANKS, NIVEL_MIN, PCT } from './regras.js';
import * as SE from './sentidos.js';

// n: nome para a tela
export const ARTES = {
    hide: { n: 'shadows' }, blend: { n: 'camouflage' }, veil: { n: 'invisibility' }, mute: { n: 'silence' }, trail: { n: 'hidden trails' }, faint: { n: 'faint presence' }, decoy: { n: 'afterimages' },
    vanish: { n: 'vanishing' }, step: { n: 'shadow steps' }, slip: { n: 'slipping free' }, strike: { n: 'sneak attacks' }, vital: { n: 'vital points' }, kill: { n: 'assassination' }, mask: { n: 'a false window' },
};
const PASSIVA = new Set(['faint', 'vital']); const COBRE = new Set(['hide', 'blend', 'veil']); const SOME = new Set(['vanish', 'step', 'decoy', 'veil', 'hide', 'blend', 'trail', 'slip']); const FERE = new Set(['strike', 'kill']);
const idx = (r) => Math.max(0, RANKS.indexOf(r)); const rankDoNivel = (lv) => RANKS.findLast(r => lv >= NIVEL_MIN[r]) || 'F';
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// skill inventada, que não está na tabela: quem diz a arte é o nome
const PELO_NOME = [
    [/\b(?:invisib\w*|unseen body|glass skin)\b/i, 'veil'], [/\b(?:shadow|night|dark) ?(?:step|walk\w*|jump|leap|door)\b/i, 'step'], [/\b(?:after ?image\w*|decoy\w*|body double|false body|shed skin)\b/i, 'decoy'],
    [/\b(?:assassin\w*|silent kill\w*|death blow)\b/i, 'kill'], [/\b(?:sneak attack|back ?stab\w*|surprise (?:strike|attack)|unseen (?:strike|blade|blow))\b/i, 'strike'], [/\b(?:vital|weak) (?:points?|spots?)\b/i, 'vital'],
    [/\b(?:vanish\w*|smoke (?:screen|step|bomb)|disappear\w*)\b/i, 'vanish'], [/\b(?:camouflag\w*|chameleon\w*|blend\w*)\b/i, 'blend'], [/\b(?:trackless|(?:hide|erase|cover) (?:tracks?|trail)|no ?trace|traceless)\b/i, 'trail'],
    [/\b(?:muffle\w*|silen(?:ce|t) (?:field|step|walk)|soundless\w*|quiet feet)\b/i, 'mute'], [/\b(?:faint presence|presence (?:erasure|concealment|erase)|unnoticed|overlooked|forgettable)\b/i, 'faint'],
    [/\b(?:slip free|escape artist|boneless|loose joints)\b/i, 'slip'], [/\b(?:status (?:veil|cloak|forgery)|false (?:status|window)|hidden status)\b/i, 'mask'], [/\b(?:shadow (?:meld|cloak|hide|veil|skin|form)|stealth\w*|sneak\w*|hide in shadows?|conceal\w*)\b/i, 'hide'],
];
/** As artes de uma skill: as que ela guardou, as da tabela, ou a que o nome diz. [] = não é da sombra. */
export function artesDe(skill, tabela) {
    const g = (skill.tipos || []).filter(t => ARTES[t]); if (g.length) return g; const s = tabela[skill.nome]; if (s) return s.arte || [];
    if (/\b(?:bolts?|claws?|fire|flame|bite|resist\w*|sense|sight|summon\w*)\b/i.test(skill.nome || '')) return []; const m = PELO_NOME.find(([re]) => re.test(skill.nome || '')); return m ? [m[1]] : [];
}
export const mestreDaSombra = (k, tabela) => (k?.faz || tabela[k?.nome]?.faz) === 'sombra';
/** Serve para nascer ou alimentar a Nightwalker? Phase Step e Mist Form ajudam a fugir, mas são outra coisa e não se gastam nela. */
export const ingrediente = (nome, tabela) => { const t = tabela[nome]; return !t?.faz && !t?.unica && artesDe({ nome }, tabela).length > 0 && (!t || /stealth/.test(t.tipo)); };

// ------------------------------------------------------------------ o que ele pediu

const R = (t) => new RegExp(t.replaceAll('~', '[^.!?]{0,34}'), 'i');
const PEDE = {
    trail: R("\\b(?:hide|cover|erase|brush|wipe|sweep|clear|mask|remove|leave no)\\b~\\b(?:tracks?|trail|footprints?|prints|scent|traces?)\\b|\\bwithout (?:leaving )?(?:a |any )?(?:trace|tracks?|trail)\\b|\\b(?:escondo|oculto|apago|cubro)\\b~\\b(?:rastros?|pegadas?|cheiro)\\b"),
    veil: R('\\binvisib\\w*\\b|\\binvis[íi]ve(?:l|is)\\b'), mute: R('\\b(?:muffle|silence|deaden)\\b~\\b(?:steps?|footsteps|sounds?|noise|door|chains?|myself|scream|room)\\b|\\b(?:without|no) (?:a |any |making a |making any )?(?:sound|noise)\\b|\\bsem (?:fazer )?barulho\\b'),
    decoy: R('\\b(?:after ?images?|decoys?)\\b|\\bleave\\b~\\b(?:an image|a copy|a double) of (?:me|myself)\\b'), step: R('\\bshadow ?steps?\\b|\\bstep\\b~\\b(?:through|from|out of|into)\\b~\\bshadows?\\b~\\b(?:to|into|behind|and come out)\\b'),
    slip: R('\\b(?:slip|wriggle|squirm|twist|work|pull|get)\\b~\\b(?:free|out|loose)\\b~\\b(?:ropes?|chains?|shackles?|bonds|cuffs|collar|grip|grasp|arms|cage|bars|nets?|webs?|coils?|hold|knots?|wrists?|hands?)\\b|\\b(?:me solto|escapo) d[aeo]s?\\b~\\b(?:cordas?|correntes?|algemas?|rede|teia)\\b'),
    kill: R("\\bassassinat(?:e|es|ing)\\b|\\b(?:kill|finish|end)\\b~\\b(?:silently|quietly|without a sound|in (?:his|her|its|their) sleep|before (?:he|she|it|they) (?:notices?|wakes?|knows?|can (?:scream|shout|cry out)))\\b|\\b(?:slit|cut|open)\\b~\\bthroats?\\b~\\b(?:from behind|sleep\\w*|asleep|quietly|silently)\\b"),
    strike: R("\\bsneak attack\\w*|\\bback ?stab\\w*|\\b(?:stab|strike|hit|attack|cut|slash|shoot|grab|bite|choke|jump|drop on|leap on)\\w*\\b~\\b(?:from (?:behind|hiding|the shadows?|the dark|above)|in the back|while (?:he|she|it|they)\\b~\\b(?:sleeps?|asleep|not looking|turned|distracted|looking away|eats?|eating))\\b|\\bataque furtivo\\b|\\b(?:pelas costas|por tr[áa]s)\\b"),
    mask: R("\\b(?:hide|mask|veil|fake|change|falsify|forge|rewrite|cover|lower)\\b~\\bmy\\b~\\b(?:status|window|level|class|skills?|unique)\\b|\\b(?:escondo|oculto|falsifico|mudo)\\b~\\b(?:status|janela|n[íi]vel|skills?)\\b"),
    vanish: R('\\bvanish\\w*|\\bdisappear\\w*|\\bsmoke (?:bomb|screen)|\\bdrop out of sight\\b|\\bsumo\\b|\\bdesapare[çc]o\\b'),
    // "I hide the dagger" não é ele se escondendo
    hide: R("\\b(?:sneak(?:s|ing)?(?! attack)|stealth\\w*|creep\\w*|tiptoe\\w*|unseen|unnoticed|slip (?:past|in|out|by|through|away|inside)|stay (?:low|out of sight|hidden))\\b|\\bhid(?:e|es|ing)\\b(?! (?:the|my|his|her|its|their|it|them|an?|this|that|what|how|why|nothing|something)\\b)|\\b(?:melt|blend|fade|sink|merge|step|move|disappear|stay|wait|stand|crouch|press)\\w*\\b~\\b(?:into|in|inside|through) (?:the |a |its |his |her )?(?:\\w+ )?(?:shadows?|dark(?:ness)?|gloom)\\b|\\bcamouflag\\w*|\\bblend in\\b|\\b(?:me escondo|escondido|furtiv\\w+|nas sombras|me camuflo)\\b"),
};
const semFala = (p) => String(p || '').replace(/\(?\s*OOC\b[\s\S]*/i, '').replace(/["“][^"”]*["”]/g, ' ');
/** As intenções da frase, para quem procura um tipo de bicho ou de skill. */
export const artesPedidas = (p) => Object.entries(PEDE).filter(([, re]) => re.test(semFala(p))).map(([a]) => a);
const SERVE = { hide: ['hide', 'blend', 'veil', 'mute'], blend: ['blend', 'hide', 'veil'], strike: ['strike', 'kill'], kill: ['kill', 'strike'], vanish: ['vanish', 'step', 'decoy', 'veil', 'hide'], step: ['step'], veil: ['veil'], mute: ['mute'], trail: ['trail'], decoy: ['decoy'], slip: ['slip'], mask: ['mask'] };
/** Sair da luta: "I run", "I break away and vanish between the trees". Atacar e correr continua sendo atacar. */
export const FOGE = /\b(?:flee|fleeing|run (?:away|off|for (?:it|my life|the \w+)|to safety|like hell)|I (?:turn and |just )?(?:run|bolt|sprint)\b(?! (?:at|toward|towards|into (?:it|him|her|them)|up to|after|my|a|his|her)\b)|escape|get away|break away|slip away|back away|retreat|withdraw|disengage|lose (?:it|him|her|them)|outrun|leave the fight|vanish\w*|disappear\w*|fujo|fugir|escapo|corro|sumo|recuo)\b/i;
const LIMITE = { F: 1, E: 2, D: 3, C: 3, B: 4, A: 4, S: 5, 'S+': 5 };
const rankDaArte = (k, a) => (idx(k.rk?.[a] || 'F') > idx(k.rank) ? k.rk[a] : k.rank);
/** "I look for stealthy creatures": quem procura um bicho furtivo não está se escondendo. */
export const PROCURA = /\b(?:look|search|hunt|seek|find|track|procur\w*|ca[çc]\w*)\b[^.!?]{0,40}\b(?:creatures?|beasts?|monsters?|animals?|bugs?|insects?|things?|something|prey|criaturas?|bichos?|monstros?)\b/i;
/** O que a mana dele ainda paga, na ordem em que pediu. */
export function pagas(e, lista) { let mp = 0; const pode = [], falta = []; for (const x of lista) { if (mp + x.mp > e.mp) falta.push(x); else { mp += x.mp; pode.push(x); } } return { pode, falta, mp }; }
export const fere = (x) => FERE.has(x.a); export const some = (x) => SOME.has(x.a);
/** As artes que ele usou nesta mensagem: [{ s: skill, a: arte, r: rank, mp }]. As passivas ficam em `presenca` e `ferida`. */
export function usadas(e, pedido, tabela) {
    const p = semFala(pedido); if (!p.trim() || /\?\s*$/.test(p.trim())) return []; const meus = (e.skills || []).filter(k => artesDe(k, tabela).some(a => !PASSIVA.has(a))); if (!meus.length) return [];
    const baixa = p.toLowerCase(); const cita = (n) => new RegExp(`\\b${esc(n)}\\b`, 'i').test(p); if (PROCURA.test(p) && !meus.some(k => cita(k.nome))) return [];
    if (/\b(?:don't|do not|won't|never|without)\b[^.,;!?]{0,12}\b(?:use|using|hide|sneak|vanish)\b/i.test(p) || /\b(?:fuse|fusing|merge|combine|fundo|fundir|junto)\b/i.test(p)) return [];
    const mestre = meus.find(k => mestreDaSombra(k, tabela)); const out = []; const poe = (k, a, x = {}) => { if (!out.some(o => o.a === a)) out.push({ s: k.nome, a, r: k === mestre ? rankDaArte(k, a) : k.rank, mp: custo(k, a, tabela), ...x }); };
    let resto = p; for (const n of new Set([...meus.map(k => k.nome), ...Object.keys(tabela).filter(n => tabela[n].arte && baixa.includes(n.toLowerCase()))])) resto = resto.replace(new RegExp(`\\b${esc(n)}\\b`, 'gi'), ' ');
    const pediu = Object.entries(PEDE).filter(([, re]) => re.test(resto)).map(([a]) => a);
    for (const k of meus) if (k !== mestre && cita(k.nome)) { const as = artesDe(k, tabela).filter(a => !PASSIVA.has(a)); poe(k, pediu.find(x => as.includes(x)) || as[0]); }
    const engolidas = mestre ? Object.keys(tabela).filter(n => tabela[n].arte && !tabela[n].faz && ingrediente(n, tabela) && cita(n) && !out.some(o => o.s === n)).flatMap(n => tabela[n].arte).filter(a => !PASSIVA.has(a)) : [];   // "I use Shadow Meld", que já entrou na mestra
    if (mestre && (cita(mestre.nome) || engolidas.length || pediu.length)) {
        const sabe = artesDe(mestre, tabela); let quer = [...new Set([...engolidas, ...pediu])].map(a => (sabe.includes(a) ? a : (SERVE[a] || []).find(b => sabe.includes(b)) || a)).filter((a, i, l) => l.indexOf(a) === i && !out.some(o => o.a === a));
        if (!quer.length && !out.length) quer = [e.luta ? sabe.find(a => SOME.has(a)) || 'vanish' : sabe.find(a => COBRE.has(a)) || 'hide'];
        for (const a of quer.slice(0, LIMITE[mestre.rank] || 1)) {   // "I hide my level", com uma Status Veil de verdade na ficha: é ela que trabalha, e não um remendo da mestra
            const outra = !cita(mestre.nome) && meus.filter(k => k !== mestre && artesDe(k, tabela).includes(a)).sort((x, y) => idx(y.rank) - idx(x.rank))[0];
            if (outra && (!sabe.includes(a) || idx(outra.rank) > idx(rankDaArte(mestre, a)))) poe(outra, a); else poe(mestre, a, sabe.includes(a) ? {} : { k: 0.5, novo: true });
        }
    } else for (const a of pediu) {
        const k = (SERVE[a] || [a]).map(b => ({ b, k: meus.filter(k => artesDe(k, tabela).includes(b)).sort((x, y) => idx(y.rank) - idx(x.rank))[0] })).find(x => x.k); if (k && !out.some(o => o.s === k.k.nome)) poe(k.k, k.b);
    }
    return out.slice(0, 4);
}
/** Quanto uma arte custa: o número da tabela; na mestra, ficar invisível e matar custam mais. */
function custo(k, a, tabela) { if (mestreDaSombra(k, tabela)) return ['veil', 'kill'].includes(a) ? 15 : a === 'mask' ? 2 : 6; const t = tabela[k.nome]; return t && /passive/.test(t.tipo) ? 0 : +((t?.base || k.desc || '').match(/(\d+) MP/)?.[1] || (t ? 0 : 5)); }

// ------------------------------------------------------------------ as que nunca dormem

const maior = (e, tabela, a) => (e.skills || []).filter(k => artesDe(k, tabela).includes(a)).map(k => ({ s: k.nome, r: mestreDaSombra(k, tabela) ? rankDaArte(k, a) : k.rank })).sort((x, y) => idx(y.r) - idx(x.r))[0];
/** Quanto ele passa despercebido sem fazer nada (Faint Presence): 0 a 0,75. */
export const presenca = (e, tabela) => { const m = maior(e, tabela, 'faint'); return m ? (PCT[m.r] ?? 75) / 100 : 0; };
/** O que ele não deixa ler na janela dele. */
export const mascara = (e, tabela) => maior(e, tabela, 'mask') || null;

// ------------------------------------------------------------------ a conta

// quem caça por outro sentido: sombra não esconde cheiro. [skills da criatura, a arte que resolve, o que o modelo deve mostrar]
const SENTIDOS = [
    [/^(?:Keen Nose|Tracking|Blood Drain|Bloodlust)$/, 'trail', 'it hunts by smell, and a shadow does not hide a scent'],
    [/^(?:Echo Sight|Echo Call|Clicker|Resonance|Mimicry|Chorus)$/, 'mute', 'it hunts by sound, and every breath is a lantern to it'],
    [/^(?:Night Vision|Keen Eyes)$/, 'veil', 'the dark is daylight to its eyes'],
    [/^(?:Mind Sense|Life Sense|Thought Reading|Mind Sovereign|Soulsight|Spirit Body)$/, 'faint', 'it feels living minds, not shapes'],
];
/** O que neste inimigo atrapalha quem se esconde, e se ele tem com que responder. */
export function sentidos(bicho, tem) { const n = Object.keys(bicho?.skills || {}); return SENTIDOS.filter(([re]) => n.some(x => re.test(x))).map(([, a, t]) => ({ a, t, coberto: tem.includes(a) })); }
const DISTRAIDO = /\b(?:asleep|sleeping|sleeps|distracted|unaware|not looking|looking away|(?:his|her|its|their) back|from behind|has(?:n't| not) (?:seen|noticed)|while (?:he|she|it|they) (?:eats?|drinks?|sleeps?|feeds?|talks?|is|are)|drunk|dormindo|de costas|distra[íi]d[oa])\b/i;
/** Ele está escondido agora? */
export const escondido = (e) => !!e.oculto;
/**
 * O que a furtividade muda no dado desta mensagem. op: { tipo, luta, bicho, rk, tabela, pedido, lista }
 * Devolve { chance, golpe, dura, surpresa, mata, linhas }.
 */
export function ajuste(e, op) {
    const { tipo, luta, bicho, tabela, pedido = '', lista = [] } = op; const rk = op.rk || rankDoNivel(e.lv + 2); const linhas = []; const r = { chance: 0, golpe: 1, dura: 0, surpresa: false, mata: null, linhas };
    const passivas = ['mute', 'trail', 'faint'].map(a => [a, maior(e, tabela, a)]).filter(([a, m]) => m && (a === 'faint' || /passive/.test(tabela[m.s]?.tipo || ''))).map(([a]) => a);   // Silent Step e Light Step não precisam ser pedidas
    const tem = [...new Set([...lista.map(x => x.a), ...passivas])]; const forca = (x) => (x.k || 1) * (0.1 + 0.05 * (idx(x.r) + 1)) * (idx(rk) > idx(x.r) ? Math.pow(0.5, idx(rk) - idx(x.r)) : 1);
    if (tipo === 'luta') {
        const golpe = lista.filter(x => FERE.has(x.a)).sort((a, b) => (b.a === 'kill') - (a.a === 'kill') || idx(b.r) - idx(a.r))[0]; const vira = golpe && lista.find(x => ['step', 'decoy', 'veil', 'vanish'].includes(x.a) && idx(x.r) >= idx('D') && idx(x.r) >= idx(rk) - 1);   // sai da sombra atrás dele
        const desatento = luta && !luta.r && !e.luta && DISTRAIDO.test(semFala(pedido)) || e.oculto || luta && !luta.r && e.achei?.id === luta.id || vira || golpe && idx(golpe.r) >= idx('S');
        const defesa = lista.filter(x => ['decoy', 'step', 'veil', 'slip', 'vanish', 'hide'].includes(x.a)).sort((a, b) => forca(b) - forca(a))[0]; if (defesa) { r.chance += forca(defesa) * 0.5; r.golpe *= 0.75; }
        if (!desatento && luta && !luta.r) { const s = espreita(e, bicho, tabela); if (s) { linhas.push(s.t); r.chance -= s.c; r.golpe *= 1 + s.c * 2; } }
        if (!desatento) { if (golpe) linhas.push(`${golpe.s} needs a victim that is not looking, and ${luta && !luta.r && !e.luta ? 'this one may already have heard him' : 'this one is watching him'}: it is a plain blow this time. He would have to break away, hide or distract it first.`); return r; }
        const vital = maior(e, tabela, 'vital'); r.surpresa = true; r.chance += 0.08 + (golpe ? forca(golpe) : 0) + (vital ? 0.02 * (idx(vital.r) + 1) : 0); r.golpe *= golpe ? 0.35 : 0.6;
        if (golpe) { r.dura = 1; if (golpe.a === 'kill' && idx(golpe.r) >= idx(rk)) { r.mata = golpe; r.chance += 0.12; if (!['chefe', 'apice'].includes(luta?.porte)) r.dura = 9; else r.dura = 2; } }
        linhas.push(`The enemy does not know where {{user}} is: this blow comes out of nowhere${golpe ? `, with ${golpe.s} (${golpe.r})` : ''}${vital ? `, into the spot that ${vital.s} (${vital.r}) shows him` : ''}. Show the instant before it, from very near: what it was doing, what it thought it was safe from.`);
        return r;
    }
    if (!['furtivo', 'fuga', 'arriscado'].includes(tipo)) return r;
    const uteis = lista.filter(x => (tipo === 'fuga' ? SOME.has(x.a) : tipo === 'arriscado' ? ['slip', 'step', 'decoy', 'mute', 'vanish'].includes(x.a) : !FERE.has(x.a))).sort((a, b) => forca(b) - forca(a));
    uteis.forEach((x, i) => { r.chance += forca(x) * (i ? 0.4 : 1); }); if (tipo !== 'arriscado') r.chance += presenca(e, tabela) * 0.25 + passivas.filter(a => a !== 'faint').length * 0.03; if (e.oculto && tipo === 'fuga') r.chance += 0.15; r.chance = Math.min(0.42, r.chance);
    if (tipo !== 'arriscado') for (const s of sentidos(bicho, tem)) { if (s.coberto) linhas.push(`${s.t[0].toUpperCase()}${s.t.slice(1)}; {{user}} has the answer to that (${ARTES[s.a].n}), and it shows.`); else { r.chance -= 0.12; linhas.push(`${s.t[0].toUpperCase()}${s.t.slice(1)}: that makes this harder.`); } }
    return r;
}
const VE = /^(?:Echo Sight|Echo Call|Keen Nose|Keen Eyes|Life Sense|Mind Sense|Intent Sense|Emotion Sense|Tremor Sense|Night Vision|Danger Sense|Resonance)$/;
/** Um inimigo que também se esconde: o primeiro golpe dele vem de onde ele não olhava, a não ser que uma skill de sentido o entregue. */
function espreita(e, bicho, tabela) {
    const s = Object.entries(bicho?.skills || {}).filter(([n]) => (tabela[n]?.arte || []).some(a => COBRE.has(a) || FERE.has(a))).sort((a, b) => idx(b[1]) - idx(a[1]))[0]; if (!s) return null;
    const v = SE.vigia(e, tabela); const meu = [...(e.skills || []).filter(k => VE.test(k.nome)), ...(v ? [{ nome: v.s, rank: v.r }] : [])].sort((a, b) => idx(b.rank) - idx(a.rank))[0];
    return meu && idx(meu.rank) >= idx(s[1]) - 1 ? { t: `It was hidden (${s[0]} ${s[1]}), and {{user}}'s ${meu.nome} gave it away a breath too early for its liking.`, c: 0 } : { t: `It hides better than {{user}} looks (${s[0]} ${s[1]}): it moves first, from where he was not watching.`, c: 0.06 };
}
/** O que a arte alcança neste rank, com as palavras da tabela. */
export function alcance(arte, r, tabela) {
    const s = Object.values(tabela).find(s => s.arte?.[0] === arte && !s.faz && !s.unica && s.ranks?.F && /stealth/.test(s.tipo)); if (!s) return ''; for (let i = Math.min(idx(r), RANKS.length - 1); i >= 0; i--) if (s.ranks[RANKS[i]]) return s.ranks[RANKS[i]]; return '';
}
const COMO = {
    hide: 'The dark takes him by the edges first.', blend: 'Skin, cloth and hair borrow the color of what is behind him.', veil: 'He can still see his own breath, and nothing else of himself.', mute: 'Things happen and the sound of them is missing.', trail: 'Show the small, patient work of it.',
    decoy: 'For a moment there are two of him, and he is the one nobody looks at.', vanish: 'One blink, and they are looking at an empty place.', step: 'Cold, no air, one step that is far too long.', slip: 'Something in a shoulder or a thumb goes where it should not.', mask: 'What they read is what he wrote.',
};
/** Notas para o modelo. Devolve { linhas, fim, furto } ou o mesmo vazio. dado: o que já saiu, se houve dado. */
export function notas(e, op) {
    const { pedido = '', tabela, lista = [], dado = null, luta = null } = op; const linhas = []; let fim = ''; let furto = null;
    const { pode, falta, mp } = pagas(e, lista); for (const x of falta) linhas.push(`{{user}} reaches for ${x.s} and there is not enough mana left (${e.mp} of ${x.mp}): it does not come. One plain sentence.`);
    if (pode.length) {
        const res = !dado ? 'sim' : dado.res === 'ruim' ? 'nao' : dado.res === 'misto' ? 'meio' : 'sim'; furto = { mp, feito: pode.map(x => ({ s: x.s, a: x.a, r: x.r, res: FERE.has(x.a) && !dado?.surpresa && !op.facil ? 'nao' : x.a === 'mask' ? 'sim' : res, ...(dado ? { d: idx(op.rk || rankDoNivel(e.lv + 1)) - idx(x.r) } : {}), ...(x.novo ? { novo: true } : {}) })) };
        const fora = pode.filter(x => !FERE.has(x.a));
        for (const x of fora) linhas.push(`{{user}} uses ${x.s} (${x.r}), ${ARTES[x.a].n}. How far it reaches at this rank: ${x.k ? 'half of what he imagines, clumsily, because he never took this art from anybody' : alcance(x.a, x.r, tabela) || 'a small thing'}. ${COMO[x.a] || ''} The mana is already counted: no System line for it.`);
        if (fora.length && !dado) fim = `${fora.map(x => x.s).join(' and ')} ${fora.length > 1 ? 'work' : 'works'}, and this reply shows it.`;
    }
    if (e.oculto && !luta && !(dado?.res === 'ruim')) linhas.push(`{{user}} is hidden right now${e.oculto.s ? ` (${e.oculto.s} ${e.oculto.r})` : ''}: nobody here knows where he is. People speak as if they were alone, and nothing turns on him until he gives himself away.`);
    const m = mascara(e, tabela); if (m && !fim && /\b(?:apprais\w*|truth lens\w*|status windows?|inquisitors?|guild orb|the orb|(?:reads?|see|check\w*) (?:your|his) (?:level|status|window|class|skills?)|register\w*)\b/i.test(`${pedido}\n${String(op.ultima || '').slice(-900)}`)) linhas.push(`${m.s} (${m.r}) is on: whoever reads {{user}}'s window sees what he wrote there (${alcance('mask', m.r, tabela)})${idx(m.r) >= idx('B') ? ', and no ??? anywhere' : ''}, unless the reader is more than one rank above ${m.r}.`);
    return { linhas, fim, furto };
}
/** Depois da resposta: ele ficou escondido, continua, ou foi visto. Devolve as linhas do Sistema. */
export function guardar(e, furto, dado) {
    const l = []; const feito = furto?.feito || []; const cobre = feito.filter(x => COBRE.has(x.a) || ['vanish', 'step'].includes(x.a)).sort((a, b) => idx(b.r) - idx(a.r))[0]; const deu = dado ? ['otimo', 'bom'].includes(dado.res) : feito.some(x => x.res === 'sim');
    const estava = e.oculto;
    if (dado?.tipo === 'luta') { const x = feito.find(y => FERE.has(y.a)) || estava; if (!(estava && dado.res === 'otimo' && !dado.vive && idx(x?.r) >= idx('D'))) delete e.oculto; }   // um golpe mudo não o entrega aos outros
    else if (dado && ['furtivo', 'fuga'].includes(dado.tipo)) { if (deu) e.oculto = { r: cobre?.r || estava?.r || 'F', s: cobre?.s || estava?.s || '', d: e.dia, n: 0 }; else if (dado.res === 'ruim') delete e.oculto; }
    else if (!dado && cobre) e.oculto = { r: cobre.r, s: cobre.s, d: e.dia, n: 0 };
    else if (estava) { estava.n = (estava.n || 0) + 1; if (estava.n >= 2 || estava.d !== e.dia) delete e.oculto; }
    const DIZ = { sim: { hide: 'nobody sees you', blend: 'nobody sees you', veil: 'you cannot be seen', mute: 'not a sound', trail: 'no trail is left behind', decoy: 'they follow the wrong one', vanish: 'you are gone', step: 'you come out somewhere else', slip: 'you are loose', strike: 'it never saw you', kill: 'it never saw you', mask: 'they read what you wrote' }, meio: 'it half works', nao: 'it fails' };
    for (const [s, fs] of Object.entries(feito.reduce((o, f) => ((o[f.s] ||= []).push(f), o), {}))) l.push(`${s} (${fs[0].r}): ${[...new Set(fs.map(f => (f.res === 'sim' ? DIZ.sim[f.a] : FERE.has(f.a) && f.res === 'nao' && !dado?.surpresa ? 'they were watching you' : DIZ[f.res])))].join(', ')}.`);
    if (l.length && furto.mp) l[l.length - 1] += ` MP -${furto.mp}.`;
    return l;
}
