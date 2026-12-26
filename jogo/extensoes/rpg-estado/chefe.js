// O que um chefe deixa: tudo o que ele sabia (e não uma skill só), um pouco da força dele e uma parte do corpo que vale
// a viagem até a cidade. Chefe é raro e perigoso; o prêmio é grande, mas mora na mesma régua do resto: os pontos entram
// na conta de atributos.js, que tem teto, e a mesma espécie de novo quase não ensina mais nada.
import { RANKS } from './regras.js';

export const ehChefe = (porte) => porte === 'chefe' || porte === 'apice';
// o que cada corpo tem de mais forte: [principal, segundo]
const FORTE = { inseto: ['VIT', 'AGI'], fera: ['STR', 'AGI'], escamoso: ['VIT', 'STR'], mortovivo: ['MAG', 'VIT'], espirito: ['MAG', 'INT'], planta: ['VIT', 'MAG'], gosma: ['VIT', 'MAG'], gigante: ['STR', 'VIT'], construto: ['VIT', 'STR'], demonio: ['MAG', 'STR'], goblin: ['AGI', 'INT'], humano: ['INT', 'AGI'] };
const PARTE = { inseto: 'crown mandible', fera: 'great pelt', escamoso: 'heart scale', mortovivo: 'burial crown', espirito: 'cold core', planta: 'living heartwood', gosma: 'clear core', gigante: 'carved knucklebone', construto: 'core stone', demonio: 'black horn', goblin: 'war crown' };
// preço de um troféu, em cobre: perto do que custa uma boa peça de equipamento naquele rank
const PRECO = { F: 1000, E: 2500, D: 6000, C: 18000, B: 60000, A: 200000, S: 900000, 'S+': 2000000 };
const TROFEU = /\((S\+|[SABCDEF]) (great )?trophy\)/;

/** Quanto vale um troféu, em cobre; null se o item não é um. */
export function precoDoTrofeu(nome) { const m = String(nome).match(TROFEU); return m ? PRECO[m[1]] * (m[2] ? 3 : 1) : null; }
/** O nome do troféu na mochila, ou '' (de gente não se tira parte do corpo). rank: o do nível do chefe. */
export function trofeu(b, rank) { const parte = b.trofeu || PARTE[b.corpo]; return parte ? `${parte} of ${/^(?:The |[A-Z][\w'-]+ (?:the |of |[A-Z]))/.test(b.nome) || b.porte === 'apice' ? b.nome.replace(/^The /, 'the ') : `a ${b.nome}`} (${rank}${b.porte === 'apice' ? ' great' : ''} trophy)` : ''; }
/** A força que passa para ele: { stats: { VIT: 3, AGI: 2 }, hp }. vezes: quantos desta espécie ele já tinha matado. */
export function essencia(b, vezes = 0) {
    const [a, c] = FORTE[b.corpo] || FORTE.fera; if (vezes) return { stats: { [a]: 1 }, hp: 0 };
    return b.porte === 'apice' ? { stats: { [a]: 6, [c]: 4 }, hp: 60 } : { stats: { [a]: 3, [c]: 2 }, hp: 20 };
}
/** O chefe caiu: a ficha recebe a essência e o troféu. Devolve as linhas do Sistema. guarda(lista, item): põe na mochila. */
export function premiar(e, b, rank, guarda, dinheiro) {
    const x = essencia(b, e.chefes?.[b.nome] || 0); (e.chefes ||= {})[b.nome] = (e.chefes[b.nome] || 0) + 1;
    for (const [s, n] of Object.entries(x.stats)) e[s] += n; if (x.hp) { e.hpMax += x.hp; if (e.hp > 0) e.hp += x.hp; }
    e.ritmo = { t: 9, p: 0, c: 0, ...(e.ritmo || {}), chefe: 'agora' };   // depois de um chefe, sossego (ritmo.js)
    const linhas = [`ESSENCE ABSORBED! ${Object.entries(x.stats).map(([s, n]) => `${s} +${n}`).join(', ')}${x.hp ? `, max HP +${x.hp}` : ''}.${e.chefes[b.nome] > 1 ? ' This kind has little left to give.' : ''}`];
    const t = trofeu(b, rank); if (t) { guarda(e.itens, t); linhas.push(`Item obtained: ${t}. Worth about ${dinheiro(precoDoTrofeu(t))} to a guild house, a collector or a master armorer.`); }
    return linhas;
}
/** O que o modelo precisa saber antes: a morte de um chefe é um acontecimento, e o corpo tem o que levar. */
export function nota(b, rank) {
    const t = trofeu(b, rank); return `This is a boss, one of its kind in this place: it fights like one, with a plan, a second wind and its own ground, and its skills are stronger and rarer than those of the common ones: ${Object.entries(b.skills).map(([s, r]) => `${s} (${r})`).join(', ')}; show one of them at work in this reply. It is the biggest thing here and it fights this battle to the end: nothing larger rises behind it, no second monster, no new wave. If it dies in this reply, give the death its own long moment, then stillness: {{user}} feels everything it was run into him at once${t ? `, and he cuts out its ${t.replace(/ \([^)]*\)$/, '')} to carry to a town` : ''}. After that death nothing else attacks and nothing else wakes in this reply: its kind scatters or lies still, and the reply ends in the first real silence. The engine writes the lines for the skills, the essence and the trophy.`;
}
export const rankAcima = (r) => RANKS[Math.min(RANKS.length - 2, RANKS.indexOf(r) + 1)];
