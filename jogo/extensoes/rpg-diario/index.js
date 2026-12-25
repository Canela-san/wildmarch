// Diário do jogo: a história até aqui, quem ele conheceu, o que enfrentou, as imagens que viu e a volta no tempo.
// Mais três ajudas na tela: o botão de ideias (a lâmpada), o cartão "onde paramos" e o aviso de morte com as saídas.
//
// Só a lâmpada usa o modelo, e só quando ele está parado (sugestoes.js). Voltar no tempo abre uma cópia da história até aquele ponto (o
// "branch" do SillyTavern); a história de agora continua salva e aparece na lista. A ficha fica dentro de cada mensagem e volta sozinha,
// e o resumo volta junto (rpg-ajustes/conciliar).

import * as D from './dados.js';
import * as I from './sugestoes.js';

const LOREBOOK = 'Ardenfall - Mundo';
const ctx = () => SillyTavern.getContext();
const ajuste = (nome) => ctx().extensionSettings?.rpgAjustes?.[nome] !== false;
const carta = () => { const c = ctx(); return c.groupId ? null : c.characters?.[c.characterId]; };
const ativo = () => carta()?.data?.extensions?.world === LOREBOOK && ctx().chat?.length > 0;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ocupado = () => !!document.body.dataset.generating;
const cena = (x) => [x.dia && `Day ${x.dia}`, x.hora, x.lugar].filter(Boolean).join(', ');
const cronica = () => String(document.getElementById('memory_contents')?.value ?? '').trim();

/** Escreve na caixa de mensagem. Quem envia é ele. */
function escrever(t, troca = false) {
    const c = document.getElementById('send_textarea'); const ja = c.value.trim(); c.value = ja && !troca && !ja.includes(t) ? `${ja} ${t}` : t;
    c.dispatchEvent(new Event('input', { bubbles: true })); c.focus();
}

// ----------------------------------------------------------------- as páginas

