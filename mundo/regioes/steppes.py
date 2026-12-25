# As Fang Steppes, terra dos clãs beastfolk: um povo que está para ganhar uma guerra e perder a si mesmo.
# ATENÇÃO, SPOILERS: os R.fio contam os segredos da região.
from . import Regiao, est

R = Regiao("steppes", "The Fang Steppes", "the steppes", perigo=12, sem="goblin", chamam="the steppes|the steppe|the beastfolk|the clans|the grasslands",
           parece=r"steppes?|plains|nomad\w*|grass(?:land|lands|y)?|tribes?|clans?|horse(?:men|s| lords?)?|beast(?:folk|men|kin| people)|wolf ?folk|cat ?folk|orcs?|tents?",
    nomes="Fang Steppes|the steppes|the steppe|Moving City|Fort Harrow|Salt Lick|Bone Road|Singing Stones|Widow's Hill|Brandt's Stake|Grass Sea|Red Ford",
    visao="""Endless grass east of the kingdom, under a sky with nothing in the way. Home of the beastfolk clans, wolf, fox, cat, bear and hawk: people with animal ears and tails, sharp senses, strong bodies and long memories. No walls, no locks, no
    writing; laws, debts and maps are sung, and a wrong note starts arguments. Whoever eats at your fire is safe for three days; on the fourth morning it is another matter. Lorvanian slavers raid every summer. This year Ulgar the Wolf Khan
    has brought the clans around one fire for the first time in history, and in spring they will ride on the border forts. Everybody is proud, and everybody is afraid of something they do not say. Outsiders are looked at, smelled and
    fed. Proof of having freed a slave opens every tent; a slave brand on somebody's neck is never mentioned first. The open grass is rank D country by night; the camps are safe.""",
    longe="The endless grass east of the kingdom, home of the beastfolk clans. A Khan has united them, and in spring they will come for the slavers and for everyone who bought from them.")

R.terra(campo="Singing Stones|Widow's Hill|Grass Sea|Fang Steppes", ruina="Brandt's Stake")

R.povoado("Moving City", "Khan's fire|Mothers' Tent|the great camp|war camp",
    chegada="""a hill that turns out to be smoke, a noise that turns out to be forty thousand people packing. The whole city is on wheels, on horses, on backs, and is setting itself up again in front of him in the time it takes to water a horse. A
    child of five with fox ears takes his hand, smells it, and announces to everyone what he had for breakfast.""",
    apelidos={"Kettu": "inn|a bed|room for the night|trader|market|fixer|matchmaker", "Ulgar": "khan|king|ruler", "Bortha": "elders?|council|mothers", "Dogan": "wrestler|wrestling|bear", "Jonas Krug": "engineer|siege engines?|prisoner",
              "Yeva": "guards?|riders?|warriors?|sentr(?:y|ies)", "Shaman Oyu": "healer|shaman|medicine", "Mothers' Tent": "court|law|judge"})
R.povoado("Fort Harrow", "Fort Harrow|the fort",
    chegada="""a square of logs on a bare hill, a clean flag, a bugle exactly on time. Everything is painted. The sentry salutes, asks for the password, and when {{user}} does not know it, tells him.""",
    apelidos={"Emmerich Vole": "commander|captain|officer", "Fort Harrow": "barracks|tavern|beer|a bed|garrison|soldiers?|guards?"})

R.lugar("The Moving City", """The great camp of the clans: forty thousand people, twice as many horses, felt tents in rings, each clan with its own smell and its own drum. It moves at every new moon and has done so for eleven months. Streets have names that move
    with them. Spicy skewers, mare's milk, wrestling at dusk, and more smiths each week.""", "Moving City|the great camp|war camp", "Moving City")
R.lugar("The Khan's Fire", """A fire that has not gone out since the clans swore. Anyone may come to it and speak for as long as they can hold a burning stick. Disputes are short, and wise, and smell of hair. On the far side of it lies a saddle for each
    chief, and one saddle nobody uses.""", "Khan's Fire|the great fire", "Moving City")
