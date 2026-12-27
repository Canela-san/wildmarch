# Tabela das skills: o que cada uma faz em cada rank. É a fonte única dos números do jogo:
#   gerar_estado.py -> extensão rpg-estado (o código escreve o efeito certo na ficha, nas janelas e na nota do inimigo)
# Para criar uma skill: acrescente uma linha com sk("Nome", "tipo", "o que é", F="...", E="...", ...).
# Só escreva os ranks em que algo muda; os outros herdam o anterior. O S+ usa "SS=" (o Python não aceita S+ como nome).
# {p} vira a porcentagem do rank e {d} o multiplicador de dano (os valores ficam em poder.py).
# Tipo com a palavra "defense" e {p}% no texto entra na conta de redução de dano.
from poder import RANKS, PCT, DANO
SKILLS = {}


# ef="poison paralysis": os efeitos que ela põe no inimigo (efeitos.js), quando o nome não basta para saber. faz="veneno" ou "teia": skill que cria e
# aprende ("mente" é a das skills da mente): guarda os tipos do que foi fundido nela e absorve os novos que ele roubar depois.
# arte="hide": o que ela faz por quem não quer ser visto (sombra.js). sente="heat": o que ela percebe (sentidos.js). unica=True, dado, em, dono: ver singulares.py.
def sk(nome, tipo, base, uso="", funde="", ef="", faz="", arte="", sente="", resiste="", unica=False, dado="", em="", dono="", **ranks):
    ranks = {("S+" if r == "SS" else r): t for r, t in ranks.items()}
    SKILLS[nome] = {"tipo": tipo, "base": base, "uso": uso, "funde": funde, "ranks": ranks, **({"ef": ef.split()} if ef else {}), **({"faz": faz} if faz else {}), **({"arte": arte.split()} if arte else {}), **({"sente": sente.split()} if sente else {}), **({"resiste": resiste.split()} if resiste else {}), **({"unica": True} if unica else {}), **{k: v.split() for k, v in (("dado", dado), ("em", em)) if v}, **({"dono": dono} if dono else {})}


sk("Hard Carapace", "passive, defense", "takes {p}% less physical damage; skin hardens like beetle shell under a blow",
   D="insect bites and small cuts do nothing", B="'Shell Up': 3 seconds braced and still, double protection (never above 75%), 25 MP", S="spikes throw back 10% of melee damage",
   uso="body-check, shield someone, punch without breaking your hand", funde="Thick Hide -> Iron Skin", resiste="rbody")
sk("Horn Charge", "active, attack", "a head-down rush that rams for {d}x a normal blow; needs a 3 m run-up, can be dodged; 10 MP",
   D="knocks small foes down", C="run-up of only 1 m, 8 MP", B="breaks shields and doors", S="a shockwave hits everyone in the line, 5 MP",
   uso="open a fight, break a door, push someone off a ledge", funde="Leap -> Meteor Ram")
sk("Bioluminescence", "active, utility", "skin, palms or eyes glow as long as wanted (3 MP a minute)",
   F="candle light, 1 m; draws moths and curious night creatures",
   E="torchlight, 3 m, green, gold or blue; 'Flash': dazzles anything within 2 m for 1 second (5 MP); a small floating light 1 m away",
   D="lamp light, 6 m; Flash dazzles within 4 m for 2 seconds; floating decoy lights up to 5 m away",
   C="lights a whole room, 10 m; Flash blinds within 5 m for 3 seconds; decoys up to 20 m away",
   B="daylight in 20 m; 'Flashbang': blinds and stuns everyone within 8 m for 3 seconds (15 MP); the light burns spirits and undead a little",
   A="40 m; moving patterns of light hypnotize animals and weak minds", S="a miniature sun for a minute: burns undead, blinds anyone looking within 30 m (40 MP)",
   uso="lantern, lure, signal, distraction, ruin someone's night vision", funde="Light Lure -> Siren Light")
sk("Mandible Bite", "active, attack", "hands or jaws clamp with insect force for {d}x damage to anything held",
   F="cracks nuts", E="snaps branches", D="breaks small bones", C="holds a sword blade", B="crushes armor plates", A="crushes stone", S="bends steel bars",
   uso="cut rope, hold a weapon, never drop anything")
sk("Formic Acid", "active, attack", "coats the hands with burning acid, {d}x damage spread over a few seconds; 5 MP",
   F="eats cloth", E="lasts 5 seconds", D="eats leather and rope; can be spat 3 m", C="slowly eats iron", B="a 6 m cone; blinds if it hits the eyes",
   A="dissolves locks in seconds", S="a pool of acid that melts steel", uso="open a lock, ruin armor, erase tracks")
sk("Swarm Tactics", "passive, support", "hits {p}% harder against a target an ally is also fighting", C="feels where nearby allies are", uso="fight beside a partner")
sk("Carry Strength", "passive, utility", "lifts and carries far more than he should (no extra damage)",
   F="10% more", E="25% more", D="half as much again", C="twice as much", B="three times", A="five times", S="ten times, an ox cart", uso="carry loot or a wounded friend")
sk("Leap", "active, movement", "a burst jump; 3 MP", F="1.5 m", E="2 m", D="3 m, over a man's head", C="5 m", B="8 m, onto rooftops", A="12 m",
   S="20 m, and the landing hurts what is under it", uso="cross gaps, attack from above, escape")
sk("Web Shot", "active, control", "shoots silk from the hands; 5 MP", F="a sticky 3 m string that holds a small animal", E="5 m, glues a foot to the ground; or dry thread, too thin to see, for a trip line",
   D="a sticky net 2 m wide that holds a man for 3 seconds; or an 8 m line that takes his weight: he swings from branch to branch", C="he chooses the silk: sticky, iron wire as thin as a hair that cuts, fireproof, or soft cloth; 15 m lines",
   B="holds an ogre for 5 seconds; swings between towers without touching the ground", A="weaves walls, bridges and armor", S="silk as strong as steel cable, by the hundred meters",
   uso="trap, rope, trip line, swing, steal things from afar", funde="Silk Weaving -> Silk Maker; any venom -> Venom Silk")
sk("Poison Bite", "active, attack", "bites or scratches carry venom; 5 MP", F="nausea, target 5% weaker for a minute", E="target 10% weaker for 3 minutes",
   D="also burns over time; works through a weapon", C="target 20% weaker and slowed", B="30% weaker, 30% chance to paralyze", A="kills a man without an antidote",
   S="kills most creatures of rank B or lower within minutes", uso="coat a blade, hunt big prey patiently", funde="Venom Bite -> Toxic Fang; two or more other venoms -> Poison Maker")
sk("Venom Bite", "active, attack", "nerve venom with a {p}% chance to paralyze; 5 MP", F="2 seconds", D="5 seconds", B="15 seconds", S="30 seconds", funde="Poison Bite -> Toxic Fang; two or more other venoms -> Poison Maker", ef="paralysis")
sk("Wall Crawl", "passive, movement", "climbs sheer surfaces", F="bark and rough stone, slowly", E="at walking speed", D="smooth walls", C="ceilings", B="glass and ice",
   A="runs on walls", S="can sleep upside down", uso="ambush from above, enter by a window")
sk("Sting", "active, attack", "a piercing jab that ignores {p}% of armor; 4 MP", C="leaves a welt that slows the limb")
sk("Thick Hide", "passive, defense", "takes {p}% less blunt damage and resists cold (does not add to Hard Carapace unless fused)", funde="Hard Carapace -> Iron Skin", resiste="rbody rcold")
sk("Iron Skin", "passive, defense", "takes {p}% less damage from blades and blows", D="cannot be cut by plain knives", B="arrows bounce off", resiste="rbody")
sk("Charge", "active, attack", "a full-body charge for {d}x damage; 8 MP", D="knocks men down", B="tramples small enemies in the way")
sk("Light Lure", "active, utility", "a floating light that draws the will; 5 MP", F="animals follow it", D="people walk toward it, curious", B="weak minds follow it into traps",
   S="whole crowds follow", funde="Bioluminescence -> Siren Light")
