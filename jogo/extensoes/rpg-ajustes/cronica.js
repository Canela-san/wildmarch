// Entradas da crônica (o resumo da história). Código puro, testado em mundo/testes/cronica.mjs.
// O modelo é pequeno: solto, ele continua a história e inventa skills. Aqui ele só lista fatos em tópicos; a data e o
// lugar quem escreve é o código, e um tópico com nome ou número que não está nas cenas é jogado fora.

/** O texto de uma mensagem para o resumo: sem janelas do Sistema (a ficha já guarda os números). */
export function limpar(m, nome) {
    let t = m.mes.replace(/^\s*\*\*\[System\][^\n]*(?:\n(?!\s*\n)[^\n]*)*/gm, '').replace(/^\s*\*\*[^*\n]+ - [^*\n]+\*\*(?:\n(?!\s*\n)[^\n]*)*/gm, '');
    t = t.replace(/\[Scene:[^\]]*\]/g, '').replace(/\(OOC:[^)]*\)/gi, '').replace(/\n{2,}/g, '\n').replace(/^\s*what do you do\?\s*$/gim, '').trim();
    return m.is_user ? `${nome} (the player) decides: ${t}` : t;
}

/** "**Day 1, late afternoon, Wildmarch, shallow forest.**", tirado das linhas de cena. */
export function cabecalho(msgs) {
    const c = msgs.map(m => m.mes.match(/\[Scene:\s*([^|\]]+)\|\s*([^|\]]+)/)).filter(Boolean);
    if (!c.length) return '';
    const [a, z] = [c[0], c.at(-1)]; const quando = a[1].trim() === z[1].trim() ? a[1].trim() : `${a[1].trim()} to ${z[1].trim().replace(new RegExp(`^${a[1].split(',')[0].trim()},\\s*`), '')}`;
    return `**${quando}, ${z[2].trim()}.**`;
}

export function pedido(msgs, nome, pron) {
    const cenas = msgs.map(m => limpar(m, nome)).filter(Boolean).join('\n\n'); const n = Math.max(3, Math.min(9, Math.round(msgs.length * 0.9) + 1));
    const prompt = '[SYSTEM_PROMPT]You extract facts from a campaign log for its game master. You copy only what is written. You never continue the story and never invent names, items, skills or events.[/SYSTEM_PROMPT]'
        + `[INST]Campaign log:\n<<<\n${cenas}\n>>>\n\nList what the game master must remember from this log, in ${n - 1} to ${n + 1} bullet points. Each bullet is one short factual sentence, past tense, third person. `
        + `${nome} is the player character ("you" in the log)${pron}. Useful facts: places reached, people met, what they said or want, how they feel about ${nome}, promises, deals, clues and who gave them, enemies killed, loot, injuries, things left unfinished. `
        + 'Leave out levels, EXP, stats and skills (they are kept elsewhere), scenery, sounds and what is only true for a moment. Do not write what happens next. Write only the bullets.[/INST]- ';
    return { prompt, max: 90 + n * 46, cenas, n };
}

/**
 * Quantas palavras de resumo cabem no pedido. O que sobra do contexto depois da resposta, do que é fixo (regras, mundo, ficha e notas: medido, uns 5300 tokens no pior caso)
 * e das trocas inteiras. Sem esta conta o SillyTavern cortaria as cenas mais antigas em silêncio, sem resumir. trocas: o máximo que chega a ir inteiro (a última do ciclo já dispara o resumo); porTroca: tokens de cada uma.
 */
export function cabem({ contexto = 24576, resposta = 1700, trocas = 11, porTroca = 1250, fixo = 5400 } = {}) {
    return Math.max(300, Math.floor((contexto - resposta - fixo - trocas * porTroca) / 1.38 / 10) * 10);
}

