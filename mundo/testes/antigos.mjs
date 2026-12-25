// Os reencarnados que vieram antes dos treze, e a regra do mundo: o que é longe espera pelo jogador. Uso: node antigos.mjs
import { M, C, D, B, N, dados, mundo, tabela, op, ficha, E as PASTA, acaso, rodar } from './base.mjs';
const W = await import(PASTA + 'mundo.js'); const T = []; const t = (n, f) => T.push([n, f]); const ver = (c, x) => c || (typeof x === 'string' ? x : JSON.stringify(x) ?? 'undefined');
const DELES = dados.fios.filter(f => f.q); const texto = (f) => f.estagios.flatMap(e => [e.t, ...e.p]).join(' ');
const f0 = (x = {}) => ficha({ lv: 20, hp: 400, hpMax: 400, regiao: 'greywater', lugar: 'Greywater, the Last Lantern', dia: 5, ...x });

t('treze, cada um com ficha de luta, Unique Skill e trama própria', () => ver(DELES.length === 13 && DELES.every(f => { const b = B.porNome.get(f.q); return b?.p && Object.keys(b.skills).some(s => tabela[s]?.dono === f.q) && f.estagios.length === 3 && f.variantes.length === 2 && f.r.length; }), DELES.map(f => f.q)));
t('a Unique Skill tem o rank do dono', () => { const l = DELES.map(f => B.porNome.get(f.q)).map(b => [b.nome, b.skills[Object.keys(b.skills).find(s => tabela[s]?.dono)], C.rankDoNivel(b.lv[0])]); return ver(l.every(([, a, b]) => a === b), l.filter(([, a, b]) => a !== b)); });
t('nenhum mora em Greywater: lá só chega notícia', () => ver(DELES.every(f => !f.r.includes('greywater')), DELES.filter(f => f.r.includes('greywater')).map(f => f.id)));

// ---- o que é longe espera
const FALA = dados.fios.map(f => f.chaves.join(', ')).join('. ');
t('cem dias em Greywater ouvindo falar de tudo: nenhuma trama de outra terra começa nem anda', () => { const e = f0(); for (let d = 1; d <= 100; d++) { e.dia = d; for (let k = 0; k < 3; k++) D.atualizar(e, `People talk. ${FALA}`, 'I listen', dados, 'x', N); } const fora = Object.keys(e.fios).filter(id => { const f = dados.fios.find(y => y.id === id); return f?.r.length && !f.r.includes('greywater'); }); return ver(!fora.length, fora); });
t('quem chega à escola de magia no dia 200 encontra a trama no começo', () => { const e = f0({ dia: 200, regiao: 'valecrest', lugar: 'Astralis Academy, the gate' }); D.atualizar(e, 'You walk into Astralis. House Ash takes you in, and the dormitory smells of soup.', 'I go in', dados, 'x', N); return ver(e.fios.esquecidos?.p === 0, e.fios); });
t('uma trama parada no meio continua do mesmo ponto quando ele volta', () => { const e = f0({ fios: { esquecidos: { p: 1, n: 2, d: 5, v: 0, k: 1, u: 1 } } }); for (let d = 6; d < 120; d++) { e.dia = d; D.atualizar(e, `Letters about Astralis and House Ash. ${FALA}`, 'I read', dados, 'x', N); } return ver(e.fios.esquecidos.p === 1 && e.fios.esquecidos.n === 2 && e.fios.esquecidos.k === 1, e.fios.esquecidos); });

t('na primeira chegada, a nota diz que nada foi resolvido antes dele; na volta, que está como ele deixou', () => { const v = (e) => W.notaViagem({ de: 'greywater', para: 'valecrest', povoado: 'Astralis Academy', dias: 8, falta: 0, andou: 0, chega: true, rota: "the King's Road", t: '', preco: '', dia0: 5 }, e, mundo, () => '').linhas.join(' '); const a = v(f0()), b = v(f0({ visitou: { 'Astralis Academy': 9 } })); return ver(/nothing here was solved, ended or decided before he came/.test(a) && /every trouble he left open is still open/.test(b), [a, b]); });
const PASSOS = new Set(dados.fios.flatMap(f => f.estagios.slice(1).flatMap(e => [e.t, ...e.p])).flatMap(x => { const w = x.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/); return w.map((_, i) => w.slice(i, i + 6).join(' ')).filter(y => y.split(' ').length === 6); }));
t('nenhuma notícia conta um passo adiantado de trama', () => { const mal = mundo.noticias.filter(n => { const w = n.t.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/); return w.some((_, i) => PASSOS.has(w.slice(i, i + 6).join(' '))); }); return ver(!mal.length, mal.map(x => x.t)); });