R.lugar("The Mothers' Tent", """A low white tent in the middle of everything. Nine old women, one from each great family, who can unmake a khan by turning his bowl upside down. They sew while they listen. No weapon and no title goes in. Boots are left outside, and it is
    understood that some of them are not picked up again.""", "Mothers' Tent|the Mothers", "Moving City")
R.lugar("The Bone Road", """The skeleton of a dragon, two miles from jaw to tail, polished by the wind; caravans travel inside the ribs, out of the sun, and a market lives in the skull. Oaths made between the teeth cannot be taken back. At night the whole thing
    hums.""", "Bone Road")
R.lugar("The Singing Stones", """A ring of tall stones with holes in them, each of which sounds in a different wind. The clans read the weather, the seasons and bad luck from the chord. This year there is a note in it that nobody has a song for.""", "Singing Stones")
R.lugar("Widow's Hill", """A hill covered with kites, one for each of the dead, flown by whoever loved them. When a string breaks, people say: now he has stopped worrying. Since the war was sworn, children have been making kites in advance.""", "Widow's Hill")
R.lugar("Salt Lick", """The truce market at the border: Lorvanian and beastfolk traders back to back in one square, no blades longer than a finger. Horses, felt, medicines, iron. The two languages have made a third one here that has forty words for 'maybe'.""", "Salt Lick")
R.lugar("Brandt's Stake", """A slaver fort, burned black. The gate is still locked, because nobody inside had time to open it. The Khan has forbidden anyone to bury what is there, and the grass has not grown back, and riders look at the other side of the road when
    they pass.""", "Brandt's Stake")
R.lugar("Fort Harrow", """The last post of Lorvane: a log fort for two hundred men on a bare hill. The beer is famous, the reports to the capital are punctual, and the pay arrives on the first of the month. Recruits come every autumn. The garrison is polite, tanned,
    and does not like to be counted.""", "Fort Harrow", "Fort Harrow")

R.gente("Ulgar, the Wolf Khan", """Lv 79, 50, grey wolf ears, one torn; huge, quiet, hoarse. He was sold twice and escaped twice, and can name every buyer. Eats last. Remembers the name of each rider's horse. He would welcome any outsider who kills slavers, and
    he is honest: he says that he will burn cities. At night he walks among the tents of the children, without going in.""", "Ulgar|Wolf Khan|the Khan", "Moving City")
R.gente("Old Mother Bortha", """Eldest of the Mothers, 91, wolf, blind, four teeth. Brought Ulgar into the world, slapped him for being late, and may be the only one who still would. Smells a lie at ten steps, and says 'eat something' instead of saying so.""", "Bortha|Mother Bortha", "Moving City")
R.gente("Yeva Wolf-Daughter", """Ulgar's daughter, 28, Lv 43, commander of the first riders: scarred lip, black wolf ears, laughs with all her teeth. Loves her father and wants the war more than he does. She was nine when she was carried off, and eleven when he came for her.
    She has never asked what took him so long.""", "Yeva|Yeva Wolf-Daughter", "Moving City")
R.gente("Kettu", """Foxfolk fixer, trader and matchmaker, 40, red coat, two tails' worth of opinions. Finds a bed, a horse, a buyer or a husband within the hour and takes one tenth of each. Has never been wrong about a couple, and has never been thanked before the
    second year.""", "Kettu", "Moving City")
R.gente("Dogan the Bear", """Bearfolk wrestler, champion of the clans, 33, as wide as a cart. Lv 31, Iron Grip (C), Thick Hide (C). Apologizes before each throw. Embroiders flowers, extremely well, and everybody has had the sense to admire it. He does not want to go to war and
    has told no one but his horse.""", "Dogan", "Moving City")
R.gente("Jonas Krug", """A Lorvanian engineer, prisoner and guest, 45, spectacles mended with horsehair. Builds siege engines for the Khan in exchange for the lives of his company. They are the best thing he has ever made. He has put one small mistake in each,
    and cannot sleep, and has begun to take them out again.""", "Jonas|Krug|Jonas Krug", "Moving City")
