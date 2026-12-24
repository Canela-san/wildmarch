// "a estalagem", "o padre", "o ferreiro": cada palavra comum vale a pessoa ou o lugar da cidade onde ele está. Uso: node lugares.mjs
import { W, C, mundo, ficha, rodar } from './base.mjs';
const q = (t, lugar, antes = [], regiao = '') => { const e = ficha({ lugar, regiao }); const c = W.contexto(e, { pedido: t, lugares: antes, M: mundo }); return W.apelidos(t, c.reg, c.povoado, mundo).map(([, k]) => k).join('|'); };
const ig = (a, b) => a === b || a;
rodar([
    ['estalagem em Greywater', () => ig(q('I spend the evening at the inn near the oldest drunk', 'Greywater, town square'), 'Last Lantern|Gideon Marsh')],
    ['estalagem em Saltmere', () => ig(q('I look for an inn', 'Saltmere, harbor'), 'Dry Dock')],
    ['lugar sem nome de cidade usa o anterior', () => ig(q('I ask the innkeeper', 'corner booth, by the fire', ['Greywater, town square'], 'greywater'), 'Last Lantern')],
    ['no mato não puxa ninguém', () => ig(q('I dream of an inn and a priest', 'Wildmarch, forest ridge', ['Greywater'], 'greywater'), '')],
    ['padre e ferreiro', () => ig(q('I see the priest, then the smith', 'Greywater'), 'Father Dunstan|Bran Oakes')],
    ['a nota diz quem é o bêbado', () => ig(JSON.stringify(W.apelidos('I ask her who the old drunk in the corner of the inn used to be', 'greywater', 'Greywater', mundo)), '[["inn","Last Lantern"],["drunk","Gideon Marsh"]]')],
    ['outros jeitos de pedir a mesma coisa', () => { const r = [q('I ask the nearest dwarf where a traveler can sleep and drink here', 'Khar-Durim, the Undergate'), q('We need a room for tonight', 'Saltmere, the Brinewalk'), q('I look for work', 'Valecrest, Low City'), q('Procuro uma estalagem barata', 'Karn Vesper, Glass Harbor'), q('I need to sharpen my dagger', 'Greywater'), q('I look around the room', 'Saltmere, a warehouse'), q('I look for a room and something to eat, and I try not to stare at anybody.', 'Karn Vesper, Glass Harbor')]; return r.join(';') === 'Last Barrel;Dry Dock;Grand Guild Hall;Polite Devil;Bran Oakes;;Polite Devil' || r; }],
    ['a recepcionista da guilda é a de cada cidade', () => ig([q('I ask the receptionist', 'Greywater, guild post'), q('I ask the receptionist', 'Saltmere, Salted Anchor')].join(), 'Maddy,Lina')],
    ['palavra dentro de outra não vale', () => ig(q('beginning of the inner wall', 'Greywater'), '')],
    ['andando para a cidade vizinha, valem as pessoas de lá', () => ig(q('I walk to Millbrook and look for the miller', 'Greywater, north gate', [], 'greywater'), 'Aldo Fenn')],
    ['salão, altar e corredor de masmorra não são cidade', () => { for (const [l, t] of [['Hollow Barrow, first hall', 'subsolo'], ['The Drowned Shrine, altar', 'ruina'], ['Sunken temple, hall of pillars', 'ruina'], ['Crimson Labyrinth, red corridor', 'subsolo'], ['Greywater, market square', 'cidade'], ['Greywater, the Last Lantern', 'cidade'], ['Millbrook, mill', 'cidade'], ['Outside the Hollow Barrow', null]]) { const x = C.terreno(l, ''); if (t && x !== t) return `${l}: ${x}`; } return true; }],
]);
