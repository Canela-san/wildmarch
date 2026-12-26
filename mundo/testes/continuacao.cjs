// Quando uma resposta curta ganha continuação. Uso: node continuacao.cjs
const { continuacao, emendar, semCena } = require('../../jogo/plugins/rpg-fila/index.js');
const enche = (n) => Array.from({ length: n }, () => 'word').join(' ') + '.'; const c = { prompt: 'P[/INST]', max_tokens: 1300 };
const T = [
    ['oferta no fim', enche(280) + '\n\n**[System] Giant Forest Spider killed. +40 EXP.**\n**[System] New Skill available: Poison Bite (E). Will you steal it?**', r => /\*\*\[System\] Skill stolen: Poison Bite \(E\)\.\*\*\n\nYou$/.test(r?.prompt)],
    ['pergunta padrão', enche(250) + '\n\nWhat do you do?', r => r && !/What do you do/.test(r.prompt)],
    ['pergunta com a cena', enche(250) + '\n\nWhat do you do next?\n\n[Scene: Day 1 | x | With: Mira | HP 1/1 | MP 1/1]', r => r && /word\.\n\nYou$/.test(r.prompt)],
    ['nota secreta copiada', enche(300) + '\n\n[Scene: Day 1 | x | With: Mira | HP 1/1 | MP 1/1]\n[Director\'s note: Thread "X" continues.]\n\n[GAME STATE', r => r && /word\.\n\nYou$/.test(r.prompt)],
    ['personagem pergunta', enche(320) + '\n\n"So, are you coming with me or not?" she asks.', r => r === null],
    ['personagem pergunta 2', enche(320) + '\n\n"So, are you coming?"', r => r === null],
    ['já é longa', enche(600), r => r === null], ['frase cortada', enche(200) + ' and then', r => r === null], ['curtíssima', 'Ok.', r => r === null],
];
let ok = 0; for (const [n, t, f] of T) { const r = continuacao(c, t); const b = !!f(r); ok += b; if (!b) console.log('ERRO', n, JSON.stringify(r?.prompt?.slice(-120))); }
const E = [['continuar resposta pronta', 'She nods.', r => /She nods\.\n\nYou$/.test(r.prompt)], ['continuar depois da janela', '**[System] HP -20.**\n', r => /20\.\*\*\n\nYou$/.test(r.prompt)], ['continuar no meio da frase', 'She nods and', r => r === null]];
for (const [n, t, f] of E) { const b = !!f(emendar({ prompt: t })); ok += b; if (!b) console.log('ERRO', n); }
const S = ['She nods.\n\n[Scene: Day 22, night | Greywater, the Last Lantern | HP 460/110 | MP 240]/240]', 'She nods.\n\n[Scene: Day 1 | x | With: Mira | HP 1/1 | MP 1/1]', 'She nods.\n\n[Scene: Day 1 | x | HP 460/0 | MP 240 |', 'She nods.\n', 'She nods.'];
for (const t of S) { const b = semCena(t) === 'She nods.'; ok += b; if (!b) console.log('ERRO cena torta', JSON.stringify(semCena(t))); }
{ const r = continuacao(c, enche(250) + '\n\n[Scene: Day 22, night | x | MP 240]/240]'); const b = !!r && /word\.\n\nYou$/.test(r.prompt); ok += b; if (!b) console.log('ERRO cena torta na continuação', JSON.stringify(r?.prompt?.slice(-80))); }
// o mínimo acompanha o tamanho que o jogador escolheu
const pede = (n) => ({ ...c, prompt: `Write 6 to 8 full paragraphs, about ${n} words, that cover real ground.[/INST]` });
const A = [['alvo 550: 300 palavras não é curta', !continuacao(pede(550), enche(300))], ['alvo 550: 200 é curta', !!continuacao(pede(550), enche(200))], ['alvo 750: 400 não é curta', !continuacao(pede(750), enche(400))], ['alvo 1200: nunca pede mais que 420', !continuacao(pede(1200), enche(430))]];
for (const [n, b] of A) { ok += b; if (!b) console.log('ERRO', n); }
console.log(`${ok}/${T.length + E.length + S.length + 1 + A.length}`);
