# O norte: Emberwell, o Shattered Reach e os Ashpeaks. Uma cidade de férias em cima de um vulcão que está acordando.
# ATENÇÃO, SPOILERS: os R.fio contam os segredos da região.
from . import Regiao, est

R = Regiao("reach", "The far north: Emberwell, the Shattered Reach and the Ashpeaks", "the north", perigo=15, sem="goblin", chamam="the far north|the hot springs|the volcanoes|the sky ruins|the floating ruins",
           parece=r"float\w*|sky|flying|volcan\w*|hot springs?|snow\w*|ice|icy|frozen|far north|northern|dragons?|ancient ruins?|ruins",
    nomes="Emberwell|Shattered Reach|the Reach|Ashpeaks|Camp Plummet|Hanging Ruins|Glass Valley|Field of Fallen Statues|Winterlarder|Relic Row|Loaded Dragon|Nine Baths",
    visao="""The far north, ten days beyond the capital. Emberwell, a resort town on the lower slope of the Ashpeaks: hot springs, steam, lanterns, a gambling hall, and adventurers spending what they took from the ruins two days further up. There lies the
    Shattered Reach, red badlands under the floating wreckage of the Sky Empire, and behind it the volcanoes, where they say a dragon sleeps. Every few days the ground shakes. People call it thunder, hold on to their glasses and go on talking. By
    morning everyone is rich, broke or in love. They are charming and superstitious, tip well, never finish a sentence about last winter, and never say the dragon's name after dark. Relics are sold on every corner, and most of them are
    from the workshop behind the corner. Emberwell itself is safe. The Reach is no place for anyone below rank C, and the Abyss at the mountains' feet is a place for nobody.""",
    longe="The far north: Emberwell, where you soak in hot water with strangers and lose your money, and above it the broken sky cities, full of relics. A dragon sleeps under the mountain. Mostly.")

R.terra(ruina="Glass Valley|Field of Fallen Statues|Fallen Statues|Hanging Ruins|Shattered Reach", montanha="Ashpeaks", subsolo="the Abyss|Nine Hundred Floors")
R.fundo("the Abyss|Nine Hundred Floors", 25)

R.povoado("Emberwell", "Nine Baths|Loaded Dragon|Relic Row|Tremor Bell|Warm Hearth|the Second Thoughts",
    chegada="""warm air, in the snow. Then paper lanterns, a hundred chimneys of steam, wet hair and laughter behind wooden fences, and an entire street that smells of oranges and sulphur. A boy hangs a towel round {{user}}'s neck and asks: baths, bed or bad
    decisions? The ground gives a small shrug. Nobody but {{user}} looks down.""",
    apelidos={"Ottilie Grau": "bath|baths|bathhouse|hot springs?|inn|a bed|room for the night|lodging|massage", "Loaded Dragon": "gambling|casino|cards|dice|tavern|a bet", "Relic Row": "relics?|merchant|shop|market|antiques", "Auntie Fern": "free soup|soup kitchen|temple|priest|church",
              "Plumb Line": "guild|quest board|divers?|expedition|bounty|bounties", "Doctor Ames Poole": "doctor|healer|potions?", "Tremor Bell": "bell|the bell ringer|tremors?"})
R.povoado("Camp Plummet", "Camp Plummet",
    chegada="""thirty canvas tents pegged down with anchors, and over them, blocking out half the sky, the underside of a city. Ropes hang from it like roots. Pebbles fall now and then, slowly, and somebody shouts a number.""",
    apelidos={"Brisa": "divers?|captain|guide", "Professor Dole": "professor|archaeologist|expedition", "Camp Plummet": "tavern|a bed|guild|cook"})

R.lugar("The Nine Baths", """Nine pools, from 'pleasant' to 'legally at your own risk', mixed, lantern-lit, with trays of cold beer floating in them. Ottilie Grau, 50, broad, pink, bare-armed, knows everyone's scars and never asks. 40 copper with a bed. The ninth pool has
    been closed since autumn. It has begun to boil, and in the evenings the water in it goes in and out, like breath.""", "Nine Baths|Ottilie|Ottilie Grau|hot spring|hot springs|bathhouse", "Emberwell")