sk("Spirit Body", "passive, defense", "{p}% chance that a physical attack passes through; magic hits normally", B="walks through thin walls for 1 second, 20 MP")
sk("Keen Nose", "passive, sense", "tracks by smell", F="blood at 10 m", D="a day-old trail", B="the smell of fear: tells lies", S="across a city, a week later", sente="scent")
sk("Pack Tactics", "passive, support", "hits {p}% harder beside an ally on the same target", C="allies feel where he will move")
sk("Night Vision", "passive, sense", "sees in the dark", F="moonlight is enough", D="starlight is enough", B="total darkness, 20 m", S="in color, even through magic darkness", sente="dark")
sk("Sneak", "active, stealth", "{p}% chance that an alert guard misses him; double if distracted", C="no sound on gravel or dry leaves", arte="hide")
sk("Silent Step", "passive, stealth", "footsteps make no sound", F="on soft ground", D="running indoors", B="in armor", S="sprinting on dry leaves", arte="mute")
sk("Dirty Fighting", "active, attack", "a mean trick (sand, thumb, knee) for {d}x damage on a surprised enemy", D="leaves them blinking or limping for 3 seconds")
sk("Dig", "active, utility", "digs with bare hands", F="soft earth", D="packed clay", B="stone, a tunnel in an hour", S="rock like water")
sk("Acid Body", "passive, defense", "what touches the body corrodes", F="cloth", D="blades lose their edge", B="burns bare-handed attackers", S="melts steel")
sk("Regeneration", "passive, recovery", "wounds close by themselves, and hurts of the body such as frostbite or a concussion pass in hours, not days; fire, acid and corruption heal at half speed", F="1% HP a minute", E="2% HP a minute", D="3% HP a minute",
   C="5% HP a minute", B="8% HP a minute, regrows teeth and nails", A="12% HP a minute; a finger grows back in an hour, an arm in a day", S="20% HP a minute; a lost arm is back before the fight is over", SS="35% HP a minute; a limb grows back between two blows, and only fire, corruption or the loss of the head keeps him down")
sk("Brute Force", "passive, attack", "melee hits {p}% harder", D="breaks doors", B="lifts a horse")
sk("Crushing Blow", "active, attack", "an overhead blow for {d}x damage; 8 MP", D="cracks shields", B="cracks stone")
sk("Iron Grip", "passive, control", "what he grabs stays grabbed; {p}% harder to break free", C="can crush what he holds")
sk("Paralyzing Touch", "active, control", "a touch that locks muscles; 10 MP", F="1 second", D="3 seconds", B="6 seconds", S="15 seconds")
sk("Disease Bite", "active, attack", "wounds that fester; 5 MP", F="a day of fever", D="10% weaker for three days", B="spreads to others", S="a plague")
sk("Bone Body", "passive, defense", "takes {p}% less piercing damage", resiste="rbody")
sk("Command Dead", "active, summon", "commands undead nearby", F="one skeleton", D="five", B="twenty", S="an army")
sk("Net Throw", "active, control", "throws nets perfectly", F="one man, 2 seconds", D="two men, 4 seconds", B="three men, 6 seconds", S="five men, 10 seconds")
sk("Trap Making", "active, utility", "builds traps fast", F="a snare in ten minutes", D="a spiked pit in an hour", B="hidden collapsing tunnels", S="fools trap-sensing skills")
sk("War Cry", "active, support", "a roar: allies hit {p}% harder for 30 seconds; 10 MP", C="weak enemies may run")
sk("Terrifying Roar", "active, control", "{p}% chance to freeze weaker enemies for 2 seconds; 10 MP", S="weak creatures simply flee")
sk("Maul", "active, attack", "a heavy swipe for {d}x damage; 6 MP", D="causes bleeding")
sk("Shock", "active, attack", "an electric touch for {d}x damage; 6 MP", D="stuns for 1 second", B="jumps to a second target")
sk("Keen Eyes", "passive, sense", "sharp sight", F="reads a sign at 100 m", D="spots hidden enemies", B="sees weak points in armor", S="sees the wind and the path of arrows", sente="far")
sk("Flight", "active, movement", "flies", F="glides down from heights", D="short hops of 10 m", B="minutes at a time", S="hours, as fast as a galloping horse")
sk("Spawn Larva", "active, summon", "makes larvae that fight for him", F="one a day (Lv 1)", D="three", B="ten, and they grow into beetles", S="a swarm")
sk("Tracking", "active, sense", "reads tracks", F="fresh prints in mud", E="a trail a few hours old", D="a day-old trail, and how many passed", C="three days old", B="over stone", A="a week old, in rain", S="any trail at all", sente="track")
sk("Quick Shot", "active, attack", "a fast arrow for {d}x damage; 5 MP", D="two arrows at once", B="four arrows at once")
sk("Camouflage", "active, stealth", "{p}% chance to go unseen while standing still in the wild; double in thick cover", arte="blend")
sk("Light Step", "passive, movement", "walks without leaving clear tracks and {p}% faster", arte="trail")

# ---- skills de monstros e pessoas do bestiário (bestiario.py)
sk("Swim", "passive, movement", "swims like a water creature", F="holds breath 2 minutes", D="10 minutes, fast as a horse trots", B="breathes water", S="the deep sea does not crush him")
sk("Scale Armor", "passive, defense", "scales under the skin take {p}% less damage from blades and claws", C="shrugs off fire for a few seconds", resiste="rbody")
sk("Hard Shell", "passive, defense", "takes {p}% less physical damage while standing his ground", C="holds a doorway alone", resiste="rbody")
sk("Grasping Hands", "active, control", "grabs from water, mud or shadow; {p}% harder to shake off; 4 MP", C="pulls a horse down")
sk("Poison Tail", "active, attack", "a venomous whip strike for {d}x damage; 6 MP", E="nausea", C="numbs the limb it hits", A="kills without an antidote")
sk("Blood Drain", "active, attack", "drinks blood through a bite for {d}x damage and heals half of it; 8 MP", D="the bitten feel no pain", B="dulls the will of the bitten", S="drains at a touch")
sk("Mist Form", "active, defense", "becomes mist for a few breaths; 20 MP", F="only a hand", D="2 seconds", B="10 seconds, passes under doors", S="a minute; can drift on the wind", arte="vanish")
sk("Charm", "active, control", "makes people want to agree; {p}% chance to turn a suspicious person friendly; 10 MP", D="holds for an hour", B="a day", S="until it is broken on purpose", funde="two or more other mind skills -> Mind Sovereign", ef="mood")
sk("Petrifying Gaze", "active, control", "flesh stiffens under his stare; 15 MP", F="fingers go numb", D="a leg locks for 5 seconds", B="turns a held man to stone in a minute", S="at a glance")
sk("Hex of Fear", "active, control", "{p}% chance to make a weaker mind run or freeze for 3 seconds; 8 MP", C="a whole group", funde="two or more other mind skills -> Mind Sovereign", ef="dread")
sk("Fire Bolt", "active, attack", "a bolt of fire for {d}x damage; 6 MP", D="sets dry things alight", B="bursts on impact", S="melts armor")
sk("Bone Ward", "active, defense", "a shell of bone splinters takes {p}% less damage for ten seconds; 10 MP", resiste="rbody")
sk("Shadow Bolt", "active, attack", "a cold dark bolt for {d}x damage; 7 MP", C="the wound goes numb")
sk("Glamour", "active, illusion", "changes how something looks; 10 MP", F="a small object", D="a face, seen in passing", B="a whole person, for an hour", S="a building")
sk("Shield Wall", "active, defense", "braced behind a shield takes {p}% less damage; {p}% for allies beside him too; 5 MP", resiste="rbody")
sk("Bloodlust", "passive, attack", "hits {p}% harder once blood is spilled, and finds it hard to stop", B="no pain until the fight ends")
sk("Ambush", "active, stealth", "the first blow from hiding does {d}x damage; 5 MP", C="the victim cannot cry out", arte="strike")
sk("Mounted Charge", "active, attack", "a rider's charge for {d}x damage; 8 MP", C="breaks a shield line")
sk("Poisoned Darts", "active, attack", "blowpipe darts; 3 MP", F="a dead arm for a minute", D="sleep in three breaths", B="stops a horse")
sk("Tetanus Edge", "passive, attack", "his cuts fester", F="a day of fever", D="jaw and limbs lock after an hour", B="only magic cures it")
sk("Command", "active, support", "his orders carry: followers hit {p}% harder and do not run", C="heard across a battlefield")
sk("Root Grasp", "active, control", "roots seize ankles; 8 MP", F="a stumble", D="holds a man 3 seconds", B="holds ten men", S="a whole grove obeys")
sk("Strangling Branches", "active, attack", "vines or branches crush for {d}x damage; 10 MP", C="holds three victims at once")
sk("Sap Drain", "active, recovery", "heals himself with the life of what he holds; {p}% of the damage done")
sk("Seed of Thorns", "active, attack", "a thorn that sprouts inside the wound for {d}x damage over a minute; 9 MP")
sk("Moonlight Lance", "active, attack", "a lance of cold light for {d}x damage; 12 MP", B="passes through armor")
sk("Forest Ward", "active, defense", "the wild itself shields him: {p}% less damage while standing on living ground; 12 MP", resiste="rbody")
sk("Ember Skin", "passive, defense", "skin like banked coals: {p}% less damage from blades, and fire does nothing", C="burns whoever grapples him", resiste="rbody rfire")
sk("Burning Fist", "active, attack", "a fist wrapped in flame for {d}x damage; 7 MP", D="sets clothes alight")
sk("Fire Breath", "active, attack", "a cone of flame for {d}x damage; 15 MP", F="2 m", D="5 m", B="15 m", S="a street")
sk("Iron Carapace", "passive, defense", "takes {p}% less physical damage; heavy, a little slower", B="breaks cheap blades", resiste="rbody")
sk("Hive Command", "active, support", "insects nearby obey", F="a dozen ants", D="a hill", B="a swarm that darkens the sky", S="every insect in a valley")
sk("Royal Jelly", "active, recovery", "makes a sweet jelly that closes wounds; once a day", F="heals a cut", D="a quarter of a man's HP", B="half", S="almost anything short of death")
sk("Brood Call", "active, summon", "a pulse no ear catches, and small crawling things nearby come to do one simple thing for him; 8 MP", F="a handful, for a minute", E="dozens: they search a room and come back", D="a carpet of them, for ten minutes: they bite, distract, carry something small", C="they keep watch all night", B="one grown beast of a nest obeys for an hour", A="a whole nest follows him for a day", S="everything that ever hatched in a valley",
   uso="cover a retreat, find a gap in a wall, frighten a room, wake up before the ambush", funde="Hive Command -> Swarm Crown")
