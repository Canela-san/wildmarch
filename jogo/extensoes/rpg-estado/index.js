// Ficha controlada pelo código + diretor das tramas.
//
// - Depois de cada resposta, motor.js conserta o texto (janelas quebradas, números errados, "??" fora de lugar),
//   soma EXP, sobe nível, guarda skills, itens, missões, hora e lugar. A ficha fica dentro da própria mensagem
//   (extra.rpg), então apagar, trocar ou regerar uma resposta volta a ficha junto.
// - Antes de cada resposta, a memória do lugar onde a história está (mundo.js), a ficha certa e o passo atual das tramas
//   (diretor.js) entram no fim do prompt. O lorebook do SillyTavern fica só de reserva, se esta extensão falhar.
// - A barra no topo do chat mostra a ficha; tocando nela abre tudo, com botões para gastar pontos e editar. Em luta, mostra o inimigo.
// - Embaixo da resposta fica o resultado do dado que decidiu a sua ação (dá para desligar nos Ajustes do RPG).
//
// Só funciona nas cartas que usam o lorebook do Ardenfall.

import * as M from './motor.js';
import { fraseDoItem } from './linhas.js';
import * as D from './diretor.js';
import * as MT from './mente.js';
import * as C from './combate.js';
import * as W from './mundo.js';
import { citado, genteDoMundo } from './nomes.js';
import { skillsDaVez } from './efeitos.js';
import { explica } from './atributos.js';
import { comoEsta, tempoDeCura, rankDaCura } from './cura.js';
import * as OF from './oficio.js';

const PASTA = '/scripts/extensions/third-party/rpg-estado';
const LOREBOOK = 'Ardenfall - Mundo';
const ctx = () => SillyTavern.getContext();
let tabela = {}; let tramas = null; let B = null; let N = null; let mundo = null;

/** O que ele está usando e quanto isso ajuda, e o que ele já pagou e ainda não buscou. */
function emUso(e) {
    const a = OF.arma(e), b = OF.armadura(e); const l = [a && a.q > 1 && `Weapon in use: ${a.n}`, b && `Armor in use: ${b.n} (blocks ${Math.round(b.corte * 100)}% of each blow${b.pesada ? ', heavy and loud' : ''})`, ...(e.encomendas || []).map(x => `Ordered and paid: ${x.n}${x.l ? `, ${x.l}` : ''}, ready on day ${x.d}`)].filter(Boolean);
    return l.length ? `<br><small>${l.map(esc).join('<br>')}</small>` : '';
}
function carta() { const c = ctx(); return c.groupId ? null : c.characters[c.characterId]; }
function ativo() { return !!tramas && carta()?.data?.extensions?.world === LOREBOOK && ctx().chat?.length > 0; }
const jogador = () => ctx().name1 || 'You';
const semente = () => { const m = ctx().chatMetadata; m.rpgSemente ??= Math.random().toString(36).slice(2); return m.rpgSemente; };

// ----------------------------------------------------------------- onde a ficha fica

