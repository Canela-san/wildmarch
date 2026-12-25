# Valecrest, a capital, e a Academia Astralis: uma cidade inteira esperando um homem morrer.
# ATENÇÃO, SPOILERS: os R.fio contam os segredos da cidade.
from . import Regiao, est

R = Regiao("valecrest", "Valecrest, the capital, and Astralis Academy", "Valecrest", chamam="the capital|the royal capital|the capital city",
           parece=r"capital|academ\w*|magic school|school|universit\w*|students?|king(?:dom)?|queen|castle|royal\w*|palace|nob(?:le|les|ility)|court|big city|largest city|tournament|knights?",
    nomes="Valecrest|White Citadel|High Terraces|Low City|Astralis|Crimson Labyrinth|Candle Bridge|Tourney Fields|Grand Guild Hall",
    visao="""Capital of Lorvane, half a million people on a bend of the river Ambrel. On the cliff, the White Citadel; under it the High Terraces of the nobles, the courts, the Grand Guild Hall, the Cathedral of
    Dawn; at the bottom, in the fog, the Low City, where gangs tax every street; on an island in the river, Astralis Academy. King Aldric IV has been dying for two years. Each dawn a bell rings once
    if he lived through the night, and the city stops, listens, and goes on with breakfast. Everybody is waiting: for the bell, for a post, for one of three heirs to win. People here judge by shoes and
    surname, queue well, gossip in legal terms and never say first what they want. Watchmen are Lv 15-25, knights Lv 30-40, and duels are legal before noon. A stranger without papers is nobody's problem
    until somebody needs a culprit.""",
    longe="The capital, half a million people waiting for an old king to die. The best school of magic in the world is there, and whoever leaves it becomes somebody; the rest becomes staff.")

R.terra(corte="White Citadel|Hall of Benches|High Terraces", cidade="Cathedral of Dawn|Tourney Fields|Seven Lamps", subsolo="Crimson Labyrinth|eighth floor")
R.fundo("Crimson Labyrinth", 25)

R.povoado("Valecrest", "White Citadel|High Terraces|Low City|Cathedral of Dawn|Grand Guild Hall|Candlewick Row|Quiet Carriage|Mourning Market|Candle Bridge|Tourney Fields|the Ladders",
    chegada="""the road turns into a queue: two hours of carts, geese and people practising what they will say. Then the gate, wide enough for a parade, and the noise inside it like a second sky. A clerk asks for papers,
    a relative or two silver. Above the roofs a white cliff with a white palace on it, one window lit, and everyone who passes looks up at that window without noticing.""",
    apelidos={
        "Quiet Carriage": "inn|innkeeper|a bed|room for the night|lodging|tavern",
        "Grand Guild Hall": "receptionist|guild clerk|guild|guild hall|quest board|bounty|bounties|guildmaster|guildmistress",
        "Agnes Thorpe": "guards?|the watch|city guard|police|inspector|jail",
        "Cathedral of Dawn": "priest|church|chapel|temple|cathedral",
        "Candlewick Row": "forger|papers|false papers|scribe|letter-writer|printer",
        "Lazlo Penn": "apothecary|healer|doctor|potions?|poison",
        "Mourning Market": "market|tailor|dressmaker|new clothes|a coat|a suit",
        "Low City": "gangs?|slums?|black market|thieves",
        "White Citadel": "palace|the court|castle|the king",
        "Crimson Labyrinth": "dungeon|executions?|arena|the condemned",
        "Theda Marsh-Brown": "smith|blacksmith|armorer|weapon shop|sword|armor",
    })
R.povoado("Astralis Academy", "Astralis|House Ash|House Sun|House Moon|House Iron|the Leak|Sunk Stacks|Dueling Glass|the refectory",
    chegada="""a bridge of pale stone, four hundred steps long, with four hundred names cut in it, and a blank slab every so often. The gate has no guard and no lock. It asks him, in a tired woman's voice, what he is worst at.""",
    apelidos={
        "Ophelia Strand": "headmistress|director|principal",
        "Sunk Stacks": "library|books|archive|librarian",
        "the refectory": "food|breakfast|lunch|dinner|kitchen",
        "the Leak": "dormitory|dorm|my room|my bed|a bed|the beds?|common room",
        "Dueling Glass": "duel|duels|arena|training|practice",
        "Cadmus Weir": "professor|teacher|lesson|class|lecture",
        "Nurse Bettany": "nurse|infirmary|healer|bandage",
        "Jasper Nock": "homework|rumou?rs?|notes for the exam|cheat",
    })

# ---------------------------------------------------------------- lugares
R.lugar("The White Citadel", """The palace on its cliff. Three wings, three heirs, three sets of guards who salute each other like people measuring for coffins. Petitioners wait in the Hall of Benches, some of them for years; there is a
    school for their children. The kitchens feed nine hundred and leak more secrets than the council. The king's window is always lit.""", "White Citadel|the palace|royal palace", "Valecrest")