sk("Thread Sense", "passive, sense", "every thread he spins is a nerve: he feels what touches it, how heavy it is and where", F="one thread, 5 m", E="a room strung with silk", D="30 m of thread, and tells a man from a dog", C="several places at once; feels a breath on the silk", B="a whole house, asleep or awake", A="a street, a day after he left it", S="any thread he ever spun, anywhere",
   uso="sleep safely behind three threads, know which door was opened, hunt with his eyes closed", sente="thread")
sk("Hive Mind", "active, utility", "he looks out through the eyes of small crawling things that answer to him, and they go where he looks; 6 MP", F="one of them, as far as a room, for a few breaths", E="three at once, across a whole house, for a minute", D="a dozen, a street away; he hears through them too", C="as many as he can call, a village apart; he can leave one behind to watch a door",
   B="one grown beast of the nest that has lost its will lends him its eyes", A="every crawling thing in a town at once, without losing himself", S="wherever something crawls, he may be looking", uso="scout a room before going in, spy on a talk, watch his own back while he sleeps", funde="")
sk("Web Prison", "active, control", "wraps prey in silk; 10 MP", F="a dog", D="a man, until cut out", B="a horse and rider", S="a house")
sk("Bog Breath", "active, control", "a belch of marsh gas; 6 MP", F="eyes water", D="people within 4 m retch", B="unconscious in ten breaths")
sk("Stone Skin", "passive, defense", "takes {p}% less damage from blades, but bells and hammers hurt", C="can pass for a statue", resiste="rbody")
sk("Shriek", "active, control", "a scream that breaks concentration; 6 MP", F="ears ring", D="{p}% chance to stagger everyone near", B="shatters glass, stuns 2 seconds")
sk("Life Sense", "passive, sense", "feels living things nearby", F="5 m", D="20 m, through walls", B="100 m, and how badly they are hurt", S="a whole town", sente="life")
sk("Frost Touch", "active, attack", "cold that bites for {d}x damage; 6 MP", D="slows the limb", B="freezes a pond")
sk("Phase Step", "active, movement", "is suddenly a little to the left; 10 MP", F="half a step", D="3 m", B="10 m, through a wall", S="as far as he can see", arte="step")
sk("Mimicry", "active, utility", "copies sounds and voices", F="animal calls", D="a voice he has heard", B="a voice and a face, in poor light", S="a person, perfectly")
sk("Devour", "active, recovery", "eating what he killed heals him; {p}% of his HP, slowly", C="raw meat cannot sicken him")
sk("Thunderclap", "active, attack", "a clap that hits everyone close for {d}x damage; 12 MP", D="deafens", B="knocks men off their feet")
sk("Gust", "active, control", "a push of wind; 5 MP", F="blows out torches", D="turns arrows", B="throws a man 5 m")
sk("Arcane Bolt", "active, attack", "raw magic for {d}x damage; 6 MP", C="curves around cover")
sk("Heal", "active, recovery", "closes wounds by touch; 10 MP", F="stops bleeding", E="10% of HP", D="20% of HP, sets bones", C="35% of HP", B="half of HP, cures poison", A="regrows a hand in a day", S="pulls back the dying")
sk("Smite", "active, attack", "a blow of light for {d}x damage, twice that on undead and demons; 10 MP")
sk("Swordsmanship", "passive, attack", "sword blows hit {p}% harder and rarely miss", D="can parry arrows now and then", B="cuts what steel should not cut")
sk("Archery", "passive, attack", "arrows hit {p}% harder", E="80 m", C="200 m, in wind", A="in the dark, by sound")
sk("Spear", "passive, attack", "spear thrusts hit {p}% harder and keep foes at a distance", C="holds off three at once")
sk("Dual Daggers", "passive, attack", "two quick cuts instead of one, each {p}% stronger than a plain stab", C="cannot be disarmed by force")
sk("Pickpocket", "active, stealth", "{p}% better odds of lifting a purse unnoticed; double in a crowd", C="takes rings off fingers")
sk("Lockpick", "active, utility", "opens locks", F="a chest, in ten minutes", D="a house door in one", B="a vault", S="sealed magic")
sk("Appraisal", "active, sense", "reads status windows", F="level only", E="level and class", D="also skills of rank D and lower", B="everything except Unique Skills", S="everything", sente="appraise")
sk("Holy Chains", "active, control", "chains of light bind; 15 MP", D="one man, 5 seconds", B="five men; burns demons", S="binds spirits")
sk("Death Curse", "active, attack", "marks a victim who weakens {p}% until dawn; 20 MP", B="passes to whoever touches the body")
sk("Slime Split", "passive, defense", "a wound that does not kill leaves half of him somewhere else", F="loses only a little blood", D="can slip out of ropes", B="a decoy body for a minute")
sk("Hibernate", "passive, recovery", "sleeps like the dead to heal", F="double healing asleep", D="needs no food for a week", B="seems dead to any healer")

# ---- skills dos bichos que só vivem em uma região (regioes/*.py)
sk("Water Breath", "passive, movement", "breathes water as well as air", F="for ten breaths", E="10 minutes", D="an hour", C="as long as he likes", B="hears through water for a mile", S="the deep does not crush him",
   uso="cross a harbor unseen, hide under a pier, visit the drowned", funde="Swim -> Tideborn")
sk("Line Cutter", "active, attack", "a pinch that cuts for {d}x damage and goes through whatever is stretched tight; 4 MP", F="string", E="wet rope", D="tarred cable, bowstrings", C="chain, link by link", B="a mast stay, a bridge rope", S="anything under tension",
   uso="cut a noose, a bowstring, a purse, a ship loose at night")
sk("Salt Touch", "active, control", "what he touches dries; 9 MP", F="lips and paper", E="a wet cloak; a wound burns and closes", D="a limb stiffens for 10 seconds", C="grows a crust that holds a door shut", B="a held man turns to salt over a minute", S="at a touch",
   uso="preserve meat, close a wound the hard way, spoil a well, stop a leak")
sk("Undertow", "active, control", "drags at the legs of anyone standing in water; 6 MP", F="a stumble", D="off his feet, within 5 m", B="ten men, within 20 m", S="a harbor empties for a breath",
   uso="win a fight in the shallows, pull something up from the bottom", funde="Grasping Hands -> Drowning Hold")
sk("Ink Memory", "passive, utility", "what he reads stays", F="one page, for a day", E="a page for good, in the exact hand", D="a book; can write in a hand he has read", C="knows a forgery on sight", B="a library", S="reads what was scraped off",
   uso="copy a contract, forge a letter, carry a map in his head")
sk("Echo Call", "active, illusion", "his voice comes from somewhere else; 3 MP", F="5 m to one side", E="behind a chosen man", D="from three places", B="across a valley, or only into one ear", S="a crowd",
   uso="draw a guard away, talk through a wall, frighten someone honestly", funde="Mimicry -> Chorus")
# sons: a Clicker veio de uma criatura que a história inventou (24/12); as três últimas são o que sai de fundir skills de som
sk("Clicker", "active, sense", "clicks, hums and buzzes made in the throat: the echo shows what is around him, the right call draws or turns whatever hunts by ear, and a full burst (8 MP) stuns it; 3 MP",
   F="feels walls and bodies within 5 m in the dark; a burst makes a sound-hunter lose him for 2 seconds; other ears hear it too", E="15 m; copies the clicks and buzzes of beasts he has heard, to lure one or send it away; a burst staggers sound-hunters within 5 m for 2 seconds",
   D="30 m, and what is hollow; a low hum covers his own steps and breath; a burst stuns sound-hunters within 8 m for 3 seconds and leaves men's ears ringing", C="through walls: how many and how tall; a burst can go to one target only, 15 m away, unheard by the rest",
   B="60 m; finds the note that cracks glass, ice and thin bone; a burst drops sound-hunters within 15 m for 5 seconds", A="a whole valley, as clear as daylight; one hum turns a swarm or a pack", S="the note that breaks stone, or silence wherever he wants it",
   uso="see in the dark, answer their signals, call one away from the pack, stun the ones that hunt by ear", funde="Echo Call -> Resonance; Mimicry -> Chorus; Terrifying Roar or Shriek -> Shatterscream", sente="sound")
