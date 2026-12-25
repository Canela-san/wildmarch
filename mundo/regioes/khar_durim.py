# Khar-Durim e a Ironspine: um povo que não esquece dívidas e está perdendo a própria casa, um salão de cada vez.
# ATENÇÃO, SPOILERS: os R.fio contam os segredos da região.
from . import Regiao, est

R = Regiao("khar_durim", "Khar-Durim and the Ironspine", "Khar-Durim", perigo=8, chamam="the dwarven hold|the dwarven halls|the dwarf hold|the dwarves",
           parece=r"dwar(?:f|ves|ven|fs|vish)|under(?:ground| the mountains?| a mountain)|deep (?:city|halls?)|min(?:e|es|ers?|ing)|forges?|blacksmiths?|caverns?",
    nomes="Khar-Durim|Ironspine|Slagford|Weeping Mines|Undergate|Coldshoulder|the Shut Doors|Ledger Wall|Deepwatch|the Long Lift",
    visao="""The dwarven hold under the Ironspine mountains, and the cold foothills in front of it. Forty halls were cut, one under the other; ask how many are lived in and people say thirty-one, looking at the wall. Something eyeless
    is rising from below, the Deep Hunger, and halls are sealed one by one behind iron doors. High King Brannoc Deepforge rules from the Anvil Throne. Dwarves are proud, hospitable, exact; they answer a question about their losses
    with a figure from last year. Every debt is carved on a wall and inherited; a favor is a serious thing, and thank you is a contract. No caravan has come out since autumn: the pass is closed by a slide, they say, soon to be cleared.
    It smells of hot iron, malt and lamp oil, and hammers never stop; when they do, everybody runs. The upper halls are safe behind the Deepwatch (Lv 25-45). Two doors further down nobody is.""",
    longe="The dwarven hold under the Ironspine mountains: the best steel and the best beer in the world, and people who never forget a debt. Their caravans stopped coming in autumn, and nobody knows why.")

R.terra(subsolo="sealed hall|sealed halls|lower halls|behind the doors", montanha="Coldshoulder|the slide|watch fort")
R.fundo("sealed hall|sealed halls|lower halls|behind the doors", 18)

R.povoado("Khar-Durim", "Undergate|Ledger Wall|Anvil Throne|Last Barrel|Rune Foundry|Lamp Gardens|the Long Lift|Quiet Hall|Shut Doors|Deepwatch",
    chegada="""a door in a mountain, forty feet high, standing open by exactly the width of one dwarf. Warm air comes out of it, and a sound {{user}} feels in his ribs before he hears it: a thousand hammers, not quite together. The guard writes
    down what he carries, what he owes and to whom, and is shocked if the last column stays empty.""",
    apelidos={"Last Barrel": "inn|innkeeper|tavern|taproom|a bed|room for the night|beer|ale|brewery", "Undergate": "market|guild|caravans?|merchant|quest board", "Ulla": "smith|forge|runes?|weapon shop|sword|axe|armor",
              "Hreida": "guards?|captain|watch|soldiers?", "Brannoc": "king|throne|ruler", "Toller Grim": "census|clerk|records", "Deacon Stonebread": "healer|doctor|priest|temple", "Nhal": "silk|spiders?|dark elf|poison"})
R.povoado("Slagford", "Slagford|Weeping Mines",
    chegada="""a human mining town on a slope of black gravel, one street, six taverns, forty caravans that have been waiting since autumn. The horses have been sold. People turn toward every newcomer at the same time, look at his hands, and
    turn back.""",
    apelidos={"Slagford": "town|inn|tavern|a bed|guild|market|caravans?", "Weeping Mines": "mine|mines|miners?|dungeon"})

R.lugar("The Undergate", """The hall of foreigners: humans, halflings, one bored ogre, booths of money changers, a guild office with a line of dust on the bell. Everything that is not dwarven happens here. Since autumn it has been full of people who
    cannot leave, and has its own mayor, its own newspaper and its first divorce.""", "Undergate", "Khar-Durim")
R.lugar("The Ledger Wall", """Half a mile of basalt where every debt of Khar-Durim is carved, with the name, the sum and the day it was paid. Families bring flowers to old ones. Children learn to read here. The lowest line, at floor level, has been
    worn smooth by hands, and nobody will tell a guest what it says.""", "Ledger Wall|the oldest line|oldest debt", "Khar-Durim")