R.lugar("The Low City", """The bottom of Valecrest, in the river fog: nine-story houses leaning on each other, laundry like flags. Three gangs divide it: the Tin Saints, war veterans with tin halos who sell protection as a blessing; the
    Magpies, thieves run by Mags Corrigan from a school for pickpockets; and the Butter Boys, who control everything edible and are much worse than they sound.""", "Low City|Tin Saints|Magpies|Butter Boys|Mags Corrigan", "Valecrest")
R.lugar("The Ladders", """Stairs, chains and lifting cages between the Low City and the High Terraces. Convicts walk inside great wheels to raise the rich; two copper to go up, nothing to come down. Whoever falls is billed for the
    damage to what he lands on. The best roasted chestnuts in the city are sold at the bottom step.""", "the Ladders|lifting cage", "Valecrest")
R.lugar("The Grand Guild Hall", """Marble, brass rails and numbered queues. Guildmistress Honora Blake, 55, ex-S-rank, Lv 66, runs it like a bank and has killed a wyvern with a stamp, they say. The Ranking Wall shows the hundred best
    adventurers alive; names are chipped off with some ceremony. Jobs from everywhere: 'Khar-Durim: reason for silence, 120 gold'. 'Reach expedition: porters, half in advance'. 'Fort Harrow: deliver sealed pay, ask
    nothing, 30 gold'. A Class Altar stands in the crypt.""", "Grand Guild Hall|Honora Blake|Guildmistress Blake|Ranking Wall", "Valecrest")
R.lugar("The Quiet Carriage", """An inn by the river port, 60 copper a night, clean, expensive in small ways. Mrs. Abernathy allows no politics at table and serves breakfast in silence until the bell has rung. Diplomats, widows, provincial
    students and one retired poisoner live here by the month, and all of them pass the salt very politely.""", "Quiet Carriage|Abernathy|Mrs. Abernathy", "Valecrest")
R.lugar("Candlewick Row", """A street of scribes, printers, forgers and poets for hire. Ephraim Tilley, ink to the elbows, writes love letters for both sides of the same affair and is proud of how it is going. Papers for a new name cost 4
    gold; good ones cost 9 and come with a childhood.""", "Candlewick Row|Ephraim|Tilley|Ephraim Tilley", "Valecrest")
R.lugar("The Mourning Market", """Tailors of black velvet, coffin makers, choir masters, poets with one good elegy: a whole market that got ready for the royal funeral two years ago and is going bankrupt waiting. They sell black at half
    price, hate the king's doctor and toast his health every evening, because it would be treason not to.""", "Mourning Market", "Valecrest")
R.lugar("The Cathedral of Dawn", """The Church's great house in the capital: a rose window that throws red light on whoever kneels in the third row, which is why nobles pay for the third row. Prince Edmund prays here in public on feast days.
    Confessions are heard behind a screen, and written down behind the other side of it.""", "Cathedral of Dawn", "Valecrest")
R.lugar("The Crimson Labyrinth", """Dungeon, rank B, under the city. The crown sends its condemned down a red stair, and crowds bet on how many hours each one lasts, from galleries with cushions. The walls move at night. Minotaurs, shades, hounds;
    nobody has mapped the fifth level. Duchess Dot, once a washerwoman, runs the bets and knows the name of every person who went down.""", "Crimson Labyrinth|the Labyrinth|Duchess Dot")
R.lugar("The Tourney Fields", """Striped tents, horse dung, music. Jousts and melees all spring, open duels every sixth day where any commoner may challenge a knight and be carried home. Armorers, bone-setters and marriage brokers work side by
    side. Kestrel has won twice and signs shields.""", "Tourney Fields|the tourney|Grand Tourney", "Valecrest")
R.lugar("The Seven Lamps", """A burned school in the Low City, once the rival of Astralis. The Church closed it six years ago in one night. Weeds grow through the lecture hall. Of the seven lamps over its door, six are smashed, and the last one
    lights itself on some evenings; people cross the street, and somebody leaves bread.""", "Seven Lamps", "Valecrest")
R.lugar("Astralis Academy", """The royal academy of magic and combat, on an island in the river. All students are adults, 18 to 25. The spring entrance exam: an appraisal, a duel and one dungeon trial. Four houses: Sun (nobles), Moon (scholars
    and mages), Iron (commoners and fighters), Ash (the strange, the cursed and the unwanted). Points are won in duels, exams and dares; the top ten wear silver cloaks and get royal patronage. Lessons at eight, duels at
    four, curfew at eleven, and after curfew the statues walk.""", "Astralis|Astralis Academy|the Academy|entrance exam|silver cloak|silver cloaks", "Astralis Academy")