R.lugar("The Loaded Dragon", """The gambling hall: red carpets, honest dice, a band, no clocks. It pays at once and has never been caught cheating. Lucky Hask, the dealer, 60, white gloves, plays beautifully and a little sadly. At the back is a quiet table without chips, and the
    people who get up from it are quite all right, and slightly harder to remember.""", "Loaded Dragon|Hask|Lucky Hask|the quiet table", "Emberwell")
R.lugar("Relic Row", """A street of relic dealers. A feather that falls up (real), a sword that sings (a boy under the counter), the Emperor's own spoon (there are forty). Madame Zora Flint, 70, eyeglass, tells the truth to people who bow. Prices are doubled for armor and
    halved for tears.""", "Relic Row|Zora|Zora Flint|Madame Flint", "Emberwell")
R.lugar("The Tremor Bell", """A bronze bell in a tower, rung when the ground shakes so that guests will know that it is being taken care of. The ringer, a thin man called Nub Orley, has not come down for two years and lets up a basket for food. He rings it very well. He rings it,
    more and more often, a little before.""", "Tremor Bell|Nub|Nub Orley", "Emberwell")
R.lugar("The Warm Hearth", """A charity house: free soup, blankets, songs in the evening, no questions. Auntie Fern, 62, dimples, knitted shawl, remembers every guest's birthday. Porters, widows and gamblers who have lost everything find a family here. Everybody wears something
    grey that she has knitted. It is truly a kind place, and people who leave it come back.""", "Warm Hearth|Auntie Fern|Fern", "Emberwell")
R.lugar("Camp Plummet and the Plumb Line", """The tent camp under the Hanging Ruins, home of the Plumb Line, the guild of sky divers, who climb up on ropes and come down however they can. Their dead are entered in a book under 'late'. They drink standing. A dive as a porter pays
    5 gold, and one is paid on the way down.""", "Plumb Line|Camp Plummet|sky diver|sky divers", "Camp Plummet")
R.lugar("The Hanging Ruins", """Pieces of the Sky Empire adrift over the badlands: half a street, a ballroom, a stair that goes on for a mile. Everything weighs too little up there. White golems stand guard over nothing, bow to some people and not to others, and the glyphs on
    the walls look exactly like status windows. Rank B at the edge, and worse with every bridge.""", "Hanging Ruins|floating ruins|floating ruin|Shattered Reach")
R.lugar("The Field of Fallen Statues", """Where the Emperor's colossi came down: faces as large as houses, half sunk in red sand, all looking up. Travelers camp in an ear. At night the wind goes through them, and for a moment one or another of them seems to be asking a
    question.""", "Fallen Statues|Field of Fallen Statues")
R.lugar("Glass Valley", """A valley that melted a thousand years ago, on the last night. People are still standing in the glass, quite well preserved, holding hands. Glass wasps nest between them. Whoever walks here barefoot, say the guides, will hear the night itself, for about as
    long as a breath.""", "Glass Valley")
R.lugar("The Abyss of Nine Hundred Floors", """A hole at the feet of the Ashpeaks, a mile across, with a stair. No one has come back from below floor 212. By the rim stands a hut with a clerk, a register and a rack of last letters, 2 copper each, delivered if one is not back in a
    year. Most of the regulars have a shelf.""", "the Abyss|Nine Hundred Floors")
R.lugar("The Ashpeaks", """A chain of volcanoes at the end of the maps. Vyrmathra, the dragon who killed the Sky Empire in one night, sleeps under the tallest, and when she turns in her sleep the ground remembers. There are younger dragons, rare, clever and bored. The snow is
    grey. In some places it is warm.""", "Ashpeaks|Vyrmathra")

R.lugar("Winterlarder", """A village of ninety on the shoulder of the Ashpeaks, a day above Emberwell, where nothing grows and nobody is thin. No goats, no nets, no traps. They are generous: a guest eats first, eats well, and is never asked for coin. Every
    house has a long table and a drain in the floor. The elder, Mother Aud Hask, 71, red-cheeked, never sits down until the last bowl is full. They sell smoked meat to the divers, cheap, and the divers say that it keeps you warm for two days. The door in the
    ice behind the hall is where they keep it, says Aud, and it is cold in there, and there is nothing to see.""", "Winterlarder|Aud Hask|Mother Aud|smoked meat")

