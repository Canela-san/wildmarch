# Greywater, as fazendas e a Wildmarch: onde a história começa.
# ATENÇÃO, SPOILERS: os textos "GM", "Secret" e "Twist" contam segredos. As tramas daqui estão em tramas.py.
from . import Regiao, AMOR

R = Regiao("greywater", "Greywater and the Wildmarch", "Greywater", chamam="the frontier|the frontier town",
           parece=r"frontier|border town|goblins?|wild (?:forest|woods)|log (?:wall|palisade)|farm(?:s|ing|er)?|small (?:town|village)|poor (?:town|village)|muddy|edge of (?:a|the) forest",
    nomes="Greywater|Wildmarch|Sallow Ford|Millbrook|Mill Creek|Old Road|Kessel|Moldehall|Molde's land|Ashby|Brightwater|Hollow Barrow|Weeping Stones|Fallen Spire|Thornhollow|Gnashing Warren|Webwood|"
          "Redroot|Beetle Grove|Hornet Cliffs|Boar Wallows|Moonbell|Hanged Oak|Red Hounds camp|Red Hounds' camp|the Red Hounds|river Grey|Scorched Bank|Coldwater|Split Pines|Grey Orchard|Hesper's hut|Wenna's farm|old logging site|old logging camp",
    visao="""A wet, stubborn frontier. Greywater, 1,200 people behind a log palisade on the river Grey; the farms of Millbrook to the east; Baron Molde's hill a day northeast; and two
    miles north the Wildmarch, a forest older than the kingdom, where the Baron's law and the Church's light both stop. People here are tired, funny and suspicious. They count children at
    dusk, trade in hides, barley and monster parts, and owe money to somebody. They talk about the missing children, goblin marks on the trees, bandits on the Old Road, the price of flour,
    whether Mother Hesper is a witch, the Iron Wolves bragging, a caravan that is late. Nobody knows how these things connect, and most theories are wrong. News of the forest comes
    from trappers, tracks, smoke and lost travelers. The forest's edge is rank F country; a day inside it is not.""",
    longe="A muddy frontier town on the edge of a monster forest, the last palisade before nothing. Good hides, bad roads, and lately its children go missing.")

R.terra(pantano="Scorched Bank|Coldwater", mata="Weeping Stones|Moonbell|Hanged Oak|Split Pines|Grey Orchard", cidade="Reeve's Hall")

R.povoado("Greywater", "Last Lantern|Rosehip House|guild post|Reeve's Hall|Bran's forge|town square|tannery|north gate|south gate",
    chegada="""a log palisade black with rain, twelve bored guards and one dice game; mud to the ankle, tannery stink, a bell that rings before dark and makes every mother in the street look up.
    At the gate they ask his name, his business and whether he has seen a child on the road.""",
    apelidos={
        "Last Lantern": "inn|innkeeper|tavern|taproom|common room|landlady|barmaid|room for the night|a bed",
        "Father Dunstan": "priest|chapel|church|confession|altar|father",
        "Bran Oakes": "smith|blacksmith|forge|smithy|anvil|armorer|weapon shop|throwing (?:knife|knives)|buy a (?:sword|dagger|spear|knife|shield|armor)",
        "Sabeth Orr": "assayer|minerals?|ores?|rare metals?|star iron|cold iron|reagents?|chemicals?|alchemist|alchemy|cautery oil",
        "Old Tam": "tanner|leather armou?r|light armou?r|leatherworker",
        "Gideon Marsh": "drunk|drunks|drunkard|old adventurer|retired adventurer|map of the forest",
        "Maddy": "receptionist|guild clerk|girl at the (?:counter|desk)", "guild post": "guild|ledger|crossbow|quest board|notice board|bounty|bounties|old ranger",
        "Pell": "fish|fishmonger|fish stall|halfling|market",
        "Mother Hesper": "witch|hedge witch|herbalist|herbs|healer|potion|potions|antidotes?|salves?|remed(?:y|ies)",
        "Rosehip House": "brothel|courtesans?|whores?|prostitutes?|red lanterns?|house by the river",
        "Reeve Hollin": "reeve|mayor|town hall|whoever is in charge",
        "Sergeant Hob": "guards?|town guard|sergeant|captain of the guard|night watch",
        "Crake": "steward|baron's man|tax collector",
        "Fennick": "bard|minstrel|singer|lute",
        "market day": "chores|odd jobs?|easy work",
    })
R.povoado("Millbrook", "the mill",
    chegada="""a village that has stopped leaving doors open: ropes on the shutters, a militia of nine with hay forks, a mill wheel turning for nobody. Someone is baking, and everybody pretends that is normal.""",
    apelidos={"Aldo Fenn": "mill|miller|flour|bread|buns?", "Millbrook": "village|villagers|elder|militia"})

R.acontece("mata",
    "A trapper hangs upside down in his own snare, furious, and asks {{user}} not to tell anyone in town.",
    "The Iron Wolves, four young adventurers after the bounty, are lost and will not admit it. Garret Vance, a noble's proud son, leads them in a circle with great authority.",
    "A Red Hounds patrol watches the road for travelers worth robbing and argues about whose turn it is to talk first.",
    "A deer lies opened with surgical care, and beside it stands a small tower of bones.",
    "Mother Hesper is gathering mushrooms and names each one aloud, including the ones that would kill a man.",
    "A shard of white metal is stuck high in a pine and hums when the wind is right.",
    "A hunters' shrine with fresh offerings: a knife, a candle, one small mitten.",
    "Dire wolves follow at a distance for an hour, unhurried, and then they do not.",
    "Two goblins are marking trees. One draws the arrow wrong and the other hits him with the paint pot.",
    "Rain turns the trail to soup. The only dry place is a hollow tree with somebody's initials and a date cut inside.",
    "A dying adventurer sits against a log with half a map, and wants to talk about his dog.",
    "Lights drift between the trees, politely, always a little to the left of the path.")
R.acontece("cidade",
    "Market day: a juggler who is not good, pig races behind the Last Lantern, and Pell's challenge, five smoked eels in one sitting. Nobody has done it and walked home.",
    "Liar's Night at the Last Lantern. The best tall tale drinks free for a month, and somebody tells one that is plainly true.",
    "Tobin, the smith's apprentice, follows {{user}} with a wooden sword and a speech he has practised.",
    "Old Tam the tanner is being chased out of a shop for the smell, again, with dignity.",
    "Court day in the square: Magistrate Pike fines a man for owning a goat, and then for having lost it.",
    "The curfew bell. Doors close one after another along the street, and one stays open.",
    "The reeve's lost cat crosses a roof with a whole trout, heading out of town.",
    "Two carters unload salt pork and curse Saltmere prices in language worth remembering.",
    "Sergeant Hob loses at dice and pays with a secret nobody asked for, about the night watch's boots.",
    "Children play a counting game at the well. When they see an adult they stop and start a different one.",
    "Sabeth Orr the assayer and Old Tam argue in the street about which of their trades stinks more, and ask {{user}} to settle it by smell.",
    "The forge is lit at an hour when it should not be. Through the shutter: one hammer, slow, and somebody big talking to himself.",
    em="Greywater")
R.acontece("cidade", "Pell the fishmonger has an eel, a dare and terrible judgement.", em="Greywater")
R.acontece("campo",
    "A farmer mends a fence for the third time this week and does not want to talk about what breaks it.",
    "A wedding on a farm: eleven guests, one fiddle, too much cider, and the lanterns hung low so that everybody can be counted.")

# motivos pequenos para viajar, ditos de passagem
R.gancho("saltmere", """A sheet on the guild board in a merchant's round hand: guard a salt wagon to Saltmere, five days, 2 gold each, food included. Under it, in another hand: 'ask why 2 gold'.""")
R.gancho("valecrest", """Two tinkers argue about a cousin who passed the entrance exam of Astralis Academy, in the capital: he arrived with one shoe, and now people hold doors for him and ask his opinion of wars.""")
R.gancho("khar_durim", """Bran Oakes weighs his last bar of dwarven steel and puts it back unsold. The dwarves stopped coming in autumn, and the merchants offer 15 gold to whoever walks to Khar-Durim and comes back
    with the reason.""", dia=2)
R.gancho("steppes", """A horse dealer with a wind-burned face says the beastfolk pay in silver and horses any outsider who can prove he has freed a slave, and that the whole steppe is gathering around one fire.""", dia=4)
R.gancho("lumenhold", """A family rests at the well with a sick grandfather on a handcart, still many days from Lumenhold, where a saint heals whoever waits long enough. They have a numbered ticket and show it to everyone.""", dia=1)
R.gancho("greenveil", """A pedlar of remedies swears that the elves of Greenveil pay a small fortune for any elf brought home from the slave pens, and ask nothing about how.""", dia=3)
R.gancho("reach", """A painted tin postcard is nailed up behind a bar: steam, lanterns, laughing people in hot water. EMBERWELL, it says, COME BEFORE THE MOUNTAIN DOES.""", dia=2)
R.gancho("nocturne", """Someone has paid for his ale with a coin of black glass. Nobody will take it, and nobody will throw it away.""", dia=6)

# como cada companheira daqui é longe de casa
FORA = {
    "Sela": "Away from the Wildmarch she walks with her back to walls and sleeps badly under roofs. Cities make her rude. She counts exits, prices and horses, sends coin north to Wren, and buys one useless beautiful thing a week, which she denies.",
    "Maddy": "Out of Greywater for the first time in her life, she wants to see everything by noon: writes prices and names in a new ledger, is cheated once and never twice, and goes quiet when a street smells like home.",
    "Wenna": "Far from the farm she wakes at four with nothing to feed. She judges every town by its bread and its dogs, finds work in an hour, and every few days asks how long the road back is, lightly.",
    "Isolde": "In big places she becomes careful: a hood, another surname, never the same inn twice. Libraries make her hungry and church bells make her stop talking. She knows a shameful amount about wine.",
    "Rook": "On the road she is at her best: first on watch, first to spend, a friend in every stable. She vanishes at night over the roofs and comes back with breakfast. Contracts, collars and long goodbyes make her ears go flat.",
    "Odile": "She travels like someone who was once rich: two dresses, three knives, letters of credit nobody has refused yet. She reads a room before her glove is off, and sits with her face away from anybody from Saltmere.",
    "Juniper": "She makes friends with cooks. In every town she trades a recipe for a recipe, writes to Millbrook twice a week, and tells the story of the road better than it happened. Cruelty to servants is what makes her stop smiling.",
    "Saffi": "Any square with a crowd is a stage. She earns supper walking a rope, steals one shiny thing per town and names it. Near Saltmere the jokes stop, and she keeps to the high side of every street.",
    "Delphine": "On the road she changes her accent at the gate, sleeps lightly and writes letters she burns. Nobody here knows what she was, and she does not yet know what to do with that.",
    "Mirela": "Away from the valley she stands a little straighter each week. She mends clothes for coin, reads every sign under her breath, and asks the price of small rooms. A carriage with a crest still empties her face.",
    "Pip": "She knows the thieves' marks on every doorframe and translates them for fun. She sleeps on window sills, puts aside half of what she steals for Tilly, and gets loud exactly when she is frightened.",
    "Mira": "In walled places she finds the chapel first, to know where it is, and then stays out of its sight. She asks about a boy of seven in every market as if by accident, ties her knots, and is better company on the road than at any table.",
}

