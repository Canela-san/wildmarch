// Janelas do System: desenha as linhas [System] das respostas como janelas de jogo.
// Só mexe na tela. O texto da mensagem, o que o modelo lê e o que fica salvo não mudam.

const SYS = /^\s*\[System\]\s*:?\s*/i;
const BARRA = /\b(HP|MP|SP|EXP|XP)\s*:?\s*([\d.,]+)\s*\/\s*([\d.,]+)/g;
const ICONE = { status: '▣', ganho: '✦', quest: '❖', perigo: '⚠', info: '◈' };

function tipoDaLinha(texto) {
    const t = texto.toLowerCase();
    if (/status (window|update)|^\W*status\b|\blv\.? ?\d+.*\bhp\b/.test(t)) return 'status';
    if (/warning|danger|alert|critical|death|hostile|threat|vital signs|\bdied\b|does not get up|captive|^captured|condition gained|\bhp\s*[-−–]\s*\d/.test(t)) return 'perigo';
    if (/quest|mission|objective/.test(t)) return 'quest';
    if (/level up|leveled|new skill|skill (acquired|stolen|fused|upgraded|evolved)|acquired|learned|obtained|gained|unlocked|title|rank up|fusion/.test(t)) return 'ganho';
    return 'info';
}

// Uma linha de ficha sem [System] (ex.: "**STR 1 | AGI 2**") que continua uma janela de status.
function continuaStatus(p) {
    const t = p.textContent.trim();
    if (!t || t.length > 260 || SYS.test(t)) return false;
    const comeca = p.firstElementChild && p.firstElementChild.tagName === 'STRONG' && p.textContent.trim().startsWith(p.firstElementChild.textContent.trim().slice(0, 3));
    return comeca || /\|/.test(t) || /^(lv|hp|mp|str|agi|int|vit|mag|class|skills?|unique skill|titles?|inventory|money|gold)\b/i.test(t);
}

function trocarPrefixo(p, tipo) {
    const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!n.nodeValue.trim()) continue;
        if (SYS.test(n.nodeValue)) {
            n.nodeValue = n.nodeValue.replace(SYS, '');
            const icone = document.createElement('span');
            icone.className = 'rpg-icone';
            icone.textContent = ICONE[tipo];
            p.insertBefore(icone, p.firstChild);
        }
        return;
    }
}

function numero(s) { return Number(String(s).replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.')); }

// Desenha uma barra depois de "HP 14/22", "MP: 9/16", "EXP 35/120", mesmo quando o rótulo está em negrito
// (aí o rótulo e o número ficam em nós de texto diferentes).
function desenharBarras(el) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nos = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) nos.push(n);
    let antes = '';
    for (const n of nos) {
        const texto = n.nodeValue;
        const re = /([\d.,]+)\s*\/\s*([\d.,]+)/g;
        const frag = document.createDocumentFragment();
        let resto = 0; let m; let mudou = false;
        while ((m = re.exec(texto))) {
            const rotulo = (antes + texto.slice(0, m.index)).match(/\b(HP|MP|SP|EXP|XP)\s*:?\s*$/i);
            if (!rotulo) continue;
            const fimNum = m.index + m[0].length;
            frag.append(texto.slice(resto, fimNum));
            const atual = numero(m[1]); const max = numero(m[2]);
            if (max > 0) {
                const barra = document.createElement('span');
                barra.className = `rpg-barra rpg-barra-${rotulo[1].toLowerCase()}`;
                const cheio = document.createElement('span');
                cheio.style.width = `${Math.max(0, Math.min(100, (atual / max) * 100))}%`;
                barra.append(cheio);
                frag.append(barra);
            }
            resto = fimNum; mudou = true;
        }
        antes = (antes + ' ' + texto).slice(-20);
        if (!mudou) continue;
        frag.append(texto.slice(resto));
        n.replaceWith(frag);
    }
}

// Um parágrafo com várias linhas (separadas por <br>) vira um parágrafo por linha, para cada linha
// [System] ganhar o próprio ícone e cor.
function separarLinhas(p) {
    if (!p.querySelector(':scope > br')) return [p];
    const partes = [];
    let atual = document.createElement('p');
    for (const no of [...p.childNodes]) {
        if (no.nodeName === 'BR') { partes.push(atual); atual = document.createElement('p'); continue; }
        atual.append(no);
    }
    partes.push(atual);
    const linhas = partes.filter(q => q.textContent.trim());
    p.replaceWith(...linhas);
    return linhas;
}

// Bloco de status escrito sem [System] (ex.: "Canela - Reincarnator / Lv 1 | HP 50/50 ...").
function ehStatus(p) {
    const t = p.textContent;
    return /\bLv\.?\s*:?\s*\d+/i.test(t) && /\bHP\s*:?\s*\d+\s*\/\s*\d+/i.test(t);
}