/** A crônica é texto simples com **datas** em negrito e tópicos com "-". */
function textoDaCronica(t) {
    let lista = false; const s = [];
    for (const l of esc(t).split('\n')) {
        const x = l.trim().replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'); const topico = x.match(/^[-•*]\s+(.*)/);
        if (topico && !lista) { s.push('<ul>'); lista = true; } if (!topico && lista) { s.push('</ul>'); lista = false; }
        if (topico) s.push(`<li>${topico[1]}</li>`); else if (/^#+\s/.test(x)) s.push(`<h4>${x.replace(/^#+\s*/, '')}</h4>`); else if (x) s.push(`<p>${x}</p>`);
    }
    if (lista) s.push('</ul>'); return s.join('');
}
const decisao = (x) => `<button type="button" class="rd-decisao" data-i="${x.i}"><small>${esc(cena(x) || 'O começo')}${x.lv ? ` <span>Lv ${x.lv}, HP ${x.hp}/${x.hpMax}</span>` : ''}</small>${esc(x.texto)}</button>`;

const PAGINAS = {
    historia: ['História', () => {
        const r = D.recapitular(ctx().chat, ''); const t = cronica(); const cam = D.caminho(ctx().chat).slice(0, 6);
        return `<p class="rd-agora"><b>${esc(cena(r) || 'A história ainda vai começar')}</b>${r.com.length ? `<br>Com você: ${esc(r.com.join(', '))}` : ''}</p>
            ${r.missoes.length ? `<h3>Em aberto</h3>${r.missoes.map(q => `<p><b>${esc(q.nome)}</b>${q.obj ? `<br>${esc(q.obj)}` : ''}</p>`).join('')}` : ''}
            ${t ? `<h3>Até aqui</h3><div class="rd-cronica">${textoDaCronica(t)}</div>` : '<p class="rd-nota">O resumo da história aparece aqui depois de umas 12 trocas de mensagem.</p>'}
            ${cam.length ? `<h3>Suas últimas decisões</h3>${cam.map(x => `<p class="rd-feito"><small>${esc(cena(x) || 'O começo')}</small><br>${esc(x.texto)}</p>`).join('')}` : ''}`;
    }],
    pessoas: ['Pessoas', () => {
        const l = D.pessoas(ctx().chat); if (!l.length) return '<p class="rd-nota">Quem cruzar o seu caminho aparece aqui.</p>';
        return `<div class="rd-cartas">${l.map(p => { const g = window.rpgImagens?.retrato(p.nome); return `<article class="rd-carta${p.morto ? ' rd-de-luto' : ''}">${g ? `<img src="${esc(window.rpgImagens.pequena(g))}" alt="" loading="lazy" data-img="${esc(g.id)}">` : `<div class="rd-sem"><i class="fa-solid fa-user"></i></div>`}
            <div><h4>${esc(p.nome)}${p.morto ? ' <span class="rd-selo rd-luto">morreu</span>' : p.junto ? ' <span class="rd-selo">com você</span>' : ''}</h4>
            <small>${p.morto ? `Morreu: ${esc(cena({ dia: p.morto.d, lugar: p.morto.l }))}` : p.junto ? `Desde ${esc(cena(p.desde))}` : `Visto pela última vez: ${esc(cena(p.visto))}`}. ${p.cenas} ${p.cenas === 1 ? 'cena' : 'cenas'}.</small>
            ${p.como ? `<p>${esc(p.como)}</p>` : ''}${p.linhas.length ? `<details><summary>O que o System mostrou</summary><p>${p.linhas.map(esc).join('<br>')}</p></details>` : ''}
            <button type="button" class="rd-ir" data-ver="${p.desde.i}">Ler o primeiro encontro</button></div></article>`; }).join('')}</div>`;
    }],
    criaturas: ['Criaturas', () => {
        const l = D.criaturas(ctx().chat, window.rpgEstado?.bicho); if (!l.length) return '<p class="rd-nota">As criaturas que você encontrar aparecem aqui, com as skills que dá para roubar.</p>';
        const minhas = new Set((window.rpgEstado?.fichaAtual()?.skills || []).map(s => s.nome)); const mortes = l.reduce((n, c) => n + c.mortes, 0);
        return `<p class="rd-nota">${l.length} ${l.length === 1 ? 'tipo encontrado' : 'tipos encontrados'}, ${mortes} ${mortes === 1 ? 'morte' : 'mortes'}. Skill marcada já é sua.</p><div class="rd-cartas">${l.map(c => { const g = window.rpgImagens?.criatura(c.nome); const sk = Object.entries(c.skills);
            return `<article class="rd-carta">${g ? `<img src="${esc(window.rpgImagens.pequena(g))}" alt="" loading="lazy" data-img="${esc(g.id)}">` : '<div class="rd-sem"><i class="fa-solid fa-paw"></i></div>'}
            <div><h4>${esc(c.nome)}</h4><small>${c.lvMax ? `Lv ${c.lvMin === c.lvMax ? c.lvMax : `${c.lvMin} a ${c.lvMax}`}, rank ${window.rpgEstado?.rankDoNivel(c.lvMax) || '?'}. ` : ''}${c.mortes ? `${c.mortes} ${c.mortes === 1 ? 'morto' : 'mortos'}.` : 'Nenhum morto ainda.'}</small>
            ${sk.length ? `<p>${sk.map(([n, r]) => `<span class="rd-skill${minhas.has(n) ? ' rd-minha' : ''}">${minhas.has(n) ? '<i class="fa-solid fa-check"></i> ' : ''}${esc(n)} ${esc(r)}</span>`).join(' ')}</p>` : ''}</div></article>`; }).join('')}</div>`;
    }],
    imagens: ['Imagens', () => {
        const l = D.album(ctx().chat).map(x => ({ ...x, g: window.rpgImagens?.ver(x.id) })).filter(x => x.g); if (!l.length) return '<p class="rd-nota">As imagens que saírem na história ficam guardadas aqui.</p>';
        return `<p class="rd-nota">${l.length} de ${window.rpgImagens.prontas()} imagens prontas já apareceram nesta história.</p><div class="rd-album">${l.map(x => `<button type="button" data-img="${esc(x.id)}" class="rd-foto rd-foto-${esc(x.g.tipo)}"><img src="${esc(window.rpgImagens.pequena(x.g))}" alt="" loading="lazy"><span>${esc(x.g.titulo)}<small>${esc(x.dia ? `Day ${x.dia}` : '')}</small></span></button>`).join('')}</div>`;
    }],
    tempo: ['Voltar', () => {
        const l = D.caminho(ctx().chat); const n = quantas; if (!l.length) return '<p class="rd-nota">As suas decisões aparecem aqui, e dá para voltar para antes de qualquer uma.</p>';
        return `<h3>Voltar no tempo</h3><p class="rd-nota">Toque numa decisão sua para voltar até antes dela e escolher outra coisa. A história de agora fica salva em "Outras linhas do tempo".</p>
            <div class="rd-lista">${l.slice(0, n).map(decisao).join('')}</div>${l.length > n ? '<button type="button" class="rd-ir" data-mais="1">Mostrar decisões mais antigas</button>' : ''}
            <h3>Outras linhas do tempo</h3><div class="rd-outras"><p class="rd-nota">Procurando…</p></div>`;
    }],
};

let janela = null; let pagina = 'historia'; let quantas = 15;
function abrir(p) {
    if (!ativo()) return; if (p) pagina = p; quantas = 15;
    if (!janela?.isConnected) {
        janela = document.createElement('dialog'); janela.className = 'rpg-diario'; janela.setAttribute('aria-label', 'Diário');
        janela.innerHTML = `<header><b>Diário</b><nav>${Object.entries(PAGINAS).map(([k, [n]]) => `<button type="button" data-pagina="${k}">${n}</button>`).join('')}</nav><button type="button" class="rd-fechar" data-fechar="1" aria-label="Fechar"><i class="fa-solid fa-xmark"></i></button></header><div class="rd-corpo"></div>`;
        janela.addEventListener('click', tocar); document.body.append(janela);
    }
    if (!janela.open) janela.showModal(); mostrar();
}
function mostrar() {
    janela.querySelectorAll('[data-pagina]').forEach(b => { const e = b.dataset.pagina === pagina; b.classList.toggle('rd-aqui', e); b.setAttribute('aria-current', e ? 'page' : 'false'); if (e) b.scrollIntoView({ block: 'nearest', inline: 'center' }); });
    const c = janela.querySelector('.rd-corpo'); c.innerHTML = PAGINAS[pagina][1](); c.scrollTop = 0; if (pagina === 'tempo') outras();
}
const fechar = () => janela?.close();

async function tocar(ev) {
    if (ev.target === janela) { fechar(); return; }
    const b = ev.target.closest('[data-pagina],[data-fechar],[data-img],[data-ver],[data-i],[data-mais],[data-voltar],[data-chat]'); if (!b) return; const x = b.dataset;
    if (x.fechar) fechar(); else if (x.pagina) { pagina = x.pagina; mostrar(); } else if (x.img) { const g = window.rpgImagens?.ver(x.img); if (g) window.rpgImagens.abrir(g); }
    else if (x.mais) { quantas += 40; const y = janela.querySelector('.rd-corpo').scrollTop; mostrar(); janela.querySelector('.rd-corpo').scrollTop = y; }
    else if (x.ver) { fechar(); await irPara(Number(x.ver)); }
    else if (x.voltar) { fechar(); await voltarPara(Number(x.voltar)); }
    else if (x.chat) { fechar(); await abrirChat(x.chat); }
    else if (x.i) {
        const abertos = janela.querySelectorAll('.rd-escolha'); const era = b.nextElementSibling?.classList.contains('rd-escolha'); abertos.forEach(e => e.remove());
        if (!era) b.insertAdjacentHTML('afterend', `<div class="rd-escolha"><button type="button" data-voltar="${x.i}" class="rd-forte">Voltar para antes disto</button><button type="button" data-ver="${x.i}">Ler a cena</button></div>`);
    }
}
async function irPara(i) {
    await ctx().executeSlashCommandsWithOptions(`/chat-jump ${i}`, { handleParserErrors: true, handleExecutionErrors: true });
    const m = document.querySelector(`#chat .mes[mesid="${i}"]`); if (m) { m.scrollIntoView({ block: 'start' }); m.classList.add('rd-achada'); setTimeout(() => m.classList.remove('rd-achada'), 2500); }
}

// ----------------------------------------------------------------- voltar no tempo

/** Abre uma cópia da história até antes da mensagem i (que é dele), com o texto dela na caixa para mudar. */
async function voltarPara(i) {
    const c = ctx(); const m = c.chat[i]; if (!m) return;
    if (ocupado()) { toastr.warning('Espere a resposta terminar, ou toque em parar.', 'Diário'); return; }
    const ate = m.is_user ? i - 1 : i; if (ate < 0) return; const texto = m.is_user ? m.mes : ''; const de = c.getCurrentChatId?.(); const ficha = D.caminho(c.chat).find(x => x.i === i);
    window.rpgDiario.voltando = true; setTimeout(() => { window.rpgDiario.voltando = false; }, 6000);   // foi de propósito: nada de "onde paramos" nem de aviso repetido
    await c.executeSlashCommandsWithOptions(`/branch-create ${ate}`, { handleParserErrors: true, handleExecutionErrors: true });
    if (ctx().getCurrentChatId?.() === de) { toastr.error('Não consegui abrir a cópia. A história continua como estava.', 'Diário'); return; }
    if (texto) escrever(texto, true);
    toastr.success(`${ficha ? `Você está em ${cena(ficha) || 'no começo'}. ` : ''}A linha do tempo anterior ficou salva no diário.`, 'Você voltou no tempo', { timeOut: 8000 });
}
async function abrirChat(nome) {
    if (ocupado()) { toastr.warning('Espere a resposta terminar, ou toque em parar.', 'Diário'); return; }
    await ctx().openCharacterChat(nome);
}
/** As outras histórias desta carta: cópias e partidas antigas, da mais recente para a mais velha. */
async function outras() {
    const onde = janela.querySelector('.rd-outras'); const c = ctx(); let l = [];
    try { const r = await fetch('/api/characters/chats', { method: 'POST', headers: c.getRequestHeaders(), body: JSON.stringify({ avatar_url: carta().avatar }) }); l = Object.values(await r.json()); } catch { /* fora do ar */ }
    if (!onde?.isConnected) return; const aqui = c.getCurrentChatId?.();
    l = l.filter(x => x?.file_name && x.file_name.replace(/\.jsonl$/, '') !== aqui && x.chat_items > 1).sort((a, b) => Date.parse(b.last_mes) - Date.parse(a.last_mes) || 0);
    onde.innerHTML = l.length ? l.slice(0, 30).map(x => { const n = x.file_name.replace(/\.jsonl$/, ''); const s = String(x.mes || '').match(/\[Scene:\s*([^|\]]+)\|\s*([^|\]]+)/i);
        return `<button type="button" class="rd-decisao" data-chat="${esc(n)}"><small>${esc(D.faz(x.last_mes))} <span>${x.chat_items} mensagens</span></small>${esc(s ? `${s[1].trim()}, ${s[2].trim()}` : D.curto(D.limpar(x.mes || ''), 110) || n)}<br><small>${esc(n)}</small></button>`; }).join('') : '<p class="rd-nota">Nenhuma ainda.</p>';
}

