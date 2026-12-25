// Diário: roda em cima dos chats de teste de todas as regiões e confere que nada sai quebrado nem fora do que é do jogador.
// Rodar: node diario.mjs [ver]
import fs from 'fs'; import { execSync } from 'child_process';
const R = new URL('../../', import.meta.url).pathname; const X = `${R}jogo/extensoes/`;
const Dd = await import(X + 'rpg-diario/dados.js'); const C = await import(X + 'rpg-estado/combate.js'); const W = await import(X + 'rpg-estado/mundo.js'); const M = await import(X + 'rpg-estado/motor.js');
const ler = (f) => JSON.parse(fs.readFileSync(X + 'rpg-estado/' + f, 'utf8')); const tabela = ler('skills.json'); const B = C.preparar(ler('bestiario.json')); W.preparar(ler('mundo.json')); const ver = process.argv[2] === 'ver';
let ok = 0, erro = 0; const diz = (c, t) => { if (c) ok++; else { erro++; if (erro < 25) console.log('ERRO', t); } };
const achar = (t) => C.achar(t, B)[0]?.b.nome || C.acharMiudo(t, B)?.nome || null;
const arqs = execSync(`ls ${R}backups/2026-12-22_regioes/para_continuar/chats_teste/*.jsonl ${R}backups/2026-12-21_revisao/chats/*.jsonl "${R}SillyTavern/data/default-user/chats/The System/"*.jsonl 2>/dev/null; true`).toString().trim().split('\n').filter(Boolean);
const chats = arqs.map(a => [a.split('/').at(-1).replace('.jsonl', ''), fs.readFileSync(a, 'utf8').split('\n').filter(Boolean).slice(1).map(l => JSON.parse(l))]).filter(([, c]) => c.length > 1);
const RUIM = /undefined|null|NaN|\{[a-z0-9]+\}|\bthe the\b|\[object|  /;
for (const [nome, chat] of chats) {
    const cam = Dd.caminho(chat); diz(cam.length === chat.filter(m => m.is_user && Dd.limpar(m.mes)).length, `${nome}: caminho com ${cam.length}`); diz(cam.every((x, k) => !k || x.i < cam[k - 1].i), `${nome}: caminho fora de ordem`); diz(!RUIM.test(cam.map(x => `${x.dia}|${x.hora}|${x.lugar}|${x.texto}`).join('\n')), `${nome}: caminho com texto quebrado`);
    const g = Dd.pessoas(chat); diz(new Set(g.map(p => p.nome)).size === g.length, `${nome}: pessoa repetida ${g.map(p => p.nome)}`); diz(!g.some(p => /^(?:nobody|none|no one)$/i.test(p.nome)), `${nome}: "nobody" virou pessoa`);
    const cr = Dd.criaturas(chat, achar); diz(!cr.some(c => /\b(?:EXP|HP|Level|Quest|System)\b/.test(c.nome) || RUIM.test(c.nome)), `${nome}: criatura estranha ${cr.map(c => c.nome)}`);
    const rec = Dd.recapitular(chat, '- one\n- two'); diz(!RUIM.test([rec.fez, rec.fim, rec.lugar, rec.hora].filter(Boolean).join(' ')), `${nome}: recapitular`);
    if (ver) { console.log('\n##', nome, chat.length); console.log(' pessoas:', g.map(p => `${p.nome}${p.junto ? '*' : ''} (${p.cenas})`).join(', ')); console.log(' criaturas:', cr.map(c => `${c.nome} ${c.lvMin}-${c.lvMax} x${c.mortes} ${Object.keys(c.skills)}`).join(' | ')); }
}
diz(Dd.faz(Date.now() - 3 * 3600e3) === 'há 3 horas' && Dd.faz(Date.now() - 50 * 3600e3) === 'há 2 dias' && Dd.faz('xx') === '', 'faz');
console.log(`diario: ${ok} certos, ${erro} errados (${chats.length} chats)`); process.exit(erro ? 1 : 0);
