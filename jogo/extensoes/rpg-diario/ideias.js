// Ideias do que fazer, para quem travou ou está com preguiça de escrever no celular. Código puro, testado em mundo/testes/diario.mjs.
// O código monta as frases com o que é dele de verdade: as skills, os itens, quem está junto, o lugar, a hora e o inimigo. O modelo não
// participa, então abrir as ideias não custa tempo nem memória. Nada aqui sabe de segredo: ponto fraco e trama ficam de fora.
// Em luta, toda ideia é um plano (cegar, atrair, cercar...): o dado do jogo dá mais chance a quem tem um plano do que a "I attack".
import { familiaDe } from '../rpg-imagens/poderes.js';
import { mesmaPessoa } from '../rpg-estado/nomes.js';
import { nomeDoItem } from '../rpg-estado/linhas.js';
import { terreno, BRAVO } from '../rpg-estado/combate.js';

// {x} o inimigo, {it}/{its} o pronome dele, {s} a skill, {a} quem está junto, {i} o item
const SKILL = {
    veneno: ['I get close enough to use {s} once, then back away and wait until {x} weakens.', 'I dodge first, scratch {x} with {s}, and let time do the rest.'],
    acido: ['I aim {s} at the eyes, then attack from the blind side.', 'I use {s} on the ground in front of {x} and lure {it} across.'],
    fogo: ['I use {s} to put fire between us, wait until {x} panics, and attack from the side.', 'I aim {s} at the face, then go for the legs.'],
    gelo: ['I use {s} on the ground under {x}, then attack when {its} feet slip.', 'I aim {s} at one leg, then circle to that side.'],
    raio: ['I lure {x} into water or mud, then use {s}.', 'I aim {s} at the chest and strike while {x} is still shaking.'],
    luz: ['I wait until {x} is close, blind {it} with {s}, then strike.', 'I leave the light of {s} behind as a lure and attack from the dark side.'],
    trevas: ['I use {s} first, wait until {x} falters, then attack.'],
    enxame: ['I send {s} at the eyes and ears, then attack from behind.'],
    mortos: ['I use {s} to put a body between me and {x}, then attack from behind it.'],
    raizes: ['I use {s} to hold the legs, then aim for the neck.'],
    teia: ['I use {s} on the legs first, then attack from behind.', 'I stretch {s} low between two points as a trap and lure {x} into it.'],
    nevoa: ['I let the first blow pass through me with {s}, then strike from behind.'],
    sangue: ['I dodge, get a hold of {x}, and use {s} for as long as I can bear it.'],
    rugido: ['I wait until {x} is about to strike, use {s} right in {its} face, and attack.'],
    tremor: ['I use {s} to knock {x} down, then attack before {x} is up again.'],
    casca: ['I take the first blow on purpose, trusting {s}, to get close enough to strike.'],
    salto: ['I use {s} to get above {x} and strike with my whole weight.'],
    voo: ['I stay out of reach with {s}, wait for a mistake, then strike from above.'],
    chifre: ['I bait {x} into coming first, dodge, then hit the flank with {s}.', 'I use {s} to push {x} against something hard, then keep hitting.'],
    parede: ['I climb out of reach with {s}, then drop something heavy on {x}.'],
    sombra: ['I break away, hide with {s}, and wait until {x} turns away to strike from behind.'],
    olhos: ['I lure {x} into the dark, where {s} helps me, and attack from behind.'],
    rastro: ['I use {s} to notice which side {x} protects, then aim there.'],
    regen: ['I accept a wound, trusting {s}, and aim for the throat.'],
    cura: ['I get behind cover and close my worst wound with {s}, then attack again.'],
    garra: ['I dodge inside {its} reach, then lock onto one limb with {s}.'],
    forca: ['I use {s} to lift the heaviest thing near me, then throw it at {x}.'],
};
const LUGAR_LUTA = {
    mata: ['I keep a tree between us, then strike when {x} comes around it.', 'I lure {x} into the thickest bushes, where there is no room to turn, then attack.'],
    subsolo: ['I back into the narrowest part, so {x} can only come from the front, then strike first.', 'I throw a stone to one side and attack from the other.'],
    ruina: ['I lure {x} under a broken wall and push it down on {it}.'], montanha: ['I take the high ground and throw stones down on {x}.'],
    pantano: ['I lure {x} into the deep mud, then attack when {its} feet are stuck.'], neve: ['I lure {x} onto the ice, keep my feet light, and strike when {x} slips.'],
    cidade: ['I put a table, a door or a cart between us, then strike over it.'], corte: ['I throw the nearest candlestick or chair, then attack from the side.'],
    mar: ['I cut a rope, let whatever it holds fall on {x}, then attack.'], qualquer: ['I throw dirt in the eyes of {x}, then go for the legs.'],
};
const COM_ALIADO = ['I signal {a} to distract {x} while I attack from behind.', 'I ask {a} to cover me, then go in low and aim for the legs.', 'I tell {a} to wait, let me take the first blow, and strike when {x} is busy with me.'];
const ITEM_LUTA = [
    [/\btorch\b/i, 'I swing my {i} at {x} to keep {it} back, then strike when {x} blinks.'], [/\brope\b/i, 'I use my {i} to trip {x}, then aim for the neck.'], [/\boil\b/i, 'I throw my {i} at {x}, then set it on fire.'],
    [/\bnet\b/i, 'I throw my {i} over {x}, then strike before {x} is free.'], [/\b(?:stone|rock)\b/i, 'I throw my {i} at the head of {x}, then close in from the side.'], [/\b(?:bow|sling|crossbow)\b/i, 'I keep my distance, take aim with my {i}, and wait for a clean shot.'],
    [/\b(?:knife|dagger)\b/i, 'I hide my {i} behind my arm, wait until {x} is close, then stab.'], [/\b(?:sword|axe|mace|spear|hammer|blade)\b/i, 'I feint high with my {i}, then strike low.'], [/\bshield\b/i, 'I catch the blow on my {i}, then push forward and strike.'],
];
const GERAL_LUTA = ['I hold my attack, dodge, and watch how {x} moves to find the weak side.', 'I pretend to be hurt, lure {x} close, then strike.', 'I give ground on purpose, wait until {x} is tired, then attack.'];
const FUGIR = ['I back away slowly, never turning my back on {x}, and look for a way out.', 'I throw something to distract {x}, then run.', 'I climb out of reach of {x} and stop to think.'];
const COM_GENTE_LUTA = ['I lower my weapon a little and ask {x} what this is really about.', 'I offer {x} a way out: leave now, and nobody has to die.'];

