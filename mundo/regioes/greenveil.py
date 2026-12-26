# Greenveil, a floresta dos elfos: um povo que vive séculos e está esquecendo.
# ATENÇÃO, SPOILERS: os R.fio contam os segredos da região.
from . import Regiao, est

R = Regiao("greenveil", "Greenveil, the elven forest", "Greenveil", perigo=20, sem="goblin", chamam="the elven forest|the elf forest|the elven lands|the elves",
           parece=r"el(?:f|ves|ven|fic|vish)|giant trees?|tree ?(?:city|house|town)s?|fair(?:y|ies)|enchanted forest|ancient forest|druids?",
    nomes="Greenveil|Sael Ithren|the Hem|Threadmarket|Guest Glade|Archive of Leaves|Grove of Names|Silent Orchard|Returned Glade|the Rootways|Thornheart|Drowned Meadow",
    visao="""A forest as old as weather, west of the kingdom, home of the elven houses of the Silvanesti Accord. Trees wide as churches, green light at noon, no paths that stay where they were. Elves live for centuries;
    past the third they begin to forget, and let trees remember for them. No child has been born here for ninety years, and it is rude to mention it. Outsiders may enter as guests. A guest accepts no more than three
    gifts, never counts aloud, never cuts living wood and leaves when he is told that it is late. Elves are courteous, slow and literal; they treat humans as clever children who will die soon, and they are sad about it
    in advance. The Thorn Wardens watch from above (Lv 40-60) and warn once, with an arrow. They pay any price to free elves sold as slaves. The outer woods are rank E country; the heart of the forest is not for anyone
    below rank B.""",
    longe="The great forest of the elves, a week west of the capital. They live for centuries, shoot trespassers once and politely, and pay silver by weight for any elf brought home from the slave pens.")

R.terra(cidade="Sael Ithren|Guest Glade|Returned Glade|Archive of Leaves|Grove of Names|Threadmarket|the Open Hand", mata="Drowned Meadow|Silent Orchard|the Hem", subsolo="Thornheart")

R.povoado("Sael Ithren", "Archive of Leaves|Grove of Names|the hanging city",
    chegada="""nothing, for hours, but trees; and then one of the lights above is a window. Then all of them are. A city hangs overhead, bridges, lamps, washing, somebody tuning a harp badly, and it has been there for the last mile.
    A warden steps out of a trunk {{user}} was leaning on and asks what he has eaten today, and how many times.""",
    apelidos={"Guest Glade": "inn|a bed|room for the night|lodging|tavern", "Thandor": "library|archive|archivist|books?", "Sennet": "healer|medicine|herbs|potion|potions", "Ilythiel": "queen|ruler|throne",
              "Ysorel": "wardens?|guards?|captain|archers?", "Threadmarket": "market|shop|merchant|traders?", "Eldrane": "judge|law|the prisoner|murderer"})
R.povoado("Guest Glade", "the Open Hand|Guest Glade",
    chegada="""a clearing with nine crooked human houses, a vegetable garden and an inn with a wooden hand over the door. After the forest it looks like a drawing made from memory by somebody who had been told about villages.""",
    apelidos={"Dorrick Paine": "inn|innkeeper|a bed|room for the night|tavern|landlord|food", "Threadmarket": "market|shop"})

R.lugar("The Hem", """The outer edge of Greenveil: border stones with moss on one side only, warden platforms nobody can point to, a silence that begins at a particular step. Human loggers' camps stand along it, and move back a little every
    year. Arrows with white feathers are warnings. Nobody has described the other color.""", "the Hem|border stones")
R.lugar("Threadmarket", """The one place where elves trade with humans: three days every month in a meadow at the Hem, stalls marked off by colored thread. Honey wine, bows, medicines and seeds, against salt, glass, iron pots and news. No coin: things
    are weighed against promises, and the elves remember. Gaffer Stobb, a human, has kept order here for forty years with a whistle.""", "Threadmarket|Gaffer Stobb|Stobb")
