# Os que vieram antes: gente da Terra que morreu em outros acidentes, anos antes dos treze, e teve tempo de virar alguém.
#
# ATENÇÃO, SPOILERS: este arquivo conta quem são, o que fizeram e o que escondem.
#
# Cada um mora numa região e só entra em cena lá; a trama dele espera o jogador chegar, no dia 5 ou no 500. No resto do mundo só se ouve falar: as
# notícias contam o costume dele (o cavaleiro salvou outra aldeia), nunca um passo da trama. Para cada um:
#   R.gente(...)     o que o povo sabe (nunca a verdade)
#   segredo(...)     quem ele é; o modelo só recebe quando a trama chega ao passo 1
#   trama(...)       três passos; o último tem duas verdades possíveis, sorteadas por campanha. Se ele morre, a trama para
#   notícias         de="região", quem="nome": param se ele morrer; morto=True: só correm alguns dias depois que ele morreu
# A Unique Skill de cada um está em singulares.py, e a ficha de luta em bestiario.py.
#
# As levas: a Balsa (há 41 anos, nove pessoas, quatro vivas: Solheim, Haas, Dagny, Casper); o Túnel (há 16 anos, onze pessoas, oito vivas: Hallard, Reck,
# Benno, Gil, Ursula, Amos, Teodora, Stroud); o Teatro (há 160 anos: só Averill). O Ashen Knight é de uma leva de 300 anos atrás.
import tramas
from tramas import est
from . import REGIOES, noticia, limpa, lista

estradas, valecrest, saltmere, lumenhold = REGIOES["estradas"], REGIOES["valecrest"], REGIOES["saltmere"], REGIOES["lumenhold"]
greenveil, khar_durim, steppes, nocturne, reach, greywater = (REGIOES[x] for x in ("greenveil", "khar_durim", "steppes", "nocturne", "reach", "greywater"))


def publico(R, nome, texto, chaves, tambem=()):
    R.gente(nome, texto, chaves)
    if tambem: R.entradas[-1]["tambem"] = list(tambem)


def segredo(R, nome, texto, chaves, depois, tambem=()):
    R.segredo(nome, texto, chaves, depois=(depois, 1))
    if tambem: R.entradas[-1]["tambem"] = list(tambem)


def trama(R, quem, id, titulo, chaves, passos, verdades, rumor, proibe=None, tambem=()):
    tramas.fio(id, titulo, lista(chaves), passos, [{"verdade": limpa(v)} for v in verdades], limpa(rumor), proibe, r=[R.id, *tambem], quem=quem)


# ================================================================ o Cavaleiro
publico(estradas, "Ser Owain Hallard", """The Good Knight of the Marches, 39, Lv 57: fair beard, dented silver armor that he will not have mended, a laugh that fills a yard. Where beasts fall upon a village he is there within the hour. Eleven towns have put up his statue. He takes no
    pay, only a gift, if they insist, and remembers the names of the dead. Children know what his horse is called: Bramble.""", "Hallard|Owain|Good Knight", ["valecrest"])
segredo(estradas, "The Good Knight", """Owen Hallard, 39, reincarnator of the Tunnel (Lv 57, Unique Skill Dinner Bell EX), secret. On Earth he sold house alarms from door to door, and sold most in the week after a burglary. He rings, without a sound, and whatever is hungry for miles around comes to where he wants it. He picks the village,
    waits on a hill until it is bad enough, and rides down. He weeps at the graves, and means it. To him it is advertising, and the dead are a number that he keeps low. He is lonely, and would like to be found out by somebody who understands.""",
    "Hallard|Owain|Owen Hallard|Good Knight", "cavaleiro", ["valecrest"])
trama(estradas, "Owain Hallard", "cavaleiro", "The Good Knight", "Good Knight|Hallard|Ser Owain|the Knight's statue|Bramble", [
    est("""The Good Knight has just saved another village. There is a feast; the dead lie under clean sheets, and he drinks to each of them by name, with wet eyes. He is warm, tired and funny, and has already asked what {{user}} is called.""",
        ["The beasts were starving. They had come past two fatter villages to get here.", "This village voted in spring not to pay into the Knight's road fund.", "His horse was saddled before the horn blew. The stable boy says so, proudly."], 7, 0),
    est("""He has taken a liking to {{user}} and wants him at his side: two heroes make a better story than one. He always camps on a hill, with a view. He asks, lightly, which of the next three villages has been unkind to him.""",
        ["The villages on his map are marked with sums, and some of the sums with a tick.", "An old woman spits in front of him. He is charming to her, and later writes something down.", "At night every dog for a mile around sits up at the same moment and looks toward his tent. Nobody has heard anything."], 8, 2),
    est("""{verdade}. Tomorrow there is a feast in his honor, and the whole valley will be indoors, together, with the children.""", ["'What do you think they would do,' he asks, 'if they had nobody to be grateful to?'"], 9, 1)],
    ["""He rings and they come. The first time he did not know it, saved nobody, and was thanked all the same, and that is what he never got over. It cannot be proved, and eleven towns would hang whoever says it aloud""",
     """He would like to stop, and cannot. What he has called for sixteen years no longer goes home: it follows him, a day behind, and there are hundreds now. Every few weeks he has to give them a village, or they will choose one by themselves. If he dies, they are nobody's"""],
    "Wolves in the barn, roof on fire, and there he was on the hill with the sun behind him. Sun was going down on the other side, mind. Lovely man.",
    {3: ["calls the beasts", "called the beasts", "lured them"]}, ["valecrest"])
noticia(4, "Ser Owain Hallard, the Good Knight, has saved Cobbler's Ford from a pack of trolls. Nineteen dead, two hundred alive. They are putting up a statue.", "estradas", quem="Owain Hallard")
noticia(13, "The Good Knight again, at Upper Marl: wyverns, this time. He was there within the hour. He always is.", "estradas", quem="Owain Hallard")
noticia(26, "The people of Nether Tolling voted against a statue of the Good Knight, on grounds of cost. On Thursday there were ogres. Now there is a statue.", "estradas", quem="Owain Hallard")
noticia(44, "Two of the king's heirs are quarreling over which of them may give the Good Knight a castle.", "valecrest", quem="Owain Hallard")
noticia(5, "The Good Knight is dead. Eleven towns are in black, and in each of them somebody has begun, quietly, to count the nights.", "estradas", quem="Owain Hallard", morto=True)