const CONVERSA = ['I ask {a} what worries them about this, the part nobody says out loud.', 'I ask {a} how they ended up living like this.', 'I let {a} talk, and watch their hands instead of their face.', 'I tell {a} one true thing about where I come from, and see what they do with it.',
    'I ask {a} what they would do in my place.', 'I ask {a} to show me one thing they are good at.', 'I share what food I have with {a} and ask about the people around here.', 'I stay quiet beside {a} and let them choose when to talk.',
    'I tell {a} a small lie about myself and see if they notice.', 'I ask {a} who around here I should never trust.'];
const SOBRE = ['I ask {a} to tell me again about {q}, and listen for what changed since the first time.', 'I ask {a} who gains something from {q}.'];
const ESTRANHO = ['I stay hidden and watch {p} a little longer: the hands, the weapons, the eyes.', 'I step into the open with my hands empty and speak to {p} first.', 'I slip away before {p} notices me.', 'I follow {p} at a distance and see where this leads.',
    'I make a small noise on purpose, away from me, and watch how {p} reacts.', 'I greet {p} as if I belonged here, and listen more than I talk.'];
const ERMO = ['I look for fresh tracks and follow them, keeping the wind in my face.', 'I climb to a high point and look for smoke, water and movement.', 'I set a simple trap with what I have, hide, and wait.', 'I look for water, and for whatever comes to drink there.',
    'I gather herbs and roots that could be useful, for wounds or for poison.', 'I walk off the path, slowly, toward the place where the birds went quiet.'];