/** Morreu: as saídas ficam à mão, em vez de só um aviso. */
function morte(i) {
    const c = ctx(); const chat = c.chat; const l = D.caminho(chat).filter(x => x.i < i).slice(0, 5); const r = D.recapitular(chat.slice(0, i + 1)); const d = document.createElement('dialog'); d.className = 'rpg-diario rd-morte'; d.setAttribute('aria-label', 'Você morreu');
    d.innerHTML = `<div class="rd-corpo"><h2>Você morreu</h2><p>${esc(cena(r))}${r.lv ? `, no nível ${r.lv}` : ''}.</p>
        <button type="button" class="rd-forte" data-outra="1">Tentar esta cena de novo</button><p class="rd-nota">O dado é jogado outra vez.</p>
        <h3>Ou voltar para antes de</h3><div class="rd-lista">${l.map(x => `<button type="button" class="rd-decisao" data-voltar="${x.i}"><small>${esc(cena(x) || 'O começo')}</small>${esc(x.texto)}</button>`).join('')}</div>
        <button type="button" class="rd-ir" data-fica="1">Ler como foi</button></div>`;
    d.addEventListener('close', () => d.remove());
    d.addEventListener('click', async (ev) => { const b = ev.target.closest('button'); if (!b) return; d.close(); if (b.dataset.outra) await ctx().swipe?.right?.(); else if (b.dataset.voltar) await voltarPara(Number(b.dataset.voltar)); });
    setTimeout(() => { if (ctx().chat[i]?.extra?.rpg?.morto) { document.body.append(d); d.showModal(); } }, 1500);   // um instante, para não cortar a leitura do fim
}

