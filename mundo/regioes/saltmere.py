# Saltmere e a costa sul: o porto livre, onde tudo tem preço na parede.
# ATENÇÃO, SPOILERS: os R.fio contam os segredos da cidade.
from . import Regiao, est

R = Regiao("saltmere", "Saltmere and the south coast", "Saltmere", chamam="the free port|the port city|the south coast",
           parece=r"ports?|harbou?rs?|sea|seaside|coast(?:al)?|beach|docks?|ships?|sailors?|pirates?|smugglers?|slaves?|slavers?|slave market|fish(?:ing|ermen)?|islands?|galley",
    nomes="Saltmere|Brinewalk|Gilded Terrace|Teeth reef|the Teeth|south coast",
    visao="""A rich, rotten free port of 80,000 on the south coast, stacked up a cliff like plates in a sink. Law here is a price list: permits, alibis, fines and burials are sold at fixed
    rates on a painted board, and people are proud of how clear it is. The Council of Nine Purses rules the hill, the Drowned Hand rules the docks, and both drown whoever steals without
    permission; 'the sea takes thieves', they say. It smells of tar, frying eel and low tide. Saltmerers are quick, funny and always counting; they enjoy a good liar and despise a bad
    one. A newcomer is asked two things: what he sells, and who would miss him. They talk about the ship that came in full of salt, the council's ninth vote, the price of steel since the
    dwarves stopped coming, a song under the harbor at night. Street trouble is rank F and E; the people who own the street are C and up.""",
    longe="A rich free port on the south coast, five days down the Salt Road from Greywater. Ships, spices, slaves, and a price for everything; they say the sea takes thieves there.")

R.terra(cidade="Drowned Court|Weighhouse|Rookery|Lamp Stair|Ebb Market", campo="the Whites", mar="the Teeth|Teeth reef|Breakwater")

R.povoado("Saltmere", "Brinewalk|Gilded Terrace|Rookery|Chain Market|Salted Anchor|Gutted Mermaid|Dry Dock|Weighhouse|Lamp Stair|Ropewalk|Saint Meridian|Ebb Market|Drowned Court|harbor|the docks",
    chegada="""the road drops between two gibbets and the whole bay opens at once: three hundred masts, a cliff of windows, gulls screaming like a market. At the gate a bored clerk weighs him, writes
    the number down, and will not say what it is for. Somebody offers to carry his pack before he has put it down.""",
    apelidos={
        "Dry Dock": "inn|innkeeper|a bed|room for the night|quiet place|lodging",
        "Gutted Mermaid": "tavern|taproom|brothel|whores?|courtesans?|dancers?",
        "Lina": "receptionist|guild clerk|girl at the (?:counter|desk)", "Salted Anchor": "guild|guild hall|quest board|bounty|bounties|guildmaster",
        "Hesk": "guards?|the watch|city guard|jail|watch-house",
        "Drowned Hand": "thieves|thief guild|smugglers?|fence|black market",
        "Chain Market": "slaves?|slavers?|auction",
        "Saint Meridian": "orphans?|orphanage|soup kitchen",
        "Brother Aldous": "priest|church|chapel|temple",
        "Hanne Brask": "smith|blacksmith|forge|weapon shop|armorer|harpoons?|buy a (?:sword|dagger|spear|knife|shield|armor)",
        "Maris Teague": "doctor|surgeon|healer|wound|stitches",
        "Weighhouse": "council|the nine purses|town hall|city hall",
        "Ebb Market": "night market|food stalls?|market",
        "Ottoline Grebe": "passage|a ship to|barge|captain for hire|leave the city",
    })
R.povoado("Wrackline", "the Teeth",
    chegada="""a village made of other people's ships: doors with cabin numbers, a chapel with a rudder over the altar. Everyone stops talking until he says he is not here about the lamps.""",
    apelidos={"Wrackline": "village|villagers|fishermen|wreckers?"})

# ---------------------------------------------------------------- lugares
R.lugar("The Brinewalk", """Two miles of docks, warehouses, eel stalls and taverns on wet planks. Every pier has a color and an owner; stand on the wrong one and a polite man asks for two copper. Sailors
    of nine nations swear in one shared language. At night half the lanterns are signals. Work is easy to find here at dawn, and so is being hit on the head.""", "Brinewalk", "Saltmere")
