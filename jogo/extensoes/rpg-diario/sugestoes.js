// Ideias do que fazer (a lâmpada). Quem pensa é o modelo, num pedido só para isso, depois que a resposta acabou: enquanto você lê, ele
// relê a cena inteira, diz o que está na frente do personagem agora e propõe ações. Código puro, testado em mundo/testes/ideias.mjs.
// Aqui ficam o pedido (o fim dele: a história já está na memória do modelo) e a conferência: o que cita skill ou arma que ele não tem,
// gente que não está ali, segredo que ninguém contou ou algo que ele acabou de fazer não chega à tela.
import { mesmaPessoa } from '../rpg-estado/nomes.js';
import { nomeDoItem } from '../rpg-estado/linhas.js';

/** O rótulo que o modelo escreve e o que aparece no botão. */
export const TIPOS = { FIGHT: 'Lutar', SKILL: 'Usar skill', TALK: 'Falar', SNEAK: 'Às escondidas', LOOK: 'Investigar', MOVE: 'Ir', ITEM: 'Usar item', REST: 'Descansar', TRICK: 'Truque' };
export const QUANTAS = 5;
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const custo = (n, tabela) => +(String(tabela[n]?.base || '').match(/(\d+) MP(?! a minute)/)?.[1] || 0);

// "Outras ideias": o modelo copia qualquer frase que o pedido cite, mesmo para dizer que não quer. Por isso as já vistas não entram no pedido (a conferência
// barra as repetidas), e cada leva nova dá uma tarefa a cada linha. Depois da última, volta à primeira.
const LEVAS = [
    ['TRICK | turns something lying, growing or hanging here into a tool', 'TALK | asks somebody quiet what that person knows', 'MOVE | gets to a better spot, and says which', 'REST | looks after somebody hurt, tired or afraid', 'SKILL | a skill used for anything but a fight', 'LOOK | examines one small thing up close'],
    ['LOOK | goes back to something left unexplained earlier', 'TALK | says something personal to one person there', 'ITEM | prepares something for the next danger', 'MOVE | goes where nobody would expect', 'SKILL | a skill together with an item or another skill', 'TRICK | a bluff, or an odd idea that might work'],
];

/** O fim do pedido: vai no lugar da mensagem dele. volta: quantas vezes ele já pediu outras nesta cena. */
export function pedidoDeIdeias(e, { nome = 'the hero', tabela = {}, volta = 0 } = {}) {
    const skills = (e.skills || []).filter(s => custo(s.nome, tabela) <= e.mp).map(s => s.nome); const itens = (e.itens || []).slice(0, 14).map(i => nomeDoItem(i)); const juntos = (e.com || []).filter(Boolean);
    const preso = (e.condicoes || []).includes('Captive'); const leva = LEVAS[(volta % (LEVAS.length + 1)) - 1];
    // o pedido e a resposta juntos têm de caber em ~620 tokens: mais que isso, e o modelo precisa reler o fim da história para voltar a narrar (14 s em vez de 1)
    return `(OOC: The story is paused: no narration, no [System] line, no [Scene] line. The player wonders what ${nome} could do next, at this exact moment, the end of your last reply.
First one line, "NOW:", who is in front of ${nome}, what they just did, what is within reach, 25 words at most.
Then ${QUANTAS + 1} different things ${nome} could do in the next minute, one per line, exactly like this:
KIND | I do this
${leva ? `Kind and purpose of each line, in this order:\n${leva.join('\n')}\n` : `KIND is one of ${Object.keys(TIPOS).join(', ')}. One is careful, one is bold, one uses a skill in a way nobody expects${juntos.length ? `, one involves ${juntos.slice(0, 3).join(' or ')}` : ''}.\n`}After the bar, the words the player would type: first person, 10 to 25 words, plain English.
- Each one answers what is happening now and names the person, the thing or the place it is about.${preso ? `\n- ${nome} is a prisoner: only what a bound or locked up man could try.` : ''}
- The only skills he can use: ${skills.join(', ') || 'none for now'}. He carries only: ${itens.join(', ') || 'nothing'}. HP ${e.hp}/${e.hpMax}.
- Never what he already did, never what comes of it, never a guess about who is behind something.)`;
}