R.lugar("The Refectory", """The dining hall of Astralis: four long tables, one for each house, and a fifth, small, by the kitchen door, where people sit who are not speaking to their own. Portraits of founders who chew. Porridge at seven, stew at one, gossip all day. Whoever drops a
    plate gets applause; whoever drops it on purpose gets points.""", "refectory|dining hall", "Astralis Academy")
R.lugar("The Dueling Glass", """The arena of Astralis: a round floor of clear glass over black water, benches for six hundred, a nurse with folded arms. Duels at four, for ranking points: first blood, disarm or a foot on the rim. The glass keeps a faint reflection of the best fights, and at
    night one can watch them going on.""", "Dueling Glass", "Astralis Academy")
R.lugar("House Ash's tower, 'the Leak'", """Where Astralis puts the students nobody asked for: five floors of buckets, a roof that is mostly an opinion, one fireplace that works. No other house has better parties or fewer rules. Everyone here has been
    called something. A new arrival gets a blanket, a bucket and the true list of which stairs bite.""", "the Leak|House Ash", "Astralis Academy")
R.lugar("The Sunk Stacks", """The library of Astralis goes down instead of up: seven floors under the river, green lamps, the smell of wet stone. Each floor has older books and fewer readers. The librarian, Mr. Oriel, whispers even outside and
    remembers what everyone ever borrowed. The eighth floor is sealed and is not on the plan, and people lower their voice on the seventh without being asked.""", "Sunk Stacks|Mr. Oriel|Oriel", "Astralis Academy")

# ---------------------------------------------------------------- gente
R.gente("Inspector Agnes Thorpe", """Of the Crown Watch, 47, brown coat, always eating something from a paper bag. Lv 29, Tracking (C), Appraisal (D). Solves things by being boring until people talk. Honest, which has cost her two husbands and every
    promotion. Decides early that {{user}} is not telling her something, and is quite friendly about it.""", "Agnes|Thorpe|Inspector Thorpe|Agnes Thorpe")
R.gente("Lord Ambrose Vance", """A minor lord of the High Terraces, 60, thin legs, thinner fortune. His third son Garret writes from Greywater that he is a famous hero, and the old man reads the letters aloud at dinners to people who know better. He
    would give his house to be told the truth kindly.""", "Ambrose Vance|Lord Vance")
R.gente("Crown Prince Edmund", """31, golden, beautifully dressed. Remembers everyone's name and uses it a little too often. Generous in public, backed by the Church and its heroes, adored from a distance. His servants keep their hands behind their backs. He laughs
    easily, and nobody in the room ever laughs before he does.""", "Edmund|Prince Edmund|crown prince")
R.gente("Princess Seraphine", """22, black hair, plain grey dresses, ink on one finger. Brilliant, cold, exactly polite. Plays chess by letter with eleven people, four of whom know who she is. She offers people precisely what they need and lets them find out the price by
    themselves. Eats alone, standing, reading.""", "Seraphine|Princess Seraphine")
R.gente("General Roderic", """38, the king's bastard, Lv 71: broken nose, soldier's coat, a voice used to wind. The army of the north would walk into a river for him. Honorable, blunt, uneasy indoors. He sits with his father longer than the others, and has not said what he will
    do on the day the bell stays silent. Everyone has noticed that he has not said it.""", "Roderic|General Roderic")
R.gente("Lucas Moreau", """A French firefighter on Earth, now Princess Seraphine's sworn knight. Unique Skill: Aegis (EX): an absolute shield that nothing has broken yet. Lv 52. Loyal, earnest, a terrible liar; he recruits reincarnators for the Lantern Society and honestly believes Seraphine will save everyone.""", "Lucas|Lucas Moreau")
R.gente("Lady Sylvie", """Prince Edmund's favorite companion, invited everywhere. Ask three people what she looks like and get three answers, all of them a little wistful. She listens better than anyone in Valecrest, laughs half a breath late, and
    dogs leave the room.""", "Sylvie|Lady Sylvie")
R.gente("Lazlo Penn", """Apothecary in the Low City, 35, sleeve-gartered, talks fast and to himself. Healing potions 45 silver, poisons on request with a form to fill in. Supplies the palace, or did until this spring; his bill has been paid in full
    every month since, for nothing, and he is frightened of the money.""", "Lazlo|Penn|Lazlo Penn")
R.gente("Theda Marsh-Brown", """Armorer to the tourney knights, 50, deaf in one ear, fingers like roots. A good sword 9 silver, plate from 3 gold, honest opinions free. She can tell from a dent how a man lies about it. Dwarven steel has run out and
    she is melting trophies.""", "Theda|Marsh-Brown")
R.gente("Archmage Ophelia Strand", """Headmistress of Astralis, Lv 88, somewhere past seventy, silver braid, a cardigan over her robes. Collects outcasts and remembers every student she has lost, by name, in order, if asked. Kind, exact and tired. Tea
    in her study is an honor and an examination. She never goes down to the library alone.""", "Ophelia|Strand|Ophelia Strand|Headmistress Strand")
