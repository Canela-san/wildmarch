// Ajustes do RPG: painel de ajustes rápidos + compactação da memória.
//
// Compactação: as últimas N trocas (sua mensagem + resposta) sempre entram inteiras no prompt. Quando acumulam
// mais M trocas, as mensagens antigas viram UMA entrada nova na crônica (o resumo da história) e saem do prompt.
// Elas continuam na tela e no arquivo do chat. As entradas antigas não são reescritas a cada vez: assim o modelo
// não distorce o que já estava certo, e a compactação leva ~3 minutos em vez de 8. Só quando a crônica passa do
// tamanho é que as entradas mais velhas são condensadas.
// O pedido segue junto com a sua mensagem e roda no PC logo depois da resposta, mesmo com a página fechada.
// Voltar no chat (apagar mensagens, refazer, abrir uma linha do tempo mais antiga) traz de volta o resumo daquele ponto: ver conciliar().

import { cabecalho, cabem, conferir, pedido, guardar, semear, acertar, tamanho } from './cronica.js';

const MODULO = 'rpgAjustes';
const URL_BACKEND = '/scripts/extensions/third-party/rpg-ajustes/backend.json';
const PADRAO = {
    ativo: true,
    trocasInteiras: 8,
    compactarACada: 4,      // de 8 a 12 trocas inteiras, um resumo a cada 4: com um resumo de 1500 palavras, ainda cabe em 24576 tokens
    palavrasResumo: 1500,
    palavrasResposta: 550,   // o tamanho que o narrador procura; a carta lê em {{rpgTamanho}}
    ideias: true, dados: true, recap: true, fundo: true,   // o que aparece na tela (rpg-diario, rpg-estado e rpg-imagens leem daqui)
};

let compactando = false;
let ajustando = false;   // o resumo está sendo trocado pelo código, não por você
const MAX_POR_VEZ = 26;  // mensagens num resumo só: mais que isso não cabe no contexto do modelo
let limiteContexto = null;
let servidorDeFundo = '';   // quando o resumo usa outro modelo (config FUNDO), o endereço dele

const ctx = () => SillyTavern.getContext();

function config() {
    const todas = ctx().extensionSettings;
    todas[MODULO] ??= {};
    for (const [chave, valor] of Object.entries(PADRAO)) {
        todas[MODULO][chave] ??= valor;
    }
    const m = todas[MODULO];   // quem ainda está com os números de antes (nunca mexeu neles) passa para os novos
    if (!m.memoria) { m.memoria = 2; if (m.trocasInteiras === 8 && m.compactarACada === 6 && m.palavrasResumo === 650) Object.assign(m, { trocasInteiras: PADRAO.trocasInteiras, compactarACada: PADRAO.compactarACada, palavrasResumo: PADRAO.palavrasResumo }); }
    return m;
}

function estadoDoChat() {
    const meta = ctx().chatMetadata;
    meta[MODULO] ??= { escondidoAte: -1 };
    return meta[MODULO];
}

function temChatAberto() {
    const c = ctx();
    return Array.isArray(c.chat) && c.chat.length > 0 && (c.characterId !== undefined || c.groupId);
}

/** Índices das mensagens que ainda entram no prompt, depois do último corte. */
function mensagensVisiveis(chat, corte) {
    const ids = [];
    for (let i = corte + 1; i < chat.length; i++) {
        if (!chat[i].is_system) ids.push(i);
    }
    return ids;
}

/** Deixa a extensão Summarize sob o controle deste painel. */
function prepararResumo() {
    const mem = ctx().extensionSettings.memory;
    if (!mem) return;
    mem.source = 'main';
    mem.prompt_builder = 0;   // clássico: reaproveita o cache do prompt do jogo
    mem.position = 0;         // logo depois da ficha e do mundo
    mem.promptInterval = 0;   // o resumo automático da extensão fica desligado; quem decide é este painel
    mem.promptWords = config().palavrasResumo;
    // Limite próprio para o resumo (~1,5 token por palavra + folga). Sem isso a extensão usa o
    // tamanho máximo da resposta do jogo, e um resumo grande sai cortado no meio.
    mem.overrideResponseLength = Math.min(4096, Math.round(mem.promptWords * 1.5) + 150);
    // Só atualiza o que a extensão mostra; disparar 'input' faria os controles dela arredondarem os valores.
    $('#memory_prompt_interval').val(0);
    $('#memory_prompt_interval_value').text(0);
    $('#memory_prompt_words').val(mem.promptWords);
    $('#memory_prompt_words_value').text(mem.promptWords);
    $('#memory_override_response_length').val(mem.overrideResponseLength);
    $('#memory_override_response_length_value').text(mem.overrideResponseLength);
    ctx().saveSettingsDebounced();
}

