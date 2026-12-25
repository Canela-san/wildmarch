// Testa as imagens que dependem da ficha: habilidades em uso (poderes.js), momentos (morte, por um fio, captura) e bichos pequenos.
// Não usa o modelo que compara legendas: roda em um segundo. Uso: node poderes.mjs
import { preparar, escolher } from '../../jogo/extensoes/rpg-imagens/escolha.js';
import { familiaDe } from '../../jogo/extensoes/rpg-imagens/poderes.js';
import { execFileSync } from 'node:child_process';
const PY = `import sys,json; sys.path.insert(0,'${new URL('../../retratos', import.meta.url).pathname}')
import galeria as G; from legendas import legenda; from adultas import adulta; from regiao_imagem import regiao
print(json.dumps([{"id":g[0],"tipo":g[1],"titulo":g[2],"chaves":g[3],"requer":g[4],"legenda":legenda(g),"adulta":adulta(g),"regiao":regiao(g),"arquivo":"x",**{k:v for k,v in (g[6] if len(g)>6 else {}).items() if k not in("neg","ref","legenda","regiao")}} for g in G.GALERIA if not adulta(g)]))`;
const galeria = preparar(JSON.parse(execFileSync('python3', ['-c', PY], { maxBuffer: 5e7 }).toString()));
const nova = () => ({ vistos: new Map(), grupos: new Map(), i: 1 });
let ok = 0, n = 0; const conta = (nome, certo, extra = '') => { n++; ok += certo; if (!certo) console.log('ERRO', nome, extra); };
const sk = (...l) => l.map(x => ({ nome: x, rank: 'E', prog: 0 }));
/** quer: regex do id que deve sair ('' = nenhuma de habilidade) */
function caso(nome, { pedido = '', tem = [], t, quer = '', lugar = 'Wildmarch, forest', hora = 'afternoon', antes = {}, estado = {}, so = /^p_/ }) {
    const a = { lugar, com: [], skills: sk(...tem), hp: 100, hpMax: 100, condicoes: [], ...antes };
    const it = escolher({ mes: t, pedido, estado: { ...a, hora, ...estado }, antes: a }, galeria, nova(), []).map(x => x.id).filter(i => so.test(i));
    conta(nome, quer ? it.length === 1 && new RegExp(`^(?:${quer})$`).test(it[0]) : !it.length, `| quer ${quer || 'nada'} | saiu ${it.join() || 'nada'}`);
}
// ---- a família sai do nome, também em skill inventada ou fundida
for (const [s, f] of Object.entries({ Bioluminescence: 'luz', 'Light Lure': 'luz', 'Siren Light': 'luz', 'Hard Carapace': 'casca', 'Iron Skin': 'casca', 'Horn Charge': 'chifre', Charge: 'chifre', 'Meteor Ram': 'chifre', 'Web Shot': 'teia',
    'Web Prison': 'teia', 'Poison Bite': 'veneno', 'Venom Bite': 'veneno', 'Toxic Fang': 'veneno', 'Formic Acid': 'acido', 'Mandible Bite': 'garra', 'Iron Grip': 'garra', Leap: 'salto', 'Wall Crawl': 'parede', Sneak: 'sombra', Camouflage: 'sombra',
    'Mind Spike': 'mente', Suggestion: 'mente', Hypnosis: 'mente', 'Thought Reading': 'mente', 'Mind Sovereign': 'mente', 'Stir Emotion': 'mente', 'Truth Venom': 'veneno','Silent Step': 'sombra', 'Night Vision': 'olhos', 'Echo Sight': 'olhos', Tracking: 'rastro', 'Keen Nose': 'rastro', Regeneration: 'regen', Heal: 'cura', 'Brute Force': 'forca', 'Crushing Blow': 'forca', 'Carry Strength': 'forca', 'Thunder Hoof': 'tremor',
    'War Cry': 'rugido', 'Terrifying Roar': 'rugido', Shriek: 'rugido', 'Burning Fist': 'fogo', 'Fire Breath': 'fogo', 'Fire Bolt': 'fogo', 'Cinder Spit': 'fogo', 'Frost Touch': 'gelo', Shock: 'raio', 'Static Skin': 'raio', 'Shadow Bolt': 'trevas',
    'Death Curse': 'trevas', 'Root Grasp': 'raizes', 'Command Dead': 'mortos', 'Hive Command': 'enxame', 'Mist Form': 'nevoa', 'Spirit Body': 'nevoa', 'Blood Drain': 'sangue', 'Wind Step': 'voo', Flight: 'voo', 'Molten Fang Rush': 'fogo', 'Glacial Shell': 'gelo',
    Archery: '', Lockpick: '', Appraisal: '', Swim: '', 'Trap Making': '', Command: '', 'Ink Memory': '', Pickpocket: '' })) conta(`família de ${s}`, (familiaDe(s) || '') === f, `| quer ${f || 'nenhuma'} | deu ${familiaDe(s)}`);