function indiceDaFicha(ate) {
    const chat = ctx().chat;
    for (let i = Math.min(ate, chat.length) - 1; i >= 0; i--) if (!chat[i].is_user && chat[i].extra?.rpg) return i;
    return -1;
}
function fichaAntesDe(id) {
    const i = indiceDaFicha(id);
    if (i >= 0) return comRegiao(M.migrar(structuredClone(ctx().chat[i].extra.rpg)), id);
    const e = M.estadoInicial();
    // ficha escrita na persona (chat novo com personagem já pronto)
    const persona = String(ctx().powerUserSettings.persona_description ?? '');
    const o = M.lerJanela(persona);
    if (o.hpMax && o.STR !== undefined && o.STR + o.AGI > 2) { M.aplicarJanela(e, o, tabela); e.provisorio = 0; }
    return id > 0 ? daAbertura(e) : e;
}
/** Últimos lugares da história antes desta mensagem, do mais novo ao mais velho. */
const lugaresAntes = (id, n = 14) => ctx().chat.slice(Math.max(0, id - n), id).reverse().map(m => m.extra?.rpg?.lugar).filter(Boolean);
/** Jogo começado antes de o mundo ter regiões: descobre a região pelos lugares por onde a história passou. */
function comRegiao(e, id) {
    if (!e.regiao && mundo) for (const l of [e.lugar, ...lugaresAntes(id, 60)]) if ((e.regiao = W.regiaoDe(l, '', mundo))) break;
    return e;
}
/** Abertura que já traz a linha [Scene: ...]: lugar, dia, companhia e missão valem desde a primeira resposta. */
function daAbertura(e) {
    const m = ctx().chat[0]; if (!m || m.is_user || !/\[Scene:/i.test(m.mes)) return e;
    try {
        const r = M.processar(m.mes, structuredClone(e), { jogador: jogador(), tabela, msgUsuario: '', pegarSempre: false, B, N, M: mundo, semente: semente() });
        D.atualizar(r.estado, r.corpo, '', tramas, semente(), N); return r.estado;
    } catch (erro) { console.error('[rpg-estado] abertura', erro); return e; }
}
const fichaAtual = () => fichaAntesDe(ctx().chat.length);

function gravar(m, estado) {
    m.extra ??= {};
    m.extra.rpg = estado;
    const s = m.swipe_id ?? 0;
    if (Array.isArray(m.swipes)) m.swipes[s] = m.mes;
    if (m.swipe_info?.[s]) { m.swipe_info[s].extra ??= {}; m.swipe_info[s].extra.rpg = structuredClone(estado); m.swipe_info[s].extra.rpgCru = m.extra.rpgCru; if (m.extra.rpgDado) m.swipe_info[s].extra.rpgDado = m.extra.rpgDado; else delete m.swipe_info[s].extra.rpgDado; }
}

// O que o código decidiu antes da resposta (dado, pistas, cartas). Fica guardado no aparelho: se a página recarregar
// no meio da geração, a resposta que chega ainda sabe o que foi sorteado para ela.
const quantasAntes = (id) => ctx().chat.slice(0, id).filter(m => !m.is_user).length;   // identifica a resposta, com ou sem a mensagem do jogador já no chat
function guardarEscolhas(id, x) { try { localStorage.setItem('rpgEscolhas', JSON.stringify({ chat: ctx().getCurrentChatId?.(), n: quantasAntes(id), x })); } catch { /* sem espaço */ } }
function lerEscolhas(id) { try { const g = JSON.parse(localStorage.getItem('rpgEscolhas') || 'null'); return g && g.chat === ctx().getCurrentChatId?.() && g.n === quantasAntes(Number(id)) ? g.x : null; } catch { return null; } }

/** Edição feita pelo jogador (pontos, texto da ficha): vale a partir da última resposta. */
async function mudarFicha(muda) {
    const chat = ctx().chat;
    let i = indiceDaFicha(chat.length);
    const e = fichaAtual();
    const nova = muda(e) || e;
    if (i < 0) for (i = chat.length - 1; i > 0 && chat[i].is_user; i--);
    if (i < 0) return;
    chat[i].extra ??= {}; gravar(chat[i], nova);
    await ctx().saveChat();
    desenhar();
}

// ----------------------------------------------------------------- depois da resposta

function pedidoAntesDe(id) {
    const chat = ctx().chat;
    for (let i = id - 1; i >= 0; i--) if (chat[i].is_user) return M.reto(chat[i].mes); else if (i < id - 1) break;
    return '';
}

/** Nível que as últimas doze mensagens antes desta já anunciaram para o bicho. */
const visto = (id) => (b) => C.nivelVisto(b, ctx().chat.slice(Math.max(0, id - 12), id).map(m => m.mes));

/** Primeira resposta de uma história: a habilidade única que ele escolheu na abertura entra na ficha pelo código. */
function comecar(e, pedido, abertura) {
    if (e.unica || e.lugar || !abertura) return null; const u = W.unicaDaAbertura(pedido, abertura); if (u) { e.unica = u.nome; e.unicaTexto = u.texto; } return u;
}
function aoReceber(id, tipo) {
    if (!ativo() || ['impersonate', 'quiet', 'first_message'].includes(tipo)) return;
    const chat = ctx().chat; const m = chat[id];
    if (!m || m.is_user || Number(id) === 0 || !String(m.mes).trim()) return;
    m.extra ??= {};
    const emenda = ['continue', 'append', 'appendFinal'].includes(tipo) && m.extra.rpgCru && m.extra.rpgCorpo && m.mes.startsWith(m.extra.rpgCorpo);
    const cru = emenda ? m.extra.rpgCru + m.mes.slice(m.extra.rpgCorpo.length) : m.mes;
    const antes = fichaAntesDe(id);
    const pedido = pedidoAntesDe(id);
    const unica = comecar(antes, pedido, chat[0]?.mes); let r;
    try {
        const x = lerEscolhas(id); const d = x?.dado; if (d) m.extra.rpgDado = { tipo: d.tipo, res: d.res, p: d.p }; else if (!emenda) delete m.extra.rpgDado;
        if (x?.luta && !antes.luta) antes.luta = x.luta; if (x?.comeco && !antes.regiao && !antes.lugar) { antes.regiao = x.comeco; if (x.preso && !antes.condicoes.includes('Captive')) antes.condicoes.push('Captive'); }
        r = M.processar(cru, antes, { jogador: jogador(), tabela, msgUsuario: pedido, pegarSempre: /^(thief|skill plunder)/i.test(antes.unica), jaDito: (n) => chat.slice(0, id).some(x => citado(n, x.mes)), visto: visto(id), gente: GENTE, sabe: x?.sabe, oferta: x?.oferta, trocas: emenda ? m.extra.rpgTrocas : undefined, B, N, M: mundo, semente: semente(), dado: x?.dado, oficio: x?.oficio, encomenda: x?.encomenda, eu: x?.eu, mente: x?.mente, sombra: x?.sombra, sentido: x?.sentido, alvo: x?.alvo, vive: x?.vive, presas: x?.presas, sozinha: x?.sozinha, viagem: x?.viagem, berco: x?.berco, covil: x?.covil });
        D.atualizar(r.estado, r.corpo, pedido, tramas, semente(), N);
        D.marcar(r.estado, x, r.texto); D.conheceu(r.estado, x, r.corpo, tramas);
    } catch (erro) { console.error('[rpg-estado]', erro); return; }   // na dúvida, deixa a resposta como veio
    if (unica) r.texto = r.texto.split('\n').filter(l => !(/^\*\*\[System\]/.test(l) && (/\bunique skill\b/i.test(l) || l.includes(unica.nome.replace(/ \(EX\)$/, '')) && /\(EX\)|granted|equipped|bound|activated/i.test(l)))).join('\n').replace(/\n{3,}/g, '\n\n');   // a linha do código já diz
    if (unica) r.texto = r.texto.replace(/\n\s*\n/, `\n\n**[System] UNIQUE SKILL ACQUIRED! ${unica.nome}: ${unica.texto}**\n\n`);
    // o texto cru só é preciso na última mensagem (para o botão Continuar)
    for (let i = id - 1; i >= Math.max(0, id - 6); i--) if (chat[i].extra) { delete chat[i].extra.rpgCru; delete chat[i].extra.rpgCorpo; delete chat[i].extra.rpgTrocas; }
    m.extra.rpgCru = cru; m.extra.rpgCorpo = r.corpo; m.extra.rpgTrocas = r.trocas;
    m.mes = r.texto;
    gravar(m, r.estado);
    if (document.querySelector(`#chat .mes[mesid="${Number(id)}"]`)) ctx().updateMessageBlock(Number(id), m);   // sem escrita ao vivo, ela só entra na tela depois disto
    for (const n of r.niveis) toastr.success(n, 'SYSTEM', { timeOut: 9000 });
    if (r.estado.morto && !antes.morto && window.rpgDiario?.morte) window.rpgDiario.morte(Number(id));
    else if (r.estado.morto && !antes.morto) toastr.error('Seta para a direita: outra versão desta cena, com o dado jogado de novo. Para mudar de caminho, apague até a mensagem que quiser e escreva outra coisa.', 'Você morreu', { timeOut: 0, extendedTimeOut: 0, closeButton: true });
    else if (r.estado.condicoes.includes('Captive') && !antes.condicoes.includes('Captive')) toastr.warning('Dá para continuar preso e tentar fugir, ou voltar no chat e fazer diferente.', 'Você foi capturado', { timeOut: 15000, closeButton: true });
    desenhar();
}

// ----------------------------------------------------------------- antes da resposta

// Ordem no pedido, do que muda menos para o que muda mais: histórico, lore (customDepthWI), ficha, diretor, sua mensagem, dado.
// Assim o modelo só relê o fim (os nomes seguem a ordem alfabética do SillyTavern).
const ON_CHAT = 1; const SISTEMA = 0;
const injetar = (nome, txt, fundo = 1) => ctx().setExtensionPrompt(nome, txt, ON_CHAT, fundo, false, SISTEMA);   // fundo 0 com nome em 'z' = a última coisa do pedido
let GENTE = []; let idDaVez = null;   // nomes escritos no mundo, e a resposta que está sendo pedida
let daVez = null; let memoria = null; let reserva = false;   // reserva: a mundo.js falhou e o lorebook do SillyTavern assume
/** O lorebook tem os mesmos textos, mas procura no mundo inteiro: quem escolhe o que entra é a mundo.js, só com o que é daqui. */
function semLorebook(d) {
    if (!ativo() || !mundo || reserva) return;
    for (const l of Object.values(d)) if (Array.isArray(l)) { const fica = l.filter(x => x.world !== LOREBOOK); l.splice(0, l.length, ...fica); }
}

/** O que a mensagem dele acrescenta à ficha: gente citada e skills que não estavam por extenso. A ficha em si não muda com ela, e o PC a lê antes. */
/** O SillyTavern grava a abertura do cartão com "\r\n"; o resto do jogo lê linha por linha. */
function limparQuebras() {
    const so = (t) => typeof t === 'string' ? t.replace(/\r\n?/g, '\n') : t;
    for (const m of ctx().chat || []) if (typeof m.mes === 'string' && m.mes.includes('\r')) { m.mes = so(m.mes); if (Array.isArray(m.swipes)) m.swipes = m.swipes.map(so); }
}
function blocoPedido(e, ultima, pedido) {
    if (!pedido) return ''; const ja = skillsDaVez(e, '', ultima, tabela).inteiras; const quer = skillsDaVez(e, pedido, ultima, tabela).inteiras.filter(s => !ja.includes(s)).slice(0, 5);
    const gente = Object.entries(e.npcs).filter(([n]) => !morreu(e, n) && !e.com.some(c => M.mesmaPessoa(c, n)) && !citado(n, ultima) && citado(n, pedido)).slice(0, 2);
    const l = [...gente.map(([n, x]) => `${n}: ${x.linhas.join(' | ')}`), ...quer.map(s => `- ${M.textoSkill(s, tabela)}`)]; return l.length ? `[More from the sheet]\n${l.join('\n')}` : '';
}
const morreu = (e, n) => (e.mortos || []).some(x => M.mesmaPessoa(x.n, n));   // a ficha de quem morreu não vai mais no pedido
function blocoFicha(e, texto, pedido = '') {
    const { inteiras: recentes, nomes: outras } = skillsDaVez(e, pedido, texto, tabela);
    const gente = Object.entries(e.npcs).filter(([n]) => !morreu(e, n) && (e.com.some(c => M.mesmaPessoa(c, n)) || citado(n, texto))).slice(0, 4);
    const abertas = e.missoes.filter(q => !q.feita);
    return [
        '[GAME STATE, kept by the game engine and always right. The player sees it on screen: use it, never print it.',
        `{{user}}: Lv ${e.lv}, EXP ${e.exp}/${M.precisa(e.lv)}, HP ${e.hp}/${e.hpMax}, MP ${e.mp}/${e.mpMax}, ${M.STATS.map(s => `${s} ${e[s]}`).join(', ')}, class ${e.classe}.`,
        e.unica && `Unique Skill: ${e.unica}${e.unicaTexto ? ': ' + e.unicaTexto : ''}`,
        /thief|steal/i.test(e.unica || '') && 'Stealing is automatic: right after a kill write **[System] Skill stolen: NAME (rank).** and go on with the story. Never ask whether to steal.',
        e.morto && '{{user}} IS DEAD. Only what happens to the body and to the others can be told, unless the player rewinds or says otherwise.',
        `Carries: ${e.itens.join(', ') || 'nothing'}. Money: ${M.dinheiro(e.cobre)}. Titles: ${e.titulos.join(', ') || 'none'}.${e.condicoes.length ? ` Conditions: ${e.condicoes.map(c => comoEsta(e, c)).join(', ')}.` : ''}`,
        `Now: Day ${e.dia}, ${e.hora}${e.lugar ? `, ${e.lugar}` : ''}. With {{user}}: ${[...e.com, ...(e.vagos || [])].join(', ') || 'nobody'}.${e.semNome?.length ? ` {{user}} does not know the name ${e.semNome.join(' or ')} yet: nobody has said it.` : ''}`,
        e.mortos?.length && `Dead, and they stay dead: ${e.mortos.slice(-6).map(x => x.n).join(', ')}.`,
        abertas.length && `Open quests: ${abertas.map(q => { const d = [q.obj, q.paga && `pays ${M.dinheiro(q.paga)}`].filter(Boolean).join('; '); return q.nome + (d ? ` (${d})` : ''); }).join('; ')}.`,
        e.missoes.some(q => q.deve) && `Done but not yet paid: ${e.missoes.filter(q => q.deve).map(q => `${q.nome} (${M.dinheiro(q.paga)} owed)`).join('; ')}.`,
        ...gente.map(([n, x]) => `${n}: ${x.linhas.join(' | ')}`),
        `Skills${e.skills.length ? ':' : ': none yet'}`,
        ...recentes.map(s => `- ${M.textoSkill(s, tabela)}`),
        outras.length && `- also has, usable any time: ${outras.map(s => `${s.nome} (${s.rank})`).join(', ')}`,
    ].filter(Boolean).join('\n') + ']';
}

function antesDeGerar(tipo, _op, ensaio) {
    if (!ativo() || tipo === 'quiet' || tipo === 'impersonate') { memoria = null; injetar('d_rpg_0lore', ''); injetar('d_rpg_1ficha', ''); injetar('d_rpg_1pedido', ''); injetar('d_rpg_2diretor', ''); injetar('z_rpg_dado', '', 0); daVez = null; idDaVez = null; return; }
    const chat = ctx().chat; const fim = chat.length - 1;
    const refaz = (tipo === 'swipe' || tipo === 'regenerate') && !chat[fim].is_user;
    if (tipo === 'continue' && !ensaio && chat[fim].extra?.rpgCorpo) {   // continua o texto, não a linha de cena
        chat[fim].mes = chat[fim].extra.rpgCorpo;
    }
    limparQuebras(); const id = refaz || tipo === 'continue' ? fim : chat.length; if (!ensaio) idDaVez = id;
    const e = fichaAntesDe(id);
    // no ensaio (a leitura antecipada), o que está só digitado, como uma ideia da lâmpada ainda não enviada, não conta
    const digitado = !ensaio && (!tipo || tipo === 'normal') ? String($('#send_textarea').val() ?? '') : '';
    const pedido = M.reto(digitado || (chat[id - 1]?.is_user && !chat[id - 1].extra?.rpgMarca ? chat[id - 1].mes : ''));
    M.distribuir(e, pedido);
    const ultima = chat.slice(0, id).findLast(m => !m.is_user)?.mes ?? '';
    comecar(e, pedido, ultima);
    const penultima = chat.slice(0, id).filter(m => !m.is_user).at(-2)?.mes ?? '';
    let onde = { reg: e.regiao || '', povoado: '', viagem: null }; let conv = null;
    try {
        const feito = tipo === 'continue' ? lerEscolhas(id) || {} : null;   // continuar a resposta: a mesma viagem e a mesma pessoa nova
        onde = W.contexto(e, { pedido: ensaio ? '' : pedido, ultima, lugares: lugaresAntes(id), M: mundo, semente: semente(), viagem: feito ? feito.viagem ?? null : undefined });
        if (feito) conv = { nome: feito.morador || tramas.arcos.find(a => a.id === feito.encontro)?.quem || '' };
        if (!ensaio && tipo !== 'continue') conv = D.convidado(e, { pedido, dados: tramas, M: mundo, ...onde, rnd: Math.random });
        memoria = W.lore(e, { pedido: ensaio ? '' : pedido, ultima, penultima, M: mundo, ...onde, nome: conv?.nome }); reserva = false;
    } catch (erro) { console.error('[rpg-estado] mundo', erro); memoria = null; reserva = true; }
    // da ficha para trás nada depende da mensagem dele: é o que a leitura antecipada adianta
    const nomes = (t) => ctx().substituteParams?.(t || '') ?? (t || ''); injetar('d_rpg_0lore', nomes(memoria?.base)); injetar('d_rpg_1ficha', blocoFicha(e, ultima));
    if (!ensaio) injetar('d_rpg_1pedido', nomes([memoria?.extra, blocoPedido(e, ultima, pedido)].filter(Boolean).join('\n')));
    if (ensaio) { if (chat[fim]?.extra?.rpgMarca) { injetar('d_rpg_1pedido', ''); injetar('d_rpg_2diretor', ''); injetar('z_rpg_dado', '', 0); } return; }   // leitura antecipada: a nota e o dado só existem depois da sua mensagem
    if (tipo === 'continue') { injetar('z_rpg_dado', nomes(['[The last reply goes on from where it stops, in this same scene: several more paragraphs, something new is done or said. No summing up, no epilogue. Then the [Scene: ...] line.]', lerEscolhas(id)?.fim].filter(Boolean).join('\n')), 0); return; }   // a mesma cena: a nota e o dado são os mesmos
    const nota = D.notas(e, { pedido, ultima, visto: visto(id), dados: tramas, semente: semente(), rnd: Math.random, tabela, B, N, M: mundo, ...onde, conv, conhecidos: W.apelidos(pedido, onde.reg, onde.povoado, mundo) });
    if (!e.lugar && !e.regiao && onde.reg) { nota.escolhas.comeco = onde.reg; nota.escolhas.berco = W.berco(onde); if (/\b(?:chained|shackled|caged|captive|prisoner|in a cell)\b/i.test(onde.comeco || '')) nota.escolhas.preso = true; }   // história nova: a região fica valendo mesmo se o modelo não disser o nome do lugar
    guardarEscolhas(id, nota.escolhas);
    injetar('d_rpg_2diretor', nota.texto); daVez = nota.escolhas;
    injetar('z_rpg_dado', ctx().substituteParams?.(nota.escolhas?.fim || '') ?? nota.escolhas?.fim ?? '', 0);
}

// ----------------------------------------------------------------- barra e painel

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const barra = (tipo, v, max) => `<span class="rh-b rh-${tipo}"><i style="width:${Math.max(0, Math.min(100, max ? v / max * 100 : 0))}%"></i><em>${tipo.toUpperCase()} ${v}/${max}</em></span>`;
let aberto = false; let editando = false;
const ajuste = (nome) => ctx().extensionSettings?.rpgAjustes?.[nome] !== false;

/** Botão que escreve uma frase na caixa de mensagem. Quem envia é ele. */
const escreve = (rotulo, frase) => `<button type="button" class="rh-usar" data-frase="${esc(frase)}" title="Escreve isto na sua mensagem">${rotulo}</button>`;
/** O risco de enfrentar este inimigo de peito aberto, sem plano: a mesma conta do dado. */
const RISCO = [[0.66, 'luta fácil', 0], [0.5, 'luta parelha', 1], [0.32, 'perigoso', 2], [0.15, 'muito perigoso', 3], [0, 'mortal', 4]];
/** O inimigo ainda está no fim da última resposta? Bicho que fugiu lá no começo da cena não é uma luta esperando por ele. */
function emCena(id) {
    const fim = String(ctx().chat.findLast(m => !m.is_user)?.mes || '').replace(/\[Scene:[^\]]*\]/g, '').slice(-1500); const nome = String(id).toLowerCase().split(' ').at(-1);
    return fim.toLowerCase().includes(nome) || C.achar(fim, B).some(x => x.b.nome === id);
}
/** Quanto tempo a condição ainda dura, em palavras. */
function passaQuando(e, c) {
    if (c === 'Captive') return 'até escapar'; if (/^Wanted in /.test(c)) return 'até limpar o nome';
    const f = (e.feridas || []).find(f => f.n === c); if (f && tempoDeCura(f, rankDaCura(e), e.dia)) return `a Regeneration está fechando: ${Math.round((f.c || 0) * 100)}%`; return !f || f.fix ? 'não passa sozinha' : f.leve ? 'passa até o dia seguinte' : `passa no dia ${f.ate}, ou com um curandeiro`;
}
/** O que pesa nele agora, à vista na barra: preso, procurado, ferido, doente. */
function males(e) {
    const oculto = e.oculto ? ` <span class="rh-males"><i title="Ninguém aqui sabe onde você está: o próximo golpe pega de surpresa, e fugir fica mais fácil. Acaba quando você ataca, é visto ou o tempo passa."><b class="fa-solid fa-eye-slash"></b> escondido</i></span>` : '';
    const l = e.condicoes || []; if (!l.length) return oculto;
    const grave = (c) => c === 'Captive' || /^Wanted in /.test(c) || !!(e.feridas || []).find(f => f.n === c && f.fix); const ord = [...l].sort((a, b) => grave(b) - grave(a));
    return `${oculto} <span class="rh-males">${ord.slice(0, 3).map(c => `<i class="${grave(c) ? 'rh-grave' : ''}" title="${esc(passaQuando(e, c))}">${esc(c)}</i>`).join('')}${ord.length > 3 ? `<i>+${ord.length - 3}</i>` : ''}</span>`;
}
function linhaDaLuta(e) {
    const l = e.luta; if (!l || e.morto || !emCena(l.id)) return ''; const [, texto, n] = RISCO.find(([p]) => C.chance(e, l, '') >= p); const [a, z] = C.golpeNoJogador(e, tabela, l);
    const ef = (l.ef || []).map(x => x.t).filter(Boolean).join(', ');
    return `<span class="rh-luta rh-risco${n}"><i class="fa-solid fa-khanda"></i> <b>${esc(l.id)}</b> Lv ${l.lv}, rank ${C.rankDoNivel(l.lv)}${l.raro ? ` <b class="fa-solid fa-star" title="${esc(l.raro)}: só este tem, no mundo inteiro"></b>` : ''} <em>${texto}</em> <small>${z >= e.hp ? 'um golpe pode matar' : `um golpe tira de ${a} a ${z} HP`}${ef ? `; nele: ${esc(ef)}` : ''}</small></span>`;
}
/** O inimigo em cena para as ideias: o da luta, ou a criatura que apareceu no fim da última resposta. */
function alvo() {
    const e = fichaAtual(); const ult = ctx().chat.findLast(m => !m.is_user)?.mes || ''; if (!B) return null;
    const naLuta = e.luta && emCena(e.luta.id); const b = naLuta ? B.porNome.get(e.luta.id) : C.achar(ult.slice(-1500), B).map(x => x.b).find(b => b.corpo !== 'humano' && !(e.abatidos?.ids || []).includes(b.nome)); const nome = naLuta ? e.luta.id : b?.nome;
    if (!nome || b?.miudo || B.miudos.some(x => x.nome === nome)) return null;
    const k = b?.chaves?.length && b.chaves.every(c => /^[A-Z]/.test(c)) ? b.chaves[0] : '';
    return { nome, humano: b?.corpo === 'humano', proprio: !!k, chama: k && nome.replace(/^The /, '') === k ? `the ${k}` : k };
}

