# O Mar Negro e Nocturne, a terra dos demônios: a casa do inimigo é organizada, cortês e tem medo.
# ATENÇÃO, SPOILERS: os R.fio contam os segredos da região.
from . import Regiao, est

R = Regiao("nocturne", "The Black Sea and Nocturne", "Nocturne", perigo=25, sem="goblin", chamam="the demon lands|the demons|across the Black Sea",
           parece=r"demons?|demonic|devils?|hell|vampires?|black (?:glass|sea)|eternal night|dark (?:city|land|lands|continent)|succub\w*",
    nomes="Nocturne|Black Sea|Karn Vesper|Wrack Island|Pearl Court|Glass Harbor|Lampless Market|Ash Fields|the Stillwater|demon lands",
    visao="""South of Saltmere lie nine days of storm, the Black Sea, and beyond it Nocturne, the demon lands: cities of black glass under a red sky, where lamps burn at noon. Demons are a people, with horns, ash, red or blue-black skin, schools, taxes
    and grandmothers. The System writes 'Monster: Demon' in their windows, and whoever kills them gains levels. Every family has a wall with the names of its dead and, beside each, the level the killer reached. They are formal, courteous and afraid of
    strangers with swords. A signed word is sacred, an insult is measured, hospitality is exact, sunlight hurts. Demon Lord Vashkar rules; on the first night of the month he listens to anybody. A human here is stared at, charged a fair price, and
    followed. Townspeople are Lv 5-25, soldiers Lv 30 and up, and the open sea and the wild shore are no place for anyone below rank B.""",
    longe="The land of the demons, nine days across the Black Sea from Saltmere, under a red sky. Everyone knows what demons are; nobody at this table has ever met one.")

R.terra(mar="Pearl Court|the Stillwater|Black Sea", cidade="Contract House|Wall of Levels|Gorrath's Yard|Morvaine's Conservatory", campo="Ash Fields")

R.povoado("Karn Vesper", "Glass Harbor|Lampless Market|Polite Devil|Contract House|Wall of Levels|Gorrath's Yard|Morvaine's Conservatory|obsidian harbor",
    chegada="""a coast like a broken bottle, a red sky with no sun in it, and a harbor as quiet as a library. Children on the quay see {{user}} and are taken inside, one after another, by the hand, without any hurry. Then an official in a grey coat arrives with a
    folding table, a stamp and a very long form.""",
    apelidos={"Polite Devil": "inn|innkeeper|tavern|a bed|room for the night|lodging", "Inspector Ziv": "allowed to (?:stay|enter|land)|permission|customs|papers|permit|pass|official|guards?", "Contract House": "contract|notary|lawyer|court|bank", "Lampless Market": "market|shop|merchant|food",
              "Emil Sand": "doctor|healer|the human|other humans", "Gorrath": "arena|training yard|soldiers?", "Vashkar": "demon lord|king|ruler|throne|audience"})
R.povoado("Wrack Island", "Wrack Island",
    chegada="""twelve black ships at anchor and a town made of what they did not want: a chapel of figureheads, streets paved with crockery. Somebody fires a cannon in welcome and hits something, and there is laughter, and then swearing.""",
    apelidos={"Morra Vane": "captain|pirate queen", "Toothless Meg": "tavern|inn|a bed|quartermaster|rum|market|shop"})

R.lugar("The Black Sea", """Nine days of it, with luck. The water is warm at night and cold at noon, storms walk about like people, and compasses point to whoever is most afraid. Sailors pour the first cup overboard. In the middle lies the Stillwater, a day wide,
    without wind, where one must row and not talk, because sound carries there, and not only sideways.""", "Black Sea|the Stillwater")
R.lugar("Karn Vesper, the glass city", """Capital of Nocturne: towers of black glass, red gardens, streets washed by night. Everybody is up at midnight and asleep at noon. People queue well. Their music is all in the low notes. A bell means that a ship with paladins has
    been seen, and in forty heartbeats the streets are empty, with the cups still steaming.""", "Karn Vesper|Glass Harbor", "Karn Vesper")
R.lugar("The Wall of Levels", """A mile of black stone with the names of the dead, each with a number: the level their killer reached. Mothers touch the number and not the name. Schoolchildren are brought here to learn to count. Somebody has written, small, in chalk, in
    Lorvanian: I DID NOT KNOW.""", "Wall of Levels", "Karn Vesper")
