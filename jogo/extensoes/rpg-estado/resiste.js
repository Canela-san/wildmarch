// O que ele aguenta: golpe, fogo, frio, raio, ácido, veneno e mente. Cada defesa pesa só contra o que ela segura: tira dano, deixa menos condição pegar
// e faz passar mais cedo a que pegou. A Adamant junta todas numa skill só, separada das que atacam (a defesa da mente entra nela, e não na Mind Sovereign).
// O que cada uma segura está em mundo/skills.py (resiste="rfire", "rmind"...).
import { RANKS } from './regras.js';

// n: nome para a tela. ataque: os tipos de efeito (efeitos.js) que ela segura; os da mente são todos os do mente.js. pega: as condições que ela evita
export const ARTES = {
    rbody: { n: 'blades and blows' },
    rfire: { n: 'fire', ataque: ['fire', 'sear'], pega: /\b(?:burn\w*|scorch\w*|scald\w*|blister\w*|on fire|ablaze|singed)\b/i, como: 'heat reaches him weaker than it should' },
    rcold: { n: 'cold', ataque: ['cold'], pega: /\b(?:frost\w*|froz\w*|freez\w*|chill\w*|hypotherm\w*)\b/i, como: 'the cold stops at the skin' },
    rshock: { n: 'lightning', ataque: ['shock'], pega: /\b(?:shock(?:ed)?|electr\w*|spasms?)\b/i, como: 'the spark runs off him into the ground' },
    racid: { n: 'acid', ataque: ['acid'], pega: /\b(?:acid\w*|corro\w*)\b/i, como: 'it smokes on the skin and does not go deep' },
    rblight: { n: 'corruption', ataque: ['blight'], pega: /\b(?:blight\w*|corrupt\w*|wither\w*|decay\w*|necro\w*)\b/i, como: 'the grey reaches the skin, and stops there' },
    rpoison: { n: 'poison', ataque: ['poison', 'paralysis', 'panic', 'rage', 'fever', 'sleep', 'hush', 'truth', 'hollow'], pega: /\b(?:poison\w*|venom\w*|toxi\w*|paraly\w*|fever\w*|hallucinat\w*|nause\w*|drugged|sedated|sick(?:ness)?|infect\w*|disease\w*|plague)\b/i, como: 'the blood fights it, and most of it dies on the way' },
    rmind: { n: 'the mind', mente: true, pega: /\b(?:charm\w*|hypnoti[sz]\w*|terrif\w*|terror|frighten\w*|fear\w*|afraid|panic\w*|dominat\w*|confus\w*|entranc\w*|enthrall\w*|nightmare\w*|haunted|compel\w*|mind\w*|mental\w*|suggest\w*|spellbound|madness|delusion\w*)\b/i, como: 'something presses on his thoughts from outside, finds a wall, and he knows that it is not his' },
};
const PARTE = { F: 0.1, E: 0.2, D: 0.3, C: 0.45, B: 0.6, A: 0.8, S: 1, 'S+': 1 };
const idx = (r) => Math.max(0, RANKS.indexOf(r)); const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// do que ele fala, em inglês ou português: serve para o nome de uma skill inventada e para o pedido ("I look for something with ice resistance")
const DE = { rfire: 'fire|flames?|heat|burn\\w*|fogo|calor', rcold: 'frost|ice|cold|freez\\w*|gelo|frio', rshock: 'lightning|electric\\w*|shock|thunder|raios?|eletric\\w*', racid: 'acid\\w*|corrosi\\w*|[áa]cidos?', rblight: 'corruption|blight|decay|withering|corrup[çc][ãa]o', rpoison: 'poison\\w*|venom\\w*|toxi\\w*|disease|venenos?', rmind: 'mind|mental|psychic|psionic|mente|ps[íi]quic\\w*|telepath\\w*', rbody: 'physical|damage|blades?|blows?|f[íi]sic\\w*' };
const GUARDA = 'resist\\w*|immun\\w*|ward(?:ing|s)?|defen[cs]es?|protection|shields?|proof|armou?r|imunidades?|defesas?|prote[çc][ãa]o';
const PEDE = Object.entries(DE).map(([a, d]) => [a, new RegExp(`\\b(?:${d})[- ](?:${GUARDA})\\b|\\b(?:${GUARDA})\\s+(?:to|against|from|of|a|ao|à|contra|de|do|da)?\\s*(?:the |o |a )?(?:${d})\\b`, 'i')]);
const PELE = /\b(?:(?:iron|stone|bark|hard|thick|tough|steel|scale|bone|shell|rock)[- ]?(?:skin|hide|shell|scales?|body|carapace|armou?r)|carapace|exoskeleton)\b/i;