// O dado que decidiu a ação, embaixo da resposta. Só na tela: o texto da mensagem não muda.
const FEZ = { luta: 'Luta', fuga: 'Fuga', furtivo: 'Às escondidas', arriscado: 'Risco', conversa: 'Conversa' };
const SAIU = { otimo: 'saiu melhor que o plano', bom: 'deu certo', misto: 'deu certo em parte', ruim: 'deu errado' };
function mostrarDados() {
    const liga = ajuste('dados'); const chat = ctx().chat || [];
    document.querySelectorAll('#chat .mes').forEach(el => {
        const d = liga && chat[Number(el.getAttribute('mesid'))]?.extra?.rpgDado; let x = el.querySelector('.rh-dado');
        if (!d || !FEZ[d.tipo] || !SAIU[d.res]) { x?.remove(); return; }
        if (!x) { x = document.createElement('div'); el.querySelector('.mes_text')?.after(x); }
        x.className = `rh-dado rh-dado-${d.res}`; x.innerHTML = `<i class="fa-solid fa-dice-d20"></i> ${FEZ[d.tipo]}: ${d.p}% de chance, ${SAIU[d.res]}`;
    });
}
let relogioDado = null; const agendarDados = () => { clearTimeout(relogioDado); relogioDado = setTimeout(mostrarDados, 200); };