# ---------------------------------------------------------------- Greywater em detalhe
ENTRADAS = [
("Place: Greywater",
 ["Greywater", "palisade"],
 "[Place - Greywater]\nA muddy frontier town of about 1,200 people on the river Grey, behind a log palisade "
 "with a north gate (facing the Wildmarch, two miles away) and a south gate (the road to Saltmere). Millbrook "
 "village lies three miles east. Around the town square: the well and the notice board, the Reeve's Hall, the "
 "guild post (a converted barn), the Last Lantern inn, Bran Oakes's forge, the little chapel of the Radiant "
 "Goddess and the market, where Pell the halfling sells river fish. The tannery by the river makes the east side "
 "stink. Since the children started vanishing there is a curfew at sundown, and the twelve town guards (Lv 6-12, "
 "dented mail, more interested in dice) close the gates at dark.", 2),

("Greywater NPC: Reeve Hollin",
  ["Hollin", "Reeve Hollin", "Master Hollin", "Reeve's Hall"],
  '[NPC - Reeve Hollin]\n'
  'The reeve of Greywater: fat, sweating, polite to anyone with money. Lv 9, Appraisal (E), Haggle (D). He posted a '
  'reward of 5 gold per missing child returned safe. He gambles, drinks before noon, dislikes questions about the '
  "town's accounts and changes the subject when someone mentions the night guard. He has a grown daughter he never "
  'talks about and a quiet clerk, Osric, who does all the real work. If cornered he begs, lies, then offers to '
  'betray whoever is weaker.', 2),

("Greywater: the guild post, Wren and Maddy",
 ["guild post", "Wren", "Maddy"],
 "[Greywater - guild post]\nA converted barn with a new sign and old bloodstains. Wren: old one-legged ranger "
 "(Lv 44, Tracking A, Longshot B), crossbow always on his lap, knows the Wildmarch better than anyone and teaches "
 "for a price or a favor. Maddy, his granddaughter (23): freckled, sharp-tongued, keeps the ledger and the rumors, "
 "secretly wants to leave Greywater and adventure. Board: rats in the granary (2 silver), wolves killing sheep (F, "
 "30 silver), beetle nest on Hollow Barrow's first floor (F, 40 silver), Moonbell flowers (5 copper each), escort "
 "to the salt mines (E, 1 gold), scout the goblin signs on the north road (E, 1 gold), the Millbrook children (40 "
  "silver from the guild plus the reeve's reward), the Red Hounds' captain Varrick dead or alive (C, 50 gold).", 2),

("Greywater: Wren's book of what does not stay dead",
 ["Wren's book", "stay dead", "strongest regeneration", "highest regeneration", "best regeneration", "monsters that regenerate", "monsters with regeneration", "creatures that regenerate", "creatures with regeneration", "regenerating monsters", "mend hound", "mend hounds", "scab bear"],
 "[Greywater - Wren's book]\nWren keeps a ledger that is not the guild's: beasts that got up again. He lost the leg to one of them, a mend hound, and it got up twice. He reads from it for a drink and a true "
 "story in return. What it says: ribbon worms in the wet ground under the willows; a pair of mend hounds that den in the walls of an old fort two hours up the north fork; a scab bear on the pine ridge "
 "above Webwood, 1 gold from the shepherds, nobody has collected; the skinless stag on the moor past Sallow Ford; trolls under the bridges of the old Dwarf Road, and an old wife of theirs whom even "
 "they are afraid of; on the King's Road something that was hanged nine times. Fire, acid and corruption keep such flesh open. On the last page is a place name in the far north and the word 'fed'. "
 "He closes the book there.", 0),

("Greywater: the Last Lantern inn",
 ["Last Lantern", "Nellie", "Nellie Pike"],
 "[Greywater - the Last Lantern]\nThe town's only inn: low beams, a fire that never goes out, mutton stew (4 "
 "copper) and thin ale (2 copper). A bed in the common room costs 10 copper, a private room 30. Owner Nellie Pike, "
 "40, a widow with a big laugh and a bigger cleaver; she feeds hungry newcomers on credit once and remembers who "
 "pays. Adventurers, trappers and off-duty guards drink here, and most of the town's rumors start at her bar.", 2),

("Greywater NPC: Bran Oakes, blacksmith",
 ["Bran", "Bran Oakes", "Tobin"],
 "[NPC - Bran Oakes]\nGreywater's blacksmith, a former sergeant of General Roderic's army: huge, bald, one ear "
 "missing, few words. Lv 27, Smithing (C), Greatsword (D). Sells a dagger for 2 silver, a short sword 5, a spear 3, "
 "a leather jerkin 4, a chain shirt 25, a belt of six throwing knives 3; repairs for copper. His apprentice Tobin (19) is clumsy and worships "
 "adventurers. Bran pays well for monster parts he can work: beetle shells, wolf fangs, spider silk. He armed eight hundred men and never made one blade that deserved a name; "
 "a drawing of a dagger has hung behind the bellows for eleven years. Good material and a man worth it would wake that up: he would argue about the price, and then forget it.", 2),

("Greywater NPC: Sabeth Orr, the assayer",
 ["Sabeth", "Sabeth Orr", "assayer"],
 "[NPC - Sabeth Orr]\nAssayer and dealer in ores, salts and reagents, 48, wide as her cart, grey plait, burned fingertips, a lens on a chain; stuck in Greywater since the dwarves "
 "stopped coming, in the lean-to beside the forge. Lv 12, Appraisal (D), Haggle (C). Sells star iron (15 silver for a dagger's worth), cold iron (6), black iron (2), quenching salts and "
 "etching reagents (5 the lot), borax, quicksilver. Buys clean alchemy without asking whose: cautery oil, etching reagent, cooling salve, ward-dampening reagent. Tests everything on her own tongue "
 "or a drop of acid, is honest to the grain, talks to her scales, and loses bets against Pell.", 2),

("Greywater NPC: Old Tam the tanner",
 ["Tam", "Old Tam"],
 "[NPC - Old Tam]\nTanner by the river, 66, bow-legged, smells like death and has stopped noticing, cheerful about it. Lv 8, Leatherwork (D). Cuts light armor that a man can climb in: boiled leather, "
 "nothing on the shoulders or the knees, 12 silver with a silk lining, ready the next day; Bran sets the rivets. He has wanted to line a coat with spider silk since his "
 "father told him about one. He measures customers with his hands and guesses how they will die, usually right.", 2),

("Greywater: who buys silk and brews",
 ["sell silk", "sell my silk", "sell the silk", "silk gown", "silk gowns", "silk veil", "silk apron", "silk bowstring", "surgeon's silk", "buyer for silk", "who buys silk"],
 "[Greywater - who buys silk and brews]\nGood silk is worth more than the town is used to, and few can pay. Madam Odile takes a gown (8 silver) or a veil at a glance and asks for a second in red. Bran would pay 9 for a "
 "fireproof silk apron, and wear it to bed. Wren wants silk bowstrings, Mother Hesper surgeon's silk and salves, Sabeth Orr oils and reagents. Reeve Hollin buys to be seen buying. The Saltmere "
 "carters take whatever is left, a third cheaper. Silk with no maker's name makes people curious: by evening three of them have asked where the worms are.", 0),

("Greywater NPC: Father Dunstan",
 ["Dunstan", "Father Dunstan"],
 "[NPC - Father Dunstan]\nPriest of Greywater's chapel: thin, sincere and dangerous. Lv 16, Heal (D), Appraisal "
 "(D), Holy Light (E). Heals for a silver or for 'a confession'. He writes to the Inquisition about every oddity, "
 "and a stranger whose status shows ??? would be reported within a day. He wants Mother Hesper burned as a witch "
 "and blames her for the missing children.", 2),

("Greywater NPC: Mother Hesper, the hedge witch",
 ["Hesper", "Mother Hesper"],
 "[NPC - Mother Hesper]\nAn old herbalist who lives in a crooked hut outside the palisade, by the willows. Lv 33, "
 "Herbalism (B), Hex (C), Animal Speech (C). Sells healing potions for 30 silver (cheaper than the chapel) and "
 "stranger things to those who ask right. She knows the old paths of the Wildmarch, the Moonbell glade and places "
 "nobody else visits, and she knows more than she says. Half the town calls her a witch; she enjoys it.", 2),

("Greywater: the Iron Wolves, a rival party",
 ["Iron Wolves", "Garret", "Garret Vance", "Sela", "Kell", "Brother Kell", "Jory"],
 "[NPC party - the Iron Wolves]\nAn E-rank adventurer party hungry for the children's bounty. Garret Vance (Lv 18, "
 "Swordsmanship D, Shield Bash E): handsome, arrogant, a noble's third son. Sela (Lv 16, Archery D, Keen Eyes E): "
 "sharp, sarcastic, the real brains. Brother Kell (Lv 14, Heal E, Smite E): a nervous young cleric. Jory (Lv 15, "
 "Pickpocket D, Sneak E): cheerful rogue who secretly sells caravan routes to the Red Hounds. They look down on "
 "newcomers, but they might hire a disposable one.", 2),

("Place: Millbrook",
  ['Millbrook', 'Aldo', 'Aldo Fenn', 'miller'],
  '[Place - Millbrook]\n'
  'A farming village of 300 three miles east of Greywater, with a watermill on Mill Creek. Most of the 23 missing '
  'children came from Millbrook and the farms around it, taken at night without a sound. Villagers have formed an '
  'angry militia with pitchforks and blame goblins, Mother Hesper and each other. Aldo Fenn, the jovial miller (Lv '
  "12), gives sweet buns to every child and knows everyone's business. Nan Purcell, the deaf village elder, notices "
  'more than people think. Everybody here has a small secret and is ashamed of it.', 2),

("Place: the Wildmarch near Greywater",
 ["Wildmarch", "forest edge", "Old Road", "Moonbell", "Moonbell glade", "the fork"],
 "[Place - the Wildmarch near Greywater]\nAt the forest edge the path splits three ways: north (the Old Road, "
 "toward the deep forest, the Red Hounds' camp and the goblin lands), east (toward Millbrook and, beyond it, "
 "woods nobody visits) and west (around the edge to the Hollow Barrow and Mother Hesper's willows). The edge is safe-ish "
 "by day. Deeper in: the Moonbell glade (glowing healing flowers, guarded by will-o'-wisps), goblin trail marks "
 "(scratched arrows on trees), and, far to the northwest, little towers of bones that hunters walk around.", 2),


("Dungeon: the Hollow Barrow",
 ["Hollow Barrow", "Barrow King", "barrow"],
 "[Dungeon - the Hollow Barrow, rank F]\nThe burial mound of a forgotten warlord, an hour west of Greywater. Five "
 "floors. Giant rats Lv 2-4 (Disease Bite F), skeletons Lv 3-6 (Bone Body F), and, since last month, a beetle nest "
 "on floor 1 (stag beetles and a Brood Beetle queen, Lv 9, Spawn Larva E). Floor 4: ghouls Lv 8 (Paralyzing Touch "
 "E). Boss on floor 5: the Barrow King, a skeletal warlord Lv 14 (Command Dead E, Iron Grip E); his chest holds the "
 "Barrow Blade, a cold iron sword that hurts spirits.", 2),

("Place: the Weeping Stones",
  ['Weeping Stones', 'Sister Vael', 'Vael', 'standing stones'],
  '[Place - the Weeping Stones]\n'
  'A ring of Sky Empire standing stones six miles past Millbrook, deep in the Wildmarch. The stones weep red sap, animals avoid the '
  'place and old people say never to sleep there. Something lies beneath, behind a door no adult has opened. Armed people have been '
  'camped around it for a month, digging, praying and losing patience: six guards (Lv 8-14), two far worse (Ashborn, Lv 24, Ember '
  'Skin C, Burning Fist D) and Sister Vael (Lv 42, Fire Rite B, Blood Ward C, Dominate Weak D), beautiful, serene and utterly mad. '
  'They want what is inside and will not say what they think it is. A beginner who attacks head-on dies or is captured; watching, '
  'timing and allies win here.', 2),

("Wildmarch: the Red Hounds' camp",
 ["Varrick", "Captain Varrick", "Kessel", "Kessel waystation"],
 "[Place - the Red Hounds' camp]\nThe bandit company holds the ruined Kessel waystation on the Old Road, half a "
 "day north of Greywater: 80 deserters behind a stockade. Captain Varrick (Lv 36, Twin Axes C, Rally D, Cruel "
 "Streak D): handsome, laughing, merciless. They rob caravans, take women and sell captives to Oskar Vell, and they "
 "pay Baron Molde a share to be left alone. Jory of the Iron Wolves feeds them routes.", 2),

]