const COMUNS = new Set('The A An He She They It His Her Their Its In On At By To From With After Before When While Then There This That These Those Both Each Every Some One Two Three Four Five Six Seven Eight Nine Ten No Not And But Or As If So For Of Day System Lv'.split(' '));
const RADICAL = (p) => p.toLowerCase().replace(/(?:'s|’s|es|s)$/, '');

/** Separa os tópicos bons. fonte: tudo que o modelo podia usar (cenas, crônica, nome do jogador). */
export function conferir(texto, fonte, nome) {
    const tem = new Set((`${fonte} ${nome}`.match(/[A-Za-zÀ-ÿ'’-]+|\d+/g) || []).map(RADICAL)); const bons = []; const ruins = [];
    const linhas = `- ${texto.trim().replace(/^[-•*]\s*/, '')}`.split('\n').filter(l => l.replace(/[-•*\s]/g, ''));
    const pontuam = linhas.slice(0, -1).filter(l => /[.!?"”)]\s*$/.test(l)).length > linhas.length / 2;
    for (const [i, l] of linhas.entries()) {
        let t = l.replace(/^\s*(?:[-•*]\s*)?(?:\d+[.)]\s+)?/, '').replace(/[*_]/g, '').trim(); if (!t) continue;
        const palavras = t.split(/\s+/);
        const estranhas = [...t.matchAll(/(?<=[a-z,;:()]\s+|["“(])([A-Z][A-Za-zÀ-ÿ'’-]{2,})|(\d+)/g)].map(x => x[1] || x[2]).filter(p => !COMUNS.has(p) && !tem.has(RADICAL(p)));
        // o começo da frase é maiúsculo sempre; só interessa se a segunda palavra também é (nome composto)
        const ini = palavras[0]?.replace(/[^\wÀ-ÿ'’-]/g, ''); if (/^[A-Z]/.test(palavras[1] || '') && !COMUNS.has(ini) && !tem.has(RADICAL(ini))) estranhas.push(ini);
        const motivo = estranhas.length ? `não está nas cenas: ${estranhas.join(', ')}` : palavras.length < 4 ? 'curto' : palavras.length > 45 ? 'longo'
            : /\b(?:Lv|EXP|HP|MP)\b|\((?:SS|S|[A-Z])\)/.test(t) ? 'número de ficha' : /\bskills?\b/i.test(t) && !/["“]/.test(t) ? 'skill (fica na ficha)' : /\b(?:currently|(?:has|have|had)(?: not|n't) yet|(?:is|are|was|were) still (?:present|there|visible|nearby|audible)|continues?)\b/i.test(t) ? 'passageiro' : /^you\b|\byour?\b(?![^"“]*["”])/i.test(t) ? 'narração' : pontuam && i === linhas.length - 1 && !/[.!?"”)]$/.test(t) ? 'cortado' : '';
        if (motivo) ruins.push(`${motivo} | ${t}`); else { if (!/[.!?"”)]$/.test(t)) t += '.'; if (!bons.includes(t)) bons.push(t); }
    }
    return { bons, ruins };
}

// ------------------------------------------------------------------ voltar no chat
// Cada resumo fica guardado junto com o ponto da história até onde ele conta. Quando o chat encolhe (mensagens apagadas, "refazer" logo
// depois de uma compactação, ou uma linha do tempo que volta atrás), vale o último resumo que só conta o que ainda aconteceu, e as mensagens
// que nenhum resumo cobre voltam para o pedido. Sem isso o modelo esquecia de 12 a 22 mensagens.

/** Guarda o resumo que conta até a mensagem `ate`. Os 10 últimos ficam todos; mais para trás, um a cada 45 mensagens. */
export function guardar(lista, ate, t) {
    const l = [...(lista || []).filter(c => c.ate < ate), { ate, t }]; const fica = [];
    l.forEach((c, i) => { if (i >= l.length - 10 || !fica.length || c.ate - fica.at(-1).ate >= 45) fica.push(c); });
    return fica;
}
/** Chat de antes desta versão: o resumo que existe vira o primeiro da lista. Se ele já conta coisas que não estão mais no chat, não serve. */
export function semear(est, t, n) {
    if (est.cronicas) return est.cronicas; const ate = Math.max(est.escondidoAte ?? -1, est.cronicaAte ?? -1);
    return t && ate < n ? [{ ate, t }] : [];
}
/** Como a memória fica com um chat de n mensagens: { t: resumo, mostrar: [de, até] ou null, estado }. As últimas `manter` ficam sempre inteiras,
 *  mesmo as que o resumo já conta: quem volta para logo depois de um resumo precisa da cena, e não só dos tópicos. */
export function acertar(est, n, manter = 0) {
    const cronicas = (est.cronicas || []).filter(c => c.ate < n); const r = cronicas.at(-1) || { ate: -1, t: '' };
    const era = est.escondidoAte ?? -1; const ate = Math.min(era, n - 1); const cabe = n - 1 - manter;
    const corte = Math.max(-1, Math.min(era, r.ate, era - cabe > 4 ? cabe : era));   // apagar uma ou duas mensagens não mexe em nada
    return { t: r.t, mostrar: ate > corte ? [corte + 1, ate] : null, estado: { cronicas, cronicaAte: r.ate, escondidoAte: corte } };
}

/** O tamanho da resposta como o narrador lê ({{rpgTamanho}} na carta): 550 -> "6 to 8 full paragraphs, about 550 words". */
export function tamanho(palavras) {
    const n = Math.min(1200, Math.max(200, Math.round(Number(palavras) || 550))); return `${Math.max(2, Math.round(n / 90))} to ${Math.max(3, Math.round(n / 69))} full paragraphs, about ${n} words`;
}
