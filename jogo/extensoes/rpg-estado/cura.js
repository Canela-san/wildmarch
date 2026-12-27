// A Regeneration não fecha só HP: o que estraga o corpo (frostbite, concussão, osso quebrado) também passa mais cedo.
// Cada resposta soma o tempo que passou na história, e nunca menos de uma hora (meia, numa luta). Dormir até a manhã vale a noite inteira.
import { RANKS } from './regras.js';

// horas para fechar uma condição leve (sem a skill, um dia) e uma ferida séria (sem ela, três dias; doença, cinco)
const HORAS_LEVE = { F: 4, E: 3, D: 2, C: 1, B: 1, A: 1, S: 1, 'S+': 1 }, HORAS_SERIA = { F: 12, E: 8, D: 5, C: 3, B: 2, A: 1, S: 1, 'S+': 1 };
const RELOGIO = { dawn: 5, 'early morning': 6, morning: 8, 'mid-morning': 10, 'late morning': 11, noon: 12, 'early afternoon': 13, afternoon: 15, 'late afternoon': 17, dusk: 18, evening: 20, night: 22, midnight: 24, 'late night': 25 };
const REGENERA = /regenerat|regrow|royal jelly/i;
// praga, magia, coleira, fome e sujeira não são coisa que a carne conserte
const NAO_E_CARNE = /\b(?:curse\w*|hex\w*|captive|wanted|marked|brand\w*|slave|collar\w*|charm\w*|possess\w*|bound|oath|debt|haunted|hung\w+|starv\w*|thirst\w*|soaked|wet|muddy|filthy|sticky|smelly|tipsy|drunk|frighten\w*|afraid|terrified|nervous|uneasy|unsettled|mana|soul)\b/i;
const FOGO = /\b(?:burn\w*|scald\w*|sear\w*|blister\w*|acid\w*|corro\w*|blight\w*|wither\w*|corrupt\w*)\b/i;
const PONTA = /\b(?:fingers?|toes?|ears?|t(?:oo|ee)th|nails?|thumbs?)\b/i;

const MEMBRO = /\b(?:hands?|eyes?|eyed|arms?|armed|handed|legs?|legged|foot|feet|ears?|tongue|fingers?|thumbs?|toes?|nose|t(?:oo|ee)th)\b/i;
/** O melhor rank de regeneração dele, ou ''. */
export const rankDaCura = (e) => (e.skills || []).filter(k => REGENERA.test(k.nome)).map(k => k.rank).sort((a, b) => RANKS.indexOf(b) - RANKS.indexOf(a))[0] || '';
/** Horas de história entre a ficha de antes e a de agora. */
export function horasPassadas(antes, e) {
    const a = RELOGIO[antes.hora], b = RELOGIO[e.hora]; if (a === undefined || b === undefined) return Math.max(0, (e.dia - antes.dia) * 24);
    return Math.max(0, (e.dia - antes.dia) * 24 + b - a);
}
/** Horas que esta ferida leva para fechar neste rank; 0: a regeneração dele não a alcança. */
export function tempoDeCura(f, rank, dia) {
    if (!rank || NAO_E_CARNE.test(f.n)) return 0; const i = RANKS.indexOf(rank);
    if (f.fix) { const a = RANKS.indexOf('A'), membro = MEMBRO.test(f.n) || PONTA.test(f.n); return !membro || i < a ? 0 : i > a ? 0.5 : PONTA.test(f.n) ? 1 : 24; }   // o que a tabela da skill promete: no A, dedos em uma hora e um braço em um dia; no S, volta na mesma luta
    return (f.leve ? HORAS_LEVE[rank] : HORAS_SERIA[rank] * Math.max(1, (f.ate - dia) / 3)) * (FOGO.test(f.n) ? 2 : 1);
}
/** Soma o tempo desta resposta às feridas que ele já tinha. Muda a ficha e devolve o nome das que fecharam. */
export function regenerar(e, antes, lutando) {
    const rank = rankDaCura(e); if (!rank || !e.feridas?.length || e.hp <= 0) return [];
    const h = Math.max(horasPassadas(antes, e), lutando ? 0.5 : 1); const fechou = [];
    for (const f of e.feridas) {
        if (f.nova || !(antes.condicoes || []).includes(f.n)) continue; const t = tempoDeCura(f, rank, antes.dia); if (!t) continue;
        f.c = Math.min(1, Math.round(((f.c || 0) + h / t) * 1000) / 1000); if (f.c >= 0.995) fechou.push(f.n);
    }
    if (fechou.length) { e.feridas = e.feridas.filter(f => !fechou.includes(f.n)); e.condicoes = e.condicoes.filter(c => !fechou.includes(c)); }
    return fechou;
}
/** "Concussion" → "Concussion (more than half healed)": o modelo mostra a ferida melhorando em vez de repetir a do primeiro dia. */
export const comoEsta = (e, c) => { const p = (e.feridas || []).find(f => f.n === c)?.c || 0; return p >= 0.8 ? `${c} (almost healed)` : p >= 0.5 ? `${c} (half healed)` : c; };
