// De quem é o dano, o MP, a cura, a condição, o item? Só o que é DELE muda a ficha dele. Uso: node donos.mjs   (VER=1 mostra o texto que saiu)
import { M, C, mundo, ficha, op, rodar } from './base.mjs';
const GRUPO = ['Mira Thornwood', 'Sela', 'Garret', 'Jory'];
const STALKER = { id: 'Silt-Stalker', lv: 5, porte: 'normal', r: 1, skills: { 'Wet Step': 'F', 'Echo Call': 'F' } }; const LOBO = { id: 'Dire wolf', lv: 8, porte: 'normal', r: 1 };
const eu = (x = {}) => ficha({ lv: 5, hp: 120, hpMax: 170, mp: 100, mpMax: 125, cobre: 212, com: [...GRUPO], lugar: 'Muddy path by the river', hora: 'night', itens: ['rough tunic', 'iron dagger', 'health potion x2'], npcs: { 'Mira Thornwood': { lv: 8, linhas: ['Lv 8 | Class: Ranger | HP 180/180 | MP 90/90'] } },
    skills: [{ nome: 'Hard Carapace', rank: 'E', prog: 2 }, { nome: 'Bioluminescence', rank: 'E', prog: 5 }, { nome: 'Web Shot', rank: 'F', prog: 3 }], ...x });
// situações: inimigo que o modelo inventou agora, inventado antes, do bestiário, e nenhum; com e sem dado
const DETECTA = 'The bushes part and something grey comes out.\n\n**[System] Detected: Silt-Stalker (Lv 5) | Skills: Wet Step (F), Echo Call (F)**\n\n';
const SIT = {
    'inventado agora': { x: {}, ini: DETECTA, bicho: 'Silt-Stalker' },
    'inventado antes': { x: { luta: STALKER, bichos: { 'Silt-Stalker': { lv: 5, s: { 'Wet Step': 'F' }, t: 'mata' } } }, ini: '', bicho: 'Silt-Stalker' },
    'do bestiário': { x: { luta: LOBO }, ini: '', bicho: 'Dire Wolf' },
};
const DADO = { 'sem dado': undefined, 'dado sem dano': { tipo: 'luta', res: 'bom', p: 50, dano: 0 }, 'dado com 30': { tipo: 'luta', res: 'misto', p: 50, dano: 30 } };
const LONGO = '\n\nThe river goes on talking to itself below the bank. The fight is not over yet. Sela counts the arrows left in her quiver and says nothing about the number. The lantern on Jory\'s belt swings and settles, and the ferns stand very straight in the light of it. Somewhere up the slope a branch lets go of its water all at once.'.repeat(6);
const joga = (prosa, linha, s, dado, x = {}, msg = 'I stay ready') => { const t = `${s.ini}${prosa}\n\n${[linha].flat().map(l => `**[System] ${l}**`).join('\n')}${LONGO}\n\n[Scene: Day 1, night | Muddy path by the river | With: ${GRUPO.join(', ')} | HP 120/170 | MP 100/125]`.replaceAll('Silt-Stalker', s.bicho); return M.processar(t, eu({ ...s.x, ...x }), op({ M: mundo, msgUsuario: msg, dado })); };
const casos = []; const poe = (grupo, prosa, linhas, conf, o = {}) => { for (const [ns, s] of Object.entries(SIT)) { if (o.sit && !o.sit.includes(ns)) continue; for (const [nd, d] of Object.entries(DADO)) { if (o.dado && !o.dado.includes(nd)) continue; for (const l of linhas) casos.push([`${grupo} | ${[l].flat().join(' / ')} | ${ns}, ${nd}`, () => { const r = joga(prosa, l, s, d, o.x, o.msg); const e = r.estado; if (process.env.VER) console.log(`${[l].flat().join(' / ')}  =>  ${r.texto.split('\n').filter(t => /\[System\]/.test(t) && !/Detected/.test(t)).join(' ')}`);
    const v = conf(e, r.texto, d); return v === true || [`HP ${e.hp}/${e.hpMax} MP ${e.mp} $${e.cobre} Lv ${e.lv}`, e.condicoes, e.itens, e.skills.map(k => k.nome + k.rank), r.texto.split('\n').filter(t => /\[System\]/.test(t)).join(' ')]; }]); } } };