R.lugar("The Gilded Terrace", """The top of the cliff: white mansions, sea-glass balconies, fountains of fresh water left running to show that they can. Private guards in soft boots. Servants use the tunnels so
    that nobody has to see them. From up there the harbor looks clean. A stolen coat gets a man through the gate; his hands give him away.""", "Gilded Terrace", "Saltmere")
R.lugar("The Rookery", """A slum built of wrecks: forty old hulls dragged ashore and stacked, streets that are decks, families in captains' cabins. It creaks at high tide and people sleep worse when it
    does not. Rope bridges, washing, thin cats, card games. Strangers are watched by children who report to somebody. It looks after its own with a hardness that is almost tenderness.""", "Rookery", "Saltmere")
R.lugar("The Chain Market", """The biggest slave market in Lorvane, on a stage with good acoustics. Legal slaves (debtors, war prisoners) go by day; the kidnapped, elves, beastfolk, merfolk, are shown
    after dark in the back pens. Collars are bound by contract magic: the window reads [Enslaved: owner's name] and disobedience hurts. A collar opens if the owner dies, signs the slave free, or
    someone with a contract or dispel skill of rank B breaks it. A brass band plays so that nobody hears the names. It belongs to Oskar Vell.""",
    "Chain Market|slave market|slave auction|slave collar", "Saltmere")
R.lugar("The Salted Anchor", """The Adventurers' Guild hall, a converted warehouse that smells of tar and ale. Guildmaster Garrick Thorne: ex-A-rank, one eye, Lv 58, gruff and fair, hates nobles, quietly
    protects strange talents from the Church. Admiral Whiskers, an enormous orange cat whose window says Lv 31, sleeps on the ledger. On the board: Sea Caves clearing (E), escort to Greywater (D),
    fishermen missing near the Teeth (C), the pirate Morra Vane (A), and one sheet in gold ink from Astralis Academy, in the capital: 40 gold for a living thing from the Sea Caves, delivered
    breathing to Valecrest.""", "Salted Anchor|Garrick|Garrick Thorne|Admiral Whiskers", "Saltmere")
R.lugar("The Gutted Mermaid", """The loudest tavern on the Brinewalk: cheap rum, fistfights, a stage for dancers, rooms upstairs. Madam Rosalind, 40s, sharp-tongued, sells information to everyone and
    loyalty to no one, and waters the rum of people she likes. A bed is 30 copper. Thieves, pirates and off-duty watchmen drink at the same table and pretend not to recognize each other.""",
    "Gutted Mermaid|Rosalind", "Saltmere")
R.lugar("The Dry Dock", """A quiet inn in the ribs of an unfinished ship: eleven round-windowed rooms, clean sheets, fish soup with fennel, 25 copper a night. Corm Addle, a big slow ex-sailor, carves the
    guests' names on their spoons. His wife Nerys does the accounts, sings to the bread and has never once been seen to look at the sea, which every window faces.""", "Dry Dock|Corm Addle|Nerys", "Saltmere")
R.lugar("The Weighhouse", """Where the Council of Nine Purses sits, under a brass scale tall as a house. Every deal in the city is weighed here, and petitioners stand on a floor plate while they speak: the needle
    shows what they owe. Eight councilors come in person. The ninth chair has been empty since winter, and a sealed vote still arrives in time for every session.""",
    "Weighhouse|Council of Nine Purses|Nine Purses|ninth chair", "Saltmere")
R.lugar("The Ebb Market", """For two hours at the lowest tide a market stands on wet sand under the piers: lanterns on poles, grilled squid, stolen clocks, demon glass, maps, teeth. When the bell rings people pack
    and run, because the water comes back fast and in the dark. Every month somebody stays to finish a bargain. Masks are normal here, questions are rude, and prices drop as the water rises.""",
    "Ebb Market|under the piers", "Saltmere")
R.lugar("The Lamp Stair", """A thousand and four steps from the docks to the Terrace, tea sellers on every landing, four hundred lamps lit one by one at dusk. Porters carry the rich up on their backs. Lovers meet
    on step 300, debts are paid on 666, and nobody will tell a stranger why step 41 is always kept wet.""", "Lamp Stair|the thousand steps", "Saltmere")