for (const [s, f] of Object.entries({ Clicker: 'som', 'Echo Call': 'som', Mimicry: 'som', Resonance: 'som', Chorus: 'som', Shatterscream: 'rugido', 'Buzzing Drone': 'som', 'Echo Sight': 'olhos', 'Siren Light': 'luz', Shriek: 'rugido', Thunderclap: 'rugido' })) conta(`família de ${s}`, (familiaDe(s) || '') === f, `| quer ${f} | deu ${familiaDe(s)}`);
// ---- deve sair
for (const [s, f] of Object.entries({ 'Poison Maker': 'veneno', 'Widow Venom': 'veneno', 'Venom Silk': 'veneno', 'Silk Maker': 'teia', 'Silk Weaving': 'teia' })) conta(`família de ${s}`, (familiaDe(s) || '') === f, `| quer ${f} | deu ${familiaDe(s)}`);
caso('mistura venenos', { pedido: 'I use Poison Maker to mix a new venom', tem: ['Poison Maker'], t: 'You open your hand. Your venom beads on the skin in three colors, and you mix them with a thought until the green goes dark. The new dose smells of almonds.', quer: 'p_veneno3' });
caso('tece pano', { pedido: 'I weave a shawl to sell in town', tem: ['Silk Weaving', 'Web Shot'], t: 'You sit on the log and spin. Your silk comes out dry and white, and the cloth grows on your knees, a hand at a time, until it is long enough to call a shawl.', quer: 'p_teia3' });
caso('balança nas árvores', { pedido: 'I swing from tree to tree with my web', tem: ['Web Shot'], t: 'You shoot a line of silk at the highest branch and let the ground go. The trees come at you and pass, one after another, and the canopy opens above your head.', quer: 'p_teia4' });
caso('teia venenosa', { pedido: 'I throw a poisoned web at it', tem: ['Web Shot', 'Poison Maker'], t: 'Your web leaves your hands wet and green. Venom drips from every thread of it, and where the net closes over the boar the skin starts to tremble.', quer: 'p_teia5|p_veneno\\d' });
const SOM = ['Clicker', 'Echo Call', 'Bioluminescence', 'Web Shot', 'Horn Charge'];
caso('som alto', { pedido: "Since it's hearing so carefully, I use my sound skill to to max to stun it for a moment, than we run to the river", tem: SOM, hora: 'night', quer: 'p_som1', t: "Mira's hand clamps over your shoulder, but you're already moving, channeling the energy from your lungs into the command. You release a piercing, high-frequency shriek that tears through the damp silence like a rusted blade through silk. The sound isn't human; it makes the very air shudder." });
caso('som pelo nome', { pedido: 'I use Clicker at full force', tem: SOM, hora: 'night', quer: 'p_som1', t: 'You throw your head back and a burst of noise rips from your throat, so sharp that the leaves jump off the branches. The creature folds in on itself.' });
caso('eco no escuro', { pedido: 'I click my tongue softly to feel the room', tem: SOM, hora: 'night', lugar: 'Hollow Barrow, tunnel', quer: 'p_som2|p_som1', t: 'You click once, softly. The echo comes back in pieces and draws the walls for you: a low ceiling, a side passage on the left, and the outline of something sitting very still at the end of it.' });
caso('o som é da criatura', { pedido: 'I prepare to fight, I am ready to do a flash bang, shoot webs, or a high intensity sound to stun them', tem: SOM, hora: 'night', t: "The creature tilts its head. The vertical slit narrows, then widens, and a new sound emerges, the sound of Jory's nervous laughter from earlier, played back in a loop. You hear a click behind you, and the hum of the leaves grows louder." });
caso('sem usar o som', { pedido: 'I keep walking', tem: SOM, hora: 'night', t: 'The insects hum in the grass. Something clicks in the dark, twice, and stops. Mira raises a hand, and everybody listens.' });
const LUZ = ['Bioluminescence', 'Hard Carapace', 'Horn Charge'];
caso('lanterna', { pedido: 'I light my hand with Bioluminescence and walk deeper into the trees.', tem: LUZ, hora: 'night', t: 'You lift one hand, and your palm begins to glow, a slow green light that climbs the trunks around you.\n\nMira blinks at it. The trail goes on between two leaning oaks, narrower than before, and nothing sings.', quer: 'p_luz1' });
caso('flash', { pedido: 'I wait until it is close and blind it with my light.', tem: LUZ, t: 'You wait. Eight legs fold, the body drops, and light bursts from your palm so white that the web itself turns to wire. The spider recoils, blinded, legs scraping at its own eyes.', quer: 'p_luz2' });
caso('luz na caverna', { pedido: 'I use Bioluminescence to see.', tem: LUZ, lugar: 'Hollow Barrow, tunnel', hora: 'night', t: 'A small light rises from your palm and hangs there, turning the wet walls of the tunnel green. The passage slopes down, and something has dragged a heavy thing along it.', quer: 'p_luz3' });
caso('casca segura a lâmina', { pedido: 'I block with my arm.', tem: LUZ, t: 'You throw your arm up. The knife skids off your forearm with a sound like a nail on slate, and the bandit stares at the place where the blood should be.', quer: 'p_casca1' });
caso('casca contra garras', { pedido: 'I cover my head and hold my ground.', tem: LUZ, t: 'The wolf hits you hard enough to move your feet. Its teeth scrape across your arms, and your skin hardens under them, dark and ridged, before the fangs can close.', quer: 'p_casca2' });
caso('investida', { pedido: 'Horn Charge, straight at it!', tem: LUZ, t: 'You lower your head and charge. The distance is gone in three steps, and your shoulder goes into the beetle like a hammer into a drum.', quer: 'p_chifre1' });
caso('investida na porta', { pedido: 'I use Horn Charge on the door.', tem: LUZ, lugar: 'Millbrook, the mill', t: 'You take four steps back and then you ram the door with everything you have. The hinges scream, the planks give, and you go through in a rain of splinters.', quer: 'p_chifre2' });
caso('teia', { pedido: 'I shoot my web at its legs.', tem: ['Web Shot'], t: 'A rope of silk leaves your palm and slaps around two of its legs. It tries to jump and falls on its side, furious, dragging leaves.', quer: 'p_teia1' });
caso('veneno na lâmina', { pedido: 'I coat my dagger with Poison Bite before the fight.', tem: ['Poison Bite'], t: 'You bite the inside of your cheek and draw your teeth along the steel. Your dagger comes away slick with venom, green where the light touches it.', quer: 'p_veneno1' });
caso('veneno faz efeito', { pedido: 'I keep my distance and let the poison work.', tem: ['Poison Bite'], t: 'You circle, and you let it bleed its strength away. The venom spreads; the boar staggers, corrects itself, staggers again, one foreleg no longer listening.', quer: 'p_veneno2' });
caso('ácido na fechadura', { pedido: 'I put my hand on the lock and use Formic Acid.', tem: ['Formic Acid'], lugar: 'Moldehall, cells', t: 'Your palm goes hot and wet against the lock. The acid hisses, the iron smokes, and a drop of something that used to be a hinge pin falls on the straw.', quer: 'p_acido1' });
caso('mão de ferro', { pedido: 'I catch the blade with Mandible Bite.', tem: ['Mandible Bite'], t: 'Your hand closes on the flat of the sword and clamps shut. For a moment nobody moves. Then the steel cracks, quite softly, between your fingers.', quer: 'p_garra1' });
caso('salto', { pedido: 'I leap over it.', tem: ['Leap'], t: 'You leap, higher than you meant to, and for one long breath the clearing is under you, the boar is under you, and your blade is over your head.', quer: 'p_salto1' });
caso('telhados', { pedido: 'I use Leap to follow him over the roofs.', tem: ['Leap'], lugar: 'Saltmere, the Rookery', hora: 'night', t: 'You jump. The gap between the roofs opens and closes under your boots, tiles crack, and the man ahead looks back for the first time.', quer: 'p_salto2' });
caso('parede', { pedido: 'I climb the wall with Wall Crawl.', tem: ['Wall Crawl'], t: 'You climb the wall the way a spider would, belly close to the stone, your fingers finding purchase where there is none. Below, a guard yawns.', quer: 'p_parede1' });
caso('furtivo', { pedido: 'I sneak past them.', tem: ['Sneak'], t: 'You slip along the wall between one breath and the next. The guard turns his head, looks straight at the place where you are, and does not see anything worth the trouble.', quer: 'p_sombra[12]' });
caso('dentro da sombra', { pedido: 'I use Shadow Meld.', tem: ['Shadow Meld'], t: 'You sink into the shadow of the wall as if into water, first your legs, then your chest. The dark closes over the rest.', quer: 'p_sombra2' });
caso('invisível na chuva', { pedido: 'I turn invisible.', tem: ['Invisibility'], t: 'Your outline goes first. Only the rain shows where you are, running down a body made of glass, and nobody on the street turns to look.', quer: 'p_sombra3' });
caso('golpe pelas costas', { pedido: 'I use Sneak Attack on the guard.', tem: ['Sneak Attack'], t: 'Your hand closes over his mouth from behind. The blade goes in under the ribs and he does not make a sound.', quer: 'p_sombra4' });
caso('sumiu na fumaça', { pedido: 'I vanish.', tem: ['Vanish'], t: 'Black smoke bursts where you stood. By the time their knives go through it, you are gone.', quer: 'p_sombra5' });
caso('sem rastro', { pedido: 'I hide my tracks.', tem: ['Hide Tracks'], t: 'You walk backwards with a branch. Your footprints close behind you in the mud, one after another, until the path has never met you.', quer: 'p_sombra8' });
caso('solto das cordas', { pedido: 'I slip out of the ropes.', tem: ['Slip Free'], t: 'Something in your thumb goes where it should not. The ropes fall from your wrists into the straw.', quer: 'p_sombra9' });
caso('a sombra é do inimigo', { pedido: 'I wait.', tem: ['Shadow Meld'], t: 'The panther melts back into the shadow of the pine, and the shadow moves.' });
caso('visão noturna', { pedido: 'I look around in the dark.', tem: ['Night Vision'], hora: 'night', t: 'Your eyes gather what little light there is, and the dark opens like a drawer: grey trunks, grey ferns, and between them a shape that thinks it is hidden.', quer: 'p_olhos1' });
caso('rastro', { pedido: 'I read the ground.', tem: ['Tracking'], t: 'You kneel and put two fingers in the print. The trail tells you more than it should: three of them, one limping, one carried, and all of it before the rain.', quer: 'p_rastro1' });
caso('regeneração', { pedido: 'I rest.', tem: ['Regeneration'], t: 'You sit with your back against the stone and watch your own arm. The edges of the cut pull together and close, slowly, like a mouth deciding not to speak.', quer: 'p_regen1' });
caso('força', { pedido: 'I lift the beam with Brute Force.', tem: ['Brute Force'], lugar: 'Ashby farm', t: 'You get your shoulder under the beam and lift. It should take four men. It takes you, and a sound you did not know you could make.', quer: 'p_forca1' });
caso('rugido', { pedido: 'I roar at them.', tem: ['Terrifying Roar'], t: 'Your roar goes out over the clearing and comes back from the trees. The nearest goblin drops his knife without noticing.', quer: 'p_rugido1' });
caso('punho de fogo', { pedido: 'Burning Fist to the jaw.', tem: ['Burning Fist'], t: 'Your fist catches fire on the way. It lands under his jaw, and the flames stay behind when your hand comes back.', quer: 'p_fogo1' });
caso('sopro de fogo', { pedido: 'I breathe fire on the nest.', tem: ['Fire Breath'], t: 'You breathe in until it hurts, and what you breathe out is fire. It pours from your mouth over the webs, and the whole ravine goes the color of a forge.', quer: 'p_fogo2' });
caso('gelo', { pedido: 'I grab its leg with Frost Touch.', tem: ['Frost Touch'], t: 'Your hand closes and frost runs from your fingers up the joint, white and quick. The leg stops answering it.', quer: 'p_gelo1' });
caso('raio', { pedido: 'I use Shock when it touches me.', tem: ['Shock'], t: 'Lightning jumps from your hand into the wet fur, and every muscle in the animal speaks at once.', quer: 'p_raio1' });
caso('raízes', { pedido: 'Root Grasp on the orc.', tem: ['Root Grasp'], t: 'You press your palm to the earth, and roots burst up around his ankles, thick as wrists.', quer: 'p_raizes1' });
caso('mortos', { pedido: 'I command the skeleton to stand up.', tem: ['Command Dead'], lugar: 'Hollow Barrow, crypt', t: 'You hold out your hand, and the bones rise. They turn their empty faces to you and wait.', quer: 'p_mortos1' });
caso('névoa', { pedido: 'Mist Form!', tem: ['Mist Form'], t: 'You let go of your own edges. Your arm turns to mist, and the axe goes through the place where you were.', quer: 'p_nevoa1' });
caso('sangue', { pedido: 'I drain it.', tem: ['Blood Drain'], t: 'Your teeth find the place, and the blood comes warm into you, thread by thread, and with it a little of its strength.', quer: 'p_sangue1' });