const hp = (e, d) => e.hp === 120 - (d?.dano || 0);   // só o que o dado mandou
const igual = (e, _t, d) => hp(e, d) && e.mp === 100 && !e.condicoes.length && e.itens.length === 3 && e.cobre === 212 && e.skills.length === 3 && e.lv === 5;

// ---------------------------------------------------------------- dos outros: a ficha dele não muda
const NELE = 'It lunges at Garret, who swings his broadsword in a wide, clumsy arc and catches the beast in its flank. The blade slices through the leathery skin.';
poe('inimigo apanha do Garret', NELE, ['Silt-Stalker hit. HP -22.', 'Silt-Stalker hit! HP -22', 'Silt-Stalker takes 22 damage.', 'Silt-Stalker took 22 damage. HP -22.', 'Silt-Stalker: HP -22.', 'Silt-Stalker HP -22.', "Silt-Stalker's HP -22.", 'HP -22 (Silt-Stalker).', 'Silt-Stalker HP: 60/145.', 'Silt-Stalker is wounded. HP -22.', 'Critical hit on Silt-Stalker! HP -22.', 'Damage dealt to Silt-Stalker: 22. HP -22.', 'Garret hits Silt-Stalker. HP -22.', 'Garret strikes the beast. HP -22.', 'Garret deals 22 damage. HP -22.', 'The creature is hit. HP -22.', 'Beast wounded. HP -22.', 'Enemy hit. HP -22.', 'Target HP -22.', 'HP -22.', '-22 HP.'], igual);
poe('nome escrito errado', NELE, ['Silt-Stacker hit. HP -22.'], igual, { sit: ['inventado agora', 'inventado antes'] });
const MEU_GOLPE = 'You step inside its reach and drive the dagger into its flank. It shrieks and pulls away from the blade.';
poe('inimigo apanha dele', MEU_GOLPE, ['Silt-Stalker hit. HP -22.', 'You hit Silt-Stalker. HP -22.', 'Canela hits Silt-Stalker. HP -22.', 'You deal 22 damage to Silt-Stalker. HP -22.', 'You dealt 22 damage.', 'Damage dealt: 22. HP -22.', 'Your dagger hits Silt-Stalker. HP -22.', 'HP -22.'], igual);
const NO_GARRET = "The needle fingers open Garret's shoulder to the bone. Garret swears and goes down on one knee, blood running into his glove.";
poe('companheiro apanha', NO_GARRET, ['Garret hit. HP -30.', 'Garret takes 30 damage.', 'Garret HP -30.', 'Garret: HP 40/70.', 'HP -30 (Garret).', "Garret's HP -30.", 'Silt-Stalker hits Garret. HP -30.', 'Garret is hit by Silt-Stalker. HP -30.', 'Ally injured: Garret. HP -30.', 'Mira Thornwood: HP 110/170.', 'Garret HP 60/170 | Mira HP 150/170', 'HP -30.'], igual, { dado: ['sem dado', 'dado sem dano'] });
poe('companheiro apanha, e o dado também o feriu', NO_GARRET, ['Garret hit. HP -12.', 'Garret takes 12 damage.', 'Garret: HP 40/70.'], igual, { dado: ['dado com 30'] });
const MAGIA = 'Mira presses two fingers to the arrowhead and it catches a cold white light. She looses it into the reeds.';
poe('MP de outro', MAGIA, ['Mira casts Light Arrow. MP -10.', 'Mira: MP -10.', 'Mira MP -10.', 'MP -10 (Mira).', "Mira's MP: 80/90.", 'Mira: MP 60/125.', 'Mira used Quick Shot (E). MP -10.', 'Skill used: Quick Shot (E) by Mira. MP -10.', 'Mira uses Quick Shot. -10 MP.', 'MP -10.'], igual);
poe('MP do inimigo', 'It opens its throat and the hum comes out in Mira\'s voice.', ['Silt-Stalker used Echo Call (F). MP -15.', 'Silt-Stalker: MP -15.', 'MP -15 (Silt-Stalker).', 'Silt-Stalker casts Echo Call. -15 MP.', 'Enemy MP -15.'], igual);
poe('cura de outro', 'Garret bites the cork out of his own bottle and drinks. Color comes back into his face.', ['Garret HP +40.', 'Garret healed. HP +40.', 'Garret recovers 40 HP.', 'HP +40 (Garret).', 'Garret: HP restored: 40.', 'Garret fully healed.', 'HP +40.', 'Garret: MP +20.'], igual);
poe('o inimigo se cura', 'The slime closes over the cut and the grey skin knits.', ['Silt-Stalker regenerates. HP +30.', 'Silt-Stalker HP +30.', 'Silt-Stalker recovers 30 HP.', 'Silt-Stalker fully healed.', 'Enemy HP +30.'], igual);
poe('condição de outro', NO_GARRET, ['Garret: Condition gained: Broken arm.', 'Condition gained: Bleeding (Garret).', 'Garret is bleeding. Condition gained: Bleeding.', 'Garret gained condition: Poisoned.', 'Condition gained: Garret is Poisoned.', 'Ally condition: Garret, Bleeding.'], igual);
poe('condição do inimigo', MEU_GOLPE, ['Silt-Stalker: Condition gained: Slowed.', 'Condition applied to Silt-Stalker: Slowed.', 'Condition gained: Stunned (Silt-Stalker).', 'Silt-Stalker is stunned. Condition: Stunned.', 'Enemy condition: Blinded.'], igual);
poe('o que os outros ganham', 'Sela goes through the pockets of the dead man by the water and straightens with something small in her hand.', ['Sela obtained: silver ring.', 'Sela received 5 silver.', 'Item obtained: silver ring (Sela).', 'Sela: Item obtained: silver ring.', 'Sela learned Quick Step (E).', 'Mira leveled up! Lv 8 → Lv 9.', 'Jory lost 5 silver.', 'SKILL ACQUIRED! Quick Step (E) (Sela)'], igual);