R.gente("Shaman Oyu", """Catfolk healer, 60, silver whiskers, seven bells in her hair. Sets bones, burns herbs, talks patients out of dying as if it were a bad habit. She listens to the Singing Stones every morning and has recently begun to pack.""", "Oyu|Shaman Oyu", "Moving City")
R.gente("Captain Emmerich Vole", """Commander of Fort Harrow, 38, mild, freckled, a uniform a little too long in the sleeves. Runs the cleanest fort on the border and asks each visitor, over an excellent dinner, how long they mean to stay and who knows that they are here.
    He writes beautiful letters.""", "Emmerich|Vole|Captain Vole", "Fort Harrow")

R.companhia("Tsera", "Tsera",
    quem="""Tsera of the Hawk clan, 26, scout (Lv 27, Keen Eyes C, Archery C, Wind Step: broken)]
    Lean, sun-dark, amber eyes, brown and white feathers from shoulder to wrist; hawkfolk glide on the wind from cliffs, and slavers cut hers when she was nineteen. They grew back wrong. She climbs every high thing she sees, stands
    at the edge with her arms a little open, and comes down by the stairs. Quick, mocking, restless; sings while she aims. Sends a third of her pay to the man who cut her loose, a drunk Lorvanian clerk who does not
    remember it. She wants the Khan's war to happen, and cannot say what she wants on the day after.""",
    coracao="""She falls in love like weather: suddenly, all over the sky, denying it. Races, dares and night rides are how she talks. She cannot stand to be carried, helped up or called brave. Somebody who climbs up and simply stands beside her is
    allowed to stay.""",
    arco=["{steppes} She steals {{user}}'s hat at a gallop and makes him ride for it.",
          "She shows him a lookout only hawks use, and is furious when he manages the climb.",
          "He sees her at the edge at dawn, arms open. She says that she was drying her sleeves.",
          "{steppes} The slaver who held the shears has come to Salt Lick under truce, old and ill, to sell a horse.",
          "Shaman or smith, silk or skill: there is a way to mend the feathers, and it would hurt, and it might fail, and she is more afraid of its working.",
          "She jumps. She does it on a day without any danger or reason, in front of only one person.",
          "She asks him to come along to whatever is on the other side of the war. She has never thought of there being an other side."],
    fora="""Cities make her climb: she sleeps on bell towers and eats on roofs. She smells slavers across a square and goes very quiet. Closed windows, soft beds and the word 'please' from anybody in uniform make her laugh, and not
    kindly.""")

R.fio("cavalo", "The mare that comes back", "grey mare|riderless horse|the mare|lost patrol|the nine|the patrol", [
    est("""Each dawn a grey mare walks into the Moving City, saddled, without a rider; she drinks, and at dusk she walks out again to the east. She belonged to a patrol of nine who rode out a month ago. Nobody stops her: a horse has a right to its work.""",
        ["Every morning there is a fresh knot in her mane. Knots are words, and these are the same words each day.", "The water skin on her saddle is always full, and tastes of snow, in this heat.", "She has been shod by a smith who died in spring."], 7, 0),
    est("""She lets {{user}} follow. She walks east all night, and toward morning the grass stops moving, although the wind has not. {onde}.""",
        ["Nine cooking fires burn without getting any smaller.", "'You are early,' says the sentry, and gives a password that was changed a month ago."], 8, 1),
    est("""{verdade}. The mare could be kept from going back; then nobody would ever know. She looks at {{user}} as if it were his turn to say something.""", ["In the camp a boy of nineteen ties the knot into her mane every evening, whistling, and does not know why he is crying."], 9, 1)],
    [{"onde": "The nine are there, sitting around a pot, and ask what has kept the relief so long; they have been here since this morning",
      "verdade": "The same evening has been coming back to them for a month. One of them died on the first night and the world cannot write it down, so it begins again. Each day one of the nine remembers a little more, and screams, and by dusk has forgotten. It will end when somebody buries the ninth where the others can see it"},
     {"onde": "In a fold of the hills there is a green valley with a stream, nine tents, somebody's washing and no sound of drums",
      "verdade": "They are not lost. They found a place without a war in it and could not make themselves ride back. They send the mare each day with the same words, 'still searching', so that no one will come to look. One of them has a father at the Khan's fire who goes to the edge of the camp every dawn"}],
    rumor="She came in this morning again. Somebody had plaited her tail.")