function htmlPainel(e) {
    if (editando) {
        return `<textarea class="text_pole rh-texto" rows="16">${esc(M.paraTexto(e, tabela))}</textarea>
            <small>Mude só o que quiser corrigir. O número depois do rank é o progresso até o próximo.</small>
            <div class="rh-botoes"><div class="menu_button" data-a="salvar">Salvar</div><div class="menu_button" data-a="cancelar">Cancelar</div></div>`;
    }
    const pct = (s) => { const m = M.metaDoRank(s); return m ? s.prog / m * 100 : 100; };
    const skill = (s) => {
        const m = M.metaDoRank(s); const prox = m ? M.RANKS[M.RANKS.indexOf(s.rank) + 1] : null; const t = tabela[s.nome];
        return `<details class="rh-skill"><summary><b>${esc(s.nome)}</b> <span class="rh-rank rh-r-${s.rank.replace('+', 'p')}">${s.rank}</span>
            <span class="rh-prog"><i style="width:${pct(s)}%"></i></span><small>${m ? `${s.prog}/${m}` : 'MAX'}</small></summary>
            <p>${esc(M.efeito(s, tabela) || 'No description yet.')}</p>
            ${t?.uso ? `<p><b>Ideas:</b> ${esc(t.uso)}</p>` : ''}
            ${prox && t ? `<p><b>Rank ${prox}:</b> ${esc(M.efeito(s, tabela, prox))}</p>` : ''}
            ${t?.funde ? `<p><b>Fusion:</b> ${esc(t.funde)}</p>` : ''}
            ${/passive/.test(t?.tipo || '') ? '' : escreve('Usar', `I use ${s.nome}`)}</details>`;
    };
    const abertas = e.missoes.filter(q => !q.feita); const feitas = e.missoes.filter(q => q.feita);
    return `
        <div class="rh-stats">${M.STATS.map(s => `<span><b>${s}</b> ${e[s]}${e.pontos ? `<button type="button" data-stat="${s}" title="Gastar 1 ponto">+</button>` : ''} <small>${explica(e, s)}</small></span>`).join('')}
            ${e.pontos ? `<span class="rh-pontos">${e.pontos} ponto(s) para gastar</span>` : ''}</div>
        <h5>Unique Skill</h5><p>${e.unica ? `<b>${esc(e.unica)}</b>: ${esc(e.unicaTexto)}` : 'Not chosen yet.'}</p>
        <h5>Skills (${e.skills.length})</h5>${[...e.skills].sort((a, b) => M.RANKS.indexOf(b.rank) - M.RANKS.indexOf(a.rank)).map(skill).join('') || '<p>None yet.</p>'}
        <h5>Quests</h5>${abertas.map(q => `<p>❖ <b>${esc(q.nome)}</b>${q.obj || q.paga ? `<br><small>${esc([q.obj, q.paga && `Reward: ${M.dinheiro(q.paga)}`].filter(Boolean).join(' · '))}</small>` : ''}</p>`).join('') || '<p>None.</p>'}
        ${feitas.length ? `<p><small>Done: ${feitas.map(q => esc(q.nome)).join(', ')}</small></p>` : ''}
        ${mapa(e)}
        <h5>Bag</h5><p>${e.itens.map(i => (M.ROUPA.test(i) ? `<span class="rh-roupa">${esc(i)}</span>` : escreve(esc(i), fraseDoItem(i)))).join(' ') || 'Empty'}<br>${esc(M.dinheiro(e.cobre))}${emUso(e)}</p>
        <p><b>Titles:</b> ${esc(e.titulos.join(', ') || 'none')}${e.condicoes.length ? `<br><b>Conditions:</b> ${e.condicoes.map(c => `${esc(c)} <small>(${esc(passaQuando(e, c))})</small>`).join(', ')}` : ''}${e.dose ? `<br><b>In your blood:</b> ${esc(e.dose.s)} <small>(${e.dose.f} more)</small>` : ''}${e.mentes?.length ? `<br><b>Minds you hold:</b> ${e.mentes.map(x => `${esc(x.n)}, ${esc(MT.ARTES[x.a]?.n || x.a)} (${x.r}${x.ate === undefined ? '' : `, until day ${x.ate}`}) <small>${esc(x.q)}</small>`).join('; ')}` : ''}${e.luta ? `<br><b>Fighting:</b> ${esc(e.luta.id)} (Lv ${e.luta.lv})${e.luta.ef?.length ? ': ' + esc(e.luta.ef.map(x => `${x.t}${x.s === 'what is at hand' ? '' : ` (${x.s})`}`).join(', ')) : ''}` : ''}</p>
        <div class="rh-botoes"><div class="menu_button" data-a="editar">Editar ficha</div><div class="menu_button" data-a="fechar">Fechar</div></div>`;
}

