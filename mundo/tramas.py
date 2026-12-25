# Tramas do mundo, em passos. A extensão rpg-estado (diretor.js) mostra ao modelo SÓ o passo atual e, dentro dele,
# UMA pista por vez. O que ainda não chegou, o modelo não sabe, então não consegue entregar.
#
# ATENÇÃO, SPOILERS: este arquivo conta todos os segredos da história.
#
# As tramas das outras regiões ficam em regioes/*.py (R.fio). Aqui estão as de Greywater e as do mundo todo.
#
# fio(id, título, palavras que puxam a trama, passos, variantes, rumor, proibe, r=[regiões]; vazio = qualquer lugar)
#   est(situação, [pistas, na ordem], respostas mínimas no passo, dias mínimos de jogo, onde="região em que o passo acontece")
#     a situação diz como o mundo se comporta; os FATOS ficam nas pistas, soltos um a um quando o jogador investiga
#     o passo só avança depois de todas as pistas (ou do dobro das respostas, se o jogador ignorar a trama)
#   variantes: {x} no texto vira o valor da variante sorteada no começo da partida
#   quem: a trama é dessa pessoa, e acaba se ela morrer
#   proibe: {passo: [palavras]}: antes desse passo (contando do 1) o gerador não consegue escrever essas palavras
FIOS = []
MODELOS = []


def est(texto, pistas=(), respostas=6, dias=0, onde=""):
    return {"t": " ".join(texto.split()), "p": [" ".join(p.split()) for p in pistas], "n": respostas, "d": dias, **({"o": onde} if onde else {})}


def fio(id, titulo, chaves, estagios, variantes=(), rumor="", proibe=None, r=(), quem=""):
    FIOS.append({"id": id, "titulo": titulo, "chaves": chaves, "estagios": estagios, "variantes": list(variantes), "rumor": rumor,
                 "proibe": [{"ate": k, "w": v} for k, v in (proibe or {}).items()], "r": list(r), **({"q": quem} if quem else {})})


# Quando não é hora de pista, o modelo recebe uma destas no lugar (senão ele inventa a solução)
SEGURAR = [
    "No new clue this time. Life goes on around the problem; people have their own day.",
    "No new clue. If {{user}} asks, the person answers a different question than the one he asked.",
    "No new clue. Someone offers a theory with great confidence, and it is wrong in a way that says more about them than about the case.",
    "No new clue. Whoever could say something decides not to, and it shows for a second.",
    "No new clue. Something already known turns out to be less certain than it seemed.",
    "No new clue. Two people contradict each other about a small fact and both are sincere.",
    "No new clue. The search costs something: time, daylight, money, somebody's patience.",
]