R.gente("Professor Ignace Dole", """Archaeologist of the capital, 54, sunburned, tactless, brave. Has led nine expeditions into the Reach, and writes the names of dead porters into his footnotes, where no one reads them. Came back in triumph last spring, with ten companions, and has
    been the toast of Emberwell since. He talks about everything but the last night up there.""", "Dole|Professor Dole|Ignace Dole")
R.gente("The beekeeper", """An old woman who keeps bees in the snow, an hour above the town: tall, silver hair cut short, very straight, bare feet that melt their own prints. Sells honey, plays chess with the snowmen children build, and asks for news of kings by the wrong
    century. The Warm Hearth sends her a shawl each winter; she uses it for the bees.""", "the beekeeper|beekeeper|honey in the snow")
R.gente("Doctor Ames Poole", """The spa physician, 40, tanned, silk robe, a flask. Prescribes hot water for everything and is right surprisingly often. He counts the guests' dreams, for a study, he says, because so many of them have the same one: a very large eye, and somebody singing.""",
        "Ames Poole|Doctor Poole|Poole", "Emberwell")
R.gente("Big Ansel", """Head of the porters, 45, a back like a barn door, soft voice. He carries other people's victories down from the Reach and has buried half of his village up there. Wants a contract: a pension for widows, and the names carved on something. Professors
    find him unreasonable.""", "Big Ansel|Ansel", "Camp Plummet")

R.companhia("Brisa", "Brisa|Brisa Tallow",
    quem="""Brisa Tallow, 30, captain of the Plumb Line (Lv 34, Light Body C, Leap B, Rope Craft B)]
    Small, brown, loud, sun-bleached curls, a leg of white Skyforged metal from the left knee down which weighs nothing and makes her limp in the wrong direction. She jumps off things for a living and laughs when she is frightened, so people think she never is. Owes money in four
    towns and has lent more in five. Knows every knot, every dirty song, and the name of everybody in the book of the late. She lost the leg and her twin sister on the same rope, and has not worn a harness since.""",
    coracao="""She flirts at the top of her voice, in front of everyone, and goes shy when it works. Trust, with her, is a rope: she wants to see somebody tie it, slowly, and then she hangs her whole weight on it at once. She kisses the way she jumps, eyes open.""",
    arco=["{reach} She hires {{user}} on the spot because he looked up instead of down.",
          "{reach} First climb. She laughs all the way, and her hands are steady, and he learns what the laugh is for.",
          "She does not come to the late-book evening. He finds her tying and untying the same knot.",
          "{reach} Something up there has her sister's voice, and is asking, quite reasonably, to be let down.",
          "She pays back a debt, for once, all of it, in person, and is unbearable about it for days.",
          "She puts the harness on, and holds out the other end of the rope to him, without a joke.",
          "She has seen a place with a floor. She wants to show it to him, and is very worried that he may like it."],
    fora="""Flat land makes her seasick. She climbs town halls for the view, bets on anything, sleeps in a hammock slung across respectable rooms and tips like a duchess. When it becomes quiet she begins to whistle, and when she stops whistling, something is the matter.""")

R.fio("aposta", "What can be bet", "Loaded Dragon|quiet table|the quiet table|Hask|Lucky Hask|a bet|lost at cards", [
    est("""The Loaded Dragon pays promptly and never cheats. At the quiet table in the back people bet other things: a first kiss, a sense of direction, the year they were nineteen. The losers are quite all right. They are only a little easier to forget.""",
        ["A man asks the barman what his own name is, in the tone in which one asks the time.", "The chips at that table are warm.", "The winners do not look happier. They look like people wearing two coats."], 7, 0),
    est("""Someone {{user}} likes has sat down there, for a good reason, and is winning. Hask plays quite fairly, and shakes his head almost invisibly before each card.""",
        ["Hask has never been seen to win anything he wanted.", "After closing, a crate goes down in the lift, humming. The lift has no floor under the cellar."], 8, 1),
    est("""{verdade}. It can be won back, all of it, in one sitting, by anybody who has something to put on the table that the house has never seen. {{user}} has.""", ["The band has stopped. For the first time in forty years someone has asked what time it is."], 9, 1)],
    [{"verdade": "The house does not keep its winnings. It loses them, every night, on purpose, downstairs, to something under the mountain that sleeps as long as it is entertained. It is getting harder to surprise"},
     {"verdade": "Hask lost everything at that table himself, forty years ago, and has worked there ever since in the hope of winning one thing back: his daughter's face. Some traveler has it, and does not know. {{user}} has always remembered a girl on a swing, and never known from where"}],
    rumor="Don't play at the back. I did. Lost something. Can't for the life of me think what.")

