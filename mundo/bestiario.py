# Bestiário: o código consulta isto e mostra ao modelo SÓ o inimigo que está em cena (umas 60 palavras).
# Por isso a lista pode crescer à vontade: ela não ocupa a memória do modelo.
#
# b("Nome", "palavras que o chamam", (nível mínimo, máximo), "corpo", "onde vive", {"Skill": "rank"},
#   luta="como ele luta", fraco="ponto fraco", sinal="o que se nota antes de vê-lo", porte="...", bando="...", leva=True)
#   corpo: inseto, fera, humano, goblin, mortovivo, espirito, planta, gosma, gigante, construto, escamoso, demonio
#   onde: mata, estrada, campo, pantano, montanha, neve, deserto, subsolo, ruina, mar, cidade, corte
#   porte: enxame, pequeno, normal, bruto, chefe, apice   (muda HP, dano, EXP e quantas respostas a luta dura)
#   leva=True: se vencer, prende em vez de matar, na maioria das vezes
#   pessoa=True: gente da história, que só vira inimigo se ele a atacar ou se ela se declarar
#   trofeu="royal spinneret": a parte do corpo de um chefe que vale dinheiro (chefe.js; sem isto, vale a do tipo de corpo)
#   so="greywater": só vive nessas regiões (as criaturas próprias de cada região ficam em regioes/*.py, com R.bicho)
# As palavras com letra maiúscula só valem com maiúscula ("Skarnak"); o resto vale de qualquer jeito.
# HP, dano por golpe e EXP saem do nível e do porte: não precisa escrever.
BICHOS = []


def b(nome, chaves, lv, corpo, onde, skills, luta="", fraco="", sinal="", porte="normal", bando="", leva=False, so="", pessoa=False, trofeu=""):
    BICHOS.append({"nome": nome, "chaves": [c.strip() for c in chaves.split(",")], "lv": list(lv), "corpo": corpo, "onde": onde.split(),
                   "skills": skills, "luta": luta, "fraco": fraco, "sinal": sinal, "porte": porte, "bando": bando, "leva": leva, "r": so.split(), **({"p": True} if pessoa else {}), **({"trofeu": trofeu} if trofeu else {})})


# ------------------------------------------------------------------ mata, campo e estrada
b("Giant ant", "giant ant, giant ants, ant, ants, ant hill", (1, 3), "inseto", "mata campo subsolo", {"Formic Acid": "F", "Carry Strength": "F"},
  "one is nothing; they signal, circle and pull a leg each", "smoke and water break their trail", "a line of leaves walking uphill", "enxame", "dozens")
b("Ant queen", "ant queen, queen ant, queen of the ants", (12, 12), "inseto", "mata subsolo", {"Hive Command": "D", "Royal Jelly": "D", "Formic Acid": "E"},
  "never fights alone; spends her workers like coins and sprays acid when they run out", "she cannot turn around in her own chamber", "the tunnels grow warm and sweet", "chefe", "her whole hill", trofeu="amber egg chamber")
b("Stag beetle", "stag beetle, stag beetles, beetle, beetles", (3, 5), "inseto", "mata subsolo", {"Hard Carapace": "F", "Horn Charge": "F"},
  "lowers the horn, commits to one straight rush, needs a breath to turn", "the soft joint behind the head; flip it and it is helpless", "bark stripped in curls", "pequeno", "two to four")
b("Rhinoceros beetle", "rhinoceros beetle, rhino beetle, old beetle", (10, 10), "inseto", "mata", {"Iron Carapace": "D", "Horn Charge": "E"},
  "patient; lets blows slide off and shoves its enemy into trees", "its belly, and mud", "a trench ploughed through roots", "bruto")
b("Brood beetle", "brood beetle, brood beetles, beetle larva, beetle larvae, brood larva, brood larvae", (1, 3), "inseto", "subsolo", {"Hard Carapace": "F"},
  "small and slow alone; they pour out of the walls when the nest is touched", "fire, and a boot", "clicking inside the walls", "enxame", "dozens")
b("Brood Beetle queen", "beetle queen, brood queen", (9, 9), "inseto", "subsolo", {"Spawn Larva": "E", "Hard Carapace": "E"},
  "drops larvae from the ceiling and backs into a corner", "her egg sac", "clicking inside the walls", "chefe", "larvae")
b("Firefly swarm", "firefly, fireflies, firefly swarm, glow bug, glow bugs", (1, 2), "inseto", "mata pantano", {"Bioluminescence": "F"},
  "harmless; they scatter and go dark together", "a net or a still hand", "green sparks between the ferns", "enxame", "a cloud")
b("Horned rabbit", "horned rabbit, horned rabbits, horned hare", (2, 4), "fera", "mata campo", {"Leap": "F"},
  "aims for the thigh, then bolts", "it always jumps straight", "a dead fox with one hole in it", "pequeno", "alone or a pair")
b("Forest spider", "forest spider, forest spiders, giant spider, giant spiders, spider, spiders", (4, 7), "inseto", "mata subsolo", {"Web Shot": "F", "Poison Bite": "E"},
  "holds still, glues a foot, waits for panic to do the work, bites once and backs off", "fire, and the soft belly; blind to anything that does not touch the web", "birds wrapped like parcels", "normal", "one, with sisters nearby")
b("Broodmother of Webwood", "broodmother, spider queen", (18, 18), "inseto", "mata", {"Web Prison": "D", "Brood Call": "D", "Thread Sense": "D", "Web Shot": "D", "Poison Bite": "D"},
  "herds prey deeper with her young and drops from above", "she will not leave her egg wall", "dead adventurers' gear hung up with care", "chefe", "hundreds of young")
b("Nest mother", "nest mother, nest mothers, mother of the nest, spider mother, mother spider", (10, 14), "inseto", "mata subsolo ruina", {"Web Prison": "D", "Brood Call": "D", "Thread Sense": "D", "Web Shot": "D", "Poison Bite": "D"},
  "lets her young tire the prey first, then throws silk over the way out and comes slowly, sure of herself", "fire; and she turns back at once for an egg sac that is touched", "the small ones all stop moving at the same moment", "chefe", "her whole brood", trofeu="royal spinneret")
b("Giant centipede", "giant centipede, centipede, centipedes", (6, 9), "inseto", "mata subsolo ruina", {"Venom Bite": "E", "Wall Crawl": "E"},
  "comes along the ceiling, wraps the arm that holds the weapon", "hates cold; both halves keep moving when cut", "a dry rustle overhead", "normal")
b("Killer hornet swarm", "killer hornet, killer hornets, hornet, hornets, hornet swarm", (8, 12), "inseto", "mata montanha", {"Sting": "E", "Flight": "E"},
  "marks one victim with scent and all of them go for that one", "smoke, water, and leaving the marked shirt behind", "a hum felt in the teeth", "normal", "a swarm")
b("Wild boar", "wild boar, wild boars, boar, boars, Old Tusk", (6, 10), "fera", "mata campo", {"Charge": "E", "Thick Hide": "F"},
  "charges, turns, charges again, and will run up a spear to reach the man holding it", "cannot stop on a slope", "ploughed earth and a musk like old iron", "normal", "a sow is worse")
b("Dire wolf", "dire wolf, dire wolves, wolf, wolves, wolf pack", (6, 10), "fera", "mata campo neve montanha estrada", {"Keen Nose": "F", "Pack Tactics": "E"},
  "one shows itself in front while two come from behind; they go for hamstrings and wait", "break the leader's nerve and the pack thinks again; fire", "the forest goes quiet in a ring", "normal", "four to seven")
b("Owlbear", "owlbear, owlbears", (20, 24), "fera", "mata montanha", {"Maul": "D", "Terrifying Roar": "D"},
  "screams to freeze its prey, then does not stop hitting until nothing moves", "poor eyes by day; it follows sound", "a deer eighty paces up in a tree", "bruto")
b("Will-o'-wisp", "will-o'-wisp, will-o'-wisps, wisp, wisps, will-o-wisp", (10, 14), "espirito", "pantano mata", {"Light Lure": "E", "Spirit Body": "D"},
  "never attacks: it leads, politely, to deep mud", "it cannot cross running water; iron makes it flinch", "a lantern where no road is", "pequeno")
b("Kobold", "kobold, kobolds", (2, 5), "goblin", "subsolo montanha ruina", {"Dig": "F", "Trap Making": "F"},
  "never fights fair: a hole, a rope, a jar of wasps, then ten of them giggling", "bright light, and flattery", "little hand prints in the dust", "pequeno", "a dozen")
# os que caçam pelo som: nasceram jogando, em Greywater. "crawlers" e "mimic" também são nomes de bichos de caverna: vale o que vive onde a cena está
b("Bark-Skinned Crawler", "bark-skinned crawler, bark-skinned crawlers, crawler, crawlers", (2, 4), "inseto", "mata", {"Clicker": "F"},
  "blind: clicks to feel what is around it, sobs like a lost child to bring prey closer, and calls the others the moment it is sure", "it lives by its ears: a sudden loud noise folds it up with its hands over its head, and a gagged one cannot call",
  "wet clicking that stops when he stops", "pequeno", "a few, spread out, answering one another", so="greywater")
b("Silt-Stalker", "silt-stalker, silt-stalkers, silt stalker, silt stalkers", (5, 8), "gosma", "mata pantano", {"Echo Call": "F", "Wet Step": "F"},
  "lies under the mud and taps, or calls in a voice it has just heard; while he looks at the sound, another strikes from the side", "one blast of noise breaks its hum and it forgets where it stands; slow on dry ground",
  "a tapping like a finger on a hollow log", "normal", "a pair", so="greywater")
b("Grove mimic", "grove mimic, grove mimics, voice thief, mimic, mimics", (8, 11), "gosma", "mata", {"Mimicry": "E", "Echo Call": "E"},
  "tall, faceless, soft as clay: blades sink in and close over; it drinks voices and steady noise, grows on them and gives them back to split a group", "it can only swallow so much: one sudden blast far louder than a voice splits its slit open, and then it can be cut; silence starves it",
  "a friend's voice saying something the friend said an hour ago", "normal", "alone", so="greywater")
# venenosos (24/12): os pequenos morrem com um pisão e vêm em bando, para quem coleciona venenos; os maiores levam a skill para o rank E e D
b("Spiderling", "spiderling, spiderlings, baby spider, baby spiders, tiny spider, tiny spiders, small spider, small spiders, mini spider, mini spiders", (1, 2), "inseto", "mata subsolo ruina", {"Web Shot": "F", "Poison Bite": "F"},
  "dozens the size of a thumb; one bite itches, twenty make the leg go to sleep", "a boot, smoke, a slammed book", "a branch that seems to move all over", "enxame", "ten to thirty")
b("Little widow", "little widow, little widows, red-dot spider, red-dot spiders", (1, 3), "inseto", "mata subsolo cidade", {"Widow Venom": "F"},
  "shy, black, a red dot on its back; bites only what presses on it, and that one bite is agony", "slow; hates light", "a messy web close to the ground", "enxame", "a handful under one log")
b("Blister beetle", "blister beetle, blister beetles, ember caterpillar, ember caterpillars", (1, 3), "inseto", "mata campo", {"Blister Venom": "F"},
  "bleeds a burning oil from its knees when it is touched", "crush it with a stone, not a hand", "leaves with scorched edges and no fire", "enxame", "a dozen on one bush")
b("Vinegar scorpion", "vinegar scorpion, vinegar scorpions, vinegaroon, vinegaroons", (1, 3), "inseto", "mata subsolo ruina deserto", {"Rot Venom": "F"},
  "no sting: it sprays from the tail, for the eyes", "it can spray only three times", "a sour smell under the bark", "enxame", "five or six")
