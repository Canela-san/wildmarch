// Diário e ideias: roda em cima dos chats de teste de todas as regiões e confere que nada sai quebrado nem fora do que é do jogador.
// Rodar: node diario.mjs [ver]
import fs from 'fs'; import { execSync } from 'child_process';
const R = new URL('../../', import.meta.url).pathname; const X = `${R}jogo/extensoes/`;
const Dd = await import(X + 'rpg-diario/dados.js'); const I = await import(X + 'rpg-diario/ideias.js'); const C = await import(X + 'rpg-estado/combate.js'); const W = await import(X + 'rpg-estado/mundo.js'); const M = await import(X + 'rpg-estado/motor.js');
const ler = (f) => JSON.parse(fs.readFileSync(X + 'rpg-estado/' + f, 'utf8')); const tabela = ler('skills.json'); const B = C.preparar(ler('bestiario.json')); W.preparar(ler('mundo.json')); const ver = process.argv[2] === 'ver';
let ok = 0, erro = 0; const diz = (c, t) => { if (c) ok++; else { erro++; if (erro < 25) console.log('ERRO', t); } };
const achar = (t) => C.achar(t, B)[0]?.b.nome || C.acharMiudo(t, B)?.nome || null;
const arqs = execSync(`ls ${R}backups/2026-12-22_regioes/para_continuar/chats_teste/*.jsonl ${R}backups/2026-12-21_revisao/chats/*.jsonl "${R}SillyTavern/data/default-user/chats/The System/"*.jsonl 2>/dev/null; true`).toString().trim().split('\n').filter(Boolean);
const chats = arqs.map(a => [a.split('/').at(-1).replace('.jsonl', ''), fs.readFileSync(a, 'utf8').split('\n').filter(Boolean).slice(1).map(l => JSON.parse(l))]).filter(([, c]) => c.length > 1);
const RUIM = /undefined|null|NaN|\{[a-z0-9]+\}|\bthe the\b|\[object|  /; let total = 0; const frases = new Set();
let sem = 11; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
for (const [nome, chat] of chats) {
    const cam = Dd.caminho(chat); diz(cam.length === chat.filter(m => m.is_user && Dd.limpar(m.mes)).length, `${nome}: caminho com ${cam.length}`); diz(cam.every((x, k) => !k || x.i < cam[k - 1].i), `${nome}: caminho fora de ordem`); diz(!RUIM.test(cam.map(x => `${x.dia}|${x.hora}|${x.lugar}|${x.texto}`).join('\n')), `${nome}: caminho com texto quebrado`);
    const g = Dd.pessoas(chat); diz(new Set(g.map(p => p.nome)).size === g.length, `${nome}: pessoa repetida ${g.map(p => p.nome)}`); diz(!g.some(p => /^(?:nobody|none|no one)$/i.test(p.nome)), `${nome}: "nobody" virou pessoa`);
    const cr = Dd.criaturas(chat, achar); diz(!cr.some(c => /\b(?:EXP|HP|Level|Quest|System)\b/.test(c.nome) || RUIM.test(c.nome)), `${nome}: criatura estranha ${cr.map(c => c.nome)}`);
    const rec = Dd.recapitular(chat, '- one\n- two'); diz(!RUIM.test([rec.fez, rec.fim, rec.lugar, rec.hora].filter(Boolean).join(' ')), `${nome}: recapitular`);
    if (ver) { console.log('\n##', nome, chat.length); console.log(' pessoas:', g.map(p => `${p.nome}${p.junto ? '*' : ''} (${p.cenas})`).join(', ')); console.log(' criaturas:', cr.map(c => `${c.nome} ${c.lvMin}-${c.lvMax} x${c.mortes} ${Object.keys(c.skills)}`).join(' | ')); }
    chat.forEach((m) => {   // ideias em cada momento de cada história, com e sem inimigo em cena
        const e = m.extra?.rpg && M.migrar(structuredClone(m.extra.rpg)); if (m.is_user || !e) return;
        const b = e.luta ? B.porNome.get(e.luta.id) : C.achar(String(m.mes).slice(-1500), B).map(x => x.b).find(b => b.corpo !== 'humano'); const alvo = e.luta || b ? { nome: e.luta?.id || b.nome, humano: b?.corpo === 'humano', proprio: false } : null;
        for (const al of [alvo, null]) for (let k = 0; k < 3; k++) {
            const l = I.ideias(e, { alvo: al, tabela, rnd, ultima: m.mes }); total++; if (e.morto) { diz(!l.length, `${nome}: ideia para morto`); continue; }
            diz(l.length >= 4, `${nome}: só ${l.length} ideias (${e.lugar})`); diz(new Set(l.map(x => x.frase)).size === l.length, `${nome}: ideia repetida`);
            for (const { frase, tipo } of l) {
                frases.add(frase); diz(!RUIM.test(frase) && /^I .*[.)]$/.test(frase), `${nome}: frase ruim: ${frase}`);
                for (const s of Object.keys(tabela)) if (s.includes(' ') && frase.includes(s)) diz(e.skills.some(k => k.nome === s) || /fuse/.test(frase), `${nome}: skill que ele não tem: ${frase}`);
                if (al && !e.condicoes.includes('Captive') && !['Falar', 'Recuar'].includes(tipo)) diz(C.tipoDeAcao(frase, true) === 'luta' || C.tipoDeAcao(frase, true) === 'furtivo' || C.tipoDeAcao(frase, true) === 'arriscado', `ideia de luta que o jogo não entende: ${frase}`);
                if (al && ['Usar skill', 'Usar o lugar', 'Agir em dupla'].includes(tipo)) { const lt = { lv: 5, porte: 'normal' }; const base = { ...e, lv: 5, com: [], npcs: {}, hp: 100, hpMax: 100, feridas: [], skills: [] }; diz(C.chance(base, lt, frase) > C.chance(base, lt, 'I attack.') + 0.03, `plano que não ajuda o dado: ${frase}`); }
            }
        }
    });
}
diz(I.objetivo('Follow Mira Thornwood to her camp, then examine the tracks') === 'I follow Mira Thornwood to her camp.', 'objetivo 1'); diz(I.objetivo('You must kill it') === '', 'objetivo 2'); diz(I.objetivo('Return to your master') === 'I return to my master.', 'objetivo 3');
diz(I.assunto('Investigate the missing children') === 'the missing children', 'assunto 1'); diz(I.assunto('The Drowned Bell') === 'the Drowned Bell', 'assunto 2'); diz(I.assunto('Debt') === '', 'assunto 3');
diz(I.estranho('**[System] Detected: Human female, Lv 8. Skills visible: Tracking (D).**\n\nWhat do you do?') === 'the woman', 'estranho 1'); diz(I.estranho('A tall, hooded figure stands at the gate.') === 'the figure', 'estranho 2'); diz(I.estranho('Mira smiles. "I saw a man there," she says.', ['Mira']) === '', 'estranho 3'); diz(I.estranho('You sit by the fire.') === '', 'estranho 4');
diz(Dd.faz(Date.now() - 3 * 3600e3) === 'há 3 horas' && Dd.faz(Date.now() - 50 * 3600e3) === 'há 2 dias' && Dd.faz('xx') === '', 'faz');
if (ver) { console.log('\n' + [...frases].sort().join('\n')); }
console.log(`diario: ${ok} certos, ${erro} errados (${chats.length} chats, ${total} sorteios, ${frases.size} frases diferentes)`); process.exit(erro ? 1 : 0);