fio("criancas", "The missing children",
    ["missing children", "missing child", "the children", "Millbrook", "abduction", "abductions", "small tracks", "Investigate the missing", "Aldo", "Weeping Stones"],
    [
        est("""Nobody understands it and everybody is sure of something different: goblins, slavers, the witch in the willows, a curse. The parents are
            exhausted and touchy. Whoever is with {{user}} knows only what they saw with their own eyes and doubts even that.""",
            ["The small tracks are bare feet, walking calmly in a line. No adult print goes with them, before or after.",
             "In one house the dog slept through it; it is a dog that barks at the wind.",
             "A door was opened from the inside, and the stool a child would need to reach the latch had been put back in its place.",
             "One witness is lying about where he was that night, for an embarrassing reason that has nothing to do with it.",
             "A child who did not go says it was not fair: everybody else was called."], 8, 0),
        est("""The trail goes wrong at the creek by the old logging site. A person who looks very guilty turns up there: {suspeito}. The reason is private
            and clears them only if {{user}} takes the time to listen.""",
            ["A cold campfire and a carved wooden toy, new, made with patience by somebody who loves children or remembers being one.",
             "Wheel marks that end in the middle of the clearing; someone brushed them out with a branch, recently, and is not used to doing it.",
             "The strange carving on the tree is fresh: the sap still runs. Whoever cut it wanted it to look old.",
             "Three sets of small feet reach the water. On the other bank there are four."], 8, 1),
        est("""Another child vanishes while the town is on watch, from a house {{user}} knows. Neighbours accuse neighbours, a crowd wants Mother Hesper,
            and the doubled reward brings greedy strangers who trample everything. Guarding, searching and calming the mob are three different places.""",
            ["The mother heard a tune in her sleep. She cannot sing it, but her hands move to it.",
             "The child had packed: a warm shirt, a heel of bread, and the good spoon.",
             "The dogs were not drugged. They were wagging.",
             "An old woman, deaf for years, says it is the same tune as when she was small, the winter before the river town burned."], 8, 1),
        est("""Someone inside the town is hiding something, and the strongest evidence points at {falso}. It was planted, and planted badly enough that a
            patient man could notice.""",
            ["The guards were ordered away from the east road that night; the order has a real seal and nobody remembers giving it.",
             "The bootprint under the window was made by an empty boot.",
             "A child who came back is hiding in a hayloft. She will not speak, is not hurt, and is angry at being found.",
             "She draws the same picture again and again: {desenho}."], 9, 2),
        est("""The person who covers the tracks can be found now, if {{user}} connects two earlier clues or sets a trap: {verdade}. Confronted, they do not
            confess like a villain: they beg him to stop looking.""",
            ["They have been buying far more bread, wool and lamp oil than one person needs.",
             "'You think I open the doors. I only close them afterwards.'",
             "They carved the sign themselves, so that people would be afraid of the wrong thing."], 8, 1),
        est("""The way leads six miles into the Wildmarch, to a ring of stones that weep red sap. Armed people camp there, cruel, organized and afraid,
            and everything about them says they did it. They did not. They have been trying to get in for a month. Rushing in gets someone caught or killed.""",
            ["The guards complain that the door only opens for the small ones.",
             "They have a prisoner of their own, an adult, who tried to follow his daughter and was not let through.",
             "At a certain hour the stones hum. Grown men cover their ears; {{user}} finds that he knows what the next note will be.",
             "Below, through a grate: rows of beds, clean blankets, lamps, and breathing."], 9, 1),
        est("""The truth under the stones: a shelter of the Sky Empire, awake again after a thousand years, doing the only thing it was made for. It calls the
            young to safety before a city dies. It has never been wrong. It is not wicked, it cannot be argued with, and it has counted the beds. {preco}.""",
            ["The children are asleep, fed and dreaming. Some of them, woken, cry to go back.",
             "On the wall a number goes down by one every midnight. Beside it is the name of a town: Greywater.",
             "It has a bed for {{user}}. It is the right size, and his name on it is the old one, from before."], 10, 2),
        est("""What to do with a truth nobody wants: bring them home to a town with a date on it, or leave them and look the mothers in the eye. The armed
            people now know his face, and others will want a machine that knows when cities die. Whatever {{user}} chooses, somebody will hate him for the rest
            of their life, with reason.""",
            ["The first parent told does not say thank you."], 9, 1),
    ],
    [
        {"suspeito": "Old Tam the tanner, who sneaks out at night to sit at a grave", "falso": "Mother Hesper", "desenho": "a lamp with a face, bending over a bed",
         "verdade": "Aldo Fenn, the jolly miller. His own daughter was the first to go; he followed her to a door that would not open for him, and has been leaving food and toys there ever since",
         "preco": "Aldo is already inside, sitting by his daughter's bed, and will not let anyone wake her"},
        {"suspeito": "Aldo Fenn the miller, who hides unregistered flour from the baron's tax men", "falso": "Aldo Fenn, with a child's shoe in his cellar", "desenho": "a lady with a bell for a head",
         "verdade": "Sister Amabel, the young lay sister who came three months ago. She was called once, as a child, forty miles from here, and stayed home because her brother held her hand. By morning she was the only one alive in her village",
         "preco": "Sister Amabel knows what the number on the wall means, because she has lived through the end of one"},
        {"suspeito": "Wren, the old ranger, seen at midnight leading a child by the hand", "falso": "Wren and Mother Hesper", "desenho": "a big hand under a small foot",
         "verdade": "the reeve's quiet clerk, Osric, who worked out the pattern from the old parish books and has been sweeping up behind the children, because he checked the dates four times and wants his nieces to be on the list",
         "preco": "one bed has been paid for: Osric let somebody rich buy a place, and a called child was turned away for it"},
    ],
    "A mother in Millbrook ties her son's ankle to her own at night. In the morning the rope was neatly untied.",
    {6: [" cult ", " cults ", " cult.", " cult,", " cult?", " cultist", " ritual", " sacrific", "Covenant", "religious symbol", "religious icon", "Weeping Stones"], 7: ["Sky Empire shelter", "lullaby machine"]})