b("Rime newt", "rime newt, rime newts, frost newt, frost newts", (1, 3), "escamoso", "mata pantano neve", {"Frost Venom": "F"},
  "sits still and lets itself be picked up; the hand that holds it goes white", "warmth makes it sleepy", "ice on one stone in the stream", "enxame", "a few around a cold spring")
b("Red leech", "red leech, red leeches", (1, 2), "inseto", "mata pantano", {"Blood Venom": "F", "Blood Drain": "F"},
  "drops from wet leaves; nobody feels it until the boot is full", "salt and fire", "deer tracks with red in them", "enxame", "a whole wet bush of them")
b("Dream toad", "dream toad, dream toads", (1, 3), "escamoso", "mata pantano", {"Dream Venom": "F"},
  "does nothing; whoever licks it, bites it or grabs it sees the forest smile", "it cannot jump far", "a fox walking in circles", "enxame", "a choir of them at dusk")
b("Needle wasp", "needle wasp, needle wasps", (1, 3), "inseto", "mata campo", {"Venom Bite": "F", "Sting": "F"},
  "stings to lay eggs: the arm that is hit hangs for a while", "smoke", "a paper nest the size of a fist", "enxame", "a dozen")
b("Shiver moth", "shiver moth, shiver moths", (1, 3), "inseto", "mata subsolo ruina", {"Panic Venom": "F"},
  "grey dust falls from its wings, and whoever breathes it hears steps behind him", "rain; a wet cloth", "deer running from nothing", "enxame", "a cloud around one dead tree")
b("Fury ant", "fury ant, fury ants", (1, 2), "inseto", "mata campo", {"Rage Venom": "F"},
  "bites a bigger animal until it goes mad and tramples everything near the nest, friend and enemy", "they do not cross ash", "a boar goring a tree, over and over", "enxame", "a red carpet of them")
b("Fever shrew", "fever shrew, fever shrews", (1, 2), "fera", "mata campo", {"Fever Venom": "F"},
  "a thumb of fur whose heart never slows; bites once, runs, bites again, and attacks things a hundred times its size", "it starves in an hour: food stops it", "a dead badger, and tiny footprints walking away", "normal", "alone, always furious")
b("Quickblood hare", "quickblood hare, quickblood hares", (8, 12), "fera", "mata campo", {"Fever Venom": "E", "Light Step": "E"},
  "lean and red-eyed; kicks from three sides before the first bruise shows, then rests, panting, for a breath", "the rest between its rushes", "grass burned flat in long straight lines", "normal", "alone")
b("Lullaby bee", "lullaby bee, lullaby bees", (1, 2), "inseto", "mata campo", {"Sleep Venom": "F"},
  "hums low; three stings and the picnic becomes a nap", "smoke; they will not follow into water", "a bear asleep under a hive, smiling", "enxame", "a hive")
b("Hush snail", "hush snail, hush snails", (1, 2), "inseto", "mata pantano", {"Hush Venom": "F"},
  "its slime closes the throat of anything that eats it", "salt", "a bush full of birds, and no song", "enxame", "a dozen on one wet stone")
b("Gossip fly", "gossip fly, gossip flies", (1, 1), "inseto", "mata cidade campo", {"Truth Venom": "F"},
  "a harmless itch; the bitten say what they were trying not to say", "vinegar draws them", "two old friends shouting the truth at each other", "enxame", "three or four around spilled wine")
b("Mana tick", "mana tick, mana ticks", (1, 3), "inseto", "mata ruina subsolo", {"Hollow Venom": "F"},
  "drops on anything that smells of magic and swells up blue", "it lets go near a flame", "a dead wisp, gone grey", "enxame", "a handful")
b("Red-eyed mantis", "red-eyed mantis, red-eyed mantises", (9, 13), "inseto", "mata campo", {"Rage Venom": "E", "Mandible Bite": "E"},
  "cuts once and steps back to watch its prey attack its own companions", "patient but proud: it answers every feint", "two wolves dead with each other's throats in their mouths", "normal", "alone")
b("Pale moth", "pale moth, pale moths, moth king", (10, 14), "inseto", "mata ruina", {"Panic Venom": "E", "Sleep Venom": "E"},
  "big as a cloak; opens its wings and half the group runs while the other half lies down", "light: it cannot leave it alone", "lanterns found burning, and nobody near", "normal", "alone, at night")
b("Moss newt", "moss newt, moss newts, regrowth newt, regrowth newts", (1, 3), "escamoso", "mata pantano", {"Regeneration": "F"},
  "harmless; loses a tail and is annoyed about it for an hour", "fire: what is burned does not grow back", "a wriggling tail with no owner", "enxame", "a few under every wet stone")
b("Silk caterpillar", "silk caterpillar, silk caterpillars, silkworm, silkworms", (1, 1), "inseto", "mata campo", {"Silk Weaving": "F"},
  "eats; when it is scared it wraps itself and hopes", "everything", "a tree dressed in white", "enxame", "a hundred on one tree")
b("Weaver spider", "weaver spider, weaver spiders, orb weaver, orb weavers", (9, 12), "inseto", "mata", {"Silk Weaving": "E", "Web Shot": "E"},
  "builds doors, nets and bells of silk and fights from inside them; cuts one thread and the whole trap falls", "fire, and its own iron thread: it cannot cut it", "a perfect round web with a path left open", "normal", "alone, in a palace of webs")
b("Marsh viper", "marsh viper, marsh vipers, pit viper, pit vipers", (8, 12), "escamoso", "mata pantano", {"Blood Venom": "E", "Poison Bite": "E", "Thermal Vision": "E"},
  "waits under leaves for something warm; one strike from below, then it follows, without hurry, whatever is dying", "cold mornings; it strikes at the warmest thing near it, and a torch is warmer than a man", "no frogs singing", "normal", "alone or a pair")
b("Bark scorpion", "bark scorpion, bark scorpions", (9, 13), "inseto", "mata ruina", {"Rot Venom": "E", "Hard Carapace": "E"},
  "holds with the claws and lets the tail melt a way in", "the joints of the tail; flip it", "a tree weeping black", "normal", "a pair")
b("Winter widow", "winter widow, winter widows", (10, 14), "inseto", "mata neve subsolo", {"Frost Venom": "E", "Widow Venom": "E"},
  "waits in a web that looks like frost; the bite kills the limb first and the rest by morning", "fire, and her own reflection: she attacks it", "frost on a web in summer", "normal", "alone")
b("Old dream toad", "old dream toad, dream toad king", (12, 16), "escamoso", "pantano mata", {"Dream Venom": "E", "Regeneration": "E"},
  "fat as a barrel; breathes out a yellow haze and eats whoever sits down to look at it", "a wet cloth over the mouth; it is nearly deaf", "travelers' boots, side by side, empty", "bruto", "alone")
b("Slime", "slime, slimes", (1, 3), "gosma", "subsolo ruina pantano cidade", {"Acid Body": "F", "Slime Split": "F"},
  "drops, covers, dissolves slowly", "the core, a cloudy marble inside; salt", "a too clean floor", "pequeno", "a few")
b("Cave bear", "cave bear, cave bears, black bear, brown bear, a bear, the bear", (12, 16), "fera", "mata montanha subsolo", {"Maul": "E", "Thick Hide": "E"},
  "bluffs once, stands up, then means it", "its nose", "claw marks higher than a man can reach", "bruto")
b("Bog hag", "bog hag, hag, swamp hag", (22, 28), "humano", "pantano", {"Glamour": "D", "Bog Breath": "D", "Hex of Fear": "D"},
  "looks like someone who needs help; bargains before she bites and keeps the letter of any deal", "her true name, or a mirror", "children's things hung to dry", "normal", "alone", True)
b("Lizardman", "lizardman, lizardmen, lizard folk", (12, 20), "escamoso", "pantano mar", {"Swim": "E", "Scale Armor": "D", "Spear": "E"},
  "fights in the water by choice, hooks a leg and pulls", "slow when cold", "reed whistles answering each other", "normal", "a hunting party", True)
b("Wild horse-eater", "horse-eater, grass drake, grass drakes", (24, 29), "escamoso", "campo deserto", {"Charge": "D", "Poison Tail": "D"},
  "runs its prey tired for miles, then trips it with the tail", "it must stop to cool down", "bones in a straight line across the grass", "bruto", "a pair")

# ------------------------------------------------------------------ goblins (os números batem com o lore)
b("Goblin", "goblin, goblins, goblin scout, goblin scouts", (2, 6), "goblin", "mata campo subsolo estrada", {"Sneak": "F", "Dirty Fighting": "F"},
  "a coward alone and a horror in numbers: sand in the eyes, a knife in the calf, laughing at the wrong moments", "kill the one giving orders and they squabble", "scratched arrows on bark, a smell of old grease", "pequeno", "three to eight", True)
b("Goblin hunter", "goblin hunter, goblin hunters, goblin kidnapper", (5, 12), "goblin", "mata campo cidade", {"Silent Step": "E", "Net Throw": "E", "Poisoned Darts": "E"},
  "takes the lookout first, never speaks, works with nets and darts and leaves the loud ones for last", "they carry the antidote in a red pouch", "the dog that did not bark", "normal", "four, working as one", True)
b("Goblin wolf rider", "wolf rider, wolf riders, goblin rider, goblin riders", (10, 18), "goblin", "mata campo estrada", {"Mounted Charge": "D", "Spear": "E"},
  "hits at the edge of the group and is gone before the answer", "kill the wolf and the rider breaks bones", "double tracks, one deep, one light", "normal", "five or six", True)
b("Goblin shaman", "goblin shaman, shaman, shamans", (8, 25), "goblin", "mata subsolo", {"Fire Bolt": "E", "Hex of Fear": "D", "Bone Ward": "D"},
  "stays behind the others, picks the bravest enemy and makes him afraid", "his rattle; his own side fears him", "bones tied in odd numbers", "normal", "with a guard", True)
b("Hobgoblin", "hobgoblin, hobgoblins", (15, 30), "goblin", "mata subsolo estrada", {"Shield Wall": "D", "Brute Force": "D"},
  "drilled: shields lock, the second rank stabs low, nobody shouts", "without orders they hold and do not think", "boot prints in step", "normal", "a squad", True)
b("Bugbear", "bugbear, bugbears", (20, 35), "goblin", "mata subsolo", {"Ambush": "C", "Keen Nose": "D"},
  "strikes from arm's length in the dark, one blow, and drags the body away", "vain; hates being laughed at", "a wet-dog smell and no birds", "bruto", "alone", True)
b("Redcap", "redcap, redcaps", (20, 30), "goblin", "subsolo ruina montanha", {"Bloodlust": "C", "Iron Grip": "D"},
  "goes for ankles and groin with a hatchet, giggling, and gets faster as it gets redder", "must keep the cap wet: ignore the bait and it gets careless", "tiny iron boots at a run", "normal", "a gang of three", True)
b("Goblin King Skarnak", "Skarnak, goblin king", (38, 38), "goblin", "subsolo", {"Command": "B", "Brute Force": "C", "Paralyzing Touch": "C"},
  "lets lesser things die to learn how an enemy fights, then does the opposite", "pride: he answers insults in person", "drums that stop all at once", "apice", "a warren", True)

# ------------------------------------------------------------------ mortos-vivos e subterrâneo
b("Giant rat", "giant rat, giant rats, rat, rats", (1, 4), "fera", "subsolo cidade ruina campo", {"Disease Bite": "F"},
  "runs from one man and eats two sleeping ones", "fire and cats", "gnawed bones, all the same height", "enxame", "a dozen")
b("Skeleton", "skeleton, skeletons", (3, 6), "mortovivo", "subsolo ruina", {"Bone Body": "F"},
  "no fear, no haste, repeats its last battle blow for blow", "breaks to hammers; stabbing it is a waste of time", "a scrape, a pause, a scrape", "pequeno", "a rank of five")