R.lugar("Sael Ithren", """The hanging city of the elves, two hundred feet up: rope bridges, lamps of living light, houses grown and not built. Half of the windows are dark and somebody still waters the flowers in front of them. No stairs for guests;
    a basket is let down, if one is let down. Music all evening, always old songs.""", "Sael Ithren|hanging city", "Sael Ithren")
R.lugar("The Archive of Leaves", """The last library of the Sky Empire: a grove where every leaf holds a page, read by warming it between two hands. Autumn is its great danger. The archivists copy without pause, and there are fewer of them each
    century. They will trade a page for a memory, fairly, and one does not get the memory back.""", "Archive of Leaves", "Sael Ithren")
R.lugar("The Grove of Names", """Each elf past three hundred has a tree here that remembers for them. They come on quiet mornings, lay a hand on the bark and are reminded whom they love. It is not polite to walk between somebody and their tree. Some
    of the trees have nobody left.""", "Grove of Names|memory tree|memory trees", "Sael Ithren")
R.lugar("The Silent Orchard", """White apples, no bees. Whoever eats one dreams a night of somebody else's life. The elves use them to say goodbye. Guests are asked not to pick any, and there is always a guest with juice on his chin who cannot remember
    his own name until lunch.""", "Silent Orchard|white apple|white apples")
R.lugar("The Open Hand, in the Guest Glade", """The only inn for humans in Greenveil. Dorrick Paine, 61, bald, cheerful, keeps a proper bar, a dartboard and a calendar, and asks every guest for news in the order in which it happened. He came for one week, thirty
    years ago. He tells everyone to count their gifts, and does not say why he stopped at the door just now.""", "Open Hand|Guest Glade|Dorrick|Dorrick Paine", "Guest Glade")
R.lugar("The Returned Glade", """Where the elves bought back from slavery live: good houses, good food, flowers changed weekly. Every one of them was welcomed with a feast. Nobody visits. From the city one can hear that they have started to sing in the
    language of Saltmere.""", "Returned Glade|bought-back|the bought back")
R.lugar("The Drowned Meadow", """A shallow lake in the deep woods, full of standing deer, birds and three wardens, all of stone, lilies growing around their knees. A basilisk queen (Lv 52) keeps her larder here. The water is very clear, and it is a bad idea
    to look into it for long.""", "Drowned Meadow|basilisk queen")
R.lugar("Thornheart", """Dungeon, rank C, at the southern edge of Greenveil: the inside of a hill-sized bramble, corridors of thorn that heal shut. Moss cats, root serpents, sleepers grown into the walls. Its boss is different for each party, and it is
    always someone who once pricked their finger there.""", "Thornheart")

R.gente("Queen Ilythiel", """Two thousand years old, and saw the Sky Empire fall. Lv 97. Slight, barefoot, white-haired, with old, tired eyes in a face without one line. Speaks seldom, and asks every visitor the same question: what did your mother's kitchen smell like? She writes
    the answers down. She has not visited her tree for a very long time.""", "Ilythiel|Queen Ilythiel")
R.gente("Thandor of House Birch", """Master of the Archive, 700, courteous, a pressed flower in every pocket. Reads eleven dead languages and has forgotten that the woman who brings his tea every morning, Oswen, has been his wife for four centuries. He tells
    her, each week, that he believes he is falling in love with her.""", "Thandor", "Sael Ithren")
R.gente("Oswen", """Assistant in the Archive, 640, silver at the temples, scratched hands. Answers for her husband, finishes his sentences, and has been introduced to him four thousand times. She smiles each time. She carries a grafting knife, and
    lately there is sap on her sleeves.""", "Oswen", "Sael Ithren")
R.gente("Ilun of House Alder", """Ninety years old and the youngest elf alive; an adult by any count but theirs, and everybody still cuts his food. Speaks tavern Lorvanian learned at Threadmarket, swears wonderfully and wrongly, collects human things: a sock,
    a tax form, a trumpet. Would give anything to be allowed to be bad at something in private.""", "Ilun")
R.gente("Sennet of House Willow", """Healer, 410, round-faced, bare arms painted with green lines. Cures almost anything and takes payment in secrets, one per wound, told into a jar. She keeps the jars labeled. She does not treat boredom, she says, or
    princes.""", "Sennet", "Sael Ithren")
