// Pede ao modelo ligado as entradas da crônica de um trecho do chat: node cronica.mjs chat.jsonl 15 20
import fs from 'node:fs';
const C = await import('../../jogo/extensoes/rpg-ajustes/cronica.js');
const L = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').map(JSON.parse).slice(1); const msgs = L.slice(+process.argv[3], +process.argv[4] + 1);
const p = C.pedido(msgs, 'Canela', '; always use he/him'); const t0 = Date.now();
const r = await (await fetch('http://127.0.0.1:5001/v1/completions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: p.prompt, max_tokens: p.max, temperature: 0.2, min_p: 0.05, stop: ['</s>', '[INST]', '\n\n\n'] }) })).json();
const v = C.conferir(r.choices[0].text, p.cenas, 'Canela');
console.log(C.cabecalho(msgs)); console.log(v.bons.map(b => '- ' + b).join('\n')); console.log('recusados:', v.ruins); console.log(Math.round((Date.now() - t0) / 1000), 's');