/** Onde ele está, as estradas que saem dali e os motivos para viajar que ele já ouviu. */
/** Botão do mapa: escreve a viagem na caixa de mensagem. Quem envia é ele. */
const estrada = (rotulo, frase) => `<button type="button" class="rh-estrada" data-frase="${esc(frase)}" title="Escreve isto na sua mensagem">${rotulo}</button>`;
function mapa(e) {
    const nome = (id) => { const x = mundo.porId[id]; return /^the /.test(x.curto) ? `${x.capital}, ${x.curto}` : x.curto; };   // "the north" sozinho não diz nada
    const r = mundo?.porId[e.regiao]; if (!r) return '';
    const ouviu = (e.ouviu || []).filter(i => i.startsWith('g:')).slice(-5).reverse().map(i => { const [, de, n] = i.split(':'); const g = mundo.porId[de]?.ganchos[n]; return g && `<p>➳ <b>${esc(nome(g.para))}</b><br><small>${esc(g.t)}</small></p>`; }).filter(Boolean);
    const foi = Object.entries(e.visitou || {}).map(([c, d]) => `${c} (day ${d})`).join(', ');
    return `<h5>Map</h5><p><b>${esc(r.nome)}</b>${e.viagem ? `<br>On the way to ${esc(e.viagem.povoado || mundo.porId[e.viagem.para]?.curto)}, about ${e.viagem.falta} more day(s).` : ''}</p>
        ${e.viagem ? `<div class="rh-estradas">${estrada('Keep going', W.fraseSegue(e, mundo))}${estrada('Skip to the arrival', W.frasePula(e, mundo))}</div>` : ''}
        ${e.regiao === 'estradas' || e.morto || e.condicoes.includes('Captive') ? '' : `<div class="rh-estradas">${W.saidas(e.regiao, mundo).map(s => estrada(`<b>${esc(nome(s.para))}</b> ${s.dias} days, ${esc(s.nome)}`, W.fraseViagem(s.para, s.nome, mundo))).join('')}</div>`}${foi ? `<p><small>Been to: ${esc(foi)}</small></p>` : ''}
        ${ouviu.length ? `<details class="rh-skill"><summary><b>Heard on the way</b></summary>${ouviu.join('')}</details>` : ''}`;
}

