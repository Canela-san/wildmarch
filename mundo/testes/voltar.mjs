// Voltar no chat: o modelo nunca pode ficar sem um pedaço da história. Joga centenas de partidas com compactação, volta de todo jeito e
// confere que cada mensagem que ainda existe está no pedido (inteira) ou no resumo, e que o resumo não conta o que deixou de acontecer.
// Rodar: node voltar.mjs
import { guardar, semear, acertar } from '../../jogo/extensoes/rpg-ajustes/cronica.js';
let ok = 0, erro = 0; const falha = (t) => { if (erro++ < 12) console.log('ERRO', t); };
const MANTER = 16, CADA = 12, MAX = 26;
let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;

// cada mensagem tem um número único; o "resumo" é a lista dos números que ele conta
function compactar(p) {
    const vis = p.chat.map((m, i) => i).filter(i => i > p.est.escondidoAte && !p.chat[i].hid); if (vis.length < MANTER + CADA) return false;
    let sair = vis.slice(0, vis.length - MANTER); while (sair.length && p.chat[sair.at(-1)].user) sair.pop();
    if (sair.length > MAX) { sair = sair.slice(0, MAX); while (sair.length && p.chat[sair.at(-1)].user) sair.pop(); } if (!sair.length) return false;
    const novas = sair.filter(i => i > (p.est.cronicaAte ?? -1)); const ate = sair.at(-1); const antes = p.t;
    p.t = [antes, novas.map(i => p.chat[i].n).join(' ')].filter(Boolean).join(' ');
    p.est.cronicaAte = Math.max(ate, p.est.cronicaAte ?? -1); p.est.cronicas = guardar(semear(p.est, antes, p.chat.length), p.est.cronicaAte, p.t);
    for (let i = p.est.escondidoAte + 1; i <= ate; i++) p.chat[i].hid = true; p.est.escondidoAte = ate; return true;
}
function conciliar(p) {
    p.est.cronicas = semear(p.est, p.t, p.chat.length); const a = acertar(p.est, p.chat.length, MANTER); Object.assign(p.est, a.estado); p.t = a.t;
    if (a.mostrar) for (let i = a.mostrar[0]; i <= a.mostrar[1]; i++) p.chat[i].hid = false;
}
function conferir(p, quando) {
    const conta = new Set(p.t.split(' ').filter(Boolean).map(Number)); const existe = new Set(p.chat.map(m => m.n));
    const some = p.chat.filter(m => m.hid && !conta.has(m.n)); const fantasma = [...conta].filter(n => !existe.has(n)); const dupla = p.t.split(' ').filter(Boolean).length - conta.size;
    if (some.length) falha(`${quando}: ${some.length} mensagens esquecidas`); else ok++;
    if (fantasma.length) falha(`${quando}: o resumo conta ${fantasma.length} mensagens que não existem mais`); else ok++;
    const vis = p.chat.filter(m => !m.hid).length; if (vis < Math.min(p.chat.length, MANTER - 4)) falha(`${quando}: só ${vis} mensagens inteiras`); else ok++;
    if (dupla) falha(`${quando}: ${dupla} mensagens contadas duas vezes no resumo`); else ok++;
}
let num = 0; const joga = (p, n) => { for (let k = 0; k < n; k++) { p.chat.push({ n: ++num, user: p.chat.length % 2 === 1 }); if (p.chat.length % 2 === 1) compactar(p); } };
for (let caso = 0; caso < 400; caso++) {
    const p = { chat: [{ n: ++num }], est: { escondidoAte: -1 }, t: '' }; joga(p, 2 * Math.floor(rnd() * 90)); conciliar(p); conferir(p, `caso ${caso} jogando`);
    for (let v = 0; v < 4; v++) {   // volta, joga outra coisa, volta de novo
        const volta = Math.min(p.chat.length - 1, [1, 2, 2, 5, 14, 30, 80][Math.floor(rnd() * 7)]); p.chat.length -= volta; conciliar(p); conferir(p, `caso ${caso} volta ${volta} (${p.chat.length} ficaram)`);
        if (p.chat.length % 2 === 0) p.chat.length--; conciliar(p); joga(p, 2 * Math.floor(rnd() * 25)); conciliar(p); conferir(p, `caso ${caso} jogou de novo`);
    }
}
// chat de antes desta versão: resumo escrito à mão que conta tudo até a mensagem 32, com 0 a 14 escondidas
const velho = () => ({ chat: Array.from({ length: 33 }, (_, i) => ({ n: 100000 + i, user: i % 2 === 1, hid: i <= 14 })), est: { escondidoAte: 14, cronicaAte: 32 }, t: Array.from({ length: 33 }, (_, i) => 100000 + i).join(' ') });
{ const p = velho(); conciliar(p); conferir(p, 'chat antigo aberto'); if (p.est.cronicas.length !== 1 || !p.t || p.chat.filter(m => m.hid).length !== 15) falha('chat antigo: abrir não pode mudar nada'); else ok++; joga(p, 20); conciliar(p); conferir(p, 'chat antigo jogado'); }
{ const p = velho(); conciliar(p); p.chat.length = 26; conciliar(p); conferir(p, 'chat antigo, voltou para 25'); if (p.chat.some(m => m.hid) || p.t) falha('chat antigo: ao voltar, tudo aparece inteiro'); else ok++; }
{ const p = velho(); p.chat.length = 26; conciliar(p); conferir(p, 'chat antigo cortado antes de abrir'); }
// a lista não cresce sem fim
{ const p = { chat: [{ n: ++num }], est: { escondidoAte: -1 }, t: '' }; joga(p, 1000); if (p.est.cronicas.length > 34) falha(`lista grande demais: ${p.est.cronicas.length}`); else ok++; }
console.log(`voltar: ${ok} certos, ${erro} errados`); process.exit(erro ? 1 : 0);