sk("Resonance", "active, control", "his sound starts from any point he can see and shakes what it touches; 8 MP", F="one point within 10 m: a hum behind an enemy, and what hunts by ear strikes there instead of at him",
   E="two points; where the sounds meet, sound-hunters are stunned for 2 seconds", D="20 m; loosens teeth, nails and grips", C="three points: a cage of noise that sound-hunters do not cross", B="shakes a door off its hinges, a rider off a horse", A="50 m; a bridge, a wall, given a minute", S="a hill hums back",
   uso="fight from where he is not, herd the blind, break what is brittle", funde="Shatterscream -> Dead Note")
sk("Chorus", "active, illusion", "speaks in voices he has heard, each from its own place; 6 MP", F="two voices, 5 m away, a few words", E="three voices, 15 m; an alert man may still notice", D="a whole conversation behind a door", C="a crowd, a patrol, a pack on the hunt",
   B="one voice that only its owner's friend can hear", A="across a valley, for an hour", S="nobody can tell which voice is his", uso="split a group, empty a guard post, answer a lure with a lure", funde="Resonance -> Many Mouths")
sk("Shatterscream", "active, attack", "a scream in a cone in front of him that hits for {d}x a normal blow, double on anything that hunts by ear; 12 MP; everyone in earshot knows", F="3 m", E="5 m; staggers", D="8 m; glass and pottery burst", C="10 m; ears bleed, spells and songs are cut off", B="15 m; breaks bone and shields",
   A="25 m; brings down a ceiling", S="40 m; an army drops its weapons to cover its ears", uso="silence a singer, break a swarm, open a fight against the blind", funde="Resonance -> Dead Note")
sk("Wet Step", "passive, movement", "moves through mud and shallow water without a sound", F="ankle deep, walking", E="knee deep, walking", D="running; mud does not hold him", C="leaves no print on a wet bank", B="stands on deep mud", S="runs on still water", uso="follow a river unseen, cross a bog, ambush from the bank", arte="mute")
sk("Door Sense", "passive, sense", "feels ways through", F="knows a hidden door is near", E="knows on which wall", D="feels what a door was last used for", C="a maze has a direction", B="closes or opens a door he has walked through, from afar", S="walks in here, and out there, once a day",
   uso="secret rooms, dungeons, never being lost, knowing when to leave", sente="ways")
sk("Pain Ward", "passive, recovery", "pain stays outside: {p}% chance that a wound does not stop him from acting; the wound is still there", C="does not cry out", A="walks on a broken leg",
   uso="keep fighting, keep a secret under questioning, frighten the person asking")
sk("Heat Drink", "active, recovery", "drinks warmth through the skin; 4 MP", F="puts out a candle", E="a campfire, for 5% of his HP", D="numbs the hand that holds him; 10% of HP", B="snuffs a burning room", S="a volcano notices",
   uso="walk through fire, cool a fever, freeze a lock, ruin a forge", funde="Ember Skin -> Hearthheart")
sk("Pollen Dream", "active, control", "a breath of grey dust; 6 MP", F="yawning", E="{p}% chance that a calm person sleeps for a minute", D="a room dozes off", C="chooses what they dream", B="they answer questions in their sleep", S="a village",
   uso="slip past guards, comfort the dying, ask a sleeping man where the key is")
sk("Thorn Skin", "passive, defense", "takes {p}% less damage from bites, grabs and fists, and whoever deals them bleeds", C="can put the thorns away for a handshake", uso="grapple, be swallowed on purpose", resiste="rbody")
sk("Memory Sap", "active, sense", "tastes the memory of what he holds or bites; 8 MP", F="a mood", E="the last hour of an object", D="one scene from a person", C="can choose which", B="can take it away with him", S="can give it to somebody else",
   uso="question a knife, a bed, a letter, a corpse; keep a secret by handing it over", sente="past")
sk("Rust Breath", "active, attack", "a red breath that eats iron; 6 MP", F="nails, buckles", E="a cheap knife; hinges", D="a sword blade in five breaths", C="plate armor", B="a portcullis", S="an army's weapons",
   uso="open a cell, disarm a man politely, ruin a siege engine")
sk("Echo Sight", "passive, sense", "sees by sound", F="walls, in the dark", E="moving things within 10 m", D="30 m, and what is hollow", C="through a door: how many, how tall", B="a heartbeat", S="a whole hill",
   uso="fight blind, find hollow walls, know who is behind him", sente="sound")
sk("Scent Ghost", "active, stealth", "leaves his smell somewhere else; 4 MP", F="confuses a house dog", E="a false trail 50 m long", D="smells of someone else", B="no hound will follow", S="is remembered as another person",
   uso="shake off trackers, send the hunt to another man's door", arte="trail")
sk("Wind Step", "active, movement", "one step on air; 5 MP", F="softens a fall", E="one extra jump", D="three steps", C="runs across a street above the heads", B="stands on the wind for a minute", S="walks up into the sky",
   uso="roofs, cliffs, coming down where nobody looks", funde="Light Body -> Skywalk")
sk("Thunder Hoof", "active, control", "a stamp that shakes the ground; 9 MP", F="cups rattle", E="{p}% chance to make one man stumble", D="everyone within 4 m loses balance", C="cracks a floor", B="brings down a wall", S="a small earthquake",
   uso="break a shield line, collapse a tunnel, knock without knocking")
sk("Shadow Pocket", "active, utility", "keeps things in his own shadow; 3 MP to open", F="a coin", E="a dagger", D="a sack", C="a chest; nothing in it is found by searching him", B="a person, frightened, for a minute", S="a room",
   uso="smuggle, never be unarmed, carry too much loot")
sk("Cinder Spit", "active, attack", "spits a live coal for {d}x damage; 5 MP", E="lights whatever is dry", C="three at once", B="burns under water", uso="light a fire in the rain, signal, start a panic")
sk("Static Skin", "passive, defense", "whoever strikes him with metal is stung; takes {p}% less damage from lightning", D="the stung hand opens", B="arrows with iron heads swerve", uso="hold a wet rope, disarm a swordsman, light a lamp by touch", resiste="rshock")
sk("Glass Edge", "active, attack", "an edge so thin it is not seen, for {d}x damage; 7 MP", D="the wound is felt a moment later", B="cuts through plate", S="cuts what is behind it", uso="cut silently, shave a lock, sign a wall")
sk("Lodestone Grip", "active, control", "iron comes to his hand or leaves it; 6 MP", F="needles, keys", E="a knife within 3 m", D="a sword out of a loose hand", C="pulls an armored man off balance", B="stops a volley of arrows", S="a cannon ball, a drawbridge",
   uso="steal keys through bars, catch a blade, find nails in the dark")
sk("Light Body", "active, movement", "weighs less when he wants to; 4 MP a minute", F="a sack of flour less", E="half", D="walks on snow without a mark; falls slowly", C="a child could carry him", B="walks on water, jumps 10 m", S="nothing at all, until he laughs",
   uso="thin ice, rotten floors, being carried, dancing", funde="Wind Step -> Skywalk")


def efeito(nome, rank):
    """Texto do efeito no rank dado (o que mudou nos ranks de baixo continua valendo quando faz sentido)."""
    s = SKILLS[nome]
    base = s["base"].format(p=PCT.get(rank, 75), d=DANO.get(rank, "6"))
    ate = RANKS[:RANKS.index(rank) + 1] if rank in RANKS else RANKS
    tem = [s["ranks"][r].format(p=PCT.get(rank, 75), d=DANO.get(rank, "6")) for r in ate if r in s["ranks"]]
    # skill com medida que cresce ("1 m", "3 m", "6 m") mostra só a última; skill que ganha usos novos mostra todos
    if tem:
        base += ": " + tem[-1] if "F" in s["ranks"] else "; " + "; ".join(tem)
    return base

# ---- a coleção de venenos (24/12). Os da família vêm de bichos pequenos da mata e do brejo; "Poison Maker" nasce de fundir dois ou mais.
_VENENO = "two or more other venoms -> Poison Maker"
sk("Widow Venom", "active, attack", "a drop that hurts by itself: {d}x a normal blow, spread over the next breaths; works on a blade, a thorn or a touch; 6 MP", F="cramps", D="the pain keeps the victim from running", B="stops a horse", S="stops a giant's heart",
   uso="finish what is already hurt, coat an arrow, end a fight before it starts", funde=_VENENO, ef="poison")
sk("Blister Venom", "active, attack", "a venom that burns like fire without a flame: {d}x a normal blow; 5 MP", F="welts, and tears if it reaches the eyes", D="cooks a hand through a glove", B="hide splits", S="boils blood",
   uso="make someone drop a weapon, spoil a grip, light nothing and burn everything", funde=_VENENO, ef="sear")
sk("Rot Venom", "active, attack", "eats what it touches, slowly: {d}x a normal blow and the armor over it goes soft; 6 MP", F="cloth, bark and skin", D="leather, rope and horn", C="thin iron", B="plate, stone mortar", S="anything but glass",
   uso="open a shell, a lock, a rope; ruin a shield", funde=_VENENO, ef="acid")
