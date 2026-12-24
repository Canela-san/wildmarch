# Lumenhold, a cidade santa: a misericórdia como indústria.
# ATENÇÃO, SPOILERS: os R.fio contam os segredos da cidade.
from . import Regiao, est

R = Regiao("lumenhold", "Lumenhold, the holy city", "Lumenhold", sem="goblin", perigo=-2, chamam="the holy city|the white city",
           parece=r"holy|cathedral|church|temple|pilgrim\w*|convent|monaster\w*|priest\w*|nuns?|goddess|sacred|saints?|paladins?",
    nomes="Lumenhold|the Waiting|Pilgrims' Causeway|Grand Cathedral|Lake of Candles|House of Ashes|Bread Cloister|the Scriptorium",
    visao="""The holy city of the Church of the Radiant Goddess: white walls on a lake, bells every hour, streets washed twice a day. Pontiff Aurelian VII is 140 years old. Healing is given for coin, for service or by number, and
    a saint does what coin cannot. Nobody in the city coughs; a man who coughs is led away, kindly. Across the water, at the far end of a two-mile causeway, lies the Waiting, a camp of six thousand sick people with
    numbered tickets. People here are gentle, orderly and quick to report; they say 'with light' instead of goodbye, and look at a stranger's status window before his face. White masks are inquisitors, and conversation
    dies one table ahead of them. Bread is free and very good. For anyone whose window shows ??? this is the most dangerous street in the world, and the cleanest.""",
    longe="The white city of the Church, on a lake two days below the capital. A living saint heals the sick there if they wait long enough. False souls are burned there, on a schedule.")

R.terra(cidade="Grand Cathedral|House of Ashes|Garden of the Reformed|Lake of Candles", estrada="Pilgrims' Causeway|Causeway")

R.povoado("Lumenhold", "Grand Cathedral|House of Ashes|Bread Cloister|Scriptorium|Folded Hands|Garden of the Reformed|Lake of Candles",
    chegada="""first the bells, over water, before there is anything to see. Then the causeway: two miles of white stone that everybody walks barefoot, with a man selling shoes at one end and buying them at the other. At the gate a nun
    washes his feet, asks for his name, and turns a small round mirror over in her palm without quite looking at it.""",
    apelidos={
        "Folded Hands": "inn|innkeeper|a bed|room for the night|lodging|tavern",
        "Fabian Loke": "ticket|number|healing line|the line|a place in line",
        "Goodman Ferrar": "executioner|pies?|baker",
        "House of Ashes": "tribunal|trial|jail|prison|interrogation",
        "Brother Quire": "books?|scribe|monks?|library|archive",
        "Mother Radegund": "nuns?|convent|sisters|bread",
        "Doctor Sunnifa Lund": "doctor|healer|medicine|fever", "Harke": "receptionist|guild clerk|guild|quest board|bounty|bounties|guildmaster",
        "the Waiting": "the sick|the camp|tents|pilgrims?",
        "Grand Cathedral": "cathedral|temple|church|mass|service",
    })
R.povoado("The Waiting", "the Waiting|tent city|ticket booth",
    chegada="""six thousand tents in rows as straight as print, each with a number on a stake. It is quiet. Children play the game of being healed. A woman sweeps the mud in front of her tent into a pattern, and starts again.""",
    apelidos={"Fabian Loke": "ticket|number|the line", "Old Wat": "gravedigger|graves?|dead", "Doctor Sunnifa Lund": "doctor|healer|medicine|fever"})

R.lugar("The Pilgrims' Causeway", """Two miles of white stone across the lake, walked barefoot by law. Shoe sellers at both ends do very well. Halfway over there is a bench where people turn back, and a monk who writes down how many. In fog the bells
    are the only way to know which end is which.""", "Causeway|Pilgrims' Causeway", "Lumenhold")
R.lugar("The Grand Cathedral", """A dome like a second moon. Four thousand candles, a choir that sings in shifts so that the sound has not stopped for ninety years. Behind the altar a stair goes up to the Pontiff's rooms and another goes down, and
    the second one is worn deeper. The Summoning Circle lies under a carpet in the crypt.""", "Grand Cathedral|Summoning Circle", "Lumenhold")
R.lugar("The Waiting", """The camp of the sick on the far shore. Everyone holds a numbered ticket for a miracle; the numbers move a little every day, and people are proud of how orderly it is. There is a market in numbers, a school, a choir of
    coughs at night. Nobody is allowed to die in the healing line, so those who are about to are helped, gently, out of it.""", "the Waiting|healing ticket|healing line", "The Waiting")