b("Ghoul", "ghoul, ghouls", (8, 14), "mortovivo", "subsolo ruina cidade", {"Paralyzing Touch": "E", "Devour": "E"},
  "crawls low and fast, touches once, then starts eating while the victim is still awake", "daylight; it stops for fresher meat", "graves opened from below", "normal", "a few, never one")
b("Barrow King", "Barrow King", (14, 14), "mortovivo", "subsolo", {"Command Dead": "D", "Iron Grip": "D"},
  "rises slowly, offers a salute, and crushes wrists", "the crown's empty setting; he obeys oaths made to him", "frost on the inside of the door", "chefe", "his house guard")
b("Wight", "wight, wights, barrow-wight", (22, 30), "mortovivo", "subsolo ruina neve", {"Frost Touch": "D", "Hex of Fear": "D", "Life Sense": "D"},
  "knows where every warm thing is; closes doors", "burial goods given back", "breath smoking in summer", "normal")
b("Wraith", "wraith, wraiths", (35, 44), "espirito", "ruina subsolo corte", {"Spirit Body": "C", "Death Curse": "C", "Shriek": "C"},
  "asks a question; the wrong answer is any answer", "silver, dawn, its unfinished errand", "every candle leaning the same way", "normal")
b("Mimic", "mimic, mimics", (12, 25), "gosma", "subsolo ruina", {"Mimicry": "D", "Iron Grip": "D"},
  "waits years; the first bite takes the hand", "it breathes, very slowly", "a chest with no dust on it", "normal")
b("Cave crawler", "cave crawler, crawlers, blind crawler", (16, 22), "inseto", "subsolo", {"Shriek": "D", "Wall Crawl": "D"},
  "blind; screams to see, and the scream is what hurts", "silence, or a louder noise elsewhere", "scratches on the ceiling only", "normal", "three to six")
b("Gargoyle", "gargoyle, gargoyles", (26, 34), "construto", "ruina cidade corte montanha", {"Stone Skin": "C", "Flight": "D"},
  "drops like masonry, climbs, drops again", "hammers and bells; it must perch to rest", "one statue too many on the roof", "bruto", "a pair")
b("Minotaur", "minotaur, minotaurs", (32, 39), "gigante", "subsolo ruina", {"Charge": "C", "Brute Force": "C", "Tracking": "D"},
  "knows every corner and herds prey into the long corridor", "ropes, corners, a wounded pride", "hoof scrapes sharpened on stone", "bruto", "alone", True)

# ------------------------------------------------------------------ montanha, neve, deserto, gigantes
b("Orc", "orc, orcs, orc warrior", (10, 18), "humano", "montanha campo estrada", {"Brute Force": "E", "Thick Hide": "E"},
  "tests an enemy with one honest blow and laughs if it is answered", "honor: a challenge made aloud must be met", "songs, badly sung", "normal", "a war band", True)
b("Ogre", "ogre, ogres", (20, 28), "gigante", "montanha mata campo", {"Crushing Blow": "D", "Devour": "E"},
  "throws whatever is near, including people", "stupid, greedy, always hungry", "a door where a door should not be lying", "bruto", "alone or a couple")
b("Troll", "troll, trolls", (25, 32), "gigante", "montanha mata pantano", {"Regeneration": "C", "Brute Force": "D"},
  "does not defend itself; it trades wounds and heals", "fire and acid, and the bridge it is proud of", "a bridge with no moss on it", "bruto")
b("Ice wolf", "ice wolf, ice wolves, winter wolf", (18, 26), "fera", "neve montanha", {"Frost Touch": "D", "Pack Tactics": "D"},
  "drives travelers in circles until they sit down", "dry shelter and patience", "tracks that begin nowhere", "normal", "a white pack")
b("Yeti", "yeti, yetis", (28, 36), "gigante", "neve montanha", {"Maul": "C", "Camouflage": "C"},
  "takes the last of the line without a sound", "burning oil; it protects its young first", "one set of footprints fewer than people", "bruto")
b("Harpy", "harpy, harpies", (14, 22), "fera", "montanha mar ruina", {"Flight": "D", "Shriek": "E", "Charm": "E"},
  "drops people, not stones", "wind and nets", "singing with no words in it", "normal", "a flock", True)
b("Griffin", "griffin, griffins", (30, 36), "fera", "montanha campo", {"Flight": "C", "Keen Eyes": "C", "Maul": "C"},
  "takes horses first and kills only what hits back", "respects anyone who does not run", "a shadow crossing the road twice", "bruto")
b("Wyvern", "wyvern, wyverns", (35, 45), "escamoso", "montanha deserto", {"Poison Tail": "C", "Flight": "B"},
  "hovers out of reach and stings; lands only for the kill", "the wing joint", "sheep missing from the top pasture", "bruto")
b("Sand stalker", "sand stalker, sand stalkers, sand scorpion, giant scorpion", (18, 26), "inseto", "deserto", {"Sting": "D", "Dig": "D"},
  "feels footsteps, comes up under the heaviest", "standing on rock", "a dimple in the sand that follows", "normal")
b("Bandit", "bandit, bandits, highwayman, highwaymen, brigand, brigands, Red Hound, Red Hounds", (6, 16), "humano", "estrada mata campo", {"Ambush": "E", "Dirty Fighting": "E"},
  "talks first, counts swords, has two friends behind; kills if it is easier than tying knots", "wants money and tomorrow, in that order", "a cart across the road", "normal", "five to nine", True)
b("Red Hounds captain Varrick", "Varrick", (36, 36), "humano", "estrada mata", {"Dual Daggers": "C", "Command": "D", "Brute Force": "C"},
  "smiles, gives one chance, and means the second sentence", "he is tired of his own men", "a campfire far too well placed", "chefe", "his Hounds", True)

# ------------------------------------------------------------------ gente, cidade e corte
b("Cutthroat", "cutthroat, cutthroats, thug, thugs, footpad, mugger, muggers", (5, 14), "humano", "cidade", {"Sneak": "E", "Dirty Fighting": "E", "Pickpocket": "E"},
  "bumps a shoulder, apologizes, and the second man has the knife", "they expect screaming, not noise at the watch-house", "footsteps that stop when his do", "normal", "three", True)
b("Slaver", "slaver, slavers, slave catcher, slave catchers", (12, 24), "humano", "cidade mar estrada", {"Net Throw": "D", "Iron Grip": "E", "Poisoned Darts": "E"},
  "never damages goods: nets, saps, a wet cloth over the mouth", "they fear their buyer more than any sword", "someone being too friendly about where he sleeps", "normal", "four and a cart", True)
b("Town guard", "guardsman, guardsmen, town guards, watchmen, city watch, city guards", (8, 18), "humano", "cidade corte", {"Spear": "E", "Shield Wall": "E"},
  "surrounds, orders, clubs the knees; more come every minute", "paperwork, bribes, a superior's name", "whistles", "normal", "a patrol", True)
b("Mercenary", "mercenary, mercenaries, sellsword, sellswords", (18, 32), "humano", "cidade estrada campo corte", {"Swordsmanship": "D", "Shield Wall": "D"},
  "wastes nothing, fights in pairs, leaves when the price is wrong", "half pay in advance", "good boots", "normal", "a pair or a company", True)
b("Knight", "knight, knights, paladin, paladins", (30, 40), "humano", "corte cidade campo estrada", {"Swordsmanship": "C", "Shield Wall": "C", "Mounted Charge": "C"},
  "armor makes him slow to start and impossible to stop", "heat, mud, a public promise", "people making room", "bruto", "with squires", True)
b("Assassin", "assassin, assassins, hired killer", (28, 42), "humano", "cidade corte", {"Silent Step": "C", "Ambush": "C", "Poisoned Darts": "C", "Vanish": "C"},
  "has been in the room for an hour; one attempt, then gone, then another night", "works from a contract with rules in it", "a familiar servant with the wrong shoes", "normal", "alone")
b("Cultist", "cultist, cultists, fanatic, fanatics", (8, 20), "humano", "cidade ruina subsolo mata", {"Hex of Fear": "E", "Fire Bolt": "E"},
  "ordinary people who do not stop when they should be in pain", "each knows only one other", "someone kind asking for a birthday", "normal", "three or four", True)
b("Ashborn", "Ashborn", (20, 40), "demonio", "ruina subsolo cidade", {"Ember Skin": "C", "Burning Fist": "D"},
  "walks through what should stop it and apologizes", "cold water, and whoever they were before", "a warm doorknob", "bruto", "two", True)
b("Inquisitor", "inquisitor, inquisitors", (40, 49), "humano", "cidade corte estrada", {"Holy Chains": "B", "Smite": "B", "Appraisal": "B"},
  "asks quiet questions until the exits are closed", "law: a sworn witness slows them down", "a mirror carried face down", "normal", "with two brothers", True)
b("Battle mage", "battle mage, battlemage, war mage, hostile mage", (25, 45), "humano", "corte cidade ruina", {"Arcane Bolt": "C", "Bone Ward": "C", "Phase Step": "D"},
  "keeps the distance and breaks the ground instead of the man", "needs hands, breath and a clear line", "hair standing up", "normal", "with bodyguards", True)
b("Duelist", "duelist, duelists, duellist", (15, 35), "humano", "corte cidade", {"Swordsmanship": "D", "Phase Step": "E"},
  "bows, insults, and looks for one habit to punish", "an audience", "chalk on the soles", "normal", "alone, with friends watching")
b("Pit fighter", "pit fighter, pit fighters, gladiator, gladiators", (12, 30), "humano", "cidade corte", {"Brute Force": "D", "Iron Grip": "D", "Dirty Fighting": "D"},
  "plays to the crowd until he is hurt, then stops playing", "an old knee", "bets being taken", "bruto")

# ------------------------------------------------------------------ mar e costa
b("Giant crab", "giant crab, giant crabs, crabman, crabmen", (5, 12), "inseto", "mar", {"Hard Shell": "E", "Mandible Bite": "E"},
  "sideways, always toward the water, with someone's leg", "the eye stalks", "a beach with no gulls", "normal", "a colony")
b("Drowned one", "drowned one, drowned ones, drowned sailor, drowned sailors, the drowned", (8, 15), "mortovivo", "mar pantano", {"Grasping Hands": "E", "Swim": "E"},
  "holds on and walks back down", "cannot leave salt water for long; its own name", "wet footprints that only arrive", "normal", "a crew")
b("Shock eel", "shock eel, shock eels, giant eel", (10, 14), "escamoso", "mar pantano subsolo", {"Shock": "E", "Swim": "E"},
  "one touch, and then the water does the rest", "dry land", "dead fish floating belly up", "pequeno", "a few")
b("Pirate", "pirate, pirates, corsair, corsairs", (10, 22), "humano", "mar cidade", {"Dirty Fighting": "D", "Swordsmanship": "E"},
  "ropes, smoke and noise; they want the ship whole", "shares: insult the split and they argue", "a flag changed at the last minute", "normal", "a boarding party", True)
b("Brine Matriarch", "Brine Matriarch", (25, 25), "inseto", "mar subsolo", {"Hard Shell": "C", "Grasping Hands": "C"},
  "floods the cave before she shows herself", "the tide leaves her stranded twice a day", "salt growing on the walls like flowers", "chefe", "her brood")
b("Siren", "siren, sirens", (24, 34), "escamoso", "mar", {"Charm": "C", "Swim": "C", "Shriek": "D"},
  "sings what the listener misses most", "wax, or someone who has nothing to miss", "sailors smiling at an empty rock", "normal", "three voices", True)
b("Kraken", "kraken", (72, 72), "gigante", "mar", {"Grasping Hands": "S", "Swim": "S", "Terrifying Roar": "A"},
  "takes the rudder, then the masts, then waits", "it lets go of what burns", "the sea going flat", "apice")

