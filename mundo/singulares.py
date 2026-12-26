# Skills que só existem uma vez no mundo.
#
# 1) As singulares: de vez em quando um bicho ou uma pessoa comum nasce com uma (o código sorteia, mais ou menos um em cada quarenta por dia de jogo).
#    Quem a tem é três níveis mais forte que os outros da espécie. Se ele matar o dono, ela é dele e nunca mais aparece em ninguém.
#    única("Nome", "tipo", "o que é", em="besta" | "gente" | "besta gente", ...)
# 2) As dos renascidos: a Unique Skill de cada um dos treze, e a dos que vieram antes deles. dono="Nome no bestiário". Passada pela morte, deixa de ser EX e fica com o rank do dono.
#
# dado="luta fuga furtivo conversa arriscado": em que tentativas ela pesa no dado (3% por rank). Passiva pesa sempre; ativa, só quando ele a usa.
# arte e ef: as mesmas da skills.py. Não há cópias para subir de rank: a singular cresce quando ele vence alguém do nível dela.
# ATENÇÃO, SPOILERS na segunda parte.
from skills import sk


def unica(nome, tipo, base, em="", **x): sk(nome, tipo, base, em=em, unica=True, **x)


# ------------------------------------------------------------------ bichos
unica("Borrowed Shadow", "active, utility", "his shadow gets up and does one thing without him; 8 MP", "besta", arte="decoy hide", F="opens a door, carries a cup", E="stands guard and tugs his sleeve", D="holds somebody's shadow, and so holds the man", C="walks a mile and tells what it saw", B="strangles", A="wears his face at dusk", S="there are two of him, and one cannot be killed",
      uso="be in two places, steal from an empty room")
unica("Yesterday's Nose", "passive, sense", "smells what happened in a place: who, in what mood, what they carried", "besta", F="an hour ago", E="since this morning", D="three days, and which of them was lying", C="a month", B="a year; he can follow it", S="a hundred years, as clear as bread",
      uso="solve a murder, find a hidden room, know who slept here")
unica("Bell Skin", "passive, defense", "takes {p}% less damage of any kind, and rings when he is hit; the next blow he gives carries what he was dealt", "besta", dado="luta", D="the ring staggers whoever hit him", B="cracks swords", S="a town hears it, and knows that somebody has made a mistake",
      uso="let the big one hit first")
unica("Hunger Map", "passive, sense", "feels where the nearest thing is that would eat him, and how hungry it is", "besta", dado="furtivo fuga", F="a tug in the stomach, a direction", E="how many, how far", D="which way they will go", C="the ones that only pretend to be friends", A="can lend the hunger to something else", S="knows what will want him tomorrow",
      uso="sleep in bad places, lead a beast to an enemy's camp")
unica("Winter Heart", "active, attack", "stops his heart for a moment and gives the cold away by hand: {d}x damage; 10 MP", "besta", ef="cold", dado="luta", F="frost on the skin", E="a limb goes white", D="blood stops where he touches", C="shatters what he holds", A="a room without breath", S="a winter, in one place, that does not leave",
      uso="freeze a wound, a lock, a river; lie among the dead and be cold")
unica("Night Chorus", "active, support", "what flies at night comes when he hums; 9 MP", "besta", F="moths enough to hide a face", E="bats, and they listen", D="a cloud that carries small things to him", C="owls that report", B="covers the moon", S="everything with wings and no daylight, from here to the sea",
      uso="put out lamps, send a letter, blind a crossbowman")
unica("Unbroken Stride", "passive, movement", "once he runs he does not stumble, tire or turn for anything", "besta", dado="fuga arriscado", F="roots move out of the way, or seem to", E="mud, snow, stairs", D="along a wall for ten steps", C="on water, while it lasts", B="through a line of shields", S="until he decides to have arrived",
      uso="outrun a horse, carry somebody out")
unica("Echo of the Kill", "passive, attack", "remembers in his hands how each thing died: hits {p}% harder on any kind he has killed before", "besta", dado="luta", D="feels the old wound in the new one", B="they smell it on him and hesitate", S="one of a kind is enough to know them all",
      uso="become the thing that wolves tell their young about")