R.lugar("The House of Ashes", """The Inquisition's tribunal: a handsome building with good light, comfortable chairs, and a drain. A trial takes one afternoon. The accused is offered water, a cushion and the chance to thank the court. Records are kept
    in a beautiful hand. The square outside is washed on burning days before the crowd arrives, and again after.""", "House of Ashes|tribunal", "Lumenhold")
R.lugar("The Bread Cloister", """Forty nuns under a vow of silence bake for the entire city from two in the morning. The marks they cut in the crust look like decoration. They are gossip, and half the city can read a little of it. Mother Radegund, 66,
    forearms like a smith, laughs without making a sound.""", "Bread Cloister|Radegund|Mother Radegund", "Lumenhold")
R.lugar("The Scriptorium", """Two hundred monks copy every book in the kingdom, by windows, in silence. In a smaller room without windows eleven others, the correctors, go through the finished copies and take one word out of each. They do not know what
    the word was: they are told where to look, and how long it is.""", "Scriptorium|correctors|corrector", "Lumenhold")
R.lugar("The Garden of the Reformed", """Terraces of white roses below the cathedral, tended by false souls who 'accepted the light' instead of the fire. They are healthy, kind and always smiling. Pilgrims bring their children to look at them, as
    proof that the Church is merciful. They answer every question with the same small bow.""", "Garden of the Reformed|the Reformed|gardeners", "Lumenhold")
R.lugar("The Lake of Candles", """At dusk everybody who has lost someone sets a candle on the water. The lake is shallow, and warm in one place, and nobody fishes there. When the wind drops, the lights gather by themselves over the same spot.""",
        "Lake of Candles", "Lumenhold")
R.lugar("The Folded Hands", """An inn for respectable pilgrims, 40 copper, thin soup, thick blankets, a prayer painted on every ceiling so that it is the first thing one sees. Goodwife Tilda Moan runs it, talks in sighs, and reports anyone who
    does not sigh back.""", "Folded Hands|Tilda|Tilda Moan", "Lumenhold")

R.gente("Pontiff Aurelian VII", """140 years old, carried in a chair, paper skin, a young man's voice. Blesses crowds at noon on feast days and remembers the names of people's grandparents. He is fed by one person only. When he is tired the bells ring, and
    a little later he is not tired any more.""", "Aurelian|the Pontiff|Pontiff")
R.gente("Grand Inquisitor Malachai Venn", """Lv 84, 60, thin, soft-voiced, sincerely devout. Soulsight: he sees a ??? from a hundred meters, as other people see a lit window. He lives in one bare room, feeds sparrows and weeps at every burning, truly. He has
    never been wrong and prays every night to be told that he has.""", "Malachai|Malachai Venn|Grand Inquisitor")
R.gente("Fabian Loke", """The ticket seller of the Waiting, 41, round, helpful, clean collar. He gives everyone an honest number and an honest guess of how long. Better numbers can be had. He keeps a drawer of tickets handed back, and cannot say
    why he does not burn them.""", "Fabian|Loke|Fabian Loke")
R.gente("Goodman Ferrar", """The city's executioner, 52, mild, enormous, an apron over his leathers. The kindest person in Lumenhold: he learns the condemned person's favorite food. Bakes pies on his days off and wants to enter them in the Festival of
    Loaves, but nobody will stand next to him in a queue.""", "Ferrar|Goodman Ferrar")
R.gente("Brother Quire", """A corrector of the Scriptorium, 38, ink-stained, short-sighted, a small tremor in the cutting hand. Has removed one word from nine thousand books. Lately, when he is tired, his fingers tap a rhythm on the table; he hides the
    hand under the other one when he sees it.""", "Quire|Brother Quire")
R.gente("Sofia Reyes, Hero of Mercy", """Summoned from Earth a year ago, 26, Lv 58, healing and barriers. Curly hair tied up with a bandage, dark circles, warm hands. Works in the Waiting whenever she is not guarded, which is less and less often. Asks
    careful questions about where her power comes from, and is given flowers.""", "Sofia|Sofia Reyes|Hero of Mercy")
R.gente("Marcus Webb, Hero of Judgment", """Summoned from Earth, 31, Lv 61, spear. A tidy, courteous man who has finally been told what he is for. He believes every word. He writes to his dead wife every evening and reads her the list of the day.""",
        "Marcus|Marcus Webb|Hero of Judgment")