// ---------------------------------------------------------------- dele: continua valendo
const EM_MIM = 'It comes up out of the silt under your guard. The needle fingers rake across your ribs and you feel the skin open.'; const perdeu = (e) => e.hp < 120 && e.mp === 100;
poe('ele apanha', EM_MIM, ['HP -22.', 'You take 22 damage.', 'Canela hit. HP -22.', 'Canela HP -22.', 'You are hit. HP -22.', 'Hit by Silt-Stalker. HP -22.', 'You are hit by Silt-Stalker. HP -22.', 'Silt-Stalker hits you. HP -22.', 'Silt-Stalker hits Canela. HP -22.', 'Silt-Stalker attack: HP -22.', 'Silt-Stalker uses Wet Step. HP -22.', 'Damage taken from Silt-Stalker: 22. HP -22.', 'Damage taken: 22.', 'Claw wound. HP -22.', 'Ribs hit. HP -22.', 'Critical hit! HP -22.', 'HP: 98/170.'], perdeu, { dado: ['sem dado', 'dado com 30'] });
poe('ele perde HP sem inimigo', 'The fever climbs again and your hands shake on the reins of your own breath. You taste iron.', ['HP -5.', 'Poison. HP -5.', 'Bleeding. HP -5.', 'Fall damage. HP -5.', 'Exhaustion. HP -5.'], perdeu, { dado: ['sem dado'] });
poe('ele apanha e o Garret aparece no parágrafo', 'Garret shouts too late. The thing goes past Garret and its fingers sink into your shoulder.', ['HP -22.', 'You take 22 damage.'], perdeu, { dado: ['sem dado', 'dado com 30'] });
const LUZ = 'You open your hand and the light goes out of your palm in one hard flash. The reeds turn white.';
poe('ele gasta MP', LUZ, ['MP -5.', 'Skill used: Bioluminescence (E). MP -5.', 'Bioluminescence: -5 MP.', 'You use Bioluminescence. MP -5.', 'Canela used Bioluminescence. MP -5.', 'Web Shot (F) used on Silt-Stalker. MP -5.', 'Bioluminescence hits Silt-Stalker. MP -5.'], (e, _t, d) => e.mp === 95 && hp(e, d));
poe('ele se cura', 'You pull the cork with your teeth and drink. Heat runs down your ribs and the cut closes.', ['HP +40.', 'You recover 40 HP.', 'Canela HP +40.', 'Health potion used. HP restored: 40.'], (e) => e.hp === 160, { dado: ['sem dado'] });
poe('a Mira cura ele', 'Mira lays her palm flat on your ribs and mutters. The cut in your side closes like a mouth.', ['HP +40.', 'Mira heals you. HP +40.', 'Mira healed Canela. HP +40.', 'Healed by Mira. HP +40.'], (e) => e.hp === 160 && e.mp === 100, { dado: ['sem dado'] });
poe('condição dele', EM_MIM, ['Condition gained: Bleeding.', 'You are bleeding. Condition gained: Bleeding.', 'Canela: Condition gained: Bleeding.', 'Condition gained: Bleeding (from Silt-Stalker).'], (e) => e.condicoes.some(c => /Bleeding/.test(c)), { dado: ['sem dado'] });
poe('o que ele ganha', 'Sela turns the ring over once and drops it into your palm.', ['Item obtained: silver ring.', 'You obtained: silver ring.', 'Item received from Sela: silver ring.'], (e) => e.itens.some(i => /silver ring/.test(i)), { dado: ['sem dado'] });
poe('skill dele, roubada do bicho', MEU_GOLPE, [['Silt-Stalker killed.', 'SKILL STOLEN! Quick Step (E)']], (e) => e.skills.length === 4 && e.exp > 0, { dado: ['sem dado', 'dado sem dano'], sit: ['inventado agora', 'inventado antes'], msg: 'I kill it' });