R.gente("Eldrane of House Oak", """Keeper of the Law, 900, straight as a door, the most respected elf after the queen. This spring he walked into the council, laid down his ring and confessed to a murder. Nobody is dead. He has asked, courteously, to be
    locked up until somebody finds out whom he killed.""", "Eldrane", "Sael Ithren")
R.gente("Wyneth", """An elf of 230 with a slave brand on her neck, bought home from Saltmere last year with great ceremony. She had a pancake stall there, a rented room and a man called Pol who sings flat. She has asked four times to go back, and has
    been told, kindly, that it is the collar speaking.""", "Wyneth")

R.companhia("Ysorel", "Ysorel",
    quem="""Ysorel of House Hawthorn, 312, captain of the Thorn Wardens, looks about twenty-eight (Lv 46, Archery B, Light Step B, Forest Ward C)]
    Tall, brown-skinned, copper braids pinned up with arrows, a chipped front tooth she will not explain. Exact, dry, patient as a trap; she counts a visitor's mistakes aloud, and gives him the number at the end of the day. She
    has reached the age at which elves are given a tree, and refuses hers. She has begun to lose her brother's face, and carves it, small, in wood, every night, a little less like him. She thinks humans are loud, brief
    and unfairly alive.""",
    coracao="""She courts the way she hunts: distance, silence, then very suddenly none. Flattery does nothing. Somebody who remembers small things for her, and gives them back without making a gift of it, undoes her. She is afraid
    of having a face to lose again, and is braver than her fear by about one step a week.""",
    arco=["{greenveil} She arrests {{user}} for a rule he did not know, and is assigned to be his shadow until he leaves.",
          "{greenveil} She tells him his count for the day. It is the first time that it is not the highest.",
          "She calls him, once, by her brother's name, and goes up a tree and does not come down till morning.",
          "{greenveil} The council orders her to accept her tree. She asks {{user}} to stand beside her and, if she says yes, to drag her away.",
          "She asks him to describe her brother to her from the carvings, one after another, in order, until the first one.",
          "She takes off the warden's thorn, which no warden has done for six hundred years, to walk with somebody who will be old before her boots are.",
          "She says how long she thinks they have, in summers, exactly, and that it is enough."],
    fora="""Out of the forest she sleeps on roofs, apologizes to furniture and finds bread miraculous. Crowds make her count. She has never seen the sea or a clock, disapproves of both, and visits them again the next day.""")

R.fio("memoria", "The tree that remembers wrong", "Grove of Names|memory tree|memory trees|Eldrane|Thandor|Oswen|Archive of Leaves|the murder|the confession", [
    est("""This spring some elves come back from their trees with memories that are not theirs. They are too polite to say so. Conversations in Sael Ithren have small holes in them, and people step around the holes.""",
        ["An elf greets {{user}} by the name of a man dead for four hundred years, and is hurt by his silence.", "Two sisters remember the same wedding, each as the bride.",
         "High on one of the trees, where nobody climbs, there is a clean cut, sealed with wax."], 7, 0),
    est("""Eldrane, the Keeper of the Law, has confessed to a murder, and no one is missing. The Accord has no word for this. A guest, with so few memories to confuse him, is asked to look into it, very politely, by three different houses.""",
        ["Eldrane's hands remember the weight of the knife. He describes the room. It exists, and its door was bricked up long ago.", "He remembers the victim's window: a line of question marks.",
         "Six houses ask what he has found. Each wants to know only whether its own name was in it."], 8, 1),
    est("""{verdade}. The trees will not hold it any longer. It can be told, which would break the peace of the Accord, or cut away cleanly, which is what they have always done.""",
        ["Queen Ilythiel's tree stands apart, wrapped in white cloth. Under the cloth it is in flower."], 9, 1)],
    [{"verdade": "Oswen has been grafting. Every night she cuts a twig of somebody's happiness, a wedding, a first dance, and binds it to her husband's tree, to teach him what love for a wife is like. One night she took a branch in the dark from the wrong man, and gave a murder to the kindest judge in the forest. The murderer now sleeps very well"},
     {"verdade": "The murder happened, three hundred years ago, and all the houses held the knife, one after another. The dead man had question marks in his window; he had come for shelter, and he had eaten a fourth gift. They agreed to forget it, together, in one night, and gave it to the trees"}],
    rumor="An elf at Threadmarket paid me twice for the same pot. The second time he cried and called me Father.")