# ---------------------------------------------------------------- Greywater e a floresta, segunda leva
ENTRADAS += [
("Greywater NPC: Pell the fishmonger",
 ["Pell"],
 "[NPC - Pell]\nA halfling fishmonger with a cart of river fish in Greywater's market, round, loud and nosy. Lv 5, "
 "Haggle (D), Gossip (E, he really has it). Sells eel at 3 copper, trout at 2, and rumors for a copper more. Bets "
 "anyone that they can't eat five smoked eels in one sitting. Terrified of goblins; his brother was taken by them "
 "years ago and he still leaves a fish at the north gate every week 'for luck'.", 2),

("Greywater NPC: Sergeant Hob and the guards",
 ["Hob", "Sergeant Hob"],
 "[NPC - Sergeant Hob]\nSergeant of Greywater's twelve guards. Lv 14, Spear (D), Iron Stomach (E). Lazy, a dice "
 "cheat, owes money to half the town, but when real trouble comes he stands his ground and expects his men to do "
 "the same. Hates some of the orders he gets, but has a family to feed. A "
 "bribe of 2 silver opens the gate after curfew; a friend gets it for free.", 2),

("Greywater NPC: Crake, Baron Molde's steward",
  ["Crake", "Moldehall"],
  '[NPC - Crake and Moldehall]\n'
  "Crake: Baron Molde's steward, thin as a whip, ink-stained fingers, smiles without his eyes. Lv 18, Contract "
  "Mastery (D), Hidden Dagger (D). Comes to Greywater every week on the baron's business, polite to everyone, and "
  "never forgets a name or a debt. Moldehall, the Baron's stone manor, stands a day northeast on a hill: twenty "
  'guards (Lv 10-20), a chapel where the Baron prays loudly, and cellars the servants do not discuss.', 2),

("Greywater NPC: Wenna, the frontier widow",
 ["Wenna", "Wenna's farm", "outlying farm"],
 "[NPC - Wenna]\nA widow of 26 who runs the farm closest to the forest, a mile north of the palisade, with two old "
 "farmhands. Tall, sunburned, blunt, shoots a hunting bow better than most guards (Lv 11, Archery D, Farming D). "
 "Refuses to move into town. Her fence is broken, her dog has been barking at the treeline every night this week, "
 "and she pays in meals, a dry bed in the hayloft and honest company.", 2),

("Greywater NPC: Gideon Marsh, the old adventurer",
 ["Gideon", "Gideon Marsh", "old map", "treasure map"],
 "[NPC - Gideon Marsh]\nA washed-up former B-rank adventurer who drinks in the corner of the Last Lantern. Lv 39 "
 "but rusty, Swordsmanship (C), Danger Sense (C), a ruined knee. He owns a half-burned map to the Fallen Spire, a "
 "piece of a Sky Empire city that crashed in the Wildmarch, where his whole party died. He will sell the map, trade "
 "it for a favor, or come along if someone gives him a reason to stop drinking.", 2),

("Greywater NPC: Fennick the bard",
 ["Fennick"],
 "[NPC - Fennick]\nA traveling bard staying at the Last Lantern, dandy hat, three-stringed lute, enormous ego, "
 "terrible rhymes. Lv 7, Performance (D), Run Away (C). He follows anyone who looks like a future legend so he can "
 "write the ballad, and he improves every story he hears. Annoying, cowardly, oddly useful: he hears everything "
 "and everyone underestimates him.", 2),

("Greywater: small joys and side jobs",
 ["market day", "Liar's Night", "side job", "odd job", "chores"],
 "[Greywater - small joys and side jobs]\n- Market day (every sixth day): farmers, a juggler, pig races behind the "
 "Lantern, Pell's eel challenge.\n- Liar's Night at the Last Lantern: tall-tale contest, the winner drinks free for "
 "a month; Fennick always loses.\n- Tobin, Bran's apprentice, begs adventurers to teach him to fight.\n- Maddy "
 "trains alone with an old sword behind the barn at dawn and would die before admitting it.\n- Odd jobs: chop wood "
 "for Nellie (meal and 5 copper), fix Wenna's fence, carry hides for Old Tam the tanner (who smells like death), "
 "find the reeve's lost cat (it lives with Mother Hesper now and refuses to leave).", 2),

("Wildmarch: hunting grounds near Greywater",
 ["hunting ground", "hunting grounds", "Redroot", "Redroot Hollow", "anthill", "ant hill", "Beetle Grove",
  "Webwood", "Webwood Ravine", "Hornet Cliffs", "Boar Wallows", "Old Tusk", "owlbear den"],
 "[Wildmarch - hunting grounds]\n- Redroot Hollow (west fork, 1 hour): giant ant hills, dozens of ants (Lv 1-3); "
 "their queen (Lv 12, Hive Command E, Royal Jelly E) sits deep in the largest mound.\n- Beetle Grove (north fork, "
 "1 hour): stag beetles (Lv 3-5) and an old rhinoceros beetle (Lv 10, Iron Carapace D).\n- Webwood Ravine (north, "
 "3 hours): forest spiders (Lv 4-7) and their broodmother (Lv 18, Web Prison D, Poison Bite D); old cocoons hold "
 "dead adventurers' gear.\n- Hornet Cliffs (east, 2 hours): killer hornet swarms (Lv 8-12); the queen (Lv 16) "
 "carries Flight (D).\n- Boar Wallows (west, 2 hours): wild boars and Old Tusk (Lv 15, Charge D, Thick Hide D).\n- "
 "The owlbear den (north, half a day, near the Old Road): one owlbear (Lv 24, Maul C, Terrifying Roar D).", 2),

("Wildmarch: where fire, ice and corruption live",
 ["fire skill", "fire skills", "ice skill", "ice skills", "corruption skill", "corruption skills", "lightning skill", "attack skills", "elemental", "Scorched Bank", "Coldwater", "Split Pines", "Grey Orchard"],
 "[Wildmarch - where fire, ice and corruption live]\n- The Scorched Bank (an hour northwest, along the marsh): bellows toads in the reeds, coal badgers in the clay above them.\n- Coldwater (two hours north, a "
 "spring-fed pool that is wrong in summer): rime herons, a family of white otters.\n- The Split Pines (the ridge above it): storm martens; razor swifts over the open slope, a boulder mole under it.\n- "
 "The Grey Orchard (an hour east of the Hollow Barrow, a farm nobody buys): blight crows, a grave mantis among the family headstones, and at the end of the rows a withered dryad who was not "
 "always one.\nHunters go to each of these for one thing and leave before dark. Each is a day out and back, not more.", 0),

("Wildmarch: the Fallen Spire",
 ["Fallen Spire", "sky-golem", "sky golem"],
 "[Place - the Fallen Spire, rank C]\nA tower of the Sky Empire that crashed deep in the Wildmarch a thousand years "
 "ago and now leans out of the earth at an impossible angle, a day and a half north of Greywater. Inside: tilted "
 "halls, stairs that walk on walls, floating dust and old traps. Guardian: a sky-golem of white metal (Lv 30, Arc "
 "Beam C, Self-Repair D). Treasure: a skill crystal of Gale Step (C), Skyforged bracers, and walls covered in "
 "glowing glyphs shaped exactly like status windows. Gideon Marsh's party died on the third floor.", 2),
]