// ---------------------------------------------------------------- "HP -22." sem nome: quem apanhou é o que a história acabou de contar
const SO = { dado: ['sem dado'] };
for (const t of ['You drive the dagger into its flank. Its claw finds your ribs on the way out.', 'You and Garret go in together. The tail takes you across the chest and you hit the mud.', 'The note hits. Your teeth ring, your nose runs red, and the bank tilts under you.', 'It hits Garret first, then you.', 'The burst throws everyone flat. Garret lands on his back; you land on the stones.',
    'Slime sprays across your arm and the skin smokes.', 'You stab it twice. It shrieks, turns inside your reach and bites down on your shoulder.', 'Garret swings and misses. The needle fingers go through your sleeve and into the meat of your arm.', 'You slam your shoulder into it and it slams you back into the oak.', 'The blow lands. You taste blood.', 'Your boot slips on the moss and the rocks come up to meet you.', 'Its fingers rake across your ribs. You drive the dagger into its flank.', 'Garret shouts. The beast shrieks and its bass note goes through all of you.', 'The cold gets in under your ribs and stays there.'])
    poe(`dele, no texto: ${t}`, t, ['HP -22.', 'Hit! HP -22.'], perdeu, SO);
for (const t of ['You duck. The fingers pass over your head and open Garret\'s cheek.', 'Mira\'s arrow takes it in the throat.', 'Your stone catches it on the jaw.', 'You swing. The stone cracks against its skull.', 'Garret\'s sword goes in to the hilt. The beast shrieks and reels back.', 'You twist the blade. Black slime runs down its side.', 'You slam your shoulder into the thing and drive the dagger up under its jaw.', 'Sela looses twice. Both arrows thud into the grey back.', 'The thing falls on Garret. He screams once.',
    'Jory throws a pouch. It bursts on the wet hide and the skin smokes.', 'You throw the web across its face, and Garret buries his sword in its belly.'])
    poe(`de outro, no texto: ${t}`, t, ['HP -22.'], igual, SO);