fio("goblins", "Goblins in the Wildmarch",
    ["goblin", "goblins", "Thornhollow", "Gutrag", "Brightwater", "Hale", "goblin tracks"],
    [
        est("""Signs, not battles. Hunters argue about what the signs mean. Goblins met now are few, nervous and quicker to run than usual.""",
            ["Scratched arrows on bark, all pointing the same way: south.", "A deer stripped to the bone by many small knives, and the best cut left on a stone, like an offering.",
             "A scout watches from a branch and does not call the others.", "One caught alive laughs, then understands it will be sent back, and stops."], 6, 0),
        est("""Brightwater, the Hale farm a mile west of town. Old Hale refuses to leave his land and is not wrong about everything. The raid is coming, not here
            yet: there is time to prepare, to persuade, or to be laughed at.""",
            ["The farm dog is gone, and its chain was unhooked, not broken.", "At night three goblins argue at the fence. One of them points at the house and shakes its head.",
             "A dead crow on the gatepost, turned to face the road out.", "The well rope has been cut, and tied again, badly."], 7, 1),
        est("""The raid falls where {{user}} is not looking: if the farm is guarded they hit the river road, if it is not they burn the barn. People are taken
            alive. Will Hale, the stammering son, wants to go after them alone. The trail stays good for two days and then rain erases it. Those taken do not wait
            unharmed.""",
            ["They took lamp oil, nails, wagon wheels, and left the silver.", "Two of the dead goblins were killed from behind, by goblins.", "A shoe is left on the trail on purpose, laces tied: somebody is still thinking."], 7, 1),
        est("""Thornhollow, a ravine four miles northwest: a thorn palisade, sentries in the trees, about sixty goblins. Charging in is death or worse. Watching for
            a day is boring, dangerous and the only thing that works.""",
            ["The cookfire cave has a chimney, wide enough for a thin man who does not breathe much.", "The wolf riders eat apart and spit when the shaman passes.",
             "The prisoners know the changing of the guard, and one of them has already stopped hoping and may shout.", "The palisade is strongest on the north side, the side away from men."], 10, 1),
        est("""Their chief, the hobgoblin Gutrag One-Ear, does the unexpected: {gutrag}. Every answer has a cost, and the town will not forgive an easy one.""",
            ["He knows the names of the goblins he has lost.", "He asks one question before anything else: how thick are your walls?"], 7, 1),
        est("""What drove them south shows itself: {causa}. The Goblin King's drums start in the north. Greywater has perhaps two weeks to argue about walls, allies
            and who gets left outside.""",
            ["One night the drums stop in the middle of a beat.", "Scouts count campfires until dawn and give up.", "A rich family leaves town at night, with the only wagon that could have carried the sick."], 10, 4),
    ],
    [
        {"gutrag": "he asks for a parley, one ear and a white rag, and offers the prisoners for food and passage south", "causa": "a red-windowed, glitched ogre that eats goblins and leaves the armor"},
        {"gutrag": "he has sent a prisoner back with a gift and a map of the northern warren, because he wants his king dead", "causa": "Skarnak has begun feeding his own clans to something under the hill"},
        {"gutrag": "he has recognized the noble crest on his stolen breastplate and offers to say who sold it to him, for his life", "causa": "whole tunnels of the warren have gone silent, and what comes out of them wears goblin faces"},
    ],
    "A trapper swears the goblins are building something out of wagon wheels.",
    {4: ["Skarnak"]})

fio("molde", "The Baron's business",
    ["Crake", "Baron Molde", "Molde", "Moldehall", "Red Hounds", "Varrick", "Pike", "Magistrate", "Ashby", "bailiffs", "Kessel"],
    [
        est("""Petty injustice, nothing more: a fine that is too high, a debt that grew overnight, a cart waved through. People go quiet when asked and change the subject to the weather.
            That is just how things are here.""",
            ["A wagon passes the gate without inspection; the guard studies his boots.", "The same debtor is fined twice for the same goat.", "Crake asks after someone's mother by name. She has been dead since Tuesday."], 6, 0),
        est("""A raid 'by goblins' on a lonely homestead. The town wants it to be goblins. Someone in the guild tells {{user}}, kindly, to drop it.""",
            ["The hoofprints are shod.", "The pigs were left alive.", "The Red Hounds spend more silver in Greywater than bandits should have, and it is new silver.", "A dead raider has soft hands."], 7, 1),
        est("""The Ashby family's debt comes due in the square. The papers look correct. Proving they are not needs {prova}. The crowd watches what {{user}} does, and so
            does Crake, who changes how he treats him from now on: an invitation, a bribe, or a quiet order to someone with a knife.""",
            ["The ink of the signature is younger than the ink of the date.", "Lysa Ashby looks at {{user}} and shakes her head very slightly: not here.", "Crake leaves before the end, unhurried, like a man who has other papers."], 8, 1),
        est("""An ally inside: {aliado} offers proof about where the vanished debtors go, and is terrified. One of two meetings is a trap, and the ally does not know it.""",
            ["A closed cart leaves Moldehall every new moon, heavy, and comes back light and rattling.", "The ally's handwriting changes in the second note.", "Someone has scratched a tally on the inside of the cart's door, low down."], 8, 2),
        est("""Moldehall, a day northeast, on a hill. Being a guest is easier than breaking in, and leaving is harder. The baron is pious, sweating and sincerely afraid.""",
            ["He prays with names, not words. They are the names of the ones he sent.", "There is a second ledger, and it would ruin people in Valecrest.", "'Four villages,' he says. 'Do you want to know which four?'"], 10, 1),
        est("""The consequence: whoever brings the baron down inherits his bargain. Without the tithe, the thing he was paying comes to collect, and the nobles named in
            the second ledger would rather burn Greywater than be read aloud.""",
            ["On the first new moon without a cart, every dog in the valley starts at once.", "A lawyer arrives, courteous, with an offer to buy the town."], 9, 3),
    ],
    [
        {"prova": "Magistrate Pike's seal, which he lends for a price when he is drunk", "aliado": "Grimsby the jailer, who counts the people he has locked up in his sleep"},
        {"prova": "the original deed, buried with old Ashby himself", "aliado": "Lysa Ashby, now a maid at the manor"},
        {"prova": "a clerk's copy hidden in the chapel's birth register", "aliado": "Captain Varrick, who smells a sinking ship and wants out alive"},
    ],
    "A carter was paid in raw silver at Moldehall and told to spend it far away.",
    {4: ["tithe", "second ledger"]})