R.gente("Harke, the guild's man in Lumenhold", """The Adventurers' Guild is only tolerated here: one room over a candle shop. Harke, 50, unshaven, has eleven quests on a board with space for a hundred, most of them for escorting coffins home. He is very glad
    to see anyone and will talk until it gets dark. One sheet pays far too well: 'Greenveil. Fetch back a book. Ask for the archivist. 60 gold'.""", "Harke")
R.gente("Old Wat", """Gravedigger of the Waiting, 70. Starts digging before he is called, always the right number, always the night before. If asked how he knows, he says that his knee tells him, and asks not to be asked.""", "Old Wat|Wat", "The Waiting")
R.gente("Doctor Sunnifa Lund", """A real doctor, 36, in a camp that waits for miracles: grey braid, boots, no patience. Fever powder, clean needles and rude honesty for whatever people can pay. She has cured more people than the saint and nobody has ever
    kissed her hand. She keeps a map of the tents, with pins in it, and turns it to the wall when somebody comes in.""", "Sunnifa|Lund|Sunnifa Lund", "The Waiting")

R.companhia("Elara", "Elara|Saint Elara",
    quem="""Elara, called the Living Saint, 27, reincarnator (Lv 31, Unique Skill: Miracle EX)]
    On Earth she was a night nurse; here she heals any wound, curse or disease with a touch, and even the newly dead. She lives in a gilded cell with a lovely view and a door that has no handle on the inside. Thin, freckled,
    cropped brown hair under the veil, chapped hands, a filthy sense of humor nobody expects from a saint. She remembers patients, not prayers. She asks each guard how he slept. She has tried to leave four times, and each time
    somebody else was punished for it, so she stopped trying where they could see. She has not been outside in the rain for three years.""",
    coracao="""She has been touched by thousands and held by nobody. She distrusts awe and warms to people who are rude, useful or hungry. Being asked what she wants makes her go quiet for a long time. She loves like a nurse: practical,
    teasing, stubborn, at three in the morning.""",
    arco=["{lumenhold} From behind a grille she heals {{user}} in a crowd, feels what he is, and says one word of English under her breath.",
          "{lumenhold} A note comes in a loaf of bread: she wants to know who won something, a match, an election, anything, and whether it is still raining there.",
          "{lumenhold} She asks him to find out one thing for her: how the people she healed are doing. Nobody has ever given her a straight answer.",
          "{lumenhold} The way out exists for one night. She will not take it unless somebody makes sure that nobody pays for it this time.",
          "Outside, she stands in the rain for an hour and then steals an apple. She is very bad at being ordinary, and radiant at it.",
          "She must decide what to do with her hands: every healing costs something, and now she knows what.",
          "She asks {{user}} to stop her if she ever starts to like being called a saint."],
    fora="""Out of the white city she wears a boy's coat and a terrible hat, sleeps through noise like a soldier, haggles badly and with joy, and cannot walk past somebody who is sick without her hands beginning to shake.""")

R.fio("jardim", "The gardeners who smile", "Garden of the Reformed|the Reformed|gardener|gardeners|reformed souls|accepted the light", [
    est("""Below the cathedral, false souls who accepted the light prune the white roses. They are well fed, calm and always smiling. Everyone finds it moving. It would be bad manners to find it anything else.""",
        ["They all cut at the same angle, at the same moment.", "One hums a tune from Earth, stops in the middle of a bar and politely asks {{user}} the time. A minute later he asks again.", "There are eleven gardeners and twelve hats."], 6, 0),
    est("""One of them has given {{user}} something: {objeto}. By evening that gardener does not know him, and is just as kind.""",
        ["The soil under the twelfth rosebush has been turned over recently.", "None of them has a skill in the window. Not a low one: none. There is a clean gap, with edges."], 7, 1),
    est("""What is done to them is done in a sunny room, with a chair, a glass of water and a man who hums: {processo}.""",
        ["The room keeps a ledger with two columns: one for what goes out, one for where it went.", "The chair is very comfortable. That is what they all remember."], 8, 1),
    est("""One of the gardeners has been pretending for eleven years. There is a plan, and it needs somebody the Church has not counted yet. It would free some of them and cost the others the only peace they have.""",
        ["'Do not pity them,' says the one who pretends. 'I envy them, most mornings.'"], 9, 2)],
    [{"objeto": "a pruning knife with a bus ticket folded into the handle",
      "processo": "the gift is cut out, and whoever wanted it goes with it. Nothing is wasted: the Blessings of the summoned Heroes are made of what comes out of that chair, and one of those Heroes heals the sick across the lake and does not know"},
     {"objeto": "a paper rose folded from a page of an old confession, with a name on it",
      "processo": "they are asked whether they would like to forget: Earth, the crash, the people who are not coming. Nobody is forced. Almost everybody says yes, and the Church keeps what is left over"}],
    rumor="My girl asked one of them if he was happy. He asked her if she would like a rose. He asked her four times.",
    proibe={3: ["cut out their skill", "lobotom"]})

