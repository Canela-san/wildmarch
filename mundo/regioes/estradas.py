# O que fica entre as regiões: caminhos, paradas, gente que viaja e as notícias que correm o mundo.
# rota(id, nome, de, para, dias, texto, palavras, preço, barco, paradas=[(dia, nome, palavras, texto)])
# noticia(dia de jogo, texto, região onde aconteceu): a situação que espera por ele lá, nunca um passo da trama
from . import Regiao, est, rota, noticia

R = Regiao("estradas", "The roads of Ardenfall", "the road", perigo=0,
    nomes="Salt Road|King's Road|Green Way|Iron Road|East Track|North Road|Dwarf Road|the Ambrel|Patient Swan",
    visao="""{{user}} is on the road, days from any city. Out here people travel in groups, share fires, and look at a stranger's hands before his face. Law is whoever has more friends within shouting distance. Inns are far apart, small and nosy; caravans pay
    guards 20 copper a day and food; a corpse by the wayside has usually been robbed twice. By day the road is boring, beautiful, wet, and full of stories; by night the sensible sleep off it, in turns. The nearest town's troubles are rumors here, and get better with every mile.""",
    longe="The roads are long, and not everyone who sets out on them is asked about.")

R.terra(cidade="Dunmere|Milepost Inn|Candlestick|Bent Penny|Stumpwick|Low Bells|Ice Fair|Weir's End|Cinder Tom", estrada="Salt Shrine|Three Widows|Hanging Mile|Waystone|Last Tree|Quiet Acre|Coldshoulder toll", mar="Patient Swan|Ambrel")

# ---------------------------------------------------------------- caminhos
rota("sal", "the Salt Road", "greywater", "saltmere", 5, """Heath and wet woods between the frontier and the sea: salt carts, monks, drovers, slavers' wagons with the canvas down. Paved for a mile near each end and mud between.""",
    "Salt Road", "a seat on a cart: 25 copper; the river barge from Sallow Ford: 60 copper, 3 days", paradas=[
    (1, "Sallow Ford", "Sallow Ford", """a wide brown ford with a shrine to the Mother of Waters and a barge landing. The ferryman, Ambry, takes no coin after dark, only a story, and he has heard yours."""),
    (2, "the Bent Penny", "Bent Penny", """a carters' inn with one table a hundred feet long. Everyone eats together, and the landlady, Dorcas Whin, seats people by how much she thinks they will quarrel. The stable has a second floor nobody mentions."""),
    (4, "the Salt Shrine", "Salt Shrine", """nine pillars of salt by the road, licked smooth by three hundred years of cattle. Travelers leave a pinch and take a pinch. This spring there are ten.""")])
rota("rei", "the King's Road", "greywater", "valecrest", 8, """Barley, castles and toll gates between the frontier and the capital: milestones with the old king's face, noses worn off for luck. Patrols of bored cavalry by day. The nearer the capital, the more a pie costs.""",
    "King's Road", "the mail coach: 1 silver 20 copper", paradas=[
    (1, "Dunmere", "Dunmere", """a town of weavers where every house clacks from dawn, and the river runs a different color each day. They dye the soldiers' coats, and know from the orders, half a year ahead, where the next war will be. They have begun to weave a great deal of white."""),
    (3, "the valley under Castle Mornveil", "Mornveil|Castle Mornveil", """a pretty valley with good roads, fat cows and no beggars. Shutters close at dusk, politely. A black castle on the ridge has lit windows on some nights, and once a year the village sends up a guest, who is chosen by lot, dressed beautifully, and
     sometimes comes back. Its lord (Lv 68) keeps the bandits away and is spoken of with real affection."""),
    (5, "Three Widows Bridge", "Three Widows", """a stone bridge with a toll house run by three old women who married the same man, one after the other, and buried him once. Toll: 3 copper, or one honest regret, spoken aloud. The regrets are written down in a book, and the book is for sale."""),
    (6, "the Milepost Inn", "Milepost Inn", """a coaching inn at the exact middle of nowhere: forty beds, hot pies, a wall where travelers pin messages for people they have lost. Some of the notes are older than the wall. Host: Barnaby Sprout, who has never been further than the well."""),
    (7, "the Hanging Mile", "Hanging Mile", """the last mile before the capital, lined with gibbets, each with a neat painted board: name, crime, price of the rope. Hawkers sell pies beneath them. One board has been left blank, and is repainted every week.""")])