R.lugar("The Drowned Court", """The Drowned Hand judges its own in a flooded cellar under the Ropewalk. The accused is tied to a post at low tide and speaks for as long as it takes the water to reach his mouth; good
    speakers have been known to win. Mother Kessa listens from a dry chair and knits.""", "Drowned Court", "Saltmere")
R.lugar("The Ropewalk", """A shed a quarter mile long where debtors walk backward all day twisting rope, singing to keep the pace. Saltmere rope is said never to break. Buyers from every fleet come here, and all of
    them know what is twisted into the best grade, and none of them mention it: hair, given by widows.""", "Ropewalk", "Saltmere")
R.lugar("Orphanage of Saint Meridian", """A grey Church house that smells of mildew and boiled cabbage. Orphans leave at 18. Matron Ysolde is pious in public and places gifted children with noble families and with the
    Church for a donation. Each season an Appraiser reads every orphan's window, and one that shows ??? is written down on a separate sheet. Brother Aldous runs the soup kitchen at the back door.""",
    "Saint Meridian|Matron Ysolde|Ysolde", "Saltmere")
R.lugar("The Whites", """Salt pans two hours west of the city, so bright that the workers are blind by forty. Debtors rake there until their debt is 'finished'. Half the kingdom's salt comes from the Whites, and
    the foreman is the only man in Saltmere who never haggles. No birds. The wind makes a sound over the stacks like somebody about to speak.""", "the Whites|salt pans|salt works|salt mines")
R.lugar("The Breakwater lighthouse", """At the end of a mile of black stones. Old Ansa has kept the light for forty years, alone, with a parrot that knows the names of wrecks. The lamp is never seen being lit, and
    she has not bought oil since the old king was crowned. She is happy to give tea and will talk about anything except the stairs that go down.""", "Breakwater|lighthouse|Old Ansa|Ansa")
R.lugar("The Sea Caves", """Dungeon, rank E, ten flooded floors under the harbor. Crab-men (Lv 5-12), drowned dead (Lv 8-15), shock eels (Lv 14); the Brine Matriarch, a huge crab-witch (Lv 25), holds floor 10. Since
    last winter there are beasts with red windows on floor 9. The entrance floods twice a day, the guild sells a tide table for 5 copper, and the table is right most of the time.""",
    "Sea Caves|Drowned Grotto|Brine Matriarch")
R.lugar("Wrackline and the Teeth", """A fishing hamlet three hours east, facing a reef that has eaten two hundred ships. The village lives on what washes in: silk curtains, a harpsichord, three languages. They bury every
    sailor decently, and they hang lamps on the cliffs on bad nights, to guide ships home, they say.""", "Wrackline|the Teeth|Teeth reef")

# ---------------------------------------------------------------- gente
R.gente("Oskar Vell", """Owner of the Chain Market and one of the Nine Purses. Fat, soft-spoken, perfumed; he remembers the birthday of everyone he has sold. Collects 'rare stock' for noble buyers. Lv 34, Chain Bind (C),
    Contract Mastery (B), Appraisal (C). Never without Brutus, his ogre (Lv 27), and a dozen hired swords. He is polite to the very end and has never understood why people cry.""", "Oskar Vell|Oskar|Vell")
R.gente("Mother Kessa, 'the Widow'", """Head of the Drowned Hand, 60, small, always knitting. A poisoner who buried four husbands and speaks well of three. Lv 45, Poison Mastery (A), Hidden Blade (B). Runs smuggling, fences
    and protection with a grandmother's patience: a first theft without permission earns a warning, a second earns the tide. At war with Cassius Vire and, for a private reason twenty years old, with Oskar Vell.""",
    "Mother Kessa|Kessa|the Widow")
R.faccao("the Drowned Hand", """Saltmere's thieves' guild: docks, smuggling, fences, protection, and the odd murder. A blue thread on the left cuff means a member at work. Newcomers prove themselves by taking something
    from the Gilded Terrace that will be missed but not mourned. They drown thieves who work without permission, feed the Rookery in bad winters, and expect to be thanked for both.""", "Drowned Hand|thieves' guild")