# ------------------------------------------------------------------ ruínas do céu, demônios, coisas grandes
b("Sky-golem", "sky-golem, sky golem, sky-golems, golem, golems", (28, 32), "construto", "ruina", {"Stone Skin": "C", "Shock": "C", "Regeneration": "D"},
  "obeys an order nobody remembers; stops exactly at a line on the floor", "the word carved under its chin", "dust falling in rhythm", "bruto", "pairs at doors")
b("Imp", "imp, imps", (6, 14), "demonio", "ruina cidade corte", {"Fire Bolt": "F", "Glamour": "E", "Flight": "F"},
  "steals the important thing and offers to sell it back", "keeps every bargain exactly", "small burns on the ceiling", "pequeno", "one too many", False)
b("Lesser demon", "lesser demon, lesser demons, demon soldier, demon soldiers", (30, 42), "demonio", "ruina campo corte", {"Burning Fist": "C", "Brute Force": "C", "Hex of Fear": "C"},
  "fights like a professional and collects teeth", "blessed iron; contracts", "milk turning in the jug", "bruto", "a file of six", True)
b("Succubus", "succubus, incubus, succubi", (32, 45), "demonio", "cidade corte", {"Charm": "B", "Glamour": "C", "Blood Drain": "C"},
  "is never the most beautiful person in the room, only the one who listens", "being told the truth", "three people describing her differently", "normal", "alone", True)
b("Vampire", "vampire, vampires", (50, 60), "mortovivo", "corte ruina cidade", {"Blood Drain": "S", "Mist Form": "A", "Charm": "B"},
  "courteous; ends fights by being behind people", "sun, thresholds, vanity", "a house with no flies", "chefe", "with servants", True)
b("Basilisk", "basilisk, basilisks", (40, 47), "escamoso", "deserto montanha ruina", {"Petrifying Gaze": "B", "Poison Bite": "B"},
  "does not hurry; the garden of statues is its larder", "mirrors, roosters, fighting blind", "a statue with an expression", "bruto")
b("Manticore", "manticore, manticores", (38, 46), "fera", "montanha deserto", {"Poison Tail": "B", "Flight": "C", "Mimicry": "C"},
  "calls for help in a human voice", "greedy for praise", "a voice that uses the same three words", "bruto")
b("Hydra", "hydra, hydras", (44, 55), "escamoso", "pantano ruina", {"Regeneration": "A", "Poison Bite": "B"},
  "every head has its own opinion", "fire on the stumps", "a lake without frogs", "chefe")
b("The Hanged Oak", "Hanged Oak", (46, 46), "planta", "mata", {"Root Grasp": "C", "Strangling Branches": "A", "Sap Drain": "C", "Seed of Thorns": "C"},
  "feels every step in its clearing; keeps the living as long as it can", "an amber knot deep in the trunk", "a valley without birds", "apice", "", True)
b("Treant", "treant, treants, walking tree", (30, 40), "planta", "mata", {"Root Grasp": "C", "Stone Skin": "D"},
  "slow to anger and slower to forget", "fire, axes, a good argument", "a path that has moved", "bruto")
b("The Ghost Stag", "Ghost Stag", (58, 58), "espirito", "mata", {"Spirit Body": "B", "Forest Ward": "B", "Moonlight Lance": "S"},
  "lets the forest fight first and looks sad about it", "it will not harm the innocent", "flowers opening at the wrong hour", "apice")
b("The Butcher", "Tobias Grell, the Butcher", (48, 48), "humano", "mata", {"Gluttony": "B", "Devour": "A", "Ambush": "B", "Tracking": "B"},
  "talks the whole time, gently, about what it will be used for", "he always keeps his word", "a small tower of bones", "apice", "", True)
b("Glitched beast", "glitched beast, glitched monster, glitched creature, red window, red status window", (15, 45), "construto", "mata ruina subsolo campo", {"Phase Step": "C", "Mimicry": "D"},
  "repeats the same second twice, then does something no animal does", "it cannot follow anyone who does the unexpected", "a sound that arrives before its cause", "bruto")
b("Bone Duchess Morvaine", "Morvaine", (92, 92), "mortovivo", "corte ruina", {"Command Dead": "S", "Death Curse": "S", "Bone Ward": "S"},
  "a hostess; her guests get up when they are killed", "a collector's greed", "good perfume over something else", "apice", "an army", True)
b("Gorrath the Ruinous", "Gorrath", (95, 95), "gigante", "campo corte", {"Brute Force": "S", "Thunderclap": "S", "Iron Skin": "S"},
  "gives every opponent one free blow", "his word", "soldiers putting down their weapons", "apice", "a legion")
b("Dragon", "dragon, dragons, drake, drakes", (75, 95), "escamoso", "montanha deserto ruina", {"Fire Breath": "S", "Scale Armor": "S", "Flight": "S", "Hex of Fear": "A"},
  "conversation first; it is older than the kingdom and bored", "its hoard, its name, the scale it lost", "a warm wind from a cold cave", "apice")

# ------------------------------------------------------------------ mar, neve e deserto dos primeiros níveis
b("Rag gull", "rag gull, rag gulls", (3, 7), "fera", "mar", {"Flight": "F", "Leap": "F"},
  "goes for eyes and bright buttons, always from the sun", "bread; loud noise", "a sailor wearing a bucket", "enxame", "a flock")
b("Snow lynx", "snow lynx, snow lynxes", (6, 12), "fera", "neve montanha", {"Silent Step": "E", "Leap": "E"},
  "follows for a day before it decides", "it hates being looked at", "a second line of tracks inside your own", "normal")
b("Rime hound", "rime hound, rime hounds", (10, 16), "fera", "neve", {"Frost Touch": "E", "Pack Tactics": "E"},
  "they breathe on the ground until nobody can run", "salt; they cannot stop on ice either", "frost on the inside of the tent", "normal", "five or six", False)
b("Dust adder", "dust adder, dust adders", (4, 9), "escamoso", "deserto", {"Venom Bite": "E", "Camouflage": "F"},
  "one strike, then it leaves and lets the heat finish", "vibration makes it hide", "a rope where nobody dropped one", "pequeno")
b("Tomb scarab", "tomb scarab, tomb scarabs, scarab swarm", (8, 14), "inseto", "deserto ruina", {"Swarm Tactics": "E", "Hard Carapace": "E"},
  "pours like water out of a wall and only wants what bleeds", "lamp oil", "sand that trickles upward", "enxame", "thousands")

# ------------------------------------------------------------------ rank A e acima: o fim da estrada também tem dentes
b("Old wyrm-spawn", "wyrm-spawn, wyrmspawn", (50, 58), "escamoso", "montanha deserto", {"Fire Breath": "A", "Scale Armor": "A"},
  "young, vain and learning; plays with whatever fights back", "it copies the last thing that hurt it", "melted snow in the shape of a sleeper", "bruto", "two from one nest")
b("Storm roc", "storm roc, storm rocs", (50, 60), "fera", "montanha mar neve", {"Thunderclap": "A", "Flight": "A"},
  "drops what it catches from very high, then eats at leisure", "grounded, it is slow and frightened", "every horse lying down at once", "bruto", "a pair")
b("Abyssal knight", "abyssal knight, abyssal knights", (50, 62), "demonio", "campo corte ruina subsolo", {"Swordsmanship": "A", "Shadow Bolt": "B", "Iron Skin": "A"},
  "salutes, then uses every dirty trick a war has", "it is bound to answer its own true name", "crows walking instead of flying", "bruto", "a file of four", True)
b("High inquisitor", "high inquisitor, high inquisitors", (50, 58), "humano", "cidade corte estrada", {"Holy Chains": "A", "Smite": "A", "Appraisal": "B"},
  "arrives with paperwork, chains first and questions later", "is never alone and never trusts the others", "a street with every shutter closed", "normal", "with ten men", True)
b("Master assassin", "master assassin, master assassins", (50, 60), "humano", "cidade corte", {"Shadow Bolt": "A", "Silent Step": "A", "Poisoned Darts": "A"},
  "has been in the room for an hour", "will not do it for free, or twice", "a servant nobody hired", "normal", "alone")
b("Elder treant", "elder treant, elder treants", (50, 62), "planta", "mata", {"Root Grasp": "A", "Stone Skin": "A", "Regeneration": "B"},
  "moves the whole grove instead of itself", "the oldest root, which it never moves", "birdsong from a season ago", "bruto")
b("Drowned leviathan", "leviathan, leviathans", (60, 78), "mortovivo", "mar", {"Devour": "S", "Regeneration": "A", "Shriek": "A"},
  "the sea goes flat, then it goes up", "it still has the harpoon that killed it", "fish jumping onto the deck", "bruto")
b("Void stalker", "void stalker, void stalkers", (60, 75), "construto", "ruina subsolo mata campo", {"Phase Step": "S", "Mimicry": "A", "Devour": "A"},
  "takes the place of somebody in the party and waits", "it does not know what was said before it came", "one person too many at the fire", "bruto", "alone", True)
b("Frost giant", "frost giant, frost giants", (52, 66), "gigante", "neve montanha", {"Brute Force": "A", "Frost Touch": "A", "Crushing Blow": "A"},
  "throws the landscape", "honors a wager, always", "a hill that was not there yesterday", "bruto", "a family")
b("Glass djinn", "glass djinn, djinn, djinns", (60, 80), "espirito", "deserto ruina", {"Glamour": "S", "Gust": "S", "Mist Form": "A"},
  "grants the fight exactly as it was asked for", "words; it must keep to the letter", "a table laid for guests in open sand", "bruto", "alone", True)
b("Plague bishop", "plague bishop, plague bishops", (54, 68), "mortovivo", "corte cidade ruina subsolo", {"Death Curse": "A", "Disease Bite": "A", "Command Dead": "A"},
  "blesses the wounded and they get up on the wrong side", "the bell it carries, never rung", "bread that rots in the hand", "normal", "with a congregation")
b("Bog mother", "bog mother", (55, 70), "gosma", "pantano", {"Bog Breath": "A", "Mimicry": "A", "Regeneration": "A"},
  "calls with the voice of whoever drowned last", "dry ground", "hands under the lily pads, all left", "bruto")
b("Archmage of the wars", "war archmage, war archmages", (55, 72), "humano", "corte ruina cidade campo", {"Arcane Bolt": "S", "Thunderclap": "A", "Shield Wall": "A"},
  "fights from far away and hates to repeat a spell", "arrogance, and close quarters", "maps going blank", "normal", "with apprentices", True)
b("Oathless king", "oathless king, oathless kings", (90, 98), "mortovivo", "ruina subsolo", {"Swordsmanship": "S", "Command": "S", "Bone Ward": "S"},
  "asks for one reason to stand aside, and listens", "the name of the one he betrayed", "torches bowing", "chefe", "his whole guard, still loyal", True)
b("Star-eater", "star-eater, star eater", (95, 110), "demonio", "ruina deserto mar neve", {"Devour": "S+", "Phase Step": "S", "Terrifying Roar": "S"},
  "takes light first, then sound, then names", "it can be fed something worse than itself", "a constellation missing", "apice")
b("Angel of the Codex", "angel of the codex, codex angel", (100, 115), "construto", "corte ruina campo", {"Smite": "S+", "Holy Chains": "S", "Flight": "S"},
  "corrects, does not fight; what it touches was never there", "it cannot act on what the System has not recorded", "status windows closing by themselves", "apice", "", True)

# ------------------------------------------------------------------ os da mente (24/12): cada um dá uma ou duas artes; juntas, viram a Mind Sovereign
b("Sorrow finch", "sorrow finch, sorrow finches", (1, 3), "fera", "mata campo", {"Emotion Sense": "F"},
  "harmless; it sings the mood of whoever stands under its tree, and flies off when that mood is about it", "a calm hand and a crumb", "a bird singing something you were trying not to feel", "enxame", "three or four to a tree")
