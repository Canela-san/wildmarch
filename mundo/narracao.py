# Baralhos que o código sorteia SEM REPETIR, para o modelo não contar toda luta e toda pessoa do mesmo jeito.
# Pode acrescentar cartas à vontade: só a carta sorteada entra na memória do modelo.

# Por onde contar a luta
ANGULOS = [
    "tell it in short, breathless sentences with no comparisons",
    "tell it through sound first: what is heard before it is seen",
    "let the terrain decide it: a root, a slope, water, a low branch",
    "let something go stupidly wrong with a plan or a weapon, and be answered on the spot",
    "stay on hands and feet, weight and balance; no speeches",
    "begin after the first blow has already landed and catch up",
    "show the enemy thinking: it tries something, sees it fail, changes",
    "one long tense wait, then everything over in three sentences",
    "make it ugly and clumsy: two frightened bodies who both want to live",
    "let the companion's fight matter as much as {{user}}'s, and cross the two",
    "use distance: the fight moves twenty paces and ends somewhere else",
    "let the light be the problem: sun in the eyes, smoke, dusk, one torch",
    "show the cost in small things: a torn boot, a lost knife, shaking fingers",
    "let the enemy nearly win by doing something clever",
    "break the rhythm once with a moment of absurd calm",
    "let smell and heat lead, not sight",
]

# Como cada tipo de corpo morre. Cru e específico, sem repetir.
MORTES = {
    "inseto": ["the shell splits along the seam and the inside comes out in one piece", "it goes on walking for a while without its head", "legs fold inward one at a time, like a hand closing",
               "pale fluid under pressure; it whistles", "it is cut in two, and for a while each half goes on crawling its own way", "the joint gives before the armor does, and then everything does", "it dries and stills in a pose of prayer"],
    "fera": ["it runs thirty steps already dead", "hot blood on cold ground, steaming; the eye keeps looking for a while", "the throat opens and the growl becomes a wet breath", "ribs give under the weight and it coughs red foam",
             "its guts slide out and it treads on them, surprised", "it lies down as if tired, and is gone", "the spine goes and only the front half still wants to fight"],
    "goblin": ["the blade goes in under the jaw and the giggle stops halfway", "it tries to hold its belly closed and looks offended", "a skull against a stone, twice, until the second sound is different", "it drags itself toward the others, who do not wait",
               "an arm comes off at the elbow and it stares at the place", "it begs in three broken words, then bites", "it bleeds out laughing, then not laughing"],
    "humano": ["he says a name nobody here knows", "the wound is small; it takes far too long", "teeth on the ground, a hand still opening and closing", "he sits down against a tree to rest and does not get up", "steel grates on bone and has to be worked loose",
               "he tries to put something back where it was", "blood in the lungs: he drowns on dry land, looking at {{user}}", "he apologizes to somebody"],
    "mortovivo": ["it comes apart in the order it was put together", "the head goes on staring from the floor, patient", "something that was holding it lets go, with relief", "old dust, old cloth, one clean ring", "it keeps attacking with whatever is still attached"],
    "espirito": ["the cold leaves the room all at once", "it says thank you, or something like it", "the light thins until it was never there", "it turns to look at something behind {{user}} and goes to it"],
    "planta": ["sap runs like an opened vein and smells of vinegar", "roots let go of what they were holding, and there are several", "it falls for a long time, and the birds come back", "the wood screams along the grain"],
    "gosma": ["the core cracks like an egg and the rest forgets its shape", "it spreads, thins, and becomes a stain", "half-eaten things tumble out of it, one of them a boot"],
    "gigante": ["it goes to its knees, and even so it is taller", "the fall breaks trees; the breathing goes on for minutes", "it does not understand, and asks something in its own language", "the neck takes four blows, and the fourth is mercy", "it dies annoyed"],
    "construto": ["it finishes the order it was given, then stops for good", "stone cracks along an old repair", "a light goes out behind the face", "it falls in pieces that go on twitching toward the door"],
    "escamoso": ["the tail goes on fighting after the rest has given up", "scales scatter like coins", "the jaws lock on the last thing they caught", "the blood is almost black and burns where it touches"],
    "demonio": ["it laughs, and the wound glows at the edges", "ash from the inside out, the smile last", "it tells {{user}} one true thing before it goes", "the body is somebody ordinary again: a baker, a clerk, with ink on the fingers"],
}