R.fio("forte", "The flag over Fort Harrow", "Fort Harrow|the garrison|the fort|Vole|Captain Vole|recruits", [
    est("""Fort Harrow is the best-run post on the border. The flag is clean, the bugle is on time, the beer is excellent. Recruits come every autumn and never write home, and no one in the capital has complained, because the reports are so
        good.""",
        ["The sentries salute with the wrong hand.", "Two hundred names on the roll, and washing lines for forty.", "All the letters home are in the same beautiful handwriting."], 6, 0),
    est("""They are very friendly, and they would like {{user}} to stay for the winter, and the gate sticks. {pista}.""", ["Behind the chapel there are many graves, well kept, and none of them has a rank on it.", "The cook has wolf ears under her cap."], 8, 1),
    est("""{verdade}. In spring forty thousand riders will come over that hill, and the only thing between them and the farms is a clean flag.""", ["Captain Vole has a drawer of answers from mothers. He has replied to every one."], 9, 1)],
    [{"pista": "At night the whole fort speaks the language of the steppe", "verdade": "The garrison died of fever two winters ago. The people who washed for them, cooked for them and were their prisoners buried them, put on the coats and kept the bugle going, because the flag holds the Khan off and the pay feeds eleven villages. Recruits are told the truth on the third day, and may stay, or be walked home by the long road"},
     {"pista": "At night a closed wagon leaves, heavy, and comes back before light", "verdade": "The officers used to sell each autumn's recruits across the border and write the letters home themselves. Vole was in one of those wagons. He came back alone, killed them, all six, in one evening, and has been answering the mothers ever since, because he cannot think of how to stop"}],
    rumor="My nephew's at Fort Harrow. Happy as a lark. Writes every month. Funny, he never used to be able to write.")

R.fio("khan", "Three cups for the Khan", "Ulgar|Wolf Khan|the Khan|poison|poisoned|assassin|Bortha|Mothers' Tent|Yeva", [
    est("""Somebody has tried to kill Ulgar three times in a month, each time a little less seriously: a poison that only made him sleep, a saddle girth cut where he was sure to see it, an arrow in the pillow beside his head. The camp wants a spy to skin,
        and {{user}} is new.""",
        ["The dose was measured by somebody who knows his weight.", "The arrow was shot from inside the ring of tents, and none of the dogs barked.", "The cut in the girth is a beautiful piece of sewing work, backward."], 7, 0),
    est("""Everyone the camp suspects is innocent of this and guilty of something else. {falso} will be blamed at the next fire unless somebody has a better story. Ulgar does not ask {{user}} who did it. He asks whether it is well done.""",
        ["One bowl in the Mothers' Tent is standing upside down already, and has been covered with a cloth.", "Yeva has not asked who wants her father dead. She asks everybody how he is sleeping."], 8, 1),
    est("""{verdade}. If it is said aloud at the fire, the clans go home and the slavers come back in summer. If it is not, somebody innocent pays for it on Thursday.""", ["Ulgar pushes a cup across to {{user}}. It is the fourth one. 'You choose,' he says."], 9, 1)],
    [{"falso": "Jonas Krug the engineer", "verdade": "It is the Mothers. They are not trying to kill him; they are asking him to stop, the only way a khan can be asked. They gave the clans one man to follow, and have seen what he will be once he has won"},
     {"falso": "Dogan, who has been overheard telling his horse that he does not want to fight", "verdade": "Ulgar did it himself, twice, because nothing holds the clans together like fear for him. He did not do the third one. He is almost sure that it was his daughter, and is proud of the shot"}],
    rumor="They say the Khan can't be killed. They say it a little too often, if you ask me, and too close to his tent.")