unica("Skin Door", "active, utility", "climbs into something he killed and wears it until it rots; 12 MP", "besta", arte="mask blend", F="a small thing, for minutes, badly", E="its smell and its gait", D="its voice", C="a man, in poor light", B="its friends greet him", A="its memories, a few", S="it never rots",
      uso="walk into a den, sit down at a table where one was expected")
unica("Rootless", "passive, defense", "poison, rot and sickness look for him and find somebody standing next to him; takes {p}% less damage from them", "besta", E="a day of fever becomes an hour", D="chooses who", B="curses too", S="old age, once",
      uso="drink what the host drinks", resiste="rpoison")
unica("Second Dusk", "active, control", "makes it evening around him; 12 MP", "besta", arte="hide", dado="furtivo", F="under one tree", E="a clearing", D="a courtyard, and the lamps burn low", C="a street at noon", B="things that sleep by day wake up", A="a village", S="a day that does not come",
      uso="hide in it, frighten a town, wake what helps you")

# ------------------------------------------------------------------ gente
unica("Last Word", "active, utility", "whatever he says last in an argument is taken for true until they sleep; 9 MP", "gente", dado="conversa", F="small things", E="a price, a name", D="a whole story, if it is short", C="against their own eyes", B="a council", S="and it goes on being true after they wake",
      uso="gates, judges, jealous husbands")
unica("Tomorrow's Bruise", "passive, sense", "feels each blow before it lands", "gente", dado="luta fuga", F="a breath early, as an ache", E="and from which side", D="arrows", C="knows on waking where he will be hurt that day", A="can feel it for somebody he touches", S="feels the one that would kill him a week early",
      uso="step aside; stay in bed")
unica("Pick of the Dead", "active, utility", "opens any lock with something he will miss; 7 MP", "gente", arte="slip", dado="arriscado", F="a tooth, for a cupboard", E="the taste of salt, for a cell", D="a year of memories, for a vault", C="a fingernail does for most", B="wards and seals", S="opens people",
      uso="never be behind a door that somebody else shut")
unica("Changing Places", "active, movement", "two things of the same size that he can see change places; 11 MP", "gente", arte="step", dado="luta fuga", F="a cup and a cup", E="a stone and a loaded crossbow bolt", D="himself and a barrel", C="himself and the man behind him, as the axe comes down", B="two men in two rooms, if he knows the rooms", S="what is inside them",
      uso="win a fight by standing somewhere else")
unica("Red Ledger", "passive, attack", "every life he takes makes him {p}% stronger until dawn, one upon the other, up to three", "gente", dado="luta", D="does not feel wounds while it lasts", B="up to six", S="the dawn has to come and look for him",
      uso="start with the weak ones")
unica("Pale Twin", "active, support", "a colorless copy of himself steps out and obeys for a while; 14 MP", "gente", arte="decoy", dado="luta furtivo", F="a minute; it can only stand", E="walks and points", D="fights, badly", C="talks; people find it polite", B="an hour, and what it learns he learns", S="it has begun to have opinions",
      uso="an alibi, a scapegoat, a second knife")
unica("Nailed Shadow", "active, control", "a blade put through a shadow holds the one who throws it; 8 MP", "gente", ef="paralysis", dado="luta", F="a foot, for a breath", E="a man, for three", D="until the light moves", C="an ogre", B="a whole row of them against the sunset", S="and he can take the shadow with him",
      uso="stop a runner, keep a prisoner, fight with a lamp in the other hand")
unica("Dead Man's Hand", "active, support", "the last thing he killed strikes one more blow, for him; 10 MP", "gente", ef="", dado="luta", F="weakly, if it still lies there", E="as hard as in life", D="holds on, afterwards", C="any of today's dead", B="three of them", S="and does not lie down again",
      uso="never fight alone")
unica("Quiet Coin", "active, stealth", "puts a coin on a thing and nobody will speak of it; 6 MP and the coin", "gente", arte="mute faint", dado="furtivo conversa", F="copper: one person, one evening", E="a table", D="silver: a street, a week", C="a crime", B="gold: a town", S="nobody ever thinks of it again, and he must not either",
      uso="buy a silence that cannot be bought twice")