# O dado: o que acontece nesta resposta, decidido pelo código e não pelo modelo
DADO = {
    "luta": {
        "otimo": ["{{user}}'s move works better than planned and opens something: a weak point, a panic, a way to end it.", "The enemy misreads {{user}} completely, for one breath. It is enough for one big thing.",
                  "It works cleanly, and somebody or something saw it."],
        "bom": ["{{user}} gains ground, but the enemy learns from it.", "It works, and costs something small: breath, a weapon's edge, time.", "The blow lands. So does a scratch, a bruise, a bad step.",
                "{{user}} gets what he wanted, not where he wanted it."],
        "misto": ["Both are hit. {{user}} gets part of what he wanted and pays for it with blood.", "The attack lands but leaves {{user}} open, and the enemy uses it.", "It half works: the enemy is hurt, angrier, and closer.",
                  "To make it work {{user}} has to give something up: position, a weapon, the element of surprise."],
        "ruim": ["It fails, and it hurts. The enemy takes the initiative and presses.", "{{user}} misjudges it: a trick skill, a second enemy, bad ground. He is hit hard and driven back.",
                 "The enemy was waiting for exactly that. Pain, and then a worse position than before.", "Something gives at the worst moment: the weapon, the footing, the nerve of whoever was helping."],
    },
    "furtivo": {
        "otimo": ["Unseen, and {{user}} also learns something he was not meant to see."], "bom": ["Unseen, but only just; something was left behind or moved."],
        "misto": ["{{user}} gets through, and someone is now looking for whoever did it.", "He must choose: be seen, or leave without all of it."],
        "ruim": ["Seen. By the worst possible person, who does not shout, but remembers.", "A sound, a dog, a loose board. They are coming, and the way in is closed."],
    },
    "fuga": {
        "otimo": ["{{user}} is gone before it understands that it has lost him, and it searches the wrong place, noisily.", "One turn, one gap, one breath held, and the hunt goes by an arm's length away.",
                  "He gets clear, and from where he stops he sees something that he would not have found otherwise."],
        "bom": ["{{user}} gets away, with burning lungs and one thing less in his pockets or on his skin.", "It follows for longer than he likes, then the sounds fall behind.", "The way out was not a way: a drop, a thorn hedge, cold water. It serves."],
        "misto": ["He breaks loose and it costs him blood; it is still coming, not in a hurry.", "Out of its reach, into a place with one exit.", "He loses it for a minute. It does not lose him: it goes round."],
        "ruim": ["It was faster, or it knew the ground. The way is closed, and his back was turned.", "A root, a wall, a door that opens inward.", "It lets him run, and is waiting where he arrives."],
    },
    "conversa": {
        "otimo": ["They are won over for a reason of their own, which {{user}} does not know yet."], "bom": ["They agree, with a condition or a question that shows what they want."],
        "misto": ["They give half and lie about the other half; one detail does not fit.", "They agree too easily."],
        "ruim": ["They are offended, afraid or amused, and somebody else will hear about it.", "They say yes and mean no."],
    },
    "arriscado": {
        "otimo": ["It works, and looks easy."], "bom": ["It works with a scare on the way."], "misto": ["It works, and something is lost, broken or noticed."],
        "ruim": ["It goes wrong in a way that makes the next minutes harder: a fall, a closed way, a lost item, a noise."],
    },
}

# Ferimentos que ficam alguns dias quando um golpe só tira muito HP
FERIDAS = ["Cracked ribs", "Deep gash in the arm", "Torn thigh", "Concussion", "Broken fingers", "Burned shoulder", "Bitten hand", "Dislocated shoulder", "Bleeding side"]

# Gente nova: o código sorteia uma carta por pessoa, e ela vale para sempre
QUER = ["to be owed a favor", "to get out of this town before spring", "one honest conversation", "money for a debt that is not theirs", "to be forgiven by someone who is dead", "to prove an older sibling wrong", "a quiet life, and will do ugly things for it",
        "to find out who has been writing to them", "to sell something they are ashamed of", "to be asked about their work, just once", "revenge, politely, on a schedule", "to keep a promise nobody else remembers", "to sleep through one night",
        "to be seen with somebody dangerous", "to protect a person who does not deserve it", "a witness", "to be somebody else's hero", "to win an old argument"]