# ---------------------------------------------------------------- Chefes, apex e personagens sensuais
ENTRADAS += [
("Apex: the Hanged Oak",
 ["Hanged Oak", "treant", "corrupted tree"],
 "[Apex - the Hanged Oak]\nAn ancient oak corrupted by Sky Empire runoff, ruling a dead clearing a day north of "
 "Greywater. Lv 46, rank B threat. Skills: Root Grasp (C), Strangling Branches (B), Sap Drain (C: heals itself from "
 "what it holds), Seed of Thorns (C). It hangs its victims in its branches like fruit and lets them rot slowly; "
 "goblins worship it and leave offerings. Wolves, deer and birds avoid the whole valley. Burning it is very hard: "
 "its sap is wet and its heart is a glowing amber knot deep in the trunk.", 2),

("Apex: the Ghost Stag",
 ["Ghost Stag", "white stag", "spirit stag"],
 "[Apex - the Ghost Stag]\nThe spirit-king of the Wildmarch: a towering white stag with antlers of pale light, seen "
 "only at dawn and dusk. Lv 58. Skills: Spirit Body (B), Forest Ward (B), Moonlight Lance (B), Blessing of the Wild "
 "(A, given only to one it judges worthy). It is not evil; it punishes those who poison the forest, which is why it "
 "hates the Hanged Oak, the Covenant and the Butcher. Killing it would bring a terrible curse and an incredible skill.", 2),

("Greywater: the Rosehip House",
 ["Rosehip House", "Odile", "Madam Odile"],
 "[Greywater - the Rosehip House]\nA discreet brothel in a whitewashed house by the river, with red lanterns and a "
 "bathhouse in the back. Madam Odile (40s, voluptuous, velvet voice, Lv 22, Charm C, Read People C) runs it. Four "
 "women work there: Juniper (cheerful redhead, loves stories), Saffi (catfolk, playful and wicked), Delphine (cold "
 "blonde beauty, the most expensive) and Mirela (shy, new, in debt to Crake). Prices: 3 silver an hour, a night 1 "
 "gold. Secrets: Delphine is a Lantern Society informant; Mirela's debt contract belongs to Baron Molde, and she "
 "will be sent to Moldehall soon unless someone pays or frees her. Odile hears every secret in Greywater.", 2),

("Greywater NPC: Isolde the sorceress",
 ["Isolde"],
 "[NPC - Isolde]\nA traveling sorceress staying in the best room of the Last Lantern: tall, black hair to her hips, "
 "violet eyes, a dress slit to the thigh and a smile that promises trouble. Lv 35, Arcane Bolt (C), Glamour (C), "
 "Mana Sense (B). She flirts with anyone interesting and is hunting for the Fallen Spire's glyphs, which she "
 "believes explain the System. She can sense a ??? skill at a glance, and she is far more curious than afraid. "
 "Possible ally, rival or lover.", 2),

("Greywater NPC: Rook, catfolk mercenary",
 ["Rook"],
 "[NPC - Rook]\nA catfolk mercenary, 24, hired as a caravan guard: black ears and tail, golden eyes, lean and "
 "curvy, light armor that shows a lot of skin 'for mobility'. Lv 28, Dual Daggers (C), Pounce (C), Night Vision "
 "(D). Playful, teasing, shameless, loyal to coin until she likes someone. She arrives with the Saltmere caravan and "
 "gets bored very fast in Greywater.", 2),

]

# ---------------------------------------------------------------- Eventos sombrios: goblins, nobres corruptos e outros
ENTRADAS += [
("Event: the Brightwater farm raid",
  ['Brightwater', 'Brightwater farm', 'farm raid', 'raided farm', 'Hale family'],
  '[Place - Brightwater farm]\n'
  'The Hale family farm, alone a mile west of Greywater: barley, two pigs, a loud dog. Old Hale is stubborn and '
  'proud; his two grown daughters, Ada (quick with a pitchfork) and Bree (engaged, impatient); his son Will, a '
  'stammering stablehand braver than he thinks. They have 3 silver and an old sword to offer, and the best cider in '
  'the valley.', 0),

("Goblins: Thornhollow, the forward camp",
 ["Thornhollow", "Gutrag", "forward camp", "raiding camp"],
 "[Thornhollow - a goblin forward camp]\nA raiding camp of about 60 goblins dug into a ravine 4 miles northwest of "
 "Greywater, a daughter of the Gnashing Warren. Led by the hobgoblin Gutrag One-Ear (Lv 16; skills: Ambush Command, "
 "Thick Hide, War Cry), a scarred brute who wears a noble's stolen breastplate. Castes present: hunters, two "
 "wolf riders, a hedge shaman (Rot Curse, Fear Totem), three haulers, the keepers of the pens, and a pair of smiths. "
 "Layout: thorn palisade and spike pits at the mouth, sentries in the trees, a cookfire cave, tunnels to the pens in the back where captives from raids are chained before being marched to the Warren. Every 10 days a "
 "train of captives leaves for the Warren under heavy guard. Taking the camp gives many skills to steal "
 "(Night Vision, Stealth, Ambush Command, Rot Curse) and frees the captives still alive.", 0),

("Event: the night assault on Greywater",
 ["night assault", "palisade attack", "siege of Greywater", "goblin horde", "war drums"],
 "[Event - the night assault on Greywater]\nOnly if goblin pressure keeps rising and Thornhollow stands. Warnings "
 "first: war drums in the forest at night, a sentry found with his throat cut, Sergeant Hob doubling the watch. "
 "Then, on a moonless night, 80-120 goblins with wolf riders and a bugbear hit the north palisade with ladders and "
 "fire arrows while a smaller group slips in through the drainage ditch by the tannery. Chaos: houses burning, "
 "militia dying, women dragged toward the gate. The guild post, the Last Lantern and the chapel become strongholds. "
 "A defender who holds the breach or kills the bugbear becomes a local hero (and gains the Reeve's attention); "
 "if the town falls, a third of it burns and dozens are carried off.", 0),

("Corruption: Baron Molde's tithe to the goblins",
 ["tithe cart", "goblin tithe", "Molde's tithe", "Molde's pact", "black tithe"],
 "[Secret - Baron Molde's pact with the goblins]\nBaron Hadrik Molde pays the Gnashing Warren a 'black tithe' so "
 "the goblins never raid his own estates: every new moon a closed cart leaves Moldehall with convicts, debtors who "
 "could not pay and anyone who angered the baron, hooded and chained, plus barrels of salt pork. Crake arranges it; "
 "four of the baron's men drive the cart to a standing stone in the Wildmarch, where goblin keepers take the "
 "prisoners. In return Molde receives raw silver from the Warren's deep tunnels. Proof exists: Crake's ledger "
 "(names, dates, weights of silver) kept in a locked desk at Moldehall. Exposing it to Princess Seraphine or the "
 "Inquisition would destroy the baron - and make Crake desperate enough to hire killers.", 0),

("Corruption: Magistrate Corwin Pike",
 ["Pike", "Corwin Pike", "Magistrate Pike", "magistrate", "court day", "verdict", "verdicts"],
 "[Corrupt NPC - Magistrate Corwin Pike]\nThe baron's magistrate who holds court in Greywater on the first day of "
 "each week. Plump, soft-spoken, with ink-stained fingers and a weakness for sweet wine. Every verdict has a price: "
 "5 silver turns a hanging into a fine, 2 gold turns a fine into a hanging for someone else. He sentences vagrants "
 "and debtors to 'indenture' and sells them to Oskar Vell's slave caravans or to the black tithe. He is a coward: "
 "threatened, he betrays anyone; bribed, he can make a crime disappear or put a writ on an enemy. He keeps a "
 "mistress at the Rosehip House (Juniper, who hates him and would talk).", 0),

("Moldehall: the dungeon and the question room",
 ["Moldehall dungeon", "question room", "Grimsby", "jailer", "the pit cells", "Moldehall cells"],
 "[Moldehall - the baron's dungeon]\nUnder the baron's manor, a day northeast of Greywater. Wet cells cut in "
 "the rock, the 'pit' where prisoners are lowered on a rope, and the question room: rack, hot irons, thumbscrews, "
 "a drain in the floor. The jailer Grimsby (bald, gentle-voiced, Lv 14, skills Pain Reading and Iron Grip) tortures "
 "with patience and enjoys it; he writes down confessions before they are spoken. Currently held: a Lantern "
 "Society courier who knows Seraphine's agent in Greywater (Delphine), two poachers, and anyone {{user}} lets the "
 "baron's men catch. Way in: the kitchen well, a bribed guard (Edric, gambler, deep in debt), or the tithe cart.", 0),

("Event: the debt seizure",
 ["debt seizure", "seizure", "bailiffs", "debt collectors", "Ashby", "Ashby family"],
 "[Event - the debt seizure]\nAfter a bad harvest the Ashby family (a widow, Hester, and her three grown children) "
 "owes the baron 8 silver in back rent. Crake arrives in the square with six bailiffs and Magistrate Pike's writ: "
 "the land is forfeit and the family is 'indentured'. Their daughter Lysa is picked out for the Rosehip House, the "
 "sons for the next slave caravan. The square watches and does nothing. {{user}} can pay the debt, fight the "
 "bailiffs (an outlaw act with consequences), forge or steal the writ, or blackmail Pike. If nothing is done, the "
 "family is gone within the week and the town grows a little more afraid.", 0),

("Event: Oskar Vell's slave caravan at Kessel",
 ["slave caravan", "Kessel caravan", "caravan of slaves", "chained wagons", "Brusk"],
 "[Event - the slave caravan]\nEvery few weeks a caravan of Oskar Vell rests at the Kessel waystation on its way to "
 "Saltmere: four wagons of shackled people (indentured debtors, captured villagers, prisoners bought from Pike), "
 "guarded by twelve mercenaries under Brusk, an ex-legionnaire with a ruined nose (Lv 20, Shield Wall, Iron Skin). "
 "The Red Hounds take a cut to leave it alone. Freeing the slaves makes a powerful enemy of Oskar Vell and the "
 "Blackwake, earns a few desperate allies, and exposes how many of the 'indentured' came from Greywater.", 0),

("Event: the false goblins",
 ["false goblins", "goblin masks", "masked raiders", "fake raid"],
 "[Twist - the false goblins]\nNot every 'goblin raid' is goblins. Some nights, Red Hound riders in crude goblin "
 "masks and hide cloaks hit isolated homesteads for Crake: they take young people the baron wants to sell and leave "
 "goblin arrows behind. Clues: shod horse tracks, a boot print far too big for a goblin, a mask dropped in the mud, "
 "and the fact that the real goblins never take the pigs. Unmasking them ties the Red Hounds to Moldehall.", 0),

("Moldehall: the blood pit",
 ["blood pit", "fighting pit", "pit fights", "pit fighter", "arena", "gladiator"],
 "[Moldehall - the blood pit]\nIn an old quarry behind the manor, the baron's guests bet on fights: prisoners "
 "against prisoners, prisoners against caged monsters (a starving owlbear, giant ants, a captured hobgoblin), and "
 "volunteers for coin. Winners earn gold or freedom; losers feed the beasts. Fighting there is a fast way to level, "
 "steal monster skills and meet the region's nobility - including Lord Vintry, a guest from Lorvane who buys strong "
 "fighters for Prince Edmund.", 0),

("Event: the drowned shrine murders",
  ['drowned shrine', 'drowned girls', 'river murders', 'Sallow Ford', 'Mother of Waters'],
  '[Place - Sallow Ford]\n'
  'A hamlet on the river south of Greywater. Young women have been found drowned with river stones in their mouths, '
  'about one every new moon. People leave bread at an old shrine that the river swallowed and tell outsiders it was '
  'an accident. Old Benedek the herbalist is kind and spry for his age; Marthe, a widow, keeps the inn and never '
  'looks at the water; Corl the ferryman refuses to cross after dark. Something does live under the shrine: the '
  'Mother of Waters (Lv 28, Drowning Grasp C, Voice Mimic C), and it can be spoken to.', 0),

("Event: the plague cart",
  ['plague', 'grey cough', 'plague cart', 'quarantine', 'sickness'],
  '[Event - the grey cough]\n'
  'A wasting cough: grey spit, fever, cold hands, death in a week for the weak. Father Dunstan calls it a '
  'punishment, the reeve wants to close the poor street, Mother Hesper says it can be cured. Healing magic slows it '
  'and does not end it.', 0),
]