b("Thought louse", "thought louse, thought lice", (1, 2), "inseto", "mata cidade ruina subsolo", {"Thought Reading": "F"},
  "sits in the hair and repeats, in a voice like a pin, the last thing its host thought", "smoke, a comb, cold water", "a whisper behind the ear that knows your name", "enxame", "a dozen on one head")
b("Flinch deer", "flinch deer", (2, 5), "fera", "mata campo", {"Intent Sense": "F"},
  "runs before the hunter has decided; kicks backwards at the exact moment", "someone who means it no harm until the last step; a rope laid the day before", "a herd that leaves the clearing for no reason", "pequeno", "alone or with a fawn")
b("Dull tortoise", "dull tortoise, dull tortoises", (2, 5), "escamoso", "mata campo pantano", {"Mind Ward": "F"},
  "draws in its head, and every thought sent at it comes back empty; owls and foxes that hunt with the mind walk around it", "it is only slow: turned on its back it waits", "a lantern owl staring, and a tortoise that goes on eating", "pequeno", "alone")
b("Still heron", "still heron, still herons", (8, 12), "fera", "mata pantano campo", {"Mind Ward": "E", "Intent Sense": "E"},
  "stands for a day inside one thought; nothing gets in, and the beak moves a breath before you do", "it looks at one thing at a time: two people, two sides", "a grey bird that does not turn its head, although it knows", "normal", "alone")
b("Quarrel jay", "quarrel jay, quarrel jays", (3, 6), "fera", "mata campo cidade", {"Stir Emotion": "F"},
  "sits above a camp and makes friends quarrel, then eats what they drop", "it feeds on answers: silence starves it", "two people raising their voices over a spoon, and a bird tilting its head", "pequeno", "a pair")
b("Grave snail", "grave snail, grave snails", (1, 3), "escamoso", "mata pantano ruina subsolo", {"Corruption Resistance": "F"},
  "eats the grey off dead wood and stays white", "salt, and a boot", "a clean white trail across something rotten", "enxame", "a handful")
b("Cinder wren", "cinder wren, cinder wrens", (1, 3), "fera", "mata campo cidade ruina", {"Fire Resistance": "F"},
  "harmless; it nests in chimneys and burned stumps and bathes in live coals", "a cold night without a fire", "a small bird walking on embers", "enxame", "five or six to a chimney")
b("Thunder grouse", "thunder grouse", (2, 5), "fera", "mata campo montanha", {"Lightning Resistance": "F"},
  "in a storm it climbs to the top of the tallest tree and waits, proud", "dry weather makes it sleepy", "a bird with its feathers on end under a clear sky", "pequeno", "alone")
b("Blindfold bat", "blindfold bat, blindfold bats", (3, 6), "fera", "subsolo mata ruina", {"Mind Sense": "F"},
  "no eyes and no ears: it flies around minds, not around walls, and drops on whoever sleeps", "it cannot find what is thinking of nothing", "bats that swerve around you and hit the tree", "pequeno", "a dozen under one branch")
b("Liar's magpie", "liar's magpie, liar's magpies, liars magpie", (3, 6), "fera", "campo cidade mata", {"Truth Sense": "F", "Suggestion": "F"},
  "cannot be cheated with an empty hand; drops a thought instead of a stone: leave the ring on the sill", "shiny things it has been honestly given", "people patting their pockets under a tree", "pequeno", "a pair")
b("Migraine toad", "migraine toad, migraine toads", (3, 7), "escamoso", "pantano mata", {"Mind Spike": "F"},
  "croaks once and every nose nearby bleeds; waits for the second one to fall into the water", "it must fill its throat first; mud in the ears does not help", "a red drop on a white flower", "pequeno", "one to a pond")
b("Lantern owl", "lantern owl, lantern owls", (5, 9), "fera", "mata ruina", {"Hypnosis": "F", "Lull": "F"},
  "its eyes turn slowly in opposite directions; whoever looks sits down, and it takes its time", "a mirror; looking at its feet", "a rabbit sitting still in the open, watching a branch", "pequeno", "alone")
b("Whisper moss hare", "whisper hare, whisper hares", (2, 4), "fera", "mata campo pantano", {"Mind Link": "F"},
  "a warren of them moves like one animal: what one sees, all of them know", "a cage, far from the others; it goes quiet and lets itself be held", "forty hares turning their heads together", "enxame", "a warren")
b("Mirage fox", "mirage fox, mirage foxes", (8, 13), "fera", "mata neve campo", {"Phantasm": "E", "Suggestion": "E"},
  "shows a path where the ravine is, a cub where its teeth are, and lets the prey do the work", "it cannot fake a smell; follow the nose, not the eyes", "your own footprints, ahead of you", "normal", "alone or a pair")
b("Nerve eel", "nerve eel, nerve eels", (9, 14), "escamoso", "pantano mar subsolo", {"Sense Twist": "E"},
  "touches once, and from then on the water feels like knives, or like nothing", "it is blind out of the water; salt", "a fisherman who does not notice he has cut his hand", "normal", "a few under the same bank")
b("Gloom imp", "gloom imp, gloom imps", (11, 16), "demonio", "ruina cidade corte", {"Stir Emotion": "E", "Phantasm": "E"},
  "sits where two people are talking and turns a small resentment until one of them picks up a knife", "laughter; being named aloud", "a house where everybody has stopped speaking to everybody", "pequeno", "one to a household")
b("Hedge hypnotist", "hedge hypnotist, hedge hypnotists, street hypnotist", (13, 18), "humano", "estrada cidade campo", {"Hypnosis": "E", "Memory Touch": "E"},
  "swings a coin, asks for the purse politely and leaves people sure they were never robbed", "noise, pain, and people who cannot sit still", "travelers who all lost the same hour", "normal", "one, with a partner in the crowd", True)
b("Night mare", "night mare, night mares, nightmare horse", (22, 29), "espirito", "campo mata ruina neve", {"Mental Torment": "D", "Lull": "D"},
  "stands over the camp, puts it to sleep and feeds on what the sleepers see; a waking man gets the hooves and his worst day together", "iron shoes laid across the door; someone who has already forgiven himself", "a whole camp that wakes with grey hair", "bruto", "alone, on moonless nights")
b("Puppeteer cap", "puppeteer cap, puppeteer caps, puppet cap", (21, 27), "planta", "subsolo mata", {"Domination": "D"},
  "grows behind the ears of deer, wolves and men and walks them to where it wants to seed; the host fights, the cap waits", "cut the threads at the neck; fire", "a wolf that walks upright a few steps too long", "normal", "three or four hosts")
b("Confessor", "confessor, confessors, truth-finder, truth-finders", (27, 35), "humano", "cidade corte estrada", {"Truth Sense": "C", "Mind Spike": "D", "Mind Ward": "C"},
  "asks one question at a time and hits the mind, not the body, when the answer tastes wrong", "a truth said out of order; pity", "a village that answers before being asked", "normal", "one, with two armed brothers", True)
b("Veiled sphinx", "veiled sphinx, veiled sphinxes, sphinx", (40, 48), "fera", "deserto ruina montanha", {"Thought Reading": "B", "Truth Sense": "B", "Memory Touch": "B"},
  "knows the answer before it asks the riddle; what it wants is to watch somebody look for it, and whoever lies leaves without his name", "a question it has never heard", "a caravan sitting in a circle, trying to remember where it was going", "bruto", "alone")
b("Thought-eater", "thought-eater, thought-eaters, thought eater, thought eaters", (52, 59), "demonio", "subsolo ruina corte", {"Domination": "A", "Mind Break": "A", "Mind Spike": "A"},
  "never fights: its servants do, smiling; when it is alone it opens a mind the way one opens a letter", "it is weak in the hands and terrified of anything that does not think", "a town where everybody uses the same words", "bruto", "a household of emptied people")
b("Crownless king", "crownless king, crownless kings", (64, 74), "espirito", "ruina corte", {"Mind Break": "S", "Mental Torment": "S", "Domination": "S", "Mind Ward": "S"},
  "a will that outlived its body and its kingdom; it puts itself on whoever kneels, and everybody kneels", "it cannot order somebody who knows its true name", "a throne room swept clean, with fresh footprints of forty people walking in step", "apice", "a court of the obedient")


# ------------------------------------------------------------------ os que não se deixam ver (25/12): dos pequenos, que ensinam o F e o E, aos que ninguém viu e contou
b("Trackless stoat", "trackless stoat, trackless stoats", (1, 3), "fera", "mata campo neve", {"Hide Tracks": "F"},
  "runs in circles through fresh snow and leaves it fresh", "greedy: comes back to the same blood", "a dead hen, and not one print around it", "pequeno", "alone")
b("Leaf-tail", "leaf-tail, leaf-tails, leaf-tail gecko, leaf-tail geckos", (1, 3), "escamoso", "mata", {"Camouflage": "F"},
  "does not fight: it is a leaf, and then it is a leaf on the next tree", "its eyes shine when a light is near", "one leaf that hangs against the wind", "enxame", "five or six on one trunk")
b("Hush owl", "hush owl, hush owls", (3, 6), "fera", "mata ruina", {"Muffle": "F", "Night Vision": "F"},
  "takes the sound away first, then the eyes; he will not hear his own shout", "helpless in full light", "the brook is still running and cannot be heard", "pequeno", "alone or a pair")
b("Ink newt", "ink newt, ink newts", (2, 4), "escamoso", "pantano mata subsolo", {"Vanish": "F"},
  "spits a black cloud, in water or in air, and is somewhere else when it clears", "it always goes left", "black drops on dry stones", "enxame", "three or four")
b("Pane moth", "pane moth, pane moths, windowpane moth, windowpane moths", (3, 5), "inseto", "mata ruina", {"Invisibility": "F", "Flight": "F"},
  "clear as a windowpane; it lands on bare skin and drinks", "smoke, dust and flour show where it is", "a shimmer over the flowers and a small cold weight on the neck", "pequeno", "a few")
b("Slip weasel", "slip weasel, slip weasels", (2, 5), "fera", "mata campo subsolo", {"Slip Free": "F"},
  "goes through a closed hand like soap, up the sleeve, and bites on the way", "it cannot resist a hole; dig one and wait", "an empty snare, still tied", "pequeno", "alone")
b("Overlooked dog", "overlooked dog, overlooked dogs", (4, 7), "fera", "estrada campo mata cidade", {"Faint Presence": "F"},
  "a brown dog that has been walking with him for an hour; nobody can say since when, and the food is gone", "it does not hide its shadow", "someone has to count the party twice", "normal", "alone")
b("Flicker jay", "flicker jay, flicker jays", (3, 6), "fera", "mata campo montanha", {"Afterimage": "F", "Flight": "F"},
  "leaves itself sitting on the branch while it is already at his eyes", "the real one has a voice", "a bird that does not move when a stone goes through it", "pequeno", "two, or one twice")
b("Needle shrike", "needle shrike, needle shrikes, butcherbird, butcherbirds", (5, 8), "fera", "mata campo", {"Vital Point": "F", "Flight": "E"},
  "weighs nothing and needs one thorn; it studies the neck for a long time", "it will not strike at something that looks back at it", "mice hung on a thorn bush, all pierced in the same place", "pequeno", "alone")
b("Liar cuckoo", "liar cuckoo, liar cuckoos", (4, 7), "fera", "mata campo", {"Status Veil": "F", "Mimicry": "F"},
  "its window says Wren, Lv 1, and larger birds bring it food; when he reaches for it, it is not a wren", "it cannot count: ask it anything twice", "a nest far too large for what sits in it", "pequeno", "alone")
b("Stick stalker", "stick stalker, stick stalkers", (6, 10), "inseto", "mata", {"Camouflage": "E", "Ambush": "E"},
  "a dead sapling with too many elbows; stands by the path for days, and folds", "slow once it has missed; fire", "a tree that was not there this morning", "normal", "alone, or a small wood of them")