// duas linhas seguidas, e a lista do grupo numa linha só
poe('duas linhas', NO_GARRET, [['Garret hit.', 'HP -30.']], igual, SO); poe('duas linhas', NELE, [['Silt-Stalker hit.', 'HP -22.']], igual, SO);
poe('lista do grupo', NO_GARRET, ['Party status: Mira HP 150/170, Garret HP 60/170, Canela HP 120/170.', 'Mira: HP -10, MP -5.', 'Garret HP -10, Silt-Stalker HP -22.'], igual, SO);
poe('ele e outro na mesma linha', 'The tail takes you across the chest and carries on into Garret.', ['Canela HP -10, Garret HP -22.', 'Garret HP -22, Canela HP -10.', 'Garret HP -22 | HP -10'].slice(0, 2), (e) => e.hp < 120 && e.hp >= 100, SO);
// o nome do bicho é a causa, não a vítima
poe('causa', EM_MIM, ['Wolf bite. HP -22.', 'Silt-Stalker claws. HP -22.', 'Spider venom. HP -22.', 'Bitten by Silt-Stalker. HP -22.'], perdeu, SO);
poe('condição com nome de bicho é dele', EM_MIM, ['Condition gained: Goblin fever.', 'Condition gained: Wolf bite.', 'Condition gained: Spider venom.', 'Condition gained: Bitten by Silt-Stalker.', 'Hit by Silt-Stalker. Condition gained: Bleeding.', 'Condition gained: Bond with Mira.'], (e) => e.condicoes.length === 1, SO);
poe('condição solta, no bicho', 'You open your hand and the flash takes it full in the face. The beast reels, blind, and rakes its own eyes.', ['Condition gained: Blinded.', 'Condition: Stunned.'], (e) => !e.condicoes.length, SO);
poe('condição solta, nele', 'The flash comes back off the water and the needle fingers rake across your eyes.', ['Condition gained: Blinded.'], (e) => e.condicoes.length === 1, SO);
poe('MP solto, dele, sem "you" no parágrafo', 'The web shoots out in one grey string and the thing tumbles over its own legs.', ['MP -5.'], (e) => e.mp === 95, { ...SO, msg: 'I use Web Shot on its legs' });
// gente que ainda não está no grupo
poe('desconhecido', 'The ferryman, Kael, is nearer. Its fingers go into Kael\'s side and come out red.', ['Kael hit. HP -30.', 'Kael takes 30 damage.', 'Kael: MP -10.', 'Kael HP 110/170.'], igual, SO);