# ================================================================ o da conta
estradas.segredo("The numbers in chalk, as far as anybody knows", """Now and then a farm, a mill or a hamlet by the road is found with everybody in it dead: quickly, tidily, nothing stolen, the animals fed. On the door are two numbers in chalk, a first and a last, and the next door, weeks later, goes on from there. They have passed four thousand. The Guild offers 200
    gold and no longer sends anybody below A rank.""", "numbers in chalk|chalk numbers|numbers on the door|the chalk man")
segredo(estradas, "The one who counts", """Jonah Reck, 35, reincarnator of the Tunnel (Lv 81, Unique Skill Headcount EX); he gives his name if asked. He was nineteen, and very good at games. Each person he kills leaves him a little stronger, for good, and he saw no reason to stop. Pale, polite, soft shoes, wax in his ears against the noise, a piece of chalk on a string. People are
    points to him. Only others from Earth are players, and he is so glad to meet one that he can talk the whole night. He is bored. He is far beyond {{user}}: to meet him is something to survive.""",
    "Jonah|Jonah Reck|Reck|the chalk man", "giz")
trama(estradas, "Jonah Reck", "giz", "The numbers in chalk", "chalk numbers|numbers in chalk|numbers on the door|the chalk man|Jonah Reck", [
    est("""A farm by the road, its lamp lit, the animals fed, the table laid for nine, and no answer. Nine people lie where they stood. On the door, in neat chalk, there are two numbers.""",
        ["The last number less the first, and one more, is how many there were. Somebody hid in the bread oven and has not been counted.", "The soup has been taken off the fire, so that it should not burn.", "At the last place, forty miles back, the numbers ended exactly one lower."], 6, 1),
    est("""A pleasant young man shares {{user}}'s fire. He takes wax out of his ears to listen. He asks nobody else there anything, not even their names. He talks of 'levels' and 'the early game', drops one word from Earth, and watches, and his whole face lights up.""",
        ["He knows how many people are asleep in the wagons, without looking.", "'You are under-leveled for this road,' he says, kindly. 'I would go round by the river.'", "There is chalk on his fingers."], 7, 3),
    est("""{verdade}. He has the whole night. He has not had a conversation in eleven years.""", ["'Don't mind them,' he says of the people in the wagons. 'There are always more.' He waits for {{user}} to laugh."], 9, 2)],
    ["""He is certain that none of this is real: that he is lying in a hospital bed, that somebody has put a game on for him, and that it will end at the last number. He has worked it out to be ten thousand. Nobody has ever been able to prove him wrong, and he has begged several of them to""",
     """He knows that they are real. He has known since the second winter. If he stops, he will have to think about the first four thousand, and so he counts. He is looking for somebody who will be strong enough one day, and comes by from time to time to see how {{user}} is getting on"""],
    "'Four thousand one hundred and six to fourteen,' it said. In chalk. My cousin had only come with the milk.",
    {2: ["Jonah Reck", "serial"]})
noticia(6, "A mill on the East Track does not answer. Somebody has written on the door in chalk: 4,115 to 4,125.", "estradas", quem="Jonah Reck")
noticia(17, "Chalk again, on the door of a hall where there had been a wedding. The last number is 4,168. People have begun to sleep in barns, and not to say how many they are.", "estradas", quem="Jonah Reck")
noticia(33, "An A-rank party went out after the chalk man, five of the best. The Guild has been sent the door of the inn where they slept. It ends in 4,240.", "estradas", quem="Jonah Reck")
noticia(52, "In some villages people wash the chalk off their doors every evening, though there is none.", "estradas", quem="Jonah Reck")
noticia(5, "No new number has been found for a month. A schoolmaster on the East Track has gone back to using the blackboard.", "estradas", quem="Jonah Reck", morto=True)

# ================================================================ a da janela acesa
publico(estradas, "Dagny Holm of the Lit Window", """She keeps the Lit Window, a low timber inn on the East Track, a day from the Last Tree, with a lamp in the window all night. 63, grey plait, flour to the elbows. Nobody can remember having seen her outside. Whoever arrives running does not pay. No fight has ever been finished in there, and people only
    find that odd after they have left.""", "Dagny|Dagny Holm|Lit Window")
segredo(estradas, "The landlady of the Lit Window", """Dagny Holm, 63, reincarnator of the Ferry (Lv 49, Unique Skill Threshold EX), secret. A stewardess who counted people into the last boat and shut the rail behind them. Under a roof that is hers nobody comes to harm: blades turn, poison sours, sickness waits. It is held back, not undone; it stands in the yard, forty years of it,
    and is patient. She hums, counts heads at bedtime, lies about how many blankets there are, and lets in everybody. Twice it was the wrong man.""", "Dagny|Dagny Holm|Lit Window", "janela")
trama(estradas, "Dagny Holm", "janela", "The Lit Window", "Lit Window|Dagny|Dagny Holm|the lamp on the East Track", [
    est("""The Lit Window has sixty guests in eleven rooms, and none of them has been allowed to pay. A deserter eats next to the sergeant who is looking for him, and a thief next to his judge. At bedtime the landlady counts them all, aloud, and then once more.""",
        ["A man with a crossbow bolt through his chest is playing cards. He has been here for nine years, and is careful about doors.", "She hands bread to a carter through the window, and does not put her elbow across the sill.", "Nine names are cut into the lintel. Five of them are underlined."], 7, 0),
    est("""Something waits outside. After dark no horse will cross the yard. Tonight somebody has knocked whom she knows; she stands with her hand on the latch and asks {{user}}, of all people, what he would do.""",
        ["The voice at the door is polite, and says that it would only like to sit down.", "Everybody in the house has somebody in the yard."], 8, 1),
    est("""{verdade}. She has asked {{user}} to do the counting tonight.""", ["He gets one more than there are beds, and it is not a mistake."], 9, 1)],
    ["""She is ill, and has told nobody. On the evening she dies, everything she has kept out will come in, upon each person who ever slept there and lived because of it. She has a list: two hundred and six. {{user}} slept there last night""",
     """The one at the door is Ingrid, who sat next to her on that deck, and has come for the last thing she needs. Under this roof she cannot do Dagny any harm. Dagny would only have to step outside, of her own free will, and all the others might stay. Ingrid has brought her knitting"""],
    "There's a lamp on the East Track. If you're ever being followed. That's all I'm saying; I owe her.")
