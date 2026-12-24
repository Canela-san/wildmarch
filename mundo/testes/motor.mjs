// Testa o motor da ficha com respostas parecidas com as do modelo. Uso: node motor.mjs
import fs from 'node:fs';
const E = process.env.EXT || new URL('../../jogo/extensoes/rpg-estado/', import.meta.url).pathname;
const M = await import(E + 'motor.js'); const tabela = JSON.parse(fs.readFileSync(E + 'skills.json'));
const base = () => Object.assign(M.estadoInicial(), { lv: 3, exp: 0, hp: 110, hpMax: 110, mp: 75, mpMax: 75, STR: 5, AGI: 11, INT: 9, VIT: 10, MAG: 15, provisorio: 0, unica: 'Thief (EX)', unicaTexto: 'x',
    skills: [{ nome: 'Hard Carapace', rank: 'E', prog: 6 }, { nome: 'Bioluminescence', rank: 'E', prog: 10 }], lugar: 'Wildmarch', hora: 'late afternoon', dia: 1, com: ['Mira Thornwood'] });
const cena = (hp, mp) => `\n\n[Scene: Day 1, late afternoon | Wildmarch | With: Mira Thornwood | HP ${hp}/110 | MP ${mp}/75]`;
const T = [
    ['EXP soma e aparece uma vez', 'The spider dies.\n\n**[System] Spider killed. +40 EXP (Total: 40/100).**' + cena(110, 75), r => r.estado.exp === 40 && !/Total/.test(r.texto) && r.estado.lv === 3],
    ['nível inventado não vale', 'It dies.\n\n**[System] Spider killed. +40 EXP.**\n**[System] LEVEL UP! Canela Lv 3 → Lv 4. HP +35, every stat +2.**\n\n"Impressive for Lv 4," she says.' + cena(110, 75), r => r.estado.lv === 3 && r.estado.STR === 5 && !/LEVEL UP/.test(r.texto) && /for Lv 3/.test(r.texto)],
    ['nível de verdade sobe', 'It dies.\n\n**[System] Ogre killed. +110 EXP.**' + cena(110, 75), r => r.estado.lv === 4 && /LEVEL UP/.test(r.texto)],
    ['oferta de skill vira skill', 'It dies.\n\n**[System] Giant Forest Spider killed. +40 EXP.**\n**[System] New Skill available: Poison Bite (E). Will you steal it?**' + cena(110, 75), r => r.estado.skills.some(s => s.nome === 'Poison Bite') && !/Will you/.test(r.texto)],
    ['skill reexplicada some', 'It dies.\n\n**[System] Spider killed. +40 EXP.**\n**[System] Skill stolen: Web Shot (F).**\n\nShe nods.\n\n**[System] New skills integrated. Web Shot (F): shoots silk 50 meters and kills anything.**' + cena(110, 75), r => !/50 meters/.test(r.texto) && r.estado.skills.some(s => s.nome === 'Web Shot')],
    ['número inventado de skill antiga', 'You brace.\n\n**[System] Hard Carapace (E): blocks 60% of all damage.**' + cena(110, 75), r => !/60%/.test(r.texto) && /10% less/.test(r.texto)],
    ['linha de EXP vazia some', 'It dies.\n\n**[System] Spider killed. +55 EXP.**\n\nShe smiles.\n\n**[System] EXP 0/100 → 55/100. Level progress: 55%.**' + cena(110, 75), r => !/Level progress/.test(r.texto) && r.estado.exp === 55],
    ['HP não cai sem ferimento', 'You raise your palm and the flash of Bioluminescence blinds it.\n\nIt falls.' + cena(98, 70), r => r.estado.hp === 110 && r.estado.mp === 70],
    ['HP cai com ferimento', 'The spider lunges and its fangs bite deep into your arm. Pain shoots up to your shoulder.' + cena(92, 75), r => r.estado.hp === 92],
    ['MP exagerado vira o custo', 'You raise your palm and the flash of Bioluminescence blinds it.' + cena(110, 30), r => r.estado.mp === 70],
    ['pergunta no meio some', 'It falls.\n\nWhat do you do?\n\nMira picks up her arrows and starts north.' + cena(110, 75), r => !/What do you do/.test(r.texto)],
    ['pergunta no fim fica', 'It falls.\n\nWhat do you do?' + cena(110, 75), r => /What do you do/.test(r.texto)],
    ['sem linha de cena, o código põe', 'You walk north with her.', r => /\[Scene: Day 1/.test(r.texto) && r.faltouCena],
    ['nível com metade do EXP não vale, nem os HP e MP dele', 'You raise your palm and Bioluminescence flashes.\n\n**[System] Spider killed. +50 EXP!**\n**[System] LEVEL UP! Canela Lv 3 → Lv 4. HP +35. Title earned: Spider Slayer!]**\n\nYou feel the surge of power—your body growing stronger. Your reflexes sharpen.\n\nWhat do you do?\n\n**[System] Detected: Unknown presence, 0.3 miles north.**\n\n[Scene: Day 1, late afternoon | Wildlife, stream | With: Mira Thornwood | HP 145/146 | MP 85/105]',
        r => r.estado.lv === 3 && r.estado.exp === 50 && r.estado.hp === 110 && r.estado.mp === 70 && r.estado.titulos.includes('Spider Slayer') && !/surge of power|LEVEL UP|EXP!/.test(r.texto) && !/What do you do/.test(r.texto)],
    ['lugar escrito errado volta ao certo', 'You walk on.\n\n[Scene: Day 1, late afternoon | Wildlife, stream clearing | With: Mira Thornwood | HP 110/110 | MP 75/75]', r => /^Wildmarch, stream clearing/.test(r.estado.lugar)],
    ['lugar novo de verdade vale', 'You reach Greywater.\n\n[Scene: Day 1, evening | Greywater, north gate | With: Mira Thornwood | HP 110/110 | MP 75/75]', r => /^Greywater/.test(r.estado.lugar)],
    ['nível quase completo vale', 'It dies.\n\n**[System] Ogre killed. +90 EXP.**\n**[System] LEVEL UP! Canela Lv 3 → Lv 4.**' + cena(110, 75), r => r.estado.lv === 4],
    ['ponto inventado some da tela', 'It dies.\n\n**[System] Beetle killed. +5 EXP. STR 5 → 6.**\n\n**[System] Stat increase: AGI +1, VIT +2.**\n\nShe nods.' + cena(110, 75), r => !/STR 5|AGI \+1|VIT \+2|Stat increase/.test(r.texto) && /Beetle killed\. \+5 EXP/.test(r.texto)],
    ['item com bônus fica', 'You put it on.\n\n**[System] Item obtained: Wolf Ring (AGI +1).**' + cena(110, 75), r => /AGI \+1/.test(r.texto)],
    ['atributos não sobem sozinhos', 'It dies.\n\n**[System] Beetle killed. +5 EXP. STR 5 → 6.**\n\n**Canela - Status**\nLv 3 | HP 140/140\nSTR 9 | AGI 13 | INT 9 | VIT 10 | MAG 15' + cena(110, 75), r => r.estado.STR === 5 && r.estado.AGI === 11 && r.estado.hpMax === 110],
];
let ok = 0;
for (const [n, t, f] of T) { let r, b = false; try { r = M.processar(t, base(), { jogador: 'Canela', tabela, msgUsuario: 'I kill it', pegarSempre: true }); b = !!f(r); } catch (e) { r = { texto: String(e.stack) }; } ok += b; if (!b) console.log('ERRO', n, '\n', r.texto, '\n', r.estado && [r.estado.lv, r.estado.exp, r.estado.hp, r.estado.mp, r.estado.STR]); }
console.log(`${ok}/${T.length}`);
