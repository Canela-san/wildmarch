// Respostas em segundo plano: você pode sair da página (ou o celular pode suspendê-la) enquanto o modelo escreve.
// Em vez de ligar a página direto ao modelo, o pedido vai para o plugin rpg-fila, que gera tudo no PC. A página só
// acompanha o texto e reconecta quando volta. Se a página foi recarregada no meio, ela busca a resposta que ficou
// pronta e termina de colocá-la no chat.

const API = '/api/plugins/rpg-fila';
const ALVO = '/api/backends/text-completions/generate';
const original = window.fetch.bind(window);
const ctx = () => SillyTavern.getContext();
const espera = (ms) => new Promise(r => setTimeout(r, ms));
let tipoAtual = 'normal'; let anexar = null; let ultima = null; let retomando = false;
const acordar = new Set();   // leituras em andamento, para refazer assim que a página volta

let escondidaDesde = 0;
document.addEventListener('visibilitychange', async () => {
    if (document.hidden) { escondidaDesde = Date.now(); return; }
    if (escondidaDesde && Date.now() - escondidaDesde > 15000 && await chatMudouFora()) return;
    for (const f of acordar) f();
});

/** Você jogou em outro aparelho enquanto esta página dormia? Então ela recarrega, em vez de salvar o chat velho por cima. */
async function chatMudouFora() {
    const c = ctx(); const p = c.characters?.[c.characterId]; const nome = c.getCurrentChatId?.();
    if (!p || !nome || c.groupId) return false;
    try {
        const r = await original('/api/chats/get', { method: 'POST', headers: c.getRequestHeaders(), cache: 'no-store', body: JSON.stringify({ ch_name: p.name, file_name: nome, avatar_url: p.avatar }) });
        const la = r.ok ? await r.json() : null; if (!Array.isArray(la) || !la.length) return false;
        const n = la.filter(m => m.mes !== MARCA).length - 1; const aqui = ctx().chat.length;
        // com a resposta ainda chegando aqui, o chat salvo só tem o mesmo tamanho se outro aparelho já a terminou
        const outroTerminou = ultima && n === aqui && ['normal', undefined].includes(tipoAtual) && !la.at(-1).is_user && !ctx().chat.at(-1)?.is_user;
        if (ctx().getCurrentChatId?.() !== nome || !(n > aqui || outroTerminou)) return false;
        const rascunho = document.querySelector('#send_textarea')?.value; if (rascunho) sessionStorage.setItem('rpgRascunho', rascunho);
        saindo = true; location.reload(); return true;
    } catch { return false; }
}
// Ao sair ou recarregar, o SillyTavern aborta a resposta sozinho (beforeunload). Isso não é o botão Parar: o PC continua.
let saindo = false;
for (const ev of ['beforeunload', 'pagehide']) window.addEventListener(ev, () => { saindo = true; setTimeout(() => { saindo = false; }, 4000); }, { capture: true });
window.addEventListener('online', () => { for (const f of acordar) f(); });

const mandar = (rota, dados) => original(`${API}${rota}`, { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify(dados || {}) });

/** Lê uma tarefa até o fim, em pedaços. Aguenta a conexão cair: espera e tenta de novo de onde parou. */
export async function* ler(id, sinal) {
    let de = 0; let falhas = 0;
    while (true) {
        if (sinal?.aborted) return;
        const c = new AbortController(); const corta = () => c.abort();
        const limite = setTimeout(corta, 28000); acordar.add(corta); sinal?.addEventListener('abort', corta, { once: true });
        let r = null;
        try {
            const x = await original(`${API}/ler/${id}?de=${de}`, { signal: c.signal, cache: 'no-store' });
            if (x.status === 404) throw Object.assign(new Error('A resposta se perdeu porque o SillyTavern foi reiniciado.'), { fatal: true });
            if (x.ok) r = await x.json();
        } catch (e) { if (e.fatal) throw e; }
        clearTimeout(limite); acordar.delete(corta); sinal?.removeEventListener('abort', corta);
        if (!r) { falhas++; await espera(document.hidden ? 3000 : Math.min(4000, 400 * falhas)); continue; }
        falhas = 0; de += r.texto.length;
        if (r.texto || r.fim) yield r;
        if (r.fim) return;
        await espera(150);
    }
}