R.fio("setima", "The seventh house", "seventh house|seven houses|Silvanesti Accord|the Accord|the empty seat|six houses", [
    est("""Everyone knows that there are seven houses. Ask, and people name six of them at once: Hawthorn, Willow, Yew, Birch, Oak, Alder. Then there is a small pause, and somebody offers tea.""",
        ["In the council hall a seventh seat is dusted every morning.", "The seventh banner has been turned to the wall, and the wall behind it is clean.", "Children's rhymes have a line that is only hummed."], 6, 0),
    est("""Someone leaves flowers on the empty seat. The wardens are looking for whoever does it, without saying what for. {quem} knows more, and is watched.""",
        ["The flowers grow only underground.", "The name exists on a map, on a road that goes down."], 8, 1),
    est("""{verdade}. They could be told that the exile is over. Six people would have to say what it was for.""", ["The youngest of the six was there, and has a scar from it, and tells people it was a fall."], 8, 2)],
    [{"quem": "Ilun", "verdade": "The seventh house walked out nine hundred years ago, after it said aloud that the trees were not keeping the memories but eating them, and the children with them. They live in the dark under the Ironspine now, with spiders, and still set a place for the other six at midwinter"},
     {"quem": "Dorrick Paine", "verdade": "The seventh house was human. They had married in, for three generations, and there were children, plenty of them. When the houses saw how fast the children grew old they could not bear it, and sent all of them beyond the Hem in one night. The logging villages the wardens shoot at are their grandchildren"}],
    rumor="There's seven of those houses. Go on, ask one of them to count.")

R.fio("comprados", "The bought-back", "Returned Glade|Wyneth|bought-back|bought back|ransom|freed elves|Pol", [
    est("""Wyneth has asked {{user}} for something simple: a letter to Pol, in Saltmere, and an answer. Everyone who matters has explained to her that she is free now. The basket to the city is never let down for the people of the glade.""",
        ["She still wakes up at four to make batter.", "The house next to hers is empty. Its last tenant is said to have gone for a walk.", "She wears a scarf over the brand only when elves come by."], 6, 0),
    est("""She means to go. The wardens will not shoot her; they will bring her back, weeping, as often as needed. In Saltmere her papers still say whose she was, and he has not forgotten the price he was made to take.""",
        ["Pol's answer comes, badly spelled, with sugar on it: {pol}."], 7, 1),
    est("""She stands at the last border stone with one bag. The person who bought her home, and paid with something that cannot be replaced, is waiting on the other side of it to ask her why.""", ["'I was happy here for eleven days,' she says. 'I counted. I know one isn't supposed to.'"], 7, 1)],
    [{"pol": "he has kept the stall, and he has kept the pan, and he does not know how to live with somebody who will bury him, but he can learn"},
     {"pol": "he has married, and he is sorry, and the stall is hers, all of it, if she still wants it"}],
    rumor="They bought her for my weight in silver, and I'm not small. Then I heard her ask a guard the way to the docks.")

# ---- um dos treze (SPOILER)
R.segredo("The Orchardman, as far as anybody knows", """A gentle man with a grey beard, an apron and very warm hands, who takes no money. That is all that his patients say of him; they will not say where he lives, nor his name, and grow frightened, for him, when they are asked. The elves think that he is a hedge witch and leave him honey.""",
    "the Orchardman|Orchardman")
R.segredo("The Orchardman", """Piotr Zielinski, 47, reincarnator (Lv 54, Unique Skill Graft EX), secret; the elves believe that he is a hedge witch and leave him honey. An orthopedic surgeon on Earth. Grey beard, apron, reading glasses made of ice-clear horn, the warmest hands in the forest. He joins living things to one another, and
    they go on living. His garden is full of what he could not bear to lose. He is gentle, never in a hurry, talks to every patient by name, and has not asked anybody for permission in a long time.""",
    "Piotr|Piotr Zielinski|the Orchardman|the orchard of hands", depois=("enxerto", 1))