noticia(23, "An inn on the East Track has taken in the people of three burned farms, sixty of them, and the landlady gets angry when somebody mentions money.", "estradas", quem="Dagny Holm")
noticia(5, "The lamp in that inn on the East Track has gone out. In the same night people have died in nine different towns of wounds they had forgotten.", "estradas", quem="Dagny Holm", morto=True)

# ================================================================ o juiz
publico(valecrest, "Magistrate Conrad Haas", """The one judge in Lorvane who cannot be bought: 71, straight back, a black coat gone green at the seams. He travels by mail coach with a bag, a clerk and no guard, hears forty cases a day, and listens to everybody. The poor walk for a week to be judged by him. What he sentences, happens. Where he has sat, people leave their doors
    unlocked.""", "Haas|Magistrate Haas|Conrad Haas", ["estradas"])
segredo(valecrest, "The straight judge", """Conrad Haas, 71, reincarnator of the Ferry (Lv 66, Unique Skill Verdict EX), secret. A court clerk on Earth; the man who killed his daughter went home for lack of a signature. A sentence that he speaks aloud to a guilty man carries itself out, without rope or guard. It used to work only upon the guilty. For some years it has worked upon anybody, and he has drawn
    the conclusion. Courteous, dry, tired, incorruptible. He knows nine hundred names by heart. He has the looking-glasses covered, and never says his own name in court.""", "Haas|Magistrate Haas|Conrad Haas", "sentenca", ["estradas"])
trama(valecrest, "Conrad Haas", "sentenca", "The straight judge", "Magistrate Haas|Haas|the straight judge", [
    est("""Magistrate Haas is sitting: a table, a jug of water, a bench under a tree, and a queue around the square. He is patient, dry and right, again and again. A rich man goes pale and is led off, and people weep for joy.""",
        ["The condemned man has fallen down dead before the rope arrives. 'It saves the town the hemp,' says the clerk.", "In every inn the clerk hangs a cloth over the looking-glass before the judge comes up.", "In his book the sentences of the old years are long, with reasons. This year there is one word to a line."], 7, 0),
    est("""Now there is a case that {{user}} knows something about: the wrong man, or the right one for a wrong reason. The judge hears him to the end, thanks him, and passes sentence, and it takes effect. Then he goes on looking at {{user}}. 'And you?' he asks, out of mere habit.""",
        ["By evening it is quite certain that the dead man had not done it.", "A mother brings her small son, who has stolen a pear, to be given a fright. The clerk sends them away, sharply, and his hands are shaking."], 8, 1),
    est("""{verdade}. He has asked {{user}} to sit on the bench beside him for one day, and to tell him when he is wrong.""", ["The clerk has packed a second bag, a small one, and does not say for whom."], 9, 1)],
    ["""It has needed no guilt for six years. He knows. He has gone on, because the doors are unlocked and children walk home in the dark, and has put himself down as the last case, on a date that he keeps moving""",
     """It was never the law that killed them. He only has to believe it, and he believes so easily by now. Every night the clerk writes him cases in which everybody is innocent, invented ones, so that he will not forget that there is such a thing"""],
    "Hanged my brother. Fair as you like. I'd trust that man with my life. That's what my brother said.", None, ["estradas"])
noticia(11, "Magistrate Haas has sat in Weir's End: one day, forty cases, four graves. Not one lock has been forced there since.", "estradas", quem="Conrad Haas")
noticia(29, "They say that Magistrate Haas has sentenced a man for something he was only going to do. Most people think that it was high time.", "valecrest", quem="Conrad Haas")
noticia(47, "In Dunmere everybody stayed indoors on the day Magistrate Haas sat. There were no cases. He waited until evening, and thanked the town.", "estradas", quem="Conrad Haas")
noticia(5, "Magistrate Haas is dead. The locksmiths of four towns have drunk to him, and one of them has cried.", "valecrest", quem="Conrad Haas", morto=True)

# ================================================================ o herdeiro
publico(valecrest, "Lord Julian Averill", """Head of House Averill: 26, chestnut hair, black gloves, perfect manners. An old, quiet, well-liked house on the High Terraces, eight generations without a scandal. Each heir is a wild one, who gambles and writes verses, until the day of his father's funeral; the next morning he is grave, courteous and good with money. People call it
    the Averill sense. Julian has buried his father, and given up the violin.""", "Averill|House Averill|Lord Averill|Julian Averill")
segredo(valecrest, "House Averill", """Every Lord Averill is one man: Barnaby Fitch, a comic actor, reincarnator from a theatre fire a hundred and sixty years ago (Lv 61, Unique Skill Next of Kin EX). When he dies he wakes in the nearest of his own blood, and whoever lived there does not. He has been eight of his own sons. He is enchanting company, a perfect mimic, cries
    beautifully, and always has the portrait painted in good time. He misses applause.""", "Averill|House Averill|Lord Averill|Julian Averill|Barnaby Fitch", "herdeiro")
