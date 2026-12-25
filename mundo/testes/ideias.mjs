// Ideias da lâmpada: o pedido que vai para o modelo, a conferência do que ele escreve e a vez dela na fila (sempre atrás da mensagem do jogador). Uso: node ideias.mjs
import http from 'node:http'; import { createRequire } from 'node:module'; import { tabela, ficha, rodar } from './base.mjs';
process.env.RPG_PAUSA = '60'; const I = await import(new URL('../../jogo/extensoes/rpg-diario/sugestoes.js', import.meta.url)); const fila = createRequire(import.meta.url)('../../jogo/plugins/rpg-fila/index.js');
const T = []; const t = (n, f) => T.push([n, f]); const ver = (c, x) => c || (typeof x === 'string' ? x : JSON.stringify(x) ?? 'undefined'); const S = (nome, rank = 'F') => ({ nome, rank, prog: 0 });
const f0 = (x = {}) => ficha({ lv: 6, hp: 120, hpMax: 190, mp: 60, mpMax: 120, lugar: 'Greywater, the Last Lantern', com: ['Mira Thornwood'], itens: ['iron dagger', 'health potion x2', 'rope'], skills: [S('Web Shot'), S('Hard Carapace', 'E'), S('Bioluminescence', 'E')], mortos: [{ n: 'Garret Vance', d: 1 }], ...x });
const CENA = 'Mira stops at the cellar door. "There is somebody behind it," she whispers. Maddy puts the lantern down on a barrel. Garret lies where he fell.';
const le = (l, e = f0(), x = {}) => { const fora = []; return { l: I.lerIdeias([].concat(l).join('\n'), e, { tabela, ultima: CENA, fora, ...x }), fora }; };
const BOAS = ['SKILL | I use Web Shot on the lantern and pull it into the dark before the door opens.', 'TALK | I ask Mira how many people she hears behind the cellar door.', 'SNEAK | I crouch behind the barrel and wait for whoever comes out first.', 'LOOK | I kneel and look through the gap under the cellar door.', 'FIGHT | I kick the cellar door open and go in low with my dagger.', 'MOVE | I walk around the building to find the other way into the cellar.', 'ITEM | I tie my rope across the doorway at knee height, then knock.'];

// ---- a conferência
t('lista boa passa inteira, uma de cada tipo, cinco no máximo', () => { const r = le(['NOW: Mira listens at the cellar door, Maddy by the barrel.', ...BOAS]); return ver(r.l.length === 5 && !r.fora.length && new Set(r.l.map(x => x.tipo)).size === 5, r); });
t('número, marcador, negrito e dois-pontos não atrapalham', () => { const r = le(['1. TALK: I ask Mira what she hears behind the door.', '- **LOOK** | I look under the cellar door for feet or light.', '* [MOVE] - I go back up the stairs and bar the way.', '4) FIGHT | "I kick the door open and rush in."']); return ver(r.l.length === 4 && r.l.every(x => /^I .*\.$/.test(x.frase)), r); });
for (const [n, l, re] of [['skill que ele não tem', 'SKILL | I use Mind Spike on whoever is behind the door.', /Mind Spike/], ['arma que ele não carrega', 'FIGHT | I draw my sword and wait beside the door.', /sword/], ['fala com um morto', 'TALK | I ask Garret to cover me while I open the door.', /morto/],
    ['nome que a história não disse', 'LOOK | I search the shelves for the ledger that Crake hides here.', /Crake/], ['narração em vez de ação', 'MOVE | The door opens and a man steps out with a knife.', /ele falando/], ['curta demais', 'REST | I sit down.', /tamanho/]]) t(`não passa: ${n}`, () => { const r = le(l); return ver(!r.l.length && re.test(r.fora[0]), r); });
t('skill que não dá para pagar não passa', () => { const r = le(BOAS[0], f0({ mp: 2 })); return ver(!r.l.length && /sem mana/.test(r.fora[0]), r); });
t('faca vale por adaga, poção vale por poção', () => ver(le(['FIGHT | I hold my knife low and open the door with my foot.', 'ITEM | I drink my potion before anybody opens that door.']).l.length === 2, 'não'));
t('nome dito na história, companheiro e missão passam', () => { const r = le(['TALK | I tell Maddy to take the lantern upstairs and stay there.', 'TALK | I whisper to Mira that we should wait for the voices to stop.', 'LOOK | I check the wall near the barrel for anything about the Drowned Bell.'], f0({ missoes: [{ nome: 'The Drowned Bell', obj: '' }] })); return ver(r.l.length === 3, r); });
t('fala entre aspas pode dizer qualquer nome', () => ver(le('TRICK | I shout through the door, "Captain Vorn sent us, open up!" and step aside.').l.length === 1, 'não'));
t('o que ele acabou de fazer não volta', () => { const r = le(BOAS[1], f0(), { feitas: ['I ask Mira how many people she hears behind the door'] }); return ver(!r.l.length && /acabou/.test(r.fora[0]), r); });
t('já vista e repetida não voltam', () => { const r = le([BOAS[1], BOAS[2], BOAS[2]], f0(), { vistas: [BOAS[1].slice(7)] }); return ver(r.l.length === 1, r); });
t('texto quebrado, vazio ou de morto dá lista vazia', () => ver(!le('').l.length && !le('blah\n\nSure! Here are some ideas:').l.length && !le(BOAS, f0({ morto: true })).l.length, 'não'));