// ----------------------------------------------------------------- ideias

// O pedido segue junto com a leitura antecipada (rpg-segundoplano): quando a resposta acaba, o PC lê a cena, pensa nas ideias e volta a ficar pronto
// para narrar. A lâmpada pisca enquanto ele pensa e acende quando dá para abrir. "Outras ideias" pede mais, sem repetir as que já apareceram.

let volta = 0; let vistas = []; let daCena = ''; let olho = 0;   // volta: quantas vezes ele pediu outras nesta cena
const ultimaResposta = () => ctx().chat?.findLast(m => !m.is_user && !m.is_system)?.mes || '';
function chaveDaCena() { const c = ctx(); const m = c.chat?.at(-1); if (!m || m.is_user) return ''; let h = 7; for (const x of String(m.mes)) h = (h * 31 + x.codePointAt(0)) | 0; return `${c.getCurrentChatId?.()}|${c.chat.length}|${h}`; }
const fichaViva = () => { const e = window.rpgEstado?.fichaAtual(); return e?.lugar && !e.morto ? e : null; };
/** O que a leitura antecipada leva para o PC: { chave, texto }, ou null se a lâmpada está desligada ou não há o que sugerir. */
function pedidoDeIdeias() {
    if (!ativo() || !ajuste('ideias')) return null; const e = fichaViva(); const cena = chaveDaCena(); if (!e || !cena) return null;
    if (cena !== daCena) { daCena = cena; volta = 0; vistas = []; }
    return { chave: `${cena}|${volta}`, texto: I.pedidoDeIdeias(e, { nome: ctx().name1, tabela: window.rpgEstado.tabela, volta }) };
}
/** As ideias que já dá para mostrar; com o modelo ainda escrevendo, a última linha fica de fora. */
function conferidas({ estado, texto }) {
    const c = ctx(); const e = fichaViva(); const chat = c.chat; const fora = [];
    const l = I.lerIdeias(estado === 'pronta' ? texto : texto.split('\n').slice(0, -1).join('\n'), e, { tabela: window.rpgEstado.tabela, texto: `${cronica()}\n${chat.map(m => m.mes).join('\n')}`, ultima: ultimaResposta(), feitas: chat.filter(m => m.is_user).slice(-3).map(m => m.mes), vistas, fora });
    if (estado === 'pronta' && fora.length) console.info('[rpg-diario] ideias que não passaram:', fora); return l;
}

