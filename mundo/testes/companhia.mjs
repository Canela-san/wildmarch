// Quem está com ele: o modelo erra nomes na linha de cena ("Gap", "Group", "Gareth" no lugar de Garret) e isso não pode criar gente.
import fs from 'node:fs'; import { M, op, ficha, rodar } from './base.mjs';
const T = []; const t = (n, f) => T.push([n, f]); const F = M.semFantasmas; const eq = (a, b) => a.join() === b || `deu ${a.join()}, queria ${b}`;
const P = 'Mira leads the way. Sela stops and listens. Garret wipes his bloodied arm on his cloak, limping. Jory laughs at nothing.'; const A = ['Mira Thornwood', 'Sela', 'Garret', 'Jory'];
t('Gap é o Garret', () => eq(F(['Mira Thornwood', 'Sela', 'Gap', 'Jory'], A, P), 'Mira Thornwood,Sela,Garret,Jory'));
t('Gareth é o Garret', () => eq(F(['Mira Thornwood', 'Sela', 'Gareth', 'Jory'], A, P), 'Mira Thornwood,Sela,Garret,Jory'));
t('Group são os que faltam', () => eq(F(['Mira Thornwood', 'Sela', 'Group'], A, P), 'Mira Thornwood,Sela,Garret,Jory')); t('Group quando ninguém falta', () => eq(F(['Mira Thornwood', 'Sela', 'Garret', 'Jory', 'The Group'], A, P), A.join()));
t('Group não traz de volta quem não está na cena', () => eq(F(['Mira Thornwood', 'Group'], A, 'Mira leads the way. Jory follows.'), 'Mira Thornwood,Jory')); t('Others sozinho', () => eq(F(['Others'], A, P), A.join()));
t('gente nova de verdade entra', () => eq(F(['Mira Thornwood', 'Gareth'], A, `${P} A man named Gareth steps out of the inn.`), 'Mira Thornwood,Gareth')); t('nova que a narração não diz e não parece com ninguém', () => eq(F(['Mira Thornwood', 'Osric'], A, P), 'Mira Thornwood,Osric'));
t('nova com a mesma letra, e o outro saiu da cena', () => eq(F(['Mira Thornwood', 'Gorm'], A, 'Mira sits down.'), 'Mira Thornwood,Gorm')); t('todos certos', () => eq(F(A, A, P), A.join())); t('começo da história', () => eq(F(['Mira Thornwood'], [], 'Mira nods.'), 'Mira Thornwood'));
t('Mira e Mirela são duas', () => eq(F(['Mira Thornwood', 'Mirela'], ['Mira Thornwood'], 'Mira nods at Mirela.'), 'Mira Thornwood,Mirela')); t('Mirela não citada não vira Mira repetida', () => eq(F(['Mira Thornwood', 'Mirela'], ['Mira Thornwood'], 'Mira nods.'), 'Mira Thornwood,Mirela'));
t('na resposta inteira', () => { const r = M.processar(`${P}\n\n[Scene: Day 1, night | River path | With: Mira Thornwood, Sela, Gap, Jory | HP 110/110 | MP 75/75]`, ficha({ com: A }), op({ msgUsuario: 'I walk' })); return eq(r.estado.com, 'Mira Thornwood,Sela,Garret,Jory') === true && /With: Mira Thornwood, Sela, Garret, Jory/.test(r.texto) || `${r.estado.com} | ${r.texto.slice(-150)}`; });
// a história de 24/12: nenhuma resposta cria gente que não existe
const arq = new URL('../../backups/2026-12-24_sons/conversa.jsonl', import.meta.url).pathname;
if (fs.existsSync(arq)) t('a história guardada', () => { const L = fs.readFileSync(arq, 'utf8').trim().split('\n').map(JSON.parse).slice(1); let com = null; const ruim = [];
    for (let i = 48; i < L.length; i++) { const m = L[i], a = L.slice(0, i).findLast(x => x.extra?.rpg)?.extra.rpg; if (m.is_user || !a) continue; const e = structuredClone(a); if (com) e.com = com; const r = M.processar(m.extra.rpgCru || m.mes, e, op({ msgUsuario: L[i - 1].mes })); com = r.estado.com; if (com.some(n => !/^(?:Mira Thornwood|Sela|Garret|Jory|Iron Wolves)$/.test(n))) ruim.push(`${i}: ${com}`); }
    return !ruim.length || ruim.join(' | '); });
rodar(T);