unica("Glass Blood", "passive, defense", "his blood hardens and cuts: takes {p}% less damage from claws, teeth and blades, and whoever opens him bleeds too", "gente", dado="luta", D="can draw a splinter of it and throw it", B="a blade of it, as long as the wound was deep", S="a room, if they cut deep enough",
      uso="be a bad thing to bite")
unica("Dog's Loyalty", "active, utility", "whoever takes food from his hand cannot harm him until the next meal; 6 MP", "gente", dado="conversa", F="beasts, if small", E="any beast that is not starving", D="people, if they were hungry", C="wine will do", B="a garrison, on a feast day", S="and they grieve when it ends",
      uso="cook for your enemies")

# ------------------------------------------------------------------ os renascidos (SPOILERS)
unica("Gluttony", "active, recovery", "eats what he has killed and keeps some of its strength: heals {p}% of his HP, hits {d}x harder for an hour; nothing he eats can harm him", dono="The Butcher", dado="luta", B="grows claws, hide or eyes of it for a day", A="never forgets a taste, or a face", S="is never full")
unica("Infinite Arsenal", "active, attack", "takes out of the air any weapon he has ever held, and lets it go again: {d}x damage; 4 MP a weapon", dono="Kestrel", dado="luta", B="six at once, around him", A="in full flight, from any side", S="a sky of them; every one knows the way")
unica("Aegis", "active, defense", "a pale shield that nothing has broken: takes {p}% less damage of any kind for a few breaths; 15 MP", dono="Lucas Moreau", dado="luta", B="over four people", A="over a gate", S="over a town, for as long as he can stand")
unica("Calamity Flame", "active, attack", "a black fire that burns skills and windows as well as flesh: {d}x damage; 20 MP", dono="Dorian Ash", ef="fire", dado="luta", B="a skill goes out and does not come back until morning", A="burns wards, contracts and names", S="what it burns has never had a level")
unica("Miracle", "active, recovery", "takes a wound out of a body, all of it; it has to go somewhere; 25 MP", dono="Saint Elara", C="into himself, or into somebody he touches", B="into somebody he has marked", A="sickness, age, poison", S="death, if it is still warm")
unica("Binding Contract", "active, control", "what is promised to him aloud must be done; 12 MP", dono="Cassius Vire", dado="conversa", D="a sum, a day, a door left open", C="breaking it costs a year of life", B="holds heirs too", A="the other side does not have to have understood", S="holds what never signs anything")
unica("Overlooked", "passive, stealth", "whoever is not looking straight at him forgets that he is there; {p}% harder to notice, always", dono="Noemi Quintero", arte="faint hide strike", dado="furtivo fuga luta", C="guards count the room and get the right number", B="can stand behind a man's chair through a whole dinner", A="those he kills are missed the day after", S="only those who died with him remember his name")
unica("Nine Moves", "passive, sense", "sees how a thing will go before he touches the first piece", dono="Old Patience", dado="luta fuga conversa arriscado", C="three moves ahead", B="five, and the sacrifice in the third", A="nine", S="sees where it was already lost, long ago")
unica("Cadence", "active, support", "beats time, on a drum, a door, his own chest, and everybody on his side fights in step with him: {d}x harder; 15 MP", dono="Wanjiru Kamau", dado="luta", C="ten people breathe as one", B="a hundred", A="farmers hold against knights; nobody can stop before he does", S="hearts keep the time, and he can let it end")
unica("Graft", "active, utility", "joins one living thing to another, for good; 20 MP", dono="Piotr Zielinski", dado="arriscado", C="a hand back on its wrist, an antler, an eye that is not his", B="what it was still remembers what it did", A="two minds in one body, or one in two", S="makes a creature that has never been, and it calls him by name")
unica("Borrowed Luck", "active, utility", "moves luck from one person to another, by touch; 10 MP", dono="Vivian Cho", dado="luta fuga furtivo conversa arriscado", C="a card, a loose stone, a missed blow", B="a week of it; the other one breaks a leg", A="a whole town's, a little from each", S="somebody else dies of what was meant for him")
unica("Ten Seconds", "active, movement", "goes back ten seconds, alone; only he remembers them; 18 MP", dono="Davi Moura", dado="luta fuga furtivo conversa arriscado", C="once, and his nose bleeds", B="twice", A="as often as he can stand to see it again", S="eleven")