function botaoDeIdeias() {
    let b = document.getElementById('rpg-ideias-bt'); const quer = ativo() && ajuste('ideias');
    if (!quer) { b?.remove(); fecharIdeias(); return; }
    if (b) return; b = document.createElement('div'); b.id = 'rpg-ideias-bt'; b.className = 'fa-solid fa-lightbulb interactable'; b.title = 'Ideias do que fazer'; b.tabIndex = 0; b.setAttribute('role', 'button');
    b.addEventListener('click', () => (document.getElementById('rpg-ideias') ? fecharIdeias() : abrirIdeias())); b.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') b.click(); });
    document.getElementById('rightSendForm')?.prepend(b);
}
const acender = (estado) => { const b = document.getElementById('rpg-ideias-bt'); if (b) { b.dataset.estado = estado; b.title = estado === 'pronta' ? 'Ideias para esta cena' : estado === 'pensando' ? 'Pensando em ideias para esta cena' : 'Ideias do que fazer'; } };
const fecharIdeias = () => document.getElementById('rpg-ideias')?.remove();

/** Acompanha as ideias desta cena até ficarem prontas. Só uma espera por vez: cena nova, ou outra volta, troca a anterior. */
async function acompanhar() {
    const meu = ++olho; const p = pedidoDeIdeias(); if (!p) { acender(''); return; }
    const visivel = () => (document.hidden ? new Promise(ok => document.addEventListener('visibilitychange', ok, { once: true })) : null);
    const fim = await I.seguir({
        vale: () => meu === olho && chaveDaCena() === daCena && !ocupado(), buscar: (r) => window.rpgFila.ideias(p.chave, r),
        mostrar: (r) => { acender(['lendo', 'pensando'].includes(r.estado) ? 'pensando' : r.estado === 'pronta' ? 'pronta' : ''); desenharIdeias(r); },
        aberta: () => !!document.getElementById('rpg-ideias'), pedir: () => window.rpgFila.pensar(),   // abriu a lâmpada e ninguém tinha pedido
        dorme: async (ms) => { await new Promise(ok => setTimeout(ok, ms)); await visivel(); },
    });
    if (!fim && meu === olho) acender('');
}
const ESPERA = { lendo: 'O modelo está relendo a cena…', pensando: 'Pensando no que você pode fazer…', ocupado: 'O modelo está ocupado com a história. As ideias vêm em seguida.', nada: 'O modelo está relendo a cena…', erro: 'As ideias não vieram desta vez.' };
function desenharIdeias(r) {
    const cx = document.getElementById('rpg-ideias'); if (!cx) return; const e = window.rpgEstado?.fichaAtual(); const viva = fichaViva(); const l = viva ? conferidas(r) : []; const pronto = r.estado === 'pronta';
    const aviso = !viva ? (e?.morto ? 'Não há o que fazer aqui. O diário volta no tempo.' : 'Escolha primeiro onde a história começa: responda à abertura.') : pronto ? (l.length ? '' : 'Nenhuma ideia desta leva servia para a cena. Peça outras.') : ESPERA[r.estado] || ESPERA.nada;
    const html = `${l.map((x, k) => `<button type="button" data-k="${k}"><small>${esc(x.tipo)}</small>${esc(x.frase)}</button>`).join('')}${aviso ? `<p role="status">${pronto || !viva || r.estado === 'erro' ? '' : '<i class="fa-solid fa-circle-notch fa-spin"></i> '}${esc(aviso)}</p>` : ''}
        <footer>${viva && (pronto || r.estado === 'erro') ? '<button type="button" data-outras="1"><i class="fa-solid fa-rotate"></i> Outras ideias</button>' : ''}<button type="button" data-fecha="1">Fechar</button></footer>`;
    if (cx.dataset.html !== html) { cx.dataset.html = html; cx.innerHTML = html; } cx.ideias = l;
}
function abrirIdeias() {
    fecharIdeias(); if (!window.rpgEstado?.fichaAtual()) return; const cx = document.createElement('div'); cx.id = 'rpg-ideias';
    cx.addEventListener('click', async (ev) => {
        const b = ev.target.closest('button'); if (!b) return; if (b.dataset.k) escrever(cx.ideias[b.dataset.k].frase); if (!b.dataset.outras) { fecharIdeias(); return; }
        vistas = [...vistas, ...cx.ideias.map(x => x.frase)].slice(-20); volta++; acender('pensando'); desenharIdeias({ estado: 'pensando', texto: '' }); await window.rpgFila.pensar(); acompanhar();
    });
    document.getElementById('form_sheld')?.prepend(cx); desenharIdeias({ estado: 'nada', texto: '' }); if (fichaViva()) acompanhar();
}

