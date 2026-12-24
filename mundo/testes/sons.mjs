// Skills inventadas com a explicação que o Sistema deu, as skills de som, e o bicho certo quando dois têm o mesmo nome curto.
import { M, C, B, tabela, op, ficha, rodar } from './base.mjs';
const T = []; const t = (n, f) => T.push([n, f]); const quer = (a, b) => a === b || `deu ${JSON.stringify(a)}, queria ${JSON.stringify(b)}`; const tem = (txt, re) => re.test(txt) || `faltou ${re} em: ${txt}`; const nao = (txt, re) => !re.test(txt) || `não devia ter ${re}: ${txt}`;
const cena = (l = 'Wildmarch, forest trail') => `\n\n[Scene: Day 1, night | ${l} | With: Mira Thornwood | HP 110/110 | MP 75/75]`;
const luta = 'The thing drops from the branch and lunges at you. You bring the stone down on its head again and again until the bark cracks and it stops moving.';
/** Uma resposta mostra a criatura, a outra a mata. Devolve a skill que ficou na ficha. */
function rouba(janela, { nome = 'Murk Whistle', bicho = 'Bog Piper', entre = [], fim } = {}) {
    let e = ficha({ skills: [], regiao: 'greywater' });
    e = M.processar(`A pale thing steps out of the ferns, clicking.\n\n${janela}\n\nIt tilts its head.${cena()}`, e, op({ msgUsuario: 'I look at it' })).estado;
    for (const m of entre) e = M.processar(m + cena(), e, op({ msgUsuario: 'I wait' })).estado;
    const r = M.processar(`${luta}\n\n**[System] ${bicho} killed. +4 EXP.**\n${fim || `**[System] SKILL ACQUIRED! ${nome} (F)**`}\n\nMira nods.${cena()}`, e, op());
    return { s: r.estado.skills.find(s => s.nome === nome), texto: r.texto, e: r.estado };
}
const efeito = (s) => (s ? M.efeito(s, tabela) : 'sem a skill');
const D = '**[System] Detected: Bog Piper (Lv 2) | Skills: Murk Whistle (F)**';
// ---- a explicação que o Sistema deu vai para a ficha
t('na linha seguinte', () => tem(efeito(rouba(`${D}\n\n**[System] Bog Piper Lv 2. Skills: Murk Whistle (F). Murk Whistle: Emits sound to map surroundings and alert others. Can be used to disorient prey by mimicking voices.**`).s), /^Emits sound to map surroundings and alert others\. Can be used to disorient prey by mimicking voices; 5% stronger/));
t('na mesma janela', () => tem(efeito(rouba(`${D.slice(0, -2)}\n- Murk Whistle (F): a low note that calls leeches out of the water.**`).s), /^a low note that calls leeches/));
t('numa resposta depois', () => tem(efeito(rouba(D, { entre: ['It opens its mouth.\n\n**[System] Murk Whistle: a low note that calls leeches out of the water.**\n\nThe reeds move.'] }).s), /calls leeches/));
t('duas skills, cada uma com a sua', () => { const j = '**[System] Detected: Bog Piper (Lv 2) | Skills: Murk Whistle (F), Reed Skin (F)**\n**[System] Murk Whistle: a low note that calls leeches out of the water. Reed Skin: looks like a dead plant while it stands still.**'; const a = efeito(rouba(j).s), b = efeito(rouba(j, { nome: 'Reed Skin' }).s); return /leeches out of the water;/.test(a) && !/dead plant/.test(a) && /^looks like a dead plant/.test(b) || `${a} | ${b}`; });
t('aparece na janela da captura', () => tem(rouba(`${D}\n**[System] Murk Whistle: a low note that calls leeches out of the water.**`).texto, /SKILL ACQUIRED! Murk Whistle \(F\): a low note that calls leeches/));
t('o modelo explica na captura: vale a dele', () => tem(efeito(rouba(`${D}\n**[System] Murk Whistle: a low note that calls leeches out of the water.**`, { fim: '**[System] SKILL ACQUIRED! Murk Whistle (F): his whistle carries for a mile over still water.**' }).s), /^his whistle carries/));
t('número do modelo entra na régua', () => tem(efeito(rouba(`${D}\n**[System] Murk Whistle: deafens a target for 300% of the normal time.**`).s), /for 5% of/));
t('sobe de rank e cresce', () => { const s = { ...rouba(`${D}\n**[System] Murk Whistle: a low note that calls leeches out of the water.**`).s, rank: 'C' }; return tem(efeito(s), /22% stronger/); });
t('sem explicação: texto pelo nome', () => nao(efeito(rouba(D).s), /small gift of the creature/));
t('progresso não é explicação', () => nao(efeito(rouba(`${D}\n**[System] Murk Whistle (F): 3/15 to the next rank, now at 3/15.**`).s), /3\/15|now at/));
t('o Thief pega sozinho, com a explicação', () => tem(efeito(rouba(`${D}\n**[System] Murk Whistle: a low note that calls leeches out of the water.**`, { fim: '' }).s), /calls leeches/));
t('a criatura vista de novo guarda a explicação', () => tem(efeito(rouba(`${D}\n**[System] Murk Whistle: a low note that calls leeches out of the water.**`, { entre: [`Another one comes.\n\n${D}`] }).s), /calls leeches/));
// ---- nomes de som que ninguém explicou não caem no texto genérico
for (const n of ['Buzzing Drone', 'Bone Rattle', 'Sonic Pulse', 'Throat Clicks', 'Resonant Chitter']) t(`genérica de ${n}`, () => { const e = ficha({ skills: [] }); M.ganharSkill(e, n, 'F', 1, tabela); return tem(efeito(e.skills[0]), /echo shows what is close/); });
// ---- a Clicker que já está na ficha, com o texto velho gravado
const velha = { nome: 'Clicker', rank: 'F', prog: 3, desc: 'a small gift of the creature it came from; {p}% better at whatever it did with it', padrao: true };
t('Clicker da ficha antiga', () => tem(efeito(velha), /^clicks, hums and buzzes made in the throat.*echo.*draws or turns whatever hunts by ear.*stuns it.*sound-hunter/) === true && nao(efeito(velha), /small gift/));
t('Clicker cresce em todo rank', () => { const v = ['F', 'E', 'D', 'C', 'B', 'A', 'S'].map(r => efeito({ ...velha, rank: r })); return new Set(v).size === 7 && v.every(x => !/[{}]|undefined/.test(x)) || v.join('\n'); });
t('o progresso fica', () => { const e = ficha({ skills: [structuredClone(velha)] }); M.ganharSkill(e, 'Clicker', 'F', 1, tabela); return quer(`${e.skills.length} ${e.skills[0].prog}`, '1 6'); });
for (const n of ['Clicker', 'Resonance', 'Chorus', 'Shatterscream', 'Wet Step', 'Echo Call', 'Mimicry']) t(`${n} está na tabela`, () => !!tabela[n] && !/undefined/.test(efeito({ nome: n, rank: 'E' })));
for (const [a, b, r] of [['Clicker', 'Echo Call', 'Resonance'], ['Clicker', 'Mimicry', 'Chorus'], ['Clicker', 'Terrifying Roar', 'Shatterscream']]) t(`fundir ${a} e ${b}`, () => {
    const e = ficha({ skills: [a, b].map(nome => ({ nome, rank: 'E', prog: 0 })), regiao: 'greywater' });
    const x = M.processar(`You let both sounds rise at once until they are one.\n\n**[System] Fusion: ${a} + ${b} → ${r} (E)**\n\nThe leaves shiver.${cena()}`, e, op({ msgUsuario: `I fuse ${a} and ${b}, call it ${r}` })).estado;
    return quer(x.skills.map(s => s.nome).join(), r) === true && tem(efeito(x.skills[0]), /[a-z]{4}/) === true || JSON.stringify(x.skills);
});
// ---- "crawlers" e "mimic": o que vive onde a cena está
const em = (lugar, txt, regiao = 'greywater') => { C.estamosEm(B, { lugar, regiao }); const r = C.achar(txt, B)[0]?.b.nome || null; B.aqui = null; return r; };
for (const l of ['The Silver Grove, decaying', 'Wildmarch, forest trail', 'Hidden trail near the old logging site']) {
    t(`mimic em ${l}`, () => quer(em(l, 'The mimic turns its head.'), 'Grove mimic')); t(`crawlers em ${l}`, () => quer(em(l, 'The crawlers come down the trunks.'), 'Bark-Skinned Crawler'));
}
t('mimic na cripta é o baú', () => quer(em('The Hollow Barrow, second chamber', 'The mimic turns its head.'), 'Mimic')); t('crawlers na mina', () => quer(em('The Weeping Mines, tunnel', 'The crawlers scream.', 'khar_durim'), 'Cave crawler'));
t('nome inteiro vale em qualquer lugar', () => quer(em('Wildmarch, forest', 'A cave crawler blinks.'), 'Cave crawler')); t('mimic na floresta de outra região', () => quer(em('Greenveil, forest path', 'The mimic turns its head.', 'greenveil'), 'Mimic'));
t('sem lugar: como antes', () => quer(C.achar('The mimic turns.', B)[0]?.b.nome, 'Mimic')); t('verbo continua verbo', () => quer(em('Wildmarch, forest', 'It can mimic a voice.'), null));
t('matar um crawler na mata não paga como o de caverna', () => { const e = ficha({ skills: [], lv: 5, exp: 143, regiao: 'greywater', lugar: 'Wildmarch, forest trail' }); const x = M.processar(`${luta}\n\n**[System] Crawler killed. +300 EXP.**\n\nMira nods.${cena()}`, e, op()).estado; return x.lv === 5 && x.exp - 143 <= 25 || `${x.lv} ${x.exp}`; });
t('matar o mimic do bosque', () => { const e = ficha({ skills: [], lv: 5, exp: 143, regiao: 'greywater', lugar: 'The Silver Grove, decaying' }); const x = M.processar(`You scream at it, and the mimic splits open along the slit. You drive the dagger in, and the mimic stops moving.\n\n**[System] Mimic killed. +900 EXP.**\n\nMira nods.${cena('The Silver Grove, decaying')}`, e, op()).estado; const g = (x.lv - 5) * 310 + x.exp - 143; return g >= 80 && g <= 200 || `ganhou ${g}`; });
t('o ponto fraco do som chega à nota', () => { const r = C.notas({ ...ficha({ regiao: 'greywater', lv: 5, hp: 170, hpMax: 170 }), npcs: {}, feridas: [] }, { pedido: 'I attack the crawler with my dagger', ultima: 'A crawler clicks on the trunk.', tabela, B, N: op().N, semente: 's', rnd: () => 0.2, carta: (a, b) => [].concat(b)[0] }); return tem(r.linhas.join(' '), /Bark-Skinned Crawler.*sudden loud noise/); });
rodar(T);
