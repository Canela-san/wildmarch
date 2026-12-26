// Cada ponto livre muda uma conta: antes INT, VIT e MAG só apareciam na ficha.
import { C, B, tabela, ficha, acaso, rodar } from './base.mjs';
import { bonus, explica, acima } from '../../jogo/extensoes/rpg-estado/atributos.js';
const base = (x = {}) => ficha({ lv: 10, hp: 300, hpMax: 300, STR: 23, AGI: 23, INT: 23, VIT: 23, MAG: 23, skills: [{ nome: 'Web Shot', rank: 'F', prog: 0 }], ...x });
const lobo = () => ({ id: 'Dire wolf', lv: 10, porte: 'normal', r: 0 }); const perto = (a, b) => Math.abs(a - b) < 0.0001;
const forte = { STR: 'I attack', AGI: 'I sneak past them', INT: 'I convince him', MAG: 'I use Web Shot on it and stab it' };
rodar([
    ['o que o nível dá sozinho não soma nada', () => ['STR', 'AGI', 'INT', 'VIT', 'MAG'].every(s => bonus(base(), s) === 0)],
    ['dez pontos em STR: +5% de chance em luta', () => perto(C.chance(base({ STR: 33 }), lobo(), forte.STR) - C.chance(base(), lobo(), forte.STR), 0.05)],
    ['MAG só pesa na luta com skill de mana', () => perto(C.chance(base({ MAG: 33 }), lobo(), forte.MAG) - C.chance(base(), lobo(), forte.MAG), 0.05) && perto(C.chance(base({ MAG: 33 }), lobo(), 'I stab it'), C.chance(base(), lobo(), 'I stab it'))],
    ['AGI para se esconder e fugir, INT para convencer', () => C.chance(base({ AGI: 33 }), null, forte.AGI, 'furtivo') > C.chance(base(), null, forte.AGI, 'furtivo') && C.chance(base({ INT: 33 }), null, forte.INT, 'conversa') > C.chance(base(), null, forte.INT, 'conversa') && C.chanceDeFugir(base({ AGI: 33 }), lobo(), 'I run') > C.chanceDeFugir(base(), lobo(), 'I run')],
    ['dez pontos em VIT: o golpe tira menos', () => { const a = C.golpeNoJogador(base(), tabela, lobo())[1], b = C.golpeNoJogador(base({ VIT: 33 }), tabela, lobo())[1]; return b < a && b >= a * 0.9 || [a, b]; }],
    ['tudo num atributo só tem teto', () => bonus(base({ STR: 400 }), 'STR') === 0.15 && bonus(base({ VIT: 400 }), 'VIT') === 0.2 && acima(base({ STR: 1 }), 'STR') === 0],
    ['a ficha diz quanto vale', () => explica(base({ STR: 27 }), 'STR') === '+2% de chance em luta' && explica(base({ VIT: 28 }), 'VIT') === '-4% de dano recebido' || [explica(base({ STR: 27 }), 'STR'), explica(base({ VIT: 28 }), 'VIT')]],
]);