rota("ambrel", "the river Ambrel", "valecrest", "lumenhold", 2, """The broad green river between the capital and the holy city, on the packet boat *Patient Swan*, past vineyards, locks and swimming horses. The sick travel on the upper deck, for the air, and the musicians on the lower one, so that nobody hears the coughing.""",
    "Ambrel|Patient Swan", "a place on the Patient Swan: 40 copper", True, [
    (1, "Weir's End", "Weir's End", """the great lock, where boats wait for hours and everybody gets to know everybody. The lock-keeper's wife sells plum cake and reads faces. Some pilgrims get off here every time, sit down on the wall and watch the boat leave without them.""")])
rota("foz", "the lower Ambrel", "lumenhold", "saltmere", 4, """The lower river, wide and brown, and salty toward the sea. Reeds, herons, customs boats, drowned villages whose church bells can be heard under the keel at low water. The *Patient Swan* runs it both ways and ties up at night.""",
    "Ambrel|Patient Swan", "a place on the Patient Swan: 60 copper", True, [
    (2, "Low Bells", "Low Bells", """a village on stilts over the one that drowned. At slack tide people go down with a stone in their arms to tidy the graves. They are cheerful, web-footed about business, and will not let anyone sleep on the side of the house that faces down."""),
    (3, "the customs boom", "customs boom", """a chain across the river, a tower, a very clean officer called Prue Hasker who opens every crate and shuts some of them again quickly.""")])
rota("verde", "the Green Way", "valecrest", "greenveil", 7, """A road that gives up by degrees: broad near the capital, then a cart track, then two ruts, and close to the forest only grass that lies down by itself. Timber wagons come out of the trees fast, and their drivers do not look back.""",
    "Green Way", "timber wagons take passengers for company, no charge", paradas=[
    (4, "Stumpwick", "Stumpwick", """a loggers' village in the middle of ten thousand stumps. White-feathered arrows are used as coat hooks. Everybody is missing something small. They plant one tree for each man lost, and are the only ones here who do."""),
    (6, "the Quiet Acre", "Quiet Acre", """a meadow where no bird sings and any fire goes out, gently, as if somebody had pinched it. Good grass, soft ground. Horses will not lie down in it.""")])
rota("ferro", "the Iron Road", "valecrest", "khar_durim", 9, """Paved by dwarves, dead straight. The milestones give the distance to the mountain in runes. Since autumn it is very empty: broken wheels, cold forges, merchants walking home beside horses they cannot sell.""",
    "Iron Road", "no coach goes the whole way any more; a mule costs 2 silver", paradas=[
    (4, "Cinder Tom's", "Cinder Tom", """a forge and inn at a crossroads. Tom, burned black to the elbow, is melting his own sign to shoe horses. Knows to the day when each caravan passed, and that the last one was heavier going home than coming."""),
    (8, "the Coldshoulder toll", "Coldshoulder toll", """a dwarven toll house, swept, warm, with bread on the table and nobody in it. The bread is fresh. There is a box for the toll, and it is full.""")])
rota("anoes", "the old Dwarf Road", "greywater", "khar_durim", 7, """Old paving that surfaces between the roots of the northern Wildmarch, past waystones that hum when it is going to snow. It is the shortest way between the frontier and the mountain, and there is a reason why nobody uses it.""",
    "Dwarf Road", "no one will take you for money", paradas=[
    (3, "the Ninth Waystone", "Waystone", """a standing stone with a hearth cut into it, warm all year. Whoever sleeps here dreams of being carried. In the morning everybody's boots have been turned to face the way they came."""),
    (6, "Slagford", "Slagford", """a mining town on a slope of black gravel, six taverns, forty stranded caravans, and tempers. The mountain begins at the end of the street.""")])
rota("leste", "the East Track", "greywater", "steppes", 6, """Where the trees give up: two ruts in the grass, a sky that has got out of hand, and posts with bones on them that mean something to somebody. Horse traders, deserters, brides, spies.""",
    "East Track", "horse traders take a rider along for 30 copper and a song", paradas=[
    (2, "the Last Tree", "Last Tree", """an old thorn, alone, hung with ribbons, shoes and a bell. People from the woods stop here and look back; people from the grass stop here and take a breath. Someone has nailed up a list of names and keeps it up to date."""),
    (4, "Fort Harrow", "Fort Harrow", """a square of logs on a bare hill, a clean flag, a bugle exactly on time. Hot supper, good beer, and a very friendly captain who asks how long one means to stay.""")])