// ---------------------------------------------------------------- outra cena, com frases escritas depois das regras: [de quem, o quê, texto, linha]
const e0 = () => ficha({ lv: 5, hp: 120, hpMax: 170, mp: 100, mpMax: 125, cobre: 100, com: ['Wenna', 'Old Tam', 'Isolde Varr'], itens: ['iron dagger'], lugar: 'Old mill', luta: { id: 'Hollow Shepherd', lv: 9, porte: 'normal', r: 1, skills: { 'Long Crook': 'E' } } });
const NOVAS = [ // [de quem, campo, texto, linha]
 ['outro', 'hp', 'Wenna gets the pitchfork up in time. The tines go in under the Shepherd\'s arm and she leans on them.', 'Hollow Shepherd suffers 18 damage.'],
 ['outro', 'hp', 'Wenna gets the pitchfork up in time. The tines punch through the wool and she leans on them until it howls.', 'HP -18.'],
 ['outro', 'hp', 'Old Tam is too slow. The crook hooks his ankle and drags him across the boards.', 'Old Tam wounded. HP -14.'],
 ['outro', 'hp', 'Old Tam is too slow. The crook cracks against his temple and he folds.', 'HP -14.'],
 ['outro', 'hp', 'Isolde\'s knife flicks out. It opens the thing from hip to armpit.', 'Direct hit on the Shepherd. HP -31.'],
 ['outro', 'hp', 'You bring the lantern down on its head. Burning oil runs into the wool.', 'Hollow Shepard burned. HP -12.'],
 ['outro', 'hp', 'You bring the lantern down on its head. Burning oil runs into its wool.', 'Burn damage: HP -12 (Hollow Shepherd).'],
 ['outro', 'hp', 'The goblin takes the arrow in the hip and spins.', 'Goblin HP -9.'],
 ['outro', 'hp', 'Isolde steps between you and the door and takes the crook on her forearm. Bone cracks.', 'Isolde Varr took 20 damage. HP 65/85.'],
 ['outro', 'mp', 'Isolde whispers a word and frost runs along the crook.', 'Isolde: Frost Touch (D) activated. MP -12.'],
 ['outro', 'mp', 'Isolde whispers a word and frost runs along the crook.', '-12 MP (Isolde).'],
 ['outro', 'mp', 'Wenna closes her hand and the candle flames bend toward it.', 'MP -8.'],
 ['outro', 'mp', 'The Shepherd lowers its head and the whole floor hums.', 'Hollow Shepherd spent 20 MP. MP -20.'],
 ['outro', 'hp+', 'Wenna presses the poultice to Tam\'s temple until his eyes open.', 'Old Tam recovers. HP +15.'],
 ['outro', 'hp+', 'The wool closes over the hole as if nothing had been there.', 'Hollow Shepherd: HP +25.'],
 ['outro', 'cond', 'Old Tam tries to stand and cannot.', 'Old Tam: Condition gained: Concussion.'],
 ['outro', 'cond', 'The web takes it across the legs and it goes down on its hands.', 'Condition gained: Immobilized (Hollow Shepherd).'],
 ['outro', 'cobre', 'Wenna finds a purse in the straw and laughs.', 'Wenna gained 12 silver.'],
 ['ele', 'hp', 'The crook comes round low and takes your legs out from under you.', 'HP -18.'],
 ['ele', 'hp', 'The crook comes round low. You do not see it until your hip hits the boards.', 'Hollow Shepherd used Long Crook. HP -18.'],
 ['ele', 'hp', 'Wenna screams your name. The thing already has you by the hair, and it slams your face into the post.', 'HP -18.'],
 ['ele', 'hp', 'Old Tam swings wide and the flat of the shovel catches you behind the ear.', 'Struck by Old Tam. HP -6.'],
 ['ele', 'hp', 'Old Tam swings wide and the flat of the shovel catches you behind the ear.', 'Friendly fire! Old Tam hit you. HP -6.'],
 ['ele', 'hp', 'The smoke gets into your chest and you cannot stop coughing.', 'Smoke inhalation. HP -4.'],
 ['ele', 'hp', 'You drag the thing off Tam. It twists, and the crook opens your forearm to the elbow.', 'HP -18.'],
 ['ele', 'hp', 'You go through the rotten board to the waist.', 'HP -7.'],
 ['ele', 'hp', 'Isolde\'s frost runs up the crook and over your hand before she can stop it. The skin goes white.', 'Frost damage from Isolde: HP -7.'],
 ['ele', 'cond', 'The crook opens your forearm to the elbow.', 'Condition gained: Deep cut (forearm).'],
 ['ele', 'cond', 'Something in the wool bites. An hour later your hand is hot.', 'Condition gained: Shepherd\'s Rot.'],
 ['ele', 'hp+', 'Wenna presses the poultice to your ribs until you stop shaking.', 'Wenna treats your wounds. HP +15.'],
 ['ele', 'hp+', 'Isolde pours half of her own bottle down your throat.', 'HP +15.'],
];
const MUDOU = { hp: (e) => e.hp < 120, mp: (e) => e.mp < 100, 'hp+': (e) => e.hp > 126, cond: (e) => e.condicoes.length > 0, cobre: (e) => e.cobre > 100 };
for (const [quem, campo, texto, linha] of NOVAS) casos.push([`cena do moinho, ${quem}, ${campo}: ${linha}`, () => { const r = M.processar(`${texto}\n\n**[System] ${linha}**\n\nThe fight is not over.\n\n[Scene: Day 2, night | Old mill | With: Wenna, Old Tam, Isolde Varr | HP 120/170 | MP 100/125]`, e0(), op({ M: mundo, msgUsuario: 'I keep my guard up' })); return MUDOU[campo](r.estado) === (quem === 'ele') || [r.estado.hp, r.estado.mp, r.estado.condicoes, r.texto]; }]);
rodar(casos);