R.lugar("The Contract House", """Where words are made binding: silent halls, red ink, clerks who read every clause aloud three times. A contract signed here holds in every land, and nobody has ever cheated one and kept their health. One can sell a year, a name, a debt or a
    fear; the counter for fears has the longest line.""", "Contract House", "Karn Vesper")
R.lugar("The Lampless Market", """A night market by the light of coals: pepper stews that make humans hiccup, black glass knives, red dye, books, spare horns for special occasions. Prices are fixed, and haggling is understood as a declaration of love. Pickpockets apologize if
    caught, and are expected to stay for a drink.""", "Lampless Market", "Karn Vesper")
R.lugar("The Polite Devil", """An inn for foreigners that has had four guests this year. Madam Osk-Tirel, small, horned, beside herself with joy, has read a book on how humans live and has prepared a room: straw on the floor, a cross, a live goose. 50 copper. The
    breakfast is superb.""", "Polite Devil|Osk-Tirel|Madam Osk-Tirel", "Karn Vesper")
R.lugar("Morvaine's Conservatory", """The glass palace of the Bone Duchess: orange trees, chamber music, guests of extraordinary beauty who do not blink much. An invitation comes on scented paper and is not refused. The orchestra has been playing since before the war, and
    the second violin is looking at {{user}} as if she wanted to say something.""", "Morvaine's Conservatory|the Conservatory", "Karn Vesper")
R.lugar("Gorrath's Yard", """The training ground of the Ruinous. Once a day, at the red hour, anyone at all may strike General Gorrath one time, with whatever they like, and he tells them what was wrong with it. There is a line. Grandmothers bring grandsons.""",
        "Gorrath's Yard", "Karn Vesper")
R.lugar("The Ash Fields", """Red farmland under grey rain, worked by families with masks. Here the wars were fought, and the ploughs turn up buckles and jaws. Hollow scarecrows in paladins' armor stand in rows, facing north. The farmers leave a cup of water by each, and do
    not explain it to children.""", "Ash Fields")
R.lugar("Wrack Island", """The haven of the Blackwake, two days out from Saltmere: no king, one rule, nobody is sold here. Half the town are people Morra Vane took off slave ships. Rum, tattoos, a school that meets under a boat. The dead are buried facing the sea,
    'so that they can shout at it'.""", "Wrack Island", "Wrack Island")
R.lugar("The Pearl Court", """The city of the merfolk on the sea floor, a green light under the keel on calm nights. Air-breathers are received in a bell of glass and asked to speak slowly. They hate slavers, sink them when they can, and keep the shackles, thousands of
    them, hung up in rows, ringing in the current.""", "Pearl Court|merfolk|mermaid|mermaids")

R.gente("Demon Lord Vashkar", """Lv 99 and more: tall, ash-grey, crownless, reading glasses. He pours the tea himself. Asks good questions and lets silences stand. He is never angry, and people who have worked for him for years say that they wish he were. He means to break
    the System, all of it, and has done the sums of what that will cost, and shows them to anyone who asks.""", "Vashkar|Demon Lord", "Karn Vesper")
R.gente("Inspector Ziv", """Customs officer of the Glass Harbor, 50, narrow, purple-black, one horn shorter than the other, ink pads on his belt. Believes in forms with his whole heart. His daughter is on the Wall. He has never been rude to a human and washes his hands for
    a long time after stamping one in.""", "Ziv|Inspector Ziv", "Karn Vesper")
R.gente("Doctor Emil Sand", """A Lorvanian surgeon, 58, who came here as a prisoner and stayed: sunburned nose under a red sky, sandals, terrible accent. Treats everyone. He counts for {{user}}, without being asked, how many he helped to kill when he was a paladins' field
    doctor, and how many he has delivered since. The second number is not yet higher.""", "Emil|Emil Sand|Doctor Sand", "Karn Vesper")
R.gente("Widow Achren", """She lets a room in a narrow glass house: 60, blue-black skin, white braids, flour on her sleeves. Lost her son in spring. Cooks for two and lives alone. She asks lodgers not to use the cellar stair, and sharpens one kitchen knife every evening,
    although it is quite sharp.""", "Achren|Widow Achren", "Karn Vesper")