rota("norte", "the North Road", "valecrest", "reach", 10, """Forests of birch, frozen lakes and villages that live by candle for half the year. Sleighs with bells, bathers on their way up, relic carts on their way down, and now and then a very quiet one.""",
    "North Road", "a sleigh to Emberwell: 2 silver, furs included", paradas=[
    (4, "Candlestick", "Candlestick", """a lighthouse a hundred miles from any sea. The keeper, Maud Ferrow, lights it every evening because it was in the contract. Travelers sleep on the stairs. In fog, she says, something answers."""),
    (8, "the Ice Fair", "Ice Fair", """a town that stands on a frozen lake for four months: skaters, bear dancers, roast geese, a street of fortune tellers who all give the same date. When the ice speaks everybody stops, counts to ten, and goes on.""")])
rota("negro", "the Black Sea crossing", "saltmere", "nocturne", 9, """Nine days of black water, warm at night. No honest captain goes; Morra Vane's people do, and a few who owe her. One pays in advance, pours the first cup overboard and does not ask what is in the hold.""",
    "Black Sea", "2 gold, or a favor owed to the Blackwake", True, [
    (2, "Wrack Island", "Wrack Island", """the Blackwake's haven: twelve black ships, a town made of what they did not want, one rule: nobody is sold here."""),
    (5, "the Stillwater", "Stillwater", """a day without wind, sea like oil. One rows, and does not talk, because sound carries there, and not only sideways.""")])

# ---------------------------------------------------------------- gente que anda pelo mundo (pode aparecer em qualquer região)
R.viajante("Barty Pennywhistle", """Halfling peddler, 50, cart, bells, a mule called Your Grace. Sells 'legendary artifacts': a dragon's tooth carved from a turnip, the Emperor's other spoon. One in twenty is real, and he has no idea which. Cowardly, greedy, talks without a
    pause, absurdly lucky. He turns up in every town within the month, swears he was here first, and carries small news of whoever {{user}} left behind, a little improved.""", "Barty|Pennywhistle|halfling peddler|halfling merchant")
R.viajante("Dilly Quick", """Courier of the Adventurers' Guild, 19, legs like a heron, chews clove, runs letters between all the guild halls and knows each dog on four roads by name. Never opens a letter, always knows from the weight whether it is bad. If somebody far away is
    thinking of {{user}}, she is the one who brings it, and waits for the answer looking at something else.""", "Dilly|Dilly Quick|guild courier")
R.viajante("Ferdinand Oake", """A royal mapmaker, 63, straw hat, measuring wheel, counts his steps aloud and hates to be interrupted. Every year he walks the same roads, and every year the numbers are different. He has stopped telling the crown. Pays 5 silver for an honest
    description of any place that is not on his map, and 1 gold for a place that ought to be there and isn't.""", "Ferdinand|Oake|Ferdinand Oake|mapmaker")
R.viajante("The Misses Quill", """Three elderly sisters in one grey cart who sell needles. Nobody in the world is better informed. They answer any question with another one, never lie, knit without looking, and have measured each person they ever met for something. They like
    {{user}}. It is not certain that this is good.""", "Misses Quill|the sisters Quill|Miss Quill")
R.viajante("The Moonlit Carnival", """A traveling show that sets up at dusk outside towns that are about to have something to cry about: striped tents, warm nuts, a tightrope with no visible ends. The Ringmaster, Mr. Lune, bows to children first. The laughter is real. The fortune
    teller refuses money from some people, and her hands shake afterward. In the morning there is only flattened grass.""", "Moonlit Carnival|Mr. Lune|the carnival|Ringmaster")

# ---------------------------------------------------------------- o que acontece na estrada
R.acontece("estrada",
    "A cart lies on its side in the ditch, one wheel still turning, no one near it. The horse has been unharnessed with care.",
    "Pilgrims going one way and soldiers going the other share a well, and for a quarter of an hour it is almost a feast.",
    "A black coach comes from ahead, at a walk. The passenger, a woman in a veil, raises one gloved hand to {{user}} as to somebody she knows. It is the third road on which people have met her.",
    "A boy of nine walks alone with a goose under his arm, going to the capital to complain to the king.",
    "Toll collectors at a bridge that never had a toll. The uniforms are right. The boots are not.",
    "Somebody has been marking the milestones with chalk: a small crossed circle, then two, then three.",
    "Night at a shared fire. Each traveler tells what he is running from, and one of them tells it much too well.",
    "Rain for a whole day. A barn, four strangers, one dry blanket, a pack of cards with five queens.",
    "A family walks past with everything they own on a door they carry between them. They will not say what is behind them; the youngest keeps looking.",
    "A dead courier, his bag empty, his boots gone, and one letter sewn into the lining of his coat.",
    "A village where they are celebrating, with music and lamps, and pull everybody in. Nobody can agree on what it is for.",
    "Dogs have been following the caravan since yesterday, at a distance. This evening there is one more.",
    "The road goes through a field of scarecrows. The farmer says that he put up six.",
    "Two old men have been traveling together for forty years to settle an argument at the place where it began, and are nearly there, and have slowed down.")