b("Shade cat", "shade cat, shade cats", (8, 12), "fera", "mata ruina cidade", {"Shadow Meld": "E", "Silent Step": "E"},
  "is the darkest part of any shadow; plays with what it has caught, and lets it nearly get away", "in noon light, or between two lamps, it has nowhere to go in", "a shadow that stays when the cloud has passed", "normal", "alone")
b("Hangman bug", "hangman bug, hangman bugs, assassin bug, assassin bugs", (11, 16), "inseto", "mata subsolo ruina", {"Assassinate": "E", "Camouflage": "E"},
  "wears the dry skins of those it has emptied; one stab under the jaw, and then it waits politely", "if the stab misses it has nothing else and knows it", "a heap of husks that breathes", "normal", "alone")
b("Poacher", "poacher, poachers", (8, 14), "humano", "mata campo estrada", {"Hide Tracks": "E", "Sneak Attack": "E", "Trap Making": "E"},
  "has followed him since the brook; an arrow from behind, a snare where he will jump", "he is not paid enough to die, and his fingers are cold", "a snare set for something the height of a man", "normal", "a pair", True)
b("Cutpurse", "cutpurse, cutpurses", (5, 10), "humano", "cidade estrada", {"Pickpocket": "E", "Vanish": "F"},
  "does not want a fight: a bump, an apology, a handful of ash in the eyes and nobody there", "runs to the same two places when frightened", "someone small keeps being just behind him", "pequeno", "two, or a street of them")
b("Grey guest", "grey guest, grey guests", (14, 20), "espirito", "cidade estrada ruina corte", {"Faint Presence": "D", "Status Veil": "E"},
  "has a room at the inn, a place at the table, and no name in the book; whoever shares a bench with it loses an hour, then a day", "it must answer when it is greeted by name, and it will tell him its name if he asks kindly", "one plate too many, eaten clean", "normal", "alone")
b("Twin lynx", "twin lynx, twin lynxes", (16, 22), "fera", "montanha neve mata", {"Afterimage": "D", "Leap": "D"},
  "there are two, and one of them is a second old", "only one of them leaves tracks", "a growl that arrives from both sides", "normal", "alone")
b("Cell ghost", "cell ghost, cell ghosts", (20, 28), "espirito", "subsolo ruina corte", {"Slip Free": "D", "Phase Step": "D"},
  "escaped from this place a hundred years ago and has not noticed; pulls others through the bars after it, not all of them at once", "show it an open door", "shackles that are shut and warm", "normal", "alone")
b("Anatomist", "anatomist, anatomists, resurrection man, resurrection men", (24, 32), "humano", "cidade ruina", {"Vital Point": "C", "Sneak Attack": "C"},
  "talks about the heart while he looks for it; one thin knife, very clean", "he will not spoil a rare specimen, and says so", "a cart with straw in it, waiting outside a sickroom", "normal", "with one assistant", True)
b("Snow walker", "snow walker, snow walkers", (30, 38), "humano", "neve montanha mata", {"Hide Tracks": "C", "Faint Presence": "C", "Tracking": "C"},
  "has been beside the party since the pass, in white furs; cuts the last rope, takes the last man", "keeps count of those who spare him", "one set of footprints fewer than there are people", "normal", "three, who never speak", True)
b("Mirror dancer", "mirror dancer, mirror dancers", (36, 44), "demonio", "corte cidade", {"Afterimage": "B", "Slip Free": "C", "Glamour": "C"},
  "dances with him, and with him, and with him; the knife is held by the one who is not smiling", "all of them breathe at the same time, except one", "more reflections than mirrors", "normal", "alone, in company")
b("Night knife", "night knife, night knives", (16, 24), "humano", "cidade corte estrada", {"Sneak Attack": "D", "Shadow Meld": "D", "Vanish": "E"},
  "steps out of the dark part of a doorway, does it once, and does not stay to see", "cannot bear to be recognized", "a lamp that has gone out and is still warm", "normal", "alone, with a lookout")
b("Shadow panther", "shadow panther, shadow panthers", (22, 28), "fera", "mata ruina montanha", {"Shadow Step": "D", "Sneak Attack": "D"},
  "goes into the shadow of one tree and comes out of the shadow of the man", "it needs a shadow to arrive in: put out the fire, or stand against the light", "the horses look at his feet", "bruto", "alone")
b("Unseen stalker", "unseen stalker, unseen stalkers", (30, 38), "fera", "mata ruina montanha neve", {"Invisibility": "C", "Muffle": "C", "Keen Nose": "D"},
  "walks beside its prey for days, near enough to touch; it takes the last in the line, and then the last in the line", "rain, snow and ash draw its outline", "his footprints, and next to them, filling with water, others", "bruto", "alone")
b("Faceless assassin", "faceless assassin, faceless assassins", (44, 52), "humano", "corte cidade", {"Assassinate": "B", "Status Veil": "B", "Invisibility": "B", "Slip Free": "C"},
  "has worked in the house for a year, is liked, and has already poured the wine", "keeps one true thing about each face, and it is always the same thing", "nobody can describe the new footman", "normal", "alone")
b("The Noon Shadow", "Noon Shadow", (66, 66), "espirito", "mata ruina campo", {"Shadow Meld": "S", "Shadow Step": "S", "Assassinate": "A"},
  "lies on the grass at midday where nothing stands that could throw it; whoever steps on it is not in any place afterwards", "it can only be hurt when the sun is straight above", "birds that will not cross a clearing", "apice", "")

# ------------------------------------------------------------------ os renascidos (SPOILERS): a Unique Skill de cada um passa para quem o matar (singulares.py)
_RARO = "its Unique Skill shows as ??? to Appraisal; "
def renascido(nome, chaves, lv, skills, luta, fraco, sinal, corpo="humano", so="", bando="alone"):
    b(nome, chaves, (lv, lv), corpo, "", skills, _RARO + luta, fraco, sinal, "chefe", bando, so=so, pessoa=True)


renascido("Noemi Quintero", "Noemi Quintero, Noemi", 58, {"Overlooked": "A", "Vital Point": "A", "Slip Free": "B"},
  "he has to keep looking at her: whenever he blinks, turns or doubts, the fight has not begun yet and somebody is bleeding", "she apologizes under her breath before each blow", "one cup more than there are guests")
renascido("Old Patience", "Old Patience", 62, {"Nine Moves": "S", "Hard Carapace": "A", "Life Sense": "A"},
  "large as a chapel, pale, blind, never in a hurry; whatever he does, it has already put a leg there", "it always accepts a sacrifice; and it would rather talk", "knocking in the rock: four, a pause, five", corpo="inseto")
renascido("Wanjiru Kamau", "Wanjiru, Wanjiru Kamau", 55, {"Cadence": "A", "Terrifying Roar": "B"},
  "she does not strike anybody: she drums, and everyone around her does, together", "the drum; and she would be glad if someone broke it", "forty horses breathing in at once", bando="whoever can hear her")
renascido("Piotr Zielinski", "Piotr, Piotr Zielinski", 54, {"Graft": "A", "Iron Grip": "B", "Regeneration": "B"},
  "kindly, in an apron; the garden defends him, and pieces of it used to be people who are fond of him", "he cannot leave a wound untreated, not even {{user}}'s", "a fox with a bird's foot, quite healthy")
renascido("Vivian Cho", "Vivian, Vivian Cho, Lady Seven", 47, {"Borrowed Luck": "B", "Pickpocket": "B"},
  "stands still and lets things happen to him: a beam, a bee, a bowstring", "she has to have touched him once; she is afraid of anything that is really random", "everybody at her table is winning")
renascido("Davi Moura", "Davi, Davi Moura", 60, {"Ten Seconds": "S", "Dirty Fighting": "A", "Leap": "B"},
  "has seen this blow already, and the next; every wound he takes has not happened", "his nose bleeds each time, and he is tired; what kills him has to take longer than ten seconds", "a man who says 'bless you' before the sneeze")
renascido("Kestrel", "Kestrel, Mei Lin", 63, {"Infinite Arsenal": "S", "Leap": "A"},
  "the air around her is full of steel; each weapon is there for one blow", "she shows off, and hums before she commits", "four bars of a song from Earth")
renascido("Lucas Moreau", "Lucas Moreau", 52, {"Aegis": "A", "Shield Wall": "B"},
  "stands in front of somebody and does not move", "he will leave a fight to pull a stranger out of a fire", "a pale curve in the air, like breath on glass")
renascido("Dorian Ash", "Dorian Ash", 70, {"Calamity Flame": "S", "Phase Step": "A"},
  "black fire, short sentences; he burns the skill first and the man after", "his own hands burn too, each time", "windows going dark, one by one")
renascido("Saint Elara", "Saint Elara", 31, {"Miracle": "C", "Heal": "C"},
  "does not fight; forty people do it for her, and she heals whichever of them falls", "she is so tired", "the smell of lilies over something else", bando="her guards")
renascido("Cassius Vire", "Cassius Vire", 22, {"Binding Contract": "D", "Dirty Fighting": "D"},
  "does not fight; six men who have signed do, and he reads to them from a small book", "he keeps his own word, always, to the letter", "a clause read aloud twice", bando="six bodyguards")

# ---- os que vieram antes dos treze (SPOILERS; regioes/antigos.py)
renascido("Owain Hallard", "Owain Hallard, Owen Hallard, Hallard, Good Knight, Ser Owain", 57, {"Dinner Bell": "A", "Swordsmanship": "A", "Mounted Charge": "B"},
  "fights like a man on a statue, sword high, back to the crowd; when it goes badly he rings, and the woods begin to move", "they are not tame, and he is made of meat like anybody", "every dog in the valley sitting up at once")
renascido("Jonah Reck", "Jonah Reck, Jonah, Reck", 81, {"Headcount": "S", "Vital Point": "A", "Silent Step": "A", "Assassinate": "A"},
  "walks up, says 'excuse me', and touches people once each; he does not hurry, and is not angry", "he likes to talk to anybody from Earth, and will put it off for a good conversation, a game or a bet", "two numbers in chalk on a door")
renascido("Dagny Holm", "Dagny Holm, Dagny", 49, {"Threshold": "B", "Heal": "D"},
  "nobody can be hurt under her roof, neither she nor he; she takes the weapon out of his hand and gives him a bowl", "she only has to be on the wrong side of her own door", "a lamp in a window, and nine names on the lintel")
renascido("Conrad Haas", "Conrad Haas, Magistrate Haas, Haas", 66, {"Verdict": "S", "Truth Sense": "A", "Command": "B"},
  "remains seated; he asks a question, and whoever has done it falls by himself", "it needs a sentence, spoken to the end, and he has to believe it; he listens to evidence, always", "a covered looking-glass", bando="a clerk with shaking hands")
renascido("Julian Averill", "Julian Averill, Lord Averill, Barnaby Fitch", 61, {"Next of Kin": "S", "Mimicry": "A", "Swordsmanship": "B"},
  "a stage duel, quite lethal, with remarks to the gallery; he has died eight times and does not mind it much", "he cannot resist an exit; and he goes to the nearest of his blood, wherever that is", "somebody buttering his bread on the wrong side")
renascido("Benno Achterberg", "Benno Achterberg, Uncle Benno, Benno", 38, {"Homesick": "C", "Dirty Fighting": "D"},
  "does not fight; he cries, and holds on to {{user}}'s sleeve until the others arrive", "he would rather be stopped", "a smell of home cooking where there cannot be one")
renascido("Gil Pereira", "Gil Pereira, Gil the baker", 23, {"Good as New": "D"},
  "does not fight; he takes off his gloves, holds out both hands and begs him to stay where he is", "everything", "a loaf still steaming after a week")
renascido("Ursula Brandt", "Ursula Brandt, Sister Ursula, Sunday Sister", 44, {"Clean Cut": "B", "Vital Point": "B"},
  "brisk, bare-armed, one stroke at a time; what she touches comes off, and does not hurt", "she is afraid of nothing, and so she does not duck", "a shelf on which something is laughing")