# ---------------------------------------------------------------- Romance e relações
# Entradas com chaves secundárias: só entram quando o nome da personagem E um assunto romântico aparecem juntos.
def coracao(nome, chaves, texto):
    return (f"Heart: {nome}", chaves, f"[Romance - {nome}]\n{texto}", 0, AMOR)

ENTRADAS += [
coracao("Maddy", ["Maddy"],
 "Wants: to be taken seriously as a fighter and to leave Greywater someday. Teases to hide interest; blushes and "
 "gets angry when caught staring. The way in: train with her at dawn or take her on a real hunt. She falls hard and "
 "stays loyal, but gets fiercely jealous of the Rosehip girls and Isolde. First kiss would be after a fight, "
 "bloody and laughing."),
coracao("Sela", ["Sela"],
 "Sarcastic, guarded, allergic to flattery and to anyone who tries to own her. Respects skill, honesty and men who keep "
 "their word. Stages: rival who mocks him; reluctant partner who trusts his aim before his words; friend who shares "
 "food and silence; first kiss in a heated moment she later pretends never happened; jealousy she denies (Rook, "
 "Isolde, the Rosehip girls); a real night together in which she drops the armor; finally saying it out loud, badly, "
 "and choosing him. She will not be rushed and walks away from pressure, but when she falls she is fiercely loyal, "
 "possessive, and teasing in private. Once lovers, she is bold and playful."),
coracao("Wenna", ["Wenna"],
 "A widow of two years, lonely, practical, blunt. Won't play games: if she wants a man she says so. Values help on "
 "the farm and someone who comes back alive. Passionate once she lets go, afraid of losing another man to the forest."),
coracao("Nellie", ["Nellie", "Nellie Pike"],
 "Warm, bawdy, motherly flirt who teases every young adventurer. Behind the jokes, she misses being wanted. A late "
 "night helping her close the inn, a shared bottle and an honest talk can turn the teasing into something real."),
coracao("Isolde", ["Isolde"],
 "Plays seduction as a game of power and curiosity: she wants to know what {{user}}'s strange skill is and is "
 "willing to bargain with her body and secrets. Enjoys teasing, control and being challenged. Falling for him for "
 "real would scare her - and make her dangerous to anyone who threatens him."),
coracao("Rook", ["Rook"],
 "Catfolk mercenary, shameless and playful: flirts openly, sleeps where she likes, steals food and kisses. Hates "
 "being owned or tied down; respects strength and freedom. Purrs when happy (and is mortified if he notices)."),
coracao("Madam Odile", ["Odile", "Madam Odile"],
 "Sells pleasure but almost never gives herself; the rare man she chooses gets her full attention for a night. "
 "Values secrets, discretion and power: bring her information or rid her of the baron's men and she becomes an ally "
 "and perhaps a lover."),
coracao("Juniper", ["Juniper"],
 "Cheerful courtesan, loves her work when the client is kind, laughs in bed. Hates Magistrate Pike, her regular. "
 "Dreams of opening a bakery. Can become a sweet, uncomplicated lover and a source of gossip."),
coracao("Saffi", ["Saffi"],
 "Catfolk dancer at the Rosehip House, playful and acrobatic, collects shiny things and other people's stories. Treats love "
 "as a game - until someone treats her as more than a toy."),
coracao("Delphine", ["Delphine"],
 "Cold, elegant, and a spy for Princess Seraphine. Uses seduction as a tool and never mixes it with feelings. If "
 "{{user}} discovers her secret and keeps it, she may come to him for real - which would be her greatest risk."),
coracao("Mirela", ["Mirela"],
 "Trapped in the Rosehip House by a debt to the baron, she does not want to be there. She is not available as a "
 "purchase; she warms only to kindness without demands. Paying her debt or freeing her can lead, slowly, to deep "
 "trust and a tender, shy romance on her own terms."),
coracao("Sister Vael", ["Vael", "Sister Vael"],
 "Seduction is one of Vael's weapons: she offers pleasure and power to bind people to the Covenant. Sleeping with "
 "her is possible and dangerous - she will try to mark {{user}}'s soul and learn his skill."),
("Greywater: the Harvest Lantern festival", ["Harvest Lantern", "festival", "harvest festival", "lantern festival"],
 "[Event - the Harvest Lantern festival]\nAt the end of the harvest, Greywater lights paper lanterns on the river and "
 "the square fills with music, cider, dancing and couples slipping away into the barns. Custom: a woman who gives a "
 "man her ribbon wants him to find her later. Maddy, Wenna, Nellie, Juniper and Saffi all attend; Isolde watches from "
 "the inn balcony; Rook and Pip work the crowd; Delphine walks alone by the river; Mirela, if free, dances for the "
 "first time in years. Every woman who cares for {{user}} may give him her ribbon - or pointedly not - each in her own "
 "way (Maddy throws it at his face, Wenna ties it on his wrist, Sela tucks it in his quiver and says nothing), and he "
 "can only find one of them at the end of the night; the others will know who it was by morning. A good time for "
 "confessions, rivalries and a fight with drunk Iron Wolves.", 0),
("Greywater: the hidden bathing pool", ["bathing pool", "hidden pool", "swimming", "bathe", "bathing"],
 "[Place - the hidden bathing pool]\nA warm spring pool among rocks half a mile up the river, known to local women, "
 "who bathe there on hot evenings. Stumbling on it can be awkward, funny or an opportunity; the women react according "
 "to who they are (Maddy throws rocks, Rook invites him in, Wenna stares him down, Isolde pretends not to notice).", 0),
]

# ---------------------------------------------------------------- Sela, companheira e par romântico
ENTRADAS += [
("Sela: who she really is", ["Sela", "Sela Marren"],
 "[Character - Sela Marren, 24, archer of the Iron Wolves (Lv 16, Archery D, Keen Eyes E)]\nDaughter of a poacher from "
 "the Wildmarch. When she was 14, Baron Molde's men caught her father hunting deer on the baron's land and hanged him "
 "from an oak by the forest road, as an example; the order was signed by the steward Crake. Old Wren, her father's "
 "friend, took her in and taught her the bow. She keeps her father's bone arrowhead on a cord and never fires it. "
 "Secrets: at 16 she shot one of the baron's huntsmen while fleeing, and a forgotten warrant for 'the poacher's girl' "
 "still exists at Moldehall; she joined the Iron Wolves only for coin, despises Garret (a noble's son) and is saving "
 "to buy back her father's cabin. Hidden potential: her Keen Eyes can awaken into a rare wind-reading talent that lets "
 "her arrows bend in flight. Habits: hums when she fletches, hates rain, steals the last piece of meat, talks to her "
 "bow, sleeps with a knife. Never makes her a damsel: she saves {{user}} as often as he saves her.", 2),

("GM: Sela's companion arc", ["Sela", "Sela Marren"],
 "[GM - Sela's arc. Follow the living world pacing; each event needs her present or a reason to happen, never all at "
 "once, and her choices are her own.]\n"
 "1) {greywater} The wager: at the Last Lantern she mocks {{user}} and bets a silver she can outshoot him; win or lose, she starts watching him.\n"
 "2) {greywater} The split: in the Iron Wolves' ambush thread, Garret orders a retreat and leaves her behind, pinned down; if {{user}} "
 "helps, she quits the party that night and offers to 'hunt with him for a while, for coin'.\n"
 "3) {greywater} The hanging oak: she takes him to the oak where her father died and tells the story; trust deepens.\n"
 "4) The warrant: one of the baron's men recognizes her; bounty hunters or bailiffs come for 'the poacher's girl'.\n"
 "5) {greywater} Fever night: a spider bite or poisoned blade lays her low; she rambles about her father and about {{user}}; only "
 "Mother Hesper's remedy saves her.\n"
 "6) {greywater} Crake's name: she learns who signed the order and wants him dead; {{user}} must choose with her - murder, "
 "blackmail with the tithe ledger, or justice through the princess.\n"
 "7) The awakening: in a desperate fight her arrow bends in the wind; her talent wakes.\n"
 "8) {greywater} The Ghost Stag: her childhood dream is to see the spirit stag; a hunt that becomes a test of mercy.\n"
 "9) {greywater} The festival ribbon: at the Harvest Lantern festival she pretends not to care, then gives him her ribbon at the last moment.\n"
 "10) {greywater} The cabin: with enough coin they can buy back her father's cabin in the Wildmarch - a home base for the party.\n"
 "After (2) she is a permanent party member unless betrayed; she argues, jokes, keeps watch, and gives her opinion "
 "on his choices and on other women.", 0),
]