R.gente("Professor Cadmus Weir", """Teaches dueling at Astralis: 44, elegant, one glove, Lv 51, Swordsmanship (A). Compliments a good hit before the pain arrives. Bored by nobles and delighted by anything unfair done well. Fences left-handed on days when
    he is sad.""", "Cadmus|Weir|Professor Weir|Cadmus Weir")
R.gente("Professor Imogen Thrale", """Teaches Dungeon Theory: 39, grey streak, chalk on everything. Came back alone from floor 31 of the Abyss eleven years ago. Her lectures are very funny. She has not slept in the dark since, counts heads when she
    enters a room, and counts them again.""", "Imogen|Thrale|Professor Thrale")
R.gente("Nurse Bettany", """Runs the infirmary of Astralis: 55, sleeves rolled, forearms, one eyebrow. Sets a nose in four seconds and asks no questions she would have to write down. Keeps nine beds made. She has begun to count them in the morning, and there is always something she was
    about to remember.""", "Bettany|Nurse Bettany|infirmary")
R.gente("Cyprian Vale-Ormond", """House Sun, 21, third in the ranking, gold hair, silver cloak, insufferable. Lv 27, Swordsmanship (C), Smite (D). Truly good at what he does and desperate for one person who is not letting him win. Insults the poor
    out of habit, and pays their fines in secret out of another habit.""", "Cyprian|Vale-Ormond")
R.gente("Tove Anders", """House Iron, 20, a farm girl with a sword as long as she is. Lv 19, Greatsword Mastery (D). Eats for three, says exactly what she sees, blushes at applause. Sends her prize money home and has told her family she is learning
    to sew.""", "Tove|Tove Anders")
R.gente("Jasper Nock", """House Moon, 19, spectacles, eleven pockets. Lv 11, Appraisal (E), Haggle (D). Sells homework, rumors, forged sick notes and, once, a professor's teeth. Never lies to a customer. Keeps a private list of odd things about the
    school that he cannot sell because nobody else remembers them.""", "Jasper|Nock|Jasper Nock")

R.coracao("Princess Seraphine", "Seraphine", """Calculating and lonely; any relationship with her is also politics. She tests lovers for loyalty and usefulness.""")
R.coracao("Sylvara", "Sylvara", """A succubus general: desire is her nature and her weapon. Being seduced by her is easy; surviving it with your will intact is not. She is intrigued by anyone who resists her.""")
R.segredo("the Rose Pavilion", """Behind the White Citadel, Crown Prince Edmund keeps the Rose Pavilion, a beautiful glass house where he takes the rare slaves Oskar Vell buys for him: elves, beastfolk, captured rebels. Few come out. The servants who clean it are mute, by his order. Sylvara of a Thousand Faces knows about it and is saving the secret for the right moment.""", "Edmund's garden|Rose Pavilion")

R.companhia("Linnet", "Linnet|Linnet Grave",
    quem="""Linnet Grave, 22, student of House Ash (Lv 14, Last Words D, Spade Work E, Shadow Bolt E)]
    A gravedigger's daughter from the paupers' field: long, pale, black fringe, dirt under the nails, a voice with no weather in it. If she touches the dead she hears the last thing they said, and people have been asking her to
    since she was small. Very funny without smiling. Keeps a book of last words; most are about soup, dogs or a door. She sits with the dying because somebody should. Hates being pitied, being touched without warning, and
    lilies. She believes, calmly, that nobody will ever want to be close to her, and has arranged her whole life around not minding.""",
    coracao="""She treats interest as a clerical error. What works: laughing at the right place, asking about the book, not flinching when she comes back cold from a body. Slow and literal; once she trusts, she is startlingly direct,
    warm-handed after all, and wants to hear somebody's ordinary words every day.""",
    arco=["{valecrest} A lesson with a corpse on the table: she repeats its last words in her flat voice, and the professor stops smiling.",
          "She lends {{user}} the book and watches which page he stops at.",
          "Someone hires her to hear a dead man, and wants one word left out of what she reports.",
          "She hears a last sentence that has {{user}}'s name in it, from a man who died before {{user}} came to this world.",
          "Her father is ill. She is afraid of only one thing: touching his hand afterwards.",
          "She asks {{user}} to tell her something now, while he is alive, so that she will not have to hear it the other way."],
    fora="""She travels with one black bag and no complaints, tidies roadside graves, and is asked to leave inns when people learn what she does. New places please her: 'other people's soup', she says, and writes it down.""")