R.gente("Corporal Dreg", """A demon soldier, 35, red, enormous, a string of human teeth around his neck, forty-one of them. He is trying to give them back. He has a list of names, spelled as well as he could, and asks each human whether they know the family.""", "Dreg|Corporal Dreg", "Karn Vesper")
R.gente("Dorian Ash", """Reincarnator, 25, black hair, burned hands, Lv 70, Unique Skill: Calamity Flame (EX), a black fire that burns skills and status windows themselves. Vashkar's champion and everyone's choice for the empty fifth chair. Bitter, clever, funny when he forgets
    himself; he talks to {{user}} about Earth like a man picking at a scab. He is loved here, and it frightens him.""", "Dorian|Dorian Ash", "Karn Vesper")
R.gente("Toothless Meg", """Quartermaster of the Blackwake, 66, bald, one gold tooth in an otherwise empty mouth, a voice like a door. Keeps the shares, the rum and the peace. Knows how many ships there are, and does not go on deck after midnight.""", "Meg|Toothless Meg", "Wrack Island")

R.companhia("Morra", "Morra|Morra Vane|Captain Morra",
    quem="""Morra Vane, 41, captain of the Blackwake (Lv 55, Storm Call B, Cutlass Dance B)]
    Big shoulders, silver hoops, a laugh that carries over surf; a flogged back she shows to anyone who asks about mercy. Twelve black-sailed ships raid slavers, tax collectors and whoever annoys her, and smuggle for the Demon Lord, who pays on time. The
    poor of Saltmere love her; there are 2,000 gold on her head. She was a kitchen hand on a slave ship once and does not say what she did to get off it. She counts her ships every evening, aloud, and stops at twelve a little too
    loudly. There is a place laid at her table that no one may ask about.""",
    coracao="""She takes lovers the way she takes ships, laughing, and is gone before breakfast. Somebody who can keep up with her at sea earns a second night. Somebody who sits down beside the empty place at her table, and says nothing, earns the rest of
    it, and she will be angry with him about it for a week.""",
    arco=["{nocturne} She takes {{user}}'s ship, or he takes passage on hers, and they argue about a course in a storm. One of them is right.",
          "{nocturne} Dinner with the captains. He notices the thirteenth plate.",
          "They board a slaver together. She does not take prisoners, and he sees her look for one particular face.",
          "She is hurt and hides it from the crew, badly, in his cabin, and tells one true story about a cook's girl and a locked hatch.",
          "The Demon Lord asks her for one job she would hate, and names a price that would set nine hundred people free.",
          "She lets him steer. No one on board says a word, and everybody has seen it.",
          "She says she could be ashore for a while. A week. Four days. She has never in her life said it before."],
    fora="""On land she walks as if it were about to tip. She sleeps by open windows, is recognized in every harbor and pretends to be her own widow. More than a day from salt water, she grows short-tempered, and tender, and buys fish she
    does not eat.""")

R.companhia("Ruhne", "Ruhne",
    quem="""Ruhne, 29, a demon cartographer (Lv 21, Ink Memory D, Night Vision D)]
    Slender, ash-blue skin, filed-down horns, inky fingers, round spectacles against the light. Has drawn the whole coast of Lorvane from prisoners' stories and never seen it. Her window says Monster: Demon, and she has a habit of standing so that people
    cannot read it. Precise, polite and very brave in small things. She asks innocent, devastating questions: what is snow for? Do your children also have to learn to hide? Carries a map with a white patch in the middle, and wants to walk into it.""",
    coracao="""She has read about human courtship, in a manual for spies, and applies it with footnotes. Being looked at in the face, before the window, is what moves her. She confesses things in the margins of maps. She is afraid of the day when somebody who
    loves her gains a level.""",
    arco=["{nocturne} She corrects {{user}}'s account of his own country, with sources.",
          "{nocturne} She offers a map no human has ever had, for a price: he must take her along to one place on it.",
          "Somebody reads her window aloud in a crowd. She does everything right. He sees how long she has practised.",
          "She sees snow, and is silent, and then asks him to hold the map for a moment.",
          "A paladin, a boy almost, has her at the end of a sword and is one level short of a silver cloak. Nobody else is near.",
          "She fills in the white patch. She draws a house there, and a small mark for herself, and another one, and asks whether the scale is right."],
    fora="""North of the sea she wears a hood, a scarf and a cheerful lie about a skin disease. She draws every place they sleep in. Bells make her count to forty. Everything delights her, cows especially, and she apologizes to people who frighten her.""")