R.lugar("The Shut Doors", """Where the lived-in halls end: iron doors, welded, with the names of a whole street stamped into them. Every evening families put a plate of food on the floor before their own door. Every morning the plates are empty, and
    clean. People do not discuss it.""", "Shut Doors|the sealed halls|sealed hall|sealed halls", "Khar-Durim")
R.lugar("The Last Barrel", """Brewhall and inn: a barrel as large as a chapel, benches for four hundred, forty copper for a warm bed in the wall. Vigga Ashlar, one-eyed, sixty, broad as her door, pours black stout that can strip paint. The yeast is nine
    hundred years old, is called Grandmother, and has a vote in the council.""", "Last Barrel|Vigga|Vigga Ashlar", "Khar-Durim")
R.lugar("The Rune Foundry", """Where words are hammered into steel: heat like a wall, apprentices with shaved eyebrows, a silence for one breath each time a rune takes. A rune blade costs a year's pay or a real favor. The metal on the racks is thin this
    year, and the smiths look at visitors' door hinges with interest.""", "Rune Foundry|rune blade|runecraft", "Khar-Durim")
R.lugar("The Lamp Gardens", """Terraces of glowing mushrooms, blue and gold, water running, bees that have never seen the sun. Old people come to sit, and couples to not say anything. It is the one place in the hold where the hammers cannot be heard, and
    some people cannot bear it for that reason.""", "Lamp Gardens", "Khar-Durim")
R.lugar("The Quiet Hall", """The dead of Khar-Durim are set into the walls and turn slowly to stone. The living bring them the news, and complain to them about their children. A new wing has been opened, much larger than it needs to be, and the masons
    have been asked not to talk about the order.""", "Quiet Hall", "Khar-Durim")
R.lugar("The Long Lift", """An iron cage on a chain that takes eleven minutes to go down. There are forty marks on the frame. The operator, a boy's voice in an old face, stops it at nineteen, says 'end of the line', and will not look at the lever that goes
    further.""", "Long Lift", "Khar-Durim")
R.lugar("Slagford", """A mining town of eight hundred humans on a slope of black gravel, a day below the pass: one street, six taverns, a doctor who is also the barber, forty stranded caravans. Bread costs triple. The Gravel Pit rents a bed for 45 copper and a chair for 20. Everybody
    has a theory about the slide, and a grudge, and a pickaxe to sell.""", "Slagford|Gravel Pit", "Slagford")
R.lugar("Coldshoulder Pass", """The only road for wagons between Khar-Durim and the south, closed since autumn by a slide of black rock. A watch fort stands above it, empty, they say. On clear nights a thread of smoke goes up from its chimney.
    Goats use a path on the north side that a careful man could follow.""", "Coldshoulder|Coldshoulder Pass|the pass|the slide")
R.lugar("The Weeping Mines", """Dungeon, rank D, above Slagford: old silver workings where the walls drip salt water and miners swear that it is crying. Kobolds, cave crawlers, stone ticks. On the lowest level the picks strike something that is not rock,
    and rings.""", "Weeping Mines", "Slagford")

R.gente("High King Brannoc Deepforge", """210, white beard burned short on one side, Lv 71. Sings under his breath while he judges. Works one shift a week at a common forge and is not allowed to be bowed to there. Sleeps on the throne, sitting, because the
    floor of his bedroom is warm and he knows why.""", "Brannoc|King Brannoc", "Khar-Durim")
R.gente("Captain Hreida Coldlamp", """Commands the Deepwatch: 90, small, grey, a voice that carries without rising. Lv 45, Shield Wall (B), Echo Sight (C). Knows every one of her dead by their boots. She asks volunteers if they have anyone, and sends the ones
    who say no.""", "Hreida|Coldlamp|Captain Hreida", "Khar-Durim")
R.gente("Toller Grim", """Census-taker, 80, long nose, ink bag, shoes worn through. He counts the hold each month and writes down the figure that he is told to write. Keeps the true ones in his hat. Has not slept a whole night since spring, and will count
    anything in front of him: spoons, steps, breaths.""", "Toller|Toller Grim", "Khar-Durim")
R.gente("Nhal", """A dark elf who sells spider silk at the lowest gate that is still open: ash-grey skin, white lashes, a hand-sized spider for a brooch. Polite, exact, never haggles. Dwarves buy from her without looking at her face. She has been
    buying lamp oil, a great deal of it, and paying in advance.""", "Nhal", "Khar-Durim")