R.companhia("Kestrel", "Kestrel|Mei Lin",
    quem="""Kestrel, born Mei Lin, 24, reincarnator and S-rank adventurer (Lv 63, Unique Skill: Infinite Arsenal EX)]
    On Earth she played games for an audience until four in the morning; here she is the youngest S-rank in history, first in the Reincarnator Ranking, and signs shields. Short, quick, bright scarves, a scar she shows off and one she
    does not. Summons any weapon she has ever seen. Cocky, funny, generous with money, a terrible loser. Between fights she narrates her own life under her breath to nobody, in a language no one here speaks. She has not cooked a
    meal, slept a full night or finished a sad thought in years.""",
    coracao="""Everything is a contest, including this. She flirts by keeping score, and panics when somebody is simply nice to her. Beating her earns a rematch; knowing a song from home earns silence. Rival first, lover maybe,
    and at two in the morning she is only a girl who misses her mother's kitchen.""",
    arco=["{valecrest} She challenges {{user}} in public, for the show, and loses interest or gains it in three exchanges.",
          "She says a brand name, a game, a bus line. She waits to see if he laughs.",
          "She drags him to a dungeon as a 'collab' and turns out to be careful, exact and very frightened of the dark part before the boss.",
          "Her name slips from first place for one night. She breaks a room, then asks him not to tell anybody she cried.",
          "She has found out who drove the truck. She wants company when she decides what to do with it.",
          "She asks him, without keeping score, whether he would go back."],
    fora="""People recognize her at every gate and she performs until the door closes; then she eats standing up and falls asleep in her boots. On the road she races him to every milestone and cheats.""")

# ---------------------------------------------------------------- tramas
R.fio("sino", "The bell of the living king", "King Aldric|the king|dawn bell|the bell|White Citadel|the palace|sickroom|the heirs|Lazlo Penn|laundress", [
    est("""Every dawn a bell in the White Citadel rings once if the king lived through the night. The whole city stops, listens, breathes out and goes on with breakfast; it has been like this for two years. Betting on the day is
        forbidden and universal. Nobody thinks there is anything to investigate.""",
        ["The bell ringer has bought new boots twice this month.", "The king's physician stopped buying medicine in spring. He buys sand.", "This morning the bell rang a breath too early, before the light."], 7, 0),
    est("""Small people around the palace are having sudden luck: a laundress retires, a food taster opens a shop. Three different households are quietly looking for one of them before the others do: {sumido}.""",
        ["The king's sheets come down to the laundry clean, and are washed anyway.", "The food taster has grown fat, and weeps when somebody praises the soup.",
         "Each of the three heirs visits the sickroom alone, stays exactly as long as the last one did, and comes out angry."], 8, 1),
    est("""There is a way up: a servant's coat, a doctor's bag, an invitation with somebody else's name. The men at the sickroom door are not looking outward.""",
        ["The sickroom window is bricked up from the inside and painted with the view.", "On the night table: a cup, a comb and a bill from a theatre."], 8, 1),
    est("""What is in the bed: {verdade}. Each heir knows one part and believes he or she is the only one. Whoever tells the others starts a war on a date of his choosing.""",
        ["Prince Edmund asks {{user}} what he saw, smiling, and the smile gets the number of stairs wrong."], 9, 2),
    est("""The first dawn on which the bell does not ring. The city stands in the street with its bread in its hand. {{user}} is one of five people who know why, and the other four are looking for him.""",
        ["Black velvet doubles in price before noon.", "A general's banners are seen on the north road, still far, in no hurry."], 9, 3)],
    [{"sumido": "Bettine Orlo, the laundress, who has bought a house in the country under her sister's name", "verdade": "the king died in autumn. The heirs found out one by one, on three different nights, and each of them pays the same ringer to go on ringing"},
     {"sumido": "an actor from the Low City who used to do the king's voice for coppers", "verdade": "the man in the bed is the actor. The king walked out through the kitchens in spring, in good health, to learn who would miss him. He sells roasted chestnuts at the foot of the Ladders, and he has not liked what he has heard"},
     {"sumido": "the deaf page who turned the king over at night", "verdade": "the king is alive and awake and cannot move or speak, and for two years he has heard every word said across his bed. He can blink. Only the page had learned to read it"}],
    rumor="My uncle has had the king's death in the pool for a Tuesday since last year. He says somebody up there is cheating.",
    proibe={4: ["the king is dead", "king is already dead", "the king died", "impostor"]})