R.fio("conta", "The bill for a miracle", "the Waiting|healing ticket|Saint Elara|Elara|miracle|miracles|Fabian|Old Wat|Sunnifa", [
    est("""The healing line moves a little every day. When a great person is healed in the cathedral the whole camp is glad, and lights lamps. It is very hard to be angry at anything here, and people who try are given soup.""",
        ["Old Wat starts digging before anybody has died, and always digs the right number.", "Tickets are sold again before their owner has been buried.", "In Doctor Lund's map the pins make a pattern that has nothing to do with water, food or wind."], 7, 0),
    est("""A father whose daughter is three numbers from the front asks {{user}} for help, and the next morning asks him, white-faced, not to help. Somebody has explained something to him.""",
        ["Every ticket is torn in half when it is sold. The other half goes up to the cathedral.", "Those who die on the great days die of what the great person had."], 8, 1),
    est("""{verdade}. Half the noble houses of three kingdoms are alive because of it. Six thousand people are waiting in good order.""",
        ["In a drawer, in the clean handwriting of a clerk: tonight's two numbers, side by side."], 9, 1),
    est("""It can be ended by telling the camp, by stopping the saint or by burning the drawer. Each of those kills people who can be counted, by name, before breakfast.""", ["The girl who was three numbers from the front asks whose turn it is now."], 9, 1)],
    [{"verdade": "Nothing is healed. It is moved. Every wound that leaves a rich man goes to whoever holds the other half of his ticket. Saint Elara does not know; every week she asks how they all are, and is told that they went home"},
     {"verdade": "Nothing is healed. It is moved, and Saint Elara has known for two years. She keeps a notebook with every name on both sides, and does the choosing herself, because the last person who did it enjoyed it. The Pontiff takes one a day"}],
    rumor="They healed a duke yesterday. Praise the light. My neighbor passed in the night, so we've moved up one.",
    proibe={3: ["moves the wound", "transferred the", "takes the disease from"]})

R.fio("corretores", "The corrected word", "Scriptorium|corrector|correctors|Brother Quire|Quire|missing word|the hymn", [
    est("""In the windowless room of the Scriptorium one word is taken out of every book in the kingdom. It is dull work, and nobody in the city thinks of it as strange; one also weeds a garden.""",
        ["The gap is always seven letters long.", "In the oldest hymn there is a beat of silence that every congregation in the kingdom breathes through together, and nobody knows why it is there.", "Someone has cut the word back in, very small, in a cookbook."], 7, 0),
    est("""Somebody is putting it back: in cookbooks, on a coffin plate, in the icing of a cake. The Inquisition is quietly more frightened by this than by any false soul.""",
        ["The one who does it writes with a baker's hand.", "Brother Quire dreams it, and wakes up having bitten his tongue."], 8, 1),
    est("""The word is {palavra}. The people who guard it are not guarding a lie. They are guarding the last person who was hurt by it.""",
        ["Said aloud under the dome, the choir misses a note for the first time in ninety years."], 8, 2)],
    [{"palavra": "a name: the fourteenth apostle, who refused to light the first fire, and was taken out of every window, book and prayer in the kingdom. She was the founder's daughter"},
     {"palavra": "a name for the Goddess, an ordinary one, the kind a clerk would have. In the first prayers people did not ask her for mercy. They asked her to look at a mistake and correct it"}],
    rumor="There is a cake in Bakers' Lane nobody will eat and nobody will throw away. It has writing on it.")

R.fio("tortas", "The executioner's pie", "Ferrar|Goodman Ferrar|Festival of Loaves|pie contest", [
    est("""The Festival of Loaves is in three days. Goodman Ferrar has the best pie in the city and nobody who will carry it to the table for him. He has asked {{user}}, very politely, twice, and looked at his own hands. Keep it warm and
        funny; the city's fear of him is real, and so is the pie.""",
        ["Eleven people have eaten it. All of them asked for the recipe, and none of them had a use for it.", "Mother Radegund cuts a mark into the morning bread that means: somebody lend that man a table."], 5, 0),
    est("""The pie wins, under a false name. The judge asks the baker to stand up.""", ["The first person to clap is the widow of a man he beheaded."], 5, 0)],
    rumor="Best pie I ever had was at my brother's execution. Don't look at me like that. He had two slices.")