function desenhar() {
    let hud = document.getElementById('rpg-hud');
    if (!ativo()) { hud?.remove(); return; }
    if (!hud) {
        hud = document.createElement('div'); hud.id = 'rpg-hud';
        document.getElementById('chat').before(hud);
        hud.addEventListener('click', clicar);
    }
    const e = fichaAtual();
    const seta = aberto ? '▴' : '▾';
    hud.innerHTML = `<div class="rh-barra" data-a="abrir"><b>Lv ${e.lv}</b>${barra('hp', e.hp, e.hpMax)}${barra('mp', e.mp, e.mpMax)}${barra('exp', e.exp, M.precisa(e.lv))}
        <span class="rh-onde">Day ${e.dia}, ${esc(e.hora)}${e.lugar ? ' · ' + esc(e.lugar) : ''}${males(e)}</span>${e.pontos ? `<span class="rh-aviso">+${e.pontos}</span>` : ''}${window.rpgDiario ? '<button type="button" class="rh-diario" data-a="diario" title="Diário" aria-label="Abrir o diário"><i class="fa-solid fa-book-open"></i></button>' : ''}<span class="rh-seta">${seta}</span>${linhaDaLuta(e)}</div>
        ${aberto ? `<div class="rh-painel">${htmlPainel(e)}</div>` : ''}`;
}