R.gente("Commander Hesk", """Commander of the City Watch: handsome, tired, excellent boots. Lv 38, Shield Bash (C), Intimidate (D). Takes money from Vell, the Hand and Cassius Vire at once, sells each one's secrets to the
    others, and calls it keeping the peace; it does keep the peace. His watchmen (Lv 8-18) cost 1 to 5 silver. He has a list of things he will not do, and it is getting shorter.""", "Hesk|Commander Hesk|City Watch")
R.gente("Lina", """Half-elf receptionist of the Salted Anchor: bright eyes, ink on her nose, a gossip's smile. Knows every rumor in the city and sells the best ones. Cheerful with everybody in exactly the same measure, which
    takes a while to notice. Reads romance novels under the counter and argues with them in the margins.""", "Lina")
R.gente("Old Tamsin", """A blind bookseller in the Rookery whose shop is a captain's cabin lined with wet paper. Finds any book by its smell, charges by how badly it is wanted, and knows far more than a bookseller
    should. Under her collar there is a small silver lantern pin, and she has stopped a robbery by reciting the robber's address.""", "Tamsin|Old Tamsin")
R.gente("Dame Perrine Soult", """The salt councilor, 61, rosy, generous, dressed like a rich aunt. Half the widows of the Brinewalk live on her pension, and she visits each one with a cake. She owns the Whites. Salts her
    own food twice before tasting it, and has never set foot on the pans: 'my feet, dear'.""", "Perrine|Soult|Dame Perrine")
R.gente("Rafe Quennell", """Auctioneer of the Chain Market, 34, the most beautiful voice on the coast; people come to listen who will never buy. He was sold from that same stage at six. Free now, rich, elegantly dressed,
    and he always drinks alone. Before each sale he asks the person their real name, quietly, and he never forgets one.""", "Rafe|Quennell|Rafe Quennell")
R.gente("Ilse Marrow", """Lamplighter of the Lamp Stair, 58, ladder on her shoulder, a face people forget while looking at it. Knows which windows are dark that should not be. Talks to her lamps by the names of
    drowned sailors, and refuses tips in a way that is almost rude.""", "Ilse|Ilse Marrow")
R.gente("Doctor Maris Teague", """A ship's surgeon ashore, 48, big forearms, a pipe that is never lit. Sews anybody for 10 silver, or for a body nobody will claim. Honest about pain and about odds. Keeps a cabinet of what she
    has taken out of people: hooks, coins, one live thing in a jar that she feeds.""", "Maris|Teague|Maris Teague")
R.gente("Hanne Brask", """Harpoon smith on the Brinewalk, 39, burned eyebrows, laughs like a dropped tray. Sells knives from 3 silver, harpoons 8, sword work to order, and has been melting anchors since dwarven steel ran
    out. Pays well for sea-monster hide. She lost her husband to something she can draw exactly, and she is building the thing that will kill it.""", "Hanne|Brask|Hanne Brask")
R.gente("Nine-Finger Jost", """The bell ringer of the Ebb Market, 70, dry as a stick. He alone decides when the bell rings and he takes no bribes, loudly. He is said to have rung it late once, for one man. He keeps that
    man's boots by his door.""", "Jost|Nine-Finger Jost")
R.gente("Captain Ottoline Grebe", """Runs the *Patient Swan*, a fat river packet that goes up the Ambrel to Lumenhold (4 days, 60 copper) and Valecrest (6 days, 1 silver). Square, cheerful, seasick on the sea. Takes anyone who
    pays and asks passengers to help at the locks. Delivers letters, gossip and, twice, a baby.""", "Ottoline|Grebe|Patient Swan")
R.gente("Mister Vant", """A slim gentleman in gloves who sells black glass and red dye at the Ebb Market and pays silver for human baby teeth, for good luck charms, he says, looking embarrassed. Exquisite manners. Never takes
    off his hat, never stands near the lamp, and is the only trader who is always gone before the bell.""", "Vant|Mister Vant")
R.gente("Cassius Vire", """Heir of a merchant house, golden-haired, charming, 24, ruthless without raising his voice. Lv 22. Buying Saltmere one debt at a time and at war with the Drowned Hand. He offers partnerships on
    thick paper, reads every clause aloud, and is truly puzzled by people who sign without listening. Nobody has ever broken a contract with him twice.""", "Cassius|Cassius Vire|Vire")
