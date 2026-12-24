// Inimigo sem nome de bicho: "four men with nets and clubs" é luta de verdade, e o guarda que treina com ele não. Uso: node gente.mjs
import { C, D, B, N, dados, mundo, tabela, ficha, acaso, rodar } from './base.mjs';
const T = []; const t = (n, f) => T.push([n, f]); const ver = (c, x) => c || (typeof x === 'string' ? x : JSON.stringify(x) ?? 'undefined');
const f0 = (x = {}) => ficha({ lv: 5, hp: 170, hpMax: 170, mp: 120, mpMax: 125, hora: 'night', regiao: 'greywater', lugar: 'Greywater, docks', com: ['Sela'], skills: [{ nome: 'Horn Charge', rank: 'F', prog: 3 }], ...x });
const h = (p, cena, x = {}) => C.genteHostil(p, cena, f0(x), B, 'x');
for (const [p, cena, quem, x] of [
    ['I charge the man in front', 'Four men step out from between the crates with nets and clubs, and the one in front smiles. Sela puts her back against yours.', 'Slaver'],
    ['I attack them', 'Two men with knives step out of the alley and block the way.', 'Cutthroat'],
    ['I attack the guards', 'Six guards in blue tabards draw their swords.', 'Town guard'],
    ['I fight them', 'Three riders with spears circle you on the road.', 'Bandit', { lugar: 'The north road' }],
    ['I hit the leader with my dagger', 'Two men in black robes raise curved knives and the chant grows louder. They close in on the altar.', 'Cultist'],
]) t(`${p}: ${quem}`, () => { const g = h(p, cena, x); return ver(g?.id === quem && g.lv <= B.porNome.get(quem).lv[0] + 3, g); });
for (const [p, cena] of [
    ['I spar with the guard', 'Two guards with clubs step out into the yard.'], ['I hit the training dummy', 'A man with a sword stands by the dummy and raises his blade.'], ['I punch the wall', 'The sailor laughs at your joke. A man with a net walks past.'],
    ['I hit him on the shoulder and laugh', 'Garret raises his axe and grins. "Good hunt."'], ['I attack the bread', 'Nellie cuts the loaf with a long knife. A man at the next table steps out to smoke.'],
]) t(`não é luta: ${p}`, () => { const g = h(p, cena, { com: ['Sela', 'Garret'] }); return ver(!g, g); });
t('a luta com gente tem dado e nota de inimigo', () => { const n = D.notas(f0(), { pedido: 'I charge the man in front with my Horn Charge', ultima: 'Four men step out from between the crates with nets and clubs, and the one in front smiles. "Told you he would come alone."\n\n[Scene: Day 1, night | Greywater, docks | With: Sela | HP 170/170 | MP 120/125]', dados, semente: 's', rnd: acaso(5), tabela, B, N, M: mundo }); return ver(n.escolhas.dado?.tipo === 'luta' && /Enemy: Slaver/.test(n.texto), [n.escolhas, n.texto.slice(0, 200)]); });
rodar(T);