const miolo = (t) => new Set((String(t).toLowerCase().match(/[a-z']+/g) || []).filter(w => w.length > 3));
/** Quanto duas frases dizem a mesma coisa: 0 a 1. */
export function parecidas(a, b) { const x = miolo(a), y = miolo(b); if (!x.size || !y.size) return 0; let n = 0; for (const w of x) if (y.has(w)) n++; return n / Math.min(x.size, y.size); }

const ARMA = /\bmy (?:\w+ ){0,2}?(sword|bow|axe|mace|spear|hammer|shield|crossbow|sling|staff|dagger|knife|torch|rope|lantern|net|potion|elixir|salve|bandage|oil|arrow|whip|scythe|halberd|cloak)s?\b/gi;
const PARECE = { dagger: /dagger|knife|blade/i, knife: /dagger|knife|blade/i, bandage: /bandage|cloth/i, potion: /potion|elixir|draught/i, elixir: /potion|elixir|draught/i };
// começam frase ou são da língua: não são nome de ninguém
const COMUNS = new Set(['The', 'If', 'Then', 'And', 'But', 'What', 'Where', 'Who', 'Why', 'How', 'When', 'You', 'Tell', 'Show', 'We', 'Do', 'Is', 'Are', 'Let', 'My', 'Your', 'It', 'He', 'She', 'They', 'No', 'Yes', 'Give', 'Take', 'Stay', 'Come', 'Go', 'NOW', 'System', 'OOC', 'MP', 'HP']);

/**
 * Lê o que o modelo escreveu e devolve [{ tipo, frase }], já conferido. e: a ficha. op: { tabela, texto: a história recente (o que o jogador já leu), ultima: a última resposta, feitas: as últimas
 * mensagens dele, vistas: ideias já mostradas, fora: recebe os motivos do que não passou }.
 */
export function lerIdeias(bruto, e, { tabela = {}, texto = '', ultima = '', feitas = [], vistas = [], fora = [] } = {}) {
    if (!e || e.morto) return []; const skills = (e.skills || []).map(s => s.nome); const minhas = new Set(skills.map(n => n.toLowerCase())); const leu = `${texto}\n${ultima}`.toLowerCase(); const itens = (e.itens || []).join(' | ');
    const alheias = Object.keys(tabela).filter(n => / /.test(n) && !minhas.has(n.toLowerCase()) && !skills.some(m => m.includes(n))); const saida = [];
    for (const l of String(bruto || '').split('\n')) {
        const m = l.replace(/\*\*/g, '').match(/^\s*(?:[-*•]|\d+[.)])?\s*\[?([A-Z]{4,7})\]?\s*(?:\||:|-|–)\s*(.+)$/); if (!m || !TIPOS[m[1]]) continue;
        let f = m[2].replace(/^["“]([^"”]*)["”]\.?$/, '$1').replace(/\s*\(\d+ MP\)/g, '').replace(/\s*\((?!OOC)[^)]*\)\s*\.?$/, '').replace(/\s+/g, ' ').trim(); if (!/[.!?"”]$/.test(f)) f += '.';
        if (m[1] === 'TALK' && !/^I\b/.test(f) && /[?!]$/.test(f)) f = `I say, "${f}"`;   // só a fala, sem o "I ask"
        const sem = f.replace(/["“][^"”]*["”]/g, ' '); const n = f.split(' ').length; const nao = (motivo) => fora.push(`${motivo}: ${f}`);
        if (!/^I\b/.test(f)) { nao('não é ele falando'); continue; }
        if (n < 5 || n > 48) { nao('tamanho'); continue; }
        if (/\[?System\]|\[Scene|[+-]\s?\d+\s?(?:HP|MP|EXP)\b|\bLEVEL UP\b|\bSKILL STOLEN\b/i.test(f)) { nao('escreve na ficha'); continue; }   // a mensagem dele é um pedido, nunca um resultado
        const alheia = alheias.find(s => new RegExp(`\\b(?:use|using|activate|cast|trigger|with|my)\\b[^.,;]{0,18}\\b${esc(s)}\\b`).test(sem)); if (alheia) { nao(`não tem ${alheia}`); continue; }
        const cara = skills.find(s => new RegExp(`\\b${esc(s)}\\b`, 'i').test(sem) && custo(s, tabela) > e.mp); if (cara) { nao(`sem mana para ${cara}`); continue; }
        const falta = [...sem.matchAll(ARMA)].map(x => x[1].toLowerCase()).find(a => !(PARECE[a] || new RegExp(a, 'i')).test(itens)); if (falta) { nao(`não carrega ${falta}`); continue; }
        if ((e.mortos || []).some(x => new RegExp(`\\b(?:ask|tell|call|signal|warn|help|follow|(?:talk|speak|whisper|shout|listen) to)\\s+${esc(String(x.n || x).split(' ')[0])}\\b`, 'i').test(sem))) { nao('fala com um morto'); continue; }
        // nome próprio que a história ainda não disse: o modelo leu a ficha do lugar, e o jogador não
        const nome = [...sem.matchAll(/(?<=[a-z,;'"] )([A-Z][a-z'’-]{2,})/g)].map(x => x[1].replace(/['’]s$/, '')).find(w => !COMUNS.has(w) && !leu.includes(w.toLowerCase()) && ![...skills, ...(e.itens || [])].some(s => s.toLowerCase().includes(w.toLowerCase()))
            && !(e.com || []).some(c => mesmaPessoa(c, w)) && !(e.missoes || []).some(q => `${q.nome} ${q.obj || ''}`.includes(w))); if (nome) { nao(`ninguém falou de ${nome}`); continue; }
        if (feitas.some(t => parecidas(t, f) > 0.75)) { nao('acabou de fazer'); continue; }
        if (vistas.some(t => parecidas(t, f) > 0.8) || saida.some(x => parecidas(x.frase, f) > 0.7)) { nao('repetida'); continue; }
        saida.push({ tipo: TIPOS[m[1]], frase: f });
    }
    const vez = {}; return saida.map((x, i) => ({ x, i, v: (vez[x.tipo] = (vez[x.tipo] || 0) + 1) })).sort((a, b) => a.v - b.v || a.i - b.i).slice(0, QUANTAS).map(y => y.x);   // um de cada tipo antes de repetir
}

/**
 * Acompanha as ideias de uma cena até ficarem prontas. O modelo escreve palavra por palavra, e cada pergunta volta com a palavra nova: o limite é de tempo, nunca de perguntas.
 * vale(): a cena ainda é esta. buscar(r): o estado novo, { estado, texto }. mostrar(r). aberta(): o painel está na tela. pedir(): ninguém tinha pedido. dorme(ms).
 */
export async function seguir({ vale, buscar, mostrar, aberta, pedir, dorme, agora = Date.now, limite = 600000 }) {
    let r = { estado: '', texto: '' }; const t0 = agora();
    while (agora() - t0 < limite && vale()) {
        r = await buscar(r); if (!vale()) return ''; mostrar(r);
        if (r.estado === 'pronta' || r.estado === 'erro') return r.estado;
        if (r.estado === 'lendo' || r.estado === 'pensando') { await dorme(500); continue; }
        if (!aberta()) return ''; await dorme(r.estado === 'ocupado' ? 4000 : 1500); if (vale() && r.estado === 'nada') await pedir();
    }
    return '';
}