trama(valecrest, "Julian Averill", "herdeiro", "The Averill sense", "Averill|House Averill|Lord Averill|Julian Averill", [
    est("""House Averill is in mourning, and receives. The young lord finds the right word for everybody. His sister Cecily, 23, laughs too loudly and will not be alone in a room with him. She says that he butters his bread on the wrong side.""",
        ["He signs his name just as his father did, tremor included.", "The violin has been locked away. He had asked whose it was.", "In the gallery hang eight lords at twenty and eight at fifty. Only the ones at twenty look different from each other."], 7, 0),
    est("""Cecily wants {{user}} to find one thing that only Julian could know. The lord hears of it and is not angry in the least. He has {{user}} to dinner, does the voices of all the dead lords, and is extremely funny. He misses gaslight, he says; there is no such word here.""",
        ["An uncle lives in the tower, in excellent health, on the best of everything, and has never been told why.", "He has had the family tree drawn afresh. Accidents have pruned the side branches."], 8, 2),
    est("""{verdade}. Tonight he is giving a small performance at home, for the family, and there is a chair for {{user}}.""", ["Somewhere in the locked wing a violin is being played, badly, with great feeling."], 9, 1)],
    ["""The uncle died this morning, and there is no other blood left but Cecily's. The lord has been coughing since Sunday. He says quite frankly that he is sorry about her, and that he always is""",
     """They are not gone. He has heard them since the third one: eight young men in the stalls, who never clap. Julian is the loudest, and when the lord is asleep he can already move the left hand"""],
    "They all turn out well in the end, the Averills. Overnight, like. My gran said the same of his grandfather.",
    {3: ["possess", "same man", "body"]})
noticia(9, "Old Lord Averill is dead, and his good-for-nothing son has given up cards, verses and the violin in one night. It runs in the family.", "valecrest", quem="Julian Averill")
noticia(5, "House Averill has died out. On the last night, the neighbors say, somebody in there was clapping.", "valecrest", quem="Julian Averill", morto=True)

# ================================================================ o tio
publico(saltmere, "Uncle Benno", """He has a cookshop of six stools under the Ropewalk. Benno, 52, round, bald, a burn on each thumb, sings badly. There is something in the stew that nobody on the coast can name, and now and then a stranger tastes it, puts down the spoon and cries. Those eat free, and he sits up with them half the night. Everybody's uncle; gives to
    the seamen's orphans.""", "Benno|Uncle Benno|Benno's")
segredo(saltmere, "Uncle Benno", """Benoit Achterberg, 52, reincarnator of the Tunnel (Lv 38, Unique Skill Homesick EX), secret. A travel agent on Earth. He feels everybody who comes from there, within a hundred miles: how far, how frightened. He feeds them, finds them a bed, teaches them which words not to say, and after some weeks he sends word to whoever is paying: the Inquisition, a lodge
    across the sea, an old lady in the north. Nineteen so far. He is fond of every one of them, cries each time, and keeps something of theirs in a drawer. In the beginning he had been allowed to live if he found them another.""", "Benno|Uncle Benno|Achterberg", "ensopado")
trama(saltmere, "Benno Achterberg", "ensopado", "The stew nobody can name", "Benno|Uncle Benno|Benno's|six stools", [
    est("""Under the Ropewalk there is a smell that {{user}} last smelled in another life. The cook looks up, puts a second bowl beside the first, and says, very quietly, a word that does not exist here. He is so glad that his hands shake. All his advice is good: what to hide, whom to avoid, how to sleep.""",
        ["There is a drawer that he shuts with his hip.", "'There was a girl here in autumn,' he says. 'From Porto. She's moved on.' He looks at one of the stools.", "He never asks what {{user}} can do. It is better, he says, not to ask."], 7, 0),
    est("""He has found {{user}} a safe room, papers, a friend with a boat. All of it is real. He cooks too much, and sings in the wrong places. Could {{user}} not, perhaps, leave already tonight?""",
        ["In the drawer there are nineteen small things: a bus pass, an earring, half a pair of spectacles.", "A man in very clean boots buys a bowl every Friday, and does not eat it.", "Gil the baker, who loves him like a brother, says: 'Just don't be the last to leave. That's all.'"], 8, 2),
    est("""{verdade}. He has taken off his apron and folded it. Without it he looks like anybody.""", ["He has put the drawer on the counter, open, and turned the sign on the door."], 9, 1)],
    ["""He has sold him, and cannot bear it. The boat comes at the turn of the tide. For the first time in nineteen he has said so, himself, an hour too early""",
     """He has not sold him. He offered himself instead, and they laughed: he is worth nothing. They want {{user}} by Friday, or they will take Gil. There is something in one of the two bowls, and he has not yet said in which"""],
    "Best stew on the coast. Saw a fellow cry into it once. Nice lad. Haven't seen him since, now you say it.",
    {3: ["informer", "sold them", "betray"]})
noticia(19, "In Saltmere there is a cook whose stew makes strangers cry. People go there on purpose, and only get hungry.", "saltmere", quem="Benno Achterberg")
noticia(5, "The little cookshop under the Ropewalk is shut. Somebody has laid nineteen small things in a row on the step, and nobody has touched them.", "saltmere", quem="Benno Achterberg", morto=True)

# ================================================================ o padeiro
publico(saltmere, "Gil the baker", """A baker in the Rookery, 44, thin, dark, burn scars, a limp; talks to the dough. His bread is still warm after a week at sea, and captains pay double and do not ask. Each morning he gives away yesterday's loaves, and they are never yesterday's. Shy. He does not shake hands. He is bringing up a small girl, Rosa, who bosses him about.""",
    "Gil|Gil the baker|the baker of the Rookery")
segredo(saltmere, "The baker of the Rookery", """Gil Pereira, 44, reincarnator of the Tunnel (Lv 23, Unique Skill Good as New EX), secret. Whatever he holds in both hands is again as it was when it was new: bread, boots, a blunt knife, a cat. He knows what kings would pay for that, and what they would do to him first. He wears gloves, holds a cup with one hand, and wants nothing but to
    bake. The only other person who knows is his friend Benno, and he worries about Benno.""", "Gil|Gil Pereira|Gil the baker", "pao")