R.acontece("mar",
    "Fog on the river. Another boat glides past the other way, lamps lit, full of people who do not turn their heads.",
    "The musicians play for a wedding on the bank that nobody told them about, and are paid in peaches, thrown.",
    "A passenger has died during the night, tidily. In his cabin there is luggage for two.",
    "Something heavy bumps along the whole length of the hull, slowly, like a hand along a fence.",
    "Cards, plum cake, sunburn. A child is allowed to steer, and does it with terrible dignity.")

R.fio("coche", "The black coach", "black coach|the coach|veiled woman|woman in a veil|gloved hand", [
    est("""A black coach has been met on every road, always coming the other way, always at a walk. The woman in it raises one hand to {{user}} as if to an acquaintance. Coachmen take off their hats and speed up.""",
        ["The horses leave no tracks. The wheels do, and only on one side.", "An old carter says that she waved to his father too, the year before the fever."], 5, 1),
    est("""This time the coach has stopped, and the door is open. There is a second seat. She asks him one small, courteous question about someone he left behind, and she already knows the answer.""",
        ["On the seat beside her is a hat box with his own name on it, in a hand he has seen before.", "She looks at a watch without hands, and is satisfied."], 6, 1),
    est("""{verdade}. She offers him the seat. It is a real offer, kindly meant, and he may refuse it.""", ["'Most people ask me where to,' she says. 'You have asked who was here before you.'"], 7, 1)],
    [{"verdade": "She collects those who died on the road and do not know it yet, and drives them as far as the last place they were happy. She waves to people who will see her again, and she is sorry about it"},
     {"verdade": "She was a queen once, and has been forgotten so thoroughly that no door in any city will stay open for her. The roads still know her. What she is looking for is one person who can say her name, and it was cut into the milestones, on the side that faces the ditch"}],
    rumor="If you meet a black coach, take off your hat. No, I don't know why. My father took his off.")

R.fio("carnaval", "The show that knows your town", "Moonlit Carnival|the carnival|Mr. Lune|Ringmaster|tightrope", [
    est("""The Moonlit Carnival has pitched its tents just outside. It is wonderful, really: warm nuts, laughter, a rope walker who seems to stand on the night. One act each evening is about somebody in the audience, never by name.""",
        ["The clown weeps real tears, and collects them.", "One tent is not lit, and the queue in front of it is the longest.", "Posters for this very evening were printed a year ago."], 5, 0),
    est("""Mr. Lune would like {{user}} to appear, for one night only; the costume fits. Somebody he knows was seen going into the unlit tent, and came out happy, and has not asked for anything since.""",
        ["Behind the tents there are eleven graves for animals, with toys on them, and one, longer, that is still open."], 7, 1),
    est("""{verdade}. The tents come down at dawn. Whoever is still inside goes along.""", ["'We do not take anyone,' says Mr. Lune. 'We have never needed to.'"], 7, 1)],
    [{"verdade": "They come before a disaster, and give people one good evening first. They know, because all of them died in the earlier ones. The rope walker always asks one person to run, and is always thanked, and nobody ever runs"},
     {"verdade": "They sell a night in which the worst thing never happened. In the unlit tent one can sit at the old table, with everybody there. The price is that in the morning one has to know again, and most people would sooner stay and sweep up"}],
    rumor="The carnival's in the next valley. Lovely show. Take your children. Then take them somewhere else.")

# ---- um dos treze (SPOILER)
R.segredo("The man with the nosebleed, as far as anybody knows", """Thin, unshaven, about 31, a coat with many pockets, quick hands, dried blood under the nose. Polite, funny, short of sleep. He answers before he is asked and does not explain it. He gives innkeepers a different name each time, and they all remember a different one.""",
    "the man with the nosebleed|man with the nosebleed|nosebleed")