// ---- não deve sair
caso('sem a skill', { pedido: 'I light the way.', tem: ['Hard Carapace'], hora: 'night', t: 'You raise the lantern, and its glow falls on your hands and the wet leaves. Nothing moves.' });
caso('a Mira pergunta da skill', { pedido: 'I tell her about my skill.', tem: LUZ, t: 'Mira\'s eyes flick to your status window again. "That Bioluminescence skill, can you use it for more than just light?" She waits, one hand on her bow.' });
caso('fogueira', { pedido: 'I sit by the fire.', tem: ['Burning Fist'], hora: 'night', t: 'You sit down by the campfire and hold your hands out to the flames. The heat comes slowly, and the stew smells of thyme.' });
caso('teia da aranha', { pedido: 'I cut myself free.', tem: ['Web Shot'], t: 'The web holds your wrist to the bark. You saw at the silk with the edge of the stone, and strand by strand it lets you go.' });
caso('veneno nele', { pedido: 'I pull my arm back!', tem: ['Poison Bite'], t: 'The fangs go in before you can move. Venom burns in your forearm, hot, climbing toward the elbow, and your fingers forget what they were holding.' });
caso('a carga é do inimigo', { pedido: 'I step aside.', tem: LUZ, t: 'The boar charges. You step aside, too late to be elegant, and it goes past you into the ferns and turns around.' });
caso('garra do lobo no Canela sem casca', { pedido: 'I fall back.', tem: ['Bioluminescence'], t: 'Its claws open your sleeve and the skin under it. You go back two steps and feel the blood run into your glove.' });
caso('mente: pulso', { pedido: 'I send a psychic pulse at the bandit.', tem: ['Mind Spike'], t: 'Your will goes out through your open palm with no sound at all. The bandit staggers, a wave of pain folding him in half, and blood runs from his nose.', quer: 'p_mente2' });
caso('mente: controle', { pedido: 'I take control of his mind.', tem: ['Domination'], t: 'Your thoughts slide into the guard like fingers into a glove. His eyes go blank. He stops, and waits for an order, a puppet with his own sword still in his hand.', quer: 'p_mente3' });
caso('mente: não é mente', { pedido: 'I change my mind and drink.', tem: ['Mind Spike'], t: 'You drink the ale. It is warm and tastes of the barrel, and the fire pops behind you.' });
caso('sombra comum', { pedido: 'I walk through the market.', tem: ['Sneak'], lugar: 'Greywater, market', t: 'You walk between the stalls. A fishwife shouts a price at you, a dog follows you for a while, and the shadow of the palisade is already on the other side of the street.' });
caso('luz pela janela', { pedido: 'I wake up.', tem: LUZ, hora: 'morning', lugar: 'Greywater, the Last Lantern', t: 'Light falls through the shutters onto your hands. Somebody downstairs is frying onions, and the bed is too short for you.' });
caso('ferida que não fecha', { pedido: 'I look at the wound.', tem: ['Regeneration'], t: 'The cut on your arm is ugly and deep, and it does not close. Something black sits at the edges of it.' });
caso('pergunta', { pedido: 'Could I use Horn Charge to break this wall?', tem: LUZ, t: 'You look at the wall. It is a hand thick, old stone, and it has been standing here longer than the town. A door would be another matter.' });
caso('guarda guardada', { pedido: 'I keep my light hidden.', tem: LUZ, hora: 'night', t: 'You do not let your hands glow. In the dark, the two men pass close enough for you to smell the onions on them.' });
caso('luta comum sem skill', { pedido: 'I hit it with the stone.', tem: LUZ, t: 'You bring the stone down. The shell cracks, the legs draw in, and the beetle stops being a problem.' });
caso('outra pessoa usa fogo', { pedido: 'I watch Isolde work.', tem: ['Fire Bolt'], t: 'Isolde opens her hand, and fire leaves it, thin as a needle. The straw man on the fence burns from the inside. You step back from the heat.' });
caso('salta de alegria', { pedido: 'I tell her the good news.', tem: ['Leap'], t: 'Maddy leaps over the counter and hugs you before you can finish the sentence. Your ribs complain. The ledger falls on the floor.' });