R.gente("Brother Aldous", """A young priest, 24, of the Saint Meridian church: kind, awkward, too honest for the work. Lv 19, Heal (C), Purify (D), Ancient Languages (C); reads old records and Sky Empire glyphs. He saw a 'false
    soul' burn last year and has not slept well since. Possible companion.""", "Aldous|Brother Aldous")
R.faccao("the Blackwake pirates and the merfolk", """Captain Morra Vane (Lv 55, Storm Call B, Cutlass Dance B) leads the Blackwake, twelve black-sailed ships that raid Lorvane's coast and smuggle for the Demon Lord. Bounty: 2,000 gold. She frees slaves from captured ships and recruits them, so the poor of Saltmere love her. The merfolk of the Pearl Court rule the sea floor, hate slavers and sink their ships when they can.""",
    "pirate|pirates|Blackwake|merfolk|mermaid|Pearl Court")
R.coracao("Lina", "Lina", """Half-elf guild receptionist, cheerful and professionally friendly to everyone; privately she reads romance novels and wants an adventurer who actually takes her somewhere.""")

R.companhia("Sabine", "Sabine|Sabine Holt",
    quem="""Sabine Holt, 33, disgraced knight (Lv 41, Greatsword Mastery B, Iron Will C, Battle Cry D)]
    Tall, scarred, grey-eyed, a captain's voice she tries to keep down. Discharged from General Roderic's army for refusing to burn a beastfolk village; the order was carried out an hour later by her second in
    command, and she stood there. She sells her sword by the day, drinks to sleep and is ashamed of it, polishes a sword she will not name. Blunt, brave, gentle with horses and drunks. She expects to be left,
    and makes it easy for people. She will not take an order without asking what it is for.""",
    coracao="""She thinks nobody could want what is left of her and treats kindness as a mistake somebody will notice. Honest talk, shared work and being asked instead of told bring her closer. Protective to the point
    of violence once she cares; clumsy, wordless and entire when she lets go.""",
    arco=["{saltmere} The hired sword: {{user}} finds her asleep sitting up in the Dry Dock, or is hired beside her. She is worth three men until sunset, and useless after the second bottle.",
          "She tests him with a small lie about the pay, to see if he will correct it in her favor.",
          "A beastfolk stranger recognizes her and spits. She does not defend herself. Later she tells it once, flatly, with the number of houses.",
          "She stops drinking without announcing it. The first nights are bad, and she needs somebody to talk to about anything else.",
          "Her old second in command finds her: he is a general's favorite now, and he offers her the rank back in exchange for silence.",
          "{steppes} She goes to the place where the village was. Someone has rebuilt one house, and it has a door she must knock on.",
          "She names the sword, and says what she wants out loud: not to be forgiven, to be used well, and to stay."],
    fora="""Marching suits her: she sleeps better on the ground, sings badly in the rain and knows what every fort eats. Near soldiers she goes stiff. In any town she finds the stables before the tavern now, most days.""")

# ---------------------------------------------------------------- tramas
R.fio("cadeira", "The ninth chair", "ninth chair|ninth purse|ninth vote|empty chair|Weighhouse|Nine Purses|Soult|sealed vote", [
    est("""A joke the whole city tells: eight purses, nine votes. The ninth chair of the Council has been empty since winter, and a sealed vote still arrives before every session, on time, paid for. Everybody has a funny
        theory. Nobody who works in the Weighhouse laughs.""",
        ["The sealed votes smell of the tide, although the messenger comes down from the hill.", "The ninth vote always goes to whatever costs the fewest lives, and nobody seems to have added that up.",
         "The clerk who opens the envelope washes his hands afterwards."], 6, 0),
    est("""Three buyers circle the empty chair, {comprador} the most polite of them, and each offers {{user}} money to learn who holds the seal. The last person who looked was given a very good job on a ship that does not
        stop anywhere.""",
        ["The seal is cut by a left-handed person. Nobody on the Council is left-handed.", "The dues of the ninth purse are paid in coins with a hole drilled through them, the kind put on drowned men.",
         "In the founding book there are nine names. The ninth is not a person but a date, and the water rose that day."], 8, 1),
    est("""Whoever votes can be found now, by following the envelope backward one hand at a time: {verdade}. Nothing about it is illegal. That is the trouble. They ask {{user}} what he would do with one honest vote in this
        city, and wait for an answer.""",
        ["There is a list of names on the wall, and a small mark beside each that has been asked.", "They are ill, and there is nobody to pass it on to."], 8, 1),
    est("""The buyers know that {{user}} knows. Selling the truth, burning it or sitting down in the chair himself: each of them gets somebody drowned, and the next session is in three days.""",
        ["Someone has already ordered the coffin, in the right size."], 8, 1)],
    [{"comprador": "Cassius Vire", "verdade": "the founders left one chair to 'those the sea took', and Ilse Marrow, the lamplighter nobody looks at, has cast the vote of the drowned for thirty years, after asking their widows"},
     {"comprador": "Dame Perrine Soult", "verdade": "Rafe Quennell the auctioneer bought the seat one coin at a time under a dead man's name, and uses it to sink slave ships by way of insurance law"},
     {"comprador": "Commander Hesk", "verdade": "the ninth councilor never died. He sits at the bottom of a dry well, out of his mind, kept by his daughter, who reads him each question and writes down whether he weeps"}],
    rumor="They passed the bread law five votes to four. There are eight of them in the room, I counted.")