async function pelaFila(opc) {
    const c = ctx(); const chat = c.chat || []; const corpo = JSON.parse(opc.body);
    let id = null;
    if (anexar) { id = anexar; anexar = null; } else {
        const conversa = !['quiet', 'impersonate'].includes(tipoAtual);
        if (conversa) {   // frases gastas, repetidas ou que entregariam uma trama: o gerador volta atrás e escreve outra coisa
            // depois da cena o modelo às vezes escreve as próprias notas secretas: a escrita para ali
            const para = ["\n[Director", "\n[GAME STATE", "\n[Already decided", "\n[Secret", "\n[Note", "\n(Director", "\n[System Note", "\n[Reply"];
            for (const k of ['stop', 'stopping_strings']) corpo[k] = [...new Set([...(corpo[k] || []), ...para])];
            try { const p = window.rpgEstado?.proibidas?.() || []; if (p.length) corpo.banned_tokens = corpo.banned_strings = p;
                const q = corpo.dry_sequence_breakers, lista = Array.isArray(q) ? q : JSON.parse(q || '[]'); const nova = window.rpgEstado?.quebras?.(lista); if (nova && corpo.dry_multiplier > 0) corpo.dry_sequence_breakers = Array.isArray(q) || !q ? nova : JSON.stringify(nova); } catch (e) { console.error('[rpg-segundoplano]', e); }
        }
        const depois = conversa ? window.rpgAjustes?.resumoDepois?.(corpo) : null;
        const r = await mandar('/gerar', { corpo, chat: c.getCurrentChatId?.() || '', tipo: tipoAtual, n: chat.length, trocas: chat.at(-1)?.swipes?.length ?? 0, depois });
        if (!r.ok) return original(ALVO, opc);   // plugin fora do ar: do jeito antigo
        id = (await r.json()).id;
    }
    if (!['quiet', 'impersonate'].includes(tipoAtual)) ultima = id;
    const sinal = opc.signal; const cod = new TextEncoder();
    // o botão Parar cancela no PC também. Sair da página não: o pedido de parada espera um instante e, se a página
    // estiver saindo, não chega a ser feito (o SillyTavern aborta por conta própria ao sair).
    sinal?.addEventListener('abort', () => {
        if (ultima === id) ultima = null;
        setTimeout(() => { if (!saindo) mandar(`/parar/${id}`); }, 400);
    }, { once: true });
    const leitor = ler(id, sinal);
    const primeiro = await leitor.next();
    if (sinal?.aborted) throw new DOMException('Aborted', 'AbortError');
    const p = primeiro.value;
    if (!p || (p.estado === 'erro' && !p.texto)) throw new Error(p?.erro || 'O modelo não respondeu.');
    const fluxo = new ReadableStream({
        async start(ctl) {
            try {
                if (p.texto) ctl.enqueue(cod.encode(p.texto));
                if (!p.fim) for await (const x of leitor) if (x.texto) ctl.enqueue(cod.encode(x.texto));
                if (sinal?.aborted) ctl.error(new DOMException('Aborted', 'AbortError')); else ctl.close();
            } catch (e) { ctl.error(e); }
        },
    });
    return new Response(fluxo, { status: p.status || 200, headers: { 'Content-Type': corpo.stream ? 'text/event-stream' : 'application/json' } });
}

window.fetch = function (url, opc) {
    if (opc?.body && String(typeof url === 'string' ? url : url?.url || '').endsWith(ALVO)) return pelaFila(opc);
    return original(url, opc);
};

// ------------------------------------------------------------- a página foi recarregada no meio de uma resposta

async function pendentes() {
    const chat = ctx().getCurrentChatId?.(); if (!chat) return {};
    try { const r = await original(`${API}/pendente?chat=${encodeURIComponent(chat)}`, { cache: 'no-store' }); return r.ok ? await r.json() : {}; } catch { return {}; }
}