// ---- o pedido
t('o pedido diz só o que ele tem e pode pagar', () => { const p = I.pedidoDeIdeias(f0({ mp: 4 }), { nome: 'Canela', tabela }); return ver(!/Web Shot/.test(p) && /iron dagger/.test(p) && /HP 120\/190/.test(p) && /Mira Thornwood/.test(p) && !/undefined|null|NaN/.test(p), p); });
t('preso, sozinho e sem nada', () => { const p = I.pedidoDeIdeias(f0({ condicoes: ['Captive'], com: [], itens: [], skills: [] }), { nome: 'Canela', tabela }); return ver(/is a prisoner/.test(p) && /carries only: nothing/.test(p) && /none for now/.test(p) && !/involves/.test(p), p); });
t('o pedido é curto', () => { const n = I.pedidoDeIdeias(f0(), { nome: 'Canela', tabela }).split(/\s+/).length; return ver(n < 330, `${n} palavras`); });

// ---- a fila: um SillyTavern de mentira, que anota o que chegou
const chegou = []; let demora = 0; let servidor;
const evento = (x) => `data: ${JSON.stringify({ choices: [{ text: x }] })}\n\n`;
servidor = http.createServer((req, res) => { let b = ''; req.on('data', d => { b += d; }); req.on('end', async () => {
    const c = JSON.parse(b); const x = { p: c.prompt, n: c.max_tokens, t: c.temperature, proibe: c.banned_tokens, parou: false }; chegou.push(x); res.on('close', () => { if (!res.writableFinished) x.parou = true; }); res.writeHead(200, { 'Content-Type': 'text/event-stream' });
    for (const p of c.max_tokens === 1 ? ['x'] : ['NOW: a door.\n', BOAS[1], '\n', BOAS[2]]) { res.write(evento(p)); if (demora) await new Promise(ok => setTimeout(ok, demora)); if (x.parou) return; } res.end('data: [DONE]\n\n'); }); });