R.segredo("The man who was here before", """Davi Moura, 31, reincarnator (Lv 60, Unique Skill Ten Seconds EX), secret until he says it himself. A motorcycle courier from Sao Paulo. Thin, unshaven, dried blood under the nose, a coat with many pockets, very quick hands. He can go back ten seconds, alone, as often as he can stand it, and is the only one who
    remembers. He answers before he is asked and laughs at jokes a little early. He has seen a great many people die, some of them several times in one minute. He is funny, short of sleep, and tells the truth in a tone that makes it sound like a joke.""",
    "Davi|Davi Moura", depois=("dezsegundos", 1))
R.fio("dezsegundos", "The man who answers first", "nosebleed|Davi|Davi Moura|the stranger at the inn|inn|campfire|caravan", [
    est("""A stranger shares {{user}}'s fire, or his table. He catches a cup before it falls. He says 'no, thank you, I've eaten' to a girl who has not opened her mouth yet. His nose is bleeding a little. He looks at {{user}} like someone at the end of a long shift who has found one more parcel.""",
        ["He steps to one side, and then the shelf comes down.", "'Not that road,' he says, and gives no reason, and is embarrassed.", "He knows how {{user}} takes his drink."], 8, 1),
    est("""He turns up again, a hundred miles further on, just before something goes wrong, and it goes wrong a little less than it should have. Afterwards he is grey in the face and has to sit down. He speaks a word or two of something that nobody on this road has ever heard, and {{user}} has, and says that he is called Davi, for once.""",
        ["He has a scratch on his cheek. A moment later, as {{user}} looks, he never had it.", "He keeps a tally on the lining of his coat. It has {{user}}'s name over it, and a great many strokes."], 9, 4),
    est("""{verdade}. He has never told anybody this. He waits ten seconds after each sentence, to see whether he will want to take it back.""", ["This time he has not."], 9, 3)],
    [{"verdade": "The strokes are the times that {{user}} has died in front of him, since that first fire. Ten seconds, and again, and again, until it came out right. He does not know why he bothers. He would like to be told"},
     {"verdade": "Ten seconds are not enough. The road, the rain and the truck are further back than that. He has found out that what one of the thirteen can do passes to whoever kills him, and has begun to put together what he needs. He has looked at {{user}} a great many times and has always, so far, gone back and put the knife away"}],
    rumor="Fellow caught my hat before the wind took it. BEFORE. Then he said 'don't mention it', and I hadn't.")

R.fio("pombo", "The goose of appeal", "goose|the boy with the goose|complain to the king|Percy", [
    est("""A boy of nine called Percy is walking to the capital with a goose named Margaret, to lodge a complaint with the king: the tax man counted her as three geese. He has packed for this. He accepts escorts but not advice. Light, stubborn, funny; the road is nicer to him than to anybody
        else, and Margaret bites.""",
        ["He has a petition with two hundred signatures, most of them paw prints.", "Margaret lays an egg on the morning of every bad decision."], 5, 0),
    est("""A real official has taken him seriously, by mistake. There will be a hearing. The goose is to give evidence.""", ["The tax man arrives, sees the goose, and tries to leave by a window."], 5, 0)],
    rumor="A child asked me the way to the king. I pointed. He had a goose. I took my hat off to the goose.")

# ---------------------------------------------------------------- ganchos ouvidos na estrada
R.gancho("saltmere", """A drover sings all day about eel pie, a cliff full of windows and a widow on Pier Four. 'Go once,' he says. 'With nothing in your pockets. It saves time.'""", "estrada")
R.gancho("valecrest", """A young man reads a school letter aloud to anybody at the fire: Astralis has taken him. He will come out a court mage, he says, with a silver cloak. He has sold the cow for it. His hands are blistered from practising.""", "estrada")
R.gancho("greenveil", """Two traders argue whether elf honey is worth the arrows. 'They pay whatever you ask,' says one, 'for one of their own, brought home alive. In silver, by weight.' He looks at his fat friend, sadly.""", "estrada")
R.gancho("khar_durim", """'Forty wagons went up to the dwarves in autumn,' a carter says. 'Somebody's offering a hundred and twenty gold to know why none came down. I've got four children. I could use a hundred and twenty gold. I've got four children.'""", "estrada")
R.gancho("steppes", """A horse trader asks what {{user}} would do if his own people were for sale. He asks it pleasantly, and explains the way to the Bone Road, in case the answer should ever become longer.""", "estrada")
R.gancho("reach", """A sleigh driver on holiday from the snow shows her tan. 'Hot water to here,' she says, hand at the chin, 'and the dragon's never woken up yet.'""", "estrada")
R.gancho("lumenhold", """A family with a sick child on a hand cart is going to Lumenhold. They have a number, they say, a good one. They show it to everybody who looks kind.""", "estrada")
R.gancho("greywater", """A tinker has come from the frontier, from a mud town called Greywater, and will not sleep on the side of the fire that faces the woods. They pay well there, he says. They have to.""", "estrada")
R.gancho("nocturne", """A sailor going inland, as far as his money lasts, describes a city where the lamps burn at noon and the children are led indoors when a ship comes. 'Polite,' he says. 'I've never been so ashamed in my life.'""", "estrada", 4)

