// O que cada ponto de atributo muda na conta. O nível já dá 2 de cada; o que pesa é o que passa disso: os pontos que ele escolheu.
const POR_PONTO = { STR: 0.005, AGI: 0.005, INT: 0.005, VIT: 0.008, MAG: 0.005 }, TETO = { STR: 0.15, AGI: 0.15, INT: 0.15, VIT: 0.2, MAG: 0.15 };
export const acima = (e, s) => Math.max(0, (e?.[s] || 0) - (3 + 2 * (e?.lv || 1)));
/** Quanto este atributo soma: chance (STR em luta, MAG em luta com skill de mana, AGI em furtividade e risco, INT em conversa e mente) ou corte no dano (VIT). */
export const bonus = (e, s) => Math.min(TETO[s], acima(e, s) * POR_PONTO[s]);
const DIZ = { STR: ['+', 'de chance em luta'], AGI: ['+', 'de chance para se esconder, escalar e fugir'], INT: ['+', 'de chance para convencer e usar a mente'], VIT: ['-', 'de dano recebido'], MAG: ['+', 'de chance em luta com skill de mana'] };
/** Uma linha por atributo, para a ficha: "+2% de chance em luta". */
export const explica = (e, s) => `${DIZ[s][0]}${(bonus(e, s) * 100).toFixed(1).replace(/\.0$/, '').replace('.', ',')}% ${DIZ[s][1]}`;