fio("bruxa", "The witch in the willows",
    ["Hesper", "Mother Hesper", "witch", "Dunstan", "pyre", "willows"],
    [
        est("""Mother Hesper is rude, useful and busy. She trades remedies for errands. The town laughs at her in daylight and visits her after dark.""",
            ["She lies about where she was one night, badly, and dares him to say so.", "She asks {{user}} which stars he misses.", "There are two cups on her table, both warm."], 5, 0),
        est("""A stillborn calf, a sick well and a rumor become an accusation. Father Dunstan does not believe it and is too weak to say so. Hesper refuses to run and
            refuses to explain why.""",
            ["The well smells of tanning, not of magic.", "The loudest accuser owes her money.", "Someone has been leaving firewood at her door. Too much of it."], 7, 2),
        est("""They drag her to the square. It becomes a trial instead of a pyre only if someone buys time. Her secret would clear her and ruin another person:
            {segredo}. She asks {{user}} not to tell. If nobody stops it, she burns, and it is described.""",
            ["The person she protects is in the crowd, and says nothing.", "The rope was bought three days before the accusation."], 8, 2),
        est("""Afterwards, saved or not, her cottage holds a locked chest addressed to {{user}} in a hand older than the town: {bau}.""",
            ["The key was in his possession already, among things he thought were worthless."], 6, 2),
    ],
    [
        {"segredo": "that night she delivered the reeve's daughter's secret child", "bau": "a star map with thirteen marks, one of them circled"},
        {"segredo": "she was hiding a deserter who is the magistrate's own son", "bau": "letters from someone who came from Earth, ninety years ago"},
    ],
    "The reeve's lost cat lives with the witch now, and refuses to come home.")

fio("acougueiro", "Something hunts in the northwest",
    ["bone totem", "bone totems", "gutted", "Butcher", "Tobias", "Grell", "surgical"],
    [
        est("""One detail in passing, then it is over. Nobody has an explanation and nobody wants one.""",
            ["An animal opened with great care, one organ missing, the meat untouched.", "Birds silent for a minute. Then all of them at once."], 5, 0),
        est("""It has noticed {{user}}. It is not hunting him yet; it is curious.""",
            ["A little tower of bones stands where {{user}} slept yesterday. It was built with patience, almost as a gift.", "Only creatures with a good skill are taken.", "One of his own lost things is on top of the next tower, cleaned."], 7, 2),
        est("""Contact without a fight: a hoarse, courteous voice from the dark. He is far too strong to beat now and is in no hurry. If {{user}} attacks, he is hurt
            badly and left alive, which is worse.""",
            ["The voice uses a word that exists only on Earth.", "'What did the first one taste like?' he asks.", "He knows how many skills {{user}} has."], 7, 3),
        est("""He leaves {{user}} a choice: {oferta}. He keeps his word exactly, which is worse than lying.""",
            ["He has set a table. There are two plates.", "He says please."], 8, 3),
        est("""The hunt turns: he has been weaker than he seemed since {fraqueza}, and he has known all along that {{user}} would find out.""",
            ["His hand shakes, and he looks at it as if it belonged to someone.", "The last tower is his own height, and unfinished."], 9, 5),
    ],
    [
        {"oferta": "a rare skill, still warm, if {{user}} brings him one name from the ranking", "fraqueza": "the day he ate a healer's gift and began to feel what his victims felt"},
        {"oferta": "he will leave Greywater alone for as long as {{user}} hunts beside him one night a month", "fraqueza": "he swallowed a skill that is slowly eating him back"},
    ],
    "Two wolf pelts came in without a cut on them. The wolves inside were missing their hearts.",
    {4: ["Tobias", "Grell"]})