# ---------------------------------------------------------------- As outras paixões: passado e arco de cada uma
# Mesmo formato da Sela: "quem ela é" (fica 2 mensagens depois de citada) e o arco em etapas.
ENTRADAS += [
("Maddy: who she really is", ["Maddy", "Madelyn"],
 "[Character - Madelyn 'Maddy' Ashcombe, 23, Wren's granddaughter (Lv 6, Ledger Memory E, Swordsmanship: latent)]\n"
 "Her father Corin, Wren's son and a guild ranger, went down into the Hollow Barrow eight years ago and never came "
 "back; her mother left Greywater with a minstrel soon after. Wren raised her among maps and bounty notices, and she "
 "knows every rumor, price and name in the valley by heart. Secrets: under a loose floorboard she keeps a boot full of "
 "coins for the day she leaves; in the back of the ledger she writes adventure stories about a heroine called 'Red "
 "Mags', and lately the hero in them looks a lot like {{user}}; she trains with her father's old sword every dawn. "
 "Hidden potential: a real swordswoman's talent, and a memory that can awaken into a tactician's skill. Habits: pencil "
 "behind the ear, chews the end of her braid when nervous, insults the people she likes, sings terribly, brave to "
 "the point of stupidity. She refuses to be left behind twice.", 2),
("GM: Maddy's arc", ["Maddy", "Madelyn"],
 "[GM - Maddy's arc. One event at a time, following the living world pacing.]\n"
 "1) {greywater} Dawn sparring: he catches her training behind the barn; she demands he teach her or never speak of it.\n"
 "2) {greywater} The stowaway: she sneaks after one of his hunts in oversized borrowed armor; clumsy at first, she saves him once.\n"
 "3) {greywater} Red Mags: he finds her stories in the ledger; mortified, she throws the ledger at him, then asks if he read the ending.\n"
 "4) {greywater} Her father's badge: on floor 4 of the Hollow Barrow lie Corin's ranger badge and journal - he died holding off "
 "ghouls so his party could flee. She cries, then insists on facing the Barrow King herself.\n"
 "5) {greywater} Wren falls: the old ranger is badly hurt (wolves, Red Hounds or a goblin raid); she must choose between nursing "
 "him and her dream, and Wren tells her to go.\n"
 "6) First kiss after a fight, bloody and laughing.\n"
 "7) Awakening: in a battle where she starts giving orders, her first real skill wakes (Swordsmanship E or Tactics E).\n"
 "8) {greywater} The road: if he asks, she leaves Greywater with him, Wren's blessing and her boot of coins, and becomes the "
 "party's quartermaster and second blade.", 0),

("Wenna: who she really is", ["Wenna", "Wenna Marsh"],
 "[Character - Wenna Marsh, 26, frontier widow (Lv 11, Archery D, Farming D, Animal Handling E)]\n"
 "A miller's daughter from Kessel who married Hal Marsh, a hunter, at nineteen and followed him to the farm at the "
 "forest's edge. Two years ago Hal went into the Wildmarch after a wounded stag and never came back; no body was "
 "found. She kept the farm alive with two old farmhands (Bertil, and Moss who is deaf), a grey wolfhound called Ash "
 "and a stubborn mule called Duchess. Secrets: she still sets Hal's place at the table on his birthday; deep in the "
 "forest she found his hunting marks carved on trees, pointing north toward Thornhollow, and told no one; Crake has "
 "offered twice to 'buy' her land, and the second time he threatened her. Hidden potential: her way with animals can "
 "awaken into beast taming (she could stable and tame giant beetles). Habits: up before dawn, swears like a soldier, "
 "laughs loudly and rarely, bakes black bread, hates pity. She says what she wants straight out and expects the same.", 2),
("GM: Wenna's arc", ["Wenna", "Wenna Marsh"],
 "[GM - Wenna's arc. One event at a time.]\n"
 "1) {greywater} The barking dog: Ash barks at the treeline because Thornhollow goblin scouts are watching the farm; a night "
 "watch together at the broken fence.\n"
 "2) {greywater} Supper and the hayloft: honest company, black bread and stew; she talks about Hal for the first time.\n"
 "3) {greywater} Hal's marks: she shows him the carved trees and asks him to go north with her.\n"
 "4) {greywater} Thornhollow: in the goblin camp they find Hal's bow and his bones. Grief, a burial on the farm hill, and at "
 "last she lets him go.\n"
 "5) {greywater} Crake's deed: the steward sends men with a forged deed; {{user}} helps her fight it (Pike's court, blackmail or steel).\n"
 "6) {greywater} The race for the harvest: bringing in the wheat together before the goblins raid the outlying farms.\n"
 "7) Straight talk: she tells him plainly that she wants him in her bed, and asks if there is anyone else. She will "
 "not be lied to.\n"
 "8) {greywater} Home: the farm can become the party's base, with beetle stables and a room for him. She makes him promise to "
 "come back from every hunt.", 0),

("Isolde: who she really is", ["Isolde", "Isolde Varenne"],
 "[Character - Isolde Varenne, 31, exiled sorceress (Lv 35, Arcane Bolt C, Glamour C, Mana Sense B)]\n"
 "The brightest student of the Seven Lamps Academy in Valecrest, until she and her teacher and lover, Master Aurel "
 "Corvane, began copying the System's glyphs from ancient ruins and trying to write skills onto people. The Church "
 "called it heresy: Sister Ines' inquisition burned Corvane alive, and Isolde escaped with his notes. Secrets: from her "
 "nape to her hips runs a glowing glyph tattoo, her one experiment on herself; it gave her Mana Sense, but it is "
 "slowly burning her life away and flares with pain when she overuses magic. Only the complete glyphs of the Fallen "
 "Spire might fix it, and {{user}}'s ??? skill might save her or kill her. Hidden potential: healed, the tattoo could "
 "become a second, unique skill. Habits: reads in the bath, drinks wine at breakfast, never admits being cold or "
 "afraid, presses a flower from every place she visits, sleeps badly. Her teasing is armor; her loneliness is real.", 2),
("GM: Isolde's arc", ["Isolde", "Isolde Varenne"],
 "[GM - Isolde's arc. One event at a time.]\n"
 "1) {greywater} The reading: she invites him to her room to 'read' his skill - a test, a flirt and a bargain at once.\n"
 "2) {greywater} The bargain: what she knows about the System, in exchange for an escort to the Fallen Spire.\n"
 "3) The tattoo: after a fight her glyph flares and she collapses; he sees her back, and she tells him the truth.\n"
 "4) {greywater} The inquisitor: Sister Ines comes to Greywater hunting 'the Valecrest witch'; he must hide her, lie for her or "
 "bargain with Ines.\n"
 "5) {greywater} Corvane's notes: someone steals them (Delphine, for the princess); Isolde suspects {{user}} first.\n"
 "6) {greywater} The Fallen Spire: before the glyph walls she could heal herself by draining part of his ??? skill. She must "
 "choose, and so must he.\n"
 "7) The confession: she admits she fell for him and hates how much it scares her. Hurt or betrayed, she becomes his "
 "most dangerous enemy.", 0),

("Rook: who she really is", ["Rook"],
 "[Character - Rook, 24, catfolk mercenary (Lv 28, Dual Daggers C, Pounce C, Night Vision D)]\n"
 "Named after the Rookery, the Saltmere slum of wrecked ships where she grew up stealing fish beside Saffi, another "
 "orphan. At fifteen she joined the Gull Company, a band of sell-swords that became her only family. Three years ago "
 "Varrick, then their ally, sold the company's route to bandits, and Rook was the only one who crawled out alive. "
 "Secrets: she came north because she heard Varrick now leads the Red Hounds; she owes the Drowned Hand 30 gold for "
 "her passage, and they will come to collect; she keeps the Gull Company's torn banner in her pack and sleeps on it. "
 "Hidden potential: Pounce can awaken into a shadow leap that crosses short distances in a blink. Habits: naps in "
 "sunbeams and on rooftops, steals food from his plate, hates baths but loves hot springs, purrs when happy and denies "
 "it, counts her coins every night. She runs from cages, contracts and anyone who tries to own her.", 2),
("GM: Rook's arc", ["Rook"],
 "[GM - Rook's arc. One event at a time.]\n"
 "1) {greywater} Bored to death: she challenges {{user}} to a spar, a drinking contest or a race to the top of the chapel roof; "
 "the loser buys dinner.\n"
 "2) The caravan job: they guard a wagon run together; she fights like a storm and flirts like one.\n"
 "3) {greywater} Varrick's name: she learns he leads the Red Hounds and goes after him alone; {{user}} must stop her or follow.\n"
 "4) The wound: badly hurt, she lets him tend her, and purrs in her sleep.\n"
 "5) The collector: the Drowned Hand sends someone for her debt; she would rather run than ask for help.\n"
 "6) {greywater} Saffi: an old Rookery quarrel bursts out; they fight like sisters and make up drunk.\n"
 "7) The cage: someone (Oskar Vell, a noble, a contract) tries to own her; how {{user}} acts decides if she trusts him.\n"
 "8) Staying: for the first time in her life she stays somewhere because of someone. She may share him with a woman "
 "she likes, but she leaves if he tries to tie her down.", 0),

("Odile: who she really is", ["Odile", "Madam Odile", "Odette"],
 "[Character - Madam Odile, born Odette Lark, 44, mistress of the Rosehip House (Lv 22, Charm C, Read People C)]\n"
 "Twenty years ago she was the most celebrated courtesan of Saltmere's Gilded Terrace and the companion of Councilman "
 "Aldric Fane of the Nine Purses. When Fane had a rival drowned in front of her, she fled north with his black book, a "
 "ledger of bribes, murders and debts of half the Council, and used a few of its pages to buy a new life in Greywater. "
 "Secrets: the book is hidden in the bathhouse boiler; she pays Crake for protection while quietly gathering proof "
 "against the baron; she refuses to put an unwilling woman to work, so she has hidden Mirela in the kitchen behind "
 "Crake's back. Hidden potential: Read People can awaken into a true lie sense. Habits: wine at sunset on her "
 "balcony, cheats at cards, calls every man 'darling' except the ones she likes, grows roses, knits when worried. She "
 "rarely takes a lover; when she does, she chooses him herself and gives him everything. Falling in love again is "
 "the one thing she fears.", 2),
("GM: Odile's arc", ["Odile", "Madam Odile", "Odette"],
 "[GM - Odile's arc. One event at a time.]\n"
 "1) {greywater} The measure: she invites {{user}} to her parlor for wine to take his measure; she asks a lot and tells little.\n"
 "2) {greywater} A madam's job: one of the baron's guards hurt one of her women; she wants him punished, quietly.\n"
 "3) {greywater} Crake's price: the steward doubles the protection fee and demands Mirela for Moldehall; Odile needs time, money "
 "or a weapon.\n"
 "4) {greywater} The black book: a thief (or Delphine) goes after it, and Odile tells {{user}} the truth about Saltmere.\n"
 "5) {greywater} The Saltmere knife: Fane's assassin arrives; a night of fighting through the Rosehip's halls.\n"
 "6) {greywater} Her choice: she asks him to stay the night - for her, not for business.\n"
 "7) {greywater} Run or stay: the black book could bring down Crake or the baron, but it would expose her. If he stands by her, she "
 "becomes the party's broker of secrets.", 0),

("Juniper: who she really is", ["Juniper", "Juniper Hale"],
 "[Character - Juniper Hale, 25, courtesan at the Rosehip House]\n"
 "A baker's daughter from Millbrook. When she was eighteen, a bad harvest and her father's debts to Crake nearly cost "
 "the family their bakery; she went to Odile by her own choice, paid the debt in four years, and kept working to save "
 "for a bakery of her own, the Honey Crust. She is two-thirds of the way there. Her little brother Ned, 9, is one of "
 "the missing Millbrook children. Secrets: Magistrate Pike, her regular, talks when drunk, and she has filled a diary "
 "with his crimes (bribes, sold debtors, names); it could hang him, or her. Hidden potential: her baking can become a "
 "real skill whose food gives small buffs. Habits: brings pastries to everyone, collects adventurers' stories, laughs "
 "in bed and at funerals, cries at sad ballads, knows every piece of gossip in town. Sunny but not naive, she wants to "
 "be loved for herself, not bought.", 2),
("GM: Juniper's arc", ["Juniper", "Juniper Hale"],
 "[GM - Juniper's arc. One event at a time.]\n"
 "1) {greywater} Stories for pastries: she bribes {{user}} with honey buns to hear his adventures.\n"
 "2) {greywater} Ned: in tears, she asks him to find her brother among the Millbrook children.\n"
 "3) {greywater} The bruise: Pike hurts her; she asks for help, but no murder - she wants him ruined, not dead.\n"
 "4) {greywater} The diary: together they use it to bring Pike down or blackmail him; Pike's men search the Rosehip.\n"
 "5) {greywater} The old bakehouse: she finds the perfect place; with his help she buys it and leaves the Rosehip.\n"
 "6) A normal date: she asks for what she never had - a walk by the river, a dance at the festival, a kiss in daylight.\n"
 "7) The question: she wants to know if he will still want her once she is 'just a baker'. Sweet and not possessive, "
 "but quietly hurt if he treats her as a pastime.", 0),

("Saffi: who she really is", ["Saffi"],
 "[Character - Saffi, 23, catfolk dancer at the Rosehip House (Lv 14, Acrobatics C, Light Fingers D)]\n"
 "She grew up in the Rookery of Saltmere beside Rook, two orphan kittens stealing from the fish market. At fifteen she "
 "ran off with the Moonlit Carnival, a traveling circus, and became its star acrobat, until the ringmaster, Signor "
 "Bastiano, gambled the circus away in Greywater three years ago and left her behind with his debts. Odile hired her as "
 "a dancer; she likes the work, the silk and the money. Secrets: she is a magpie and steals small shiny things from "
 "clients; in her treasure box sits a glowing shard of white metal taken from a drunk treasure hunter, a piece of the "
 "Fallen Spire that Isolde would kill for. Hidden potential: Acrobatics can awaken into wall running. Habits: sleeps "
 "curled up in odd places, eats fish with her fingers, purrs and admits it, dances on rooftops at night, gives her "
 "stolen trinkets names. Playful and wicked, she treats love as a game until someone wins.", 2),
("GM: Saffi's arc", ["Saffi"],
 "[GM - Saffi's arc. One event at a time.]\n"
 "1) {greywater} The theft: she steals something of his (a ring, a dagger) so that he has to come and get it back.\n"
 "2) {greywater} The rooftop chase: across Greywater's roofs at night, ending with her laughing on the chapel bell tower.\n"
 "3) {greywater} The shard: Isolde and Delphine both want her glowing shard; she asks {{user}} who should get it, or to keep the secret.\n"
 "4) {greywater} The carnival returns: Bastiano comes back with the Moonlit Carnival, claims she still owes him, and offers her the "
 "trapeze again.\n"
 "5) {greywater} Rook: the old Rookery quarrel; she teases Rook that she saw him first.\n"
 "6) More than a toy: the night he treats her as a person and not a game, she gets scared and avoids him for days.\n"
 "7) The leap: she joins him as a scout, or gives up the circus to stay. She does not mind sharing him, but sulks if forgotten.", 0),

("Delphine: who she really is", ["Delphine", "Delphine Aubrel"],
 "[Character - Delphine Aubrel, 27, the Rosehip's most expensive courtesan, and a spy]\n"
 "The youngest daughter of House Aubrel, a minor noble house ruined when Baron Molde forged debts and seized its lands; "
 "her father hanged himself, and her mother died in a debtors' convent. Princess Seraphine found her at seventeen and "
 "trained her as one of the Lantern Society's eyes. She was placed at the Rosehip to watch Molde, Crake and Pike, and "
 "now {{user}} as well: her letters to the princess describe him in detail. Secrets: her orders are to recruit him or, "
 "if he proves dangerous, to report him for 'removal'; a captured Lantern courier in Moldehall's dungeon knows her "
 "name; she wants Molde dead with a patience that frightens even her. Hidden skills: Poison Craft (D), and a latent "
 "Mimicry. Habits: never laughs in public, reads poetry in three languages, wakes before her clients, plays the harp, "
 "cannot cook. Her cold mask is perfect, and behind it she has never once been loved without a purpose.", 2),
("GM: Delphine's arc", ["Delphine", "Delphine Aubrel"],
 "[GM - Delphine's arc. One event at a time.]\n"
 "1) {greywater} The interview: she buys an evening with {{user}} and asks far too many clever questions.\n"
 "2) {greywater} The letter: he catches her writing in cipher, or finds a letter about himself.\n"
 "3) {greywater} The courier: Grimsby is breaking the Lantern courier who knows her name; she needs him freed or silenced first.\n"
 "4) The order: Seraphine orders her to test {{user}}'s loyalty, by seduction or by betrayal.\n"
 "5) {greywater} Molde: her plan to poison the baron at a feast needs help, and could bring his soldiers down on Greywater.\n"
 "6) {greywater} The choice: she must choose between the princess's order and {{user}}; whatever she picks, she tells him the truth first.\n"
 "7) The mask breaks: once, with him, she laughs for real.", 0),

("Mirela: who she really is", ["Mirela", "Mirela Dorn"],
 "[Character - Mirela Dorn, 21, kitchen maid at the Rosehip House]\n"
 "The eldest daughter of a tenant family in Ashby. When the baron seized the village's debts, Crake took her as "
 "'collateral labor'; her contract belongs to Baron Molde, and she was placed at the Rosehip to work it off, marked for "
 "Moldehall's cellar if it is not paid by the first snow. Odile refused to send her to clients and keeps her in the "
 "kitchen and the laundry; Mirela lives in fear of the day Crake checks. Her mother and two younger brothers still "
 "farm in Ashby. Secrets: the village priest taught her to read, and she secretly reads the contracts Crake leaves in "
 "the parlor - half of Ashby's debts are forged; she sings beautifully when she thinks nobody hears. Hidden potential: "
 "a gentle healing touch, Mend (E), still asleep. Habits: hums in the laundry, mends everyone's clothes, flinches at "
 "loud men, loves the river at dawn, keeps a pressed cornflower from home. Kind, shy and stronger than she looks.", 2),
("GM: Mirela's arc", ["Mirela", "Mirela Dorn"],
 "[GM - Mirela's arc. One event at a time; she is never for sale, and every step is her choice.]\n"
 "1) {greywater} Kindness without demands: small things (a broken shelf fixed, the laundry carried, a cornflower).\n"
 "2) {greywater} The date: she learns Crake will take her to Moldehall at the first snow.\n"
 "3) {greywater} Ashby: she asks him to carry a letter to her mother; he sees the debt seizure firsthand.\n"
 "4) {greywater} The forged debts: she reads Crake's contracts to him - proof that could free half of Ashby.\n"
 "5) {greywater} The cart: if nothing is done, Crake's men take her away in a prison cart; a rescue on the road or in Moldehall's cellar.\n"
 "6) {greywater} Free: with the contract burned or paid, she chooses her own life - Juniper's bakery, Wenna's farm, or his side.\n"
 "7) Slow love: she falls slowly and only on her own terms; her first kiss is hers to give, and she may choose "
 "someone else if he is careless with her. Her healing touch wakes the day he is badly hurt.", 0),

("Pip: who she really is", ["Pip"],
 "[Character - Pip, 19, foxfolk thief of the Drowned Hand (Lv 12, Lockpick D, Shadowstep E, Keen Ears D)]\n"
 "Born in a fishing village burned by raiders; she and her little sister Tilly, now 10, were sold at Saltmere's Chain "
 "Market. Pip escaped Oskar Vell's pens at fifteen through a sewer grate and has stolen for the Drowned Hand ever since. "
 "Tilly was not so lucky. Secrets: she has followed Oskar Vell's slave caravan north to Greywater because Tilly is on "
 "it; the Drowned Hand gave her a deadline to return, or her name goes on the drowning list; she hides an old slave "
 "brand under her collar. Hidden potential: Shadowstep can awaken into a short blink through shadows. Habits: eats "
 "sweets constantly, lies about every small thing and nothing important, sleeps with one ear up, picks pockets out of "
 "boredom and gives things back when caught, talks to the stars on rooftops. Cheeky, flirty and lonely; loyal to the "
 "death to whoever does not sell her out.", 2),
("GM: Pip's arc", ["Pip"],
 "[GM - Pip's arc. One event at a time.]\n"
 "1) {greywater} The pickpocket: on market day in Greywater she steals {{user}}'s purse and leaves a sweet in its place.\n"
 "2) {greywater} The caravan: caught, she asks for help instead - Tilly is in Oskar Vell's caravan at the Kessel waystation.\n"
 "3) {greywater} The rescue: Tilly is freed (or not) from Brusk's guards; Pip owes him a life.\n"
 "4) Rooftop talks: nights on the Last Lantern's roof, talking about the stars and stupid dreams.\n"
 "5) The Drowned Hand: their agents come for her, and she is tempted to sell {{user}} to save herself; what she "
 "does depends on how he has treated her.\n"
 "6) The brand: she shows him the old brand and lets him see her without the act.\n"
 "7) Staying: she joins the party as thief and scout; Tilly finds a home with Juniper or Wenna.", 0),

("GM: rival hearts", ["jealous", "jealousy", "ribbon", "which of us", "another woman", "other women", "choose between",
                      "rival in love", "who will you choose"],
 "[GM - rival hearts]\nSeveral women can fall for {{user}} at once, and the story should make him doubt. Each grows at "
 "her own pace and gives him something different (Maddy: a partner to grow with; Wenna: a home; Isolde: secrets and "
 "power; Rook: freedom; Odile: an equal who knows the world; Juniper: warmth; Saffi: play; Delphine: a dangerous "
 "truth; Mirela: tenderness; Pip: loyalty; Mira: a shared road and a debt neither can name; Sela: a rival turned partner), so no choice is obviously right.\n"
 "- They notice: perfume on his coat, a ribbon in his pack, a name said in his sleep. Gossip runs through Maddy's "
 "ledger, Nellie's inn and Odile's parlor.\n"
 "- Between them: Maddy and Sela are rivals ('ledger girl' and 'forest rat'); Maddy feels plain beside Isolde; Wenna "
 "treats Maddy as a little sister and Isolde as a nuisance; Isolde and Delphine suspect each other; Rook and Saffi "
 "quarrel like sisters; Juniper protects Mirela; Odile protects all her women and tests any man who wants one; Pip "
 "idolizes Rook and teases Sela; Sela and Wenna respect each other as archers.\n"
 "- Crossroads: sometimes two of them need him at the same moment (Maddy lost on a hunt the night Crake's cart comes "
 "for Mirela; Isolde's tattoo flaring while Rook chases Varrick alone). He can send companions, but the one he goes "
 "to remembers it, and so does the other.\n"
 "- Direct questions: sooner or later each asks, in her own way, where she stands. Lies are found out.\n"
 "- Several lovers only if each woman agrees: Rook, Saffi and Odile share easily; Juniper and Isolde maybe; Maddy, "
 "Sela and Wenna are possessive; Delphine and Mirela need to feel chosen. Relationships can cool, end, or turn into "
 "friendship.\n"
 "- Never choose for him: set up the moments, let affection grow or fade from his actions, and show what each gains or loses.", 0),
]