R.gente("Deacon Stonebread", """Healer and priest of the stone, 120, enormous belly, tiny tools. Sets bones, delivers children, listens to the dead and passes on what they think is important. Charges nothing and carves it on the wall. Has stopped treating
    the men who come back from below with their eyes shut.""", "Stonebread|Deacon Stonebread", "Khar-Durim")
R.gente("Orsk Barrelhand", """Mayor of the stranded: a dwarf caravan master of 100, loud, generous, broke. Has been stuck in Slagford since autumn with forty wagons of steel he may not sell. Will pay in axes for anybody who carries a letter over the goat
    path to his wife.""", "Orsk|Barrelhand", "Slagford")

R.companhia("Ulla", "Ulla|Ulla Stillhammer",
    quem="""Ulla Stillhammer, 74, rune-smith, in the prime of a dwarf's life (Lv 33, Smithing A, Rune Sense C, Crushing Blow C)]
    Broad, strong, black hair in one burned braid, laughing eyes, forearms full of small white scars. She went deaf the night her hall was sealed; she reads lips, and feels through her palm on a table who is walking behind her. Talks
    too loudly, sings to hot metal without a tune, hits things that do not listen. Her two brothers are behind the third door on the left. She puts out three plates. She is making something in secret, at night, much too large to be a
    sword, and it is for that door.""",
    coracao="""Direct as a hammer: she tells a man that he has nice hands and goes back to work. Wants to be looked at when spoken to, laughed with, and argued against. Drinks everybody under the bench. When she is afraid she makes
    something for the person she is afraid for, and it is always slightly too heavy.""",
    arco=["{khar_durim} She takes {{user}}'s weapon out of his hand, tells him what is wrong with it and with him, and keeps it until morning.",
          "{khar_durim} Work beside her at the forge: she teaches him to feel the moment a rune takes. He is the first person in a year to notice that she cannot hear.",
          "{khar_durim} She shows him the three plates. One morning there is something on one of them: a ring, polished.",
          "{khar_durim} What she is building is a key, and a door bar, in one piece. She has not decided which end she will use.",
          "She carves a debt on the wall in her own name and his, and will not translate it.",
          "Something from below learns to knock in her brothers' rhythm. She feels it through the floor, and smiles, and that is the danger.",
          "She offers him what she has: a place at the fire, half a name, a hammer that fits. A dwarf offers it once."],
    fora="""Under open sky she walks close to walls for the first week and swears at clouds. She judges towns by their hinges, repairs things nobody asked her to, wins every drinking contest, and lays her palm on the ground before she
    sleeps, to hear whether anything is coming.""")

R.fio("portas", "The plates are empty in the morning", "Shut Doors|sealed hall|sealed halls|the plates|the plate|voices behind|behind the door|behind the doors|Deep Hunger", [
    est("""Families put a plate in front of their sealed door every evening. In the morning it is empty and clean. Nobody is comforted by it, and nobody will stop. A guest who asks is offered a drink; a guest who asks twice is offered a
        longer one.""",
        ["The plates come back washed.", "The food is taken from the plates of large families first.", "One door has fresh scratches low down, and they are in handwriting."], 7, 0),
    est("""At night, behind the iron, people hear their own relatives. Some beg to be let out. Some beg them never to open. The Deepwatch changes the guard every two hours now, and sends no one who has a name on that door.""",
        ["The voice of a dead man gives the right answer to a question, and a moment later gives it again, in the same tone.", "The knocking is in shifts, like work."], 8, 1),
    est("""There is a way to look: the old water channel, a lift that goes further than the operator admits, or Nhal's road, which costs a truth. Below, {abaixo}.""",
        ["The lamps down there have been filled.", "On a wall, a tally of days that did not stop when the hall was closed."], 9, 1),
    est("""{verdade}. The king knows. He has known since the first door, and gives the order again each time, singing. Opening them saves some and may lose the mountain; every family in the hold will want to be asked, and none of them will
        agree.""", ["A child's drawing has been pushed out under the iron: the people outside, all of them, with their eyes coloured in black."], 9, 2)],
    [{"abaixo": "swept streets, washing on the lines, and nobody", "verdade": "There are living people behind the doors, more than four hundred, who hold the lower halls in the dark, eat what they are given, and beg not to be let out, because some of those who beg to be let out are not them any more and they can no longer tell which"},
     {"abaixo": "a line of eyeless things standing quite still in front of the doors, like people waiting for a shop to open", "verdade": "Nothing back there is alive. The Deep Hunger has learned from the names stamped into the iron. It eats the bread because it has understood that the bread is what keeps the doors talked about, and it is learning manners"}],
    rumor="They still set a place for the lower halls, you know. Lovely custom. Don't ask who does the dishes.",
    proibe={4: ["eyeless copies", "mimicking the dead"]})