R.fio("enxerto", "What grows on the hunters", "antlers|the Orchardman|poachers|the Hem|grafted|missing arm|new arm|Threadmarket", [
    est("""Poachers shot by the wardens have begun to come home. They are in good health. One has a deer's foreleg from the elbow down and picks up a mug with it, if one waits a little. They speak well of the man who did it, and cry when they are asked where he lives.""",
        ["The seam is beautiful. A healer looks at it for a long time and then sits down.", "The leg still starts when a dog barks.", "A fox goes by on three paws and one bird's foot. It is fat and quite content."], 7, 0),
    est("""There is an orchard, two days in, where the wardens do not shoot. Things there turn to look at whoever comes. The gardener, who says that his name is Piotr, makes tea, notices at once which of {{user}}'s old wounds aches in the rain, and offers, kindly, to do something about it.""",
        ["The scarecrow's hands are clean, and warm.", "He washes his own hands up to the elbow, for exactly three minutes, counting under his breath in a language from Earth.", "At one end there is a bed with a white sheet over it, in the sun, and nobody goes near it while he is looking."], 9, 1),
    est("""{verdade}. He asks {{user}} for one thing only. It is not large. It would not even be missed.""", ["Under the sheet something has begun to breathe in time with him."], 9, 2)],
    [{"verdade": "He has sworn that nobody will ever die under his hands again, and nobody has. Some of them have been asking him to let them for years, those who still have something to ask with"},
     {"verdade": "He is building one body out of the best of everybody. It is for his wife, who sat beside him on the bus and is not one of the thirteen. He has everything now but a soul from that night, and there are not many"}],
    rumor="He gave me a new arm and never asked for a copper. No, I won't tell you where. No. Don't ask the arm.")

R.fio("piada", "The long joke", "prank|the long joke|Corrin|Faelith|acorn", [
    est("""Two old elves, Corrin and Faelith, have been playing jokes on each other for three hundred years, and the jokes are patient: an acorn planted so that ninety years later a branch would knock off a hat. {{user}} has just walked into one that was
        meant for tomorrow. Light and precise; both of them are inconsolable, and delighted.""",
        ["Every tree on this path leans very slightly toward the same bench.", "Neither of them has laughed in front of the other since the year the king's grandfather was born. It would count as losing."], 5, 0),
    est("""The great joke, the one Corrin began to plant two centuries ago, ripens tonight, and Faelith is ill and may not be there to see it. For once, he would like it to be early.""", ["It is a whole hillside, in flower, and from her window it says something extremely rude."], 5, 0)],
    rumor="I slept under a tree out there and it dropped a pie on me. A pie. Still warm. I heard somebody swear.")

R.acontece("mata",
    "A white-feathered arrow is standing in the path at the height of his belt. It was not there when he blinked.",
    "The way back is not there. The way on has moved closer, helpfully.",
    "An elf sits with one hand on a trunk, smiling at nobody, saying a name again and again so as not to lose it.",
    "A stone deer stands in the ferns, one ear turned. The moss on it is a week old.",
    "Loggers have left their camp in a hurry. The saws have been hung up again on the branches, sharpened.",
    "Something large walks beside him behind the trees for an hour, stops when he stops, and leaves a flower when it goes.",
    "It is snowing in one clearing, forty steps wide. A fox is lying in the middle of it, very pleased.",
    "A very small house in a trunk, with the door open and the table laid for a guest. There is one gift on the plate.")
R.acontece("cidade",
    "A bridge full of elves stops to let a caterpillar cross. It takes nine minutes.",
    "An elf politely asks {{user}} to stop dying so loudly. He had sneezed.",
    "A concert by a man who has practised one song for two hundred years and says that he is nearly there.",
    "Somebody waters the flowers in front of a dark window, talks to them for a while, and shuts the curtains from outside.",
    "A lamp in the city goes out. Everyone stands up at the same time, and nobody says anything.",
    "Ilun has got hold of a pack of cards and is losing magnificently to three wardens on duty.")