# ---- uma dos treze (SPOILER)
R.segredo("The drummer, as far as anybody knows", """A tall woman of 29 with a shaved head and taped fingers, called Wanjiru. The clans take her for a freed slave from the south, and change the subject. She laughs before the joke is over, taps on tables, tent poles and her own ribs, and when she notices it she sits on her hands. About her drum
    people say only that it is loud.""", "Wanjiru|Wanjiru Kamau|the drummer")
R.segredo("The drummer", """Wanjiru Kamau, 29, reincarnator (Lv 55, Unique Skill Cadence EX), secret; the clans think she is a freed slave from the south who does not talk about it. A session drummer on Earth. Tall, shaved head, taped fingers, laughs before the joke is over. When she beats time, everybody on her side
    fights in step with her, farmers like veterans, and nobody can stop before she does. She has not slept a whole night since the first battle. She taps on tables, tent poles, her own ribs, and when she notices she sits on her hands.""",
    "Wanjiru|Wanjiru Kamau|the drummer|the drum", depois=("tambor", 1))
R.fio("tambor", "The drum that is not in the songs", "the drum|the drummer|drums|Wanjiru|Khan's fire|Moving City|the first battle", [
    est("""The clans have a song for every drum they own. There is one more, and there is no song about it. Riders who have fought beside it do not boast, which is not like them. They eat a great deal, and tap on their bowls, all together.""",
        ["Men who had never held a spear came back from that battle without a scratch, and wept for two days.", "Old horses walk in step when a certain woman goes by.", "Two enemies stopped fighting in the mud because their hearts had begun to beat in the same time. They have not spoken of it since."], 7, 0),
    est("""She plays for {{user}} one evening, with two fingers, on a saddle, very softly, something from Earth. The whole camp goes quiet, and after a while the whole camp is breathing with it. She stops at once, and is sick behind the tent.""",
        ["She has asked three smiths to make her a drum that is badly made.", "Forty riders sleep around her tent. They say it is an honor. They all face inward."], 9, 1),
    est("""{verdade}. In spring they want to ride, and they want her in front.""", ["She has taught {{user}} one rhythm, the one that ends."], 9, 2)],
    [{"verdade": "She is as good as a prisoner here, and loved like a daughter by those who hold her, and cannot find anybody to be angry with. She has worked out what it would take to stop: both of her hands"},
     {"verdade": "It was she who brought the clans around one fire. She was homesick, one night, and played, and forty thousand people came. She has never dared to say that it is not the Khan whom they are following. He knows. He is afraid of the day on which she gets tired"}],
    rumor="We don't sing about that drum. You can ask. We just don't. ...Was I tapping?")

R.fio("corrida", "The Long Ride", "the Long Ride|bride race|the race|Kettu", [
    est("""Once a year everybody who is grown and unmarried rides out at dawn, and whoever is caught by sunset owes the catcher a supper and one honest answer. Kettu has entered {{user}}'s name. She has also taken bets. Light, fast, a little flirtatious; half the clan has an
        opinion.""", ["His horse has been fed onions by an admirer or an enemy.", "Three people have asked casually which way he means to ride.", "Dogan is riding too, on the only horse that can carry him, extremely slowly, with flowers."], 5, 0),
    est("""Supper by the fire, one honest answer owed, and everyone within earshot has stopped chewing.""", ["Kettu holds out her hand for her tenth of it."], 4, 0)],
    rumor="You're not married, are you? No? No reason. Can you ride?")

R.acontece("campo",
    "A line of kites on the horizon, very high, and no one holding the strings.",
    "Two riders gallop past, stop, come back, smell {{user}}, argue about it, and gallop on.",
    "A foal is born in the middle of everything, and the column of ten thousand waits.",
    "A burned wagon with a Lorvanian crest, and in front of it, set down neatly in a row, eleven open collars.",
    "Somebody has left a cooking fire burning, and meat, and a cup: guests expected, no one in sight.",
    "The grass lies down in a line, half a mile long, as if something were being dragged, and there is nothing there.",
    "A storm walks along the edge of the world on legs of lightning, all evening, without a sound.")