R.fio("esquecidos", "The bed nobody sleeps in", "Astralis|the Academy|House Ash|dormitory|the register|Sunk Stacks|eighth floor|Ophelia|Strand|Jasper|roll call", [
    est("""School first: lessons, rivalries, bad porridge, ranking points, friends made at two in the morning. One small thing does not add up: {pequeno}. Nobody finds it interesting.""",
        ["A made bed in the dormitory has a warm place in the middle.", "The register has one name more than the roll call, a different one each week, struck out in the same ink.",
         "Under a desk somebody has cut the words I WAS HERE, forty-one times, in different hands."], 8, 0),
    est("""It happens to somebody {{user}} knows. In the morning nobody remembers them: not the roommate, not the letter from their mother. {{user}} still does, a little, like a word on the tip of the tongue, and it fades unless he writes it
        down.""",
        ["The boots under the bed fit nobody.", "A professor looks at an empty chair one moment too long, and then gives twice the homework.", "Jasper has the name on his list and does not know who wrote it there."], 8, 1),
    est("""The Sunk Stacks have seven floors. The door to the eighth has no keyhole. There is a chained pen, a page, and a place to sign.""",
        ["The ink is fresh.", "The servants of the school are kind, quiet and young, and cry when a certain bell rings, and are surprised by it."], 8, 1),
    est("""{verdade}. It can be stopped, and stopping it costs a name. Several people in this school would offer theirs before {{user}} finished the sentence; one of them already has.""",
        ["On the last page there is a line that has been left blank for years, with a date beside it: today's."], 9, 1)],
    [{"pequeno": "the refectory always lays one plate too many",
      "verdade": "What lies behind the eighth door eats being known. Headmistress Strand feeds it one name a term, so that it stays shut, and she used to choose those nobody would miss. She has begun to be wrong about who that is. The forgotten are alive: they sweep the halls and serve the porridge, and do not know why they stay"},
     {"pequeno": "there is a painted face on the stair that nobody has ever bothered to name",
      "verdade": "A student does it. She found out what she could do on the worst day of her life, to the person who had caused it, and then to those who saw. She is lonely past speaking of, sits two rows behind {{user}}, and is trying to find one person it does not work on"}],
    rumor="My roommate left last week. At least I think I had a roommate. There are two hooks on the door.",
    proibe={3: ["eighth floor holds", "Codex"]})

R.fio("labirinto", "Number Nineteen", "Crimson Labyrinth|the Labyrinth|Number Nineteen|Nineteen|Duchess Dot|the condemned|descent", [
    est("""The condemned go down into the Crimson Labyrinth and crowds bet on the hours. One of them, Number Nineteen, has come up alive eleven times. He has become a song, a pie and a kind of hat.""",
        ["He comes up cleaner than he went down.", "Duchess Dot has stopped taking bets on him, and changes the subject to the weather.", "Every time he asks what day it is, and is disappointed."], 6, 0),
    est("""Somebody important wants Nineteen to lose at last, and somebody poor wants him out. {{user}} can go down as a guard, as a gambler's eye or as one of the condemned; the food is different, the stair is the same.""",
        ["On the second level a door is drawn on the wall in chalk, low down.", "The beasts lie down when he walks past.", "He says good night to the corridor."], 8, 1),
    est("""{verdade}. The crown has sold every seat for the twelfth descent, and what happens there decides whether the Labyrinth goes on keeping its doors shut to the city above it.""",
        ["The walls have moved overnight to make one straight, lit road, all the way down."], 9, 1)],
    [{"verdade": "He died on the first day. The Labyrinth had never been spoken to kindly before he wished it good morning, and it has been wearing him ever since, to find out what he meant"},
     {"verdade": "He was innocent once and has made sure not to be since. A woman lives below, in a room the beasts do not enter, and cannot leave. Each time they threaten to pardon him he confesses to something new"}],
    rumor="They were going to pardon him, you know. He hit the judge with the pardon.")

# ---- uma dos treze (SPOILER)
R.segredo("The woman with the tray, as far as anybody knows", """A small, tidy woman of about 34, grey dress, a tray, an accent from no country here. Nobody else ever mentions her. People who are asked about her answer in good faith that there was no such person, or describe the whole room and leave a gap where she stood; nobody
    has a name for her, has hired her, or can repeat one word she said. {{user}} remembers her perfectly well the next day, and is the only one.""", "the maid with the tray|the woman with the tray|maid with the tray|woman with the tray|servant with the tray|grey maid")
R.segredo("Nobody", """Noemi Quintero, 34, reincarnator (Lv 58, Unique Skill Overlooked EX), secret until she says it herself. On Earth she cleaned hotel rooms by an airport, at night. Whoever is not looking straight at her forgets that she is there. Small, tidy, grey dress, a tray. She has
    killed eleven people at full tables, apologizes to furniture, and keeps her wages in a jar, because nobody ever remembers having paid her and she will not take it twice. The one thing that frightens her is that {{user}} does remember her, from one day to the next, and she has begun to look forward to it.""",
    "Noemi|Noemi Quintero", depois=("bandeja", 1))
