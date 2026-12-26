// Perigo e sossego se revezam. O modelo copia o jeito da resposta anterior: uma noite que começou com medo terminava todas as
// respostas com um rosnado no escuro, para sempre. Aqui o código conta quantas seguidas foram tensas; depois de um tempo (ou de um
// chefe morto) vem uma pausa de verdade, de algumas respostas, em que nada ataca e nada espreita. Ela serve para conversar, dormir,
// curar, encomendar uma arma. Quem quer briga no meio dela vai atrás e acha: quem escolhe é o jogador.
import { HORAS } from './motor.js';

const LIMITE = 5;            // tensas seguidas antes da pausa
const DURA = [4, 6];         // respostas de sossego
const semFala = (t) => String(t || '').replace(/\(?\s*OOC\b[\s\S]*$/i, ' ').replace(/["“][^"”]*["”]/g, ' ');
/** O que ele faz quando quer viver, e não lutar: ferreiro, cama, comida, banho, curar, comprar, treinar. Conversa e passeio não contam: a cidade tem o que contar. */
const PACATO = /\b(?:blacksmiths?|smith(?:y|s)?|forge[sd]?|armou?rers?|tailors?|craft(?:s|ing)?|commission\w*|(?:I|we|to|and|then|can|could|should|let's|must|need|some|a|good|long) (?:\w+ )?rest\b(?! of)|resting|(?:I|we|to|and|then|some|can) (?:finally )?sleep\b|(?:go|fall|lie) (?:to bed|asleep|down)|nap|(?:make|set up|pitch) (?:a )?camp|camp (?:here|for)|campfire|(?:make|light|build) a (?:small )?fire|sit(?:s|ting)? (?:by|with|next to|beside)|sit(?:s|ting)? down (?:by|with|next to|beside|on the (?:grass|ground|floor|wet))|relax\w*|bath(?:e|s|ing|house)?|wash\w*|eat|cook\w*|breakfast|lunch|dinner|supper|meal|bandag\w*|(?:tend|clean|treat) (?:to )?(?:my|the|her|his|their|our) (?:wounds?|dagger|blade|sword|weapons?|gear)|heal(?:s|ing)? (?:up|my)|recover|sharpen\w*|mend(?:s|ing)?|repair\w*|shop(?:s|ping)?|buy|sell|train|practi[cs]e|take a break|catch (?:my|our) breath|breathing hard|ferreiro|descans\w+|dormir|durmo|comer|cozinh\w+|banho|trein\w+|compr\w+|vend(?:o|er)|acamp\w+)\b/i;
/** Ele foi atrás do perigo por conta própria. */
const BUSCA = /\b(?:hunt\w*|kill\w*|attack\w*|fight\w*|ambush\w*|stab\w*|slay|chase\w*|track (?:it|them|down|the)|(?:look|search|seek)\w* (?:for|out) (?:\w+ ){0,4}(?:monsters?|beasts?|creatures?|enem\w+|prey|nests?|lairs?|spiders?|snakes?|wol(?:f|ves)|goblins?|bandits?|trouble|something to (?:kill|hunt))|dungeon|lair|ca[çc]\w+|mat(?:o|ar)|atac\w+|lut(?:o|ar))\b/i;
/** Fim de resposta que deixa ameaça no ar. */
const AMEACA = /\b(?:not alone|(?:something|someone|somebody) (?:is |has been |was )?(?:moves?|moving|watch\w*|wait\w*|large|heavy|big|coming|follow\w*|breath\w*)|watch(?:es|ing) (?:you|us|the group|from)|eyes? (?:glow\w*|fixed|in the dark)|growl\w*|snarl\w*|hiss\w*|shriek\w*|scream\w*|whistl\w*|howl\w*|thrum\w*|lunges?|ambush\w*|closing in|surround\w*|they(?:'re| are) coming|getting closer|stalk\w*|predator|emerg\w+ from|claw\w*|skitter\w*|a (?:branch|twig) snaps|run\b[.!])/gi;
const SUSTO = ['something is coming', 'not alone', 'being watched', 'watching from', 'is watching you', 'a low growl', 'a low, rhythmic', 'thrumming', 'whistling', 'whistle', 'a branch snaps', 'a twig snaps', 'the silence is wrong', 'too quiet', 'getting closer', 'emerges from the shadow', 'in the distance, a'];

export const pacato = (pedido) => PACATO.test(semFala(pedido)) && !BUSCA.test(semFala(pedido));
export const buscaPerigo = (pedido) => BUSCA.test(semFala(pedido));

const cara = (ultima) => { const f = String(ultima || '').slice(-1100); return /\[System\][^\n]*Detected/i.test(f) || /\b(?:blocks? (?:the|your) (?:way|path|door)|draws? (?:a|his|her|their) \w+|at your throat|hand over|your (?:money|purse) or|surround(?:s|ed)? you|steps? out in front)\b/i.test(f.replace(/["“][^"”]*["”]/g, ' ')); };
/** Esta resposta é de sossego? { nova, p (quantas ainda faltam, com esta), motivo } ou null. op: { pedido, luta, preso, sorteio } */
export function pausa(e, op) {
    const { pedido = '', luta, sorteio = 0 } = op; if (luta || e.luta || op.preso || e.hp <= 0) return null;
    const r = e.ritmo || { t: (e.semEncontro || 0) >= 10 ? LIMITE : 0, p: 0, c: 0 };   // história longa, de antes desta conta: a primeira folga já é devida
    if (buscaPerigo(pedido)) return null;
    if (r.p > 0) return { p: r.p, motivo: 'segue' };
    // alguém acabou de aparecer na frente dele: a cena não se desfaz sozinha, a pausa espera (mas não para sempre)
    if (!r.chefe && r.t < LIMITE + 4 && cara(op.ultima)) return pacato(pedido) && op.povoado ? { nova: true, p: 1, motivo: 'pedido' } : null;
    if (r.chefe || r.t >= LIMITE) return { nova: true, p: DURA[0] + sorteio % (DURA[1] - DURA[0] + 1) + (r.chefe ? 1 : 0), motivo: r.chefe ? 'chefe' : 'cansaco' };
    if (pacato(pedido) && !op.arrisca && (op.povoado || (r.c || 0) < 8)) return { nova: true, p: 1, motivo: 'pedido' };   // ele foi ao ferreiro: a cena é o ferreiro
    return null;
}
/** A noite também acaba: a hora anda um passo por resposta de sossego. */
export function horaSeguinte(e) { const i = HORAS.indexOf(e.hora); return i < 0 ? '' : i >= HORAS.length - 1 ? `Day ${e.dia + 1}, ${HORAS[0]}` : `Day ${e.dia}, ${HORAS[i + 1]}`; }
/** As linhas para o modelo. */
export function notas(e, x, quem = '') {
    const primeira = x.nova && x.motivo !== 'pedido'; const hora = primeira ? horaSeguinte(e) : '';
    return {
        linhas: [`${primeira ? `A breather, already decided: the danger is behind them, and the next hours are quiet.${x.motivo === 'chefe' ? ' The worst thing in this place is dead, and everything smaller keeps away from it.' : ''} Whatever was still stirring when the last reply ended comes to nothing: in one or two sentences it goes away, stays behind, or turns out to be something harmless; then nobody mentions it again.` : 'Still a quiet stretch, already decided.'} No enemy, no attack, no ambush, no omen, no whistle or eyes in the dark, no messenger, no urgent request, no deadline, no thief, nobody taken or missing, no clue. What fills the reply is what {{user}} set out to do, done properly and to its end: the place, the hands at work, the small price of things, food, warmth, sore bodies looked after. Hurts really heal while he rests, and what he orders or makes really gets made.${quem ? ` The people with him have time to be people: ${quem} brings up something of their own that has nothing to do with the danger, wants something small, and answers him as a friend, a rival or a stranger would.` : ''}${hora ? ` Time moves: the [Scene] line says ${hora}.` : ' Time moves on by an hour or more when the scene allows it.'}`],
        fim: 'A quiet reply from the first line to the last: nothing attacks, nothing is coming, nothing watches, nobody bursts in with bad news. It ends on an open, restful moment, with time to spare, and the next step is his own choice.',
    };
}
/** Quem anda, entra, segue ou procura se arrisca. */
const EXPLORA = /\b(?:walk\w*|go|going|head\w*|enter\w*|explor\w*|follow\w*|travel\w*|march\w*|climb\w*|descend\w*|cross\w*|continue\w*|keep (?:going|moving|walking)|move (?:on|forward|deeper|north|south|east|west)|leave|push on|search\w*|look (?:around|for)|investigat\w*|track\w*|scout\w*|wander\w*|run|ride|swim|step (?:into|inside)|open (?:the|a) (?:door|gate|chest|hatch|trapdoor)|and\w+ (?:até|para|pel[oa])|vou|entro|sigo|exploro|procuro)\b/i;
/** Um inimigo pode aparecer nesta resposta? Sem isto o modelo recebia um em toda resposta no mato, e punha: até quem parava para fundir skills era atacado. */
export function podeAparecer(e, pedido, dado) {
    if (!e.ritmo || buscaPerigo(pedido)) return true; const r = e.ritmo; const p = semFala(pedido); if (!EXPLORA.test(p)) return r.t >= 2 && dado % 100 < 40;   // parado, conversando, arrumando a mochila: só se o perigo já rondava
    return dado % 100 < (r.t >= 1 ? 60 : Math.min(75, 20 + 13 * (r.c || 0)));   // andando: pouco logo depois do sossego, cada vez mais com a calma
}
/** Palavras de susto que o gerador não usa durante a pausa. */
export const sustos = (pedido) => SUSTO.filter(w => !String(pedido).toLowerCase().includes(w));
/** O fim do texto deixou ameaça no ar? */
export function deixouMedo(texto) { const f = String(texto || '').replace(/\[Scene:[^\]]*\]/g, '').trim().slice(-800); return (f.match(AMEACA) || []).length >= 2 || /\[System\][^\n]*Detected/i.test(f); }
/** Depois da resposta. x: o que foi decidido para ela; medo: o texto terminou em ameaça. */
export function contar(e, x, medo) {
    const r = { t: (e.semEncontro || 0) >= 10 ? LIMITE : 0, p: 0, c: 0, ...(e.ritmo || {}) }; const chefe = r.chefe === 'agora'; const d = x?.dado;
    const tensa = !!(e.luta || x?.luta || d && (d.tipo === 'luta' || d.tipo === 'fuga' || d.dano) || medo && !x?.pausa);
    if (x?.pausa && !e.luta) { r.p = Math.max(0, x.pausa.p - 1); r.t = 0; r.c++; delete r.chefe; }
    else if (tensa) { r.t++; r.c = 0; } else { r.c++; r.t = Math.max(0, r.t - 1); }
    if (chefe) r.chefe = true;   // morreu nesta resposta: a pausa começa na próxima
    e.ritmo = r; return r;
}
/** O sossego já durou muito, e ele está num lugar que não é seguro: volta um primeiro sinal, que ele segue ou ignora. */
export const horaDeVoltar = (e, bravo, rnd) => bravo && (e.ritmo?.c || 0) >= 6 && !(e.ritmo?.p > 0) && rnd() < 0.4;