// ----------------------------------------------------------------- onde paramos

const HORAS = 3;   // sumiu por mais que isto: a história é relembrada
let mostrado = '';
function ondeParamos() {
    document.getElementById('rpg-recap')?.remove(); if (!ativo() || !ajuste('recap') || ocupado() || window.rpgDiario.voltando) return; const c = ctx(); const id = c.getCurrentChatId?.(); const chat = c.chat; const t = Date.parse(chat.at(-1)?.send_date);
    if (chat.length < 4 || !t || Date.now() - t < HORAS * 3600e3 || mostrado === `${id}|${chat.length}`) return; mostrado = `${id}|${chat.length}`;
    const r = D.recapitular(chat, cronica()); const cx = document.createElement('section'); cx.id = 'rpg-recap';
    cx.innerHTML = `<h3>Onde paramos <small>${esc(D.faz(t))}</small></h3><p><b>${esc(cena(r))}</b>${r.com.length ? `, com ${esc(r.com.join(', '))}` : ''}. Lv ${r.lv}, HP ${r.hp}/${r.hpMax}${r.condicoes.length ? `, ${esc(r.condicoes.join(', '))}` : ''}.</p>
        ${r.fez ? `<p><small>Sua última decisão</small><br>${esc(r.fez)}</p>` : ''}${r.fim ? `<p><small>E então</small><br>${esc(r.fim)}</p>` : ''}${r.missoes.length ? `<p><small>Em aberto</small><br>${r.missoes.map(q => esc(q.nome + (q.obj ? `: ${q.obj}` : ''))).join('<br>')}</p>` : ''}
        <footer><button type="button" data-diario="1">Abrir o diário</button><button type="button" data-fecha="1">Continuar</button></footer>`;
    cx.addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (!b) return; cx.remove(); if (b.dataset.diario) abrir('historia'); });
    document.getElementById('chat')?.after(cx); const ch = document.getElementById('chat'); if (ch) ch.scrollTop = ch.scrollHeight;
}