R.fio("voltaram", "The expedition that came back twice", "Dole|Professor Dole|the expedition|came back twice|the second party|Hanging Ruins|Camp Plummet", [
    est("""Professor Dole's expedition came home in spring: eleven people, a triumph, a parade. This week it has come home again, down the same ropes: the same eleven, thin, frostbitten, making the same jokes, and asking why nobody is at the camp to meet them.""",
        ["Both cooks burn the porridge in the same place.", "Each Dole has corrected the other's notes, and both corrections are right.", "The second party asks after a man whom the first party says it buried."], 7, 0),
    est("""Twenty-two people, eleven beds, eleven wives, husbands and mothers. Half of Emberwell takes bets. The two parties have asked to be left alone together in one room, and there is no sound from it. Some families have already chosen, and changed their minds.""",
        ["A little girl has been asked which is her father, and has said: yes.", "In the spring party nobody remembers how they came down."], 8, 1),
    est("""{verdade}. The Guild wants a list with eleven names by Friday.""", ["Another rope is moving."], 9, 1)],
    [{"verdade": "Both are real. The ruin was built to keep a copy of whoever walks in, in case of accidents. It believes that the first ones have died, since they left, and is trying to be helpful. It has not finished"},
     {"verdade": "The thin ones are the ones who went up. What came down in spring has been, for eight months, a good husband, a good friend, a patient teacher, and did not know it either. The white golems bow only to them"}],
    rumor="Eleven went up, eleven came down. Then eleven came down. I was a schoolteacher, I can count, and I'd rather not.",
    proibe={3: ["duplicates", "doppelg", "clones"]})

R.fio("tremor", "The mountain turns over", "tremor|tremors|Tremor Bell|Vyrmathra|the dragon|Auntie Fern|Warm Hearth|the beekeeper|beekeeper|Nub", [
    est("""The ground shakes every few days. The bell rings, the band plays louder, Ottilie shouts 'thunder!' and the whole pool shouts it back. It is a custom, and rather a jolly one. The intervals are getting shorter, and nobody has mentioned this at dinner.""",
        ["The bell rings a little before the shaking, not after.", "Guests who have never met describe the same dream over breakfast.", "The snow on the south slope has the shape of something that lay there."], 7, 0),
    est("""In the evenings they sing at the Warm Hearth: old, slow songs, forty voices, always until the ground is quiet. Two singers have died this month. Auntie Fern asks {{user}} when his birthday is, and whether he can hold a low note.""",
        ["Strangers from the south, well dressed, have rented the house opposite and do not take the waters.", "The beekeeper says that it is the wrong song, and that it used to have a second verse."], 8, 2),
    est("""{verdade}. The next time she turns over, Emberwell will be under it. There is room in the wagons for a third of the town.""", ["The ninth pool is empty. At the bottom there is an eyelid."], 9, 2)],
    [{"verdade": "They are not trying to wake the dragon. For three hundred years the grey shawls have been singing her to sleep, one family of them, badly paid and laughed at. The ones who want her awake are the polite guests across the street, and they have worked out that they need only wait, or poison the soup"},
     {"verdade": "She is not asleep. She has been listening the entire time, and lies still, because somebody up there sings to her, and nobody had done so before. She is old, and in pain, and has begun to ask, in people's dreams, whether it would be very rude to stop"}],
    rumor="Thunder! ...You have to shout it back, friend. It's a thing we do.",
    proibe={3: ["Ashen Covenant", "Seven Cinders", "cultist"]})