trama(saltmere, "Gil Pereira", "pao", "Bread that stays warm", "Gil|Gil the baker|the baker of the Rookery|bread that stays warm", [
    est("""Every week somebody breaks into a bakery in the Rookery and steals nothing. The baker would like a lock that works, and can pay in bread. He is frightened, and says that it is only the damp.""",
        ["There is not one old thing in the house. The boots, the broom, the cat: everything looks as if it had been bought this morning.", "The cat is called Duchess. Nine-Finger Jost remembers a Duchess in that house from when he was a boy.", "He never picks up anything with both hands."], 6, 0),
    est("""One of the Nine Purses has had a crust examined. A letter arrives, with a seal and a very good offer: a house on the Terrace, a garden for Rosa. He would only have to hold hands with somebody, for an hour, once a week.""",
        ["Rosa, who is five, sings a marching song from a war that ended sixty years ago. Nobody has taught it to her.", "He asks {{user}} whether a person is the same person if she does not remember it."], 7, 1),
    est("""{verdade}. By Friday the whole Terrace will know what his hands are for.""", ["He has bought gloves with a lock, and holds out the key to {{user}}."], 8, 1)],
    ["""Rosa was his landlady. She was seventy-one and dying, and had been kind to him, and he took her hand, without thinking, in both of his. She calls him papa. He has kept her spectacles""",
     """Four captains have already had it done, in secret. Each is twenty again, and does not know his wife, his ship or what he owes, and none of them has complained. The fifth is a man who has done something dreadful, and would like to be somebody who has not"""],
    "Had a loaf off him on a Tuesday. Round the Teeth and back, nine days. Still steaming. I don't ask. I say grace twice.")
noticia(28, "A loaf from a small bakery in Saltmere has been around the Teeth and back and was still warm. The captain ate it standing up, alone.", "saltmere", quem="Gil Pereira")
noticia(5, "In Saltmere every loaf of a certain baker went stale in one night, on ships, in larders, and in one case in a man's mouth.", "saltmere", quem="Gil Pereira", morto=True)

# ================================================================ a irmã dos domingos
publico(lumenhold, "The Sunday Sister", """Sister Ursula, a lay sister of 48: square hands, cropped grey hair, sleeves rolled up. On Sundays, in the washhouse behind the Folded Hands, she takes pain away, for nothing. People sit down with a bad back or a dead husband, and get up without. The Church frowns, and sends its own people in by the back door. The queue is
    noisy going in and very quiet coming out.""", "Ursula|Sister Ursula|Sunday Sister")
segredo(lumenhold, "The Sunday Sister", """Ursula Brandt, 48, reincarnator of the Tunnel (Lv 44, Unique Skill Clean Cut EX), secret. A transplant surgeon on Earth. One stroke of her hand parts any one thing from another: a limb, a pain, a skill, a name. She takes what she was asked to take, and one thing more, as the fee, and never says what. Behind the mangle there are four thousand jars:
    courage, singing voices, the faces of mothers. She sells the best. She holds that people are improved by subtraction, is brisk and good-humored, and has not been sorry about anything for sixteen years.""", "Ursula|Ursula Brandt|Sister Ursula|Sunday Sister", "domingo")
trama(lumenhold, "Ursula Brandt", "domingo", "What the Sunday Sister takes", "Sunday Sister|Sister Ursula|Ursula", [
    est("""Everyone who comes out of the washhouse on a Sunday is better, and says so in nearly the same words. There is something that they have forgotten to mention, and they would be the last to know.""",
        ["A fiddler sells his fiddle, quite contentedly, for the price of the wood.", "A mother no longer grieves for her dead son. She has stopped laying a place for the living one as well.", "She takes no money. She has a new roof."], 7, 0),
    est("""She would like to take something off {{user}}: the wet road, say, the noise, the last second. He would sleep. She uses a word from an operating room without noticing, then notices, and is delighted. Colleagues are rare.""",
        ["Behind the mangle are shelves of jars, with labels in two alphabets. One of the jars laughs.", "One label has today's date on it, and his first name, and the jar is still empty."], 8, 1),
    est("""{verdade}. On the top shelf there is a jar with her own name on it. It is the only one that rattles.""", ["'You may open it,' she says, 'if you like. I have often wondered.'"], 9, 1)],
    ["""The jars go up the river. There are men on the High Terraces with the courage of four, and a prince who owns eleven charming smiles and wears them in turn. She could put all of it back. It would take a year, and she would have to want to, and she has had that removed""",
     """She began with herself. In her first night here she cut away being afraid, and then being sorry, and life has been very simple since. She no longer knows why she kept the two jars. What is in them has been alone in the dark for sixteen years, and is not her any more"""],
    "Went in with my knee, came out dancing. Wife says I haven't asked after the dog in a month. What dog?")
noticia(15, "There is a sister in Lumenhold who takes pain away on Sundays, for nothing. People come out lighter. One of them had left his name there, and laughed about it.", "lumenhold", quem="Ursula Brandt")
noticia(5, "In Lumenhold several hundred people burst into tears in the street, at the same moment, and could not say why they were so glad.", "lumenhold", quem="Ursula Brandt", morto=True)

# ================================================================ o músico
publico(greenveil, "The wedding in the glade", """An hour from Guest Glade there is music at night, and lamps in the trees: a wedding, by the sound of it, and a good one. The elves go around the place, and only say that the song is too short. Some people from the villages went over in spring to dance, and are not back yet.""", "the wedding in the glade|wedding music|Merrow Glen|the last waltz")
segredo(greenveil, "The man at the keys", """Casper Rosander, reincarnator of the Ferry (Lv 59, Unique Skill Encore EX), secret. Looks 34, and has for twenty-nine years: fair, unshaven, a tailcoat, bandaged fingers. He played for dancers on a winter ferry, and nobody ever listened. When he lifts his hands and begins again, the evening begins again too, for everyone but himself. A hundred and twelve guests
    have lived one wedding ten thousand times, and have always clapped as if for the first. Vain, gentle, grey with tiredness. He has never hurt anybody. He cannot bear the silence after the last chord.""", "Casper|Rosander|Casper Rosander|Merrow Glen|the last waltz", "valsa")