// ---- momentos: quem decide é a ficha
const M = /^k_/;
caso('morreu', { so: M, t: 'The blade goes in under your ribs, and the sky is suddenly very large. You hear your own breath stop.', antes: { hp: 12 }, estado: { hp: 0, morto: true }, quer: 'k_morte[12]' });
caso('por um fio', { so: M, t: 'The blow takes the wind and most of the light out of you. You get one knee under yourself, and no more.', antes: { hp: 60 }, estado: { hp: 9 }, quer: 'k_fio[12]' });
caso('já estava por um fio', { so: M, t: 'You lean on the wall and count to ten. It takes a long time.', antes: { hp: 9 }, estado: { hp: 10 } });
caso('preso', { so: M, t: 'The rope goes around your wrists twice. Somebody pulls it tight with his knee in your back.', estado: { condicoes: ['Captive'] }, quer: 'k_preso1' });
caso('preso na carroça', { so: M, t: 'They throw you into the cage and the cart begins to move. Torches walk on both sides of it.', estado: { condicoes: ['Captive'] }, quer: 'k_preso[12]' });
caso('já estava preso', { so: M, t: 'Water drips somewhere. The rope has not become any shorter.', antes: { condicoes: ['Captive'] }, estado: { condicoes: ['Captive'] } });
caso('ferida leve', { so: M, t: 'The knife nicks your arm. It is nothing, and it stings like something.', antes: { hp: 100 }, estado: { hp: 92 } });

// ---- quem está junto é reconhecido mesmo com título
const junto = (com, txt) => escolher({ mes: txt, estado: { com: [com], lugar: 'steppe camp', regiao: 'steppes' }, antes: { com: [], lugar: 'steppe camp' } }, galeria, nova(), []).map(x => x.id);
conta('Old Mother Bortha ao lado', junto('Old Mother Bortha', 'The old woman lifts the bowl with both hands, and Bortha smiles without a single tooth in her mouth.\n\nThe tent is warm and smells of mutton and smoke, and nobody says a word for a while.').includes('bortha'));
conta('Old Tamsin não é Old Wat', !junto('Old Wat', 'The gravedigger leans on his shovel, and somebody mentions Tamsin once, as people do on a slow foggy morning like this one.').includes('tamsin'));
console.log(`${ok}/${n}`); process.exit(ok === n ? 0 : 1);