R.fio("passo", "Who closed the pass", "Coldshoulder|the pass|the slide|Slagford|caravans|Orsk|watch fort|steel", [
    est("""The pass has been closed since autumn. The dwarves say 'soon' with a very straight face, and no one is digging. Steel has doubled in the south, forty caravans rot in Slagford, and tempers are short, and funny, and armed.""",
        ["The slide came down on a night without wind, and the goats had been moved the day before.", "There are chisel marks on the topmost stones.", "Smoke rises from the fort that has been empty since autumn."], 6, 0),
    est("""At night people come over the goat path: small groups, silent, always downhill, with bundles. {quem}.""", ["They pay for bread in old coins and do not ask the price.", "One of them, very young, asks {{user}} whether it is true that there is no roof."], 8, 1),
    est("""{verdade}. The merchants would pay a fortune to know, and an army would pay more.""", ["A figure in Toller Grim's hat, written small: nineteen."], 8, 1)],
    [{"quem": "They are dwarves, women and old men and children, and they beg him not to have seen them", "verdade": "The dwarves closed it themselves. They are leaving, a street at a time, and would rather be thought rude than dying. If the south learns how few axes are left, somebody will come for the mountain before the Hunger has finished with it"},
     {"quem": "They are soldiers in good boots, with no badges, and they are counting doors", "verdade": "Somebody in the capital closed it, with black powder and a bribed watch, to starve the hold until it signs. The king has found out, and has not told his people, because they would march, and there are not enough of them left to do it"}],
    rumor="Slide, he says. I've been a carter for thirty years. That isn't a slide, that's a wall that somebody threw.")

R.fio("divida", "The lowest line", "Ledger Wall|the lowest line|oldest line|oldest debt|worn smooth", [
    est("""Since {{user}} arrived, somebody has been cleaning the lowest line of the Ledger Wall at night. Dwarves have begun to be careful with him: a full mug, a chair pushed back, an old woman who touches his sleeve and goes away again.""",
        ["The line is older than the wall. The wall was built around it.", "Where a name should be there are question marks, carved with great care."], 7, 1),
    est("""It says: WE OWE HIM A DOOR, OPENED. Nobody alive knows who he was. The door is under the last mark of the Long Lift.""",
        ["Every king has gone down there once, on the day he was crowned, and come back, and forbidden it.", "The dust before that door is warm."], 8, 1),
    est("""{verdade}. A debt is a debt. The whole hold will come down to stand behind {{user}} if he says the word, with hammers, and with children on their shoulders.""", ["'Is it finished?' someone asks, from the other side, in a language from Earth."], 9, 2)],
    [{"verdade": "Three hundred years ago a man with an empty window walked in, shut that door behind him and has been holding it ever since. His gift was to stand still. Nothing has passed him. He has been awake the entire time"},
     {"verdade": "The first dwarves did not dig this mountain. They rented it. What lives below let them in, for a time, and asked one thing: that when it wanted to come up, someone would open. It has been very patient, and sent word, and been told 'soon'"}],
    rumor="My grandfather said there's one debt on that wall they'll never carve a date on. He took his hat off when he said it.",
    proibe={3: ["holding the door"]})

# ---- um dos treze (SPOILER)
R.segredo("The knocking, as far as anybody knows", """Dull, even knocks in deep rock, in small numbers with pauses between them. The miners call whatever makes it Old Patience, and mean it kindly. Nobody has seen it, and nobody has a theory that he would bet a beer on: water, a trapped gang, the mountain's heart. Down there one notices only
    how large the silence is, and that something shifts its weight in it with great care.""", "Old Patience|the knocking|knocking in the rock|the knocker")