R.fio("sal", "The ship of salt", "salt ship|salt statues|statues of salt|Grateful Anna|turned to salt|the Whites|salt pans", [
    est("""The *Grateful Anna* came in on the morning tide with her sails set and her whole crew turned to salt where they stood: one at the wheel, one laughing, one with a spoon. The Watch has roped off the pier and sells
        tickets. People chip off a finger for luck.""",
        ["The cook's pot is still warm on the third day.", "Twenty-two names in the muster book. Twenty-one statues.", "All of them look ahead, except one who is covering his ears."], 7, 0),
    est("""The twenty-second is somewhere in the city: {fugitivo}. Other people are looking too, and they do not want to ask him questions.""",
        ["Somebody in a street with a good well buys fresh water by the barrel.", "White, gritty footprints on a stair, and a cat licking them.", "He says it did not hurt. He says that was the worst part."], 8, 1),
    est("""Rain is coming, and salt does not survive rain. The harbor wants the ship burned, the Church wants it blessed, a collector on the Terrace wants it whole, and in the hold there is {carga}.""",
        ["One of the statues has moved. Not much.", "Held to the ear, a broken finger ticks.", "The Whites sent a cart for them before anybody had sent word to the Whites."], 8, 1),
    est("""What did it: {verdade}. Undoing it is possible and costs something that somebody here is not willing to give. Not undoing it has a price as well, and the whole coast has been eating it.""",
        ["The foreman of the Whites weighs {{user}} with his eyes, and gets the number right."], 9, 1)],
    [{"fugitivo": "the ship's carpenter, who stopped sweating a week ago and is drying from the feet up", "carga": "a stone jar sealed with a wedding ring, that whispers to each listener in a voice he misses",
      "verdade": "the captain asked something under the sea for one safe crossing 'for all who stand on this deck', and it kept its word: nothing can harm them now, not even time. It would let go if somebody stood on that deck and wanted nothing"},
     {"fugitivo": "a debtor from the salt pans who was never on the crew list at all", "carga": "forty sacks of ordinary salt, and in one of them a wedding ring still on its finger",
      "verdade": "the pans of the Whites sit on a Sky Empire engine that turns sea into salt and cannot tell water from people. Every debtor who 'finishes' there ends as a stack. The crew only slept one night too near it, and half the kingdom has been eating the rest for ninety years"}],
    rumor="My cousin licked one. The one with the spoon. He says it tasted like ham.",
    proibe={4: ["Sky Empire engine", "made of people", "is people"]})