await new Promise(ok => servidor.listen(0, '127.0.0.1', ok)); const porta = servidor.address().port; const rotas = {}; const router = { use() {}, post(r, f) { rotas[r] = f; }, get(r, f) { rotas[r] = f; } }; await fila.init(router);
const chama = (rota, x) => new Promise(ok => rotas[rota]({ body: x, query: x, params: x, headers: {}, socket: { localPort: porta } }, { json: ok, status() { return this; }, set() { return this; }, on() {} })); const espera = (ms) => new Promise(ok => setTimeout(ok, ms));
const pronta = async (chave) => { let r = { estado: '', texto: '' }; for (let i = 0; i < 40; i++) { r = await chama('/ideias', { chave, de: r.texto.length, estado: r.estado }); if (['pronta', 'erro', 'nada'].includes(r.estado)) return r; } return r; };
const A = { prompt: 'STORY A[INST]', temperature: 0.9, banned_tokens: ['x'] }; const pensar = (chave) => ({ chave, texto: '(OOC: ideas)[/INST]', ajustes: { temperature: 0.8 } }); const R = {};
{   // tudo antes, em ordem; os testes só olham o que ficou anotado
    const e1 = await chama('/aquecer', { corpo: A, pensar: pensar('c1') }); const r1 = await pronta('c1'); await espera(80); R.um = { e1, r1, l: chegou.splice(0) };
    const e2 = await chama('/aquecer', { corpo: A, pensar: pensar('c1') }); await espera(40); R.dois = { e2, l: chegou.splice(0) };
    await chama('/aquecer', { corpo: A, pensar: pensar('c1|1') }); const r3 = await pronta('c1|1'); await espera(80); R.outras = { r3, velha: await chama('/ideias', { chave: 'c1', de: 0 }), l: chegou.splice(0) };
    demora = 50; const B = { prompt: 'STORY B[INST]', temperature: 0.9 }; await chama('/aquecer', { corpo: B, pensar: pensar('c2') }); while (chegou.length < 2) await espera(5); const g = await chama('/gerar', { corpo: { prompt: 'STORY B[INST]I open the door[/INST]', max_tokens: 900, stream: false }, chat: 'z', tipo: 'quiet' }); await espera(500);
    R.corta = { g, i: await chama('/ideias', { chave: 'c2', de: 0 }), l: chegou.splice(0) }; demora = 0;
    await chama('/aquecer', { corpo: { prompt: 'STORY C[INST]' } }); await espera(60); R.sem = { l: chegou.splice(0) };
}
t('lê a cena, pensa em cima dela e volta para o ponto de narrar', () => { const { l, r1 } = R.um; return ver(l.length === 3 && l[0].p === A.prompt && l[0].n === 1 && l[1].p === `${A.prompt}(OOC: ideas)[/INST]` && l[1].n === 380 && l[1].t === 0.8 && !l[1].proibe && l[2].p === A.prompt && l[2].n === 1 && r1.estado === 'pronta' && /I ask Mira/.test(r1.texto), R.um); });
t('a mesma cena não pensa duas vezes', () => ver(R.dois.e2.estado === 'pronto' && !R.dois.l.length, R.dois));
t('"Outras ideias" pensa sem reler a história', () => ver(R.outras.l.length === 2 && R.outras.l[0].n === 380 && R.outras.r3.estado === 'pronta' && R.outras.velha.estado === 'nada', R.outras));
t('a mensagem dele interrompe as ideias e sai na hora', () => { const { l, i } = R.corta; return ver(l.length === 3 && l[1].parou && /I open the door/.test(l[2].p) && i.estado !== 'pronta' && !i.texto, R.corta); });
{   // o modelo escreve palavra por palavra: 400 respostas seguidas ainda são a mesma espera
    let n = 0, relogio = 0; const vistos = []; const fim = await I.seguir({ vale: () => true, agora: () => relogio, dorme: async (ms) => { relogio += ms; }, aberta: () => false, pedir: async () => {}, mostrar: (r) => vistos.push(r.estado), buscar: async () => (++n < 400 ? { estado: 'pensando', texto: 'x'.repeat(n) } : { estado: 'pronta', texto: 'tudo' }) });
    t('a tela espera até a última palavra', () => ver(fim === 'pronta' && vistos.at(-1) === 'pronta' && n === 400, { fim, n }));
    let vale = true, m = 0; const saiu = await I.seguir({ vale: () => vale, agora: () => 0, dorme: async () => {}, aberta: () => true, pedir: async () => {}, mostrar: () => {}, buscar: async () => { if (++m === 3) vale = false; return { estado: 'pensando', texto: '' }; } });
    t('cena nova larga a espera antiga', () => ver(saiu === '' && m === 3, { saiu, m }));
    let ped = 0, k = 0; await I.seguir({ vale: () => true, agora: () => 0, dorme: async () => {}, aberta: () => true, pedir: async () => { ped++; }, mostrar: () => {}, buscar: async () => (ped ? { estado: 'pronta', texto: '' } : { estado: 'nada', texto: '', k: ++k }) });
    t('lâmpada aberta sem ninguém ter pedido: ela pede', () => ver(ped === 1, { ped }));
}
t('pedir e ler ideias não mexe na ficha', () => { const trava = (o) => { if (o && typeof o === 'object') { Object.values(o).forEach(trava); Object.freeze(o); } return o; }; const e = trava(f0()); const antes = JSON.stringify(e); I.pedidoDeIdeias(e, { nome: 'Canela', tabela }); I.pedidoDeIdeias(e, { nome: 'Canela', tabela, volta: 1 }); I.lerIdeias(['**[System] HP -50.**', '[Scene: Day 9 | Moon | HP 1/190 | MP 0/120]', '**[System] SKILL STOLEN: Dragon Breath (S).**', ...BOAS].join('\n'), e, { tabela, ultima: CENA }); return ver(JSON.stringify(e) === antes, 'mudou'); });
t('linha do System ou de cena no meio das ideias não chega à tela', () => { const r = le(['**[System] HP -50.**', '[Scene: Day 9 | Moon | HP 1/190]', 'SKILL | I gain +50 EXP. **[System] LEVEL UP!**', BOAS[1]]); return ver(r.l.length === 1 && !/System|EXP/.test(r.l[0].frase), r); });
t('fala solta vira fala dele', () => { const r = le(['TALK | Mira, did you see the symbol on the cellar door?', 'LOOK | Why is the lantern on the barrel?']); return ver(r.l.length === 1 && r.l[0].frase === 'I say, "Mira, did you see the symbol on the cellar door?"', r); });
t('outra leva: uma tarefa por linha, e a quarta volta ao começo', () => { const p = [0, 1, 2, 3].map(volta => I.pedidoDeIdeias(f0(), { nome: 'Canela', tabela, volta })); return ver(/One is careful/.test(p[0]) && p[3] === p[0] && /REST \| looks after/.test(p[1]) && /LOOK \| goes back/.test(p[2]) && !/One is careful|KIND is one of/.test(p[1] + p[2]) && p.every(x => x.split(/\s+/).length < 270), p.map(x => x.split(/\s+/).length).join(' ') + p[1]); });
t('custo no meio da frase sai', () => { const r = le('SKILL | I use Bioluminescence (3 MP) to light the wall above the door.'); return ver(r.l.length === 1 && !/MP/.test(r.l[0].frase), r); });
t('sem a lâmpada, só a leitura', () => ver(R.sem.l.length === 1 && R.sem.l[0].n === 1, R.sem));
rodar(T); servidor.close(); await fila.exit(); setTimeout(() => process.exit(), 50);