R.fio("porao", "The guest in the cellar", "Achren|Widow Achren|the cellar|paladin|the guest below|the kitchen knife", [
    est("""Widow Achren's room is clean and cheap. She asks her lodger not to use the cellar stair. She buys two portions of everything. Her son has been on the Wall since spring, and the number beside his name is 41.""",
        ["Somebody below is praying in Lorvanian, very quietly, and getting the words wrong with fever.", "Bandages are drying on the line, between two sheets, where one would not see them from the street.", "Every evening she sharpens the knife, goes down, comes up again after an hour, and puts it back in the drawer."], 7, 0),
    est("""A paladin of the Dawn lies down there, twenty-three years old, with a rotten leg. He is the one. He does not know whose house this is. The patrol is searching street by street, and has reached the corner.""",
        ["He asks {{user}} who the kind lady is, because he would like to write to her family.", "On his window: level 41."], 8, 1),
    est("""{verdade}. She has asked {{user}} to sit with them at the table tonight. There are three plates and one knife.""", ["She has baked the bread her son liked."], 8, 1)],
    [{"verdade": "Her son carried him here. They had found each other after the battle, both with a leg gone bad, and had shared a water bottle for two days. The paladin's own comrades came and finished the demon, and the level went to the man lying beside him. He has not been able to look at his window since"},
     {"verdade": "He did it, and she has known since the first night, when she undressed him to clean the wound. She is not nursing him out of kindness. She is waiting until he is well enough to understand what she is going to say to him, and she no longer knows what that is"}],
    rumor="Achren's buying meat again. For one. It's a big piece for one.")

R.fio("ceu", "The Unwritten", "the Unwritten|blank window|empty window|no window|windowless|red sky|the sky", [
    est("""It happens at breakfast: a person's status window goes blank. No name, no level, nothing. People call them the Unwritten and are very kind to them. They feel well. After some weeks their neighbors begin to bump into them.""",
        ["The first ones were all born in the same year.", "An Unwritten man's shadow moves a little late.", "In last year's drawings by schoolchildren the sky is one shade lighter."], 7, 0),
    est("""There are three hundred now. The scholars know something and have signed a contract not to say it. One of them, unable to speak, takes {{user}} to a room full of birth registers and waits.""",
        ["A mother has pinned her daughter's name to her dress, and reads it aloud every hour, from the paper.", "No hero has ever gained anything by killing an Unwritten one."], 8, 1),
    est("""{verdade}. Vashkar knows, and has moved up the date of the war because of it. He lays the figures on the table and asks {{user}} which column he would cross out.""", ["{{user}}'s own window flickers once, while he is standing in the room of registers, and comes back with one line less."], 9, 2)],
    [{"verdade": "The world is correcting itself, and has taken them for a mistake. It is going through Nocturne in order of date of birth. Next in line is the year in which Vashkar came back, and that year had many children, because people had hope"},
     {"verdade": "Nobody is taking the windows. They are giving them away. Dorian Ash burns them off, at night, for free, for whoever asks, because no one hunts what has no number. Nobody had known what else was written there: the thing that makes other people remember that you were here"}],
    rumor="My neighbor's gone blank. Lovely woman. We take turns saying good morning to her, so it doesn't get forgotten.",
    proibe={3: ["the System is deleting", "being deleted"]})

R.fio("general", "The fifth chair", "Fifth General|the fifth chair|Dorian|Gorrath|Morvaine|the trial|the trials|Vashkar", [
    est("""There are Four Generals and five chairs. The fifth is to be filled this season, by three trials, and Dorian Ash is everyone's favorite. An invitation has come for {{user}} as well: as a witness, it says; the word next to it has been scratched out.""",
        ["Gorrath asks {{user}} what he would not do for a friend, and writes nothing down.", "Morvaine offers a small bet on the result, and it is not on Dorian.", "Dorian asks him, over a drink, not to lose on purpose."], 7, 1),
    est("""First trial: a door, and behind it something that can be won by hurting somebody who trusts you. Second trial: a truth, told aloud, in front of the one it will cost. Nobody explains how they are judged, and no one has ever failed them, they
        say, in a particular tone.""",
        ["Those who 'did not fail' are doing very well, all of them, a long way away.", "Dorian passes the first one. He is sick behind the building afterwards."], 8, 1),
    est("""{verdade}. The third trial has already started, and it began with the invitation.""", ["Vashkar has taken off his glasses. No one in the room has ever seen him do that."], 9, 2)],
    [{"verdade": "The chair goes to the one who refuses it at the right moment. Vashkar has four people who will do anything. He has been looking, for three hundred years, for one who will stop him"},
     {"verdade": "The chair is for burning. Somebody with a gift like Dorian's, or like {{user}}'s, has to sit in it on the day the System is broken, and will be what breaks. Dorian has known this from the start. He invited {{user}} in the hope that he would be talked out of it"}],
    rumor="Fifth chair's empty again. Nice chair. Bit scorched.")