# ------------------------------------------------------------------ os que vieram antes dos treze (SPOILERS; as histórias estão em regioes/antigos.py)
unica("Dinner Bell", "active, control", "rings without a sound, and whatever is hungry for miles comes to where he wants it; 14 MP", dono="Owain Hallard", dado="luta fuga", B="one pack, by night", A="everything in a valley, within the hour; they come hungry and are not tame", S="also what had been asleep")
unica("Headcount", "passive, attack", "everybody he has killed goes on lending him a little: hits {p}% harder, for good", dono="Jonah Reck", dado="luta", A="does not tire", S="knows how many people are near, awake or asleep")
unica("Threshold", "passive, defense", "under a roof where he is host nobody can do real harm: takes {p}% less damage there; it is held back, not undone", dono="Dagny Holm", dado="luta conversa", B="blades turn, poison sours, sickness waits outside", A="a whole street, if every house gives him a key", S="any place where he has once been kind")
unica("Verdict", "active, control", "a sentence spoken aloud upon a man who has done it carries itself out; 25 MP", dono="Conrad Haas", ef="", dado="luta conversa", B="a small one: he drops it, he gives it back", A="chains without chains", S="death, if it is just; he has to believe it")
unica("Next of Kin", "passive, recovery", "death has to go looking for him first among his own blood: heals {p}% of his HP when he falls below a tenth, once a day", dono="Julian Averill", dado="luta", A="remembers what his fathers could do with their hands", S="wakes up in the nearest of his blood; whoever lived there does not")
unica("Homesick", "passive, sense", "feels everybody who comes from Earth: how far, which way, how frightened", dono="Benno Achterberg", dado="conversa", C="within a hundred miles", B="and what they miss most", A="they feel him too, as a smell of cooking", S="across the sea, and those who are not here yet")
unica("Good as New", "active, recovery", "what he holds in both hands is again as it was when it was new; 20 MP", dono="Gil Pereira", D="bread, a blade, a boot, a small animal", C="a wound, if it is from today", B="anything that he can get his hands around", A="a person, with everything since then gone", S="a promise, a city wall, a grief")
unica("Clean Cut", "active, attack", "parts one thing from another, without pain: {d}x damage, or no damage at all; 18 MP", dono="Ursula Brandt", dado="luta", B="a limb, a pain, a lock from its door; what comes off can be kept", A="a skill from its owner, for a day", S="a name, a shadow, a year")
unica("Encore", "active, control", "lifts his hands, and the evening begins again for everybody but him; 30 MP", dono="Casper Rosander", dado="luta conversa arriscado", B="a minute, in one room", A="an hour, as far as his voice carries", S="a night, for as long as he can bear to go on")
unica("Unburden", "active, control", "takes a worry from whoever tells it to him, with all that hung on it; 12 MP", dono="Amos Tillery", dado="conversa", B="fear, before a fight; a grudge", A="the wish to go home; he keeps what he takes, and it is heavy", S="whatever it is that keeps a person going")
unica("Fealty", "passive, attack", "whoever kneels to him of his own free will lends him a part of his strength: hits {p}% harder", dono="Teodora Lupu", dado="luta", A="a hundred backs, for as long as they live", S="a people; and it is they who get tired")
unica("Fair Game", "active, control", "points and names it, and until sundown its window says Monster; 14 MP", dono="Rupert Stroud", ef="", dado="luta", B="beasts, which then forget to be afraid", A="people; killing them pays, and their friends do not know them", S="and it does not wear off")
unica("Last Wishes", "passive, support", "whoever dies with his hand in his leaves him one thing, of his own choosing", dono="Ingrid Solheim", dado="conversa", A="a skill, a memory, a name to be told to somebody", S="what they were called here for")