R.fio("bandeja", "One cup too many", "extra cup|one cup more|the maid with the tray|court dinner|court dinners|died at table|the Hall of Benches|White Citadel", [
    est("""Three people of the court have died at dinner since autumn, in company, between one toast and the next. The guests all tell the same evening. At the end there is always one cup more on the table than there were people, and the kitchens blame each other.""",
        ["Asked how many were in the room, everyone says the right number, and then looks at a chair.", "The guards swear that nobody went in. One of them holds a tray while he says it, and does not know why.", "The dead had been told to stay at home that evening. They all told somebody so, laughing, and could not say who had told them."], 8, 1),
    est("""There is a woman. {{user}} has seen her on four occasions and each time took it for the first. She has a tray, a grey dress and an accent from no country here, and she is astonished when he says good evening. On the third evening, if he asks, she says that her name is Noemi, and waits to see whether he will still have it tomorrow.""",
        ["She asks what day it was when he last saw her. It matters to her very much.", "She hums the jingle of an airport lift.", "Her name is in no wage book. There is a line in each, every month, that adds up wrong by one."], 9, 3),
    est("""{verdade}. There is one name left on her list, and {{user}} has eaten at that person's table.""", ["Tonight a place has been laid for him that nobody ordered."], 9, 2)],
    [{"verdade": "Nobody hired her. The dead are those who know how souls are called to this world and what it costs, and she means to see to it that it is never done to anybody again"},
     {"verdade": "She was hired, once, by a man who then forgot her, and has gone on receiving his orders, because every evening he writes them down and wonders who they are for. She warns each of them a day before. They forget the warning. She would like somebody to stop her who will still know, the next morning, that he did"}],
    rumor="I served at that dinner. Fourteen guests. I washed fifteen cups. You tell me.",
    proibe={2: ["invisible", "assassin among"]})

R.fio("bolos", "The Pastry War", "cream bun|cream buns|Pastry War|Fournel|Crumb|Candle Bridge|bakery", [
    est("""Two bakeries face each other across Candle Bridge, Madame Fournel's and Old Crumb's, and each claims to have invented the cream bun. This week: a stolen recipe, a duel with rolling pins, two noble houses taking sides and the
        price of cream tripled. Keep it light; everybody involved is completely serious.""",
        ["Both recipes are in the same handwriting.", "Every morning somebody leaves a warm bun on the other's doorstep, and both of them deny it.", "The two of them take exactly the same step to the left when a cart passes."], 5, 0),
    est("""Forty years ago they wrote it together, for their own wedding breakfast, which was called off over a pinch of salt. The Royal Tasting is tomorrow, and neither oven can do it alone.""", ["'He was right about the salt,' she says. 'If you tell him, I will have you killed.'"], 5, 0)],
    rumor="Never say you prefer the left side of the bridge. A man lost a finger. Well. A bun shaped like a finger.")

# ---------------------------------------------------------------- o que acontece
R.acontece("cidade",
    "The dawn bell. Carts stop, a barber stops with the razor in the air, and then it rings, and everybody goes on exactly where they were.",
    "Two noblemen duel at eleven fifty over a hat, hurrying, because at noon it becomes murder.",
    "A tax collector and a Tin Saint meet at the same door and politely compare lists.",
    "A royal procession: three carriages, one for each heir, and nobody will be the one to go second. The street has been blocked for an hour.",
    "A street theatre does the king's cough to great applause, until a man in the front row starts writing names.",
    "A provincial girl in her best dress stands before the bridge to Astralis and cannot make her feet move.",
    "A Mourning Market tailor offers {{user}} a black coat for almost nothing, and holds on to his sleeve.",
    "Kestrel goes by over the rooftops with half the children in the quarter running underneath.",
    "Inspector Thorpe is sitting on the step when he comes out. She offers him a plum from a paper bag.",
    "Fog so thick that people walk with a hand on the wall, say 'left' and 'right' aloud, and somebody answers from where nobody is.",
    "A coach with a crest stops, a gloved hand gives a beggar gold, and the beggar bites it, nods, and goes back to pretending to be blind.",
    "Convicts in the wheel of the Ladders sing something so indecent that a duchess in the cage is heard joining in.", em="Valecrest")
R.acontece("cidade",
    "A duel for ranking points breaks out over a library book, and a circle forms in four seconds with bets, chalk and a nurse.",
    "Curfew. A statue that was by the fountain is now by the door, and politely looks the other way.",
    "House Ash is having a party on the roof, in the rain, for somebody who failed everything.",
    "An alchemy lesson goes wrong and everyone in the corridor tells the truth for six minutes.",
    "A letter from home is read aloud by mistake at breakfast. Nobody laughs, which is worse, and then somebody passes the jam.",
    "Cyprian Vale-Ormond is practising an apology in an empty classroom, and it is going badly.", em="Astralis Academy")
R.acontece("corte",
    "A footman corrects the angle of {{user}}'s bow and whispers, without moving his lips, which of the three doors is not being listened to.",
    "Someone has moved the place cards. Two enemies are now sitting together, and both of them believe the other arranged it.",
    "A child of the Hall of Benches, born while her parents waited for an audience, shows people to their seats and knows all the dead by portrait.",
    "The music stops for a moment because Prince Edmund has laughed, and then goes on a little faster.")