const FUNDO = ['I stop, hold my breath, and listen before the next corner.', 'I mark the wall so I can find my way back, then go deeper.', 'I throw a stone ahead and see what wakes up.', 'I search the floor and the walls for traps before I take another step.'];
const VILA = ['I sit in a corner of the busiest tavern, order the cheapest thing, and listen.', 'I look for paid work, and ask why nobody has taken it yet.', 'I notice who is watching me, and follow that person at a distance.', 'I look for someone who buys monster parts without asking questions.', 'I ask an old local what changed around here lately.', 'I look for someone who can teach me to fight better, whatever it costs.'];
const VILA_NOITE = ['I walk the back streets and see what this place hides after dark.', 'I look for a cheap bed behind a door that locks, and sleep. (OOC: skip ahead to the next morning.)'];
const ACAMPAR = ['I find a place that is hard to reach, keep the fire small, and sleep with my back to the rock. (OOC: skip ahead to dawn.)', 'I put the fire out, sit in the dark, and see who comes to look for it.'];
const PRESO = ['I test the lock and the ropes, slowly, when nobody is looking.', 'I count how long each guard is gone, and say nothing.', 'I whisper to whoever is locked up near me and ask what happens to the ones they take out.', 'I pretend to be sick and wait for someone to come close.', 'I look for anything sharp: a nail, a splinter, a broken tile.', 'I ask the guard what they want most, as if we were just talking.'];
const FERIDO = ['I stop, clean the wound, bind it tight, and do not move until the bleeding slows.', 'I look for a safe place to rest until I can breathe without pain. (OOC: skip ahead a few hours.)'];
const TESTE = ['I practice {s} alone and try something new with it: {u}.', 'I test how far {s} really goes, little by little, until it hurts.'];
const FUNDIR = 'I try to fuse {s} and {s2}, slowly, paying attention to what it costs me.';