sk("Frost Venom", "active, attack", "a venom that carries cold: frostbite from the inside, {d}x a normal blow; 6 MP", F="numb fingers", D="a limb goes stiff and slow", B="flesh turns white and cracks", S="the heart ices over",
   uso="slow a runner, dull pain, keep meat fresh for days", funde=_VENENO, ef="cold")
sk("Blood Venom", "active, attack", "blood forgets how to clot: every wound stays open; 5 MP", F="a scratch bleeds for an hour", D="a cut bleeds like a stab", B="old scars open", S="sweats blood", uso="make a small blade matter, track prey by its trail", funde=_VENENO, ef="bleeding")
sk("Dream Venom", "active, control", "the victim sees and hears what is not there; 6 MP", F="colors, a moment of doubt", D="strikes at shadows for 5 seconds", B="takes a friend for an enemy", S="lives a whole false day", uso="slip past a guard, turn a pack on itself, make a liar talk", funde=_VENENO, ef="blind")
sk("Panic Venom", "active, control", "fear in the blood: the victim's own heart tells it to run; 6 MP", F="flinches, drops what it holds", D="bolts from a fight it was winning", B="a whole patrol sees its worst memory", S="a heart stops from it",
   uso="end a fight without a kill, empty a room, break a formation", funde=_VENENO, ef="panic")
sk("Rage Venom", "active, control", "berserk: the victim attacks whatever is nearest, its own friends first, and feels no pain; alone, that is {{user}}; 7 MP".replace("{{user}}", "whoever gave it"), F="a snarl, one blow at the wrong neck", E="5 seconds of it", D="a pack tears at itself until it wears off", B="a camp fights itself all night", S="an army",
   uso="throw it into a group and step back; never use it on something alone", funde=_VENENO, ef="rage")
sk("Fever Venom", "active, support", "a drop in his own blood and he hits harder and moves faster than a body should, for about three exchanges; it eats his own HP the whole time; 5 MP; in an enemy it does the same, until the heart gives out", F="shaking hands, a nosebleed, a door off its hinges", E="faster than an arrow is comfortable with", D="outruns a horse, for a street", B="fights three at once and pays for it in bed", S="one minute as a god, and the bill",
   uso="a small dose on himself before the blow that matters, a jump too long, a race; a big dose in something old and slow", funde=_VENENO, ef="fever")
sk("Sleep Venom", "active, control", "heavy eyes, then nothing; 6 MP; a hard blow wakes it", F="yawns, slow hands", E="a tired man sleeps", D="a dog, a guard, for ten minutes", B="a bear, until morning", S="a dragon, for an hour", uso="pass a guard, steal without a fight, let the wounded rest", funde=_VENENO, ef="sleep")
sk("Hush Venom", "active, control", "the throat closes: no call, no roar, no song, no spell spoken aloud; 5 MP", F="hoarse, for a minute", D="mute, for ten", B="mute until dawn", S="forgets it had a voice", uso="silence a sentry, a singer, a caster, a thing that calls its pack", funde=_VENENO, ef="hush")
sk("Truth Venom", "active, control", "loosens the tongue: secrets get heavy and fall out; useless in a fight; 6 MP; the victim remembers", F="says one thing too many", D="answers one question honestly", B="cannot lie for an hour", S="tells what it did not know it knew", uso="a drop in the wine, a hard question, a fair price", funde=_VENENO, ef="truth")
sk("Hollow Venom", "active, attack, control", "drinks the mana of whoever it bites; {p}% of what it takes comes back to him; 5 MP", F="a headache", D="one spell fails", B="a caster is just a person in a robe", S="a relic goes quiet", uso="against mages, wards, wisps and anything that glows", funde=_VENENO, ef="hollow")
sk("Poison Maker", "active, attack, control", "brews in his own body any venom he has taken, and others he only imagines, at half strength until he has made them three times; he sets strength, thickness, amount and how it leaves him (sweat, spit, blade, mist); bottles venoms, medicines and reagents to keep or sell; 6 MP a dose, 14 MP strong or as a cloud",
   F="a few drops; one kind at a time; one bottle a day", E="a mouthful; two kinds at once; a mist over 2 m; two bottles a day, and antidotes", D="a mist over 4 m; can make it wait an hour before it works; three bottles a day", C="three kinds at once; five bottles a day, good enough for an alchemist", B="a cloud over 15 m that spares whoever he chooses",
   A="venom made for one person only", S="invents a venom the world has no name for, once a day", uso="coat blades and webs, brew salves, sleeping draughts, reagents and antidotes for the market, turn a pack on itself, cure what somebody else poisoned", funde="Web Shot or Silk Maker -> Venom Silk; every new venom he steals feeds it", ef="poison", faz="veneno")
# ---- seda
sk("Silk Weaving", "active, utility", "spins dry silk by hand and weaves it; 4 MP a hand's breadth", F="a ribbon a day, dull and strong; 6 copper at any market", E="a shawl a day; 25 copper", D="a yard of fine cloth a day; 1 silver; can weave it fireproof", C="a gown in three days; 8 silver to the right tailor", B="cloth that turns a knife",
   A="a sail, a tent, a balloon", S="cloth kings fight over", uso="earn an honest living, bandages, rope, a hammock, a gift", funde="Web Shot -> Silk Maker")
sk("Silk Maker", "active, control, utility", "makes any silk he can imagine and changes it as it leaves his hand: stickiness, thickness, strength, stretch, color; 5 MP a throw, 12 MP for something big",
   F="sticky or dry, 5 m; swings on a line that takes his weight", E="iron thread as thin as a hair that cuts; 10 m", D="fireproof silk; a net that holds a man for 5 seconds; a yard of fine cloth a day, 1 silver", C="elastic silk: slings, springs, a jump of 10 m; swings through the trees faster than a horse",
   B="silk armor under a shirt: turns blades; holds an ogre", A="bridges, walls, a cocoon that heals while he sleeps", S="a city's worth of thread, and he feels every strand of it", uso="swing, trap, weave, sell cloth, climb down from anywhere", funde="any venom or Poison Maker -> Venom Silk", ef="web", faz="teia")
sk("Venom Silk", "active, control, attack", "silk soaked in his venoms: what it holds, it poisons; 9 MP", F="a string; nausea", E="a net 1 m wide", D="a snare that waits a day for someone to touch it", C="wire that cuts and poisons", B="a room of it, all but invisible", S="a forest that belongs to him",
   uso="traps, a poisoned trip line, hold and weaken in one throw", funde="Silk Maker or Poison Maker, to choose silk and venom freely", ef="web poison")

# ---- a mente (24/12). O alcance cresce com o rank: um empurrão no F, a vontade inteira no S. "Mind Sovereign" nasce de fundir duas ou mais.
# ef= diz a arte; o que cada arte faz fora e dentro de uma luta fica no mente.js da extensão rpg-estado.
_MENTE = "two or more other mind skills -> Mind Sovereign"
sk("Emotion Sense", "passive, utility", "feels what other people feel, the way skin feels heat", F="the strongest feeling of one person within 5 m", E="everyone in a room, and at whom it is aimed", D="a feeling somebody hides from himself", C="how to touch it with a word", B="a whole street", S="the mood of a city, and who will break first",
   uso="know when to push and when to stop, bargain, comfort, choose the weak link in a group", funde=_MENTE, ef="emotion")
sk("Thought Reading", "active, utility", "hears what somebody is thinking right now; 4 MP", F="one loose word or image", E="the sentence behind the sentence", D="what he is trying not to think", C="follows a thought back to where it began", B="walks through a week of memories", A="a whole life, in the order he chooses", S="everything, at a glance, through a wall",
   uso="a password, a price, the next blow, what a smile is worth", funde=_MENTE, ef="read")
sk("Intent Sense", "passive, utility", "a pressure behind the eyes when somebody means to act; {p}% harder to surprise", F="that someone near means harm", E="who", D="what: steal, stab, run", B="a breath before it happens", S="the whole plan, step by step",
   uso="walk out of an ambush, see the hand before the knife", funde=_MENTE, ef="intent")
sk("Truth Sense", "passive, utility", "a lie leaves a taste in his mouth", F="a flat lie told to his face", E="half a truth", D="what was left out", B="why", S="knows a truth the liar himself does not",
   uso="contracts, confessions, merchants, friends", funde=_MENTE, ef="verity")
sk("Mind Sense", "active, utility", "feels the minds around him as points of light, even hidden or asleep; 3 MP", F="10 m, and how many", E="25 m, and how big each one is", D="60 m: man, beast or something else; awake or asleep", C="200 m; tells a known mind from a stranger's", B="a village", A="a city", S="anyone he has ever touched, anywhere",
   uso="hunt, hide, count guards through a wall, find who is missing", funde=_MENTE, ef="detect")
sk("Mind Link", "active, support", "talks without a voice; 2 MP", F="ten words, across a room, with somebody who lets him in", E="a street away; pictures too", D="three people at once, across a forest", B="feels what they feel, sees through their eyes", S="no distance, no permission",
   uso="plan in the middle of a fight, whisper to a prisoner, guide someone in the dark", funde=_MENTE, ef="link")