trama(greenveil, "Casper Rosander", "valsa", "The wedding that goes on", "wedding in the glade|wedding music|Merrow Glen|the last waltz|Casper", [
    est("""There is a wedding in Merrow Glen: lamps in the branches, a roast, a bride who pulls {{user}} straight into the dance. It is the best party for a hundred miles. The musician looks up when {{user}} comes in, and for the first time in his life plays a wrong note.""",
        ["The bride's shoes are worn through. She is astonished each time she looks down.", "The candles have just been lit, and the wax on the table is a foot deep.", "An uncle tells a joke. A boy at the next table moves his lips along with it."], 6, 0),
    est("""The evening has begun again. The bride pulls {{user}} into the dance, for the first time. People who come in from outside still notice it, the first few times. The musician watches him notice, and looks terribly ashamed, and hopeful.""",
        ["He takes requests. They have always been the same three.", "At the edge of the light there are people dancing in traveling clothes. They had only come in to ask the way."], 7, 0),
    est("""{verdade}. Behind the trees it is almost morning, for the first time in a long while.""", ["'What did you think of it?' he asks. Nobody has ever stayed long enough to be asked."], 8, 0)],
    ["""When he stops, the years will come in, all twenty-nine at once, and some of the guests are old already. He has played until his fingers bled to keep that door shut. Every night he asks the bride what he should do, and she always gives the same answer, and he always plays on""",
     """That evening the bride's father had sold them, guests and all, and the slavers were already standing beyond the lamps. He played so that it should not get any later. They are out there still, forty men with ropes, in the dark, in the middle of a step"""],
    "Lovely music, that way, of an evening. Don't. My parents only went over to ask them to keep it down.",
    {2: ["time loop", "repeating"]})
noticia(10, "The guests of a wedding near the great forest have not come home since spring. One was seen, dancing, from far off, and looked very well.", "greenveil", quem="Casper Rosander")
noticia(5, "A hundred people walked out of the forest this week in clothes thirty years old, asking after their parents.", "greenveil", quem="Casper Rosander", morto=True)

# ================================================================ o que escuta
publico(khar_durim, "Brother Amos", """Low Cairn is a mining village an hour above Slagford, where the stranded carters go when they have had enough of the fighting. Brother Amos has put up a long tent there, with a stove, a bench and tea. He is 44, soft-voiced, in a grey wool jacket, with warm hands, and he listens. Whoever tells him a trouble gets up without it. Nobody in Low Cairn has drawn a knife since he came. Nobody there asks when the pass will open,
    either.""", "Amos|Brother Amos|the long tent|Low Cairn")
segredo(khar_durim, "The one who listens", """Amos Tillery, 44, reincarnator of the Tunnel (Lv 53, Unique Skill Unburden EX), secret. At night, on Earth, he answered a crisis telephone, and never learned whether it had helped. Here he takes the worry out, and whatever it was tied to comes along: the debt and the wish to go home, the grief and the name. He keeps all of it. It makes him strong, and he
    sleeps badly. Six hundred people in Low Cairn are content, grow thin and do what he happens to mention. He has never given an order. He believes that he is the best thing that ever happened to them.""", "Amos|Amos Tillery|Brother Amos", "ouvinte")
trama(khar_durim, "Amos Tillery", "ouvinte", "The village without a worry", "Brother Amos|Amos|the long tent|Low Cairn", [
    est("""Low Cairn is at peace, an hour above a town that is not. Men who are losing everything they own sit on the bench in the long tent and smile, and their horses stand outside in the rain. Brother Amos gives {{user}} tea and asks how he has been sleeping. He really wants to know.""",
        ["A man has carried an unopened letter from home for two months. He shows it to people. It is a nice letter, he says.", "There is food for nine days. The man who keeps the count is not worried.", "No dog in Low Cairn will go into the tent."], 7, 0),
    est("""They carry stones up the black slope now, in a line, humming. Amos had said that it might be nice to have a hall. Two have frozen to death at it, peacefully. Somebody whom {{user}} likes has been in to talk to him, and has stopped minding a thing that ought to be minded.""",
        ["'What were you so cross about?' they ask him, kindly.", "Amos cries in his sleep, and not always in the same voice.", "A woman puts a pebble into her shoe every morning, so as to have one thing that bothers her. She is the only one who has said the word 'help'."], 8, 1),
    est("""{verdade}. 'And you?' asks Amos. 'What is it that keeps you going? I could take that, if you like.'""", ["He looks at {{user}} as one looks at a glass of water."], 9, 1)],
    ["""He cannot hold any more. He has been dreaming other people's dread for sixteen years, and he is full. When it goes, it will all go back at once, to six hundred people on a mountainside, in the dark, with tools in their hands""",
     """The hall is not for the living. What he carries has told him what it would like: a door, so high, facing the mountain. He has taken in so many fears that they have begun to be somebody"""],
    "Went in to tell him about my leg. Doesn't hurt now. Doesn't do anything now. Grand fellow.",
    {3: ["mind control", "steals their"]})
noticia(20, "There is a village by the dwarves' mountain, Low Cairn, where nobody has a worry in the world. Nobody there writes home, either.", "khar_durim", quem="Amos Tillery")
noticia(5, "Low Cairn has woken up. There were nine brawls, forty weddings called off, and one long queue at the post office.", "khar_durim", quem="Amos Tillery", morto=True)

# ================================================================ a rainha
publico(steppes, "Teodora, the Standing Queen", """She rules Upright, a town of mud brick in the southern grass, where nobody wanted the ground: eleven thousand runaway slaves, no collars, no masters, bread for everybody. Teodora is 41, very tall, with a broken nose and a carter's voice. One kneels to her once, at the gate, and never again to anyone. The clans used to laugh about it.
    They no longer raid there.""", "Teodora|Standing Queen|Upright")
segredo(steppes, "The Standing Queen", """Teodora Lupu, 41, reincarnator of the Tunnel (Lv 68, Unique Skill Fealty EX), secret. She drove a tram and led a strike. Whoever kneels to her of his own free will lends her a part of his strength for as long as he lives, and she can lift a gate with eleven thousand backs. She set each of them free with her own hands. Since then she cannot let anybody leave.
    Old people die in the week of a battle, far behind the lines. She knows why, and writes the names on the wall of her room.""", "Teodora|Teodora Lupu|Standing Queen", "joelhos")