// ----------------------------------------------------------------- a resposta ficou pronta com a página escondida (outra aba, outro programa)

let titulo = null;
function avisarPronta() { if (document.hidden && titulo === null) { titulo = document.title; document.title = '● A resposta está pronta'; } }
document.addEventListener('visibilitychange', () => { if (!document.hidden && titulo !== null) { document.title = titulo; titulo = null; } });

window.rpgDiario = { abrir, morte, voltarPara, voltando: false, pedidoDeIdeias };
jQuery(() => {
    const { eventSource, eventTypes: T } = ctx();
    eventSource.on(T.CHAT_CHANGED, () => { fechar(); fecharIdeias(); document.getElementById('rpg-recap')?.remove(); setTimeout(() => { botaoDeIdeias(); ondeParamos(); window.rpgEstado?.desenhar?.(); }, 700); });
    eventSource.on(T.GENERATION_STARTED, (tipo, _o, ensaio) => { if (ensaio || tipo === 'quiet') return; olho++; acender(''); fecharIdeias(); document.getElementById('rpg-recap')?.remove(); });
    eventSource.on(T.CHARACTER_MESSAGE_RENDERED, avisarPronta);
    document.addEventListener('rpg-lido', acompanhar);   // a leitura antecipada levou o pedido das ideias
    document.addEventListener('rpg-tela', () => { botaoDeIdeias(); window.rpgEstado?.mostrarDados?.(); if (!ajuste('recap')) document.getElementById('rpg-recap')?.remove(); });
    setTimeout(botaoDeIdeias, 1500);
});