sk("Phantasm", "active, control", "puts in front of a mind something that is not there; 6 MP", F="a sound, a shape at the edge of the eye", E="one object or animal, stiff in its movements", D="a person who speaks", C="a room; pain that leaves no wound", B="a false hour", S="a false life",
   uso="lose a pursuer, scare a camp, hide a door, fight beside three of himself", funde=_MENTE, ef="mirage")
sk("Suggestion", "active, control", "plants an idea that the target believes is its own; 5 MP", F="something small he might have done anyway: look away, sit down, yawn", E="a small act out of habit: leave a door open, name a lower price", D="a decision he will defend: trust, buy, go home", C="an idea that grows alone for days", B="something against his own interest", S="a belief he would die for",
   uso="prices, guards, doors, quarrels between enemies", funde=_MENTE, ef="plant")
sk("Stir Emotion", "active, control", "raises, lowers or trades a feeling; 5 MP", F="a shade calmer, sadder or angrier", E="enough to make a hand stop, or strike", D="rage, terror or devotion, for an hour", B="a whole room; love or hatred without a reason", S="a feeling that never leaves",
   uso="end a brawl, start one, give courage to a friend, turn a pack on itself", funde=_MENTE, ef="mood")
sk("Sense Twist", "active, control", "turns the senses of a body up or down from inside its mind, sharper or duller: pain, touch, heat, hunger, sight; 5 MP", F="numb fingertips, or a scratch that burns", E="a blow felt twice, or half", D="a touch felt like a flame, or nothing felt at all", C="takes away one whole sense, or gives it back", B="the body believes what it is told: cold iron leaves a burn", S="every nerve, as he pleases",
   uso="dull a friend's wound, make a small blade enormous, blind a sentry without touching him", funde=_MENTE, ef="sense")
sk("Lull", "active, control", "puts a mind to sleep from the inside; 5 MP; a hard blow wakes it", F="yawns, slow hands", E="a tired man sleeps", D="a guard on duty, for ten minutes", C="a room", B="a bear, until morning; he chooses the dream", S="a castle",
   uso="pass a guard, rest the wounded, end a fight without blood", funde=_MENTE, ef="lull")
sk("Hypnosis", "active, control", "takes hold of a mind that looks at him or listens to him; 6 MP", F="heavy, slow, staring", E="does one simple thing it is told", D="walks, answers, and forgets it happened", C="an order that waits for a word or an hour", B="works in the middle of a fight", S="a crowd",
   uso="questions, doors, alibis, a sword put down", funde=_MENTE, ef="trance")
sk("Memory Touch", "active, control", "reads, blurs or moves a memory by touch; 8 MP", F="blurs the last minute", E="sees one memory; blurs the last hour", D="takes out a face, a name, a night", C="returns what was forgotten", B="sews in one that never happened", S="rewrites who somebody was",
   uso="leave no witness, heal an old fear, find where a thing was hidden", funde=_MENTE, ef="memory")
sk("Mental Torment", "active, attack, control", "locks a mind inside its own worst place: {d}x a normal blow, all of it in the head; 8 MP", F="a headache with a voice", E="an old pain, as if it were new", D="minutes that last hours", C="begs", B="breaks a hardened man without touching him", S="years, in one breath",
   uso="make a strong thing kneel, interrogate, wear out something too big to cut", funde=_MENTE, ef="agony")
sk("Mind Spike", "active, attack", "a psychic pulse straight into the head: {d}x a normal blow that no armor stops; 7 MP", F="a nosebleed, a lost second", E="drops what it holds", D="everything within 3 m", C="deaf and blind for a breath", B="blood from eyes and ears; some never wake", A="bursts what is inside the skull", S="a brain turns to water",
   uso="armored enemies, casters in the middle of a spell, things with one mind and many bodies", funde=_MENTE, ef="spike")
sk("Domination", "active, control", "takes the reins of somebody's will; 15 MP", F="a finger, an eyelid, a small animal", E="one clumsy step; a dog, a crow", D="a weaker man, for a minute", C="a man as strong as himself, for an hour; he remembers", B="several at once; they do not remember", A="until he lets go", S="whoever he looks at",
   uso="a sword that turns around, a gate opened from inside, a beast that carries him", funde=_MENTE, ef="charm")
sk("Mind Break", "active, attack, control", "cracks a mind that is already held, tired or in pain; 15 MP", F="stammers for an hour", E="a courage or a habit gone", D="obeys because nothing is left to refuse with", C="cuts out one fear or one loyalty", B="empties it, or puts another in its place", S="takes a mind apart and builds it again as he likes",
   uso="finish what torment or hypnosis began, undo what another mind did", funde=_MENTE, ef="shatter")
sk("Mind Ward", "passive, defense", "mental resistance, walls around his own head: harder to read, frighten, charm, command or put to sleep, and what gets in passes sooner", D="notices who tried", B="sends it back", S="covers whoever stands beside him", uso="sirens, hags, inquisitors, his own kind", resiste="rmind")
sk("Mind Sovereign", "active, attack, control", "every art of the mind he has taken, in one will, and others he only imagines, at half strength until he has done them three times: he reads, shows, plants, soothes, hurts, commands and breaks; 6 MP a mind, 15 MP to hold or break one",
   F="one mind and one art at a time, in sight, by small pushes", E="two arts at once; an equal obeys for a few breaths", D="three arts; a room; holds a will for an hour, or breaks one that is tired", C="through walls; orders that wait for days; a nightmare with doors in it", B="ten minds as if they were fingers; takes out a memory and sews in another", A="a town dreams what he wants; a broken mind is his to furnish",
   S="takes a mind apart and builds another in its place: will, memory, senses, the shape of the self", uso="talk, spy, interrogate, end a fight before it starts, turn an army around", funde="every new mind skill he steals feeds it", ef="plant", faz="mente")

# ---- a sombra (25/12): não ser visto, ferir sem ser visto, sumir. arte= diz o que ela faz; o resto da conta fica no sombra.js da extensão rpg-estado.
_SOMBRA = "two or more other stealth skills -> Nightwalker"
sk("Hide Tracks", "active, stealth", "unmakes the trail behind him; 3 MP", F="footprints in mud or snow, brushed out", E="bent grass, broken twigs, crumbs, ash", D="blood drops too; a hound hesitates", C="lays the trail somewhere else", B="a whole party leaves nothing", S="not even magic can say where he walked",
   uso="shake off a hunt, keep a camp secret, come home without leading anybody there", funde=_SOMBRA, arte="trail")
sk("Faint Presence", "passive, stealth", "eyes slide off him: {p}% harder to notice, and hunting things pass him by about as often", E="nobody remembers who was standing by the door", D="only the person he talks to is sure he is there", C="has to raise his voice to be served", B="wards and sixth senses read an empty room", S="forgotten while he is still in it",
   uso="walk past guards, overhear, see a beast before it sees him", funde=_SOMBRA, arte="faint")
sk("Shadow Meld", "active, stealth", "goes into a shadow the way others go into water; 5 MP", F="deep shadow, motionless, for a few breaths", E="any shadow as big as he is, for a minute", D="slides along a wall from one shadow to the next", C="walks a lamplit street at night", B="takes somebody in with him", A="lies in the shadow of the man he follows", S="at noon, in the shadow of a bird",
   uso="wait for prey, cross a courtyard, listen to a room", funde=_SOMBRA, arte="hide")
sk("Invisibility", "active, stealth", "light goes around him; 12 MP", F="one hand, for a breath", E="all of him, motionless, for three breaths; the edges shiver", D="ten breaths, walking slowly", C="a minute; only rain, dust and dogs give him away", B="ten minutes, running; a blow he strikes ends it", A="an hour, and whoever holds his hand", S="until he wants to be seen, even while he kills",
   uso="a door with four guards in front of it, a war council, a bath of cold courage", funde=_SOMBRA, arte="veil")
sk("Muffle", "active, stealth", "puts a hand over sound; 4 MP", F="his own steps and breath", E="a door, a chain, a falling pan within 2 m", D="a struggle in a room, and nobody next door hears", C="a whole house", B="a bell, a scream, a spell that needs a voice", S="a silence he can leave somewhere, like a stone",
   uso="hunt what hunts by ear, break a lock, end a scream", funde=_SOMBRA, arte="mute")
sk("Sneak Attack", "active, attack, stealth", "a blow that nobody sees coming, from hiding, from behind, on the distracted or the sleeping: {d}x damage, and armor counts {p}% less; 6 MP", D="no cry comes out", C="the limb he chose stops working", B="kills a guard before the lamp he held touches the floor", S="works on somebody who is looking straight at him",
   uso="open a fight already won, take a sentry, hurt something far too strong", funde=_SOMBRA, arte="strike")
sk("Vital Point", "passive, attack, stealth", "sees where a body opens: {p}% harder hits on whoever has not noticed him", D="finds the gap in the armor", C="old wounds, stiff joints", B="things without blood have one too", S="everything has one",
   uso="know where to put a small knife", funde=_SOMBRA, arte="vital")