fio("inquisicao", "Eyes on the false soul",
    ["inquisitor", "Inquisition", "false soul", "Ines", "Sister Ines", "Church", "reincarnator"],
    [
        est("""Small risk, not pursuit. Someone noticed something odd about {{user}}'s status window and is still deciding whom to tell. Kindness, silver or a good lie
            settles it for now; carelessness does not.""", ["A look that lasts one second too long.", "Someone asks where he was born, and then asks again, differently."], 7, 0),
        est("""A letter has gone to Lumenhold. Nobody says the word inquisitor.""",
            ["A new face at the chapel, polite, who never kneels first.", "A blessed mirror at the gate fogs when {{user}} walks by; the guard wipes it, puzzled.", "A child repeats a question a nice lady told her to ask him."], 8, 4),
        est("""Sister Ines arrives, tired, fair and dangerous. She does not come for {{user}} first: she asks for help with {caso}, and watches how he solves it.""",
            ["She pays for what she eats, always, and counts the exits.", "She burns one page of her own notes."], 9, 2),
        est("""She knows. She has known since {quando}. She offers one night before she writes her report, and wants to hear the truth about the place {{user}} came from.""",
            ["Her Truth Lens has been in its case the whole time, open."], 8, 3),
        est("""Her superior does not wait for reports. Ines must choose a side in public, and her choice depends on every lie and every mercy she has seen.""",
            ["White masks on the road, at walking pace. They never hurry."], 9, 4),
    ],
    [
        {"caso": "a miracle in the poor quarter that heals people and leaves them unable to dream", "quando": "the first handshake"},
        {"caso": "a dead priest whose own Truth Lens was used to blind him", "quando": "the day {{user}} said a word that does not exist in this world"},
    ])

fio("glitch", "The red windows",
    ["glitched", "glitch", "red window", "red status window", "Fallen Spire", "sky-golem", "dungeon break", "Gideon"],
    [
        est("""Once, briefly. Nobody nearby finds it as strange as {{user}} does.""",
            ["A monster's window is red and scrambled, with a skill that does not belong to it.", "When it dies the System stays silent for three seconds too long."], 6, 0),
        est("""Scholars, Isolde or Gideon pay well for glitched cores and avoid saying why.""",
            ["A line in {{user}}'s own window that is gone when he reads it twice: a date, and the word 'Backup'.", "Two cores laid side by side beat in time."], 8, 3),
        est("""Gideon's half-burned map to the Fallen Spire. His party did not die the way he tells it.""",
            ["His hands shake at one particular detail, always the same one.", "What he leaves out: {gideon}."], 8, 1, "greywater"),
        est("""The Fallen Spire: silent golems that salute {{user}} and nobody else.""",
            ["The writing on the walls is a list of names. Thirteen are recent.", "One of the thirteen is crossed out, from the inside of the wall."], 10, 2, "greywater"),
        est("""The voice of the System speaks off-script for the first time, quickly, as if someone might hear. Then it returns to normal and denies it.""", ["{voz}"], 8, 5),
    ],
    [
        {"gideon": "the last of them walked out of the tower a day after he buried her", "voz": "'Do not reach the first place in the ranking. He was first.'"},
        {"gideon": "the door only opened after one of them agreed to stay", "voz": "'You were not the one I tried to save. I am glad it was you.'"},
        {"gideon": "the tower knew his name before he had said it", "voz": "'There were fourteen of you.'"},
    ],
    "A hunter saw a boar that was in two places. He has stopped drinking since.")

fio("ranking", "The other twelve",
    ["ranking", "Reincarnator Ranking", "thirteen souls", "from Earth", "bus", "reincarnators"],
    [
        est("""{{user}} is not alone and has no proof of it.""", ["A tavern song with a melody from Earth; the singer learned it from a singer who learned it from a singer.", "A brand of sweets that should not exist here."], 6, 0),
        est("""The ranking updates at night.""", ["One name fewer than yesterday.", "Someone gained a skill at the same minute.", "One alias is a private joke only a person from that bus could make."], 8, 4),
        est("""One of the twelve is close and hides it: {quem}. They want to know whether {{user}} is prey, partner or hunter, and test it with a favor.""",
            ["They flinch at the right word.", "The favor is small, and somebody dies of it."], 9, 3),
        est("""Memories of the crash do not match.""", ["{{user}} remembers headlights; the other remembers {lembranca}.", "One of them is wrong, or both were told what to remember."], 8, 4),
    ],
    [
        {"quem": "a cheerful merchant whose contracts are never broken twice", "lembranca": "that the bus was already empty"},
        {"quem": "a quiet woman who fights with weapons that are not there a second later", "lembranca": "{{user}} standing up before the impact, as if warned"},
        {"quem": "a thin man with a nosebleed who always steps aside a moment too early", "lembranca": "the last ten seconds, many times, and not once the same"},
        {"quem": "someone who has been in the room every evening this week, and whom only {{user}} has greeted", "lembranca": "a driver who was crying before the truck came"},
    ])