renascido("Casper Rosander", "Casper Rosander, Casper, Rosander", 59, {"Encore": "A", "Resonance": "B"},
  "plays; and each time {{user}} has nearly reached him, the evening begins again and he is at the door", "his fingers, and any honest word about the music", "wax a foot deep under new candles", bando="a hundred and twelve guests, who only want to dance")
renascido("Amos Tillery", "Amos Tillery, Brother Amos, Amos", 53, {"Unburden": "A", "Lull": "A", "Emotion Sense": "A"},
  "asks what the matter is, and the reason for the fight goes out of one's head", "whoever keeps a pebble in his shoe; and he is full to the brim", "six hundred people smiling in the rain", bando="anybody who has had tea with him")
renascido("Teodora Lupu", "Teodora Lupu, Teodora, Standing Queen", 68, {"Fealty": "S", "Brute Force": "S", "Shield Wall": "A"},
  "stands, and hits like eleven thousand; for each wound he gives her somebody sits down in Upright", "she knows their names, and will stop before he does", "a stone with two hollows worn into it")
renascido("Rupert Stroud", "Rupert Stroud, Mr. Stroud, Stroud", 55, {"Fair Game": "A", "Archery": "A", "Tracking": "A"},
  "gives an hour's start, and means it; then the whistle, the beaters and very good shooting", "he will not break his own rules, not even to save his life", "a green lawn", bando="six guests and their beaters")
renascido("Ingrid Solheim", "Ingrid Solheim, Ingrid, Night Nurse, Solheim", 84, {"Last Wishes": "S", "Heal": "A", "Lull": "S", "Life Sense": "S"},
  "does not raise her voice; she has four other people's gifts and uses each as gently as its owner did; at the end she sits down beside him", "she never takes a hand that is not given", "a small clock, stopped at ten past four")

# ------------------------------------------------------------------ para os testes: python3 bestiario.py
if __name__ == "__main__":
    import skills
    faltam = sorted({n for x in BICHOS for n in x["skills"] if n not in skills.SKILLS})
    from poder import RANKS, NIVEL_MIN
    rank = lambda lv: [r for r in RANKS if lv >= NIVEL_MIN[r]][-1]
    altas = [(x["nome"], x["lv"], n, r) for x in BICHOS for n, r in x["skills"].items() if RANKS.index(r) > RANKS.index(rank(x["lv"][1])) + 1]
    print(len(BICHOS), "bichos; skills que faltam na tabela:", faltam or "nenhuma", "; skill 2 ranks acima do bicho:", altas or "nenhuma")
    from collections import Counter
    print(Counter(o for x in BICHOS for o in x["onde"]), Counter(x["corpo"] for x in BICHOS))
    ch = Counter(c.lower() for x in BICHOS for c in x["chaves"]); print("chaves repetidas:", [c for c, n in ch.items() if n > 1] or "nenhuma")


# ------------------------------------------------------------------ os que percebem antes (26/12): de onde saem os sentidos
b("Vein bat", "vein bat, vein bats", (3, 6), "fera", "mata subsolo ruina", {"Thermal Vision": "F", "Blood Drain": "F"},
  "lands far away and walks the last steps on its elbows, toward the warmest skin", "mud or a wet cloak over the skin: it goes looking for somebody warmer", "a sleeping cow with a thin red line on its neck", "pequeno", "three or four")
b("Ember boa", "ember boa, ember boas, boa", (14, 20), "escamoso", "mata subsolo ruina", {"Thermal Vision": "D", "Iron Grip": "D"},
  "hangs above a path that warm things use, drops, and lets the prey breathe out", "it holds on to the warmest body: throw it a burning cloak and it embraces that", "a branch that is too thick, and dry in the rain", "bruto", "alone")
b("Ash python", "ash python, ash pythons, python", (28, 36), "escamoso", "montanha subsolo deserto ruina", {"Thermal Vision": "C", "Iron Grip": "C", "Ember Skin": "D"},
  "sees through walls who is asleep, and comes through the floor", "cold water makes it slow and stupid", "a warm stone where no sun has been", "bruto", "alone")
b("Quake mole", "quake mole, quake moles", (5, 9), "fera", "mata campo subsolo", {"Seismic Sense": "E", "Dig": "E"},
  "comes up under whoever walks heavily, takes a boot or a foot, goes down again", "stand still, or throw stones: it bites where the ground shakes; blind in the open", "a line of fresh earth that turns toward him", "pequeno", "a pair")
b("Trapdoor spider", "trapdoor spider, trapdoor spiders", (10, 15), "inseto", "mata subsolo deserto", {"Seismic Sense": "D", "Ambush": "D"},
  "one lid, one leap, one pull; it never follows", "step on the lid; it will not come out for what does not walk", "a round place where no leaf lies", "normal", "alone, with others all around")
b("Deep listener", "deep listener, deep listeners", (30, 38), "demonio", "subsolo ruina", {"Seismic Sense": "B", "Echo Sight": "C"},
  "keeps an ear the size of a door against the rock and knows every step of the floor", "a great noise far away: it cannot help going", "somebody breathes in when he stops walking", "bruto", "alone")
b("Watch hind", "watch hind, watch hinds", (3, 6), "fera", "mata campo", {"Danger Sense": "F", "Wind Step": "F"},
  "harmless, and already looking at whoever thought of killing it; one bark and the whole forest knows", "it does not fear what does not mean harm: pass by, sit down, wait", "a deer that stares at exactly the right bush", "pequeno", "a few")
b("Nine-winter wolf", "nine-winter wolf, nine-winter wolves", (13, 18), "fera", "mata neve montanha", {"Danger Sense": "D", "Keen Nose": "D"},
  "outlived every trap; circles, tests, leaves, and comes back at the hour he is tired", "old pride: it will not let a wounded rival walk away", "his own snares, sprung and piled in a neat heap", "normal", "alone")
b("Luck cat", "luck cat, luck cats", (6, 10), "fera", "cidade ruina mata", {"Sixth Sense": "E", "Light Step": "E"},
  "is never where the stone lands; scratches the eyes and sits down to wash", "it is curious about a string, a feather, a small closed box", "a cat asleep on the only dry step of the street", "pequeno", "alone")
b("Blink lynx", "blink lynx, blink lynxes", (17, 23), "fera", "mata montanha neve", {"Sixth Sense": "D", "Maul": "D"},
  "moves aside before the blow is thought, and lets the enemy tire himself", "attack without choosing where: chance is the one thing it cannot foresee", "tracks that step around a trap nobody has set yet", "normal", "alone")
b("Mana moth", "mana moth, mana moths", (4, 7), "inseto", "mata ruina subsolo", {"Mana Sight": "E"},
  "drinks from whoever has the most mana and grows bright with it", "an empty man does not exist for it; a glowing skill in the other hand draws it away", "a blue light that follows spells", "pequeno", "a slow cloud")
b("Rune hound", "rune hound, rune hounds", (16, 23), "fera", "ruina subsolo cidade", {"Mana Sight": "D", "Tracking": "D"},
  "bred by mages to find what was hidden from them; follows a spell like a scent, bites the hand that casts", "it was trained: a calm order in an old tongue makes it sit for a moment", "dogs with writing shaved into the fur", "normal", "two on one chain")
b("Thorn shrike", "thorn shrike, thorn shrikes, shrike, shrikes", (5, 9), "fera", "mata campo", {"Flaw Sight": "E", "Flight": "E"},
  "picks the eye, the wrist, the loose buckle; hangs what it kills on thorns", "it comes back for what it has already chosen: guard that spot and wait", "mice and one finger, neatly spiked on a hawthorn", "pequeno", "a pair")
b("Duel mantis", "duel mantis, duel mantises, mantis, mantises", (15, 21), "inseto", "mata campo", {"Flaw Sight": "D", "Ambush": "D"},
  "bows its head, sways, and waits for the one mistake", "it answers only what moves: a thrown cloak wastes its blow, and it needs a breath to fold the arms again", "a dead knight with one small hole in him", "normal", "alone")
b("Whisker rat", "whisker rat, whisker rats", (2, 5), "fera", "cidade subsolo ruina", {"Whisker Sense": "F", "Silent Step": "F"},
  "fights only in the dark, and in the dark it is never touched", "a bellows, a fan, a shout: moving air blinds it", "a candle that leans the wrong way", "pequeno", "four or five")
b("Blind cricket", "blind cricket, blind crickets, cave cricket, cave crickets", (7, 11), "inseto", "subsolo ruina", {"Whisker Sense": "E", "Leap": "E"},
  "feels a hand coming through the air and is somewhere else; lands on faces", "still air and a slow hand", "feelers as long as reins, coming out of a crack", "pequeno", "a dozen on the ceiling")
b("Dish-eared fox", "dish-eared fox, dish-eared foxes", (3, 6), "fera", "mata campo deserto", {"Sharp Ears": "F", "Dig": "F"},
  "hears a purse being opened two fields away; steals and does not fight unless it is cornered", "a loud noise near those ears knocks it down", "a fox sitting with its head on one side, listening to the ground", "pequeno", "a pair")
b("Bog eel", "bog eel, bog eels", (6, 10), "fera", "pantano mar", {"Static Sense": "E", "Shock": "E"},
  "knows every leg in the water; touches one of them, once", "dry land, or a copper pan thrown in as a decoy", "frogs floating on their backs", "normal", "two or three in one pool")
b("Hinge rat", "hinge rat, hinge rats", (4, 8), "fera", "cidade ruina subsolo", {"Door Sense": "F", "Lockpick": "F"},
  "lives inside walls and opens them; bites fingers that feel for a latch", "cheese is a legend: it wants keys", "a door that was locked last night", "pequeno", "a family")
b("Pawn imp", "pawn imp, pawn imps", (9, 13), "demonio", "cidade ruina estrada", {"Appraisal": "E", "Pickpocket": "E"},
  "tells everybody the price of what they carry, takes the best of it and runs along the gutters", "it cannot leave a thing of real value lying on the ground", "a small voice says a number", "pequeno", "alone or with a rival")
b("The Hundred-Eyed", "Hundred-Eyed, the Hundred-Eyed", (56, 56), "demonio", "ruina subsolo", {"Sixth Sense": "S", "Danger Sense": "A", "Mana Sight": "A", "Thermal Vision": "A"},
  "a shepherd of nothing, eyes to the soles of its feet; has already seen this fight and is a little sorry; closes fifty eyes and kills with the other fifty open", "music: it has not slept in a thousand years, and it wants to", "sheep skulls set in rows, all facing the road", "chefe", "alone", trofeu="unsleeping eye")


# ------------------------------------------------------------------ os que se refazem (27/12): a escada da Regeneration, um degrau por rank. O que os detém está no regenera.js
b("Ribbon worm", "ribbon worm, ribbon worms", (6, 10), "gosma", "pantano mata subsolo", {"Regeneration": "E", "Slime Split": "F"},
  "flat, red, as long as a man; wraps a leg and drinks; cut in two, both halves turn round and come back", "salt and fire; dried out in the sun it is a strip of leather", "a red ribbon on a wet stone, moving both ways", "pequeno", "two, or soon two")
b("Mend hound", "mend hound, mend hounds", (13, 17), "fera", "mata ruina campo", {"Regeneration": "D", "Maul": "E"},
  "lets itself be hit to get its teeth in; its broken legs set themselves with a click between one leap and the next", "a wound that something keeps open: a barb, a wire, a burn; it wastes its strength trying to close it", "clicking in the dark, like knuckles", "normal", "a pair that takes turns being hurt")