async function retomar() {
    if (retomando || anexar || ultima) return;
    retomando = true;
    try {
        const c = ctx(); const id = c.getCurrentChatId?.(); const { resposta: t } = await pendentes();
        if (!t || ctx().getCurrentChatId?.() !== id) return;
        const chat = c.chat; const fim = chat.at(-1); if (!fim) return;
        let tipo = null;
        if (['normal', 'regenerate'].includes(t.tipo) && fim.is_user && chat.length === t.n) tipo = 'normal';
        else if (t.tipo === 'regenerate' && !fim.is_user && chat.length === t.n + 1) tipo = 'regenerate';
        else if (t.tipo === 'swipe' && !fim.is_user && chat.length === t.n && (fim.swipes?.length ?? 1) <= t.trocas) tipo = 'swipe';
        else if (t.tipo === 'continue' && !fim.is_user && chat.length === t.n) tipo = 'continue';
        if (!tipo) { mandar(`/entregue/${t.id}`); return; }   // já está no chat
        toastr.info(t.estado === 'pronta' ? 'A resposta ficou pronta enquanto você estava fora.' : 'O modelo continua escrevendo; acompanhando daqui.', 'RPG', { timeOut: 5000 });
        anexar = t.id;
        if (tipo === 'swipe') await c.swipe.right(); else await c.generate(tipo);
    } catch (e) { console.error('[rpg-segundoplano]', e); } finally { anexar = null; retomando = false; }
}

// ------------------------------------------------------------- leitura antecipada
// Antes de escrever, o modelo relê o contexto (30 a 60 s parado). Aqui ele faz isso enquanto você ainda está lendo: assim que
// a resposta termina, a página monta o próximo pedido com uma mensagem de mentira no lugar da sua e o PC já vai lendo até ali.

const MARCA = '\u2063RPGAQUI\u2063'; let relogio = null; let falsa = null; let ensaiado = null; let base = null;   // base: o último pedido lido antes, e de qual história
// Você pode mandar a mensagem no mesmo instante em que a leitura antecipada começa. As duas nunca podem montar o pedido ao
// mesmo tempo, senão a sua sai com a preparação da outra (sem a viagem, o dado e as notas do diretor): se a sua começou,
// a leitura desiste; se a leitura já está montando, a sua espera ela acabar (menos de um segundo).
let comecou = 0; let montando = null;
const respondendo = () => !!(ultima || anexar || retomando || document.body.dataset.generating || Date.now() - comecou < 4000);
const tirarFalsa = () => { const chat = ctx().chat; delete chat.slice; if (!falsa) return; const i = chat.indexOf(falsa); if (i >= 0) chat.splice(i, 1); falsa = null; };
/** O SillyTavern salva o chat a partir de chat.slice(). Enquanto a mensagem falsa existe, essa cópia já sai sem ela (outra
 *  extensão salvando bem nesse instante a gravava no arquivo). */
function porFalsa(chat, m) {
    falsa = m; chat.push(m);
    Object.defineProperty(chat, 'slice', { configurable: true, enumerable: false, value(...a) { return Array.prototype.filter.call(this, x => x !== m).slice(...a); } });
}

function aquecer(ms = 1200) { clearTimeout(relogio); relogio = setTimeout(() => lerAntes().catch(e => { tirarFalsa(); console.warn('[rpg-segundoplano] leitura antecipada', e); }), ms); }

async function lerAntes() {
    const c = ctx(); const chat = c.chat; const fim = chat?.at(-1); const id = c.getCurrentChatId?.();
    if (!id || c.groupId || c.mainApi !== 'textgenerationwebui' || c.onlineStatus === 'no_connection' || !fim || fim.is_user || fim.is_system) return;
    if (respondendo()) return aquecer(1000);
    const estado = await (await original(`${API}/ocupado`, { cache: 'no-store' })).json(); if (estado.ocupado) return aquecer(2000);
    if (ctx().getCurrentChatId?.() !== id || respondendo() || ctx().chat.at(-1) !== fim) return aquecer();
    ensaiado = null; porFalsa(chat, { name: c.name1, is_user: true, is_system: false, send_date: new Date().toISOString(), mes: MARCA, extra: { rpgMarca: true } });
    montando = Promise.resolve(c.generate('normal', { automatic_trigger: true }, true)).finally(() => { tirarFalsa(); montando = null; });
    await montando; if (respondendo()) return;   // você já mandou a sua: não há o que adiantar
    const corte = String(ensaiado?.prompt || '').indexOf(MARCA); if (corte < 400) return;
    base = { id, fim, corpo: { ...ensaiado, prompt: ensaiado.prompt.slice(0, corte), stream: true } };
    await mandar('/aquecer', { corpo: base.corpo, pensar: paraPensar() }); document.dispatchEvent(new Event('rpg-lido'));
}
/** O pedido das ideias (rpg-diario): entra no lugar da mensagem dele, em cima do que o modelo acabou de ler. */
function paraPensar(op) {
    const x = window.rpgDiario?.pedidoDeIdeias?.(op); if (!x || !/\[INST\]\s*$/.test(base?.corpo.prompt || '')) return null;
    return { chave: x.chave, max: 380, texto: `${x.texto}[/INST]`, ajustes: { temperature: 0.8, dry_multiplier: 0, xtc_probability: 0, ignore_eos_token: false } };
}