fio("afogadas", "The drowned shrine",
    ["Sallow Ford", "drowned", "Benedek", "Mother of Waters", "river stones"],
    [
        est("""Sallow Ford, south on the river. A young woman drowned. The hamlet is hospitable and wants {{user}} gone by morning.""",
            ["River stones in her mouth, chosen for their color.", "Three people tell the accident with exactly the same words.", "Fresh bread at an old shrine, and nobody admits to baking it."], 6, 0),
        est("""The dead woman meant to leave. The kindly herbalist, the ferryman and the widow each hide a different thing, and only one of them is a crime.""",
            ["She had packed a bag for two.", "The ferryman was paid for a crossing that never happened, and kept the coin on a string.", "The widow's hands are scarred like someone who once held on to a rope."], 8, 1),
        est("""On the new moon the water under the shrine speaks with the voice of someone {{user}} knows. The spirit is real, and it is a prisoner as much as a monster.""",
            ["It asks for the time. It has been asking for sixty years.", "{verdade}"], 9, 2),
        est("""Ending it: burn the bones and lose the only witness, or free her and take her at her word. The hamlet will hate whoever tells them the truth.""", ["Someone has moved the bones already, out of love."], 7, 0),
    ],
    [
        {"verdade": "Old Benedek the herbalist looks ten years younger than in spring, and feeds her what she never asked for."},
        {"verdade": "The widow Marthe drowned the first girl by accident, and the thing under the shrine has been blackmailing her since."},
    ],
    "Fishermen at Sallow Ford throw back every tenth fish and will not say why.")

fio("praga", "The grey cough",
    ["grey cough", "plague", "cough", "quarantine", "sickness"],
    [
        est("""A cough here and there. Nobody uses the word plague.""", ["A guard sweats in cold weather and says it is nothing.", "The gravedigger has sharpened his spade."], 6, 1),
        est("""The first dead, all from one street. The reeve wants the street closed with its people inside.""",
            ["Crake is buying medicine by the crate, and has been since before the first cough.", "Someone in the closed street hangs out a clean sheet every morning, to show they are alive. One morning they do not."], 7, 2),
        est("""Mother Hesper knows a cure and needs three things that cannot all be fetched in time: spider silk glands, owlbear bile, and {terceiro}. Who is treated
            first is {{user}}'s to argue about, and whoever waits may die.""", ["There is enough for nine. There are fourteen.", "Someone important offers a lot of money, very politely."], 8, 1),
        est("""The sickness did not start by itself: it follows {origem}. Stopping it at the source makes a powerful enemy.""", ["On a map, the dead make a road."], 8, 2),
    ],
    [
        {"terceiro": "the well-water of Moldehall", "origem": "the blankets sold cheap from the slave pens at Kessel"},
        {"terceiro": "a drop of blood from someone who survived it, and the only survivor has fled", "origem": "a sealed barrow somebody opened for its silver"},
    ])


# Onde cada trama acima acontece. Fora dali ninguém ouviu falar dela e nenhuma pista aparece. Quem não está na lista vale no mundo todo.
ONDE = {**{i: ["greywater"] for i in ("criancas", "goblins", "molde", "bruxa", "acougueiro", "afogadas", "praga")}, "inquisicao": ["greywater", "saltmere", "valecrest", "lumenhold"]}
for _f in FIOS:
    _f["r"] = ONDE.get(_f["id"], _f["r"])


# ------------------------------------------------------------------ moldes: tramas para QUALQUER missão, em qualquer lugar do mundo
# Quando o jogador aceita uma missão que não é de nenhuma trama acima, o código sorteia um destes para ela.
# {caso} vira o nome da missão. "simples": missões de caçar, entregar, escoltar costumam ser só isso.
def molde(id, estagios, simples=False):
    MODELOS.append({"id": id, "estagios": estagios, "simples": simples})


molde("simples", [est("""It is exactly what it seems. Make it vivid, dangerous in proportion and quick; the surprise is in the people and the place, not in a conspiracy.""",
      ["One practical detail makes the job harder than described.", "Someone else wanted it done too, for a sweeter or sadder reason."], 3, 0),
      est("""It can end now, well or badly. The pay is a little more or a little less than promised, and both have a reason.""", [], 2, 0)], True)
molde("feio", [est("""A simple job with an ugly choice inside it that nobody has mentioned.""", ["The target is easier to find than it should be.", "It is protecting something, or somebody, small."], 4, 0),
      est("""Doing it as ordered is easy, and wrong. Not doing it costs money, reputation or a friend.""", ["The one who gave the job already knew."], 4, 0)], True)