async function clicar(ev) {
    const st = ev.target.closest('[data-stat]');
    if (st) { await mudarFicha(e => { if (e.pontos > 0) { e[st.dataset.stat]++; e.pontos--; } }); return; }
    const fr = ev.target.closest('[data-frase]')?.dataset.frase;
    if (fr) {
        const t = document.getElementById('send_textarea'); const ja = t.value.trim(); t.value = ja && !ja.includes(fr) ? `${ja} ${fr}` : fr; t.dispatchEvent(new Event('input', { bubbles: true }));
        aberto = false; desenhar(); t.focus(); return;
    }
    const a = ev.target.closest('[data-a]')?.dataset.a;
    if (!a || (a === 'abrir' && ev.target.closest('.rh-painel'))) return;
    if (a === 'diario') { window.rpgDiario?.abrir(); return; }
    if (a === 'abrir') { aberto = !aberto; editando = false; }
    if (a === 'fechar') aberto = false;
    if (a === 'editar') editando = true;
    if (a === 'cancelar') editando = false;
    if (a === 'salvar') {
        const txt = document.querySelector('#rpg-hud .rh-texto').value; editando = false;
        await mudarFicha(e => M.deTexto(txt, e, tabela)); toastr.success('Ficha salva.', 'SYSTEM'); return;
    }
    desenhar();
}

