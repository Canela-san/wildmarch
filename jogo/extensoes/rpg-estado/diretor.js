// Diretor: guarda em que ponto está cada trama e mostra ao modelo só o passo atual e UMA pista por vez, em nota secreta.
// O modelo não conhece os passos seguintes, então não consegue resolver um mistério em três mensagens.
// Também cuida de quem é novo na história (uma carta de personalidade por pessoa), de traições, de quem foi levado
// e das frases gastas. O andamento fica dentro da ficha, então trocar ou apagar uma resposta também volta tudo.
import * as C from './combate.js';
import * as W from './mundo.js';
import { primeiro as prim } from './nomes.js';
import { textoSkill, dinheiro } from './motor.js';
import * as OF from './oficio.js';
import * as EF from './efeitos.js';
import * as MT from './mente.js';
import * as SB from './sombra.js';
import * as SE from './sentidos.js';
import * as CV from './covil.js';
import * as RT from './ritmo.js';

const { esc, sorteio } = C;
const borda = (k) => `${/^\w/.test(k) ? '\\b' : ''}${esc(k)}${/\w$/.test(k) ? '\\b' : ''}`;
const re = (lista, f = 'i') => new RegExp(lista.map(borda).join('|'), f);
const vezes = (r, t) => (t.match(r) || []).length;
const COMUNS = new Set('the and for with from into over under near about find quest investigate help missing lost town village guild daily new'.split(' '));

/** "he wakes with a knife at his throat" -> "you wake with a knife at your throat": o fim do pedido fala com o jogador. */
export const paraVoce = (t) => String(t).replace(/\bhe is\b/g, 'you are').replace(/\bhe was\b/g, 'you were').replace(/\bhe has\b/g, 'you have').replace(/\bhe (\w+?)(?:(?<=ch|sh|ss|x|o)es|s)\b/g, 'you $1').replace(/\bhe\b/g, 'you').replace(/\bhis\b/g, 'your').replace(/\bhim(self)?\b/g, (_, x) => (x ? 'yourself' : 'you'));
export function preparar(dados) {
    // forte: palavra que liga uma missão à trama. "lighthouse" sozinha não liga; "missing children", um nome próprio ou uma palavra do título, sim
    for (const f of dados.fios) { f.re = re(f.chaves, 'gi'); const k = f.chaves.filter(k => /[A-Z]| /.test(k) || new RegExp(borda(k), 'i').test(f.titulo)); f.forte = k.length ? re(k) : /$^/; f.palavras = new Set(palavras([f.titulo, ...f.chaves].join(' ')).map(raiz)); }
    for (const a of dados.arcos) a.re = re(a.chaves, 'g');
    return dados;
}

const morta = (e, nome) => (e.mortos || []).some(x => prim(x.n) === prim(nome));   // não volta em encontro, carta nem trama
/** Quem não tem ficha no mundo ganha uma carta: o que quer, o que esconde, como fala. Vale também nas cenas de sossego. */
const cartaDe = (N, n, c) => `${n}, secret card (show it in behavior, never state it): wants ${N.quer[c.q]}; hides: ${N.esconde[c.e]}; ${N.jeito[c.j]}; speaks in ${N.fala[c.f]}; ${N.intencao[c.i][1]}.${c.i >= 2 ? ` One small tell a careful player could catch: ${N.sinal_traicao[c.s]}.` : ''}`;
const presente = (e, arco) => e.com.some(n => arco.chaves.some(c => prim(c) === prim(n)));
function abrir(e, id, semente, variantes) {
    const s = e.fios[id] ??= { p: 0, n: 0, d: e.dia, v: variantes ? sorteio(semente + id) % variantes : 0 };
    s.k ??= 0; s.u ??= 9; return s;   // k: pistas já dadas neste passo; u: respostas desde a última
}
const variar = (t, v) => t.replace(/(?<!\{)\{(\w+)\}(?!\})/g, (_, k) => v?.[k] ?? k);

// ------------------------------------------------------------------ tramas para qualquer missão

const CORRIQUEIRA = /\b(kill|hunt|slay|gather|collect|deliver|escort|fetch|clear|cull|exterminate|rats?|beetles?|spiders?|herbs?|pelts?|register|daily|supplies)\b/i;
const raiz = (w) => w.replace(/s$/, '');
/** A missão é desta trama? Pela palavra forte, ou porque duas palavras dela (ou a única) estão na trama: "The Empty Plate" e "The plates are empty in the morning". */
const daTrama = (f, nome) => { if (f.forte.test(nome)) return true; const q = palavras(nome).map(raiz); const n = q.filter(w => f.palavras.has(w)).length; return n >= 2 || (n === 1 && q.length === 1); };
const palavras = (nome) => [...new Set(nome.toLowerCase().split(/\W+/).filter(w => w.length > 3 && !COMUNS.has(w)))];
/** Missão que não é de nenhuma trama escrita ganha um molde sorteado, então funciona em qualquer lugar do mundo. */
function moldes(e, dados, semente) {
    for (const q of e.missoes) {
        const id = `q:${q.nome}`;
        if (q.feita) { delete e.fios[id]; continue; }
        if (e.fios[id] || dados.fios.some(f => daqui(f, e.regiao) && daTrama(f, q.nome))) continue;
        const h = sorteio(semente + id); const facil = CORRIQUEIRA.test(q.nome);
        const usados = Object.values(e.fios).map(s => s.m).filter(Boolean);
        const saco = dados.modelos.filter(m => (facil ? h % 10 < 7 === (m.simples === true) : !m.simples) && !usados.includes(m.id));
        const m = saco.length ? saco[h % saco.length] : dados.modelos[h % dados.modelos.length];
        e.fios[id] = { p: 0, n: 0, d: e.dia, v: 0, m: m.id };
    }
    for (const id of Object.keys(e.fios)) if (id.startsWith('q:') && !e.missoes.some(q => `q:${q.nome}` === id)) delete e.fios[id];
}
/** A trama é daqui? r vazio = do mundo todo. Sem região conhecida, nada fica de fora. */
export const daqui = (f, reg) => !reg || !f.r?.length || f.r.includes(reg);
/** Todas as tramas que podem estar em cena nesta região, no mesmo formato: { id, titulo, estagios, v, conta(texto) }. */
function tramasDe(e, dados, reg) {
    const fixas = dados.fios.filter(f => daqui(f, reg) && !W.morreu(e, f.q)).map(f => ({ id: f.id, titulo: f.titulo, estagios: f.estagios, variantes: f.variantes, conta: (t) => vezes(f.re, t) }));
    const soltas = Object.entries(e.fios).filter(([, s]) => s.m).map(([id, s]) => {
        const m = dados.modelos.find(x => x.id === s.m); const nome = id.slice(2); const w = palavras(nome); if (!m || !w.length) return null;
        const r = w.map(x => new RegExp(`\\b${esc(x)}`, 'i'));
        return { id, titulo: nome, estagios: m.estagios, variantes: [], conta: (t) => { const n = r.filter(x => x.test(t)).length; return n >= Math.min(2, w.length) ? n : 0; } };
    }).filter(Boolean);
    return [...fixas, ...soltas];
}