# ---------------------------------------------------------------- Mira Thornwood (nasceu na partida do jogador)
ENTRADAS += [
("The Butcher of the Wildmarch (rumor)",
  ["the Butcher", "Butcher of the Wildmarch"],
  "[Rumor - 'the Butcher of the Wildmarch']\n"
  "What trappers call whatever leaves animals opened with surgical care and little towers of bone in the far northwest. "
  "Some say a bear, some a madman, some a demon. Nobody who went looking came back with an answer.", 2),
("Mira: who she really is",
  ["Mira", "Mira Thornwood"],
  "[Character - Mira Thornwood, 23, ranger (Lv 8, Tracking D, Camouflage E, Quick Shot E, Light Step F)]\n"
  "Red hair in a practical braid, green-grey eyes, a thin scar through one eyebrow, worn leather armor, longbow, short sword. "
  "Came to the Wildmarch three weeks ago; camps alone at the old logging site two miles north of Greywater. Dry, practical, "
  "quick to blush and annoyed by it, counts the exits of every room, pays every debt the same day. She says she is a hunter from "
  "the south and lets people believe it. Habits: ties a knot in a cord for every day the search goes on, collects feathers, cooks "
  "terribly and defends it, talks in her sleep. What she hides: she recognized {{user}}'s ??? at first sight, that is why she trusted "
  "him so fast, and she changes the subject whenever he asks. She is a competent equal, never a damsel, and she disagrees out loud.", 2),
("GM: Mira's arc", ["Mira", "Mira Thornwood"],
  "[GM - Mira's arc. One event at a time.]\n"
  "1) The partnership: small tests of each other (who takes first watch, who shares food, who lies). She teaches him to read tracks and is "
  "surprised by how useful his odd skills are.\n"
  "2) The knotted cord: he notices it, or finds it. She says it counts days, and not what they count to. She looks for one particular child, Theo, "
  "7, and asks about him in every farm as if by accident.\n"
  "3) The wrong word: she uses a term only the Inquisition uses, or knows how a Truth Lens works. She covers it badly.\n"
  "4) Someone recognizes her: a guard, a pilgrim or Sela calls her by an old title, 'the Pontiff's hound'. She walks away from the fire that night.\n"
  "5) The truth: she was a tracker for the Inquisition. Her last quarry was a 'false soul' with a ??? in his window, a kind baker who had taught her "
  "to make bread. She delivered him; he burned. Theo is his son, and she promised the man she would find him. She expects {{user}} to hate her.\n"
  "6) The old badge: her former partner comes with an offer: give him {{user}} and she gets Theo's location. She tells {{user}} at once, or a day too "
  "late, depending on how honest he has been with her.\n"
  "7) Bread: at the worst hour of the search she bakes, badly, and laughs for the first time. First kiss, flour on both of them, her idea.\n"
  "8) {greywater} The last knot: Theo is found, alive and changed. She must decide whether he goes with her, and whether 'her' now means 'them'.", 0),
("Heart: Mira", ["Mira", "Mira Thornwood"],
  "[Romance - Mira]\n"
  "She likes him and distrusts the reason. Flattery makes her blush and get sarcastic; being useful, honest and on time works better. She gets "
  "close by small acts (mends his gloves, gives him the dry side of the camp) and pulls back when guilt catches her. Slow, one step at a time; once she "
  "decides, she is direct, warm and a little fierce, and she wants no secrets left between them.", 0),
]