sk("Assassinate", "active, attack, stealth", "one blow, one life: kills outright a victim that has not noticed him, up to the rank of this skill; a stronger one is left with a terrible wound; 20 MP", E="one clean blow", C="no sound, and no blood on him", B="looks like a natural death until morning", A="through a wall of bodyguards", S="and no two witnesses agree on what they saw",
   uso="a war that ends in a bedroom", funde="Sneak Attack -> Last Breath; " + _SOMBRA, arte="kill")
sk("Last Breath", "active, attack, stealth", "the blow arrives before the decision to strike: {d}x damage from hiding, and what it touches has one breath left if its rank is not above this skill; 18 MP", C="the victim finishes the sentence first", A="chooses which breath", S="a whole table, in the time it takes to sit down",
   uso="finish what no army could reach", arte="kill")
sk("Vanish", "active, stealth", "gone in the middle of a fight: {p}% better odds to break away, and nobody sees where to; 8 MP", F="a handful of dust and a corner", E="a breath of black smoke", D="they strike the place where he was", C="out of an empty room", B="and a friend with him", S="they are no longer sure there was anybody",
   uso="live to try again tomorrow", funde=_SOMBRA, arte="vanish")
sk("Shadow Step", "active, movement, stealth", "enters one shadow and comes out of another; 10 MP", F="an arm's length", E="3 m, to a shadow he can see", D="10 m, and comes out behind somebody", C="across a street, through a barred window", B="with somebody in his arms", A="a mile, to a shadow he knows", S="any shadow he has ever stood in",
   uso="leave a cell, arrive behind a throne", funde=_SOMBRA, arte="step")
sk("Afterimage", "active, stealth", "leaves an image of himself where he stood; 6 MP", F="a blur, for a blink", E="takes the first blow for him", D="three of him, each running somewhere else", C="it bleeds, and screams", B="it holds a conversation", S="nobody ever learns which of them died",
   uso="be somewhere else, have an alibi, die in public", funde=_SOMBRA, arte="decoy")
sk("Slip Free", "active, stealth", "comes out of whatever holds him: {p}% better odds against ropes, grips and nets; 4 MP", F="a wet hand, a sleeve", E="ropes, if he has a minute", D="shackles, for the price of some skin", C="a locked collar, a crusher's coils", B="between the bars of a cage", S="a cell with no door",
   uso="never be merchandise again", funde=_SOMBRA, arte="slip")
sk("Status Veil", "active, stealth", "writes what others read in his status window; 2 MP a day", F="the level blurs", E="shows a lower level", D="a false name and class", C="hides any skill he chooses", B="hides a Unique Skill: no ??? shows", A="Truth Lenses and saints read what he wrote", S="the System itself has to ask",
   uso="guild desks, city gates, inquisitors", funde=_SOMBRA, arte="mask")
sk("Nightwalker", "active, attack, stealth", "every art of not being there that he has taken, in one skill, and others he only imagines, at half strength until he has done them three times: he leaves no trail, melts, falls silent, strikes unseen and is gone; 6 MP an art, 15 MP to be invisible or to kill",
   F="one art at a time, for a few breaths", E="two at once; a dark street belongs to him", D="three at once; a guarded house is an open door", C="a crowd at noon; steps behind whoever he looks at", B="four at once; takes a companion along; the best guards alive find an open window", A="a palace, a war camp, a king's bedroom",
   S="he is where he is not, and is not where he is", uso="spy, steal, escape, end a war in one night", funde="every new stealth skill he steals feeds it", arte="hide", faz="sombra")

# ---- os sentidos (26/12): perceber antes, e o que ninguém mais percebe. sente= diz qual; a conta fica no sentidos.js da extensão rpg-estado.
_SENTE = "two or more other senses -> Argus"
sk("Thermal Vision", "passive, sense", "sees warmth: living bodies glow, through smoke, leaves and total darkness", F="a warm body at 10 m; a hand print left a minute ago", E="25 m; tells a man from a beast, and an old fire from a new one", D="through cloth, thin wood and webs; a trail that was warm ten minutes ago", C="through a stone wall; sees a fever, a wound, a lie in the cheeks", B="200 m; what a body did an hour ago", A="the cold ones too: undead and things without blood are holes in the warmth", S="a whole valley, by its hearts",
   uso="hunt at night, count the men in a house, follow prey that hides", funde=_SENTE, sente="heat")
sk("Seismic Sense", "passive, sense", "feels every step and fall that the ground carries", F="footsteps within 10 m; blind to what flies", E="25 m: how many, how heavy, how fast", D="hollow places too: tunnels, cellars, hidden rooms", C="through rock; a digger before it breaks the floor", B="a whole dungeon floor, like a map in his feet", A="an army, a day away", S="the mountain turns in its sleep, and he knows first",
   uso="sleep in the wild, find a secret passage, know what walks under the road", funde=_SENTE, sente="tremor")
sk("Danger Sense", "passive, sense", "the skin of his neck knows first: ambushes, traps, poison, a follower, somebody who means to hurt him", F="something here is wrong", E="from which side", D="what kind: blade, trap, poison, a follower", C="who", B="how long he has", A="a whole town's bad intentions, like smoke", S="harm that was only decided a minute ago",
   uso="sleep, drink, sign and shake hands without dying of it", funde=_SENTE, sente="danger")
sk("Sixth Sense", "passive, sense", "his body moves before the blow exists: better odds to dodge what he has not seen", F="flinches the right way", E="the first blow of an ambush", D="an arrow from behind", C="knows which door not to open", B="a whole volley", A="a trap set for him next week", S="two futures, and he picks",
   uso="live through the blow that nobody could have seen", funde=_SENTE, sente="omen")
sk("Mana Sight", "passive, sense", "sees magic: in things, in people, in the air where a spell was cast", F="that something is enchanted", E="how strong, and the color of it", D="a ward or a magic trap before he steps in it; how much mana an enemy has left", C="the shape of a spell while it is cast, and when to break it", B="reads the formula: what an item or a construct does, and how to wake it or stop it", A="curses, pacts and hidden names tied to a person", S="the threads the world is sewn with",
   uso="measure an enemy, understand a relic, see through illusions, never step in a rune", funde=_SENTE, sente="mana")
sk("Flaw Sight", "passive, sense", "sees where things give way: a joint, a seam, an old wound", F="cracked wood, a worn rope", E="the thin place in a hide", D="the gap in an armor, while it moves", C="the one stone that holds the wall up", B="the habit a swordsman does not know he has", A="the weak word in a spell or a contract", S="everything has one, and it shines",
   uso="hit where it counts, open what is locked, ruin a plan", funde=_SENTE, sente="flaw")
sk("Whisker Sense", "passive, sense", "feels the air move on his skin", F="a body passing within 2 m in the dark", E="a draft: there is an opening somewhere", D="an arrow, a breath, an invisible thing within 5 m", C="the shape of a room without touching it", B="20 m; tomorrow's weather", A="wings, a mile up", S="a door opened on the other side of the city",
   uso="fight what cannot be seen, find the way out of a cave", funde=_SENTE, sente="air")
sk("Sharp Ears", "passive, sense", "hears what is said behind doors", F="whispers in the next room", E="a bowstring drawn at 30 m", D="a heart, in a quiet room", C="one voice in a crowded market", B="through a stone wall", A="a whole village at night", S="his own name, whoever says it",
   uso="learn what they say when he leaves, count guards, know who lies awake", funde=_SENTE, sente="hear")
sk("Static Sense", "passive, sense", "feels the small lightning of living nerves", F="a muscle about to move, within arm's reach, in water", E="3 m, in mist or rain", D="10 m on dry land; a hidden body, however still", C="which limb will strike", B="a thought about to become a blow", A="a storm, and where it will fall", S="a mind waking up in the next valley",
   uso="fight in water, find who holds his breath, read a duel", funde=_SENTE, sente="spark")
sk("Compass Sense", "passive, sense", "always knows where he is and which way he came", F="north", E="the way back, in the dark", D="how deep under the ground, and the shortest way out", C="any place he has been", B="a person or an object he has marked", A="mazes and false roads do not turn him", S="any place that somebody describes honestly",
   uso="dungeons, deserts, the sea, a city at night", funde=_SENTE, sente="north")
sk("Poison Taste", "passive, sense", "the tongue knows: a drop, a smell, the look of the foam", F="that it is not clean", E="which poison, after a drop on the tongue", D="by smell, without touching it", C="and who handled it", B="what a brew will do before anybody drinks it", S="in the air, across a hall",
   uso="never be drugged, learn a venom, cook with strange mushrooms", funde=_SENTE, sente="taste")
sk("Argus", "active, sense", "every sense he has taken, in one that never closes: by itself it warns him of ambushes, traps, poison and bad intent; opened on purpose (5 MP) it shows what is really there; it still calls, lures and stuns by sound if Clicker went into it",
   F="a room, or 15 m of forest: how many, how big, where", E="30 m, through doors and thin walls; a hidden thing nearby itches", D="60 m, through stone; reads the skills and the weak point of what it touches; feels an ambush before it closes", C="a whole street or a dungeon floor; sees hurts, fear and magic on a body", B="half a mile; the blow before the arm moves; what an object was made for", A="a whole town; nothing that hides stays hidden", S="a hundred eyes, and one of them is always awake",
   uso="hunt, sleep in the wild, search a dungeon, know who means harm", funde="every new sense he steals feeds it", faz="sentido")