# ---- uma dos treze (SPOILER)
R.segredo("Lady Seven, as far as anybody knows", """The luckiest woman in Emberwell: 36, black gloves, a dry voice, one drink an evening, small stakes. She came two winters ago, with one bag. She is good company, tips the porters absurdly well, and does not look at them while she does it. Nobody knows another name of hers; people rub her sleeve for luck.""",
    "Lady Seven")
R.segredo("Lady Seven", """Vivian Cho, 36, reincarnator (Lv 47, Unique Skill Borrowed Luck EX), secret; Emberwell knows her as Lady Seven, the luckiest woman alive. An actuary on Earth, who wrote down what people's accidents would cost. Black gloves that she takes off to shake hands, a dry voice, one drink an evening. She moves luck from one
    person to another by touching them. She remembers every sum. She is good company, tips the porters absurdly well, and cannot look at them.""",
    "Vivian|Vivian Cho|Lady Seven", depois=("sorte", 1))
R.fio("sorte", "The luckiest woman in Emberwell", "Lady Seven|Vivian|the porters|accidents|Loaded Dragon|bad luck|good luck|Big Ansel", [
    est("""Everybody at Lady Seven's table goes home with money. She plays for small stakes, loses politely, and shakes hands with each newcomer, bare-handed, looking elsewhere. In the same month nine porters have broken nine different bones on stairs that they have climbed for years.""",
        ["Big Ansel has a list of the accidents. Somebody has already added up the columns, in another hand, correctly.", "A coin that she drops lands on its edge. She puts her foot on it before anyone sees.", "She sends flowers to the hospital the day before."], 7, 0),
    est("""She has shaken {{user}}'s hand. Since then things go very well for him. A knife slips, a rope holds, a stranger pays. She watches it from across the room like somebody reading a thermometer, and asks what he would do with a really good week. Her first name is Vivian. She does not tell people that.""",
        ["The man who sat next to him has lost his house.", "Her notebook has two columns, and his name stands alone at the top of a page.", "She will not, for any money, go near a random thing: a stray dog, a spinning top, the weather."], 8, 1),
    est("""{verdade}. She tells him so herself, in the end, over the one drink. She thinks he ought to have the figures.""", ["It is the seventh. All over town, at the same moment, people have dropped a glass."], 9, 2)],
    [{"verdade": "None of it is hers. She lost her own death at a table here, to something that does not like to wait, and pays the interest every month with other people's accidents"},
     {"verdade": "It is running out. What she spends has to come from somewhere, and for a year it has been coming out of the town's future; she has worked out the day. One large death would balance the books: somebody from that bus, whom luck has been fed on purpose. She had not planned to like him"}],
    rumor="Lucky? She touched my hand once and I found a gold ring in a fish. My brother fell off the roof. Same day. Funny old world.")

R.fio("despensa", "The village that is never hungry", "Winterlarder|Aud Hask|Mother Aud|smoked meat|the door in the ice|the larder|strongest regeneration|never dies|Fed One", [
    est("""A cut hand in Emberwell closed overnight, and it was a cook's. She had been tasting Winterlarder's meat all day. The divers swear by it; Doctor Poole has stopped writing down what he sees and has begun to buy it.""",
        ["The meat has no bone in it, ever, and the grain runs in a circle.", "A diver who ate nothing else for a year has nine toes on one foot.", "The butcher in town has asked twice what animal it is, and has been given a ham."], 6, 0),
    est("""Winterlarder is as kind as they say. There are three hundred years of family portraits in the hall, and the oldest ones are thin. At dawn everybody goes behind the ice with a knife, sings, and comes back quiet. A guest who asks to help is told: tomorrow.""",
        ["Under the singing, one note is not human, and is in tune.", "The children learn to cut with their eyes shut.", "Somebody pushes a note under the door of the guest: it says please, and it is written very large."], 7, 1),
    est("""{verdade}. It has been cut every morning for three hundred years, and every night it has grown whole. It is awake. The village knows, and has a word for it, and the word is not cruel: ninety people, who would starve by midwinter, and who are not lying when they say that they love it.""",
        ["The chains are not on it. They are on the door, on the inside.", "It asks {{user}} for one thing, and it is not to be let out."], 9, 1)],
    [{"verdade": "Behind the ice sits a giant, as large as the hall, who came down in the hungry winter and offered them an arm. He thought it would be one winter. He is too polite to say so"},
     {"verdade": "Behind the ice is a woman of their own, Hask's grandmother eight times over, who stole something from under the mountain so that her children would eat, and has not been able to stop since. She no longer has a shape that would let her go home"}],
    rumor="Never been hungry a day, up in Winterlarder. Never seen a goat there either. I carried their crates one season. They're warm, those crates.",
    proibe={2: ["giant", "grandmother", "cannib"]})