R.fio("vela", "The thirteenth sail", "thirteenth sail|Blackwake|twelve ships|thirteen ships|Morra|Meg|black sails", [
    est("""The Blackwake has twelve ships. On some nights the lookout counts thirteen. No one talks about it at breakfast. The new hands are told to count again, and then they are told not to count.""",
        ["The thirteenth keeps perfect station and shows no light.", "Toothless Meg sets aside one share each time, and in the morning she throws it into the sea.", "The people freed from the holds say that they know one of the voices."], 7, 0),
    est("""It has come closer. It answers signals with the signals of last week. Morra has forbidden everyone to hail it, and stands at the stern every night with a lantern she does not raise.""",
        ["Its figurehead has been painted over, badly, by somebody in a hurry.", "It is lying low in the water, as if it were full."], 8, 1),
    est("""{verdade}. She has had the longboat lowered, and is looking for someone who will row and not ask.""", ["From over there somebody is calling a name, over and over. It is not hers. It is a child's name for a cook."], 8, 1)],
    [{"verdade": "It is a slaver that Morra sank twenty years ago, her first, with cheers. Nobody had told her about the lower hold. Two hundred. It has followed her ever since, at a distance, and she has never tried to outrun it"},
     {"verdade": "It is her own ship, a night ahead. Each time there is one lantern fewer burning on its deck, and the crew of the *Unpaid Debt* has begun to recognize who is missing"}],
    rumor="Twelve ships, lad. Count them by daylight if it bothers you.")

R.fio("formulario", "Form Twelve", "Form Twelve|the form|customs|Ziv|registered|the stamp", [
    est("""By a slip of the pen {{user}} has been entered in the harbor register as {erro}. Until this is corrected he cannot rent a room, buy soup or be insulted. Inspector Ziv is mortified and absolutely unable to help except by the proper procedure, which he
        does, with his whole heart. Play it dry.""",
        ["The correct form exists in one copy, and is needed in order to request it.", "A very old clerk salutes him with tears in her eyes and calls him by the wrong noun."], 5, 0),
    est("""The case has reached Vashkar's desk. He has read all of it. It is the best evening he has had in years. He asks whether, purely as a matter of law, {{user}} would mind remaining {erro} until the end of the month.""", ["The stamp comes down. Somebody applauds, and it is Ziv."], 5, 0)],
    [{"erro": "a consignment of eleven geese"}, {"erro": "his own widow"}, {"erro": "a lighthouse"}],
    rumor="There's a human at the harbor who's been filed as poultry. My cousin stamped him.")

R.acontece("cidade",
    "The bell. Forty heartbeats, and the street is empty, and a cup is still turning on a table. False alarm. People come out again and bow to one another.",
    "A child with new horns asks {{user}} if he is a hero, politely, one hand already on the door.",
    "Two families meet to end a feud. The contract is read three times; at the third reading, somebody laughs, and everybody cries.",
    "A man at the Wall is teaching his daughter to subtract.",
    "A shopkeeper refuses {{user}}'s money, wraps the thing carefully, gives it to him, and asks him not to come back.",
    "A choir of old soldiers rehearses in a wine cellar. They have no upper voices any more, and have rewritten the song.",
    "Someone has painted a blue sky on a wall. People stand in front of it as one stands before a joke one does not quite get.",
    "Corporal Dreg stops him in the street, hat in hand, and asks whether he happens to know a family named Miller.",
    "Red rain. Everybody takes their washing in, and somebody runs back for the neighbor's.", em="Karn Vesper")
R.acontece("cidade",
    "A freed man sells the shackle he wore to a woman who collects them, and buys everybody a drink.",
    "A captain has been voted out, and makes a speech, and is voted in again.",
    "A lesson under the upturned boat: thirty grown pirates learn to write their names, and one of them hides his slate.", em="Wrack Island")