// O jogador editou à mão a última resposta: a linha de cena editada passa a valer.
function aoEditar(id) {
    if (!ativo()) return;
    const m = ctx().chat[id]; if (!m || m.is_user || !m.extra?.rpg) return;
    const linha = m.mes.match(/\[Scene:[^\]]+\]/g)?.at(-1);
    if (linha) {
        const e = m.extra.rpg; const p = linha.slice(7, -1).split('|').map(s => s.trim());
        const d = p[0]?.match(/Day (\d+),?\s*(.*)/i); if (d) { e.dia = +d[1]; e.hora = M.lerHora(d[2]) || e.hora; }
        if (p[1]) { e.lugar = p[1]; e.regiao = W.regiaoDe(p[1], e.regiao || '', mundo); }
        for (const c of p.slice(2)) {
            let x; if ((x = c.match(/^With:\s*(.*)$/i))) e.com = M.comDoTexto(x[1], e);
            if ((x = c.match(/^HP (\d+)/i))) e.hp = Math.min(+x[1], e.hpMax);
            if ((x = c.match(/^MP (\d+)/i))) e.mp = Math.min(+x[1], e.mpMax);
        }
        gravar(m, e);
    }
    delete m.extra.rpgCru; delete m.extra.rpgCorpo;
    desenhar();
}

jQuery(async () => {
    const ler = async (f) => (await fetch(`${PASTA}/${f}`, { cache: 'no-cache' })).json();
    [tabela, tramas, N, B] = [await ler('skills.json'), D.preparar(await ler('tramas.json')), await ler('narracao.json'), C.preparar(await ler('bestiario.json'))]; mundo = W.preparar(await ler('mundo.json')); C.usarSkills(tabela);
    const { eventSource, eventTypes: T } = ctx();
    eventSource.on(T.GENERATION_AFTER_COMMANDS, antesDeGerar);
    if (T.WORLDINFO_ENTRIES_LOADED) eventSource.on(T.WORLDINFO_ENTRIES_LOADED, semLorebook);
    GENTE = genteDoMundo(mundo, tramas.arcos);
    // os nomes do mundo que estão neste pedido: os outros, se aparecerem na resposta, são coincidência do modelo
    if (T.GENERATE_AFTER_DATA) eventSource.on(T.GENERATE_AFTER_DATA, (d, ensaio) => {
        if (ensaio || idDaVez === null || !ativo()) return; const p = typeof d?.prompt === 'string' ? d.prompt : JSON.stringify(d?.prompt ?? ''); if (p.length < 500) return;
        guardarEscolhas(idDaVez, { ...(lerEscolhas(idDaVez) || {}), sabe: GENTE.filter(n => citado(n, p)) });
    });
    // primeiro da fila: as outras extensões (imagens, janelas, compactação) já recebem o texto consertado
    eventSource.makeFirst(T.MESSAGE_RECEIVED, aoReceber);
    eventSource.on(T.MESSAGE_SWIPED, (id) => { const m = ctx().chat[id]; if (ativo() && m && m.swipes?.[m.swipe_id] && !m.extra?.rpg) aoReceber(id, 'swipe'); setTimeout(desenhar, 50); });
    eventSource.on(T.MESSAGE_EDITED, aoEditar);
    eventSource.on(T.CHAT_CHANGED, limparQuebras);
    for (const ev of ['CHAT_CHANGED', 'MESSAGE_DELETED']) eventSource.on(T[ev], () => setTimeout(desenhar, 100));
    for (const ev of ['CHAT_CHANGED', 'CHARACTER_MESSAGE_RENDERED', 'MESSAGE_SWIPED', 'MESSAGE_UPDATED', 'MESSAGE_DELETED', 'MORE_MESSAGES_LOADED']) if (T[ev]) eventSource.on(T[ev], agendarDados);
    window.rpgEstado = { fichaAtual, blocoFicha, tabela, antesDeGerar, mundo, memoria: () => memoria, alvo, desenhar, mostrarDados, rankDoNivel: C.rankDoNivel,
        /** Nome do bestiário que este texto cita, ou null. */
        bicho: (t) => C.achar(t, B)[0]?.b.nome || C.acharMiudo(t, B)?.nome || null,
        /** Frases que o gerador não pode escrever nesta resposta (usado pela rpg-segundoplano). */
        /** Onde o filtro anti-repetição do gerador recomeça a contar: janelas do Sistema e nomes de quem está na cena. */
        quebras: (base) => (ativo() ? D.quebras(fichaAtual(), base) : base),
        proibidas() {
            if (!ativo()) return [];
            const chat = ctx().chat; const resp = chat.filter(m => !m.is_user && !m.extra?.type).slice(-8).map(m => m.mes);
            return D.proibidas(fichaAtual(), resp, chat.findLast(m => m.is_user)?.mes || '', tramas, N, daVez, ctx().name1 || '');
        } };   // para as outras extensões e para depurar
    desenhar();
});
