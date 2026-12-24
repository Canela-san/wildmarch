// Testa a escolha das imagens. Uso: node imagens.mjs            (trechos de teste)
//                                   node imagens.mjs 1/4         (só a primeira de quatro partes: é como a suíte roda)
//                                   node imagens.mjs chat.jsonl  (mostra o que sairia em cada resposta do chat)
import fs from 'node:fs'; import { createRequire } from 'node:module';
const EXT = new URL('../../jogo/extensoes/rpg-imagens', import.meta.url).pathname; const PLUGINS = new URL('../../jogo/plugins', import.meta.url).pathname;
const { preparar, escolher, anotar, trechos } = await import(`${EXT}/escolha.js`);
const { criar } = createRequire(import.meta.url)(`${PLUGINS}/rpg-imagens/frases.js`);
const frase = await criar();
// TODAS=1 testa com a lista inteira, inclusive as imagens que ainda não foram geradas (rode antes: python3 todas.py)
const DADOS = process.env.TODAS ? new URL('./todas', import.meta.url).pathname : EXT;
const vet = Object.entries(JSON.parse(fs.readFileSync(`${DADOS}/vetores.json`)));
const galeria = preparar(JSON.parse(fs.readFileSync(`${DADOS}/galeria.json`)));
const notasDe = async (mes) => { const r = []; for (const n of trechos(mes).narr) { const v = await frase(n.texto); r.push(Object.fromEntries(vet.map(([id, x]) => [id, x.v.reduce((s, a, i) => s + a * v[i], 0)]))); } return r; };
const { C } = await import('./base.mjs'); const terr = (l) => C.terreno(l);
const nova = () => ({ vistos: new Map(), grupos: new Map(), i: 1 });

const PARTE = /^(\d+)\/(\d+)$/.exec(process.argv[2] || '');
if (process.argv[2] && !PARTE) {
    const L = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').map(JSON.parse).slice(1);
    const h = nova(); let antes = null;
    for (let i = 1; i < L.length; i++) {
        const m = L[i]; if (m.is_user) continue; const pedido = L[i - 1]?.is_user ? L[i - 1].mes : '';
        const estado = m.extra?.rpg; const n = await notasDe(m.mes); h.i = i;
        const it = escolher({ mes: m.mes, estado, antes, pedido }, galeria, h, n); anotar(h, it, galeria, i); antes = estado || antes;
        const tr = trechos(m.mes);
        console.log(`#${i} ${it.length ? '' : '(nada)'} lugar=${estado?.lugar}`);
        for (const x of it) console.log(`   ${x.id} ${x.nota}  <- ${tr.narr.find(t => t.par === x.par)?.texto.slice(0, 150)}`);
        // as mais parecidas que ficaram de fora, para calibrar
        const top = n.flatMap((o, k) => Object.entries(o).map(([id, s]) => [id, s, k])).sort((a, b) => b[1] - a[1]).slice(0, 3);
        console.log('      parecidas:', top.map(([id, s]) => `${id} ${s.toFixed(2)}`).join(', '));
    }
} else {
    const casos = JSON.parse(fs.readFileSync(new URL('./imagens_casos.json', import.meta.url))).filter(c => !process.env.SO || new RegExp(process.env.SO, 'i').test(c.n)).filter((_, i) => !PARTE || i % PARTE[2] === PARTE[1] - 1);   // SO="banho|ninho" roda só esses
    let certo = 0;
    for (const c of casos) {
        c.quer = c.quer.filter(q => galeria.some(g => new RegExp(`^(${q})$`).test(g.id)));   // imagem que ainda não foi gerada não pode sair
        const h = nova(); for (const g of c.ja || []) h.grupos.set(g, -100);
        const n = await notasDe(c.t);
        const pares = {}; const it = escolher({ mes: c.t, estado: { lugar: c.lugar || 'Wildmarch, forest', com: c.com || [], hora: c.hora || '', regiao: c.regiao || '', terr: terr(c.lugar || 'Wildmarch, forest') }, antes: { lugar: c.antes || 'Wildmarch, forest', com: [], terr: terr(c.antes || 'Wildmarch, forest') } }, galeria, h, n).map(x => (pares[x.id] = x.par, x.id));
        const ok = c.quer.length ? c.quer.every(q => it.some(i => new RegExp(`^(${q})$`).test(i))) && it.length <= c.quer.length + (c.folga || 0) && !it.some(i => new RegExp(`^(${c.proibe || '-'})$`).test(i)) && Object.entries(c.par || {}).every(([q, p]) => !pares[q] || pares[q] === p) : it.length <= (c.folga || 0) && !it.some(i => new RegExp(`^(${c.proibe || '-'})$`).test(i));
        certo += ok; const top = n.flatMap(o => Object.entries(o)).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id, s]) => `${id} ${s.toFixed(2)}`).join(', ');
        console.log(ok ? 'ok  ' : 'ERRO', c.n, '| quer', c.quer.join('+') || 'nada', '| saiu', it.join(', ') || 'nada', ok ? '' : `| ${top}`);
    }
    console.log(`${certo}/${casos.length}`);
    if (certo < casos.length) process.exitCode = 1;
}