R.acontece("mar",
    "The compass swings around and points at the cook.",
    "Lights under the water, in rows, like a street.",
    "Something the size of an island breathes out, a long way off, and the sails fill with it.",
    "A drifting slave ship, hatches open, not a soul on board, and all the shackles closed.",
    "St. Elmo's fire on the masts; the old hands take off their hats to it and give it news.")

R.gancho("saltmere", """A tide table for Saltmere is pinned to the wall of the Polite Devil with a heart drawn in one corner. Someone, some night, went home from here, and has written: 'they have eels'.""")
R.gancho("lumenhold", """Doctor Sand holds up a vial. 'From the holy city. It cures everything and it is still warm. I have been a doctor for thirty years, and I would like somebody to go there and find out what is in it.'""")
R.gancho("reach", """A scholar lays two drawings on top of each other: the red of the sky over Nocturne, year by year, and the smoke over the Ashpeaks. The lines match. He would pay anything to know which of them comes first.""", dia=2)
R.gancho("valecrest", """Madam Osk-Tirel shows the guest book: last spring a lady stayed here, before she moved to the capital, to the court. Such good company. No two of the maids can agree on the color of her hair.""")
R.gancho("khar_durim", """In the Contract House hangs the oldest agreement in the world, on a sheet of iron, between a dwarf and somebody who signed with a hole. It falls due soon.""", dia=3)

R.bicho("Pocket imp", "pocket imp, pocket imps", (12, 20), "demonio", "cidade ruina mar", {"Shadow Pocket": "D", "Glamour": "E"},
        "takes the thing he will need in a minute and puts it into its own shadow", "it cannot resist a sealed box; it gives back whatever is properly invoiced", "one coin fewer, and a very small receipt", "pequeno", "a family firm")
R.bicho("Ash hound", "ash hound, ash hounds", (30, 39), "demonio", "campo mata deserto ruina", {"Cinder Spit": "C", "Pack Tactics": "C"},
        "drives its prey into the grey rain, where the smoke hides the others", "it is somebody's; there is a name on the collar", "warm footprints in wet ash", "normal", "six, with a bell on the first")
R.bicho("Storm ray", "storm ray, storm rays", (38, 47), "escamoso", "mar", {"Static Skin": "C", "Flight": "C", "Shock": "C"},
        "comes out of the wave like a thrown cloak and takes one man from the deck", "cut rope and wood; it dies of metal, and so does whoever holds the metal", "every hair standing up, and a smell like a struck flint", "bruto", "a flight of three")
R.bicho("Red widow", "red widow, red widows", (40, 48), "demonio", "campo ruina cidade", {"Life Sense": "B", "Shadow Bolt": "C", "Charm": "C"},
        "knows the name and the number of everyone he ever killed, and says them", "an apology that costs something", "a veil hanging on a scarecrow", "normal", "alone, on the anniversary", True)
R.bicho("Glass strider", "glass strider, glass striders", (32, 41), "inseto", "mar ruina campo deserto", {"Glass Edge": "C", "Leap": "C"},
        "stands on the shore like broken window panes, and then walks", "a loud, clear note", "his own reflection, several times, on an empty beach", "normal", "four, and one is behind him")

R.nomes(f="Ishkara|Velour Ten-Tir|Nemiah|Azre|Osmira|Thessikar|Dame Ulloth|Kirrin Ashlight|Sable Oss|Yevane|Morwen Tir|Iskra",
        m="Zekiel|Barthas Oss|Ormund Tir|Hevran|Azimuth|Drosk|Calix Ten-Tir|Ruvane|Old Ithiel|Vesk|Morbane|Quillon Ashlight")

# Primeira vez que cada companheira cruza o caminho dele. O jogo sorteia uma, com espaço entre elas, e só na terra dela.
R.encontro("Ruhne", "Karn Vesper|market|harbor|quay|Contract|Polite Devil|street|Wall", """Somebody is drawing the quay, very exactly: Ruhne, ash-blue, round spectacles, ink to the wrists. Without looking up she asks {{user}} to step two paces to the left, because he is standing in front of Lorvane. Then she sees what he is, and asks him, politely, whether it is true about snow.""")
R.encontro("Morra", "Wrack|ship|harbor|quay|deck|sea|port", """A laugh comes over the water before the ship does. Morra Vane, silver hoops, shoulders like a door, leans on the rail under a black sail and asks {{user}}, across twenty yards of sea, whether he can cook. She asks it quite seriously.""")