b("Scab bear", "scab bear, scab bears", (18, 23), "fera", "mata montanha", {"Regeneration": "D", "Thick Hide": "D", "Maul": "D"},
  "armored in its own old wounds; every cut becomes another plate, and it charges with its eyes shut", "acid and corruption go under the scabs; cold makes them crack, and it is raw beneath", "brown flakes as large as a hand on the bark of the pines", "bruto", "alone")
b("Skinless stag", "skinless stag, skinless stags", (21, 27), "fera", "mata campo", {"Regeneration": "C", "Horn Charge": "D"},
  "somebody flayed it once and it walked away; the skin comes back every day and every day it scrapes it off; it charges whoever wears leather", "fire; salt; it cannot bear to be touched, and it never turns its back to its own old hide", "a wet hide hung on a bush, still warm", "bruto", "alone")
b("Troll matron", "troll matron, troll matrons, troll mother", (35, 39), "gigante", "montanha mata", {"Regeneration": "B", "Brute Force": "C", "Devour": "C"},
  "older than the bridge; eats while she fights, her own dead arm if there is nothing else, and it has grown back before she swallows", "fire on a fresh stump; keep food away from her: hungry, she heals half as fast", "a bridge with a rocking chair under it", "chefe", "with two grown sons who fear her", trofeu="beating heart")
b("Gibbet ogre", "gibbet ogre, gibbet ogres", (38, 43), "gigante", "estrada montanha campo", {"Regeneration": "B", "Crushing Blow": "B", "Iron Grip": "C"},
  "it has been hanged nine times and wears the ropes; it swings the gallows beam like a club and takes a sword in the belly as a chance to grab the arm", "corruption and black fire; the neck has never healed straight, and it cannot look up", "a gallows with the beam torn out", "bruto", "alone")
# ------------------------------------------------------------------ de onde saem os ataques (27/12): fogo, gelo, raio, vento, pedra, sangue e corrupção, à altura de quem está começando
b("Coal badger", "coal badger, coal badgers", (8, 12), "fera", "mata campo subsolo", {"Searing Edge": "E", "Dig": "E"},
  "backs into its hole and fights from there, with claws that glow like nails in a forge", "rain and mud: its claws go black and it hides them; smoke brings it out", "a burrow with a warm, black mouth", "normal", "a pair")
b("Bellows toad", "bellows toad, bellows toads", (9, 13), "escamoso", "pantano mata subsolo", {"Fire Breath": "E", "Leap": "E"},
  "swells for three breaths, and then the reeds are on fire; hops backwards while it fills up again", "a blow to the full throat, and it goes off inside", "reeds burned in the shape of a fan", "normal", "two or three, far apart")
b("Rime heron", "rime heron, rime herons", (10, 14), "fera", "pantano neve mata", {"Ice Spear": "E", "Frost Touch": "F"},
  "stands on one leg in water that has frozen around it, and throws what it breaks off", "it needs water at its feet; on dry ground it is a bird with a bad temper", "a ring of ice in a summer pond", "normal", "alone")
b("White otter", "white otter, white otters", (8, 12), "fera", "pantano mata neve", {"Frost Breath": "E", "Swim": "E"},
  "plays, until you are standing on the ice it made; then it breathes on your legs", "warm things frighten it; it will not leave the bank where its fish are", "a slide of ice down a green bank", "normal", "a family, laughing")
b("Storm marten", "storm marten, storm martens", (10, 14), "fera", "mata montanha", {"Chain Lightning": "E", "Leap": "D"},
  "runs in the treetops with its fur on end, and jumps on the one who carries iron", "drop the iron and let it jump at that; wet fur bites itself", "hair standing up on both arms, and no cloud", "normal", "a pair")
b("Razor swift", "razor swift, razor swifts", (7, 11), "fera", "campo mata montanha", {"Wind Blade": "E", "Flight": "E"},
  "passes once, high, and a breath later the cut arrives", "nets, thread and trees: it cannot turn in a narrow place", "leaves falling in halves", "pequeno", "four, in a line")
b("Boulder mole", "boulder mole, boulder moles", (9, 13), "fera", "mata campo subsolo montanha", {"Stone Spikes": "E", "Dig": "D"},
  "never comes up: the ground does it for him", "wood, water and roofs: it has nothing to push there; it hates drums", "a row of stones standing on end, like teeth", "normal", "alone")
b("Lancet bat", "lancet bat, lancet bats", (9, 13), "fera", "mata subsolo ruina", {"Blood Burst": "E", "Blood Drain": "E"},
  "one small bite that nobody feels, then it hangs upside down and calls, and the bite opens like a flower", "a wound that is bound, burned or salted does not answer it", "sheep asleep on red grass", "normal", "three")
b("Blight crow", "blight crow, blight crows", (8, 12), "fera", "mata campo ruina", {"Blight Touch": "E", "Keen Eyes": "E"},
  "waits, pecks once, waits again: it eats what has already gone grey", "it never leaves carrion half eaten; living wood and running water turn it aside", "one branch dead on a green tree", "normal", "five, silent")
b("Withered dryad", "withered dryad, withered dryads", (17, 22), "planta", "mata ruina", {"Corruption Spear": "D", "Root Grasp": "E"},
  "she guarded a tree and the tree died; now she guards the dying, and spreads it so as not to be alone", "fire; or the last green bud, somewhere behind her, which she would die for", "a ring of grey grass, walked bare from the inside", "normal", "alone")
b("Grave mantis", "grave mantis, grave mantises", (13, 17), "inseto", "mata ruina campo", {"Unmending Cut": "E", "Camouflage": "E"},
  "prays among the headstones, cuts once, and follows at a distance for as long as it takes", "it never cuts twice in the same fight; break the left arm, that is the one", "bandages on the path, all of them red", "normal", "alone")
b("Rot saint", "rot saint, rot saints", (30, 36), "mortovivo", "ruina subsolo", {"Corruption Spear": "C", "Blight Touch": "C", "Command Dead": "D"},
  "a hermit who asked to be spared from death and was answered by the wrong thing; blesses with both hands", "holy light, bells, and its own name on a grave", "candles of grey wax, lit, in a place with no door", "bruto", "with those who came to pray")

# ------------------------------------------------------------------ bichinhos comuns
# Não lutam, nunca são sorteados como inimigo e soltos no texto não contam ("a crow caws" é só um corvo).
# Servem para quem rouba skill: matar um rato do campo rende o passo dele, sempre no rank F.
def miudo(nome, chaves, skill, onde, corpo="fera"):
    b(nome, chaves, (1, 1), corpo, onde, {skill: "F"}, porte="enxame"); BICHOS[-1]["miudo"] = True


miudo("Field mouse", "mouse, mice, field mice, vole, shrew", "Silent Step", "campo cidade subsolo mata estrada")
miudo("Squirrel", "squirrel, squirrels, chipmunk", "Light Step", "mata")
miudo("Hare", "hare, hares, rabbit, rabbits", "Leap", "campo mata estrada neve")
miudo("Crow", "crow, crows, raven, ravens, magpie, jay", "Keen Eyes", "campo cidade mata estrada montanha")
miudo("Sparrow", "sparrow, sparrows, finch, thrush", "Light Body", "cidade campo mata corte")
miudo("Frog", "frog, frogs, toad, toads", "Swim", "pantano mata")
miudo("Trout", "trout, carp, minnow, minnows, perch, fish", "Water Breath", "mar pantano mata")
miudo("Snail", "snail, snails, tortoise, turtle", "Hard Shell", "mata cidade pantano")
miudo("Earthworm", "worm, worms, earthworms, grub, grubs", "Life Sense", "campo mata subsolo", "inseto")
miudo("Moth", "moth, moths, butterfly, butterflies", "Camouflage", "mata cidade campo", "inseto")
miudo("Cricket", "cricket, crickets, grasshopper, grasshoppers, cicada", "Echo Call", "campo mata", "inseto")
miudo("Wasp", "wasp, wasps, bee, bees, bumblebee", "Sting", "mata campo cidade", "inseto")
miudo("Mosquito", "mosquitoes, gnat, gnats, horsefly, housefly, leech, leeches, tick", "Blood Drain", "pantano mata mar", "inseto")
miudo("Lizard", "lizards, gecko, geckos, newt, salamander", "Wall Crawl", "deserto montanha ruina mata", "escamoso")
miudo("Hedgehog", "hedgehogs, porcupine", "Thorn Skin", "mata campo")
miudo("Mole", "moles, badger, badgers", "Dig", "campo mata subsolo")
miudo("Bat", "bats", "Echo Sight", "subsolo ruina cidade mata")
miudo("Owl", "owls", "Night Vision", "mata ruina")
miudo("Weasel", "weasels, stoat, ferret, marten", "Ambush", "mata campo neve")
miudo("Fox", "foxes", "Keen Nose", "mata campo neve estrada")
miudo("Snake", "snakes, adder, grass snake", "Venom Bite", "mata campo deserto ruina", "escamoso")
miudo("Deer", "doe, fawn, roe deer", "Wind Step", "mata campo")
miudo("Hen", "hens, chicken, chickens, rooster, goose, duck", "Shriek", "cidade campo")
miudo("Goat", "goats, sheep, lamb", "Charge", "campo montanha")
miudo("Pig", "pigs, piglet, hog", "Thick Hide", "campo cidade")
miudo("Skink", "skink, skinks, slow worm, blindworm", "Slip Free", "mata campo ruina deserto", "escamoso")
miudo("Cuttlefish", "cuttlefish, small squid", "Vanish", "mar")
miudo("Crab", "crabs, crayfish", "Iron Grip", "mar")
miudo("Pigeon", "pigeon, pigeons, dove, doves", "Compass Sense", "cidade campo corte estrada mata")
miudo("Slug", "slug, slugs", "Poison Taste", "mata cidade pantano ruina")
miudo("Catfish", "catfish, barbel", "Whisker Sense", "pantano mar")
miudo("Donkey", "donkey, donkeys, mule, mules", "Sharp Ears", "estrada campo cidade")

# ------------------------------------------------------------------ quem vive de uma coisa aguenta essa coisa
# O bicho de fogo resiste ao fogo, a cobra ao veneno, quem mexe com mentes à mente: um rank abaixo do ataque dele. É mais comum do que o próprio ataque.
# Gente aprende truque, não couro: humano e personagem com nome ficam de fora. Um bicho tem no máximo uma resistência destas.
def resistencias(SKILLS):   # o gerar_estado.py chama, depois de juntar os bichos das regiões
    import re
    RANKS = ["F", "E", "D", "C", "B", "A", "S", "S+"]
    MENTE = {n for n, x in SKILLS.items() if "Mind Sovereign" in x["funde"]}
    DE = [("Fire Resistance", "rfire", r"\b(?:Fire|Flame|Ember|Cinder|Burn\w*|Sear\w*|Blister|Heat Drink|Lava|Magma)\b"), ("Frost Resistance", "rcold", r"\b(?:Frost|Ice|Icy|Cold|Winter)\b"), ("Lightning Resistance", "rshock", r"\b(?:Shock|Lightning|Thunder\w*)\b"),
          ("Acid Resistance", "racid", r"\b(?:Acid|Formic|Rot Venom)\b"), ("Poison Resistance", "rpoison", r"\b(?:Poison|Venom|Toxi\w*|Plague|Paraly\w*)\b"), ("Corruption Resistance", "rblight", r"\b(?:Blight|Corruption|Unmending|Wither\w*)\b"), ("Mind Ward", "rmind", None)]
    for x in BICHOS:
        if x["corpo"] == "humano" or x.get("p") or x.get("miudo"): continue
        for nome, arte, re_ in DE:
            tem = [(RANKS.index(r), n) for n, r in x["skills"].items() if (n in MENTE if re_ is None else re.search(re_, n))]
            if not tem: continue
            if not any(arte in SKILLS.get(n, {}).get("resiste", []) for n in x["skills"]): x["skills"][nome] = RANKS[max(0, max(tem)[0] - 1)]
            break