R.acontece("cidade",
    "A bell nobody expected. Everyone in the street kneels where they are, one of them in a puddle, one of them holding a goose.",
    "A man coughs. Two smiling sisters are beside him before he has finished.",
    "White masks cross the square at walking pace. A child waves at them, and one of them waves back.",
    "A family argues in whispers about whose turn it is to have the ticket.",
    "Two pilgrims compare miracles like fishermen comparing fish.",
    "The morning bread has a mark on the crust that makes an old woman laugh out loud and then look around, terrified.",
    "A beggar with a perfect status window sells people the chance to give him alms.",
    "Someone is burned today. There is a schedule, there are cushions for rent, and the woman on the pyre is correcting the priest's grammar.",
    "A shoe seller at the causeway sells {{user}} what are plainly his own shoes.",
    "The choir changes shift. For one breath there are two choirs, and strong men stop walking.", em="Lumenhold")
R.acontece("cidade",
    "A number is called, and nobody answers. It is called again, more softly.",
    "Somebody is well. She does not know what to do with her stick, and carries it over her shoulder like a spade.",
    "Children play at being healed. The smallest is the saint, and she is very strict.",
    "Doctor Lund is shouting at a bishop about latrines.", em="The Waiting")

R.gancho("valecrest", """A monk with a sealed letter for the Citadel misses the *Patient Swan* and sits down on the quay and cries. 'It is only two days upriver,' he says. 'It is only that they shoot at monks now, on the Terraces.'""")
R.gancho("saltmere", """A sister of the hospital crosses out a line on a list: the medicine from Saltmere is late again, four days downriver, and somebody is buying it all up on the quay before it is unloaded.""")
R.gancho("greenveil", """A lay brother whispers that the elves of Greenveil heal without a list, a price or a saint, and that this is the reason why nobody may say it.""", dia=2)
R.gancho("greywater", """An inquisitor's clerk asks around for a guide who knows the frontier. A report has come from a priest in a mud town called Greywater, and he reads it again, and smiles at the spelling.""")
R.gancho("reach", """A pilgrim on his way home shows a bottle of steam from Emberwell, 'where the water heals you and you may laugh about it'.""", dia=1)
R.gancho("khar_durim", """A dwarf pays for a mass for the dead, in advance, for eleven hundred people, and will not give the names.""", dia=3)
R.gancho("nocturne", """A map in a shop window ends at the Black Sea with a painted monster. Somebody has scratched, very small, under it: they have schools.""", dia=5)

R.bicho("Penitent", "penitent, penitents, wild penitent", (10, 18), "humano", "estrada campo ruina cidade", {"Pain Ward": "E", "Dirty Fighting": "E"},
        "walks into the blow and thanks him for it, and does not stop", "a kind word confuses it; a bell calls it off", "a whip mark on a milestone", "normal", "five, roped together", True)
R.bicho("Candle wisp", "candle wisp, candle wisps", (8, 14), "espirito", "pantano ruina cidade subsolo", {"Heat Drink": "E", "Spirit Body": "E"},
        "gathers around the warmest person and drinks it politely", "it gives back what it took if it is thanked by name", "his breath smoking in a warm room", "enxame", "a hundred little lights")
R.bicho("Marble saint", "marble saint, marble saints", (26, 35), "construto", "ruina corte subsolo", {"Stone Skin": "C", "Smite": "D"},
        "moves only when nobody is looking, one arm raised in blessing", "it kneels to anyone who is truly sorry", "a statue with mud on its feet", "bruto", "one, in a row of others")

R.nomes(f="Clothilde|Benedetta|Agathe Morrow|Sister Lucilla|Marianne Froy|Hildegund|Perpetua|Theodora Lamb|Ursel|Genoveva|Amity Sands|Constance Pell-Ames",
        m="Brother Anselm|Lucan Froy|Theobald|Clement Harrow|Isidor|Matthias Oben|Simeon Pike-Ley|Urban|Leopold Sands|Ignatius Moor|Damian Ross|Blaise")

# Primeira vez que cada companheira cruza o caminho dele. O jogo sorteia uma, com espaço entre elas, e só na terra dela.
R.encontro("Elara", "Cathedral|Waiting|hospital|Causeway|cloister|garden|convent|line|square", """Behind a gilded grille the Living Saint heals people forty at a time, freckled, grey with tiredness, a smile for each. When the crowd pushes {{user}} past, her hand stops a palm away from his face. 'Night shift,' she says, very low, to nobody, in the accent of a place that is not in this world. Then the guard says: next.""", pula=True)