R.acontece("cidade",
    "Wrestling at dusk. Dogan bows, apologizes, and throws a man over a tent.",
    "An old woman sings a debt from forty years ago, all nine verses, at the man who owes it, in front of his grandchildren.",
    "A freed slave has come home after sixteen years and cannot speak the language. Her mother feeds her, and feeds her, and talks about the weather with her hands.",
    "Children play at the war. Nobody wants to be Lorvane, so they have made a goat be Lorvane, and it is winning.",
    "The city moves today. In an hour the street where he slept is grass, and a dog is looking for its house.",
    "Yeva's riders come in with prisoners, and it becomes quiet, and then a drum begins.",
    "A feast: skewers so hot that a man from the bear clan weeps, and is given a prize for it.",
    "Somebody has hung a small, badly made kite on {{user}}'s tent, with his name on it.", em="Moving City")

R.gancho("greywater", """A tracker drops a piece of bark on the blanket: an arrow scratched on it, goblin work, from the woods by a town called Greywater. 'They are running too,' he says. 'Everything in the west has begun to run. I would like to know from what.'""")
R.gancho("saltmere", """Yeva has a list of names. All of them live in Saltmere, on the cliff, in white houses. She would give the best forty horses of the first herd to anyone who came back with the plan of one particular cellar.""", dia=2)
R.gancho("khar_durim", """Three beautiful axes with the runes filed off, bought from a dwarf who wept. The Khan turns one over. 'They would sooner sell their beards,' he says. 'Someone should go and ask them what is wrong.'""")
R.gancho("valecrest", """A Lorvanian envoy is waiting at Salt Lick for the ninth day with a peace that needs one more signature, from the capital, from any of the three who might be king.""", dia=3)
R.gancho("lumenhold", """An old bearfolk warrior means to walk to Lumenhold. His son is there, he says, among the roses. He was told that he smiles now. He never used to smile.""", dia=2)
R.gancho("reach", """The hawks have come down from the north a month early, and say that the mountain is warm.""", dia=2)

R.bicho("Dust fox", "dust fox, dust foxes", (6, 12), "fera", "campo deserto", {"Scent Ghost": "E", "Leap": "E"},
        "is never where it smells; two of them can lead a hunter in a circle all day", "sweet things, and its own curiosity", "his own scent, fresh, in front of him", "pequeno", "a pair")
R.bicho("Razor crane", "razor crane, razor cranes", (14, 21), "fera", "campo pantano", {"Wind Step": "D", "Keen Eyes": "E"},
        "dances first, beautifully, and then the wings come down", "it cannot bear to be ignored", "grass cut off evenly at the height of a knee", "normal", "a ring of five")
R.bicho("Thunder ox", "thunder ox, thunder oxen", (21, 29), "fera", "campo deserto", {"Thunder Hoof": "D", "Thick Hide": "C"},
        "stamps, and whoever is standing falls down; then it comes over to look", "it follows its leader anywhere, even off a cliff", "cups trembling long before there is dust", "bruto", "a herd")
R.bicho("Grass lion", "grass lion, grass lions", (25, 33), "fera", "campo", {"Ambush": "C", "Terrifying Roar": "D"},
        "lets the herd bring the prey to it, and stands up when it is already too late", "fire, and a herd of its own prey turned around", "every bird leaving one patch of grass", "bruto", "one, with three sisters behind him")

R.nomes(f="Altan|Nergui|Sabe|Enkhe of the Cats|Vixa Red-Ear|Togra|Mirel Three-Rivers|Hulan|Osha|Bayar of the Bears|Zaya|Tuva Longstride",
        m="Batu Half-Tail|Erden|Skarn of the Wolves|Timur Saltfoot|Ogh|Rasko Fox|Kenn Greymuzzle|Jochi|Arvo|Bohr of the Bears|Sulde|Tarkan")

# Primeira vez que cada companheira cruza o caminho dele. O jogo sorteia uma, com espaço entre elas, e só na terra dela.
R.encontro("Tsera", "", """A rider passes at full gallop, and whatever {{user}} had on his head or shoulder goes with her. She stops on the next rise, feathers along both arms, and looks back to see if he can ride. Tsera, of the Hawk clan. She will give it back. She wants to see how he asks.""", pula=True)