trama(steppes, "Teodora Lupu", "joelhos", "The stone at the gate of Upright", "Upright|Teodora|Standing Queen|the kneeling stone", [
    est("""Upright is the only town in the world without a whipping post. At the gate there are soup, a queue, and a stone with a hollow worn into it where people kneel, once. The queen comes down in person to help an old man up. {{user}} is welcome as he is. If he wants to stay, there is the stone.""",
        ["On the evening after she had broken the slavers' fort, forty graves were dug in Upright. None of those forty had been at the fort.", "Nobody here is ill for long. They are well, or they are dead.", "A runaway is brought back. He is not punished. Four hundred people ask him why."], 7, 0),
    est("""The clans want the wells, the crown wants its property, and she will have to fight both. She asks {{user}} to kneel; it would be worth a thousand men to her. She says 'please'. If he asks what it costs, she tells him, and the people around her look as if they had never heard it.""",
        ["A boy of seventeen has knelt eleven times. He thinks that it helps.", "The stone comes from an auction yard. That was her own idea.", "On the wall of her room, under the names, there is a sum that does not come out."], 8, 2),
    est("""{verdade}. In the dark she tries to kneel on the stone herself, and it does not work with nobody there.""", ["'Somebody has to stand,' she says. 'I thought it would be for a week.'"], 9, 1)],
    ["""It does not end at the gate. Their children are born with it: she felt the first one like a second heart. She could let them all go with one word, and by evening of the same day the slavers would be there""",
     """If she is killed, what she has borrowed does not go home. It goes to the one who did it, and with it eleven thousand people, who would not even notice. Three men have worked this out. She has invited all three to supper, to see which of them does not eat"""],
    "You kneel the once. That's cheap, that is. I've knelt for soup.")
noticia(8, "Runaway slaves have a town now, far out in the grass, and a queen who used to be nobody. One only has to kneel once, they say.", "steppes", quem="Teodora Lupu")
noticia(24, "The Standing Queen lifted the gate of a slavers' fort off its hinges, by herself, and walked in. The same night a great many old people died in her town.", "steppes", quem="Teodora Lupu")
noticia(5, "The Standing Queen is dead. In Upright eleven thousand people sat down in the street, and most of them got up again.", "steppes", quem="Teodora Lupu", morto=True)

# ================================================================ o anfitrião
publico(nocturne, "Mr. Rupert Stroud", """He keeps a hunting lodge on a headland west of Karn Vesper, with the only green lawn in Nocturne, under an arrangement that nobody will admit to. Foreign gentlemen come by yacht, stay for a week, and go home several levels higher, with something odd about their eyes. Mr. Stroud, 50, tweeds, a whistle on a cord, is a wonderful host. Demons cross
    the road rather than say his name.""", "Stroud|Mr. Stroud|Rupert Stroud|Stroud's Lodge")
segredo(nocturne, "Stroud's Lodge", """Rupert Stroud, 50, reincarnator of the Tunnel (Lv 55, Unique Skill Fair Game EX), secret. He used to run safaris. Whatever he points at and names is game until sundown: its window says Monster, whoever it was before, and killing it pays. He buys prisoners, debtors, now and then somebody from Earth, because those pay best, and lets them out after breakfast with an hour's start and a
    packed lunch. He is scrupulous: whoever reaches the sea wall by sunset goes free, with a purse. In fourteen years there have been three. He is proud of the three.""", "Stroud|Rupert Stroud|Stroud's Lodge", "caca")
trama(nocturne, "Rupert Stroud", "caca", "A week at Mr. Stroud's", "Stroud|Mr. Stroud|Stroud's Lodge|the green lawn", [
    est("""An invitation, on thick paper: a week at Mr. Stroud's, bows and boots provided. The lawn is real, and so is the claret. At dinner the guests compare levels, as other people compare horses. Nobody says what is being hunted, until somebody laughs.""",
        ["On a blackboard in the hall there are first names, weights and odds.", "The gamekeeper is a demon, never takes off his hat, and looks at nobody's face.", "In the trophy room hang only hats."], 7, 0),
    est("""At breakfast the game is brought out to be looked at. One of them is humming to himself, and {{user}} knows the song. Stroud has seen him know it, and is enchanted. He would like to hear on which side of the lawn {{user}} would rather stand, and he really does leave it to him.""",
        ["He points. A window flickers. It said: cooper, Lv 6. It says: Monster, Lv 6.", "Each packed lunch has a napkin and an apple. He does them himself.", "Low down on the sea wall somebody has scratched an arrow, and a date."], 8, 1),
    est("""{verdade}. 'You will want good shoes,' he says to {{user}}, 'in either case.'""", ["The whistle blows, once, very clear, and all along the lawn people put down their cups."], 9, 1)],
    ["""Half the great families of Lorvane have shot here, and he has kept the game book: names, dates, who paid for whom. It could bring down two thrones. He would stake it on one really good day's sport with somebody who knows where he comes from""",
     """It no longer wears off at sundown. In the hills behind the lodge there are four hundred people whose windows have stayed as he left them. The Demon Lord has written him a very courteous letter about it, since it proves what he has always said, that one word is enough to make a monster of anybody. He is coming to tea"""],
    "My lad went over as a beater. Good money. Won't eat with us any more. Says we're all, what was it. Level three.",
    {2: ["human prey", "hunting people", "hunt people"]})
noticia(16, "Three young lords are back from a hunting trip by sea, each of them six levels higher, and do not care to say what the game was.", "nocturne", quem="Rupert Stroud")
noticia(36, "A prisoner of the crown who was drowned at sea last year has walked into a tavern with a full purse, asked for the darkest table, and stayed under it.", "nocturne", quem="Rupert Stroud")
noticia(5, "Several very good families have sold their yachts this month, all in the same week.", "valecrest", quem="Rupert Stroud", morto=True)

# ================================================================ a enfermeira da noite
publico(reach, "Ingrid, the Night Nurse", """She sits with the dying, in Emberwell and in the villages under the snow: 74, a white braid around her head, knitting, a small stopped clock on her wrist. She comes before she is sent for, holds the hand and stays until it is over. Nobody has ever died badly with her there. Families leave her alone with them, and are grateful. She writes beautiful
    letters.""", "Ingrid|Night Nurse|Solheim")