ESCONDE = ["cannot read and covers it with jokes", "was there when it happened and said nothing", "is feeding someone in the cellar", "has already sold this information once today", "is ill and has told no one", "is married, twice", "used to do this for the other side",
           "is not from where they say", "took something from a dead man", "recognized {{user}} and pretends otherwise", "is paid to notice newcomers", "believes they are cursed and may be right", "has a child nobody knows about", "is terrified of water",
           "gave the wrong directions on purpose", "has lost the key to something important", "talks to a brother who died"]
JEITO = ["answers questions with prices", "laughs a second too late", "tidies whatever is in reach", "never sits with a door behind them", "corrects small facts", "apologizes to objects", "is kind in a hurry", "stands too close and does not notice", "eats while talking bad news",
         "remembers everybody's mother's name", "goes very polite when angry", "asks for things to be repeated", "tells the same story with a different ending", "whittles, and never finishes anything", "compliments only competence",
         "speaks of themselves as already old", "keeps count of something under their breath", "blushes at nothing and lies without blinking"]
FALA = ["short sentences, no adjectives", "long polite sentences that go nowhere", "proverbs that do not quite fit", "dry, half under the breath", "very literal", "trade slang", "questions instead of statements", "unfinished sentences", "blunt to the point of comedy", "careful, as if someone were writing it down"]
NOMES = {
    "f": ["Berrit", "Hedda Rusk", "Tamsel", "Oda Finch", "Wilmot Crane", "Jessamy", "Marl", "Ysra Dunn", "Corriveau", "Annick", "Petra Holloway", "Sunniva", "Dorrit Lamb", "Quill", "Ebba", "Imke Sorrow", "Nessa Tarn", "Gunnhild", "Prudence Ley", "Zofie"],
    "m": ["Osk", "Harl Benning", "Dewin", "Corbel", "Matthis Roe", "Ansgar", "Little Piet", "Jorun Vask", "Edric Mole", "Fenwick Tull", "Sander", "Ruk", "Ambrose Kite", "Lubin", "Haldor Snee", "Teodor", "Crispin Wray", "Yannic", "Bertil", "Old Marrow"],
}
# Intenção com o jogador, em 100: honesta, interesseira, vende se pagarem bem, quer o mal dele desde o começo
INTENCAO = [(56, "means {{user}} no harm"), (24, "is using {{user}} for something and would rather not say what"),
            (12, "likes {{user}} and will still sell him for the right price"), (8, "is setting {{user}} up, patiently, and is good at seeming harmless")]
SINAL_TRAICAO = ["asks once too often where he sleeps", "knows a thing he never told them", "does not drink from the same jug", "has already packed", "someone across the room looks away at the same moment they do",
                 "refuses payment", "steers him off the main street, chatting", "is never surprised"]
TRAICAO = {
    "cidade": ["something in the cup; he wakes with his wrists tied, on a cart that is already moving", "the back door opens and the two men behind it know his name", "his purse, his weapon and his boots are gone, and whoever took them is already telling the watch a story about him",
               "the cup was only a cup; the question was the trap, and by morning somebody who pays for news knows exactly where he sleeps", "a debt has been signed in his name, with two witnesses and a man with a ledger who wants the first payment tonight",
               "he wakes in a room he never rented, his own knife on the floor beside a dead man, and boots on the stairs"],
    "mata": ["he wakes with a knife at his throat and strangers going through his pack", "the path they chose ends in a net", "they are gone at dawn with everything that mattered, and they left the fire burning high, for something to see"],
    "mar": ["the hatch closes above him and the ship changes course", "he is sold to the other captain before breakfast"],
    "subsolo": ["the rope is pulled up", "the door behind him is barred from the other side, and somebody says sorry through it"],
}
# Dormir sem cuidado em lugar perigoso
NOITE = ["something was in the camp while he slept; it took one thing, and moved another", "he wakes because the insects have stopped", "footprints go around his bedroll three times", "a hand over his mouth: get up, quietly, now", "the fire is out and somebody is sitting where it was",
         "rain, cold and a fever starting", "teeth on his boot, already pulling"]
# Quem foi levado: o relógio anda em dias e ninguém espera pelo jogador
LEVADO = ["alive, hurt, and listening for him; the trail is still fresh", "alive and changed: beaten, starved, marked in a way that will show for life; the trail is cold and asking around costs money or blood",
          "almost past saving: whoever comes back will not be the same person, will flinch at his voice, and may never forgive the days it took", "gone: a body, a grave or a name on a bill of sale. It is over, and everybody who knew them asks {{user}} where he was"]

