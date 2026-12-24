// Passa respostas reais do modelo por centenas de fichas e dados sorteados e confere o que nunca pode acontecer.
// node fuzz.mjs [voltas] [começa na volta N: serve para dividir em partes que rodam ao mesmo tempo]   As respostas ficam em respostas_reais.json.
import fs from 'node:fs'; import { M, D, C, W, EF, B, N, dados, tabela, mundo, op, ficha, acaso } from './base.mjs';
const R = JSON.parse(fs.readFileSync(new URL('./respostas_reais.json', import.meta.url))); const voltas = +process.argv[2] || 14; const daVolta = +process.argv[3] || 0; const erros = new Map(); let total = 0; const conta = { viagens: 0, 'mudanças de região': 0, 'primeiros encontros': 0, moradores: 0, notícias: 0 };
const nota = (tipo, det) => { const e = erros.get(tipo) || { n: 0, ex: [] }; e.n++; if (e.ex.length < 4 && !e.ex.some(x => x.slice(0, 60) === String(det).slice(0, 60))) e.ex.push(String(det).slice(0, 260)); erros.set(tipo, e); };
const pal = (t) => (t.replace(/\*\*\[System\][^\n]*/g, '').replace(/^\[Scene[^\n]*/gm, '').replace(/^\s*(?:-|HP|Lv|STR|Skills|Class|MP|EXP)\b[^\n]*/gm, '').match(/[A-Za-z']+/g) || []).length;
const MSG = ['I attack it with my knife.', 'I wait and watch.', 'I run for the trees.', 'I ask her what she saw.', '(OOC: skip ahead three days.) I walk to town.', 'I use Web Shot and then Poison Bite on it.', 'I pay for the room and put the ring in my pocket.', 'ok', 'Eu ataco com a faca.', '', 'I travel to Valecrest.', 'We sail for Saltmere at dawn.', 'I ask for news at the inn.', 'We continue the journey.', 'I kiss her.', 'I look for a room and something to eat.', '(OOC: skip the journey)', 'I walk back to Greywater.', 'I set out for Khar-Durim alone.', 'Where can I sleep here?'];
const REGS = mundo.regioes.map(r => r.id);
const nomes = Object.keys(tabela); const bichos = B.lista || [...B.porNome.values()];
for (let v = daVolta; v < daVolta + voltas; v++) for (let i = 0; i < R.length; i++) {
    const r = acaso(v * 1000 + i), um = (l) => l[Math.floor(r() * l.length)]; const lv = Math.max(1, Math.floor(r() * r() * 60) + 1); const hpMax = 50 + lv * 20;
    const f = ficha({ lv, exp: Math.floor(r() * M.precisa(lv)), hpMax, hp: Math.max(1, Math.floor(r() * hpMax)), mpMax: 40 + lv * 10, mp: Math.floor(r() * (40 + lv * 10)), dia: 1 + Math.floor(r() * 40), hora: um(['dawn', 'morning', 'noon', 'afternoon', 'dusk', 'night']),
        skills: Array.from({ length: Math.floor(r() * 18) }, () => ({ nome: um(nomes), rank: um(['F', 'E', 'D', 'C', 'B', 'A', 'S']), prog: 1 })).filter((s, k, a) => a.findIndex(z => z.nome === s.nome) === k),
        condicoes: r() < 0.2 ? ['Captive'] : r() < 0.3 ? ['Torn thigh'] : [], com: r() < 0.4 ? ['Mira Thornwood'] : [], itens: r() < 0.5 ? ['rough tunic', 'iron dagger'] : [], cobre: Math.floor(r() * 5000) });
    const reg = um(REGS), rg = mundo.porId[reg]; f.regiao = r() < 0.9 ? reg : ''; f.lugar = rg.povoados.length ? `${um(rg.povoados).nome}, ${um(['the gate', 'an inn', 'a back street'])}` : um(mundo.paradas).nome; f.semEncontro = Math.floor(r() * 9); f.semGancho = Math.floor(r() * 12);
    if (reg === 'estradas') f.viagem = { de: 'greywater', para: um(['valecrest', 'saltmere', 'khar_durim']), povoado: '', andou: 2, falta: 3 };
    const msgUsuario = um(MSG); if (r() < 0.45) f.luta = C.novaLuta(um(bichos), lv + Math.floor(r() * 8)); const antes = structuredClone(f); let dado = null, res; total++;
    const onde = `[${i}/${v}] `; let esc, onde2;
    try {
        const ultima = R[(i + 7) % R.length]; const g = structuredClone(f); onde2 = W.contexto(g, { pedido: msgUsuario, lugares: [f.lugar], M: mundo, rnd: r }); const conv = D.convidado(g, { pedido: msgUsuario, dados, M: mundo, ...onde2, rnd: r });
        const l = W.lore(g, { pedido: msgUsuario, ultima, penultima: '', M: mundo, ...onde2, nome: conv?.nome }); if (l.n > 990) nota('memória grande demais', `${onde}${l.n} palavras: ${l.ids}`); if (!onde2.viagem && f.lugar) { const a = W.lore(structuredClone(f), { pedido: '', ultima, penultima: '', M: mundo, ...W.contexto(structuredClone(f), { pedido: '', ultima, lugares: [f.lugar], M: mundo, rnd: r }) }); if (a.base !== l.base) nota('a parte adiantada mudou com a mensagem', `${onde}${msgUsuario}: ${a.ids} | ${l.ids}`); }
        if (/undefined|NaN|\[object/.test(l.texto)) nota('memória com lixo', onde + l.texto.match(/.{0,50}(?:undefined|NaN|\[object).{0,40}/)[0]);
        const n = D.notas(g, { pedido: msgUsuario, ultima, dados, semente: 's' + v, rnd: r, tabela, B, N, M: mundo, ...onde2, conv }); esc = n.escolhas; dado = n.escolhas?.dado || n.escolhas?.luta?.dado || null;
        if (/undefined|NaN|\[object|null/.test(n.texto)) nota('nota com lixo', onde + n.texto.match(/.{60}(?:undefined|NaN|\[object|null).{30}/s)?.[0]);
        res = M.processar(R[i], f, op({ msgUsuario, dado, semente: 's' + v, M: mundo, viagem: esc?.viagem })); D.atualizar(res.estado, res.corpo, msgUsuario, dados, 's' + v, N); D.marcar(res.estado, esc); D.conheceu(res.estado, esc, res.corpo, dados);
    } catch (e) { nota('quebrou', onde + e.stack.split('\n').slice(0, 3).join(' ')); continue; }
    const e = res.estado, t = res.texto;
    if (esc?.viagem) conta.viagens++; if (f.regiao && e.regiao !== antes.regiao) conta['mudanças de região']++; if (esc?.encontro) conta['primeiros encontros']++; if (esc?.morador) conta.moradores++; if (esc?.ouviu) conta.notícias++;
    if (e.regiao && !REGS.includes(e.regiao) && e.regiao !== 'outro') nota('região desconhecida', onde + e.regiao);
    if (f.regiao && e.regiao !== antes.regiao && !esc?.viagem && reg !== 'estradas') { const nr = mundo.porId[e.regiao]; const fala = `${R[i].replace(/\[Scene:[^\]]*\]/g, ' ')}\n${msgUsuario}`; const nomesDe = nr ? [...nr.nomes, ...nr.povoados.flatMap(p => p.nomes || [p.nome])] : []; if (nr && e.regiao !== 'estradas' && !mundo.rotas.some(x => [x.a, x.b].includes(e.regiao) && x.chaves.some(k => fala.includes(k))) && !nomesDe.some(k => fala.includes(k)) && !mundo.entradas.some(x => x.r[0] === e.regiao && x.k.some(k => /[A-Z]/.test(k) && fala.includes(k)))) nota('mudou de região sem ninguém falar de lá', `${onde}${antes.regiao} -> ${e.regiao} (${e.lugar})`); }
    if (esc?.viagem?.chega && e.regiao === esc.viagem.para && e.dia < antes.dia + 1 && esc.viagem.dias > 1) nota('viagem sem passar os dias', `${onde}${antes.dia} -> ${e.dia}`);
    if (!(e.hp >= 0 && e.hp <= e.hpMax) || !(e.mp >= 0 && e.mp <= e.mpMax)) nota('HP ou MP fora do limite', `${onde}${e.hp}/${e.hpMax} ${e.mp}/${e.mpMax}`);
    if (!(e.exp >= 0 && e.exp < M.precisa(e.lv)) || !Number.isInteger(e.exp)) nota('EXP fora do limite', `${onde}${e.exp}/${M.precisa(e.lv)}`);
    if (e.lv < antes.lv || e.lv > antes.lv + 2) nota('nível pulou', `${onde}${antes.lv} -> ${e.lv}`);
    if (e.dia < antes.dia) nota('dia voltou', `${onde}${antes.dia} -> ${e.dia}`); if (e.cobre < 0 || !Number.isFinite(e.cobre)) nota('dinheiro impossível', onde + e.cobre);
    if (e.hp === 0 && !e.morto && !e.condicoes.includes('Captive')) nota('HP 0 sem desfecho', onde);
    if (/undefined|NaN|\[object|@FICHA|@EXP|\{\{|\bnull\b/.test(t)) nota('texto com lixo', onde + t.match(/.{0,60}(?:undefined|NaN|\[object|@FICHA|@EXP|\{\{|\bnull\b).{0,40}/)?.[0]);
    if ((t.match(/^\[Scene/gm) || []).length !== 1 || !/\]\s*$/.test(t)) nota('linha de cena errada', onde + t.slice(-160));
    if (/\?\?\?/.test(t) && !/\?\?\?/.test(R[i])) nota('??? novo', onde);
    for (const it of e.itens) if (it.length > 60 || /[.!?]$|\b(?:you|your|he|she|is|are|was)\b/i.test(it)) nota('item sem sentido', onde + it);
    for (const c of e.condicoes) if (c.length > 45 || /\b(?:you|your|he|she)\b/i.test(c)) nota('condição sem sentido', onde + c);
    for (const c of e.com) if (!/^[A-ZÀ-Ý]/.test(c) || c.length > 40 || /^(?:The|You|None|Nobody|A|An)$/i.test(c)) nota('companhia sem sentido', onde + c);
    const novas = e.skills.filter(s => !antes.skills.some(z => z.nome === s.nome)); if (novas.length > 5) nota('skills demais de uma vez', onde + novas.map(s => s.nome));
    for (const s of novas) if (/[.:!?]|\b(?:you|the|your)\b/i.test(s.nome) || s.nome.length > 32) nota('nome de skill estranho', onde + s.nome);
    for (const s of novas) if (M.RANKS.indexOf(s.rank) > M.RANKS.indexOf(C.rankDoNivel(Math.max(lv, antes.luta?.lv || 0))) + 2) nota('skill forte demais', `${onde}Lv ${lv}: ${s.nome} ${s.rank}`);
    const p0 = pal(R[i]), p1 = pal(t); if (p1 < p0 * 0.86 && p0 - p1 > 40 && !/Rebirth in/.test(R[i])) nota('texto comido', `${onde}${p0} -> ${p1}`);
    // passar de novo o que já saiu não pode mudar a prosa (é o que acontece ao recarregar)
    try { const r2 = M.processar(t, structuredClone(antes), op({ msgUsuario, dado, semente: 's' + v, M: mundo, viagem: esc?.viagem })); if (Math.abs(pal(r2.texto) - p1) > 12) nota('segunda passada muda o texto', `${onde}${p1} -> ${pal(r2.texto)}`); } catch (x) { nota('quebrou na segunda', onde + x.message); }
}
console.log(Object.entries(conta).map(([k, n]) => `${n} ${k}`).join(', ')); console.log(`${total} respostas passadas, ${[...erros.values()].reduce((s, e) => s + e.n, 0)} avisos`); for (const [k, e] of [...erros].sort((a, b) => b[1].n - a[1].n)) console.log(`\n${k}: ${e.n}\n   ${e.ex.join('\n   ')}`);
process.exitCode = erros.size ? 1 : 0;