segredo(reach, "The Night Nurse", """Ingrid Solheim, 74, reincarnator of the Ferry (Lv 84, Unique Skill Last Wishes EX), secret. Whoever dies with his hand in hers leaves her one thing: as a rule, a skill. Of the nine who sat together on that deck she has four; she was with each of them at the end, and three had not been ill. She means to collect enough to sit down on a throne up there and send everybody
    home, from all the lists. She does not hate anybody. If somebody asks, she explains it, straightens the pillow, and waits for him to say yes. She is far beyond {{user}}, and very patient.""", "Ingrid|Ingrid Solheim|Solheim|Night Nurse", "enfermeira")
trama(reach, "Ingrid Solheim", "enfermeira", "The Night Nurse", "Night Nurse|Ingrid|Solheim", [
    est("""An old woman has taken the room across the street, where somebody is dying, well, with her at his side. She nods to {{user}} from the window like a neighbor. On his own table lies a letter, four lines, in a round hand: she has heard that he has come a long way, and hopes that he is eating.""",
        ["The man who died had been getting better.", "The letter is in an alphabet that nobody here has. {{user}} had finished reading before he noticed.", "The clock on her wrist stopped at ten past four. She winds it every evening."], 7, 0),
    est("""She speaks to him at last, over her knitting. There were nine of them on that deck, and she would like to tell him about each. She does it beautifully. She leaves out what became of four. Then she asks, as nurses do, whether anything hurts, and whether he would like to go home.""",
        ["The fire has gone out, and it stays warm. 'That is Per,' she says. 'He was always so cold.'", "Nine names are sewn into the hem of her shawl. Five are finished.", "She has brought a second chair, in case there is somebody who would like to hold his other hand."], 8, 2),
    est("""{verdade}. 'Would you like me to leave the light on?' she asks.""", ["She has all the time in the world, and has said so."], 9, 2)],
    ["""She is right. Two more, and it would be enough, and whoever wants to may go back to the minute before. She would have to hold {{user}}'s hand for one of them. She will not do it without his leave. She will wait""",
     """It does not work. She was up there eleven years ago and sat down, and nothing happened, except that a voice asked her, politely, for the rest. She has not been able to tell the ones she carries. And so she goes on, because one cannot very well let go of somebody's hand"""],
    "She sat with my mother. Mother only had a cough, mind you. But such a peaceful end.")
noticia(31, "In the north an old woman sits with the dying and holds their hands. She has never yet come too late. Lately she has been coming a little early.", "reach", quem="Ingrid Solheim")
noticia(5, "The Night Nurse has died. In a village under the snow a fire went out that had burned for six years without wood.", "reach", quem="Ingrid Solheim", morto=True)

# ---------------------------------------------------------------- vistos de passagem, cada um na sua terra
estradas.acontece("estrada",
    "A bronze knight on a bronze horse stands in a village of thirty houses, and is larger than the chapel. The flowers in front of it are fresh. So are the graves behind it.",
    "A farmhouse, clean, empty, the door taken off its hinges and carried away. A neighbor says that the Guild came for it. For the door.",
    "A coach passes with one passenger, an old man in a black coat, very upright. In the field beside the road every worker takes off his hat, and one of them runs.")
valecrest.acontece("cidade", "In a gallery of the High Terraces a painter is finishing the portrait of a young lord, who has asked him, politely, to age it by thirty years while he is at it.", em="Valecrest")
saltmere.acontece("cidade", "Under the Ropewalk a big sailor sits on a stool, in front of a bowl of stew, and tries to remember what it reminds him of. The cook watches him, lets out his breath, and goes on cutting onions.", em="Saltmere")
lumenhold.acontece("cidade", "Sunday. People come out of a washhouse with light steps. A small boy asks one of them whether he is still sad, and the man thinks about it, honestly, and says: 'About what?'", em="Lumenhold")
greenveil.acontece("mata", "Music, far off between the trees, a waltz. An elf who had been humming all day stops, and does not start again until it is out of hearing.")
khar_durim.acontece("cidade", "A carter gives {{user}} his whip, his gloves and his good knife, because he does not need them, and walks up the hill in the rain, smiling.", em="Slagford")
steppes.acontece("campo", "A family crosses the grass on foot, by night, going south. They have marks on their necks where collars were. The youngest is practising something, and gets grass stains on both knees.")
nocturne.acontece("cidade", "A foreign yacht with a green flag puts in for water. The demons on the quay go indoors, without hurry, one after the other, and somebody comes back for the cat.", em="Karn Vesper")
reach.acontece("cidade", "An old woman with a white braid is helped across the ice by two porters. She knows both their names, and asks one of them, with real concern, how long he has had that cough.", em="Emberwell")

greywater.gancho("saltmere", """A sailor on his way home to the frontier tells of a stew he had in Saltmere, under the Ropewalk: he has been trying for a month to say what it tasted of. 'Like somebody else's Sunday,' he says at last, and is not satisfied.""", dia=6)
greywater.gancho("steppes", """Behind the stables a man with a rag around his neck asks the way east. He asks it as if it did not matter. When he thinks that nobody is looking, he bends one knee, and gets up, and shakes his head.""", dia=5)
saltmere.gancho("nocturne", """In a good tavern a young gentleman shows his friends a card on thick paper. 'One week,' he says. 'I went over at eleven and came back at seventeen.' They ask what he shot. He laughs a moment too late.""", dia=4)
valecrest.gancho("reach", """A widow reads a letter aloud from the old woman who sat with her husband, in Emberwell. It is so kind that the whole room is silent. 'She wrote it on the Monday,' says the widow. 'He died on the Wednesday. She is so considerate.'""", dia=3)
lumenhold.gancho("khar_durim", """A priest is looking for somebody to go up to Low Cairn, by the dwarves' mountain. The village sends no complaints any more, he says, no petitions and no prayers. He has worked for thirty years for that, and it frightens him to death.""", dia=6)