R.segredo("Old Patience", """Henrik Dahl, 61 when he died on Earth, a prison teacher who taught chess (Lv 62, Unique Skill Nine Moves EX), secret until somebody answers him. He was not reborn as a man. He hatched, in the dark, among four hundred, and ate his way out: blind, pale, eight-legged, by now as large as a chapel. The miners
    call it Old Patience. He sees nine moves ahead in everything. He cannot speak; he knocks. No one has said a word to him in eleven years. He is courteous, dry, a bad loser, and has begun to forget which of his memories had hands in them.""",
    "Old Patience|Henrik|Henrik Dahl|the knocking", depois=("batidas", 1))
R.fio("batidas", "Somebody is knocking below", "knocking|knocks|the Long Lift|Weeping Mines|Old Patience|chess|the knocker", [
    est("""Miners at the lowest open gallery hear knocking in the rock: some, a pause, some more, never above eight. The dwarves knock back once, for politeness, and move to another vein. Those who have dug toward it have come home unhurt and will not dig there again.""",
        ["Someone has written the numbers down for a year. They come in pairs.", "Where the knocking was, the tunnel is always sound. Where it stops, the roof comes down the next day.", "On a ledge down there somebody has set out thirty-two stones, sixteen of them white."], 7, 0),
    est("""It is a game, from Earth, and it is his move. Whoever answers with the right number of knocks gets an answer, at once, with something like joy in it. Nobody down here could have known the opening. {{user}} does.""",
        ["It plays very well, and lets him take one move back.", "It asks, in knocks, letter by letter, what year it is.", "Between moves something very large shifts its weight, carefully, so as not to disturb the board."], 9, 1),
    est("""{verdade}. It would like to finish this game. It has seen how it ends, and has not told him.""", ["One of the white stones has been carved, with great trouble, into a small bus."], 9, 2)],
    [{"verdade": "He wants to be told that he is still a man, by somebody who knows what he looks like. He has worked out nine ways in which that conversation can go, and in eight of them he has to eat whoever comes"},
     {"verdade": "He has been playing the deep for the halls, one hall a piece, for eleven years, and it is learning the game from him. He has four left. He needs somebody with hands to turn the board over"}],
    rumor="You knock back once. Once! My cousin knocked twice. He's all right. He just plays with stones now.")

R.fio("cerveja", "The kidnapping of Grandmother", "Grandmother|the yeast|Last Barrel|Vigga|brewers", [
    est("""Grandmother has been stolen: nine hundred years old, two buckets, a voting member of the council. Without her there will be no stout in a week, and the Deepwatch has let it be known that it will then not be responsible for anything. Play it
        entirely straight.""",
        ["A ransom note demands that the stout be made 'less sad'.", "There are bread crumbs on the cellar stair, extremely good bread.", "Vigga breaks down and admits that she talks to her every night, and that lately she had been short with her."], 5, 0),
    est("""Deacon Stonebread took her, for one night, to make a loaf for somebody dying who wanted to taste his childhood; and then it was such good bread. She is in a font, warm, blooming, and has doubled in size. The council must decide whether she
        now has two votes.""", ["The dying man is much better, and is asking for butter."], 5, 0)],
    rumor="Search the wagons all you like. If I'd stolen the yeast I'd be a baker by now.")

R.acontece("cidade",
    "The hammers stop. Four hundred people put down their spoons. Then the hammers start again, and nobody mentions it, and the soup is finished rather quickly.",
    "Two old dwarves have been arguing since the reign of the last king about eleven nails, and today one of them brings the nails.",
    "A wedding at the Ledger Wall: they carve the first debt they owe each other, and the crowd votes on whether it is fair.",
    "Someone thanks a dwarf too warmly, and is now, as far as anyone can tell, engaged.",
    "A new iron door goes by on rollers, in the middle of the day, with a street's names on it. People take off their hats and read.",
    "Stranded merchants in the Undergate are holding an election, and one of the candidates is the ogre.",
    "A child asks {{user}} to describe rain, and brings four more children to hear it again.",
    "Dinner for the Deepwatch going down: everyone who walks past puts something on the table. Somebody leaves a tooth.",
    "A hammer-song that takes nine hundred people to sing. There are gaps in it where the missing voices belong, and everybody leaves the gaps.",
    "Toller Grim counts {{user}} twice, and looks relieved the second time.")
R.acontece("subsolo",
    "A lamp is burning on a ledge where no lamp was ever put. It is full.",
    "A Deepwatch patrol goes by without a word, each with a hand on the next one's shoulder, the last one walking backward.",
    "Someone is whistling a dwarven work song very well, two halls below the last living door.",
    "A row of beards, cut off cleanly and folded.")