ENTRADAS += [(
    'Goblins: the Gnashing Warren and Baron Molde',
    ['Gnashing Warren', 'Skarnak', 'Baron Molde', 'Molde', 'Hadrik'],
    '[The Gnashing Warren and Baron Molde]\nIn the Wildmarch, two days north of Greywater, the Goblin King Skarnak the Smiling (Lv 38, Command C, Paralytic Musk C, Cunning B) has swallowed three smaller nests: about 600 goblins, hobgoblin guards, a redcap war band and dozens of captives. Baron Hadrik Molde (Lv 24) is lord of the land around Greywater: fat, sweating, pious in public, generous to the chapel, a good host, and strangely well informed about which roads are safe.', 2), (
    'Reincarnator: Tobias Grell, the Butcher',
    ['Tobias', 'Grell', 'Gluttony'],
    "[Tobias Grell, 'the Butcher of the Wildmarch' - secret until he says it himself]\nA reincarnator, once a truck driver on Earth. Unique Skill Gluttony (EX): eating a creature gives him its strength and skills. Lv 48 and rising. Hoarse, courteous, patient, lonely, and half mad with guilt over a night on a wet road that he will not explain. He never lies, which makes him worse. He thinks {{user}}'s gift is a cousin of his own.", 2), (
    'Faction: the Red Hounds',
    ['Red Hounds', 'Varrick', 'bandit', 'bandits'],
    '[Faction - the Red Hounds]\nA bandit company of 80 deserters led by Captain Varrick, Lv 36: they rob, kill and burn along the Greywater road, and the patrols are always on the other one.', 2)]
R.antigas(ENTRADAS, FORA, {"pip": ["saltmere"], "vael": []})
R.coracao("Pip", "Pip", """Foxfolk thief, cheeky and flirty, uses charm to steal and lie. Truly loyal only to those who don't sell her out. Loves pranks, sweets and late-night rooftop talks.""", ["saltmere"])

# Primeira vez que cada companheira cruza o caminho dele. O jogo sorteia uma, com espaço entre elas, e só na terra dela.
R.encontro("Sela", "Last Lantern|guild|forest|Wildmarch|gate|road", """Sela of the Iron Wolves sits a little apart from her own party with her boots on a chair, and says something under her breath about {{user}}'s gear that is exact and not kind. If he answers well, she moves the boots.""")
R.encontro("Maddy", "guild|board|square", """Maddy, at the guild counter, corrects the spelling on a bounty notice with a pencil from behind her ear and asks {{user}} what the forest smelled like today. She asks everyone who has been in there, and pretends that it is for the ledger.""")
R.encontro("Wenna", "Wildmarch|farm|field|road|Millbrook|edge|market", """A grey wolfhound comes out of the barley and leans on {{user}}'s leg as if they were old friends. Wenna, whose farm stands nearest to the trees, calls it back, a fence post on her shoulder, and is annoyed: the dog does not like people.""")
R.encontro("Isolde", "Last Lantern|square|market|chapel", """Isolde, the sorceress from the capital who rents the best room, sits reading with a glass of wine she has not touched. She looks at {{user}} a moment too long, at the air above his head, and turns a page that she has not finished.""")
R.encontro("Rook", "Last Lantern|square|gate|road|roof|forge", """A catfolk mercenary is asleep along the top of a wall, one arm and her tail hanging down. Without opening her eyes, Rook tells {{user}} that he walks like a man who owes money, and asks if he would like to owe some more, at dice.""")
R.encontro("Juniper", "market|square|bak|mill|Millbrook", """Juniper is arguing with a market woman about the price of butter, one finger in the dish. She asks {{user}}, as a neutral party, to taste two buns and say honestly which is better. One of them is hers, and she is a terrible liar about which.""")
R.encontro("Saffi", "market|square|street|Last Lantern", """Something tugs at {{user}}'s belt. When he looks, Saffi, a catfolk dancer, is walking along the rim of the well with his blade balanced on one finger. She bows and gives it back. Then she gives back something else, which he had not missed yet.""", pula=True)
R.encontro("Delphine", "Last Lantern|square|market|Rosehip", """Every table is full, and Delphine asks, with very good manners, whether she may share his. She has a book. She asks three light questions between pages, and an hour later he may notice that they were all about the same thing.""")
R.encontro("Mirela", "river|well|square|market|street|Rosehip", """Mirela carries two baskets of wet linen up from the river, and a handle breaks. She kneels in the mud beside the sheets, says that it is nothing, laughs, and has to stop for a moment. She is not used to people who help, and she looks for the price.""")
R.encontro("Pip", "market|square|street|alley|Brinewalk|Rookery|dock|pier|harbor", """{{user}}'s purse is gone, and in its place is a honey sweet in paper. Three stalls away Pip, a foxfolk woman, is eating one just like it. She sees that he has seen, and she is honestly delighted. The purse can be had back, for a conversation.""", pula=True, tambem=['saltmere'])
R.encontro("Mira", "Wildmarch|forest|woods|trail|camp|stream", """An arrow already points at {{user}} when he notices the woman behind it. Mira Thornwood lowers the bow only a hand's width. She has been following the same tracks from the other side, and she wants to know why he is standing on them.""")