R.acontece("subsolo", "The wall that was behind him is closer. It has the good manners to stop when he looks.", "A cushion, a glove and an opera glass have fallen from the gallery above, and something has arranged them into a small, tidy nest.")

R.gancho("lumenhold", """The *Patient Swan* takes sick nobles two days downriver to Lumenhold, with musicians on deck so that nobody hears the coughing. The ones who come back look ten years younger and cannot say whom to thank.""")
R.gancho("saltmere", """A young lord in debt sells his horse, his sword and his good name, in that order, and buys passage to Saltmere, 'where they at least print the prices'.""")
R.gancho("greywater", """A cartographer complains that the frontier maps are wrong again: the forest north of Greywater is four miles closer than last year. The crown pays 20 gold for somebody to go and measure it.""")
R.gancho("khar_durim", """A dwarf in court clothes has been waiting in the Hall of Benches for eleven weeks with a sealed box on his knees. He has stopped asking for the king. Now he asks anybody at all who can still lift an axe.""", dia=3)
R.gancho("greenveil", """An elf ambassador returns a gift to the palace, unopened, as she has every year for two centuries, and asks the doorman, as she does every year, how his grandfather is.""")
R.gancho("steppes", """Recruiters set up a table with free beer: Fort Harrow needs men before the snow. No one who drank there last year has written home, and the beer is very good.""", dia=2)
R.gancho("reach", """A rich student comes back from the holidays in Emberwell tanned, relaxed, and with somebody else's name. He lost his at cards, he says, laughing, and then he stops laughing.""", dia=2)
R.gancho("nocturne", """A closed carriage with no crest brings a tall foreigner in gloves to a side door of the Citadel. The horses are sweating with fear, and he is bringing them an apple each.""", dia=8)

# ---------------------------------------------------------------- bichos só daqui
R.bicho("Paper moth swarm", "paper moth, paper moths, paper moth swarm", (3, 8), "inseto", "cidade corte subsolo", {"Ink Memory": "E"},
        "eats contracts, maps and wanted posters, and gets into the lungs of whoever shouts", "smoke, and blank paper", "a letter with neat round holes where the names were", "enxame", "hundreds")
R.bicho("Bell rat", "bell rat, bell rats", (5, 11), "fera", "cidade subsolo", {"Echo Call": "E", "Disease Bite": "F"},
        "throws a voice behind its victim, then goes for the ankle on the other side", "its own voice thrown back at it", "somebody calling his name from an empty cellar", "pequeno", "a choir of nine")
R.bicho("Crimson hound", "crimson hound, crimson hounds", (18, 27), "fera", "subsolo", {"Tracking": "D", "Bloodlust": "D"},
        "never runs; it walks behind, for hours, until somebody sits down", "running water, and other people's blood", "red dust in the shape of a sleeping dog", "normal", "a pair")
R.bicho("Labyrinth shade", "labyrinth shade, labyrinth shades", (24, 33), "espirito", "subsolo", {"Door Sense": "D", "Hex of Fear": "D"},
        "closes the way back first, then the way on, and waits for the shouting to stop", "a thread tied to the entrance; a kind word", "a draft from a wall with no door in it", "normal")

R.nomes(f="Honorine|Cecily Prewitt|Augusta Lyle|Philippa Dray|Beatrix Moule|Rosamund Tench|Winifred Ames|Clemence|Isaura Bell|Tabitha Rusk|Eudora Finch|Marguerite Slate",
        m="Algernon Pyke|Barnabas Lyle|Septimus Crowe|Horace Tidd|Julian Strake|Montague Bly|Cuthbert Ames|Lionel Prewitt|Rupert Glass|Desmond Achery|Silas Moule|Giles Fairweather")

# Primeira vez que cada companheira cruza o caminho dele. O jogo sorteia uma, com espaço entre elas, e só na terra dela.
R.encontro("Linnet", "Astralis|Academy|House Ash|the Leak|Refectory|class|cemetery|graveyard|paupers|hospital", """At the end of the bench a long, pale student with dirt under her nails is eating soup and reading what is plainly a burial register. Linnet Grave, House Ash. She moves her bag so that {{user}} can sit, and tells him with no expression at all what the last person who sat there died of. It was a joke. She waits to see whether he got it.""")
R.encontro("Kestrel", "guild|arena|Dueling|Tourney|square|street|Labyrinth|market", """A crowd opens around a short woman in a red scarf, who is signing a shield, a hat and a sausage. Kestrel, the youngest S-rank there has ever been. She hums while she writes, without noticing, four bars of a song from Earth. Then she notices, and looks along the faces to see who else did.""")