const GENTE = '(woman|man|hunter|stranger|figure|rider|guard|soldier|merchant|traveler|beggar|priest(?:ess)?|knight|elf|dwarf|sailor|thief|bandit|monk|nun|messenger)';
/** Alguém sem nome no fim da última resposta, com quem ele ainda não está: "the woman". */
export function estranho(ultima, com = []) {
    const t = String(ultima || '').replace(/\[Scene:[^\]]*\]/g, ''); const visto = t.slice(-1100).match(/Detected:\s*\**\s*(?:Human|Elf|Dwarf|Beastfolk)[^\n]{0,20}?\b(female|male)\b/i); if (visto) return visto[1].toLowerCase() === 'female' ? 'the woman' : 'the man';
    const fim = t.replace(/["“][^"”]*["”]/g, ' ').slice(-900); const m = [...fim.matchAll(new RegExp(`\\b(?:a|an|another|one)\\s+(?:[\\w'’-]+,?\\s+){0,3}?${GENTE}\\b(?!['’]s)`, 'gi'))].at(-1); if (!m) return '';
    return com.length && !/another|stranger|figure/i.test(m[0]) ? '' : `the ${m[1].toLowerCase()}`;
}
const PASSIVA = /passive/; const embaralhar = (l, rnd) => l.map(x => [rnd(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const VERBO = /^(?:follow|find|investigate|go|talk|speak|ask|search|examine|reach|return|bring|kill|hunt|escort|deliver|meet|travel|look|learn|discover|track|explore|clear|rescue|protect|gather|collect|get|take|wait|survive|escape|retrieve|report|check|help|stop|defeat|visit|win|steal|carry|cross|enter|hide|buy|sell|pay|read|open|watch|guard|free|save|convince|recover|locate|question|cure|heal|repay|choose|decide|join|prove)\b/i;
/** Objetivo da missão na boca dele: "Follow Mira to her camp, then examine the tracks" vira "I follow Mira to her camp." */
export function objetivo(obj) {
    const t = String(obj || '').split(/,? then |[;.]|\s\(/)[0].trim(); if (!VERBO.test(t) || t.length < 8 || t.length > 110 || /\byou\b/i.test(t)) return '';
    return `I ${t[0].toLowerCase()}${t.slice(1)}`.replace(/\byour\b/gi, 'my').replace(/\byourself\b/gi, 'myself').replace(/[\s,:]+$/, '') + '.';
}
/** Assunto de uma missão: "Investigate the missing children" vira "the missing children". */
export function assunto(nome) { const t = String(nome || '').trim(); const s = t.replace(VERBO, '').trim(); return s !== t && /^(?:the|a|an|my|[A-Z])/.test(s) && s.length < 60 ? s : /^The [A-Z]/.test(t) && t.length < 50 ? t.replace(/^The/, 'the') : ''; }
const nomeDele = (id) => `the ${String(id).replace(/^the /i, '').replace(/,.*$/, '').trim().split(/\s+/).at(-1).toLowerCase()}`;

/**
 * As ideias da vez. e: ficha. op: { ultima: a última resposta, alvo: inimigo em cena { nome, humano, proprio, chama } ou null (proprio: tem nome de gente, e `chama` é ele), tabela: skills.json, rnd, usadas: frases já mostradas }.
 * Devolve [{ tipo, frase }], no máximo 5, sem repetir o tipo antes de variar.
 */
export function ideias(e, { alvo = null, tabela = {}, rnd = Math.random, usadas = [], ultima = '' } = {}) {
    if (!e || e.morto) return []; const terr = terreno(e.lugar, e.terr); const noite = /night|midnight|evening|dusk/i.test(e.hora || ''); const preso = (e.condicoes || []).includes('Captive');
    const gente = (e.com || []).filter(n => !alvo || !mesmaPessoa(n, alvo.nome)); const aliado = gente.length ? gente[Math.floor(rnd() * gente.length)] : ''; const nome = (n) => (/^(?:the |an? )/i.test(n) || !/^[A-Z]/.test(n) ? `the ${n.replace(/^(?:the|an?) /i, '')}` : n.replace(/^(\w+) [A-Z][\w'’-]*$/, '$1').replace(/^(?:Old|Captain|Mother|Father|Sister|Brother|Lord|Lady|Elder|King|Queen|Sergeant)$/, n));
    const x = alvo ? (alvo.proprio ? alvo.chama || alvo.nome.replace(/^The /, 'the ') : nomeDele(alvo.nome)) : ''; const pos = [];
    const por = (tipo, lista, troca = {}, peso = 1) => { for (const f of [].concat(lista)) { let t = f; for (const [k, v] of Object.entries({ x, it: alvo?.humano ? 'them' : 'it', its: alvo?.humano ? 'their' : 'its', ...troca })) t = t.replaceAll(`{${k}}`, v); pos.push({ tipo, frase: t[0].toUpperCase() + t.slice(1), peso: peso * (usadas.includes(t) ? 0.02 : 1) }); } };
    const skills = (e.skills || []).map(s => ({ ...s, f: familiaDe(s.nome), t: tabela[s.nome]?.tipo || '' }));
    if (preso) {
        por('Escapar', PRESO); for (const s of skills) if (['acido', 'garra', 'forca', 'nevoa', 'sombra', 'fogo'].includes(s.f)) por('Usar skill', `I use {s} on what holds me, little by little, when nobody is looking.`, { s: s.nome }, 2);
        if (aliado) por('Conversar', CONVERSA.slice(0, 3), { a: nome(aliado) });
    } else if (alvo) {
        for (const s of skills) if (SKILL[s.f]) por('Usar skill', SKILL[s.f], { s: s.nome }, PASSIVA.test(s.t) ? 0.4 : 1.4);
        por('Usar o lugar', LUGAR_LUTA[terr] || LUGAR_LUTA.qualquer); if (aliado) por('Agir em dupla', COM_ALIADO, { a: nome(aliado) });
        for (const i of e.itens || []) { const f = ITEM_LUTA.find(([r]) => r.test(i)); if (f) por('Usar item', f[1], { i: nomeDoItem(i) }); if (/\b(?:potion|elixir|salve|tonic)\b/i.test(i) && (/\b(?:mana|magic)\b/i.test(i) ? e.mp < e.mpMax * 0.35 : e.hp < e.hpMax * 0.6)) por('Usar item', /salve/i.test(i) ? 'I get behind cover and use my {i}.' : 'I get behind cover and drink my {i}.', { i: nomeDoItem(i) }, 2); }
        por('Ganhar tempo', GERAL_LUTA); por('Recuar', FUGIR, {}, e.hp < e.hpMax * 0.35 ? 3 : 1); if (alvo.humano) por('Falar', COM_GENTE_LUTA);
    } else {
        const q = (e.missoes || []).filter(m => !m.feita); const da = q.at(-1);
        if (da && objetivo(da.obj)) por('Missão', objetivo(da.obj), {}, 2);
        if (e.hp < e.hpMax * 0.5 || (e.condicoes || []).some(c => /wound|bleed|broken|cut|burn|torn/i.test(c))) por('Descansar', FERIDO, {}, 3);
        for (const p of gente.slice(0, 3)) { por('Conversar', CONVERSA, { a: nome(p) }, 1 / gente.length); if (da && assunto(da.nome)) por('Conversar', SOBRE, { a: nome(p), q: assunto(da.nome) }, 1.5 / gente.length); }
        const p = estranho(ultima, gente); if (p) por('Alguém ali', ESTRANHO, { p }, 2.5);
        if (terr === 'subsolo') por('Explorar', FUNDO); else if (BRAVO.has(terr)) por('Explorar', ERMO); else if (['cidade', 'corte'].includes(terr)) por('Explorar', VILA); else por('Explorar', [...ERMO.slice(0, 2), ...VILA.slice(0, 2)]);
        if (BRAVO.has(terr) && /thief|plunder|steal/i.test(`${e.unica} ${e.unicaTexto}`)) por('Caçar', ['I hunt something small first, to steal whatever it can do.', 'I look for a creature I have never seen, watch it from cover, and decide if I want what it has.'], {}, 1.2);
        if (noite) por('Passar a noite', BRAVO.has(terr) ? ACAMPAR : VILA_NOITE, {}, 1.5);
        if (!p) for (const s of skills.filter(s => /active/.test(s.t) || !s.t)) {   // com alguém olhando, ninguém fica treinando
            const usos = String(tabela[s.nome]?.uso || '').split(/,\s*/).filter(Boolean); por('Treinar', usos.length ? TESTE : TESTE[1], { s: s.nome, u: usos[Math.floor(rnd() * usos.length)] || '' }, 0.8 / skills.length); }
        const par = skills.find(s => { const com = String(tabela[s.nome]?.funde || '').split(' -> ')[0]; return com && skills.some(y => y.nome === com); });
        if (!p && /merg|fus/i.test(`${e.unica} ${e.unicaTexto}`) && skills.length > 1) { const [a, b] = par ? [par.nome, tabela[par.nome].funde.split(' -> ')[0]] : embaralhar(skills, rnd).slice(0, 2).map(s => s.nome); por('Fundir', FUNDIR, { s: a, s2: b }, par ? 2 : 0.5); }
    }
    // primeiro um de cada tipo (o de maior peso sai mais), depois repete
    const saida = []; const vezes = {}; let resto = pos.map(p => ({ ...p, n: rnd() ** (1 / p.peso) })).sort((a, b) => b.n - a.n);
    for (let volta = 1; saida.length < 5 && volta < 6; volta++) for (const p of resto) { if (saida.length >= 5) break; if (saida.some(s => s.frase === p.frase) || (vezes[p.tipo] || 0) >= volta) continue; vezes[p.tipo] = (vezes[p.tipo] || 0) + 1; saida.push({ tipo: p.tipo, frase: p.frase }); }
    return saida;
}