/** O que uma skill segura: o que ela guardou na fusão, o que a tabela diz, ou o nome. [] = não é defesa. */
export function artesDe(skill, tabela) {
    const g = (skill?.tipos || []).filter(t => ARTES[t]); if (g.length) return g; const s = tabela?.[skill?.nome]; if (s) return s.resiste || [];
    const n = String(skill?.nome || ''); const l = PEDE.filter(([, re]) => re.test(n)).map(([a]) => a); return l.length ? l : PELE.test(n) ? ['rbody'] : [];
}
export const mestre = (k, tabela) => (k?.faz || tabela?.[k?.nome]?.faz) === 'defesa';
export const ingrediente = (nome, tabela) => { const t = tabela[nome]; return !t?.faz && !t?.unica && artesDe({ nome }, tabela).length > 0; };
export const rankDaArte = (k, a) => (idx(k.rk?.[a] || 'F') > idx(k.rank) ? k.rk[a] : k.rank);
/** O melhor que ele tem contra isto: { s, a, r } ou undefined. */
export const maior = (e, tabela, a) => (e.skills || []).filter(k => artesDe(k, tabela).includes(a)).map(k => ({ s: k.nome, a, r: mestre(k, tabela) ? rankDaArte(k, a) : k.rank })).sort((x, y) => idx(y.r) - idx(x.r))[0];
/** As resistências que ele pediu para caçar, pelo nome da tabela. "any resistance" vale por todas, menos a carapaça. */
export function pedidas(texto, tabela) {
    const p = String(texto || ''); let l = PEDE.filter(([a, re]) => a !== 'rbody' && re.test(p)).map(([a]) => a);
    if (!l.length && /\b(?:resistances?|immunit(?:y|ies)|resist[êe]ncias?|imunidades?)\b/i.test(p)) l = Object.keys(ARTES).filter(a => a !== 'rbody');
    return l.length ? Object.keys(tabela).filter(n => !tabela[n].unica && !tabela[n].faz && (tabela[n].resiste || []).some(a => l.includes(a))) : [];
}

/** O que as resistências mudam numa luta contra quem tem estas skills. tipos(nome): os efeitos da skill; daMente(nome): é arte da mente? */
export function ajuste(e, op) {
    const { skills = {}, rank = 'F', tabela, tipos, daMente } = op; const r = { golpe: 1, chance: 0, linhas: [] }; const dele = Object.keys(skills).filter(n => !artesDe({ nome: n }, tabela).length); if (!dele.length) return r;
    for (const [a, x] of Object.entries(ARTES)) {
        if (!x.ataque && !x.mente) continue; const vem = dele.filter(n => (x.mente ? daMente(n) : !daMente(n) && tipos(n).some(t => x.ataque.includes(t)))); if (!vem.length) continue;
        const m = maior(e, tabela, a); if (!m) continue; const v = (PARTE[m.r] ?? 1) * Math.pow(0.5, Math.max(0, idx(rank) - idx(m.r))) * (0.5 + 0.5 * vem.length / dele.length);   // quem também morde não vive só de fogo
        r.golpe *= 1 - v; if (x.mente) r.chance += 0.25 * v; r.linhas.push(`${m.s} (${m.r}) is at work against ${vem.slice(0, 2).join(' and ')}: ${x.como}. Show it once, in the body, and let it still cost him something${idx(m.r) >= 4 ? ', but little' : ''}.`);
    }
    r.golpe = Math.max(0.15, r.golpe); return r;
}
/** Uma condição tenta pegar nele. sorte: 0 a 99. null = nada a segura; { s, r, evita, v }: v é quanto mais cedo ela passa. */
export function segura(e, cond, tabela, sorte) {
    const a = Object.keys(ARTES).find(k => ARTES[k].pega?.test(cond)); const m = a && maior(e, tabela, a); if (!m) return null; const v = PARTE[m.r] ?? 1; return { ...m, v, evita: sorte < v * 100 };
}
