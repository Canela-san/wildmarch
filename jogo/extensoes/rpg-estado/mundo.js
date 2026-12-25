// O mundo por região. Cada lugar tem a própria memória (mundo/regioes/*.py -> mundo.json) e só entra no pedido o que é de onde a
// história está; o resto do mundo vira uma linha ("Valecrest: 8 days away"). Também cuida das viagens, dos ganchos para outros
// lugares e das notícias. O modelo não decide nada disso: ele recebe pronto.
import { primeiro, citado, mesmaPessoa } from './nomes.js';
import { BRAVO, esc, sorteio, terreno, usarMundo } from './combate.js';

const proprio = (k) => /^[A-Z]/.test(k) || /\s[A-Z]/.test(k);
const padrao = (k) => { const m = k.match(/^the (.+)$/); return m ? `[Tt]he ${esc(m[1])}` : esc(k); };   // "the Waiting" exige o artigo: "waiting room" não é o acampamento
const reNome = (k) => new RegExp(`(?<![\\w'’-])${padrao(k)}(?![\\w-])`, proprio(k) ? '' : 'i');
const peso = (k) => (proprio(k) ? 3 : /\s/.test(k) ? 2 : 1);
const conta = (t) => t.split(/\s+/).filter(Boolean).length;
const semFala = (t) => String(t || '').replace(/["“][^"”]*["”]/g, ' ');

export function preparar(d) {
    const M = { ...d, porId: {} };
    for (const r of M.regioes) {
        M.porId[r.id] = r; r.res = r.nomes.map(reNome);
        for (const p of r.povoados) {
            const dentro = d.entradas.filter(x => x.em === p.nome && x.r.includes(r.id)).flatMap(x => x.k.filter(proprio));
            p.res = [...new Set([...p.nomes, ...dentro])].map(reNome);
            p.ap = Object.entries(p.apelidos).map(([k, v]) => [k, new RegExp(`\\b(?:${v})\\b`, 'i')]);
        }
    }
    for (const x of M.entradas) { x.res = x.k.map(k => ({ re: reNome(k), p: peso(k) })); x.n = conta(x.x); }
    // parada que já é de uma região (Fort Harrow, Wrack Island) fica com ela; as outras são "da estrada"
    M.paradas = M.rotas.flatMap(r => r.paradas.map(p => ({ ...p, rota: r, res: p.chaves.map(reNome) })));
    for (const p of M.paradas) p.reg = M.regioes.find(r => r.id !== 'estradas' && r.res.some(x => x.test(p.nome) || p.chaves.some(k => x.test(k))))?.id || 'estradas';
    M.porId.estradas?.res.push(...M.paradas.filter(p => p.reg === 'estradas').flatMap(p => p.res));
    // nomes que o jogador usa para dizer aonde vai
    const alvos = [];
    for (const r of M.regioes) if (r.id !== 'estradas') {
        for (const p of r.povoados) alvos.push({ n: p.nome, reg: r.id, povoado: p.nome });
        for (const n of [r.curto, ...r.chamam, ...r.nomes.filter(n => r.nome.includes(n.replace(/^the /, '')))]) alvos.push({ n, reg: r.id, povoado: r.capital });
    }
    for (const p of M.paradas) alvos.push({ n: p.nome, reg: p.reg, parada: p.nome });
    const vistos = new Set();
    M.alvos = alvos.map(a => ({ ...a, exata: /^The /.test(a.n) || /^[A-Z].* /.test(a.n), n: a.n.replace(/^the /i, '') })).filter(a => a.n && !vistos.has(a.n) && vistos.add(a.n)).sort((a, b) => b.n.length - a.n.length);
    usarMundo?.(M);
    return M;
}

// ------------------------------------------------------------------ onde estamos

// "The Salt Road, toward Saltmere": o destino não é onde ele está
const RUMO = /\b(?:to|toward|towards|for|from|leaving|bound for|(?:north|south|east|west|short|days?|miles?) of)\s+(?:the\s+)?[A-Z][\w'’-]*(?:\s+[A-Z][\w'’-]*)*/g;
const NA_ESTRADA = /\b(?:road|highway|track|trail|coach|cart|wagon|barge|packet|aboard|deck|riverboat|sleigh|caravan|crossing|milestone|on the way|journey)\b/i;
function acha(t, M) {
    const l = []; for (const r of M.regioes) for (const re of r.res) { const m = re.exec(t); if (m) l.push({ id: r.id, i: m.index, n: m[0].length }); }
    return l.sort((a, b) => a.i - b.i || b.n - a.n);
}
/** Região do lugar escrito na linha de cena. Nome desconhecido não muda nada: continua onde estava. dica: para onde ele estava indo (lá, até o nome de uma rua basta). */
export function regiaoDe(lugar, antes, M, dica = '') {
    const t = String(lugar || ''); if (!t || !M) return antes || '';
    const achadas = acha(t.replace(RUMO, ' '), M);
    if (antes !== 'estradas' && achadas.some(x => x.id === antes)) return antes;   // "Greywater, King's Road gate" ainda é Greywater
    if (achadas.length) return achadas[0].id;
    if (dica && M.porId[dica]?.povoados.some(p => p.res.some(re => !re.flags && re.test(t)))) return dica;
    const citadas = acha(t, M).filter(x => x.id !== antes);
    if (citadas.length && NA_ESTRADA.test(t)) return 'estradas';
    return antes || acha(t, M)[0]?.id || '';
}
/** Cidade onde a cena está ('' no mato). lugares: do mais novo para o mais velho. */
export function povoadoDe(lugares, reg, M) {
    const r = M.porId[reg]; if (!r) return '';
    for (const l of lugares) {
        if (!l) continue; if (regiaoDe(l, reg, M) !== reg) return '';
        const v = r.povoados.map(p => ({ p, i: Math.min(...p.res.map(re => re.exec(l)?.index ?? 999)) })).filter(x => x.i < 999).sort((a, b) => (a.p.nome === r.capital) - (b.p.nome === r.capital) || a.i - b.i)[0];   // "Valecrest, Astralis Academy": é na escola, e não na cidade
        if (v) return v.p.nome;
        if (BRAVO.has(terreno(l))) return '';
    }
    return '';
}
/** Fichas que as palavras comuns do jogador querem dizer ali: "the inn" em Greywater -> Last Lantern. [["inn", "Last Lantern"]] */
// outros jeitos de dizer, em inglês e em português: "where can I sleep here?" é a estalagem daquela cidade
const ONDE = '\\b(?:somewhere|some ?place|a place|the place|where|anywhere)\\b[^.!?]{0,40}\\b';
const JEITOS = [
    [`${ONDE}(?:sleep|stay|rest|lodge|spend the night)\\b|\\b(?:spend|stay|sleep)(?: for)? the night\\b|\\b(?:rent|get|find|take|want|need|pay for|book|look(?:ing)? for|search(?:ing)? for|ask (?:for|about))\\b[^.!?]{0,16}\\b(?:room|bed)\\b|\\b(?:estalagem|pousada|hospedar\\w*|hospedaria|um quarto|dormir)\\b`, 'inn'],
    [`${ONDE}(?:drink|eat)\\b|\\b(?:have|get|buy|want|need|order|find|look(?:ing)? for) (?:a |some |another )?(?:drink|meal|beer|ale|food|wine|(?:something|anything) to (?:eat|drink))\\b|\\bsomething to (?:eat|drink)\\b|\\b(?:taverna|taberna|cerveja)\\b`, 'tavern'],
    [`${ONDE}(?:buy|sell|trade)\\b|\\bgo shopping\\b|\\b(?:mercado|feira|loja)\\b`, 'market'],
    [`\\b(?:heal|treat|stitch|clean|bandage) (?:my|his|her|the|our) (?:wounds?|arm|leg|cuts?|burns?|side|injur\\w+)\\b|\\b(?:curandeir[oa]|m[eé]dic[oa]|cura)\\b`, 'healer'],
    ['\\b(?:repair|sharpen|mend|reforge|fix) (?:my|the|his|her) (?:sword|dagger|blade|knife|armor|shield|axe|spear|gear)\\b|\\b(?:ferreir[oa]|forja)\\b', 'smith'],
    ['\\b(?:find|look(?:ing)? for|need|want|get) (?:some |honest |paid )?(?:work|a job|a contract|a quest|a bounty)\\b|\\b(?:guilda|quadro de miss\\w+)\\b', 'guild'],
    ['\\b(?:padre|igreja|templo|capela)\\b', 'priest'], ['\\b(?:os |um |o )guardas?\\b', 'guard'], ['\\bbiblioteca\\b', 'library'],
].map(([r, w]) => [new RegExp(r, 'i'), w]);
export function apelidos(texto, reg, povoado, M) {
    const p = M.porId[reg]?.povoados.find(x => x.nome === povoado); if (!p) return [];
    const t = [String(texto), ...JEITOS.filter(([re]) => re.test(String(texto))).map(([, w]) => w)].join(' . ');
    return p.ap.map(([k, re]) => [t.match(re)?.[0]?.toLowerCase(), k]).filter(([w]) => w).slice(0, 5);
}

// ------------------------------------------------------------------ caminhos

export function caminho(de, para, M) {
    if (de === para) return { dias: 0, trechos: [] };
    const dist = { [de]: 0 }, via = {}, feitos = new Set();
    for (;;) {
        const u = Object.keys(dist).filter(k => !feitos.has(k)).sort((a, b) => dist[a] - dist[b])[0]; if (!u) return null;
        if (u === para) break; feitos.add(u);
        for (const r of M.rotas) { const v = r.a === u ? r.b : r.b === u ? r.a : null; if (v && !(dist[v] <= dist[u] + r.dias)) { dist[v] = dist[u] + r.dias; via[v] = { r, de: u }; } }
    }
    const trechos = []; for (let v = para; v !== de; v = via[v].de) trechos.unshift({ r: via[v].r, de: via[v].de, para: v });
    return { dias: dist[para], trechos };
}
const longeDe = (reg, outra, M, e) => { const de = reg === 'estradas' ? e?.viagem?.para || e?.viagem?.de : reg; const c = de && M.porId[de] && caminho(de, outra, M); return c?.dias ? `${c.dias} days away` : 'far away'; };
/** Saídas de uma região, com a distância: "Saltmere 5 days (the Salt Road)". */
/** Frases prontas dos botões do mapa: o que ele escreveria para viajar. */
export const fraseViagem = (para, por, M) => { const c = M.porId[para].capital.replace(/^the /i, ''); return `I set out for ${/^Moving/.test(c) ? 'the ' : ''}${c} by ${por}.`; };
/** Nome do primeiro lugar, tirado da opção da abertura: "chained in the hold of a slave galley about to dock..." → "Saltmere, the hold of a slave galley". */
export function berco({ povoado, comeco = '' }) {
    const cidade = String(povoado?.nome || povoado || ''); const x = String(comeco).match(/\b(?:in|at|aboard|inside) ((?:the|a) [^,.:;]{4,44}?)(?=\s+(?:about|on the|where|before|bound|waiting)\b|[,.:;]|$)/i);
    return [cidade, x?.[1]].filter(Boolean).join(', ');
}
export const fraseSegue = (e, M) => `I keep going toward ${e.viagem.povoado || M.porId[e.viagem.para].capital}.`;
export const frasePula = (e, M) => `(OOC: skip the journey, go straight to the arrival in ${e.viagem.povoado || M.porId[e.viagem.para].capital}.)`;
export function saidas(reg, M) { return M.rotas.filter(r => r.a === reg || r.b === reg).map(r => ({ para: r.a === reg ? r.b : r.a, dias: r.dias, nome: r.nome, preco: r.preco })); }
function paradasDe(c, M) {
    const l = []; let base = 0;
    c.trechos.forEach((t, i) => {
        if (i) { const r = M.porId[t.de]; l.push({ nome: r.capital, d: base, reg: t.de, t: r.povoados.find(p => p.nome === r.capital)?.chegada || r.longe, cidade: true, precisa: t.r.id === 'negro' }); }
        for (const p of t.r.paradas) l.push({ nome: p.nome, t: p.t, d: base + (t.r.a === t.de ? p.d : t.r.dias - p.d), reg: M.paradas.find(x => x.nome === p.nome)?.reg || 'estradas' });
        base += t.r.dias;
    });
    return l.filter(p => p.d > 0 && p.d < c.dias).sort((a, b) => a.d - b.d);
}

const VERBO = 'travel(?:s|l?ing)?|journey(?:ing)?|go(?:ing)?|head(?:ing)?|rid(?:e|ing)|sail(?:ing)?|walk(?:ing)?|march(?:ing)?|set(?:ting)? (?:out|off|sail)|leav(?:e|ing)|depart(?:ing)?|return(?:ing)?|make (?:my|our) way|take (?:the|a|an|my|our)\\b|book(?:ing)?|buy(?:ing)?|pay(?:ing)?|skip(?: ahead)?|move(?: on)?|continue|cross(?:ing)?|follow|viajar|viajo|viajamos|vou|vamos|ir|parto|partir|sigo|seguir|volto|voltar';
const CHEGA = 'reach(?:ing)?|arriv(?:e|ing) (?:at|in)|get(?:ting)? to|cheg(?:o|amos|ar) (?:a|em|no|na)';
const SO_FALA = /\b(?:ask\w*|tell|say|wonder|think\w*|dream|imagine|remember|talk|should|could|whether|if|how|someday|one day|eventually|never|not|don't|won't|can't|about|before|pergunt\w*|penso|talvez|se)\b[^.!?;]{0,34}$/i;
const DIRETO = /\(\s*OOC\b|\b(?:skip|arriv\w+|straight (?:to|there)|fast[- ]forward|time ?skip|without (?:stops|stopping|incident)|cheg\w+|pul\w+)\b/i;
// parado na estrada, ele já escreve como se estivesse na cidade: a viagem termina nesta resposta
const JA_LA = /\b(?:walk|look|wander|stroll|explor\w*|visit|enter)\b[^.!?]{0,25}\b(?:the|this) (?:city|capital)\b|\b(?:room|inn|bed|tavern)\b[^.!?]{0,30}\b(?:in|inside) (?:the )?(?:city|capital)\b/i;
const SEGUE = /\b(?:skip|pul\w+|encurt\w+)\b[^.!?]{0,30}\b(?:journey|road|trip|travel\w*|way|ride|viagem|caminho|estrada)\b|\b(?:walk|ride|press|carry|travel|sail|march|move) on(?:ward)?\b|\b(?:continue|keep (?:going|walking|riding|moving|sailing|travel\w*)|go on|press on|move on|carry on|onwards?|resume|back on the road|the rest of the (?:way|journey|road|trip)|until (?:we|I) (?:arrive|get there|reach)|follow the road|travel on|ride on|sail on|(?:we|I) (?:leave|set out|set off)|continu\w+|sigo|seguimos|seguir viagem)\b/i;
// "to the north" sim, "to the north gate" não
const SOZINHA = '(?=\\s*(?:[.,;:!?()]|$)|\\s+(?:and|with|to|by|on|at|in|for|where|because|before|after|as|then|now|today|tomorrow|together|alone|again|e|com|para|pela|pelo)\\b)';
/** Aonde o jogador disse que vai, se é longe daqui. Pergunta, plano e fala não contam. */
export function destino(pedido, reg, M) {
    const p = semFala(pedido); let melhor = null;
    for (const a of M.alvos) {
        const re = new RegExp(`\\b(?:(?:${VERBO})\\b[^.!?;]{0,60}?\\b(?:to|for|toward|towards|into|in|at|para|até|pra)|${CHEGA})\\s+(?:(?:the|a|o|city of|town of|hold of|port of)\\s+)*(${esc(a.n)})(?![\\w-])${/^[a-z]/.test(a.n) ? SOZINHA : ''}`, 'i');
        const m = re.exec(p); if (!m || (a.exata && m[1] !== a.n) || SO_FALA.test(p.slice(0, m.index).split(/[.!?;]/).at(-1))) continue;
        const i = m.index + m[0].length; if (!melhor || i < melhor.i) melhor = { ...a, i };
    }
    if (!melhor || (melhor.reg === reg && reg !== 'estradas')) return null;
    return melhor;
}
/** O que acontece se ele viajar agora: quantos dias, por onde, e se chega nesta resposta ou para no caminho. */
export function planejar(e, pedido, reg, M, rnd) {
    if (!M || e.morto || e.luta || (e.condicoes || []).includes('Captive')) return null;
    const v = reg === 'estradas' ? e.viagem : null;
    let d = destino(pedido, reg, M); if (!d && e.viagem && (SEGUE.test(semFala(pedido)) && (reg === 'estradas' || /road|journey|way|onward|travel/i.test(pedido)) || reg === 'estradas' && JA_LA.test(semFala(pedido)))) d = { reg: e.viagem.para, povoado: e.viagem.povoado };
    if (!d) return null;
    const direto = DIRETO.test(pedido); let c, de = reg, andou = 0, ps = [];
    if (d.parada && d.reg === 'estradas') {   // vai só até uma parada do caminho
        const p = M.paradas.find(x => x.nome === d.parada); const doA = p.rota.a === reg, doB = p.rota.b === reg;
        const dias = doA ? p.d : doB ? p.rota.dias - p.d : v ? Math.max(1, Math.abs(p.d - (v.andou || 0))) : (caminho(reg, p.rota.a, M)?.dias || 3) + p.d;
        return { de, para: doB ? p.rota.a : p.rota.b, povoado: null, dias, falta: Math.max(1, p.rota.dias - (doB ? p.rota.dias - p.d : p.d)), chega: false, fim: { nome: p.nome, t: p.t, d: dias, reg: 'estradas' }, rota: p.rota.nome, t: p.rota.t, preco: p.rota.preco, barco: p.rota.barco, dia0: e.dia };
    }
    if (v) {
        de = v.de; andou = v.andou || 0;
        if (d.reg === v.para) { c = caminho(v.de, v.para, M); c = { dias: Math.max(1, v.falta), trechos: c?.trechos || [] }; }
        else { const a = caminho(v.de, d.reg, M), b = caminho(v.para, d.reg, M); const da = (a?.dias ?? 99) + andou, db = (b?.dias ?? 99) + v.falta; c = da <= db ? { dias: Math.max(1, da), trechos: a?.trechos || [] } : { dias: db, trechos: b?.trechos || [] }; }
    } else { c = M.porId[reg] ? caminho(reg, d.reg, M) : { dias: 6, trechos: [] }; if (!c) return null; ps = paradasDe(c, M); }
    // atravessar o Mar Negro pede um capitão: sem isso a viagem para no porto
    const porto = !direto && ps.find(p => p.precisa); const fim = porto || (!direto && c.dias >= 3 && ps.length && rnd() < 0.45 ? ps[Math.floor(rnd() * ps.length)] : null);
    const t = c.trechos[0]?.r;
    return { de, para: d.reg, povoado: d.povoado || M.porId[d.reg]?.capital, parada: d.parada, dias: fim ? fim.d : c.dias, falta: fim ? c.dias - fim.d : 0, andou, chega: !fim, fim, porto: !!porto,
        rota: c.trechos.map(x => x.r.nome).join(', then ') || 'roads nobody has mapped', t: t?.t || '', preco: c.trechos.map(x => x.r.preco).filter(Boolean).join('; '), barco: !!t?.barco, dia0: e.dia };
}
/** Nota da viagem para o diretor: o que contar, onde acaba e que dia é. */
export function notaViagem(v, e, M, carta) {
    const de = M.porId[v.de]?.curto || 'here', r = M.porId[v.para]; const linhas = []; const cid = r?.povoados.find(p => p.nome === v.povoado);
    const eventos = (M.porId.estradas?.acontece || []).filter(x => x.o === (v.barco ? 'mar' : 'estrada')).map(x => x.t);
    linhas.push(`The journey happens in this reply: from ${de} toward ${v.povoado || r?.curto || 'there'}, ${v.dias} day${v.dias > 1 ? 's' : ''} by ${v.rota}. ${v.t}${v.preco ? ` Passage: ${v.preco}.` : ''} What was left behind stays behind: nobody and nothing from ${de} turns up on the way, except who travels with {{user}}.`);
    if (v.dias >= 2 && eventos.length) linhas.push(`The days pass in two or three paragraphs: weather, food, sore feet, who shared the fire. One moment of the road is told as a scene: ${carta(v.barco ? 'mar_estrada' : 'evento_estrada', eventos)}`);
    if (v.fim) linhas.push(`The reply ends at ${v.fim.nome}, not at the destination: ${v.fim.t} ${v.porto ? 'From here on he needs a captain willing to make the crossing, and one has to be found, paid and trusted.' : 'Something begins there that asks {{user}} for a choice. The rest of the road waits.'}`);
    else if (v.parada) linhas.push(`He arrives at ${v.parada}.`);
    else if (cid) linhas.push(e.visitou?.[cid.nome] ? `He arrives in ${cid.nome}, where he was last on Day ${e.visitou[cid.nome]}. What has changed since is small and can be seen; every trouble he left open is still open.` : `Then he arrives, for the first time. First sight of ${cid.nome}: ${cid.chegada} Whatever is wrong in this town is still going on: nothing here was solved, ended or decided before he came.`);
    const onde = v.fim?.nome || v.parada || v.povoado || r?.curto;
    return { linhas, fim: `This whole reply is the journey, told to "you" in the present tense: it opens on the road and ends ${v.fim ? `at ${v.fim.nome}` : `just after arriving in ${onde}`}. The [Scene] line says Day ${v.dia0 + v.dias} and names ${String(onde).replace(/^the /, '')}.` };
}
const NOVO = /\b(?:travel\w*|journey|ride|sail|go|head|set (?:out|off)|leave|walk|move)\b[^.!?;]{0,50}?\b(?:to|for|toward|towards)\s+(?:the\s+)?([A-Z][\w'’-]+(?:\s+[A-Z][\w'’-]+)*)/;
/** A linha de cena diz outra região, mas nem ele nem a narração falaram de lá: o modelo copiou um exemplo ou um lugar antigo. */
function lugarErrado(e, antes, v, M, prosa, pedido) {
    const velha = antes.regiao; if (v || !velha || !antes.lugar || !M.porId[velha]) return false;
    const nova = regiaoDe(e.lugar, velha, M); if (nova === velha || nova === 'outro' || !M.porId[nova]) return false;
    if (velha === 'estradas' && [e.viagem?.de, e.viagem?.para].includes(nova)) return false;
    const t = `${String(prosa).replace(/\[Scene:[^\]]*\]/g, ' ')}\n${pedido}`;
    if (nova === 'estradas') return !NA_ESTRADA.test(t) && !M.paradas.some(p => p.res.some(x => x.test(t)));
    const r = M.porId[nova];
    if (M.rotas.some(x => [x.a, x.b].includes(nova) && x.chaves.some(k => proprio(k) && reNome(k).test(t)))) return false;   // veio pela estrada que leva até lá
    return !acha(t, M).some(x => x.id === nova) && !M.entradas.some(x => x.r[0] === nova && x.r.length === 1 && x.y === 'lugar' && x.k.some(k => proprio(k) && reNome(k).test(t))) && !r.nomes.some(k => proprio(k) && reNome(k).test(t));
}
/** Depois da resposta, com o lugar da linha de cena já lido: região, dias de estrada, cidades vistas e quem ficou para trás. Devolve os dias que passaram na viagem. */
export function depois(e, antes, v, M, prosa = '', pedido = '') {
    if (lugarErrado(e, antes, v, M, prosa, pedido)) {   // "Greywater, riverbank" em Greenveil: a cidade está errada, a beira do rio não
        const det = e.lugar.split(/\s*,\s*/).slice(1).join(', ');
        e.lugar = det && !/[A-Z]/.test(det) && det.split(/\W+/).some(w => w.length > 3 && prosa.toLowerCase().includes(w)) ? `${antes.lugar.split(/\s*,\s*/)[0]}, ${det}` : antes.lugar; if (e.dia > antes.dia + 1) e.dia = antes.dia; }
    const velha = antes.regiao || regiaoDe(antes.lugar, '', M); let reg = regiaoDe(e.lugar, velha, M, v?.fim?.reg || v?.para); let dias = 0;
    // cidade que não está em mapa nenhum ("I ride to Thornwick", e a cena é lá dias depois): lugar novo, sem a memória do antigo
    const novo = !v && (e.dia >= antes.dia + 2 || velha === 'estradas') && semFala(pedido).match(NOVO)?.[1];
    if (novo && reg === velha && e.lugar.includes(novo) && !M.alvos.some(a => a.n === novo) && !acha(novo, M).length) { reg = 'outro'; e.fora = novo; }
    const mudou = reg !== velha; const parou = v?.fim && M.paradas.concat({ nome: v.fim.nome, res: [reNome(v.fim.nome.replace(/^the /, ''))] }).some(p => p.nome === v.fim.nome && p.res.some(x => x.test(e.lugar)));
    if (v && (mudou || parou || (velha === 'estradas' && reg === 'estradas' && v.fim))) {
        const chegou = reg === v.para && !v.fim || v.fim && (parou || reg === v.fim.reg && v.fim.reg !== 'estradas');
        if (chegou || reg === v.para) { const alvo = v.dia0 + v.dias; if (e.dia < alvo || e.dia > alvo + 6) e.dia = alvo; }
        else if (e.dia <= antes.dia) e.dia = antes.dia + 1;   // ainda na estrada, sem ter chegado aonde devia
        dias = e.dia - antes.dia; const total = v.dias + v.falta;
        if (reg === v.para) e.viagem = null;
        else e.viagem = { de: v.de, para: v.para, povoado: v.povoado, andou: (v.andou || 0) + dias, falta: Math.max(1, chegou ? v.falta : total - dias) };
    } else if (mudou && velha && reg !== 'estradas' && M.porId[velha]) {
        // o modelo levou a história para outra região sozinho: a distância existe do mesmo jeito
        const c = velha === 'estradas' ? { dias: e.viagem?.falta || 1 } : caminho(velha, reg, M);
        if (c?.dias && e.dia < antes.dia + c.dias && /\b(?:days?|weeks?|nights?|journey|road|voyage|travel\w*|miles)\b/i.test(prosa)) e.dia = antes.dia + c.dias;
        dias = e.dia - antes.dia; e.viagem = null;
    } else if (mudou && reg === 'estradas' && !e.viagem) e.viagem = null;
    if (mudou && velha) e.com = e.com.filter(n => citado(n, prosa));   // quem não aparece na viagem ficou para trás
    e.regiao = reg; const cid = povoadoDe([e.lugar], reg, M);
    if (cid) { e.visitou ??= {}; e.visitou[cid] = e.dia; }
    return dias;
}

/** Tudo que depende de onde ele está, para esta resposta. lugares: os últimos da história, do mais novo ao mais velho. */
// a lista de escolhas da abertura: "**[6] Thief (EX):** ...", "**2.** Your first bounty..."
const OPCAO = /^[\s*]*\[?([A-Z]|\d{1,2})[\].):]+[\s*]*(.+)$/;
const linhasDe = (t) => String(t).split(/\r\n?|\n/);   // a abertura gravada pelo SillyTavern vem com \r\n, e "." não passa por \r
const opcoesDe = (t) => linhasDe(t).map(l => l.match(OPCAO)).filter(Boolean).map(m => ({ id: m[1], t: m[2] }));
/** "1,b", "1b", "2 e c" escritos no celular viram "1, B". Letra solta no meio de uma frase continua sendo só uma letra. */
const claro = (p) => String(p).replace(/^(\s*\W{0,2}\d{1,2})\W*(?:(?:and|e|\+|&)\W+)?([a-z])(?![\w'’])(?!\s+[a-z])/i, (_, n, l) => `${n}, ${l.toUpperCase()}`).replace(/^\s*\W?([a-z])\W?\s*$/i, (_, l) => l.toUpperCase());
const quis = (id, pedido) => new RegExp(`(?<![\\w'’])${id}(?![\\w'’])${/\d/.test(id) ? '(?!\\s+(?:feet|foot|meters?|m|cm|years?|days?|times?|of)\\b)' : '(?!\\s+[a-z])'}`).test(claro(pedido));
/** A habilidade única escolhida na abertura: { nome, texto }, ou null se não ficou clara (aí vale a que o modelo anunciar). */
export function unicaDaAbertura(pedido, abertura) {
    const ops = opcoesDe(abertura); const ex = ops.map(o => ({ id: o.id, m: o.t.match(/^([^*:(]{2,40}?)\s*\(EX\)[\s:*]*(.*)$/) })).filter(o => o.m); if (!ex.length) return null;
    const p = String(pedido); const sua = ex.find(o => new RegExp(`\\b${esc(o.m[1])}\\b`, 'i').test(p)) || ex.find(o => quis(o.id, p));
    if (sua) return { nome: `${sua.m[1].trim()} (EX)`, texto: sua.m[2].replace(/\*+/g, '').trim() };
    // "6: Thief, steals one skill from every enemy I kill"
    const livre = ops.find(o => /\?\?\?/.test(o.t))?.id; if (!livre) return null;
    const m = p.replace(/(?<![\w'’])[A-D](?![\w'’])[.,;]?(?!\s+[a-z])/g, ' ').match(new RegExp(`(?:(?<!\\d)${livre}(?!\\d)|\\b(?:skill|power|habilidade|poder)\\b)(?: (?:is|é|called|named|chamad[ao]))*[\\s\\]):,."“'-]{0,6}([A-ZÀ-Ý][\\wÀ-ÿ'’]*(?: (?:(?:of|the|do|da|de) )?[A-ZÀ-Ý][\\wÀ-ÿ'’]*){0,3})["”]?\\s*(?:\\(EX\\))?\\s*[:,;–—-]\\s*([^\\n]{8,240}?)(?:$|\\n|(?<=[.!])\\s)`));
    return m ? { nome: `${m[1].trim()} (EX)`, texto: m[2].trim() } : null;
}
/** História nova: em que região ela começa? Pelo que ele escreveu, pela opção que escolheu ("B", "Option 2") ou pela abertura. */
function inicio(pedido, ultima, M, semente = '') {
    const nomeia = (t) => { const l = M.alvos.map(a => ({ a, i: t.search(new RegExp(`(?<![\\w-])${esc(a.n)}(?![\\w-])`, proprio(a.n) ? '' : 'i')) })).filter(x => x.i >= 0 && x.a.reg !== 'estradas').sort((x, y) => x.i - y.i); return l.map(x => x.a.reg); };
    const dele = nomeia(pedido); if (dele.length) return { reg: dele[0], onde: pedido };
    const opcoes = opcoesDe(ultima).map(o => ({ ...o, reg: nomeia(o.t)[0] })).filter(o => o.reg);
    const sua = opcoes.find(o => quis(o.id, pedido)); if (sua) { const opcao = sua.t.replace(/\*\*/g, '').replace(/^[^:]{2,40}:\s*/, '').trim(); return { reg: sua.reg, onde: sua.t, opcao }; }   // "[A] Saltmere: chained in the hold...": o que foi prometido a ele
    if (opcoes.length) {
        if (!String(pedido).trim()) return null;
        // "[D] Elsewhere": ele descreve ("a dwarf city deep under the mountain") ou deixa o Sistema escolher
        const SKILL = /\(EX\)|\?\?\?/; const todas = opcoesDe(ultima); const dele = todas.filter(o => !SKILL.test(o.t) && quis(o.id, pedido)).map(o => o.t).join(' ');
        const u = unicaDaAbertura(pedido, ultima); const resto = [u?.nome.replace(/ \(EX\)$/, ''), u?.texto].filter(Boolean).reduce((t, x) => t.replace(x, ' '), `${pedido} ${dele}`);
        const pontos = M.regioes.filter(r => r.parece?.length).map(r => { const l = [...resto.matchAll(new RegExp(`\\b(?:${r.parece.join('|')})\\b`, 'gi'))]; return { reg: r.id, n: new Set(l.map(m => m[0].toLowerCase())).size, i: l[0]?.index ?? 1e9 }; }).filter(x => x.n).sort((a, b) => b.n - a.n || a.i - b.i);
        if (pontos.length) return { reg: pontos[0].reg, onde: '' };
        if (!todas.some(o => SKILL.test(o.t))) return null;   // abertura de histórias prontas: a que ele escolheu não diz onde
        const ofertas = opcoes.map(o => o.reg); const fora = M.regioes.map(r => r.id).filter(id => id !== 'estradas' && !ofertas.includes(id)); const saco = quis('D', pedido) || /\b(?:system|you) (?:can )?(?:choose|decide|pick)|\brandom|\bsurprise|\banywhere\b/i.test(pedido) ? fora : [...new Set(ofertas)];
        return { reg: saco[sorteio(`${semente}inicio`) % saco.length], onde: '' };
    }
    const so = [...new Set(nomeia(String(ultima)))]; return so.length === 1 ? { reg: so[0], onde: ultima } : null;
}
export function contexto(e, { pedido = '', ultima = '', lugares = [], M, rnd = Math.random, viagem: guardada, semente = '' }) {
    let agora = e.regiao || [e.lugar, ...lugares].map(l => regiaoDe(l, '', M)).find(Boolean) || '';
    if (!agora && !e.lugar) { const i = inicio(semFala(pedido) || pedido, ultima, M, semente); if (i) return { agora: i.reg, viagem: null, reg: i.reg, povoado: i.opcao && povoadoDe([i.opcao], i.reg, M) || povoadoDe([i.onde], i.reg, M) || M.porId[i.reg].capital, comeco: i.opcao || '' }; }
    const viagem = guardada !== undefined ? guardada : planejar(e, pedido, agora, M, rnd); const f = viagem?.fim;   // "continuar" a resposta mantém a viagem que já foi sorteada
    if (viagem) return { agora, viagem, reg: f ? f.reg : viagem.para, povoado: f ? (f.cidade ? f.nome : '') : viagem.povoado || '' };
    // "I walk to Millbrook": outra cidade da mesma região
    const indo = M.porId[agora]?.povoados.find(p => new RegExp(`\\b(?:to|in|into|at|reach)\\s+(?:the\\s+)?${esc(p.nome.replace(/^The /, ''))}\\b`).test(semFala(pedido)));
    // "I go to the dormitory of House Ash": o lugar é da escola, mesmo que ele ainda esteja na arena da cidade
    const ida = semFala(pedido).match(/\b(?:go|walk|head|run|return|climb|enter|sneak|ride|hurry|move|step|cross|get back|come back)\b(?:(?!\b(?:ask|about|talk|think|tell|from)\b)[^.;!?])*/i)?.[0] || '';
    const la = ida && M.porId[agora]?.povoados.filter(p => p.res.some(re => re.test(ida))).sort((a, b) => (a.nome === M.porId[agora].capital) - (b.nome === M.porId[agora].capital))[0];
    return { agora, viagem: null, reg: agora, povoado: indo?.nome || la?.nome || povoadoDe([e.lugar, ...lugares], agora, M) };
}

// ------------------------------------------------------------------ a memória do lugar

// uma destas já basta; "bed" ou "touch" sozinha pode ser só uma cama
const ROMANCE = /\b(?:kiss\w*|flirt\w*|romance|romantic\w*|lovers?|seduc\w*|intimate\w*|intimacy|embrac\w*|jealous\w*|affection\w*|attract(?:ed|ion)|in love|love (?:you|her|him)|undress\w*|caress\w*|beij\w*|namor\w*|apaixon\w*)\b/i;
const TALVEZ = /\b(?:bed|bedroom|date|touch\w*|desire|love|blush\w*|naked|sex|night together|her hand|her lips|closer|hold her|skin)\b/g;
const BASE = 520;     // o que já entra antes de ele escrever
const LIMITE = 820;   // palavras por resposta, contando a visão geral
const PEDE_MAPA = /\b(?:map|roads?|travel\w*|journey|leave|far|distance|days? away|where (?:is|are|does)|which way|north|south|east|west|coach|barge|ship|caravan|other (?:cities|towns|lands|places)|estrada|viaj\w*|mapa|longe)\b/i;
const tira = (t) => String(t || '').replace(/^\[Scene:[^\n]*$/gm, ' ');
/** Escolhe o que o modelo precisa lembrar agora. op: { pedido, ultima, penultima, reg, povoado, M }. Devolve { texto, ids, n }. */
export function lore(e, op0) {
    let op = op0;
    if (!e.lugar && opcoesDe(op.ultima).length > 1) {   // abertura com escolhas: só vale a que ele escolheu, as outras não são desta história
        const suas = op.pedido ? opcoesDe(op.ultima).filter(o => quis(o.id, op.pedido)).map(o => o.t) : [];
        op = { ...op, pedido: [op.pedido, ...suas].filter(Boolean).join('\n'), ultima: linhasDe(op.ultima).filter(l => !OPCAO.test(l)).join('\n') };
    }
    // a parte que não depende da mensagem dele sai igual na leitura antecipada: o PC já a leu quando ele aperta enviar
    const base = monta(e, { ...op, pedido: '', nome: '', longe: false }, BASE); const b = base.partes.join('\n');
    if (!op.pedido && !op.nome) return { texto: b, base: b, extra: '', ids: base.ids, n: base.n };
    const mais = monta(e, op, LIMITE, base); const x = mais.partes.join('\n');
    return { texto: [b, x].filter(Boolean).join('\n'), base: b, extra: x, ids: [...base.ids, ...mais.ids], n: base.n + mais.n };
}
/** Escolhe as fichas do mundo para uma resposta. antes: o que já foi escolhido, para não repetir nem passar do limite. */
function monta(e, op, limite, antes = null) {
    const { M, reg } = op; const pedido = tira(op.pedido), ultima = tira(op.ultima); const r = M.porId[reg]; const fim = ultima.slice(-900);
    const ap = [...apelidos(pedido, reg, op.povoado, M).map(([, k]) => k), op.nome].filter(Boolean).join(', ');
    const zonas = [[`${pedido}\n${ap}`, 4], [op.viagem ? '' : e.lugar || '', 3], [fim, 2], [ultima.slice(0, -900), 1], [tira(op.penultima), 0.5]].filter(([t]) => t.trim());
    const pontos = (x) => zonas.reduce((s, [t, f]) => s + f * Math.max(0, ...x.res.map(k => (k.re.test(t) ? k.p : 0))), 0);
    const gente = new Set((e.com || []).map(primeiro)); const daqui = (x) => !x.r.length || x.r.includes(reg) || x.r.includes('*');
    const amor = ROMANCE.test(`${pedido}\n${fim}`) || new Set(`${pedido}\n${fim}`.toLowerCase().match(TALVEZ) || []).size >= 2; const cand = [];
    for (const x of M.entradas) {
        if (antes?.ids.includes(x.t)) continue;
        const junto = !!x.g && gente.has(x.g); if (!daqui(x) && !junto) continue;
        if (x.d && !((e.fios?.[x.d[0]]?.p ?? -1) >= x.d[1])) continue;   // a trama ainda não chegou lá: o modelo não sabe, e ninguém na cena conta
        let s = pontos(x);
        if (x.y === 'coracao') { if (!amor || !(junto || s >= 6)) continue; s = 4; }
        if (junto && (x.y === 'quem' || x.y === 'gente')) s += 30;
        if (s < (x.y === 'segredo' ? 6 : !x.r.length || x.y === 'evento' || x.y === 'regra' ? 4 : 3)) continue;
        cand.push({ x, s: s + (x.r.length ? 1 : 0), junto });
    }
    cand.sort((a, b) => b.s - a.s || a.x.n - b.x.n);
    const partes = []; const ids = []; let n = 0; const por = (t, id) => { partes.push(t); n += conta(t); if (id) ids.push(id); }; const jaTem = antes?.n || 0;
    if (r && !antes) {
        por(`[${op.viagem ? 'Where this reply ends' : 'Where the story is now'} - ${r.nome}]\n${r.visao}`, `visao:${reg}`);
        if (reg === 'estradas') {
            const rota = M.rotas.find(x => x.chaves.some(k => reNome(k).test(e.lugar))) || (e.viagem && caminho(e.viagem.de, e.viagem.para, M)?.trechos[0]?.r);
            const p = M.paradas.find(p => p.res.some(x => x.test(e.lugar)));
            const ao = rota ? ` Along it, counted from ${M.porId[rota.a].curto}: ${rota.paradas.map(p => `${p.nome} (day ${p.d})`).join(', ')}, ${M.porId[rota.b].curto} (day ${rota.dias}).` : '';
            if (e.viagem) por(`[The way - from ${M.porId[e.viagem.de]?.curto || 'behind'} to ${e.viagem.povoado || M.porId[e.viagem.para]?.curto}: about ${e.viagem.falta} more days.]${rota ? ` ${rota.t}${ao}` : ''}`, 'rota'); else if (rota) por(`[The way - ${rota.nome}, between ${M.porId[rota.a].curto} and ${M.porId[rota.b].curto}, ${rota.dias} days] ${rota.t}${ao}`, 'rota');
            if (p) por(`[Place - ${p.nome}]\nHere: ${p.t}`, p.nome);
        }
    } else if (reg === 'outro' && !antes) por(`[Where the story is now - ${e.fora || 'a place on no map'}]\nThis place is not in {{user}}'s maps yet. Invent it and keep it the same from now on: one thing it lives on, one thing it is ashamed of, two or three people with names and reasons of their own. No person, inn or trouble from any other town is here.`, 'visao:outro');
    if (r && PEDE_MAPA.test(pedido) && reg !== 'estradas') por(`Roads from here: ${saidas(reg, M).map(x => `${M.porId[x.para].curto} ${x.dias} days by ${x.nome}`).join('; ')}.`);
    const curto = (t) => { const f = t.split(/(?<=[.!?])\s+/); let k = 0, s = ''; while (k < f.length && conta(s) < 55) s += (s ? ' ' : '') + f[k++]; return s; };
    const postos = new Set(antes?.postos || []); let inteiras = antes?.inteiras || 0, doMundo = antes?.doMundo || 0;
    for (const { x, junto } of cand) {
        if (x.g && x.y !== 'coracao') {   // uma ficha por pessoa: a completa se ela está ali, a curta se só falaram dela
            if (postos.has(x.g)) continue; const irma = cand.find(c => c.x !== x && c.x.g === x.g && c.x.y !== 'coracao')?.x;
            if (irma && (junto ? x.y === 'gente' && irma.y === 'quem' : x.y === 'quem' && irma.y === 'gente')) continue;
        }
        if (!x.r.length && ++doMundo > (antes ? 4 : 2)) continue;
        const t = junto && inteiras >= 2 ? curto(x.x) : x.x; if (jaTem + n + conta(t) > (junto ? limite + 120 : limite)) continue;
        por(t, x.t); if (x.g && x.y !== 'coracao') { postos.add(x.g); if (junto) inteiras++; }
    }
    if (op.longe !== false) {   // o que é de longe: uma linha, para o modelo saber que existe e que não está aqui
        const fala = `${pedido}\n${fim}`; const longe = [];
        for (const o of M.regioes) if (o.id !== reg && o.id !== 'estradas' && longe.length < 2 && [o.curto, ...o.povoados.map(p => p.nome)].filter(proprio).some(k => reNome(k).test(fala))) longe.push(`${o.nome} is ${longeDe(reg, o.id, M, e)}. ${o.longe}`);
        const fora = M.entradas.filter(x => x.r.length && !daqui(x) && !(x.g && gente.has(x.g)) && ['lugar', 'gente', 'quem', 'faccao'].includes(x.y)).map(x => ({ x, k: x.res.find(k => k.p === 3 && k.re.test(pedido)) })).filter(o => o.k)
            .map(o => [o.k.re.exec(pedido)[0], M.porId[o.x.r[0]]]).filter(([k, o], i, a) => !o.nomes.includes(k) && a.findIndex(y => y[0] === k) === i).slice(0, 3);
        if (fora.length) longe.push(`${fora.map(([k, o]) => `${k} is in ${o.curto}, ${longeDe(reg, o.id, M, e)}`).join('; ')}: not here. It can be remembered, written to or traveled to, and it does not turn up.`);
        if (longe.length) por(`[Far from here]\n${longe.join('\n')}`, 'longe');
    }
    return { partes, ids, n, postos: [...postos], inteiras, doMundo };
}

// ------------------------------------------------------------------ ganchos e notícias

/** Um motivo pequeno para viajar, dito de passagem. Cada um aparece uma vez só. */
export function gancho(e, reg, naEstrada, M, rnd) {
    const ja = new Set(e.ouviu || []); const foi = new Set(Object.keys(e.visitou || {}));
    const l = (M.porId[reg]?.ganchos || []).map((g, i) => ({ ...g, id: `g:${reg}:${i}` })).filter(g => !ja.has(g.id) && g.d <= e.dia && (reg === 'estradas' || (naEstrada ? 'estrada' : 'cidade') === g.o) && (reg !== 'estradas' || g.para !== e.viagem?.para));
    const novos = l.filter(g => !foi.has(M.porId[g.para]?.capital)); const saco = novos.length ? novos : l;
    return saco.length ? saco[Math.floor(rnd() * saco.length)] : null;
}
/** A pessoa de uma trama ou notícia já morreu nesta história? Vale o nome inteiro, o primeiro ou só o sobrenome. */
const morto = (e, nome) => (e.mortos || []).find(x => { const n = String(x.n || x); return mesmaPessoa(n, nome) || new RegExp(`\\b${esc(nome.split(' ').at(-1))}\\b`, 'i').test(n); });
export const morreu = (e, nome) => !!nome && !!morto(e, nome);
export const PEDE_NOVIDADE = /\b(?:rumou?rs?|gossip|news|what'?s new|heard anything|word (?:is|on the|around)|talk of the town|what (?:are )?people (?:are )?(?:saying|talking)|novidades?|fofocas?|boatos?|not[íi]cias?)\b/i;
/** Ele perguntou o que se diz por aí: um boato daqui, duas notícias do mundo e um motivo para viajar. */
export function novidades(e, reg, M, dados, rnd) {
    const ja = new Set(e.ouviu || []); const linhas = []; const ids = [];
    const boatos = dados.fios.filter(f => f.rumor && f.r?.includes(reg) && !morreu(e, f.q) && !ja.has(`f:${f.id}`)); if (boatos.length) { const f = boatos[Math.floor(rnd() * boatos.length)]; linhas.push(`"${f.rumor}"`); ids.push(`f:${f.id}`); }
    // notícia de alguém: enquanto vive, a fama; depois que morreu, só a da morte, que leva x.d dias para chegar e passa na frente das outras
    const novas = M.noticias.map(x => ({ ...x, id: `n:${sorteio(x.t)}` })).filter(x => { const m = x.q && morto(e, x.q); return x.de !== reg && !ja.has(x.id) && (x.m ? m && e.dia >= (m.d ?? 0) + x.d : !m && x.d <= e.dia); });
    for (const x of [...novas.filter(x => x.m).slice(0, 1), ...novas.filter(x => !x.m).slice(-10).sort(() => rnd() - 0.5)].slice(0, 2)) { linhas.push(x.t); ids.push(x.id); }
    const g = gancho(e, reg, reg === 'estradas', M, rnd); if (g) { linhas.push(g.t); ids.push(g.id); }
    return { linhas, ids };
}
