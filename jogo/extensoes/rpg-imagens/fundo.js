// Fundo da tela: a paisagem de onde a história está, na hora do dia certa. Código puro, testado em mundo/testes/fundo.mjs.
// Só entram imagens sem gente (o exportador marca com "vazia"), já geradas e da região de agora. À noite, sem uma imagem noturna, vale a de
// dia escurecida. Se nenhuma serve, devolve null e a tela fica com o fundo que você escolheu no SillyTavern.
import { deFora, doOutroLado } from './escolha.js';
import { terreno } from '../rpg-estado/combate.js';

const NOITE = /\b(?:night|midnight|moon|moonlight|lanterns lit)\b/i;
export const hora = (h) => (/night|midnight/i.test(h) ? 'noite' : /evening|dusk|sunset/i.test(h) ? 'tarde' : /dawn|sunrise|first light/i.test(h) ? 'aurora' : 'dia');

// O que o nome do lugar diz -> imagens, da melhor para a reserva. dentro: a hora não importa. noite: as que servem à noite. mato: não vale na cidade.
// Uma lista dentro da lista (['a', 'b', 'c']) são versões da mesma paisagem: cada lugar fica sempre com uma delas, e o lugar seguinte tende a ganhar outra.
const ALDEIA = ['', 'greywater', 'reach', 'estradas'];   // onde as casas são de madeira e palha
const PARTES = [
    { re: /\b(?:cell|prison|jail|cage)\b/i, dentro: ['v_cela'] },
    { re: /\b(?:apothecary|healer|herbalist|infirmary)\b/i, dentro: ['v_ervas'] },
    { re: /\b(?:forge|smithy|foundry)\b/i, dentro: ['v_forja', 'v_loja'] }, { re: /\b(?:shop|store|armou?ry|outfitter)\b/i, dentro: ['v_loja'] },
    { re: /\b(?:library|archives?|scriptorium|stacks)\b/i, dentro: ['v_biblioteca'] }, { re: /\b(?:chapel|church|temple|shrine|cathedral)\b/i, dentro: ['v_capela'] },
    { re: /\b(?:guild(?: ?(?:hall|post|house))?)\b/i, dentro: ['c_guild'] }, { re: /\b(?:barn|stables?|hayloft)\b/i, dentro: ['v_celeiro'] },
    { re: /\b(?:bed ?room|(?:small|rented|upstairs|inn|your|his|her|guest) room|room (?:at|upstairs|above)|attic|room \d+)\b/i, dentro: ['v_quarto'] },
    { re: /\b(?:tavern|inn|common room|taproom|brewhall|alehouse|mermaid|last lantern)\b/i, dentro: ['v_mesa'] },
    { re: /\b(?:hall|manor|palace|castle|court|ballroom)\b/i, dentro: ['v_salao'] },
    { re: /\bsewers?\b/i, dentro: ['v_esgoto', 'v_tunel'] }, { re: /\b(?:crypt|tomb|catacombs?)\b/i, dentro: ['v_cripta', 'v_tunel'] }, { re: /\b(?:cave|cavern|den) (?:mouth|entrance)|(?:mouth|entrance) of (?:the|a) (?:cave|cavern|den)\b/i, dia: ['v_caverna'], noite: ['v_caverna'] },
    { re: /\b(?:burrow|warren|nest|den|lair|under the roots|(?:earthen|dirt) tunnel)\b/i, dentro: ['v_toca_dentro', 'v_tunel'] },
    { re: /\b(?:caves?|cavern|grotto)\b/i, dentro: [['v_gruta', 'v_tunel']] }, { re: /\b(?:tunnels?|mines?|corridor|passage|underground|depths?|floor \d+|cellar|dungeon)\b/i, dentro: ['v_tunel'] },
    { re: /\b(?:graves?|graveyard|cemetery|burial ground|churchyard)\b/i, dia: ['v_cemiterio'], noite: ['v_cemiterio'] }, { re: /\b(?:gates?|gatehouse|palisade)\b/i, dia: [], noite: ['v_portao_noite'], reg: ALDEIA },
    { re: /\b(?:hidden|overgrown|secret|glowing) (?:trail|path|hollow|glade)|\b(?:fungi|fungus|mushrooms?|glowcaps?)\b/i, dia: [], noite: ['v_fungos'], mato: true },
    { re: /\b(?:ship|deck|aboard|galley|sloop|hold)\b/i, dia: ['v_navio'], noite: ['v_navio'] }, { re: /\b(?:barge|packet|ferry)\b/i, dia: ['v_barcaca'], noite: ['v_barcaca'] },
    { re: /\b(?:docks?|harbou?r|quays?|piers?|wharf)\b/i, dia: [], noite: ['v_porto'] }, { re: /\b(?:alleys?|back ?streets?)\b/i, dia: [], noite: ['v_viela'] },
    { re: /\bspider webs?\b/i, dia: ['v_teia'], mato: true }, { re: /\bwaterfall\b/i, dia: ['v_cachoeira'], mato: true }, { re: /\b(?:stream|river(?:bank)?|creek|brook|ford)\b/i, dia: ['v_riacho'], aurora: ['v_aurora_rio'], noite: ['v_rio_noite'], mato: true }, { re: /\bbridge\b/i, dia: ['v_ponte'] }, { re: /\b(?:crossroads|fork)\b/i, dia: ['v_encruzilhada', 'c_fork'], mato: true },
    { re: /\b(?:logging|loggers?'?|lumber|stumps?)\b/i, dia: ['v_acampamento'], noite: ['v_toras_noite', 'v_fogueira'], mato: true },
    { re: /\b(?:camp|campsite|campfire|bivouac)\b/i, dia: ['v_acampamento'], noite: ['v_fogueira'], mato: true },
    { re: /\b(?:ruins?|ruined|spire|standing stones)\b/i, dia: ['v_ruina'], noite: ['v_ruina_noite'] }, { re: /\b(?:swamp|bog|marsh|fen|mire)\b/i, dia: ['v_pantano'], noite: ['v_pantano'] }, { re: /\b(?:cliffs?|gorge|ravine|ledge|ridge)\b/i, dia: ['v_penhasco'], noite: ['v_penhasco_noite'], mato: true },
    { re: /\b(?:snow\w*|glacier|frozen|tundra)\b/i, dia: ['v_neve', 'v_passo'] }, { re: /\b(?:mountains?|(?:mountain|high|old) pass|peaks?|ashpeaks|ironspine)\b/i, dia: ['v_passo'] },
    { re: /\b(?:fields?|farm|barley|pasture|meadow|orchard)\b/i, dia: ['v_campo'], noite: ['v_fazenda_noite'] }, { re: /\b(?:plains?|steppes?|grasslands?)\b/i, dia: ['v_planicie'], mato: true },
];
const TERRA = {
    mata: { aurora: ['v_amanhecer', 'v_trilha'], dia: [['v_trilha', 'v_trilha2'], 'c_fork'], tarde: ['v_entardecer', 'v_trilha'], noite: [['v_mata_noite', 'v_mata_noite2', 'v_mata_noite3']] },
    campo: { aurora: ['v_amanhecer', 'v_campo'], dia: ['v_campo', 'v_planicie'], tarde: ['v_entardecer', 'v_planicie'], noite: ['v_fazenda_noite', 'v_lua'] },
    estrada: { aurora: ['v_amanhecer', 'v_estrada'], dia: ['v_estrada'], tarde: ['v_entardecer', 'v_estrada'], noite: ['v_estrada_noite', 'v_lua'] },
    montanha: { dia: ['v_passo'], noite: ['v_lua'] }, neve: { dia: ['v_neve', 'v_passo'], noite: ['v_neve'] }, pantano: { dia: ['v_pantano'], noite: ['v_pantano'] }, ruina: { dia: ['v_ruina'], noite: ['v_ruina_noite', 'v_ruina'] },
    subsolo: { dia: ['v_tunel'], noite: ['v_tunel'] }, mar: { dia: ['v_navio'], noite: ['v_navio'] }, cidade: { dia: ['v_vila_dia'], noite: ['v_rua_noite'] }, corte: { dia: ['v_salao'], noite: ['v_salao'] },
};

const RUA = ['', 'greywater', 'saltmere', 'valecrest', 'lumenhold', 'reach'];   // onde a rua de vila europeia faz sentido

/** O que combina com a ficha { lugar, hora, regiao, terr }: { g: imagem, escuro: é de dia mas agora é noite }, ou null. */
export function fundo(e, galeria) {
    const r = achar(e, galeria); return r && { g: r, escuro: hora(e.hora || '') === 'noite' && !NOITE.test(r.legenda || '') && !/^(?:v_(?:cela|quarto|mesa|tunel|cripta|esgoto|capela|biblioteca|loja|forja|ervas|salao|fogueira|gruta|toca_dentro)|c_guild)$/.test(r.id) };
}
function achar(e, galeria) {
    const escrito = String(e?.lugar || ''); if (!escrito) return null; const perto = escrito.replace(/[\s,]*\b(?:opposite|across from|far from|away from|beyond|past)\s.*$/i, ''); const lugar = /\w/.test(perto) ? perto : escrito;   // "River bank, opposite the grove": vale o rio
    const h = hora(e.hora || '');
    const tem = (id) => galeria.find(g => g.id === id && g.vazia && !g.adulta && !deFora(g, e)); const vez = [...lugar.toLowerCase().replace(/[^a-z]/g, '')].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);
    const primeira = (ids = []) => { for (const id of ids) { const l = [].concat(id).map(tem).filter(Boolean); if (l.length) return l[vez % l.length]; } return null; };
    const [cidade, ...resto] = lugar.split(/,|:| - /); const dentroDe = resto.join(',') || '';
    // um lugar que tem imagem própria: "Greywater, Wenna's farm". O nome da cidade sozinho só vale de dia e ao ar livre.
    const proprio = (t) => galeria.filter(g => g.classe === 'lugar' && g.vazia && !deFora(g, e) && g.res.some(r => r.test(t)) && !doOutroLado(g, t)).map(g => ({ g, i: Math.max(...g.chaves.map(c => t.toLowerCase().lastIndexOf(c.toLowerCase()))) })).sort((a, b) => b.i - a.i)[0]?.g || null;
    const daHora = (g) => g && (h === 'noite' || h === 'tarde' || !NOITE.test(g.legenda || '')) && g;
    // nome próprio que basta em qualquer parte ("The Silver Grove, decaying"): as marcadas com "fundo" na galeria; o nome mais comprido ganha
    const nomeado = galeria.filter(g => g.fundo && g.vazia && !deFora(g, e) && !doOutroLado(g, lugar)).map(g => ({ g, n: Math.max(0, ...g.chaves.filter(c => lugar.toLowerCase().includes(c.toLowerCase())).map(c => c.length)) })).filter(x => x.n).sort((a, b) => b.n - a.n)[0]; if (nomeado) return nomeado.g;
    const seu = dentroDe && proprio(dentroDe); if (seu) return seu;
    const terr = terreno(lugar, e.terr); const t = TERRA[terr] || TERRA.estrada;
    const p = PARTES.find(x => x.re.test(dentroDe || cidade) && (!x.reg || x.reg.includes(e.regiao || '')) && !(x.mato && terr === 'cidade')); if (p) { const g = p.dentro ? primeira(p.dentro) : primeira(h === 'noite' ? p.noite : h === 'aurora' && p.aurora ? [...p.aurora, ...p.dia] : p.dia) || (h === 'noite' && !t.noite?.some(tem) && primeira(p.dia)); if (g) return g; if (p.dentro) return null; }   // lá dentro, melhor nada do que a rua
    if (terr === 'cidade') return h === 'noite' ? (RUA.includes(e.regiao || '') && primeira(t.noite)) || proprio(cidade) : daHora(proprio(cidade)) || (ALDEIA.includes(e.regiao || '') && /\b(?:street|square|market|lane|village|town|hamlet|road|gates?)\b/i.test(lugar) && primeira(t.dia)) || null;
    return primeira(t[h] || t.dia) || primeira(t.dia);
}