R.fio("canto", "What sings under the harbor", "Sea Caves|the song|singing under|song under|floor nine|floor 9|Drowned Grotto|missing fishermen|lighthouse|Ansa", [
    est("""On the lowest tides there is a song under the harbor. Fishermen who hear it are happy for a day and then row out and do not come back. The guild calls it currents, and pays a little less for the Sea Caves every week,
        which is odd for a place that is getting worse.""",
        ["The men who rowed out took off their boots first and lined them up on the quay, by size.", "The deaf net-mender hears it too.", "The tune has a gap in it, always in the same place, as if it were waiting for an answer."], 7, 0),
    est("""Below, on floor nine, the crab-men stand with their backs to the stair. They are not guarding the way in. They are holding something shut, and they are tired.""",
        ["Their wounds are on the side that faces down.", "They let an old man through once, and he came up again and will not say what he was asked.", "Someone has been bringing them food."], 8, 1),
    est("""{verdade}.""", ["Old Ansa's parrot knows the missing line of the tune.", "The gap in the song is exactly as long as one name."], 8, 1),
    est("""Answering the song, silencing it or letting it finish: each empties the harbor in a different way, and there is time for one of them before the lowest tide of the year.""", ["All the ship's cats walk ashore on the same evening."], 8, 2)],
    [{"verdade": "The Brine Matriarch is dying of something that makes her window flicker red, and sings the same eight seconds of a lullaby that a lonely lighthouse keeper taught her when she was as big as a hand. Ansa knows. She has been going down the stairs for forty years"},
     {"verdade": "It is a warning, not a lure. The merfolk of the Pearl Court have been singing it for months: the sea is going to walk out of the harbor, stay away one hour, and come back all at once. The drowned men were the ones who understood it and rowed out to say thank you"}],
    rumor="My brother heard it. He gave away his boat, kissed everyone and slept like a baby. We are still looking for him.")

R.fio("gato", "The Admiral is missing", "Admiral Whiskers|the guild cat|missing cat|the Admiral", [
    est("""Admiral Whiskers, the enormous orange cat of the Salted Anchor, has not come home, and the city has stopped pretending it is normal. The Drowned Hand, the Watch and the guild all blame each other. Three ransom notes
        have arrived, in three hands, for three different sums. Keep it light and let everybody be serious about it.""",
        ["A fishwife knows him as Buttons, a judge as Your Honor, and a widow as Edmund.", "None of the ransom notes gets the color of his left ear right.", "He has been seen carrying whole fish toward the Weighhouse, slowly, like a man with a second family."], 5, 0),
    est("""He is behind a wall of the Weighhouse vault, very fat and very proud, with a thin grey cat and five kittens on a bed of torn-up contracts. The contracts were important. Several powerful people are about to have
        a much better life, or a much worse one, because of what was shredded.""", ["The Admiral allows {{user}} to hold one kitten. This is noted by everyone."], 5, 0)],
    rumor="Whoever has the cat, bring him back. No questions. There will be questions, but bring him back.")

# ---------------------------------------------------------------- o que acontece
R.acontece("cidade",
    "The Watch sells a man his own alibi, with a receipt, and he complains about the price.",
    "A wedding comes down the Lamp Stair, the bride carried on a porter's back, throwing dried fish; whoever catches one owes the couple a drink.",
    "A drowned man is found with a stone neatly tied to each ankle and a note pinned on: SECOND WARNING. People step around him to buy bread.",
    "Two eel sellers have been in the same shouting match for eleven years. Today one of them does not come, and the other cannot work.",
    "A pickpocket with a blue thread on her cuff returns {{user}}'s purse, counted, with the fee already taken.",
    "The brass band of the Chain Market plays very loudly for a very long time.",
    "A ship is being named. The priest is drunk, the bottle will not break, and the owner is starting to take it personally.",
    "Storm flags. Everybody drags boats up the street together, enemies on the same rope, and somebody starts a song.",
    "A clerk with a slate counts how many times {{user}} has crossed the square and wishes him good evening.",
    "Rookery children race hermit crabs with painted shells for real money. One crab has a sponsor.",
    "A fine lady buys back her own necklace at a stall and does not blink.",
    "Someone on the quay is saying goodbye to a man who has not told her he is not coming back.",
    "A slave being led past catches {{user}}'s eye and says one word in a language he almost knows.",
    "Free soup at the back door of Saint Meridian. Brother Aldous has burned it again, and they eat it to be kind.", em="Saltmere")
R.acontece("cidade", "The guild cat has chosen {{user}}, with consequences.", em="Saltmere")
R.acontece("mar",
    "A lamp moves on the cliff where there is no house, and the fishermen in the boat stop talking.",
    "A net comes up with a ladder in it, wet and newly built.",
    "Merfolk watch from forty yards, only eyes and hair, and one of them mimes a question.",
    "Black sails on the horizon. They wave.")
R.acontece("subsolo",
    "The tide table is wrong by an hour, and the water is already on the third step.",
    "A row of boots stands on a dry ledge, by size, and there is room at the end for one more pair.")