# ---- as resistências (26/12): cada uma pesa só contra o que segura; a conta fica no resiste.js da extensão rpg-estado. Juntas, com as carapaças e os couros, viram a Adamant.
_DEFENDE = "two or more other resistances or defenses -> Adamant"
sk("Fire Resistance", "passive, defense", "fire and heat hurt him less, and burns take hold less often and pass sooner", F="a tenth less: a coal in the palm for a breath", E="a fifth less: walks through smoke", D="a third less: a hand in a campfire", C="half", B="burns seldom take", A="stands inside a burning house", S="fire is only light",
   uso="burning houses, forges, salamanders, mages", funde=_DEFENDE, resiste="rfire")
sk("Frost Resistance", "passive, defense", "cold hurts him less, and frostbite takes hold less often and passes sooner", F="a tenth less: a night without a blanket", E="a fifth less: barefoot in snow", D="a third less: swims under ice", C="half", B="frost seldom takes", A="sleeps in a blizzard", S="cold is only weather",
   uso="mountains, winter rivers, frost venoms", funde=_DEFENDE, resiste="rcold")
sk("Lightning Resistance", "passive, defense", "lightning hurts him less, and his muscles stay his own", F="a tenth less: a numb finger", E="a fifth less", D="a third less: does not drop what he holds", C="half", B="seldom locks up", A="a tree would burn, he does not", S="lightning goes around him",
   uso="eels, storms, battle mages", funde=_DEFENDE, resiste="rshock")
sk("Acid Resistance", "passive, defense", "acid bites slower and shallower", F="a tenth less: it itches", E="a fifth less", D="a third less: time to wash it off", C="half", B="seldom leaves a wound", A="wades through it", S="acid is only water",
   uso="slimes, ants, alchemists, the inside of something that swallowed him", funde=_DEFENDE, resiste="racid")
sk("Corruption Resistance", "passive, defense", "corruption and decay go slower and shallower in him, and what they touched can still heal", F="a tenth less: a grey fingertip", E="a fifth less", D="a third less: the grey stops at the skin", C="half", B="seldom takes", A="walks through a dead valley", S="nothing in him knows how to rot",
   uso="blighted beasts, cursed ground, his own black flame", funde=_DEFENDE, resiste="rblight")
sk("Poison Resistance", "passive, defense", "venom, drugs and sickness take hold less often, hurt less and pass sooner", F="a tenth less: a bad stomach instead of a bad night", E="a fifth less", D="a third less: stays on his feet", C="half", B="common poisons do little", A="drinks what would kill a horse", S="nothing made to kill him by the blood does",
   uso="spiders, snakes, wine poured by a stranger, his own venoms", funde=_DEFENDE, resiste="rpoison")
sk("Adamant", "passive, defense", "every defense he has taken, in one skin that never comes off: whatever it has learned to hold hurts him less, takes hold less often and passes sooner",
   F="each thing at the strength it had when it went in", E="a fifth less of every element it knows, and of every art of the mind if it knows them", D="a third less; a blade leaves a line instead of a wound", C="half; he feels who tried", B="burns, frost, venoms and tricks of the mind seldom take", A="stands where nothing alive should stand", S="what it knows cannot hurt him",
   uso="wear out something stronger, walk into fire, sit across from a mind-reader", funde="every new resistance or defense he steals feeds it", faz="defesa")

# ---- ataques de elemento (27/12): fogo, gelo, raio, vento, pedra e corrupção. ef= diz o que pega no inimigo; fogo, ácido e corrupção (blight) impedem a carne de se refazer (regenera.js)
_FOGO = "Fire Bolt or Burning Fist or Fire Breath or Cinder Spit or Searing Edge -> Black Flame"; _GRIS = "Blight Touch or Corruption Spear or Unmending Cut -> Black Flame"
sk("Searing Edge", "active, attack", "heat runs into whatever he holds: the blade glows, cuts for {d}x a normal blow and burns the wound shut; 7 MP", F="a dull red, three breaths", E="lights what is dry; a stump does not bleed, and does not grow back", D="cuts through hide and rope as if they were wax", C="opens a mail shirt", B="water boils off it", S="the air bends around it",
   uso="stop something that regenerates, close his own wound the hard way, cut a lock, light a camp", funde=_GRIS, ef="fire")
sk("Ice Spear", "active, attack", "a spear of ice out of the damp in the air, thrown or held: {d}x a normal blow; 7 MP", F="as long as a hand, brittle", E="as long as an arm; pins a foot to wet ground", D="two at once", C="grows inside the wound", B="a dozen, from above", S="a winter falls on one place",
   uso="pin, block a door, cross a stream, slow what is faster than him", funde="Frost Breath -> Hoarfrost", ef="cold")
sk("Frost Breath", "active, attack, control", "breathes out a winter: {d}x a normal blow to all in front of him, and they slow down; 9 MP", F="1 m; white eyebrows", E="3 m", D="6 m; wet things freeze solid", B="15 m; steel turns brittle", S="a street",
   uso="hold a corridor, put out a fire, walk over a pond", funde="Ice Spear -> Hoarfrost", ef="cold")
sk("Hoarfrost", "active, attack, control", "the cold is his: spears, breath and floor at once, {d}x a normal blow to whatever he chooses in it; 12 MP", F="a circle of 3 m", D="8 m; whoever stands still in it stays there", B="a square; he walks on it, others fall", S="a lake in summer",
   uso="fight many, close a pass, keep the dead from getting up", ef="cold")
sk("Chain Lightning", "active, attack", "a spark that jumps from one body to the next: {d}x a normal blow to the first, a little less to each one after; 8 MP", F="two bodies, almost touching", E="three, within 3 m; hands open by themselves", D="five", C="finds the one in iron first", B="ten; hearts miss a beat", S="a whole company",
   uso="packs, swarms, men in mail, anything standing in water", ef="shock")
sk("Wind Blade", "active, attack", "a cut made of air: {d}x a normal blow from a distance, and nobody sees what did it; 6 MP", F="5 m; a branch, an ear", E="15 m; the cut bleeds", D="30 m; two in one gesture", C="turns a corner", B="through a shield", S="a mile, and the clouds part",
   uso="bowstrings, ropes, a runner's leg, a lantern across a yard", ef="bleeding")
sk("Stone Spikes", "active, attack", "the ground stands up: {d}x a normal blow from below; 8 MP; needs earth or stone underfoot", F="one, ankle high", E="three, knee high", D="a row 5 m long", C="where he looks, not where he stands", B="a wall of them", S="a hill with teeth",
   uso="break a charge, block a tunnel, reach what hides behind a shield")
sk("Blood Burst", "active, attack", "calls the blood out of a wound that is already open: {d}x a normal blow, half as much again if it was bleeding; 8 MP; does nothing to what is whole or has no blood", F="a scratch becomes a cut", D="every open wound at once", B="from 10 m away", S="old scars remember",
   uso="finish what a small knife began, make a bite matter", ef="bleeding")
sk("Blight Touch", "active, attack", "his hand carries corruption: flesh goes grey, dries and does not close, {d}x a normal blow over the next breaths; healing and regeneration do not work there; 7 MP", F="a coin of grey skin", E="as wide as the palm; it aches for days", D="a limb goes thin and weak", C="through cloth and leather", B="spreads by itself for a minute", S="a tree, root to leaf",
   uso="stop something that regenerates, ruin a harvest, kill a root", funde=_FOGO, ef="blight")
sk("Corruption Spear", "active, attack", "a shard of black rot thrown from the hand: {d}x a normal blow, and the wound stays open; 9 MP", F="5 m", E="15 m; what grows around the wound dies", D="goes in and breaks", C="passes to whoever touches the wound", B="three at once", S="the ground stays bare for a year",
   uso="hurt from a distance what heals too well", funde=_FOGO, ef="blight")
sk("Unmending Cut", "active, attack", "a cut that has forgotten how to close: {d}x a normal blow; no skill, stitch or potion shuts it before it chooses to; 8 MP", F="for a minute", E="for an hour", D="until dawn; what was cut off does not grow back", C="for a week", B="only the one who made it can close it", S="never",
   uso="trolls, hydras, healers' friends, a debt that must be remembered", funde=_FOGO, ef="blight bleeding")
sk("Black Flame", "active, attack", "a fire that eats and does not warm: {d}x a normal blow, it clings to living flesh, and nothing grows back where it burned; 13 MP; it scorches his own palm a little every time", F="a finger's breadth of it", E="a fist", D="water does not put it out", C="jumps to whoever tries to help", B="burns magic too", S="burns until there is nothing left that it was lit for",
   uso="the things that nothing else keeps dead", ef="fire blight")