t('no pátio da escola, "a bed" é o dormitório, e não a estalagem da cidade', () => { const p = W.povoadoDe(['Valecrest, Astralis Academy Courtyard'], 'valecrest', mundo); const a = W.apelidos('I go to the dormitory, choose a bed and meet the people of my house', 'valecrest', p, mundo).map(x => x[1]); return ver(p === 'Astralis Academy' && a.includes('the Leak') && !a.includes('Quiet Carriage') && W.povoadoDe(['Valecrest, the Low City'], 'valecrest', mundo) === 'Valecrest', [p, a]); });

// ---- notícias
const ouve = (e, n = 60) => { const s = new Set(); for (let k = 0; k < n; k++) { let i = k; W.novidades({ ...e, ouviu: [] }, e.regiao, mundo, dados, () => ((i = (i * 16807 + 11) % 2147483647) / 2147483647)).linhas.forEach(x => s.add(x)); } return [...s]; };
const doCav = (l) => l.filter(x => /Good Knight/.test(x));
t('vivo, corre a fama dele; a notícia da morte não', () => { const l = doCav(ouve(f0({ dia: 27 }))); return ver(l.some(x => /saved|again|statue/.test(x)) && !l.some(x => /is dead/.test(x)), l); });
for (const n of ['Owain Hallard', 'Ser Owain Hallard', 'Hallard']) t(`morto ("${n}"), a fama para e a notícia da morte corre`, () => { const l = doCav(ouve(f0({ dia: 27, mortos: [{ n, d: 20 }] }))); return ver(l.some(x => /is dead/.test(x)) && !l.some(x => /saved|within the hour|voted/.test(x)), l); });
t('a notícia da morte leva dias para chegar', () => { const l = doCav(ouve(f0({ dia: 22, mortos: [{ n: 'Hallard', d: 20 }] }))); return ver(!l.length, l); });
t('morto o dono, a trama dele não volta à cena', () => { const e = f0({ dia: 30, regiao: 'estradas', lugar: "King's Road", mortos: [{ n: 'Ser Owain Hallard', d: 20 }] }); D.atualizar(e, 'They talk about the Good Knight, about Ser Owain Hallard and his statue.', 'I listen', dados, 'x', N); return ver(!e.fios.cavaleiro, e.fios); });
t('a mesma notícia não é ouvida duas vezes', () => { const e = f0({ dia: 27 }); const a = W.novidades(e, 'greywater', mundo, dados, acaso(3)); const b = W.novidades({ ...e, ouviu: a.ids }, 'greywater', mundo, dados, acaso(3)); return ver(a.ids.filter(x => x.startsWith('n:')).every(x => !b.ids.includes(x)) && a.ids.some(x => x.startsWith('n:')), [a.ids, b.ids]); });

// ---- segredo guardado
t('o que o povo sabe não entrega ninguém', () => { const pub = mundo.entradas.filter(x => x.y === 'gente' && DELES.some(f => x.x.includes(f.q.split(' ').at(-1)) || x.x.includes(f.q.split(' ')[0])) || /as far as anybody knows/.test(x.t)); const mal = pub.filter(x => /reincarnator|Unique Skill|from Earth|on Earth/i.test(x.x) && !/Moreau|Dorian|Elara/.test(x.x)); return ver(!mal.length, mal.map(x => x.t)); });
t('notícias e boatos também não', () => { const mal = [...mundo.noticias.map(n => n.t), ...DELES.map(f => f.rumor)].filter(x => /reincarnator|Unique Skill|Earth/i.test(x)); return ver(!mal.length, mal); });
for (const f of DELES) t(`${f.id}: textos no tamanho e sem chave solta`, () => ver(f.estagios.every(e => { const n = e.t.split(/\s+/).length; return n >= 8 && n <= 85; }) && !/\{(?!\{?user)(?!verdade)/.test(texto(f).replace(/\{\{user\}\}/g, '')) && f.rumor.length > 40, f.estagios.map(e => e.t.split(/\s+/).length)));
rodar(T);