R.gancho("saltmere", """An ambassador reads names from a list of elves still in the pens at Saltmere, one a day, at sunset, to anyone who will stand and listen. The list is longer than last year.""")
R.gancho("valecrest", """A letter with a silver seal: Astralis Academy, in the capital, offers the Archive any price for the loan of one leaf. The archivists are using the letter to keep a table from rocking.""")
R.gancho("khar_durim", """An elf blacksmith, the only one, who learned his trade under the mountain, taps a cold anvil. 'Khar-Durim always answers a letter,' he says. 'They have not answered for a year.'""")
R.gancho("lumenhold", """A pilgrim has come the wrong way: he left the healing line at Lumenhold after eleven years and walked west. He wants to know whether here one also has to have a number.""", dia=1)
R.gancho("reach", """Someone has tied a bell to a branch that points north. It has begun to ring by itself in the evenings, says the warden, since the mountain began to turn over in her sleep.""", dia=2)
R.gancho("greywater", """A wind from the northeast, and every warden on the bridge turns his head. 'The Wildmarch,' one says. 'Something in there is awake, and singing to children.' He shuts the window.""", dia=2)

R.bicho("Dream moth", "dream moth, dream moths", (9, 15), "inseto", "mata", {"Pollen Dream": "E", "Glamour": "E"},
        "does nothing at all; it lands on a sleeve, and one is so tired", "cold water; a loud, ugly noise", "grey dust on the eyelashes", "pequeno", "a few, on one sleeper")
R.bicho("Moss cat", "moss cat, moss cats", (16, 24), "fera", "mata", {"Camouflage": "D", "Ambush": "D"},
        "is a stone, is a stone, is a stone", "vain about its tail; hates to be looked at from above", "a rock that was on the other side of the stream", "normal", "alone, sometimes with one kitten")
R.bicho("Bramble boar", "bramble boar, bramble boars", (22, 30), "fera", "mata", {"Thorn Skin": "D", "Charge": "D"},
        "charges, and lets whoever hits it regret it", "its belly, and white apples", "tufts of cloth on every thorn along the path", "bruto", "a sow and four")
R.bicho("Root serpent", "root serpent, root serpents", (26, 34), "planta", "mata subsolo", {"Root Grasp": "D", "Memory Sap": "D"},
        "comes up through the floor of whatever camp has a fire", "it cannot leave the soil for more than a breath", "a path with new roots across it, in a ring", "normal", "one, much longer than it seems")
R.bicho("Hollow warden", "hollow warden, hollow wardens", (38, 47), "planta", "mata ruina", {"Archery": "C", "Forest Ward": "C", "Thorn Skin": "C"},
        "an archer who sat down to rest three hundred years ago and has grown into the post; still shoots", "the password, in Old Elvish; or being told that the war is over", "a quiver with moss in it, refilled", "normal", "two, back to back")
R.bicho("Basilisk queen", "basilisk queen", (52, 52), "escamoso", "mata pantano", {"Petrifying Gaze": "S", "Poison Bite": "B", "Scale Armor": "B"},
        "arranges her garden, and is in no hurry to add to it", "her own reflection, which she misses", "lilies growing around stone knees", "apice")

R.nomes(f="Ellisande|Thaleia Reed|Iorveth|Nimuel|Syrane|Aelwen of Yew|Mirrith|Caladine|Orsolya of Alder|Lathenne|Ysmay of Oak|Velindre",
        m="Caerwyn|Athol of Yew|Taliesin of Oak|Ferrin|Lorcan of Alder|Hathiel|Aubren|Silvan of Yew|Eddan|Merrow|Orrin of Willow|Tamarisk")

# Primeira vez que cada companheira cruza o caminho dele. O jogo sorteia uma, com espaço entre elas, e só na terra dela.
R.encontro("Ysorel", "", """An arrow with a white feather stands in the ground between {{user}}'s feet, still trembling. Ysorel, captain of the Thorn Wardens, copper braids pinned up with arrows, comes down out of a tree that had nobody in it. 'That is one,' she says. She does not say one of what.""")