/** Depois de cada resposta: conta o tempo de cada trama em cena e avança quando ela amadureceu. */
export function atualizar(e, resposta, pedido, dados, semente, N) {
    if (C.soPergunta(pedido)) return;
    const tudo = `${pedido || ''}\n${resposta}`;
    moldes(e, dados, semente);
    const reg = e.regiao || '';
    for (const f of tramasDe(e, dados, reg)) {
        if (!f.conta(tudo)) continue;
        const s = abrir(e, f.id, semente, f.variantes.length); const passo = f.estagios[s.p]; if (passo.o && reg && passo.o !== reg) continue;   // este passo só acontece em outra região
        s.n++; s.u++;
        const pistas = passo.p.length;
        if (s.p < f.estagios.length - 1 && e.dia >= s.d + passo.d && (s.k >= pistas ? s.n >= passo.n : s.n >= passo.n * 2)) {
            Object.assign(s, { p: s.p + 1, n: 0, d: e.dia, k: 0, u: 2 });
        }
    }
    for (const a of dados.arcos) {
        const junto = presente(e, a); if (morta(e, a.quem)) continue; if (!junto && (vezes(a.re, tudo) < 2 || reg && a.casa && a.casa !== reg)) continue;
        const s = abrir(e, a.id, semente, 0); const o = a.estagios[s.p].o; if (o && reg && o !== reg) continue; s.n++;
        if (s.p < a.estagios.length - 1 && s.n >= 9 && e.dia >= s.d + 1) Object.assign(s, { p: s.p + 1, n: 0, d: e.dia });
    }
    if (N) gente(e, resposta, semente, N);
}

// ------------------------------------------------------------------ gente nova

const CORPO_NOVO = /\b(?:hair\w*|beard\w*|bald|eyes?|eyed|tall\w*|short\w*|broad\w*|strong|scar\w*|skin\w*|old|young|aged?|years|knees?|legs?|arms?|hands?|body|face|muscular|slim|thin|fat|heavy|horns?|tail|ears?|half-\w+|like myself|look like)\b/i;
const conhecido = (nome, N) => { const p = prim(nome); return N.conhecidos.some(k => prim(k) === p); };
function gente(e, resposta, semente, N) {
    e.elenco ??= {};
    for (const nome of e.com) {
        const k = Object.keys(e.elenco).find(x => prim(x) === prim(nome));
        if (k) { e.elenco[k].n++; continue; }
        if (conhecido(nome, N)) continue;
        const h = (x, lista) => sorteio(`${semente}${nome}${x}`) % lista.length;
        let r = sorteio(`${semente}${nome}int`) % 100; let i = 0; while (r >= N.intencao[i][0] && i < N.intencao.length - 1) r -= N.intencao[i++][0];
        e.elenco[nome] = { q: h('q', N.quer), e: h('e', N.esconde), j: h('j', N.jeito), f: h('f', N.fala), i, s: h('s', N.sinal_traicao), n: 1 };
    }
    const nomes = Object.keys(e.elenco); if (nomes.length > 30) delete e.elenco[nomes[0]];
    // alguém que estava com ele foi levado
    e.levados = (e.levados || []).filter(x => !e.com.some(n => prim(n) === prim(x.n)));
}
/** Chamado pelo motor quando aparece "Captured: NOME" ou quando a cena mostra o companheiro sendo arrastado. */
export function levar(e, nome) {
    if (!nome || (e.levados || []).some(x => prim(x.n) === prim(nome))) return;
    e.levados = [...(e.levados || []), { n: nome, d: e.dia }].slice(-4); e.com = e.com.filter(n => prim(n) !== prim(nome));
}
export const estadoDeLevado = (x, dia, N) => N.levado[Math.min(N.levado.length - 1, [0, 0, 1, 1, 2, 2, 2].at(dia - x.d) ?? 3)];

// ------------------------------------------------------------------ notas para a próxima resposta