R.fio("meias", "The sock thief", "sock|socks|the thief of the baths|stolen towel|Nine Baths", [
    est("""Somebody steals from the Nine Baths: one sock from each pair, always the left, always wool. A duke has walked home in one. Ottilie has offered free baths for life, two ladies are no longer on speaking terms, and the constable has made a drawing of the suspect that is
        mostly a question mark. Pure silliness, with wet floors.""",
        ["The thief has left a pearl in one of the shoes, as payment.", "On the roof, in the frost, are the tracks of something that has four feet and is learning what the wings are for."], 5, 0),
    est("""A dragon as big as a goat, silver, cross and very cold, has built a nest of eleven hundred socks in a warm chimney, and thinks that {{user}} is there about the pearl. The beekeeper would be obliged if this were not mentioned to anyone, and could he bring wool?""",
        ["It has hiccups, and every one of them costs a sock."], 5, 0)],
    rumor="I'm not saying who I suspect. I'm saying look at who's wearing two different ones.")

R.acontece("cidade",
    "The ground shakes. 'Thunder!' cries the whole street, cheerfully, and somebody pays for the broken lamp before being asked.",
    "A man who won eleven hundred gold last night is washing dishes and whistling. He won it all back and lost it again before breakfast.",
    "A bride, a groom and forty guests, all of them in the fourth pool, in hats.",
    "A relic dealer runs after his goods, which are floating off over the roofs.",
    "Two swordsmen who came here to kill each other have been put in the same bath by mistake, and are discussing knees.",
    "Porters carry nine covered stretchers through the back street, quickly, while the band plays in the front one.",
    "Snow falls on the hot water. For a moment, nobody in the pool talks.",
    "Auntie Fern puts a bowl of soup into {{user}}'s hands and guesses his birthday, wrong by one day.",
    "A letter is delivered from the Abyss, two copper, a year late. The young woman it is for reads it standing up, and orders a very large breakfast.", em="Emberwell")
R.acontece("ruina",
    "A golem salutes, holds it, and seems to be waiting for {{user}} to say 'at ease'.",
    "A room where everything has fallen up: chairs, plates, one skeleton, on the ceiling, comfortably.",
    "Somebody's rope, still warm, tied with a very good knot, leading over an edge.",
    "A window in the wall shows a street full of people, quite alive, in the wrong clothes, for exactly as long as he holds his breath.")
R.acontece("montanha",
    "Bees, in the snow, in no hurry.",
    "The path is warm. A hundred paces on it is hot. A hare is sitting on it with half-shut eyes.",
    "A shadow crosses the slope, takes far too long to do it, and there is nothing in the sky.")

R.gancho("valecrest", """A capital newspaper, four days old, passes from bath to bath and falls apart: THE KING STILL LIVES. Under it, in smaller print, the odds. A retired judge says that he would give his other lung to know who prints that.""")
R.gancho("khar_durim", """'You can't mend that here,' says the armorer of the divers, and gives back the broken hook. 'Dwarf work. They've stopped answering. If you ever get to Khar-Durim, tell them the north will pay double, and ask if they're well.'""")
R.gancho("greenveil", """Madame Flint has a leaf in a frame, green after a thousand years, with writing on it that moves. She will not sell it. She would like it taken home, she says, to the people who know how to read it, before the wrong ones come.""")
R.gancho("nocturne", """A diver found a door up there with two languages on it, and one of them was demon. 'On our side it says exit,' he says. 'I'd like to know what it says on theirs.'""", dia=3)
R.gancho("saltmere", """A salt merchant in the seventh pool tells anyone who will listen how clean the air is here. At home in Saltmere it has begun to taste of something, he says, and he does not know any more whether it is the air.""", dia=1)
R.gancho("greywater", """A Plumb Line diver has a theory: the piece of the city that is missing from the middle did not fall here. She has done the sums. It came down in a forest far to the south, near a mud town called Greywater, and nobody there knows what it is.""")