window.rpgFila = {
    aquecer,
    /** Pede ideias agora (outras, ou as que não vieram). Devolve false se o modelo ainda não leu esta cena: a leitura começa e as ideias vêm junto. */
    async pensar(op) {
        const c = ctx(); if (respondendo()) return false; if (!base || base.id !== c.getCurrentChatId?.() || base.fim !== c.chat.at(-1)) { aquecer(100); return false; }
        const r = await mandar('/aquecer', { corpo: base.corpo, pensar: paraPensar(op) }); return r.ok && (await r.json()).estado !== 'ocupado';
    },
    /** O estado das ideias de uma cena: { estado, texto }. Com `antes`, espera mudar. */
    async ideias(chave, antes) {
        try { const r = await original(`${API}/ideias?chave=${encodeURIComponent(chave)}&de=${antes?.texto?.length || 0}&estado=${antes?.estado || ''}`, { cache: 'no-store' }); return r.ok ? await r.json() : { estado: 'nada', texto: '' }; } catch { return { estado: 'nada', texto: '' }; }
    },
    /** Pede um texto ao modelo pelo PC (usado pelo resumo). Devolve só o texto escrito. */
    async pedir(corpo, dados = {}) {
        const r = await mandar('/gerar', { corpo, chat: ctx().getCurrentChatId?.() || '', tipo: 'resumo', ...dados });
        if (!r.ok) throw new Error('O serviço de segundo plano não respondeu.');
        return this.esperar((await r.json()).id);
    },
    async esperar(id) {
        let bruto = ''; for await (const x of ler(id)) { bruto += x.texto; if (x.estado === 'erro') throw new Error(x.erro); }
        await mandar(`/entregue/${id}`);
        let texto = '';
        for (const l of bruto.split('\n')) { if (!l.startsWith('data:') || l.includes('[DONE]')) continue; try { texto += JSON.parse(l.slice(5)).choices?.[0]?.text ?? ''; } catch { /* linha incompleta */ } }
        return texto.trim();
    },
    pendentes,
};

jQuery(() => {
    const rascunho = sessionStorage.getItem('rpgRascunho');
    if (rascunho) { sessionStorage.removeItem('rpgRascunho'); setTimeout(() => { const t = document.querySelector('#send_textarea'); if (t && !t.value) { t.value = rascunho; t.dispatchEvent(new Event('input', { bubbles: true })); } }, 3000); }
    const { eventSource, eventTypes: T } = ctx();
    eventSource.makeFirst(T.GENERATION_STARTED, async (tipo, _o, ensaio) => {
        if (ensaio) return;
        comecou = Date.now(); clearTimeout(relogio);
        if (montando) await Promise.race([montando.catch(() => {}), espera(5000)]);
        tirarFalsa(); tipoAtual = tipo || 'normal';
    });
    eventSource.on(T.GENERATE_AFTER_DATA, (d, ensaio) => { if (ensaio && falsa) ensaiado = d; });
    eventSource.on(T.CHAT_CHANGED, () => { const f = ctx().chat?.at(-1); if (f?.extra?.rpgMarca || f?.mes === MARCA) ctx().chat.pop(); });   // só se o chat tiver sido salvo bem naquele instante
    for (const ev of ['MESSAGE_RECEIVED', 'MESSAGE_SWIPED', 'MESSAGE_EDITED', 'MESSAGE_DELETED', 'CHAT_CHANGED']) eventSource.on(T[ev], () => aquecer(ev === 'CHAT_CHANGED' ? 2500 : 800));
    // só conta como entregue depois que o chat foi salvo com a resposta
    eventSource.on(T.GENERATION_ENDED, () => { const id = ultima; if (!id) return; ultima = null; setTimeout(() => mandar(`/entregue/${id}`), 2500); });
    eventSource.on(T.CHAT_CHANGED, () => setTimeout(retomar, 900));
});