const INVESTIGA = /\b(look|search|ask|examin\w*|inspect|follow|track\w*|investigat\w*|read|listen|study|question|check|explore|find|watch|spy|open|talk|procur\w*|pergunt\w*|olh\w*|segu\w*|investig\w*)\b/i;
// cena forte que o jogador pediu inteira: nada de gente nova, pista, mensageiro ou surpresa no meio
const FIM_PERGUNTA = '[Out of character. The player only asked you something. Answer it plainly, in 60 to 200 words, from the sheet, the rules of this world and what the story has already shown; if the story has not shown it, say that it is still unknown and give nothing away. The story does NOT move: no scene, no dialogue, no event, no damage, no [System] line. End with the [Scene: ...] line unchanged.]';
const FIM_MORTO = '[{{user}} is DEAD and stays dead, whatever the message says he does: no breath, no thought, no movement, no last chance. In three or four paragraphs, seen from outside, tell what the place and the others do with the body, and who will notice he is gone. Nobody saves him.]';
// conversa pedida pelo jogador com alguém que está ali: ela é a cena
const CONVERSA = /\b(?:tell (?:her|him|them|[A-Z]\w+) (?:the truth|everything|about (?:my|myself|me|where|who|what I))|ask (?:her|him|them|[A-Z]\w+) (?:about (?:her|his|their)\b|why (?:she|he)\b|who (?:she|he)\b|what (?:she|he)\b|how (?:she|he)\b)|talk (?:to|with) (?:her|him|them|[A-Z]\w+) (?:about|until|all|for)|open up|heart to heart|we (?:just )?talk|convers\w+ com|cont(?:o|ar) (?:a verdade|tudo)|pergunt\w+ .{0,30}sobre (?:el[ea]|a (?:vida|fam[ií]lia|irm[ãa]|inf[âa]ncia)))\b/;
// cena leve que o jogador pediu: sem trama, sem surpresa, sem armadilha
const CALMA = /\b(?:calm|quiet|peaceful|light|slow|cozy|cosy|domestic) (?:scene|day|afternoon|evening|morning|moment)\b|\bno (?:fights?|fighting|mystery|danger|drama|violence)\b|\bcena (?:calma|leve|tranquila)\b/i;
// baixar a guarda com quem não conhece
/** "I stay alone in the woods": ele quis ficar só, e ninguém aparece. */
const SOZINHO = /\b(?:alone|by myself|on my own|sozinh[oa])\b(?! in this world)/i;
const VOLTA = /\b(?:walk|go|head|return|run|ride|come|carry|bring|make my way|get)\b(?:(?!\b(?:not|never)\b)[^.!?]){0,40}\b(?:camp|town|village|city|guild|inn|tavern|gates?|others|them|Greywater|Mira|Sela)\b/i;
const voltaParaGente = (p) => String(p || '').split(/(?<=[.!?;])\s+|,\s+/).some(f => VOLTA.test(f) && !/\b(?:not|never|n't|don't|before I|until)\b/i.test(f.slice(0, f.search(VOLTA) + 1)));
const EXPOE = /\b(?:nobody|no ?one|not a soul)\b.{0,20}\b(?:knows?|miss(?:es)?|wait(?:s|ing)|look(?:s|ing) for)\b|\b(?:travel\w*|came|come|am|I'm|here|all) alone\b|\bby myself\b|\bningu[eé]m sabe\b|\bsozinh[oa]\b/i;
const ACEITA = /\b(?:accept|drink|take (?:it|the|her|his)|eat|follow|go with|let (?:him|her|them)|tell (?:him|her|them)|trust|show (?:him|her|them)|sleep|aceit\w*|beb\w*|sigo)\b/i;
const ESTRANHO = /\b(?:strangers?|an? (?:[\w-]+ ){0,3}(?:woman|man|girl|boy|merchant|sailor|travell?er|lady|guy|figure|fellow|beggar|priest|monk|couple)|somebody|someone|desconhecid[oa]|estranh[oa])\b/i;
const CENA_FORTE = /\b(?:tortur\w*|interrogat\w*|execut(?:ion|ed?)|behead\w*|hang(?:ed|ing)|flog\w*|whip\w*|on the (?:post|rack)|my turn on|funeral|bur(?:y|ial)|confess\w*|last words|dying|nothing softened|every detail|show me all|however long it takes|do not look away)\b/i;
const DORME = /\b(sleep|go to bed|rest for the night|spend the night|camp for the night|nap|lie down|dormir|durmo|descans\w+)\b/i;
const CUIDADO = /\b(watch|guard|trap|alarm|hide|hidden|up a tree|lock|bar the door|turns?)\b/i;
const CONFIA = /\b(sleep|rest|drink|eat|follow|go with|trust|tell (?:him|her|them)|give|hand over|accept|turn my back|leave .{0,20} with)\b/i;

/** Linha do Sistema que combina com o golpe: preso só quando é prisão, roubo quando é roubo. */
const custoDaTraicao = (t) => /tied|throat|net\b|hatch|sold|barred|rope is pulled/i.test(t) ? ' Write **[System] Condition gained: Captive.**' : /purse|gone with everything/i.test(t) ? ' Write **[System] Item lost: coin purse.** and one line for each thing taken. He is robbed, not a prisoner.' : '';
/** A ficha vai junto da pergunta, no fim do pedido: no meio dele o modelo não olha e responde de cabeça. */
const fatosDaFicha = (e, tabela) => `[The facts for this answer, always right, whatever the story seemed to say:
{{user}} is Lv ${e.lv}, HP ${e.hp}/${e.hpMax}, MP ${e.mp}/${e.mpMax}.${e.unica ? ` Unique Skill: ${e.unica}.` : ''}
Skills he already has: ${(e.skills || []).length ? `\n${e.skills.slice(0, 40).map(s => `- ${textoSkill(s, tabela)}`).join('\n')}` : 'none.'}
Carries: ${(e.itens || []).join(', ') || 'nothing'}. Money: ${dinheiro(e.cobre || 0)}. Conditions: ${(e.condicoes || []).join(', ') || 'none'}. Open quests: ${(e.missoes || []).filter(q => !q.feita).map(q => q.nome).join('; ') || 'none'}. With him: ${(e.com || []).join(', ') || 'nobody'}.]`;
/** Passo da história da companheira. Longe de casa, o passo que só acontece lá espera, e ela mostra como é fora do lugar dela. */
function passoDela(e, a, semente, reg) {
    const s = abrir(e, a.id, semente, 0); const p = a.estagios[s.p]; const fora = reg && a.casa && a.casa !== reg && a.fora;
    if (p.o && reg && p.o !== reg) return fora ? `${a.quem}, far from home: ${a.fora}` : '';
    return `${a.quem}, private step in her own story (only if the scene gives it room; otherwise she is simply busy being herself): ${p.t}${fora ? ` Far from home: ${a.fora}` : ''}`;
}
// quem não esbarra em alguém na rua: rei, general, demônio de nível 97
const NOTAVEL = /\b(?:King|Queen|Prince|Princess|Pontiff|Lord|Khan|Archmage|General|Grand Inquisitor|Hero of|Saint)\b/;
/** Quem pode aparecer agora: uma companheira que ele ainda não conhece, na terra dela, ou alguém escrito que mora naquela cidade.
 *  Vem antes da memória, para a ficha da pessoa ir junto. Devolve { nome, a } (primeiro encontro), { nome } (morador) ou null. */
export function convidado(e, { pedido = '', dados, M, reg, povoado, viagem, rnd, comeco = '' }) {
    if (!e.lugar && comeco) return null;   // a opção da abertura já tem a cena dela: capitã de barco de passeio não entra no porão dos escravos
    if (!M || !reg || viagem || e.luta || e.morto || (e.condicoes || []).includes('Captive') || C.soPergunta(pedido) || CENA_FORTE.test(pedido) || CALMA.test(pedido) || e.com.length && CONVERSA.test(pedido)) return null;
    const onde = `${e.lugar}\n${pedido}`;
    if ((e.semEncontro ?? 2) >= 4 && rnd() < 0.4) {
        const l = dados.arcos.filter(a => a.enc?.r.includes(reg) && !presente(e, a) && (e.fios[a.id]?.n ?? 0) < 2 && !(e.encontrou || []).includes(a.id) && !morta(e, a.quem) && !(e.levados || []).some(x => prim(x.n) === prim(a.quem))
            && (!a.enc.o || new RegExp(`\\b(?:${a.enc.o})`, 'i').test(onde)));
        if (l.length) { const a = l[Math.floor(rnd() * l.length)]; return { nome: a.quem, a }; }
    }
    if (povoado && e.com.length < 3 && rnd() < 0.35) {
        const l = M.entradas.filter(x => x.y === 'gente' && x.r[0] === reg && (!x.em || x.em === povoado) && !NOTAVEL.test(x.t) && !(+(x.x.match(/\bLv (\d+)/)?.[1] ?? 0) >= 55) && !(e.encontrou || []).includes(x.k[0]) && !x.k.some(k => morta(e, k))
            && !dados.arcos.some(a => a.chaves.some(c => x.k.includes(c))) && !e.com.some(n => x.k.some(k => prim(k) === prim(n))));
        if (l.length) return { nome: l[Math.floor(rnd() * l.length)].k[0] };
    }
    return null;
}
const FALOU = /\b(?:I|we)\b[^.!?\n]{0,80}\b(?:ask|talk|speak|chat|tell|greet|question|say|answer|reply|discuss|explain|introduce|joke|argue|bargain|haggle|flirt|apologi[sz]e|thank)\b|\b(?:pergunto|falo|converso|digo|conto|respondo|explico|cumprimento)\b/i;
/** Nota secreta. op: { pedido, ultima, dados, semente, rnd, tabela, B, N, M, reg, povoado, viagem, conv }. Devolve { texto, escolhas }. */
export function notas(e, op) {
    if (C.soPergunta(op.pedido)) return { texto: '', escolhas: { fim: `${FIM_PERGUNTA}\n${fatosDaFicha(e, op.tabela)}`, pergunta: true } };
    if (e.morto) return { texto: '', escolhas: { fim: FIM_MORTO } };
    const { pedido = '', ultima = '', dados, semente, rnd, N, M, reg = e.regiao || '', viagem } = op;
    const texto = `${ultima}\n${pedido}`; const linhas = []; const escolhas = { cartas: {}, pistas: [] };
    // carta: tira uma do baralho sem repetir as últimas
    const carta = (nome, baralho) => {
        const usadas = e.cartas?.[nome] || []; const livres = baralho.map((_, i) => i).filter(i => !usadas.includes(i));
        const saco = livres.length ? livres : baralho.map((_, i) => i); const i = saco[Math.floor(rnd() * saco.length)];
        escolhas.cartas[nome] = { i, max: Math.floor(baralho.length * 0.7) }; return baralho[i];
    };
    const papo = !e.luta && e.com.length > 0 && CONVERSA.test(pedido) && !/\b(?:attack|kill|fight|stab|interrogat\w*|tortur\w*)\b/i.test(pedido);
    const usa = EF.semFusao(pedido);   // citar uma skill para fundir não é usá-la
    const eu = EF.emMim(e, usa, op.tabela || {}); if (eu) escolhas.eu = eu; if (eu || e.dose) linhas.push(EF.notaEmMim(eu || e.dose));
    const daMente = !e.luta && MT.usadas(e, usa, op.tabela || {}).length > 0;   // o dado de quem mexe numa mente é o do mente.js
    // perigo e sossego se revezam (ritmo.js). Dentro de um ninho com bicho vivo não há sossego, a não ser que ele pare para descansar
    const aqui0 = C.terreno(e.lugar, e.terr); const noNinho = !e.covil?.x && !RT.pacato(pedido) && !!CV.achar(e, { pedido, ultima, B: op.B, terr: aqui0, bravo: C.BRAVO.has(aqui0), sorteio: C.sorteio, vive: () => true, semente });
    const cacando = C.querCacar(usa, op.tabela || {}, op.B);
    let pausa = noNinho || cacando || CENA_FORTE.test(pedido) ? null : RT.pausa(e, { pedido, ultima, luta: e.luta, preso: e.condicoes.includes('Captive'), povoado: ['cidade', 'corte'].includes(aqui0), arrisca: ACEITA.test(pedido) && ESTRANHO.test(pedido) || CONFIA.test(pedido) && Object.entries(e.elenco || {}).some(([n, c]) => c.i >= 2 && c.n >= 3 && e.com.some(x => prim(x) === prim(n)))   // confiar em quem não conhece, dormir sozinho no mato: o risco é dele
            || DORME.test(pedido) && C.BRAVO.has(aqui0) && !e.com.length || e.condicoes.some(c => /^Wanted in /.test(c) && (op.povoado === c.slice(10) || (e.lugar || '').toLowerCase().includes(c.slice(10).toLowerCase()))), sorteio: C.sorteio(`${semente}pausa${e.dia}${e.hora}${e.exp}`) });
    // ele mesmo puxou um mistério no meio do sossego: a cena é a investigação, sem ataque e sem surpresa, e o sossego que falta continua devido
    const investiga = !!pausa && tramasDe(e, dados, reg).some(f => f.conta(pedido)) && (pausa.motivo === 'pedido' || INVESTIGA.test(pedido)); if (investiga) pausa = null;
    const varre = SE.usadas(e, usa, op.tabela || {}).length > 0;   // quem abre os sentidos acha o bicho antes, e o bicho não o viu
    const vem = varre || cacando || RT.podeAparecer(e, pedido, C.sorteio(`${semente}vem${e.dia}${e.hora}${e.exp}${String(pedido).length}`));
    const so = !e.com.length && !papo && !viagem && !voltaParaGente(pedido) && (cacando || SOZINHO.test(pedido)); const luta = C.notas(e, { ...op, pedido: usa, fundindo: EF.frasesDaFusao(pedido).join(' ').toLowerCase(), so, eu, carta, podeAparecer: vem, varre, paz: papo || !!viagem || daMente || !!pausa || investiga || CALMA.test(pedido) }); Object.assign(escolhas, luta.escolhas); escolhas.luta = luta.luta; if (luta.luta) pausa = null; if (pausa) escolhas.pausa = pausa; const manso = !vem && !luta.luta && !luta.casa && C.BRAVO.has(luta.terr) && !escolhas.oferta;
    const terr = luta.terr; const povoado = ['cidade', 'corte'].includes(terr);
    linhas.push(...luta.linhas);
    const mt = MT.notas(e, { ...op, pedido: usa, rnd, sorteio: C.sorteio, brigando: !!luta.luta, conversa: papo || FALOU.test(pedido) && e.com.length > 0 });   // antes do negócio: se a ideia não pegou, o ferreiro não trabalha a noite toda nem baixa o preço
    let negocio = false;   // compra, venda ou encomenda: a resposta é o negócio, e não uma conversa a dois
    if (!luta.luta) { const of = OF.notas(e, pedido, op.tabela || {}, dinheiro, C.sorteio(`${semente}oficio${e.dia}${pedido}`), (mt.mente?.feito || []).length > 0 && !mt.mente.feito.some(x => x.res === 'sim')); linhas.push(...of.linhas); negocio = of.linhas.length > 0; if (of.oficio) escolhas.oficio = of.oficio; if (of.encomenda) escolhas.encomenda = of.encomenda; }
    const rem = OF.remedio(e, pedido); if (rem) linhas.push(OF.notaDoRemedio(rem));
    linhas.push(...mt.linhas); if (mt.mente) escolhas.mente = mt.mente; const alerta = 1 - (1 - MT.alerta(e, op.tabela || {})) * (1 - SB.presenca(e, op.tabela || {}) * 0.7);
    const sb = SB.notas(e, { pedido: usa, ultima, tabela: op.tabela || {}, lista: SB.usadas(e, usa, op.tabela || {}), dado: escolhas.dado, luta: luta.luta, rk: luta.luta && C.rankDoNivel(luta.luta.lv), facil: !!luta.luta && !escolhas.dado }); linhas.push(...sb.linhas); if (sb.furto) escolhas.sombra = sb.furto;
    const procura = SE.usadas(e, usa, op.tabela || {}); const gente = Object.entries(e.elenco || {}).filter(([n]) => e.com.some(c => prim(c) === prim(n))).map(([n, c]) => ({ n, i: c.i }));
    const se = SE.notas(e, { tabela: op.tabela || {}, lista: procura, luta: luta.luta, bicho: luta.luta && op.B?.porNome.get(luta.luta.id), covil: luta.casa, oferta: escolhas.oferta, invento: luta.invento, B: op.B, lugar: e.lugar, terr, calmo: !!pausa, sorteio: C.sorteio, semente, gente, arteDeSombra: (n) => SB.artesDe({ nome: n }, op.tabela || {}).some(a => ['hide', 'blend', 'veil', 'strike'].includes(a)) });
    linhas.push(...se.linhas); if (se.sentido) escolhas.sentido = se.sentido;
    const cilada = (oque) => SE.alerta(e, op.tabela || {}, oque);   // o que os sentidos dele percebem antes
    const falta = C.naoTem(pedido, e, op.tabela || {}); if (falta.length) linhas.push(`{{user}} does NOT have ${falta.join(' or ')}: no such power answers. Tell the attempt failing in one plain sentence and what it costs; the rest of the plan goes on with what he really has.`);
    if (op.conhecidos?.length && !luta.luta) linhas.push(`Already known in this town: ${op.conhecidos.map(([w, k]) => `"${w}" means ${k}`).join('; ')}. Use exactly the names, looks and prices of their entries; do not invent other names for them.`);
    const forte = !luta.luta && CENA_FORTE.test(pedido); const calma = !luta.luta && !forte && (CALMA.test(pedido) || !!pausa && !papo && !viagem);
    const sossego = pausa && RT.notas(e, pausa, e.com.length ? e.com[C.sorteio(`${semente}${e.hora}${pedido}`) % e.com.length] : '');
    if (sossego) linhas.push(...sossego.linhas); else if (calma) linhas.push('The player asked for a calm scene. Small real things fill it: hands, work, food, jokes, something said that was not planned. Nobody bursts in, no clue, no omen, no other plot.');
    if (forte) linhas.push('The player asked for THIS scene. The whole reply is that scene, beat by beat and in full, to its real end: who does what, in what order, what it costs, what is said. What is threatened is carried out on the page, not only promised. If it is done to you, you feel all of it, it leaves a mark that will show later, and the two to four worst wounds done to YOU get a line like **[System] HP -20.** (never for harm done to somebody else) Always "you", never the name in third person. No jump past it, no interruption, no messenger, nobody new, no other plot.');
    // o modelo obedece à última linha do pedido e esquece as do meio: a ordem que manda na cena vai no fim
    const aoFim = (t) => { escolhas.fim = `${escolhas.fim ? `${escolhas.fim}\n` : ''}[${t}]`; };
    // "I talk to the gardener", sem dizer o quê: o modelo inventava as falas do jogador. Vem antes das outras, que mandam na cena
    if (!/["“”]/.test(pedido) && !/\(\s*OOC\b/i.test(pedido)) {   // sempre "you": com o nome dele na última linha, a cena inteira saía em terceira pessoa
        const calado = FALOU.test(pedido) ? 'Your own words are never quoted: go straight to what the other person answers.' : 'You say nothing aloud in this reply: your words are for the player to write.';
        if (escolhas.fim) escolhas.fim = `[${calado}]\n${escolhas.fim}`; else aoFim(`Told to "you", in the present tense. ${calado}`);   // na luta, a ordem do dado continua sendo a última
    }
    const caro = !luta.luta && OF.caroDemais(pedido, (e.cobre || 0) + (/\b(?:sell|vend)/i.test(pedido) ? (OF.vender(e, pedido) || []).reduce((t, x) => t + x.v * x.q, 0) : 0));
    if (caro) aoFim(`You carry only ${dinheiro(e.cobre || 0)}, and a ${caro.nome} costs ${dinheiro(caro.preco)} at the very least: you cannot buy it, you do not find more money, and it stays with the seller to the end of this reply.`);
    else if (!luta.luta && OF.querComprar(pedido)) aoFim(`You carry exactly ${dinheiro(e.cobre || 0)}${/\b(?:sell|vend)/i.test(pedido) ? ' before this sale' : ''}. The seller names the price first; what costs more than that is refused or bargained over, and does not change hands. A closed deal gets one line: **[System] Item bought: NAME. -PRICE.**`);
    // a última resposta saiu em terceira pessoa ("Canela walks"): o modelo copia o que vem antes, então a ordem volta
    if (ultima && !/\b(?:you|your)\b/i.test(String(ultima).replace(/["“][^"”]*["”]/g, ' ').replace(/\[Scene:[^\]]*\]|\*\*\[System\][^\n]*/gi, ' ')) && !/told to "you"/i.test(escolhas.fim || '') && !/as "you"/.test(escolhas.fim || '')) aoFim('Told to "you", in the present tense.');
    if (mt.fim) aoFim(`Already decided, about the mind: ${mt.fim}`); if (sb.fim) aoFim(`Already decided: ${sb.fim}`);
    if (forte) aoFim('This whole reply is the scene the player asked for, beat by beat, to its real end, told to "you" in the present tense.');
    if (sossego) { if (!papo && !viagem) aoFim(sossego.fim); const dela = calma && dados.arcos.find(a => presente(e, a) && !morta(e, a.quem)); if (dela) { const t = passoDela(e, dela, semente, reg); if (t) linhas.push(t); }
        for (const [n, c] of Object.entries(e.elenco || {}).filter(([n]) => e.com.some(x => prim(x) === prim(n))).slice(0, 2)) linhas.push(cartaDe(N, n, c)); }
    else if (calma) aoFim('A calm scene from the first line to the last: nobody bursts in, nothing is found, no omen, no case. It ends on something small.');
    const brigando = !!luta.luta && (escolhas.dado?.tipo === 'luta' || e.luta);

    if (e.condicoes.includes('Captive')) linhas.push(`You (the player) are a prisoner. ${e.tomado?.length ? `They took: ${e.tomado.join(', ')}. ` : ''}Each reply must change something: what they want from you, a routine, a cost, a crack in the wall or in somebody. Nobody here befriends or recruits you for free. When you are truly free write **[System] Condition removed: Captive.**`);
    for (const x of (e.levados || []).slice(0, 2)) linhas.push(`${x.n} was taken ${e.dia === x.d ? 'today' : `${e.dia - x.d} day(s) ago`} and is ${estadoDeLevado(x, e.dia, N)}. Nobody waits for {{user}}.`);
    // companheira que ele deixou num canto da cidade: continua existindo, e às vezes aparece
    if (e.ficou?.length && !brigando && !viagem && !forte) {
        const pediu = e.ficou.find(x => new RegExp(`\\b${x.n.split(' ')[0]}\\b`, 'i').test(pedido)); const x = pediu || (/\b(?:inn|room|sleep|rest|camp|supper|dinner|evening|night)\b/i.test(`${pedido} ${e.hora || ''}`) ? rnd() < 0.6 : rnd() < 0.2) && e.ficou[0];
        if (x && (!so || pediu)) linhas.push(`${x.n} travels with {{user}} and was last with him at ${x.l}, ${e.dia === x.d ? `earlier today` : `on day ${x.d}`}. ${x.n.split(' ')[0]} did not vanish: ${pediu ? 'he can find or meet that person now, busy with something of their own' : 'if the scene allows it, that person turns up here or left word, busy with something of their own'}, with an opinion about being left. If they parted for good, respect that.`);
    }
    // a cabeça dele tem preço nesta cidade: quem anda de cara limpa acaba reconhecido
    const caca = (e.condicoes || []).find(c => /^Wanted in /.test(c) && (op.povoado === c.slice(10) || (e.lugar || '').toLowerCase().includes(c.slice(10).toLowerCase())));
    if (caca && !brigando && !calma && !forte && !viagem && rnd() < 0.55) linhas.push(`{{user}} is wanted in ${caca.slice(10)}: somebody here has seen the paper with his face on it. It shows first in something small (a look held too long, a price that changes, a boy who runs off). If he stays in the open, somebody acts on it before this reply ends.`);

    // viagem: a resposta inteira é o caminho
    const naEstrada = viagem && !luta.luta && !forte;
    if (naEstrada) { const v = W.notaViagem(viagem, e, M, carta); linhas.push(...v.linhas); if (pausa) linhas.push('The road is kind this time: that moment is a meeting, a sight, a meal or the weather, never an attack or a trap.'); aoFim(v.fim); escolhas.viagem = viagem; }

    const berco = !e.lugar && !naEstrada && M?.porId[reg]?.povoados.find(p => p.nome === op.povoado);   // primeira resposta de uma história nova
    // a opção que ele escolheu manda: quem acorda acorrentado no porão não chega pela estrada
    const cenaDada = op.comeco && /\b(?:hold|galley|ship|aboard|gates? of|cell|cage|room|bed|exam|market|grave|battlefield|carriage|cart|chained|inside)\b/i.test(op.comeco);
    if (berco && cenaDada) linhas.push(`The story begins on Day 1, in ${berco.nome}, exactly as the chosen option says: ${op.comeco.replace(/[.]?$/, '.')} Open inside that moment and stay in it: who else is there, what they want, what goes wrong first.`);
    if (berco?.chegada && !cenaDada) linhas.push(`The story begins at ${berco.nome}, on Day 1. First sight of it, unless the opening already described it: ${berco.chegada}`);
    if (berco && CORPO_NOVO.test(pedido)) linhas.push(`The player wrote about a body ("${pedido.replace(/["“”]/g, '').replace(/\s+/g, ' ').slice(0, 200)}"): that is {{user}}'s own new body, felt from the inside. Nobody else in the scene looks like that.`);
    if (papo && !negocio && !luta.luta && !forte && !calma && !naEstrada) {
        aoFim('This whole reply is the conversation the player started: words, silences, hands. The case, the monster and the road wait for another reply. It ends while they are still talking.');
        const quem = e.com.find(n => new RegExp(`\\b${prim(n)}\\b`, 'i').test(pedido)) || e.com[0];
        linhas.push(`The player wants this conversation, and it is the whole reply. ${quem} answers in her or his own way: dodges, jokes, gets angry, asks back; tells one true thing never said before and keeps one back, and you notice it. What {{user}} says lands and changes how ${quem} stands, looks or speaks. Hands stay busy with something small. Nobody arrives, no noise in the trees, no clue, no monster, no return to the case, and it does not end in a decision to leave.`);
        const arco = dados.arcos.find(a => a.chaves.some(c => prim(c) === prim(quem))); if (arco) { const t = passoDela(e, arco, semente, reg); if (t) linhas.push(t.replace(' (only if the scene gives it room; otherwise she is simply busy being herself)', '')); }
    }
    if (!naEstrada && !brigando && !forte && !calma && !(papo && !luta.luta)) {
        // primeira vez de uma companheira: uma parte da cena, com a vida dela já andando
        const enc = op.conv?.a && !luta.luta ? op.conv.a : null;
        if (enc) { escolhas.encontro = enc.id; linhas.push(`For the first time ${enc.quem} crosses {{user}}'s path (her entry has her looks; he learns her name only when somebody says it). It is one part of this reply, fitted to where he is, not its end and not its point: ${variar(enc.enc.t)} She owes him nothing, likes nobody at first sight and has somewhere to be; what comes of it depends on him.`); }
        // tramas: a mais presente, com uma pista ou nenhuma
        const alvo = `${texto}\n${e.lugar}`; const quests = e.missoes.filter(q => !q.feita).map(q => `${q.nome} ${q.obj}`).join('\n');
        const deLa = dados.fios.find(f => !daqui(f, reg) && e.fios[f.id] && f.chaves.some(k => /[A-Z]| /.test(k) && new RegExp(borda(k), 'i').test(pedido)));
        if (deLa) linhas.push(`"${deLa.titulo}" is a trouble of ${M?.porId[deLa.r[0]]?.curto || 'another place'}, far from here: people here know a rumor of it at most, and nothing about it turns up. This place has its own people and its own troubles.`);
        // as tramas do mundo inteiro (os outros reencarnados, as janelas vermelhas) esperam o terceiro dia: a abertura já fala delas, e puxava a pista na chegada
        const vivas = tramasDe(e, dados, reg).filter(f => f.r?.length || e.dia > 2 || f.conta(pedido)).map(f => ({ f, n: f.conta(alvo) * 2 + (f.conta(quests) ? 1 : 0) })).filter(x => x.n).sort((a, b) => b.n - a.n);
        for (const { f, n } of berco ? [] : vivas.slice(0, 2)) {   // a chegada já é muita coisa: nenhuma trama na primeira resposta
            if (linhas.length && f !== vivas[0].f && n < 4) continue;
            const s = abrir(e, f.id, semente, f.variantes.length); const v = f.variantes[s.v]; const passo = f.estagios[s.p]; if (passo.o && reg && passo.o !== reg) continue;
            const quer = (INVESTIGA.test(pedido) || !!escolhas.sentido) && f.conta(`${pedido}\n${quests}`);
            const dar = s.k < passo.p.length && (quer ? s.u >= 1 && rnd() < (escolhas.sentido ? 0.9 : 0.75) : s.u >= 3 && rnd() < 0.3);
            if (!dar && !quer && !f.conta(quests) && !f.conta(pedido) && (e.condicoes.includes('Captive') || C.BRAVO.has(C.terreno(e.lugar, e.terr)))) continue;   // preso ou no mato, e sem pista para dar: falar da trama aqui só faz o modelo entregá-la pela boca do primeiro que aparece
            if (dar) { escolhas.pistas.push(f.id); escolhas.frases = pedacos(variar(passo.p[s.k], v)); }
            linhas.push(`Thread "${f.titulo}". ${variar(passo.t, v)} ${dar
                ? `ONE clue may turn up inside the scene, as a thing seen or heard, never in a [System] line, never explained, nobody concluding anything from it: ${variar(passo.p[s.k], v)}`
                : carta('segurar', dados.segurar)} Nobody sums the case up, names a pattern or says what the culprit is not: that thinking belongs to {{user}}.`);
        }
        const arco = enc ? null : dados.arcos.filter(a => !morta(e, a.quem) && (presente(e, a) || !reg || !a.casa || a.casa === reg)).map(a => ({ a, n: (presente(e, a) ? 5 : 0) + vezes(a.re, texto) })).filter(x => x.n).sort((x, y) => y.n - x.n)[0];
        if (arco) { const t = passoDela(e, arco.a, semente, reg); if (t) linhas.push(t); }
        // gente sem ficha no mundo: a carta sorteada, e a hora da traição
        const aqui = Object.entries(e.elenco || {}).filter(([n]) => e.com.some(c => prim(c) === prim(n)));
        for (const [n, c] of aqui.slice(0, 2)) {
            linhas.push(cartaDe(N, n, c));
            if (c.i >= 2 && c.n >= 3 && CONFIA.test(pedido) && rnd() < (c.i === 3 ? 0.6 : 0.3) * (1 - alerta) && (escolhas.traido = true)) { const golpe = carta(`traicao_${N.traicao[terr] ? terr : povoado ? 'cidade' : 'mata'}`, N.traicao[terr] || N.traicao[povoado ? 'cidade' : 'mata']); const v = cilada('traicao'); if (v.p && rnd() < v.p) linhas.push(SE.avisado(v, `${n} is about to turn on him (${golpe})`)); else linhas.push(`This is the moment ${n} was waiting for. The betrayal happens now and it can succeed: ${golpe}.${custoDaTraicao(golpe)}`); }
        }
        // aceitou a bebida da estranha e contou que está sozinho: quase sempre isso custa
        const lugarRuim = C.BRAVO.has(terr) || povoado || terr === 'qualquer';
        if (lugarRuim && !enc && !escolhas.traido && ACEITA.test(pedido) && ESTRANHO.test(pedido) && rnd() < (EXPOE.test(pedido) ? 0.75 : 0.2) * (1 - alerta)) {
            const k = N.traicao[terr] ? terr : povoado ? 'cidade' : 'mata';
            const golpe = carta(`traicao_${k}`, N.traicao[k]);
            const v = cilada('copo'); if (v.p && rnd() < v.p) linhas.push(SE.avisado(v, `the stranger means him harm (${golpe})`)); else aoFim(`This trust in a stranger costs you, already decided, and it happens in THIS reply: ${paraVoce(golpe)}. The one you trusted does it. Keep what comes before short: the kindness, one wrong detail, then it happens to "you", in the present tense, step by step. Nobody helps. The reply ends inside the consequence, never before it.${custoDaTraicao(golpe)}`);
        }
        if (DORME.test(pedido) && C.BRAVO.has(terr) && rnd() < (CUIDADO.test(pedido) ? 0.1 : e.com.length >= 2 ? 0.18 : 0.4) * (1 - alerta)) { const mal = carta('noite', N.noite), v = cilada('noite'); linhas.push(v.p && rnd() < v.p ? `${SE.avisado(v, mal)} He wakes before it reaches him, with time for one decision.` : `The night is not safe: ${mal}. It interrupts the sleep and has consequences.`); }
        if (op.conv && !enc) { escolhas.morador = op.conv.nome; linhas.push(`If the scene needs one more person, it is ${op.conv.nome}, who lives here (see the entry), in the middle of a day of their own. {{user}} learns the name only when somebody says it. Nobody else new.`); }
        else if (!enc && (povoado || terr === 'estrada' || rnd() < (reg && reg !== 'greywater' ? 0.7 : 0.25)) && linhas.length < 5) {   // elfos e clãs moram no mato e na planície: nomes da terra, para o modelo não inventar os de sempre
            const g = M?.porId[reg]?.gente; const [nf, nm] = g?.f?.length ? [carta(`nomes_f_${reg}`, g.f), carta(`nomes_m_${reg}`, g.m)] : [carta('nomes_f', N.nomes.f), carta('nomes_m', N.nomes.m)];
            linhas.push(`Only if somebody new must appear: ${nf} (woman) or ${nm} (man), who ${carta('jeito', N.jeito)}, and wants ${carta('quer', N.quer)}. No stock types.`);
        }
        // o que se diz por aí, quando ele pergunta
        if (M && reg && W.PEDE_NOVIDADE.test(pedido)) { const n = W.novidades(e, reg, M, dados, rnd); if (n.linhas.length) { escolhas.ouviu = n.ids; escolhas.gancho = true; linhas.push(`What people here are saying. Two or three of these come up in somebody's own words, half wrong, between other talk: ${n.linhas.join(' / ')}`); } }
        const calmo = povoado || terr === 'estrada' || reg === 'estradas';
        // surpresa: metade das vezes uma coisa que só acontece neste lugar
        if (!enc && !investiga && !manso && !so && (e.semSurpresa ?? 0) >= 2 && linhas.length < 6 && !escolhas.ouviu && rnd() < 0.4) {
            const noite = ['dusk', 'evening', 'night', 'late night', 'midnight'].includes(e.hora); const usadas = e.usadas || [];
            const lugar = { neve: 'frio', montanha: 'frio', pantano: 'mata', campo: 'mata', ruina: 'subsolo' }[terr] || terr;
            const livres = (l) => l.filter(x => !usadas.includes(x.i) && (!x.em || x.em === op.povoado) && (x.o === 'qualquer' || x.o === terr || x.o === lugar || (x.o === 'noite' && noite)));
            const proprias = livres((M?.porId[reg]?.acontece || []).map((x, i) => ({ ...x, i: `r:${reg}:${i}` })));
            const rumores = dados.fios.map((f, i) => ({ i: 1000 + i, t: `Someone mentions in passing, without knowing it matters: "${f.rumor}"`, ok: f.rumor && f.r?.includes(reg) && !W.morreu(e, f.q) && !e.fios[f.id] && !(e.ouviu || []).includes(`f:${f.id}`) })).filter(x => x.ok && !usadas.includes(x.i));
            const sorte = rnd(); const saco = rumores.length && (povoado || e.com.length) && sorte < 0.2 ? rumores : proprias.length && sorte < 0.75 ? proprias : livres(dados.surpresas.map((x, i) => ({ ...x, i })));
            if (saco.length) { const x = saco[Math.floor(rnd() * saco.length)]; escolhas.surpresa = x.i; linhas.push(`Something unexpected to weave into this reply, in your own way: ${x.t}`); }
        }
        // motivo pequeno para viajar, dito de passagem; carta de quem ficou longe
        if (!enc && M && reg && calmo && escolhas.surpresa === undefined && !escolhas.ouviu && linhas.length < 6) {
            const dela = povoado && e.dia >= (e.ultimaCarta ?? -20) + 12 && dados.arcos.find(a => a.casa && a.casa !== reg && (e.fios[a.id]?.p ?? 0) >= 1 && !presente(e, a) && !morta(e, a.quem) && !(e.levados || []).some(x => prim(x.n) === prim(a.quem)));
            if (dela && rnd() < 0.15) { escolhas.carta = true; linhas.push(`Somewhere in this reply Dilly Quick, the guild courier, brings {{user}} a letter from ${dela.quem}, who stayed in ${M.porId[dela.casa].curto}: eight lines at most, in her own voice, about small things at home. One of them is not quite true, and it shows. It asks for nothing.`); }
            else if ((e.semGancho ?? 6) >= 7 && rnd() < 0.3) { const g = W.gancho(e, reg, terr === 'estrada', M, rnd); if (g) { escolhas.ouviu = [g.id]; escolhas.gancho = true; linhas.push(`A detail of ordinary life at the edge of this scene, one or two sentences, that nobody insists on and {{user}} is free to ignore. If it could not be happening where he stands, somebody here talks about having seen it: ${g.t}`); } }
        }
    }
    if (!luta.luta && !calma && !naEstrada && !pausa && !papo && RT.horaDeVoltar(e, C.BRAVO.has(terr), rnd)) linhas.push('The quiet has lasted a while: before this reply ends, one first small sign of trouble at the edge of it, far enough away that {{user}} can follow it, get ready or leave it alone. It does not reach him in this reply.');
    if (so) linhas.push('{{user}} is out here alone, by his own choice, and stays alone for the whole reply: no person steps out, speaks, watches or shoots at him, nobody is seen or heard from afar, and he does not walk off after a sound, a light or a road. What he meets is only what he went looking for. The room left in the reply goes to that: the tracks, the wait, the ground, how the creature lives, the kill, what he does with the body, the quiet after.');
    if (luta.escolhas?.naoAchou) aoFim(`You do not find the ${luta.escolhas.naoAchou.join(' or the ')} this time: only where it was. It is not killed and gives nothing.`);
    if (so && (!luta.escolhas?.dado?.vive || luta.escolhas.dado.escapou) && !luta.escolhas?.vive) linhas.push('The last lines before the [Scene] show {{user}} still alone where the last thing he did left him, with something small in his hands or under his eyes: a blade being wiped, a track, the weather turning. No stranger, no voices, no threat in them.');
    else linhas.push((calma && pausa || manso ? 'The last lines before the [Scene] show something small and ordinary still going on: a cup, a question somebody asked him, work half done. No threat in them.' : 'The last lines before the [Scene] show something seen, said or done, still in motion, and the next move is {{user}}\'s: a fight, a price, an offer or a way out that came up in this reply is still open, not settled for him by the others.') + ' No closing reflection, no summary, no "you realize", no sentence about what the town, the night or the mystery is.');
    return { escolhas, texto: `[Director's notes, secret, for this reply only. Obey them, never quote them, never reveal or hint at more than they say.\n- ${linhas.join('\n- ')}]` };
}

/** Grava na ficha o que foi usado: cartas, pistas e surpresas não se repetem. */
export function marcar(e, x, texto = '') {
    if (x?.achei) e.achei = { ...x.achei };
    if (!x?.pergunta) RT.contar(e, x, RT.deixouMedo(texto));
    e.semSurpresa = x?.surpresa === undefined ? (e.semSurpresa ?? 0) + 1 : 0;
    e.semEncontro = x?.encontro ? 0 : (e.semEncontro ?? 2) + 1;
    if (!x) return;
    if (x.surpresa !== undefined) e.usadas = [...(e.usadas || []), x.surpresa].slice(-80);
    if (x.ouviu?.length) e.ouviu = [...new Set([...(e.ouviu || []), ...x.ouviu])].slice(-120);
    e.semGancho = x.gancho ? 0 : (e.semGancho ?? 6) + 1; if (x.carta) e.ultimaCarta = e.dia;
    e.cartas ??= {};
    for (const [nome, c] of Object.entries(x.cartas || {})) e.cartas[nome] = [...(e.cartas[nome] || []), c.i].slice(-Math.max(1, c.max));
    for (const id of x.pistas || []) if (e.fios[id]) { e.fios[id].k = (e.fios[id].k ?? 0) + 1; e.fios[id].u = 0; }
}

/** O modelo pôs mesmo a pessoa na cena? Então ela é conhecida: não é apresentada de novo, e o arco dela começa. */
export function conheceu(e, x, resposta, dados) {
    const dito = (n) => new RegExp(`\\b${esc(prim(n))}\\b`, 'i').test(String(resposta).replace(/\[Scene:[^\]]*\]/g, ''));
    const novo = (id) => { e.encontrou = [...new Set([...(e.encontrou || []), id])].slice(-80); };
    const a = x?.encontro && dados.arcos.find(a => a.id === x.encontro);
    if (a && dito(a.quem)) { novo(a.id); const s = e.fios[a.id] ??= { p: 0, n: 0, d: e.dia, v: 0, k: 0, u: 9 }; if (a.enc.p && s.p === 0 && a.estagios.length > 1) Object.assign(s, { p: 1, n: 0, d: e.dia }); s.n = Math.max(s.n, 2); }
    if (x?.morador && dito(x.morador)) novo(x.morador);
}

// ------------------------------------------------------------------ o que o modelo fica proibido de escrever

/** Frases que ele já repetiu nas últimas respostas (4 palavras ou mais, em duas respostas diferentes). */
export function repetidas(respostas) {
    const onde = new Map();
    respostas.forEach((r, i) => {
        const t = r.replace(/\*\*\[System\][^\n]*/g, ' . ').replace(/\[Scene:[^\]]*\]/g, ' . ').replace(/^\*\*[\s\S]*?\*\*$/gm, ' . ').replace(/[*_]/g, '').replace(/[“”"]/g, ' . ');
        for (const frase of t.split(/[.!?;:,\n—–]+/)) {
            const w = frase.trim().split(/\s+/);
            for (const n of [4, 5]) for (let k = 0; k + n <= w.length; k++) {
                const g = w.slice(k, k + n); if (g.some(x => /[A-Z0-9]/.test(x)) || g.filter(x => x.length > 3).length < 2) continue;
                const c = g.join(' '); if (!onde.has(c)) onde.set(c, new Set()); onde.get(c).add(i);
            }
        }
    });
    // a mesma imagem de carnificina em lutas diferentes ("the front half" de dois lobos): duas palavras bastam
    const gore = new Map();
    respostas.slice(-5).forEach((r, i) => { for (const m of r.toLowerCase().matchAll(/\b([a-z]{4,}) (hal(?:f|ves)|spines?|skulls?|throats?|ichor|ribs|guts|entrails|jaws|torso|vertebrae|gore|stump)\b/g)) if (!/^(?:your|this|that|with|from|into|their|over|through|against|about|than)$/.test(m[1])) { if (!gore.has(m[0])) gore.set(m[0], new Set()); gore.get(m[0]).add(i); } });
    const sangue = [...gore].filter(([, s]) => s.size >= 2).map(([c]) => c).slice(0, 8);
    return [...sangue, ...[...onde].filter(([, s]) => s.size >= 2).sort((a, b) => b[1].size - a[1].size || b[0].length - a[0].length).map(([c]) => c)].slice(0, 28);
}
/** Lista completa para o gerador: frases gastas, repetidas e palavras que entregariam uma trama antes da hora. */
// contra um chefe o modelo gostava de fazer subir outro monstro, maior, no fim da resposta
const MAIOR = ['omething massive', 'larger than any', 'omething larger', 'omething bigger', 'omething even', 'even larger', 'even bigger', 'rising from the depths', 'dwarfs her', 'dwarfs it'];
const ABATE = ['Skill stolen', ' killed', ' slain', ' goes still', ' go still', ' is dead', ' lies dead', ' falls dead', ' dies.', ' dies,', ' lifeless', ' stops moving', ' stops twitching', ' last breath', ' corpse', ' EXP.', ' EXP!'];
/** Pedaços da pista que o modelo não pode copiar ao pé da letra: ele tem que mostrar a coisa com as palavras dele. */
function pedacos(p) {
    const w = p.replace(/[.,;:!?"“”]/g, '').split(/\s+/); if (w.length < 7) return [];
    const r = []; for (let i = 1; i + 5 <= w.length && r.length < 4; i += 3) r.push(w.slice(i, i + 5).join(' '));
    return r;
}
/** Onde o filtro anti-repetição (DRY) recomeça a conta: no meio de "ACQUIRED" (que o modelo escreve em três pedaços: AC, QUI, RED) e nos nomes da linha de cena, que se repetem em toda
    resposta. Sem isto o modelo fugia para "SKILL ACQUIER!" e "Gaaret". Só isto: com "]" e "System" na lista, nada mais segurava as
    janelas, e ele escreveu "[System] Skill used: Web Shot (F). Failed." vinte vezes seguidas. */
export function quebras(e, base = []) {
    const nomes = [...(e.com || []), ...(e.luta ? [e.luta.id] : [])].flatMap(n => String(n).split(/\s+/)).filter(w => w.length > 2 && w.length < 20);
    return [...new Set([...base, ' AC', ...nomes])].slice(0, 40);
}
export function proibidas(e, respostas, pedido, dados, N, escolhas = null, jogador = '') {
    const dito = `${respostas.slice(-3).join('\n')}\n${pedido}`.toLowerCase(); const spoiler = [];
    for (const f of dados.fios) {
        const s = e.fios[f.id]; if (!s || !daqui(f, e.regiao)) continue;
        for (const x of f.proibe || []) if (s.p + 1 < x.ate) spoiler.push(...x.w.filter(w => !pedido.toLowerCase().includes(w.trim().replace(/\W+$/, '').toLowerCase())));
    }
    // "Elara" é o nome que todo modelo dá à primeira que aparece: o de uma companheira que mora longe e ele não conheceu fica guardado para ela
    const conhece = [...(e.com || []), ...Object.keys(e.npcs || {})].join(' ').toLowerCase();
    const longe = (dados.arcos || []).filter(a => a.casa && a.casa !== e.regiao && !a.chaves.some(k => `${dito} ${conhece}`.includes(k.toLowerCase()))).map(a => a.quem).filter(n => /^[A-Z][a-z]{4,}$/.test(n) && !/^(?:Kestrel|Linnet|Juniper)$/.test(n));   // pássaro e planta são palavras comuns
    return [...new Set([...N.gastas, ...longe, ...repetidas(respostas), ...spoiler, ...(escolhas?.vive && !escolhas.covil ? ABATE : []), ...(escolhas?.pausa ? RT.sustos(pedido) : []), ...(escolhas?.luta?.porte === 'chefe' || !escolhas?.luta && C.cacaMiuda(pedido) ? MAIOR : []), ...(escolhas?.frases || [])])].filter(x => x.length > 3 && !(/^[A-Z][a-z]+$/.test(x) && (dito.includes(x.toLowerCase()) || jogador.toLowerCase().includes(x.toLowerCase()))) && !(N.gastas.includes(x) && dito.includes(`"${x}`)));
}