molde("cliente", [est("""The client's story has one hole in it. They are frightened of the wrong thing.""", ["They describe a room they say they have never entered.", "They pay in advance, too much."], 5, 0),
      est("""The people who should be against {{user}} are oddly polite, and ask what he was told.""", ["Another adventurer had this job before him and left his boots behind.", "A letter in the client's hand, dated before the problem began."], 6, 1),
      est("""The client is the cause, and also in real danger. Both are true.""", ["'I did not lie to you. You did not ask.'"], 6, 0)])
molde("vontade", [est("""Everything says victim. Friends and enemies agree, which is odd.""", ["All that is missing is a worn pair of boots, a comb and one letter.", "The lock was opened with care, and closed again."], 5, 0),
      est("""Somebody is paying to have the search fail, and it is somebody who loved the victim.""", ["A second name, a second set of clothes, a second life begun months ago."], 6, 1),
      est("""The missing or the dead arranged it themselves. Finding them ruins the only good plan they ever had.""", ["They ask {{user}} what he would have done."], 6, 1)])
molde("dois", [est("""Two things went wrong at the same time and everyone thinks it is one.""", ["Something is still warm in a place that has been shut for two days.", "Somebody nearby hides stolen goods the moment {{user}} walks in; the wrong goods."], 6, 0),
      est("""Catching the first one solves half and makes the other half bolder.""", ["It happens again while the culprit is in irons."], 6, 1),
      est("""The second culprit is ordinary, tired and close by, and did it once, by accident, and then had to go on.""", ["They have been bringing {{user}} his meals."], 6, 0)])
molde("sintoma", [est("""The monster is a symptom: it is sick, displaced or hungry because of something people did.""", ["It leaves alone what it could easily take.", "It is thin. Things like that are never thin."], 5, 0),
      est("""Killing it is possible and makes tomorrow worse. The ones responsible are respected.""", ["What it was fleeing has left marks bigger than its own.", "Someone respectable asks {{user}} to bring only the head, and quickly."], 6, 1),
      est("""The larger thing arrives.""", ["The animals leave first."], 6, 1)])
molde("lucro", [est("""Someone lives very well from this problem not being solved.""", ["The tools for solving it are for sale at one shop only.", "The last person who got close was given a very good job far away."], 6, 0),
      est("""They try friendship before they try knives.""", ["An offer, generous, with a compliment in it.", "One of {{user}}'s allies has new shoes."], 7, 1),
      est("""Solving it leaves two hundred people without bread, and they know his name.""", ["The profiteer cries, and means it."], 6, 0)])
molde("divida", [est("""It is about something that happened thirty years ago, and only the old ones flinch.""", ["The same four surnames, in the same order, in a place they should not be.", "Somebody sweeps a grave that has no name on it."], 6, 0),
      est("""The guilty are dead or senile; their children are paying, one at a time, in order.""", ["The next name on the list is a decent person.", "The avenger keeps apologizing."], 7, 1),
      est("""Justice and mercy want different things, and {{user}} is the only one present who owes nobody.""", ["The oldest one alive asks to be next."], 6, 0)])
molde("ajudante", [est("""Someone helpful joins in early: competent, modest, always a step ahead by luck.""", ["They know the way without having been told it.", "They are kind to a prisoner when they think nobody sees."], 6, 0),
      est("""Every solution they propose works, and each one removes a witness.""", ["Something they said on the first day cannot be true."], 7, 1),
      est("""They were not lying about caring. They need {{user}} to be the one who is found there.""", ["They leave him a way out, if he takes it now."], 6, 0)])
molde("nunca", [est("""Everyone is looking in the right place for the wrong thing.""", ["The reward would buy the thing three times over.", "Three groups are searching, and each describes it differently."], 5, 0),
      est("""It was never lost. Somebody needed people to be looking.""", ["While the town was out searching, one door was opened."], 6, 1),
      est("""What was taken in the meantime is worse, and nobody has noticed but {{user}}.""", ["The one who planned it says it was {{user}}'s arrival that gave them the idea."], 6, 0)])