// Item de menu do System: "[1] Skill Plunder (EX): ...", "[A] Saltmere: ...".
const OPCAO = /^\s*\[(\d{1,2}|[A-Z])\]\s/;

// "[Scene: Day 1, dusk | Greywater | With: Maddy | HP 90/110 | MP 40/75]" vira uma etiqueta discreta.
const CENA = /^\s*\[?\s*Scene\s*:\s*(.+?)\]?\s*$/i;
function desenharCena(p) {
    const m = p.textContent.match(CENA); if (!m) return false;
    const [quando, onde, ...resto] = m[1].split('|').map(s => s.trim());
    const div = document.createElement('div'); div.className = 'rpg-cena-linha';
    const por = (icone, texto) => { if (!texto) return; const s = document.createElement('span'); s.textContent = `${icone} ${texto}`; div.append(s); };
    por('◷', quando); por('⌖', onde);
    const com = resto.find(r => /^With/i.test(r))?.replace(/^With:?\s*/i, '');
    if (com && !/^nobody$/i.test(com)) por('☗', com);
    p.replaceWith(div);
    return true;
}

function processar(mesText) {
    if (mesText.querySelector('textarea')) return;
    for (const p of [...mesText.children]) if (p.tagName === 'P' && /^\s*\[?\s*Scene\s*:/i.test(p.textContent)) desenharCena(p);
    if (mesText.querySelector('.rpg-janela')) return;
    for (const p of [...mesText.children]) {
        if (p.tagName !== 'P') continue;
        if (/\[System\]/i.test(p.textContent)) separarLinhas(p);
        else if (ehStatus(p)) separarLinhas(p).forEach(q => q.classList.add('rpg-statusbloco'));
    }
    const filhos = [...mesText.children];
    let i = 0;
    while (i < filhos.length) {
        const p = filhos[i];
        if (p.tagName !== 'P' || !(SYS.test(p.textContent) || OPCAO.test(p.textContent) || p.classList.contains('rpg-statusbloco'))) { i++; continue; }
        // junta as linhas [System] seguidas (e as linhas de ficha logo depois de um status) numa janela só
        const grupo = [];
        let temStatus = false;
        while (i < filhos.length && filhos[i].tagName === 'P') {
            const q = filhos[i];
            if (SYS.test(q.textContent)) {
                const tipo = tipoDaLinha(q.textContent.replace(SYS, ''));
                if (tipo === 'status' || /\bhp\b.*\d+\s*\/\s*\d+/i.test(q.textContent)) temStatus = true;
                q.classList.add('rpg-linha', `rpg-l-${tipo}`);
                trocarPrefixo(q, tipo);
            } else if (OPCAO.test(q.textContent)) {
                q.classList.add('rpg-linha', 'rpg-l-opcao');
            } else if (q.classList.contains('rpg-statusbloco')) {
                temStatus = true;
                q.classList.add('rpg-linha', 'rpg-l-ficha');
            } else if (temStatus && continuaStatus(q)) {
                q.classList.add('rpg-linha', 'rpg-l-ficha');
            } else break;
            grupo.push(q); i++;
        }
        const janela = document.createElement('div');
        janela.className = 'rpg-janela' + (temStatus ? ' rpg-janela-status' : '');
        grupo[0].before(janela);
        janela.append(...grupo);
        // campos separados por "|" viram blocos que não quebram no meio (fica arrumado no celular)
        for (const q of grupo) {
            if (!q.textContent.includes('|')) continue;
            // refeito a partir do texto puro: dividir o HTML no "|" quebraria um negrito que cobre vários campos
            const icone = q.querySelector(':scope > .rpg-icone');
            const texto = q.textContent.replace(icone?.textContent ?? '', '');
            q.replaceChildren(...(icone ? [icone] : []), ...texto.split('|').map(s => s.trim()).filter(Boolean).map(campo => {
                const span = document.createElement('span');
                span.className = 'rpg-campo';
                const m = campo.match(/^([^:\d]{1,24}?)(:\s*|\s+(?=\d))(.*)$/);
                if (m) { const b = document.createElement('strong'); b.textContent = m[1] + (m[2].includes(':') ? ':' : ''); span.append(b, ' ' + m[3]); }
                else span.textContent = campo;
                return span;
            }));
        }
        desenharBarras(janela);
    }
}

function processarTudo(raiz = document) {
    raiz.querySelectorAll('#chat .mes[is_user="false"] .mes_text').forEach(processar);
}

jQuery(() => {
    const chat = document.getElementById('chat');
    if (!chat) return;
    // Roda dentro do próprio observador (antes de a tela ser pintada), então não pisca no streaming.
    const obs = new MutationObserver(() => {
        obs.disconnect();
        try { processarTudo(); } finally { obs.observe(chat, { childList: true, subtree: true }); }
    });
    obs.observe(chat, { childList: true, subtree: true });
    processarTudo();
});