// ----------------------------------------------------------------- resumo e identidade
//
// Os números da ficha (nível, skills, HP, itens) ficam com a extensão rpg-estado, que é código e não erra conta.
// Aqui ficou só a identidade do personagem (a descrição da persona), que ninguém reescreve além do jogador.

function restaurarValoresDoJogador() {   // sobra de uma versão antiga, que mudava a temperatura durante o resumo
    const conf = config();
    if (conf.guardado === undefined) return;
    definirSlider('#temp_textgenerationwebui', conf.guardado.temp);
    definirSlider('#dry_multiplier_textgenerationwebui', conf.guardado.dry);
    delete conf.guardado;
    ctx().saveSettingsDebounced();
}

function fichaAtual() {
    return String(ctx().powerUserSettings.persona_description ?? '');
}

function definirFicha(texto) {
    $('#persona_description').val(texto).trigger('input');
    ctx().saveSettingsDebounced();
}

// ----------------------------------------------------------------- compactação

const lerCronica = () => String($('#memory_contents').val() ?? '').trim();
const contar = (t) => t.split(/\s+/).filter(Boolean).length;

/** Por que uma entrada da crônica foi recusada, ou ''. O modelo é pequeno e às vezes continua a história. */
function entradaRuim(t, min, max) {
    const n = contar(t);
    if (n < min) return 'veio curto demais';
    if (n > max) return 'veio longo demais';
    if (/what do you do\?|\[Scene:|\[System\]|Director's notes|GAME STATE|as an ai|here is the/im.test(t)) return 'não é um resumo';
    if ((t.match(/["“”]/g) || []).length > 12) return 'virou narração com diálogos';
    if (/^\s*you (?!said)/im.test(t)) return 'virou narração';
    return '';
}

// para condensar a parte velha da crônica
const SYS = 'You are the record keeper of a tabletop campaign. You write short factual notes in plain English, past tense, third person, like minutes of a meeting. You never continue the story, never describe scenery, sounds or feelings in the air, never write dialogue and never invent anything.';
const montar = (texto) => `[SYSTEM_PROMPT]${SYS}[/SYSTEM_PROMPT][INST]${texto}[/INST]`;

function corpoDoPedido(prompt, max, base) {
    const servidor = servidorDeFundo || base?.api_server || ctx().textCompletionSettings?.server_urls?.koboldcpp || 'http://127.0.0.1:5001';
    return { api_type: 'koboldcpp', api_server: servidor, prompt, max_tokens: max, max_new_tokens: max, temperature: 0.2, min_p: 0.05, top_p: 1,
        rep_pen: 1.03, repetition_penalty: 1.03, dry_multiplier: 0, stop: ['</s>', '[INST]', '[SYSTEM_PROMPT]'], stopping_strings: ['</s>', '[INST]', '[SYSTEM_PROMPT]'],
        truncation_length: servidorDeFundo ? 8192 : limiteContexto || 24576, stream: true, trim_stop: true };
}

/** "; use he/him" conforme a descrição da persona, para o resumo não trocar o gênero do jogador. */
function pronome() {
    const f = fichaAtual(); const ele = (f.match(/\b(he|him|his|male|man|boy)\b/gi) || []).length; const ela = (f.match(/\b(she|her|hers|female|woman|girl)\b/gi) || []).length;
    return ele === ela ? '' : ele > ela ? '; always use he/him' : '; always use she/her';
}

/** O que compactar agora, ou null. extra: mensagens que ainda vão entrar (a resposta que está sendo gerada). */
function planejar(extra = 0, forcar = false, ate = null) {   // ate: refaz o plano de um resumo que já está pronto no PC
    if (!temChatAberto()) return null;
    const conf = config(); const c = ctx();
    const manter = conf.trocasInteiras * 2;
    const visiveis = mensagensVisiveis(c.chat, estadoDoChat().escondidoAte);
    const total = visiveis.length + extra;
    if (ate === null && (total <= manter || (!forcar && total < manter + conf.compactarACada * 2))) return null;
    let sair = ate === null ? visiveis.slice(0, total - manter) : visiveis.filter(i => i <= ate);
    // termina sempre numa resposta do Narrador: com a ação do jogador em aberto, o modelo inventaria o resultado dela
    while (sair.length && c.chat[sair.at(-1)].is_user) sair = sair.slice(0, -1);
    if (ate === null && sair.length > MAX_POR_VEZ) { sair = sair.slice(0, MAX_POR_VEZ); while (sair.length && c.chat[sair.at(-1)].is_user) sair.pop(); }   // o resto vai na próxima
    if (!sair.length) return null;
    // cronicaAte: até onde a crônica já conta a história (escrita à mão); essas mensagens só saem do prompt
    const novas = sair.filter(i => i > (estadoDoChat().cronicaAte ?? -1));
    if (!novas.length) return { ate: sair.at(-1), soEsconder: true };
    const msgs = novas.map(i => c.chat[i]);
    return { ate: sair.at(-1), ...pedido(msgs, c.name1, pronome()), cabecalho: cabecalho(msgs) };
}

/** Até onde o resumo conta, e de qual versão da história: se você voltou e jogou diferente, um resumo pedido antes não serve mais. */
const selo = (ate) => { let h = 7; for (const c of String(ctx().chat[ate]?.mes || '')) h = (h * 31 + c.charCodeAt(0)) % 1000003; return `${ate}:${h}`; };

/** Pede os tópicos e confere um por um. Devolve a entrada pronta, ou o motivo de não servir. */
async function escreverEntrada(plano, id) {
    const c = ctx(); let bons = [];
    for (let i = 0; i < 2; i++) {
        const t = id && !i ? await window.rpgFila.esperar(id) : await window.rpgFila.pedir(corpoDoPedido(plano.prompt, plano.max), { marca: selo(plano.ate) });
        const v = conferir(t, `${plano.cenas} ${lerCronica()}`, c.name1);
        if (v.ruins.length) console.warn('[Ajustes do RPG] tópicos recusados:', v.ruins);
        for (const b of v.bons) if (!bons.includes(b)) bons.push(b);
        if (bons.length >= Math.max(2, plano.n - 3)) break;
    }
    if (bons.length < 2) return { motivo: 'veio sem fatos aproveitáveis' };
    return { t: `${plano.cabecalho}\n${bons.slice(0, plano.n + 2).map(b => `- ${b}`).join('\n')}`.trim() };
}

async function escrever(prompt, max, min, maxPalavras) {
    let motivo = '';
    for (let i = 0; i < 2; i++) {
        const t = await window.rpgFila.pedir(corpoDoPedido(prompt, max));
        motivo = t ? entradaRuim(t, min, maxPalavras) : 'veio vazio';
        if (!motivo) return { t };
        console.warn('[Ajustes do RPG] resumo recusado:', motivo, t);
    }
    return { motivo };
}

/** O tamanho do resumo: o que está no painel, ou menos, se as respostas desta história forem grandes e não couber. teto: quando passa disso, condensa. */
function limiteDoResumo() {
    const conf = config(); const c = ctx(); const nar = c.chat.filter(m => !m.is_user && !m.is_system).slice(-12); const media = nar.length ? nar.reduce((n, m) => n + String(m.mes).length, 0) / nar.length / 4.1 + 45 : 1250;   // tokens: 4,1 letras cada, medido na história
    const cabe = cabem({ contexto: Math.min(lerSlider('#max_context') || 24576, limiteContexto || Infinity), resposta: lerSlider('#amount_gen') || 1300, trocas: conf.trocasInteiras + conf.compactarACada - 1, porTroca: media });
    return { alvo: Math.min(conf.palavrasResumo, Math.round(cabe * 0.8)), teto: Math.min(Math.round(conf.palavrasResumo * 1.35), cabe) };
}

/** Crônica grande demais: condensa a metade mais velha. */
async function condensar(cronica) {
    const { alvo: limite, teto } = limiteDoResumo();
    if (contar(cronica) <= teto) return cronica;
    const partes = cronica.split(/\n\s*\n/); const velhas = [];
    while (partes.length > 2 && contar(velhas.join(' ')) < contar(cronica) * 0.55) velhas.push(partes.shift());
    const alvo = Math.max(120, Math.round(limite - contar(partes.join(' '))));
    const { t } = await escrever(montar(`Old entries of the chronicle:\n<<<\n${velhas.join('\n\n')}\n>>>\n\nRewrite them in at most ${alvo} words. Keep the title line if there is one, every name, who each person is to the player, `
        + 'promises, debts, deals, clues, deaths and unresolved matters. Keep the bold dates. Drop scenery and small events. Add nothing. Write only the rewritten entries.'), Math.round(alvo * 1.8) + 80, Math.round(alvo * 0.35), Math.round(alvo * 1.4));
    // nome que não existia na crônica = invenção: fica como estava
    if (t && conferir(t.replace(/\*\*[^*]*\*\*/g, ''), cronica, ctx().name1).ruins.some(r => r.startsWith('não está'))) return cronica;
    return t ? [t, ...partes].join('\n\n') : cronica;   // se vier ruim, fica como estava
}

async function compactar(forcar = false) {
    if (compactando || !temChatAberto() || !window.rpgFila) return;
    const c = ctx(); const chatId = c.getCurrentChatId();
    // resumo já feito no PC (junto com a resposta, ou pedido antes de a página fechar): aproveita
    const { resumo } = await window.rpgFila.pendentes(); const marca = parseInt(resumo?.marca ?? -1, 10);
    const serve = resumo?.marca === selo(marca) && marca > estadoDoChat().escondidoAte && marca < c.chat.length - (config().trocasInteiras - 1) * 2;
    if (compactando) return;
    const plano = planejar(0, forcar, serve ? marca : null);
    if (!plano) {
        if (forcar) toastr.info('Ainda não há mensagens antigas para compactar.', 'Ajustes do RPG');
        return;
    }
    compactando = true; const ultimaDele = c.chat[plano.ate];
    const aviso = toastr.info('O modelo está guardando as cenas antigas no resumo (1 a 3 min). Pode continuar lendo, jogando ou sair da página.',
        'Compactando a memória', { timeOut: 0, extendedTimeOut: 0 });
    try {
        prepararResumo();
        const cronica = lerCronica();
        const { t, motivo } = plano.soEsconder ? { t: '' } : await escreverEntrada(plano, serve && plano.ate === marca ? resumo.id : null);
        if (ctx().getCurrentChatId() !== chatId) return;
        if (motivo) {
            toastr.warning(`O resumo ${motivo}. Fiquei com o anterior e não escondi nenhuma mensagem; tento de novo na próxima resposta.`,
                'Ajustes do RPG', { timeOut: 15000 });
            return;
        }
        const nova = await condensar([cronica, t].filter(Boolean).join('\n\n'));
        if (ctx().getCurrentChatId() !== chatId || ctx().chat[plano.ate] !== ultimaDele) return;   // você voltou no chat enquanto o resumo era escrito: ele conta o que não aconteceu
        const corte = estadoDoChat().escondidoAte;
        estadoDoChat().cronicaAte = Math.max(plano.ate, estadoDoChat().cronicaAte ?? -1);
        estadoDoChat().cronicas = guardar(semear(estadoDoChat(), cronica, ctx().chat.length), estadoDoChat().cronicaAte, nova);
        $('#memory_contents').val(nova).trigger('input');
        await c.executeSlashCommandsWithOptions(`/hide ${corte + 1}-${plano.ate}`, { handleParserErrors: true, handleExecutionErrors: true });
        estadoDoChat().escondidoAte = plano.ate;
        await ctx().saveMetadata(); await ctx().saveChat();
        toastr.success(`Cenas antigas guardadas. As últimas ${config().trocasInteiras} trocas continuam inteiras.`, 'Memória compactada', { timeOut: 8000 });
    } catch (erro) {
        console.error('[Ajustes do RPG]', erro);
        toastr.error(String(erro?.message || erro), 'Falha ao compactar');
    } finally {
        toastr.clear(aviso);
        compactando = false; await conciliar();
        atualizarPainel();
        window.rpgFila?.aquecer?.();   // o começo do pedido mudou: o modelo já vai relendo
    }
}

// Chamado pela extensão de segundo plano quando você manda uma mensagem: se a resposta for encher a memória,
// o pedido do resumo já vai junto e roda no PC logo depois dela.
window.rpgAjustes = {
    resumoDepois(corpo) {
        if (!config().ativo || compactando) return null;
        const plano = planejar(1); if (!plano || plano.soEsconder) return null;
        return { corpo: corpoDoPedido(plano.prompt, plano.max, corpo), marca: selo(plano.ate) };
    },
    planejar,
};

/** Você voltou no chat: o resumo e as mensagens escondidas voltam para o mesmo ponto da história. */
async function conciliar() {
    if (!temChatAberto() || compactando) return;
    const c = ctx(); const est = estadoDoChat(); est.cronicas = semear(est, lerCronica(), c.chat.length);
    const { t, mostrar, estado } = acertar(est, c.chat.length, config().trocasInteiras * 2); Object.assign(est, estado);
    if (lerCronica() !== t.trim()) { ajustando = true; $('#memory_contents').val(t).trigger('input'); ajustando = false; }
    if (!mostrar) return;
    await c.executeSlashCommandsWithOptions(`/unhide ${mostrar[0]}-${mostrar[1]}`, { handleParserErrors: true, handleExecutionErrors: true });
    if (!window.rpgDiario?.voltando) toastr.info(t ? 'O resumo voltou para este ponto da história, e as cenas depois dele estão inteiras de novo.' : 'As cenas antigas estão inteiras de novo, porque o resumo já contava o que veio depois.', 'Você voltou no chat', { timeOut: 7000 });
    atualizarPainel();
}
/** Você corrigiu o resumo à mão: a versão guardada também muda. */
function aoMudarResumo() {
    if (ajustando || !temChatAberto()) return; const est = estadoDoChat(); const t = lerCronica(); if (!est.cronicas) return;
    if (est.cronicas.length) est.cronicas.at(-1).t = t; else if (t) est.cronicas = [{ ate: Math.max(est.escondidoAte, est.cronicaAte ?? -1), t }];
}

async function trazerDeVolta() {
    if (!temChatAberto()) return;
    const estado = estadoDoChat();
    if (estado.escondidoAte < 0) {
        toastr.info('Nenhuma mensagem foi escondida neste chat.', 'Ajustes do RPG');
        return;
    }
    await ctx().executeSlashCommandsWithOptions(`/unhide 0-${estado.escondidoAte}`,
        { handleParserErrors: true, handleExecutionErrors: true });
    estado.cronicaAte = Math.max(estado.cronicaAte ?? -1, estado.escondidoAte); estado.escondidoAte = -1;   // o resumo já conta essas: não conta duas vezes
    await ctx().saveMetadata();
    toastr.success('Todas as mensagens voltaram para o prompt. O resumo continua lá.', 'Ajustes do RPG');
    atualizarPainel();
}

// ----------------------------------------------------------------- controles da própria interface

function lerSlider(seletor) {
    return Number($(seletor).val());
}

function definirSlider(seletor, valor) {
    $(seletor).val(valor).trigger('input');
}

function definirContexto(valor) {
    if (valor > 8192 && !$('#max_context_unlocked').prop('checked')) {
        $('#max_context_unlocked').prop('checked', true).trigger('change');
    }
    definirSlider('#max_context', valor);
}

// ----------------------------------------------------------------- painel

const HTML = `
<div class="rpg-ajustes">
  <div class="inline-drawer">
    <div class="inline-drawer-toggle inline-drawer-header">
      <b>Ajustes do RPG</b>
      <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
    </div>
    <div class="inline-drawer-content">
      <h4>Na tela</h4>
      <label class="checkbox_label"><input class="rpg-tela" data-nome="ideias" type="checkbox"> Botão de ideias (a lâmpada ao lado de enviar)</label>
      <label class="checkbox_label"><input class="rpg-tela" data-nome="dados" type="checkbox"> Resultado do dado embaixo da resposta</label>
      <label class="checkbox_label"><input class="rpg-tela" data-nome="recap" type="checkbox"> "Onde paramos" quando volto depois de horas</label>
      <label class="checkbox_label"><input class="rpg-tela" data-nome="fundo" type="checkbox"> Fundo da tela acompanha o lugar da história</label>

      <h4>Memória</h4>
      <label class="checkbox_label"><input id="rpg_ativo" type="checkbox"> Compactar a memória automaticamente</label>
      <div class="rpg-linha">
        <label for="rpg_trocas">Trocas recentes que entram inteiras</label>
        <input id="rpg_trocas" class="text_pole" type="number" min="1" max="40" step="1">
      </div>
      <small>1 troca = sua mensagem + a resposta. Essas nunca são resumidas.</small>
      <div class="rpg-linha">
        <label for="rpg_cada">Compactar a cada (trocas novas)</label>
        <input id="rpg_cada" class="text_pole" type="number" min="1" max="40" step="1">
      </div>
      <small>Menor = mais vezes ele para para resumir. Cada resumo leva alguns minutos.</small>
      <div class="rpg-linha">
        <label for="rpg_palavras">Tamanho máximo do resumo (palavras)</label>
        <input id="rpg_palavras" class="text_pole" type="number" min="100" max="3000" step="50">
      </div>
      <small id="rpg_palavras_ajuda"></small>

      <h4>Seu personagem</h4>
      <small>Nível, skills, itens e missões ficam na barra no topo do chat (toque nela para abrir e editar).
      Aqui fica só quem você é: aparência, personalidade e passado. A IA lê, mas nunca muda.</small>
      <textarea id="rpg_ficha" class="text_pole textarea_compact" rows="7"></textarea>

      <h4>Respostas</h4>
      <div class="rpg-linha">
        <label for="rpg_alvo">Tamanho das respostas (palavras)</label>
        <input id="rpg_alvo" class="text_pole" type="number" min="200" max="1200" step="50">
      </div>
      <small>É o que o narrador tenta escrever; ele costuma passar um pouco. 350 = curta, 550 = média, 750 = longa. Vale na próxima resposta.</small>
      <div class="rpg-linha">
        <label for="rpg_resposta">Limite máximo da resposta (tokens)</label>
        <input id="rpg_resposta" class="text_pole" type="number" min="100" max="2048" step="50">
      </div>
      <small>1000 tokens ≈ 750 palavras ≈ 8 a 10 minutos.</small>
      <div class="rpg-linha">
        <label for="rpg_contexto">Contexto (tokens)</label>
        <input id="rpg_contexto" class="text_pole" type="number" min="4096" step="1024">
      </div>
      <small id="rpg_contexto_ajuda"></small>
      <div class="rpg-linha">
        <label for="rpg_temp">Criatividade (temperatura)</label>
        <input id="rpg_temp" class="text_pole" type="number" min="0.3" max="1.5" step="0.05">
      </div>
      <small>0.7 = mais coerente e previsível. 1.1 = mais solto e surpreendente.</small>
      <div class="rpg-linha">
        <label for="rpg_dry">Anti-repetição (DRY)</label>
        <input id="rpg_dry" class="text_pole" type="number" min="0" max="2" step="0.1">
      </div>
      <small>0 desliga. 0.8 é o padrão. Suba se ele repetir frases.</small>

      <h4>Agora</h4>
      <div id="rpg_status" class="rpg-status"></div>
      <div class="rpg-botoes">
        <div id="rpg_compactar" class="menu_button">Compactar agora</div>
        <div id="rpg_trazer" class="menu_button">Trazer de volta as mensagens escondidas</div>
      </div>
      <label for="rpg_resumo">Resumo atual (pode editar; corrija o que estiver errado)</label>
      <textarea id="rpg_resumo" class="text_pole textarea_compact" rows="8"></textarea>
    </div>
  </div>
</div>`;

function atualizarPainel() {
    const conf = config();
    $('#rpg_ativo').prop('checked', conf.ativo); $('.rpg-tela').each(function () { $(this).prop('checked', conf[this.dataset.nome] !== false); });
    $('#rpg_trocas').val(conf.trocasInteiras);
    $('#rpg_cada').val(conf.compactarACada);
    $('#rpg_palavras').val(conf.palavrasResumo); { const { teto } = temChatAberto() ? limiteDoResumo() : { teto: Infinity }; const usa = contar(lerCronica());
        $('#rpg_palavras_ajuda').text(`O resumo guarda a história inteira. Agora tem ${usa} palavras${teto < conf.palavrasResumo ? `; com as respostas deste tamanho cabem ${teto}, e o que passar disso é condensado. Para caber mais, guarde menos trocas inteiras` : ''}.`); }
    $('#rpg_alvo').val(conf.palavrasResposta);
    $('#rpg_resposta').val(lerSlider('#amount_gen'));
    $('#rpg_contexto').val(lerSlider('#max_context'));
    // Durante o modo preciso, mostra os valores do jogador, não os temporários.
    $('#rpg_temp').val(conf.guardado?.temp ?? lerSlider('#temp_textgenerationwebui'));
    $('#rpg_dry').val(conf.guardado?.dry ?? lerSlider('#dry_multiplier_textgenerationwebui'));
    if (limiteContexto) {
        $('#rpg_contexto').attr('max', limiteContexto);
        $('#rpg_contexto_ajuda').text(`O modelo foi ligado com ${limiteContexto} tokens; esse é o máximo. `
            + 'Mais contexto = mais história inteira, mas reler tudo demora mais.');
    }

    const resumo = String($('#memory_contents').val() ?? '');
    if (!$('#rpg_resumo').is(':focus')) $('#rpg_resumo').val(resumo);
    if (!$('#rpg_ficha').is(':focus')) $('#rpg_ficha').val(fichaAtual());

    if (!temChatAberto()) {
        $('#rpg_status').text('Abra um chat para ver o estado da memória.');
        return;
    }
    const chat = ctx().chat;
    const estado = estadoDoChat();
    const visiveis = mensagensVisiveis(chat, estado.escondidoAte);
    const caracteres = visiveis.reduce((soma, i) => soma + (chat[i].mes?.length ?? 0), 0);
    const palavrasResumo = resumo.trim() ? resumo.trim().split(/\s+/).length : 0;
    const faltam = Math.max(0, conf.trocasInteiras * 2 + conf.compactarACada * 2 - visiveis.length);
    const proxima = conf.ativo
        ? `Próxima compactação em ${Math.ceil(faltam / 2)} troca(s).`
        : 'Compactação automática desligada.';
    $('#rpg_status').html(
        `No prompt: resumo de <b>${palavrasResumo}</b> palavras + <b>${visiveis.length}</b> mensagens inteiras `
        + `(≈ ${Math.round(caracteres / 4)} tokens).<br>`
        + `Escondidas (já resumidas): <b>${estado.escondidoAte + 1}</b>. ${proxima}`);
}

function ligarPainel() {
    const salvar = () => { ctx().saveSettingsDebounced(); atualizarPainel(); };
    const inteiro = (v, min, max) => Math.min(max, Math.max(min, Math.round(Number(v) || min)));

    $('.rpg-tela').on('change', function () { config()[this.dataset.nome] = $(this).prop('checked'); salvar(); document.dispatchEvent(new CustomEvent('rpg-tela')); });
    $('#rpg_ativo').on('change', function () { config().ativo = $(this).prop('checked'); salvar(); });
    $('#rpg_trocas').on('change', function () { config().trocasInteiras = inteiro($(this).val(), 1, 40); salvar(); });
    $('#rpg_cada').on('change', function () { config().compactarACada = inteiro($(this).val(), 1, 40); salvar(); });
    $('#rpg_palavras').on('change', function () {
        config().palavrasResumo = inteiro($(this).val(), 100, 2000);
        prepararResumo();
        salvar();
    });
    $('#rpg_alvo').on('change', function () { config().palavrasResposta = inteiro($(this).val(), 200, 1200); salvar(); });
    $('#rpg_resposta').on('change', function () { definirSlider('#amount_gen', inteiro($(this).val(), 100, 2048)); salvar(); });
    $('#rpg_contexto').on('change', function () {
        definirContexto(inteiro($(this).val(), 4096, limiteContexto ?? 32768));
        salvar();
    });
    $('#rpg_temp').on('change', function () {
        definirSlider('#temp_textgenerationwebui', Math.min(1.5, Math.max(0.3, Number($(this).val()) || 0.9)));
        salvar();
    });
    $('#rpg_dry').on('change', function () {
        definirSlider('#dry_multiplier_textgenerationwebui', Math.min(2, Math.max(0, Number($(this).val()) || 0)));
        salvar();
    });
    $('#rpg_resumo').on('change', function () {
        $('#memory_contents').val(String($(this).val())).trigger('input');
        atualizarPainel();
    });
    $('#rpg_ficha').on('change', function () { definirFicha(String($(this).val())); atualizarPainel(); });
    $('#rpg_compactar').on('click', () => compactar(true));
    $('#rpg_trazer').on('click', trazerDeVolta);
}

async function lerLimiteDoBackend() {
    try {
        const resposta = await fetch(`${URL_BACKEND}?t=${Date.now()}`, { cache: 'no-store' });
        if (resposta.ok) { const d = await resposta.json(); limiteContexto = Number(d.contexto) || null; servidorDeFundo = d.fundo || ''; }
    } catch {
        limiteContexto = null;
    }
    // Não deixa o SillyTavern mandar mais contexto do que o modelo foi ligado para aguentar.
    if (limiteContexto && lerSlider('#max_context') > limiteContexto) definirContexto(limiteContexto);
}

jQuery(async () => {
    $('#extensions_settings2').append(HTML);
    config();
    ctx().registerMacro('rpgTamanho', () => tamanho(config().palavrasResposta), 'Tamanho das respostas do narrador');
    restaurarValoresDoJogador();   // caso a página tenha fechado no meio de uma compactação
    ligarPainel();
    prepararResumo();
    await lerLimiteDoBackend();
    atualizarPainel();

    const { eventSource, eventTypes } = ctx();
    $('#memory_contents').on('input', aoMudarResumo);
    // por último, depois que a extensão de resumo do SillyTavern pôs de volta o que ela achou nas mensagens
    for (const ev of ['CHAT_CHANGED', 'MESSAGE_DELETED']) eventSource.makeLast(eventTypes[ev], conciliar);
    eventSource.on(eventTypes.CHAT_CHANGED, () => {
        setTimeout(atualizarPainel, 300);
        // página recarregada no meio da compactação: termina agora (se não houver resposta chegando)
        setTimeout(async () => { if (config().ativo && window.rpgFila && !(await window.rpgFila.pendentes()).resposta) compactar(false); }, 3500);
    });
    eventSource.on(eventTypes.PERSONA_CHANGED, () => setTimeout(atualizarPainel, 300));
    eventSource.on(eventTypes.MESSAGE_SENT, () => setTimeout(atualizarPainel, 300));
    eventSource.on(eventTypes.MESSAGE_DELETED, () => setTimeout(atualizarPainel, 300));
    eventSource.on(eventTypes.CHARACTER_MESSAGE_RENDERED, () => {
        setTimeout(() => {
            atualizarPainel();
            if (config().ativo) compactar(false);
        }, 800);
    });
    eventSource.on(eventTypes.ONLINE_STATUS_CHANGED, async () => { await lerLimiteDoBackend(); atualizarPainel(); });
});