# Criatura inventada na hora: sozinho, o modelo repete a mesma fórmula (três em três foram "alguma-coisa Skulker" de quatro patas finas).
# Uma linha de cada lista sorteada dá um ponto de partida diferente; o resto é com ele. Escreva o que se vê, sem poesia: ele leva ao pé da letra.
CRIATURA = {
    "corpo": ["low and wide, like a door that crawls", "a bird taller than a man that cannot fly", "a long body with no legs and a mouth at both ends", "the size of a cat, and there are nine of them", "a shell as big as a cart, with something soft living inside", "three legs, one of them much stronger",
              "a deer from behind, and not from the front", "thin as a rake and twice as tall as a man", "a swarm that keeps the shape of one animal", "fat, slow and hairless, with very small eyes", "a lean hound's body with hands", "flat as a hide on the ground until somebody steps near", "a tree stump that opens", "a toad as large as a bull",
              "a snake wrapped in river stones it has glued to itself", "a crab that wears a skull", "something like a horse, with plates instead of skin", "a bat that walks on its wings"],
    "vida": ["it digs pits and waits under a lid of leaves", "it follows wounded animals for days", "it steals bright things and lines its nest with them", "it hunts only in rain", "it guards a tree that feeds it", "it drives prey toward its young", "it eats bones and leaves the meat", "it sleeps in rivers and hunts on land", "it copies the smell of whatever it last ate",
             "it fights only when its road is crossed", "it keeps prey alive for later", "it is afraid of one common thing, and shows it", "it hunts in pairs: one is seen, one is not", "it tastes the air for blood", "it lives in the dead bodies of bigger beasts", "it marks its borders with teeth pushed into bark"],
    "sinal": ["bark scraped off at the height of his chest", "a circle where nothing grows", "warm stones on a cold path", "bird nests, all empty, all on the ground", "a smell of vinegar", "small bones sorted by size", "the same track, going both ways", "wet marks on dry rock", "threads of hair tied to the branches", "a hum he feels in his teeth",
              "flies that hang in one place", "a dead fox without a wound", "leaves turned over, pale side up", "fresh claw marks above old ones"],
}

# Expressões gastas de modelo de linguagem: o gerador fica proibido de escrevê-las (não ocupam memória)
GASTAS = """Clue found
Skulker
skulker
generator
flashlight
tin can
gasoline
diesel
electricity
electrical
plastic
asphalt
rusted machinery
old machinery
hold its breath
holds its breath
holding its breath
hold their breath
You are no longer just
you are no longer just
The line between
the line between
like a coiled spring
a puzzle of
a testament to
boiling pot of
the calm before
has only just begun
is only the beginning
is just beginning
are just beginning
only just beginning
hasn't even begun
has not even begun
Kael
Miles away, 
miles away, 
Meanwhile, in 
*thud*
*thwack*
*crack*
*thunk*
*twang*
*clang
*snap*
*squelch*
*schlick*
This is the world you
a place where life is cheap
The forest seems to
The woods seem to
the world narrows to
Clue spotted
Clue discovered
Investigation:
Observation:
Skill check
Roll:
3d6
1d20
Clue:
New clue
Quest detail
New information
 AGI 
 STR 
 VIT 
 MAG 
—AGI
—STR
—VIT
—MAG
# Game
# Chapter
Game Master:
your AGI
my AGI
My AGI
her AGI
his AGI
your STR
your VIT
your MAG
HP bar
shivers down your spine
a shiver runs down
shiver down your spine
barely above a whisper
voice barely a whisper
ministrations
sickening crunch
sickening thud
wet crunch
the air is thick with
hangs heavy in the air
hung heavy in the air
a mix of fear and
a mixture of fear and
can't help but
eyes widen in
eyes narrow slightly
a hint of a smile
smirk playing
a predatory
the calm before the storm
time seems to slow
for what feels like an eternity
let out a breath
breath you didn't know
send shockwaves
a testament to
dance of death
like a well-oiled
What do you do
What will you do?
What would you like to do
How do you proceed
How do you respond
What's your next move
The choice is yours""".split("\n")
