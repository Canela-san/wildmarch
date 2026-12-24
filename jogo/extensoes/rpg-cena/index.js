// Imagens na hora: o comando /cena pede ao modelo do jogo as tags de cada imagem descrita (usando a cena atual e a
// aparência fixa dos personagens), mostra para você revisar, e manda a fila para o gerador. O modelo do jogo fica
// desligado enquanto as imagens saem e volta sozinho no fim. Cada imagem entra no chat (o modelo não vê) e na
// galeria, com palavras-chave, para voltar a aparecer quando a cena se repetir.
//   /cena the fight with the beetle, close on Canela's face
//   /cena Maddy laughing at the counter | the burning farm at night | Isolde in the bath
const PASTA = '/scripts/extensions/third-party/rpg-cena';
const API = '/api/plugins/rpg-cena';
const ctx = () => SillyTavern.getContext();
let aparencias = [];

const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const limpar = (html) => { const d = document.createElement('div'); d.innerHTML = html || ''; return d.textContent || ''; };

async function carregar() {
    try { aparencias = await (await fetch(`${PASTA}/aparencias.json`, { cache: 'no-cache' })).json(); }
    catch { aparencias = []; }
}

function contexto() {
    const { chat } = ctx();
    const ult = chat.filter(m => !m.is_system).slice(-4);
    let txt = ult.map(m => `${m.name}: ${limpar(m.mes)}`).join('\n\n');
    if (txt.length > 3500) txt = txt.slice(-3500);
    return txt;
}

function personagens(texto) {
    const { name1 } = ctx();
    return aparencias.filter(p => p.nomes.some(n => {
        const nome = n === '{{user}}' ? name1 : n;
        return nome && new RegExp(`\\b${escapar(nome)}\\b`, 'i').test(texto);
    }));
}

async function montarTags(desc, cena) {
    const { name1, generateRaw } = ctx();
    const quem = personagens(`${desc}\n${cena.slice(-1500)}`);
    const fichas = quem.map(p => `- ${p.nomes.filter(n => n !== '{{user}}')[0] || name1}: ${p.a}`).join('\n');
    // a sua regra de etiquetas, se existir um local.json nesta pasta (fora do Git)
    const regra = await fetch('/scripts/extensions/third-party/rpg-cena/local.json').then(r => (r.ok ? r.json() : null)).then(d => d?.regra).catch(() => null) || 'Everyone is dressed; keep the image fit for all audiences.';
    const system = 'You write prompts for the anime image model Animagine XL (Danbooru tags). Answer ONLY in the exact format asked, in English, nothing else.';
    const prompt = `Recent story (for place, time, lighting and situation):
"""
${cena}
"""

The player (${name1}) wants this image: "${desc}"

Fixed appearance of the characters (copy these tags EXACTLY for every character who is in the image):
${fichas || '(no known character named)'}

Rules: start with the count tags (1boy, 1girl, 2girls, 1boy 1girl, no humans...), then each character's fixed tags,
then action and pose, expression, the place and background from the story, time of day and lighting, then framing
(close-up, upper body, cowboy shot, full body, wide shot). 25 to 60 tags. ${regra}

Format:
TITLE: <short English caption, max 6 words>
FORMAT: <portrait for one character, landscape for scenes and groups>
KEYWORDS: <2 to 5 words from the story that should bring this image back: names, places, creatures>
TAGS: <comma-separated tags>`;
    const r = await generateRaw({ prompt, systemPrompt: system, responseLength: 300 });
    const pega = (c) => (r.match(new RegExp(`^\\s*${c}\\s*:\\s*(.+)$`, 'im')) || [])[1]?.trim() || '';
    return {
        titulo: pega('TITLE') || desc.slice(0, 40),
        formato: /portrait/i.test(pega('FORMAT')) ? 'portrait' : 'landscape',
        chaves: pega('KEYWORDS').split(',').map(s => s.trim()).filter(Boolean),
        tags: pega('TAGS') || desc,
    };
}

const paraTexto = (itens) => itens.map((it, i) =>
    `### ${i + 1}\nTITLE: ${it.titulo}\nFORMAT: ${it.formato}\nKEYWORDS: ${it.chaves.join(', ')}\nTAGS: ${it.tags}`).join('\n\n');

function doTexto(t) {
    return t.split(/^###.*$/m).map(b => b.trim()).filter(Boolean).map(b => {
        const pega = (c) => (b.match(new RegExp(`^\\s*${c}\\s*:\\s*(.+)$`, 'im')) || [])[1]?.trim() || '';
        return { titulo: pega('TITLE') || 'Scene', formato: /portrait/i.test(pega('FORMAT')) ? 'portrait' : 'landscape',
                 chaves: pega('KEYWORDS').split(',').map(s => s.trim()).filter(Boolean), tags: pega('TAGS') };
    }).filter(it => it.tags);
}

