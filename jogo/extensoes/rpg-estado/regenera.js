// O inimigo que se refaz (troll, hidra...): corte comum só o atrasa. Fogo, ácido e corrupção impedem a carne de fechar, o frio atrasa,
// e um golpe maior do que ela consegue fechar mata do mesmo jeito. Testes: mundo/testes/regenera.mjs
import { RANKS } from './regras.js';

const idx = (r) => Math.max(0, RANKS.indexOf(r)); const REFAZ = /regenerat|regrow/i;
export const PARA = { fire: 1, sear: 1, acid: 1, blight: 1, cold: 0.5 };
const DIZ = { fire: 'fire', sear: 'the burning venom', acid: 'acid', blight: 'corruption', cold: 'cold' };
const DURA = [0, 0, 1, 1, 2, 3, 4, 5], CHANCE = [0, 0.01, 0.02, 0.04, 0.06, 0.08, 0.1, 0.12];   // por rank: respostas a mais, e quanto fica mais difícil
/** O melhor rank de regeneração entre as skills dele, ou ''. */
export const rankDela = (skills) => Object.entries(skills || {}).filter(([n]) => REFAZ.test(n)).map(([, r]) => r).sort((a, b) => idx(b) - idx(a))[0] || '';
/** O que ela muda nesta resposta. ativos: [{ t, forte }], o que está nele ou entra agora; golpes: quantos golpes cheios o derrubam. */
export function ajuste(skills, ativos, golpes) {
    const r = rankDela(skills), i = idx(r); if (!r || !i) return { chance: 0, dura: 0, linha: '' };
    const m = (ativos || []).filter(x => PARA[x.t]).map(x => ({ t: x.t, v: PARA[x.t] * (x.forte ? 1 : 0.5) })).sort((a, b) => b.v - a.v)[0]; const v = m?.v || 0;
    if (v >= 1) return { chance: 0.03, dura: 0, parada: m.t, linha: `It regenerates (${r}), and ${DIZ[m.t]} stops it: where that touched, the flesh stays open, grey or black at the edges. The beast notices, and for the first time it guards a wound. Show it; it is already counted.` };
    const esmaga = golpes <= 3; const dura = esmaga ? 0 : Math.ceil(DURA[i] * (1 - v));
    return { chance: -CHANCE[i] * (1 - v), dura, linha: `It regenerates (${r}): ${i >= 4 ? 'what is cut off grows back while he watches' : 'the wounds of a moment ago are closing, skin drawing together, bones clicking into place'}. ${v ? `${DIZ[m.t][0].toUpperCase()}${DIZ[m.t].slice(1)} slows it and does not stop it.` : esmaga ? 'But {{user}} hits harder than it can heal, and it knows that.' : 'Plain wounds only delay it; show that, and never explain what would stop it, unless he already knows.'}` };
}
/** O que a guilda e os caçadores sabem e vendem. */
export const REGRA = 'What the trade knows about flesh that grows back: fire, acid and corruption keep a wound open, cold slows it, salt hurts the small ones, and a blow bigger than it can close kills it like anything else. Whoever takes such a creature apart keeps cutting until it stops.';