R.acontece("montanha",
    "A snow goat with a bell on stands on an impossible ledge and looks at him as one looks at a tourist.",
    "Far below, a line of lanterns is crossing the snow downhill, small, close together, and goes out all at once when a stone falls.",
    "A cairn with a hammer in it, and a note asking whoever is cold to take the hammer.")

R.gancho("greywater", """'The old road comes out at a mud town called Greywater,' says a dwarf over his mug. 'There was a smith there, big man, one ear. Paid on time.' He moves the mug an inch. 'Somebody ought to tell him why he gets no answer.'""")
R.gancho("valecrest", """Nobody has heard from Ambassador Dagmar since she took a sealed box to the king in Valecrest, eleven weeks ago. Her chair in the council has been turned to face the door.""")
R.gancho("steppes", """A caravan guard with a braided beard sold his axe to a man from the steppes. The Khan is buying everything with an edge, he says, and gives a horse for each, and looks sorry about it.""", dia=3)
R.gancho("greenveil", """An elven arrow stands in a jar on the bar. There used to be a smith among them who wrote letters, funny ones. Vigga turns the jar so that the white feather faces the door.""")
R.gancho("reach", """A relic hunter from the north tries to sell a hinge that weighs nothing. The dwarves crowd around it in silence. One of them has started to cry, and says that it is just the workmanship.""")
R.gancho("saltmere", """A clerk in the Undergate has a letter of credit from Saltmere for more steel than there is in the mountain, signed by somebody called Vire. He offers {{user}} a finger's width of gold to say in person that the answer is no.""", dia=2)

R.bicho("Stone tick", "stone tick, stone ticks", (6, 12), "inseto", "subsolo montanha", {"Hard Carapace": "E", "Rust Breath": "F"},
        "drops on whatever is made of iron and eats inward", "oil; it cannot hold on", "buckles crumbling like biscuit", "pequeno", "a dozen under one ledge")
R.bicho("Blind bat", "blind bat, blind bats", (8, 15), "fera", "subsolo", {"Echo Sight": "E", "Flight": "F"},
        "comes for the lamp, not the man, and then for the man", "one steady loud noise, and it flies into walls", "a leather sound, and the lamp leaning over", "enxame", "a ceiling of them")
R.bicho("Rust drake", "rust drake, rust drakes", (24, 32), "escamoso", "subsolo montanha", {"Rust Breath": "D", "Scale Armor": "D"},
        "breathes first, and then fights a man whose sword is red powder", "wood, bone and bare hands", "a gate with only the lock left", "bruto", "one, asleep on nails")
R.bicho("Eyeless one", "eyeless one, eyeless ones, the eyeless, Deep Hunger", (26, 38), "demonio", "subsolo", {"Mimicry": "C", "Echo Sight": "C", "Devour": "D"},
        "stands still until it knows where everybody is, then uses the voice of the last one it took", "light it has never met; a song it has not learned the end of", "somebody calling him by name from a room he has just left", "normal", "in rows")
R.bicho("Hive Mother", "Hive Mother", (80, 80), "demonio", "subsolo", {"Command": "S", "Devour": "S", "Mimicry": "S"},
        "has never moved; the mountain moves", "she is listening for one voice", "all the hammers falling into one rhythm", "apice")

R.nomes(f="Dagna Holt-Iron|Brynja|Helka Copperlid|Sigrun Deepwell|Thora|Astrid Nail|Gudrun Slate|Marta Undertoe|Ingrid Coalhand|Yrsa|Runa Tallow|Katla",
        m="Durgan Flint|Hallvard|Bolli Ironshoe|Kettil|Snorri Halfpint|Grimbold Ash-Iron|Tyrgil|Odd Lampwright|Magnar|Skapti|Ulfar Rivet|Fenn Cobble")

# Primeira vez que cada companheira cruza o caminho dele. O jogo sorteia uma, com espaço entre elas, e só na terra dela.
R.encontro("Ulla", "", """A broad dwarf woman with one burned braid stops {{user}} with a palm on his chest, draws his weapon as if it were hers, knocks it against the wall and listens with her fingertips. Ulla Stillhammer, rune-smith; deaf, and much too loud. Whoever made this should be ashamed, she says, and it is not his fault, and he can have it back in the morning.""", pula=True)