async function porNoChat(f) {
    const c = ctx();
    const msg = {
        name: 'Imagem', is_user: false, is_system: true, send_date: new Date().toLocaleString(), force_avatar: '',
        mes: `*${f.titulo}*`,
        extra: { media: [{ url: f.url, type: 'image', title: f.titulo, source: 'api' }], inline_image: true },
    };
    c.chat.push(msg);
    c.addOneMessage(msg);
    await c.saveChat();
}

async function acompanhar(total) {
    const vistos = new Set();
    const aviso = toastr.info('Começando...', 'Gerando imagens', { timeOut: 0, extendedTimeOut: 0, tapToDismiss: false });
    while (true) {
        await new Promise(r => setTimeout(r, 5000));
        let e;
        try { e = await (await fetch(`${API}/estado`, { headers: ctx().getRequestHeaders() })).json(); } catch { continue; }
        aviso.find('.toast-message').text(`${e.msg || e.estado} (${(e.feitas || []).length}/${total})`);
        for (const f of e.feitas || []) {
            const chave = f.id || f.titulo;
            if (vistos.has(chave)) continue;
            vistos.add(chave);
            if (f.url) await porNoChat(f); else toastr.error(`${f.titulo}: ${f.erro}`, 'Imagem falhou');
        }
        if (e.estado === 'pronto' || e.estado === 'erro') {
            toastr.clear(aviso);
            if (e.estado === 'erro') toastr.error(e.msg, 'Erro na geração');
            else toastr.success('O modelo do jogo voltou. Pode continuar.', 'Imagens prontas');
            return;
        }
    }
}

async function cena(_args, texto) {
    const c = ctx();
    const pedidos = String(texto || '').split(/\s*\|\s*|\n+/).map(s => s.trim()).filter(Boolean);
    if (!pedidos.length) { toastr.warning('Descreva a imagem: /cena o que você quer ver (várias: separe com |)'); return ''; }
    const est = await (await fetch(`${API}/estado`, { headers: c.getRequestHeaders() }).catch(() => null))?.json?.().catch(() => null);
    if (est && !['pronto', 'erro', 'nenhum'].includes(est.estado)) { toastr.warning('Já tem uma fila sendo gerada.'); return ''; }
    const cenaAtual = contexto();
    const itens = [];
    const aviso = toastr.info('', 'Montando as imagens', { timeOut: 0, extendedTimeOut: 0 });
    for (const [i, d] of pedidos.entries()) {
        aviso.find('.toast-message').text(`O modelo está descrevendo a imagem ${i + 1} de ${pedidos.length}...`);
        try { itens.push(await montarTags(d, cenaAtual)); }
        catch (e) { itens.push({ titulo: d.slice(0, 40), formato: 'landscape', chaves: [], tags: d }); }
    }
    toastr.clear(aviso);
    const minutos = Math.round(itens.length * 4 + 3);
    const html = `<h3>Fila de imagens</h3><div class="rpg-cena-aviso">Revise ou edite antes de gerar. O jogo fica parado
        uns ${minutos} minutos e volta sozinho. As imagens também entram na galeria com as KEYWORDS.</div>`;
    const editado = await c.callGenericPopup(html, c.POPUP_TYPE.INPUT, paraTexto(itens), { rows: 18, wide: true, okButton: 'Gerar' });
    if (!editado) return '';
    const fila = doTexto(String(editado));
    if (!fila.length) { toastr.warning('Nenhuma imagem para gerar.'); return ''; }
    const r = await fetch(`${API}/gerar`, { method: 'POST', headers: c.getRequestHeaders(), body: JSON.stringify({ itens: fila }) });
    if (!r.ok) { toastr.error((await r.json().catch(() => ({}))).erro || 'O servidor recusou.', 'Imagens'); return ''; }
    acompanhar(fila.length);
    return '';
}

jQuery(async () => {
    await carregar();
    const { SlashCommandParser, SlashCommand, SlashCommandArgument, ARGUMENT_TYPE } = ctx();
    SlashCommandParser.addCommandObject(SlashCommand.fromProps({
        name: 'cena',
        callback: cena,
        aliases: ['imagem'],
        unnamedArgumentList: [SlashCommandArgument.fromProps({ description: 'o que você quer ver; várias imagens separadas por |', typeList: [ARGUMENT_TYPE.STRING], isRequired: true })],
        helpString: 'Gera imagens da cena atual. Ex.: /cena Maddy laughing at the counter | the burning farm at night',
    }));
});