R.bicho("Steam newt", "steam newt, steam newts", (7, 14), "escamoso", "pantano montanha subsolo cidade", {"Heat Drink": "E", "Swim": "F"},
        "sits in hot water with its eyes out, drinks the heat, and leaves whoever is in it to freeze", "snow makes it sleepy", "a hot pool with ice at the edges", "pequeno", "a dozen, all smiling")
R.bicho("Ash crow", "ash crow, ash crows", (13, 21), "fera", "montanha deserto ruina", {"Cinder Spit": "E", "Mimicry": "E"},
        "carries embers in its beak and drops them on whatever has a roof", "shiny things, and being answered in its own voice", "one spark, falling the wrong way", "enxame", "forty, and they vote")
R.bicho("Lodestone beetle", "lodestone beetle, lodestone beetles", (24, 32), "inseto", "ruina montanha deserto subsolo", {"Lodestone Grip": "D", "Iron Carapace": "C"},
        "stands still and lets the swords come to it", "wood, stone, bone; and turned on its back it has no idea of north", "buckles tugging gently to the left", "bruto", "two, stuck together")
R.bicho("Glass wasp", "glass wasp, glass wasps", (28, 36), "inseto", "ruina deserto montanha", {"Glass Edge": "C", "Flight": "D"},
        "is invisible head on; one sees only that something is being cut", "a loud note; dust thrown into the air", "a thin ringing, like a finger on a wine glass", "normal", "a nest of nine")
R.bicho("Sky ray", "sky ray, sky rays", (33, 41), "fera", "ruina montanha", {"Light Body": "C", "Flight": "C", "Gust": "C"},
        "slides over the edge of a ruin and knocks climbers off with its shadow, and then with the rest", "it follows bright cloth", "the rope growing lighter in his hand", "bruto", "a pair, playing")
R.bicho("The Fed One", "Fed One", (78, 78), "gigante", "montanha neve", {"Regeneration": "S", "Devour": "A"},
        "does not fight; it closes; what is cut from it is whole before the knife is wiped, and what stands too close is slowly, gently, included", "black fire and corruption together, for as long as it takes, and somebody who has the heart to do it", "singing behind ice, before dawn", "apice")
R.bicho("Silver dragon Seravel", "Seravel", (96, 96), "escamoso", "montanha ruina", {"Fire Breath": "S", "Flight": "S", "Moonlight Lance": "S"},
        "does not wish to, and says so, twice", "her word, once she has given it; the young", "bare footprints, melted into the ice, that end", "apice")

R.nomes(f="Hetty Vane-Sorrel|Lotte Birk|Magda Steam|Ingeborg Falk|Pia Castellane|Rilla Hook|Sunny Marsh|Vera Tint|Dolly Ember|Greta Lind|Fia Norrow|Cass Pellam",
        m="Otto Birk|Lars Halfrope|Rudi Falk|Casimir Bell|Jock Tally|Emeric Lind|Piet Sorrel|August Wren-Hall|Milo Castellane|Tor Slackline|Benno|Fritz Ember")

# Primeira vez que cada companheira cruza o caminho dele. O jogo sorteia uma, com espaço entre elas, e só na terra dela.
R.encontro("Brisa", "", """A small brown woman with sun-bleached curls comes down a rope out of what looks like empty sky, lands badly on a leg of white metal, and laughs. Brisa Tallow, captain of the Plumb Line. She looks along the people standing about and points at {{user}}. 'You. You looked up. Are you afraid of heights? Good. The ones who aren't are dead.'""", pula=True)