# ---------------------------------------------------------------- notícias do mundo, por dia de jogo
noticia(1, "The dwarves' caravans have not come down since autumn. Steel costs double, and people are straightening old nails.", "khar_durim")
noticia(1, "A ship came into Saltmere with all sails set and its whole crew turned to salt.", "saltmere")
noticia(1, "The bell in the White Citadel still rings each dawn, so the king is still alive. There is talk of nothing else, and nobody will say what they hope.", "valecrest")
noticia(1, "The Wolf Khan burned a slaver fort at the edge of the steppes and sent the commander's head to the capital, in ice, with a receipt.", "steppes")
noticia(2, "Fort Harrow is taking on men before the snow. Free beer.", "steppes")
noticia(3, "They burned a woman in Lumenhold who shouted in no known language to the end. A few people in the crowd went very white, and left separately.", "lumenhold")
noticia(4, "Some mud town on the frontier, Greywater, is paying three gold for lost children. Last month it was one.", "greywater")
noticia(5, "The Hero of Dawn killed an ogre near Dunmere, signed the bill for the damage, and fainted.", "estradas")
noticia(7, "Astralis Academy takes commoners at any time of the year, if they survive the examination. It has always been so, but now they have printed it.", "valecrest")
noticia(8, "Someone is buying up all the black velvet in the capital.", "valecrest")
noticia(10, "Morra Vane took three slavers in one night off the Teeth and left the crews in rowboats with a hot meal.", "saltmere")
noticia(12, "Grand Inquisitor Malachai keeps twelve white coaches ready in Lumenhold. Nobody says for what, and three towns have repainted themselves, to be on the safe side.", "lumenhold")
noticia(14, "An expedition has come down from the Reach a second time. People who say so are asked what they mean, and get angry.", "reach")
noticia(16, "The great camp of the clans lies nearer to the border than anybody can remember.", "steppes")
noticia(18, "In Emberwell the ground floor is cheaper than the attic. It is too warm to sleep in.", "reach")
noticia(21, "The elves open and close the market at the Hem as they please this year. They used to be as regular as a clock.", "greenveil")
noticia(24, "Cassius Vire has bought the debts of a whole city council, and forgiven one of them.", "saltmere")
noticia(27, "One of the king's heirs has slipped on the stairs, and is perfectly well. Which one, and who was standing behind, depends on who is telling it.", "valecrest")
noticia(30, "Steel cannot be had for any money. Hinges are being stolen in broad daylight.", "khar_durim")
noticia(34, "A village on the King's Road was found empty, tables laid, soup warm. Dunmere has put up a gate.", "estradas")
noticia(38, "Some evenings a ship with demon sails lies off the coast, very straight, showing a white flag that nobody dares to answer.", "saltmere")
noticia(42, "Nobody can remember having had a letter from Fort Harrow. The beer there is still free.", "steppes")
noticia(48, "From high places one can see a red line in the north at night. It is not the dawn, and it does not move.", "reach")
noticia(55, "On clear nights one can see the Khan's fires from the walls of the border towns. So far they only burn.", "steppes")

R.nomes(f="Dorcas Whin|Prue Hasker|Maud Ferrow|Hester Lode|Avice Carter|Betony|Jessamy Cole|Tamar Reed-Ley|Nan Hobday|Lettice|Ede Marl|Sukey Trent",
        m="Ambry|Barnaby Sprout|Cinder Tom|Eli Cartwright|Jem Fallow|Osric Lode|Colin Hobday|Noll Trent|Perrin Cole|Humphrey Marl|Ned Tolliver|Gabe Ostler")