R.gancho("valecrest", """The *Patient Swan* leaves upriver at dawn with students going to the entrance exam of Astralis Academy: a baker's son, a farm woman with a sword too big for her, all of them sick with fear and
    singing. 'Whoever leaves that place,' the cook says, 'never has to say his name twice.'""")
R.gancho("lumenhold", """A pilgrim sells his place in the healing line at Lumenhold: number 4,112, hardly used. He got better on his own, he says, and he does not look like it.""", dia=1)
R.gancho("greywater", """A salt merchant curses the north: three wagons to Greywater, three wagons late, and the guards he can find there drink the profit. He would pay well for somebody who arrives.""")
R.gancho("nocturne", """A notice in red ink at the Ebb Market: A GENTLEMAN SEEKS A STEADY HAND FOR A CROSSING OF THE BLACK SEA. NINE DAYS. 50 GOLD. APPLICANTS SHOULD ENJOY SILENCE.""", dia=3)
R.gancho("khar_durim", """Hanne Brask holds up a sword that broke in the hand of a dead man. 'Anchor iron,' she says. 'I'd give a year's money for one honest crate from Khar-Durim.'""")
R.gancho("greenveil", """An old elf in a good coat sits in the front row at every auction and never bids. Today he buys everybody, all forty, without raising his voice, and asks the hall for somebody to help him walk
    them home to Greenveil.""", dia=5)
R.gancho("reach", """Two divers from the north show off a ring that weighs nothing, floating it over the table. They will not say what the third diver of the party is doing now.""", dia=2)
R.gancho("steppes", """A foxfolk boy on the auction stage laughs and tells the buyers, quite kindly, that the Khan is coming, and that he will remember all of their faces.""", dia=6)

# ---------------------------------------------------------------- bichos só daqui
R.bicho("Bell jelly", "bell jelly, bell jellies", (4, 9), "gosma", "mar subsolo", {"Water Breath": "E", "Paralyzing Touch": "F"},
        "drifts, trails forty fine threads and lets the current do the hunting", "drag it into air and it is a wet cloth", "a cold pale light that rises when the water is still", "pequeno", "dozens, on one tide")
R.bicho("Rope crab", "rope crab, rope crabs", (7, 13), "inseto", "mar cidade subsolo", {"Hard Shell": "E", "Line Cutter": "E"},
        "goes for ropes, straps and tendons, in that order, and is patient about it", "flip it; it cannot bear to be tapped on the back", "a mooring line cut as clean as cheese", "normal", "three or four")
R.bicho("Salt wight", "salt wight, salt wights", (15, 23), "mortovivo", "mar cidade subsolo", {"Salt Touch": "D", "Bone Body": "E"},
        "walks slowly, arms out, and everything it touches dries", "fresh water; rain unmakes it", "a white handprint on the door, gritty", "normal", "alone, or a whole crew")
R.bicho("Harbor lurker", "harbor lurker, harbor lurkers", (16, 24), "escamoso", "mar subsolo", {"Undertow": "D", "Swim": "D"},
        "lies in the mud under the pier and pulls the water itself", "bright light and hooks", "a pier where no gull will stand", "bruto")

R.nomes(f="Marrit|Wilhelmina Tarr|Dove Askew|Corla Fenn|Peg Sallow|Yolande Brack|Tess Mudie|Annis Quayle|Sibbe|Ottla Reeve|Merrin Shoal|Joan Halfpenny",
        m="Bevis Loft|Tobit Crewe|Sallow Jim|Denzil Rook-Ames|Hugo Spratt|Lemuel Gage|Pask|Evert Stroom|Cobb Nettles|Mungo Teal|Silvio Brandt|Eel Peter")

# Primeira vez que cada companheira cruza o caminho dele. O jogo sorteia uma, com espaço entre elas, e só na terra dela.
R.encontro("Sabine", "Dry Dock|Salted Anchor|Brinewalk|tavern|inn|guild|harbor|dock", """A tall woman with ash-blonde hair sleeps sitting up in the middle of a noisy room, arms folded, a greatsword across her knees, and people walk around her as if she were a pillar. Sabine Holt, for hire until sunset. When {{user}} passes on the side of her purse she opens one grey eye, and shuts it again when he does not touch it.""", pula=True)