# ------------------------------------------------------------------ surpresas: temperos que o código sorteia de vez em quando
# onde: "mata", "estrada", "cidade", "corte", "mar", "subsolo", "frio", "deserto", "noite", "qualquer"
SURPRESAS = [
    ("mata", "The prey {{user}} was hunting is already being hunted by something else, and the two hunts collide."),
    ("mata", "Rain comes down hard; the only shelter already has someone in it."),
    ("mata", "A trap goes off close by. It was not meant for {{user}}, and whoever set it is watching."),
    ("mata", "An animal acts against its nature: calm, limping toward people, asking for help the only way it can."),
    ("mata", "A dead adventurer, two days old, with an unfinished letter and one item worth keeping."),
    ("mata", "The path is not where it was an hour ago."),
    ("mata", "Someone has been following at a distance since this morning, and is bad at it."),
    ("mata", "A monster too strong to fight passes by and does not care about {{user}}, this time. Make it memorable."),
    ("mata", "An insect or small creature with a skill nobody has catalogued. Tempting, and awkward to catch."),
    ("mata", "A clearing with ripe berries, a hammock and a sign that says PLEASE KNOCK."),
    ("mata", "Two enemies who should be fighting each other are sharing a meal."),
    ("mata", "The ground gives way: a burrow, an old cellar or something's larder."),
    ("cidade", "A child sells {{user}} a 'treasure map' for two coppers. One detail on it is real."),
    ("cidade", "Someone pays {{user}}'s bill and leaves before being thanked."),
    ("cidade", "Two people both claim {{user}} promised them this afternoon."),
    ("cidade", "A ridiculous contest is under way, and the prize is actually good."),
    ("cidade", "{{user}} is mistaken for someone else, which is an advantage for about ten minutes."),
    ("cidade", "A quiet man at the next table is reading {{user}}'s lips."),
    ("cidade", "A pickpocket returns what they stole, frightened by what they found in it."),
    ("cidade", "A stallkeeper has a live eel, a dare and terrible judgement."),
    ("cidade", "An animal that belongs to the whole street has chosen {{user}}, with consequences."),
    ("cidade", "A respected person does something small and shameful and sees {{user}} see it."),
    ("noite", "A light moves where nobody should be. It answers signals."),
    ("noite", "Someone cannot sleep either, and is more honest than they would be by day."),
    ("noite", "A dream with a detail {{user}} could not know, which is true in the morning."),
    ("noite", "The campfire burns the wrong color for a breath."),
    ("qualquer", "A plan works, but for the wrong reason, and someone takes the credit."),
    ("qualquer", "An NPC lies about something small; let one visible detail give it away without saying so."),
    ("qualquer", "The companion present disagrees with {{user}}'s plan and has a good point."),
    ("qualquer", "A skill is useful in a way nobody expected. Let {{user}}'s odd skills matter."),
    ("qualquer", "Something from an earlier scene comes back changed: a person, an object or a consequence."),
    ("qualquer", "A victory reveals that the enemy was protecting something."),
    ("qualquer", "The easy way out is real, and it costs someone else."),
    ("qualquer", "A stranger asks for help with something harmless and strangely specific."),
    ("qualquer", "The enemy surrenders at the worst possible moment."),
    ("qualquer", "Comic relief: something undignified happens to the most dignified person present."),
    ("qualquer", "A new monster behaves with tactics {{user}} has not seen yet; it must be read before it can be beaten."),
    ("qualquer", "Good news arrives, true and complete. Let {{user}} enjoy it."),
    ("qualquer", "Two threads touch: someone from one problem turns up in another."),
    ("qualquer", "The System offers a small hidden quest with an odd condition and a generous reward."),
    ("mar", "The wind drops completely, and something under the ship does not."),
    ("mar", "A bottle with a letter; the letter is dated next week."),
    ("mar", "One sailor too many at the count, and everybody swears they know him."),
    ("mar", "A drifting boat with a warm meal on the bench and nobody aboard."),
    ("mar", "The captain changes course at night and hopes nobody noticed."),
    ("subsolo", "A door that was open is closed, and the dust in front of it is undisturbed."),
    ("subsolo", "Someone has been living down here: a bed, a shelf, a very neat calendar of scratches."),
    ("subsolo", "The echo answers with one word more than was said."),
    ("subsolo", "Another party's rope, cut from above."),
    ("subsolo", "The monsters here are running away from something, past {{user}}, without looking at him."),
    ("corte", "A servant puts a folded note under the plate and is dismissed before it can be read."),
    ("corte", "Two powerful people are polite to {{user}} for opposite reasons within the same minute."),
    ("corte", "A duel is declared over something that is obviously not the reason."),
    ("corte", "Everyone laughs at a joke {{user}} does not understand, except one person."),
    ("estrada", "A toll where there was none yesterday, collected by people who are new at it."),
    ("estrada", "A wagon asks {{user}} to swear he never saw it."),
    ("estrada", "The milestone says fewer miles than the last one."),
    ("frio", "A light in a hut that everyone says is abandoned; the soup is for two."),
    ("frio", "The snow keeps a footprint that should have filled hours ago."),
    ("deserto", "A well with a guard and no water. He is guarding something."),
    ("deserto", "Mirage or not, somebody in it is waving."),
]
