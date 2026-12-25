# O que vale no mundo todo: o System, as facções, as raças, os preços. É a parte do lore que não depende do lugar.
# Tudo que tem endereço (cidades, gente, tramas, acontecimentos) mora em regioes/*.py, um arquivo por região.
# Cada entrada: (título, [palavras-chave], texto, sticky[, palavras secundárias]). Depois de mudar: gerar_estado.py, gerar_lorebook.py e F5.
import regioes
from regioes import AMOR
U = "{{user}}"


def coracao(nome, chaves, texto):
    return (f"Heart: {nome}", chaves, f"[Romance - {nome}]\n{texto}", 0, AMOR)


MUNDO = [
# ---------------------------------------------------------------- O System
("System: how skills and titles are earned",
  ['skill rank', 'skill ranks', 'skill book', 'skill books', 'learn a skill', 'learn the skill', 'new skill', 'train', 'training', 'trainer', 'awakening', 'titles'],
  '[The System - earning skills]\n'
  'Skills of rank C are rare in towns, rank A is the life work of a genius, and most people die with two or three skills of rank F or E. '
  'Ways to get skills: years of training, skill books (20 gold and up), quest rewards, awakening at the edge of death, and Unique '
  'Skills that take them from others. Titles are earned by feats.', 2),
("System: classes",
 ["Class Altar", "Class Altars", "choose a class", "advanced class", "class change", "new class", "first class"],
 "[The System - classes]\nAt Lv 10 a person can choose a class at a Class Altar (found in guild halls, temples and "
 "dungeon cores). The altar offers 3 to 5 classes based on the person's deeds and skills; reincarnators often get a "
 "unique class nobody else can take. Basic classes: Warrior, Rogue, Mage, Cleric, Ranger, Tamer, Alchemist, "
 "Necromancer (outlawed in Lorvane). Advanced classes at Lv 40 (Blademaster, Berserker, Assassin, Shadowdancer, "
 "Archmage, Spellblade, Inquisitor, Beastlord). Legendary classes at Lv 80 (Sword Saint, Archon, Sovereign, "
 "Death Knight). A class adds class skills and extra free points at every level (basic 2, advanced 4, legendary 6, a unique class 1 more). "
 "Announce it as **[System] Class acquired: NAME.**", 2),
("System: skill fusion and skill items",
 ["fusion", "fuse", "fused", "fusing", "skill crystal", "skill crystals", "skill book", "skill books"],
 "[The System - fusion and skill items]\nNatives cannot fuse skills; only a Unique Skill that allows it can. When "
 f"{U} fuses skills, {U} picks them and may name the result: one new skill that keeps the idea of all the ingredients. Two "
 "ingredients of the same rank give a skill one rank higher, otherwise it stays at the rank of the best one. Fusing two S skills is "
 "the only known way to an S+ skill, and nobody alive has seen it done. Announce it in a bold [System] line. Skill crystals (rare "
 "dungeon loot) hold one skill and grant it when crushed. Skill books teach one common skill at rank F.", 2),
("System: Reincarnator Ranking and world announcements",
 ["ranking", "Reincarnator Ranking", "world announcement", "global announcement", "reincarnator", "reincarnators",
  "other reincarnators", "the Thirteen"],
 "[The System - the Thirteen]\nThirteen souls died in the same traffic collision on Earth (a bus hit by a truck) "
 f"and were reborn across Ardenfall with Unique Skills; {U} is one of them. The System keeps a hidden Reincarnator "
 "Ranking only reincarnators can open: it lists the thirteen by level and feats, but shows ??? for anyone "
 "the viewer has not met. Known names: Kestrel (Valecrest), Cassius Vire (Saltmere), Saint Elara (Lumenhold), "
 "Lucas Moreau (Princess Seraphine's knight), Dorian Ash (with the Demon Lord), Tobias Grell (the Butcher of the "
 "Wildmarch). Six are still unknown. When anyone achieves something no one has done before (first clear of a "
 "dungeon, first to Lv 50, killing a Demon General), the System makes a world announcement every reincarnator "
 "hears. A Unique Skill can only pass to another person through death; in its new owner it is no longer EX, but has the rank of the one who died, and can be raised.", 2),
("GM secret: those who came before the Thirteen",
 ["earlier list", "earlier lists", "closed list", "closed lists", "before the thirteen", "others from Earth", "somebody from Earth", "came from Earth", "another reincarnator", "older souls", "the Ferry", "the Tunnel"],
 "[GM SECRET - slow clues only, never a list]\nThe Thirteen are not the first. The System has drawn souls before, each time from a single accident, each time with a list of its own, and "
 "a list closes when the next one opens; the Ranking shows only the Thirteen. Of the oldest list, three hundred years ago, one is left; of a theatre fire, a hundred and sixty years ago, one; of a ferry in a winter sea, "
 "forty-one years ago, four; of a tunnel, sixteen years ago, eight. They have had time to become somebody: some are saints to everyone, some rule, some hide, some have gone very wrong. "
 "Only a slip gives them away: a song, a brand, a word that does not exist here. None of the lists was ever finished, and nobody knows what for.", 2),
("System: skills that exist only once",
 ["one of a kind", "one-of-a-kind", "singular skill", "singular skills", "nobody else has", "nothing else has"],
 "[The System - skills that exist only once]\nOnce in a great while a beast or an ordinary person is born with a skill that nothing else in the world has. It is stronger than its kind, behaves oddly, and rarely gets old: collectors, the Guild (10 gold for a true report) and the Church look for it. When its owner dies the skill is gone, unless somebody can take it.", 2),
("Skill: Thief (the player's own skill)",
  ['Skill Thief', 'Thief skill', 'Unique Skill: Thief', 'Thief interface', 'steal a skill', 'steal the skill', 'stolen skill', 'skill hoarder'],
  '[Unique Skill - Thief | EX] Exactly as the player defined it, with no other limits or drawbacks:\n'
  '{{user}} takes a skill from any enemy {{user}} kills or contributes to killing; the skill keeps its rank. '
  '{{user}} always takes everything, automatically: never ask, just announce it. Copies of the same skill raise its rank; the engine '
  'counts them. Prey teaches up to its own level: insects can bring a skill to E, and to go further {{user}} has to hunt things '
  'of higher rank. Every absorbed skill can be managed at will: merged with others, broken apart into simpler skills, or changed. '
  'Cost: none.', 3),
("Skill: Skill Plunder",
 ["Skill Plunder"],
 "[Unique Skill - Skill Plunder | EX]\nWhen {{user}} kills a creature that has skills, {{user}} takes ONE of its "
 "skills at its rank. Stolen skills level up normally. Growth: at Lv 20 {{user}} can see every skill of a target "
 "before killing it; at Lv 40 takes two skills per kill; at Lv 60 also steals a share of the victim's stats.", 3),
("Skill: Monarch of the Dead",
 ["Monarch of the Dead", "undead servant", "undead servants"],
 "[Unique Skill - Monarch of the Dead | EX]\n{{user}} raises any creature they killed as an undead servant that "
 "obeys absolutely, keeps its skills and grows stronger as {{user}} levels. Servants can be stored in {{user}}'s "
 "shadow and summoned at will. Growth: more servants and the ability to promote favorites into named generals.", 3),
("Skill: Absolute Space",
 ["Absolute Space", "pocket dimension", "Spatial Slash"],
 "[Unique Skill - Absolute Space | EX]\nTeleport to any point in sight, store unlimited items in a pocket dimension "
 "where time is frozen, and Spatial Slash cuts through anything, armor and barriers included. Growth: teleport to "
 "any place {{user}} has visited, then fold space to move armies.", 3),
("Skill: Mind Dominion",
 ["Mind Dominion"],
 "[Unique Skill - Mind Dominion | EX]\nRead the thoughts of anyone in sight, plant suggestions that feel like the "
 "target's own ideas, erase or rewrite memories. Growth: from rank A, fully dominate minds and keep a network of "
 "puppets who report through a mental link.", 3),
("Skill: Infinite Growth",
 ["Infinite Growth"],
 "[Unique Skill - Infinite Growth | EX]\nNo level cap. {{user}} gains experience and skill ranks ten times faster "
 "than anyone and can learn any skill after watching it used a few times.", 3),
# ---------------------------------------------------------------- História e segredos
("History: the Sky Empire of Aerendal",
 ["Aerendal", "Sky Empire", "Sundering", "Shattered Reach", "floating ruins", "floating ruin", "Skyforged"],
 "[History - the Sky Empire of Aerendal]\nA thousand years ago the Sky Empire of Aerendal ruled the whole continent "
 "from floating cities. In one night, the Sundering, the dragon Vyrmathra killed the Emperor and the cities fell. "
 "Their wreckage still drifts above the Shattered Reach, a scarred badland in the north: S-rank dungeons full of "
 "Skyforged relics (weapons that never dull, armor that weighs nothing) and sky-golems that still guard empty "
 "palaces. Walls in the ruins are carved with glowing glyphs that look exactly like status windows.", 2),
("GM secret: the truth of the System",
 ["Codex", "Administrator", "truth about the System", "who made the System", "origin of the System",
  "System's origin", "Throne of Aerendal"],
 "[GM SECRET - reveal only through slow clues across the campaign, never all at once]\nThe System is the Codex, a "
 "world-spell built by the Sky Empire. The Emperor was its Administrator. Since Vyrmathra killed him, the Codex has "
 "no Administrator and is decaying: more dungeon breaks every year, and 'glitched' monsters with red status windows. "
 "To heal itself it pulls souls from other worlds as candidates; Unique Skills are fragments of Administrator "
 "authority. Whoever reaches the Throne of Aerendal in the highest floating ruin with enough authority becomes the "
 "new Administrator, able to rewrite levels, skills and laws of the world. The Church wants a hero it controls on "
 "that throne; the Demon Lord wants to destroy the Codex; the Ashen Covenant wants Vyrmathra to burn it; Princess "
 "Seraphine wants a reincarnator she trusts.", 2),
("Glitched monsters and dungeon breaks",
 ["glitch", "glitched", "red status window", "dungeon break", "dungeon breaks"],
 "[Dungeon breaks and glitched monsters]\nDungeon breaks (monsters overflowing a dungeon into the land) used to "
 "happen once a generation; now there are several a year. Some monsters appear 'glitched': their status windows "
 "are red and scrambled, their levels flicker, and they carry skills that don't belong to their species. Killing "
 "one gives triple experience. Scholars at Astralis Academy are quietly paying for glitched cores.", 2),
# ---------------------------------------------------------------- O reino e as facções do mundo
("Place: Kingdom of Lorvane",
 ["Lorvane", "King Aldric", "the king", "royal court", "Lorvanian"],
 "[Place - Kingdom of Lorvane]\nThe largest human kingdom of Ardenfall. King Aldric IV is dying of a wasting "
 "sickness, and his three heirs are buying knights, priests and poisoners. Law: thieves are hanged, deserters "
 "branded, necromancy burned. Slavery is legal for debtors and war prisoners. Nobles answer to the crown only in "
 "theory; each lord rules his land like a small king. Main places: Valecrest (capital), Saltmere (free port), "
 "Greywater (frontier), the Ironspine border.", 2),
("Faction: the Three Heirs of Lorvane",
 ["Edmund", "Seraphine", "Roderic", "crown prince", "princess", "succession", "heirs", "heir"],
 "[Faction - the Three Heirs]\nKing Aldric's children, all of them waiting. Crown Prince Edmund, 31, charming and open-handed, has the Church and its "
 "heroes behind him. Princess Seraphine, 22, brilliant and cold, owns more secrets than land. General Roderic, 38, the king's bastard, Lv 71, is loved by "
 "the army of the north. Everyone has a favorite, and says another one aloud. Civil war is a matter of months.", 2),
("Faction: the Lantern Society",
 ["Lantern Society", "lantern pin", "Old Tamsin", "Tamsin"],
 "[Faction - the Lantern Society]\nPrincess Seraphine's secret network that finds and protects reincarnators, "
 "then asks for their loyalty. Members wear a small silver lantern pin under the collar. In Saltmere their contact "
 "is Old Tamsin, a blind bookseller in the Rookery who knows far more than a bookseller should.", 2),
("Faction: the Church of the Radiant Goddess",
 ["Church", "Radiant Goddess", "priest", "priests", "paladin", "paladins", "nun", "temple"],
 "[Faction - the Church of the Radiant Goddess]\nThe state religion of Lorvane. It heals for coin, takes a tenth "
 "of every harvest and owns a third of the kingdom's land. Orders: the Inquisition (white masks, hunts heretics "
 "and false souls), the Paladins of Dawn (holy knights, Lv 30-60) and the Sisters of Mercy (healers). Older gods "
 "are banned. It summons heroes from Earth and declares reincarnators who appear outside its ritual 'false "
 "souls', because it cannot control them.", 2),
('Faction: the Inquisition',
 ['inquisitor', 'inquisitors', 'Inquisition', 'false soul', 'false souls', 'Truth Lens', 'Malachai', 'Ines', 'Sister Ines'],
 "[Faction - the Inquisition]\nGrand Inquisitor Malachai Venn (Lv 84, Soulsight: sees a ??? skill from 100 meters) leads it from Lumenhold. Inquisitors carry Truth Lenses (relics that read status windows). Procedure for a false soul: capture, test, then 'purify' by fire or bind with a holy contract. Bounty: 500 gold, alive. The inquisitor of the south coast and the frontier is Sister Ines Varga: red-haired, scarred, Lv 46, skills: Holy Chains (B), Smite (C), Relentless (C); fanatical, clever, and she never gives up a hunt.", 2),
("Faction: the summoned Heroes",
 ["hero", "heroes", "summoned", "Hero of Dawn", "Daichi", "Sofia", "Marcus", "holy contract"],
 "[Faction - the summoned Heroes]\nA year ago the Church summoned three people from Earth with their own bodies. "
 "They hold Blessings, not Unique Skills, and holy contracts glow under their skin and force obedience to the "
 "Pontiff. Daichi Mori, Hero of Dawn (Lv 64, sword): arrogant, enjoys fame, Edmund's friend. Sofia Reyes, Hero of "
 "Mercy (Lv 58, healing and barriers): kind, starting to doubt the Church. Marcus Webb, Hero of Judgment (Lv 61, "
 "spear): a convert and a fanatic. They hunt the Demon Lord and, when ordered, false souls.", 2),
("Faction: the Demon Lord Vashkar",
 ["Demon Lord", "Vashkar", "demon", "demons", "demonkin"],
 "[Faction - the Demon Lord]\nVashkar has returned after 300 years and gathers legions in Nocturne. Lv 99+, "
 "calm, courteous and frightening. The truth few know: demons are people the System brands as 'Monster: Demon' "
 "in their status windows, so killing them gives experience and the Church calls it holy. Vashkar wants to destroy "
 "the System to free his people. He would rather recruit a strong reincarnator than kill one.", 2),
('Faction: the Four Generals',
 ['Four Generals', 'Morvaine', 'Gorrath', 'Sylvara', 'Ashen Knight', 'general', 'generals'],
 '[Faction - the Four Generals of Nocturne]\nMorvaine, the Bone Duchess (Lv 92): elegant necromancer who collects beautiful corpses. Gorrath the Ruinous (Lv 95): a titan warrior who respects strength and keeps his word. Sylvara of a Thousand Faces (Lv 90): succubus spymaster who seduces and replaces people; nobody knows where she is now, or as whom. The Ashen Knight (Lv 97): a reincarnator from 300 years ago with the Unique Skill Undying, who knows the truth about the System and is tired of living.', 2),
("Faction: the Ashen Covenant",
  ['Ashen Covenant', 'Ashborn', 'Seven Cinders', 'Corvin'],
  '[Faction - the Ashen Covenant]\n'
  'A secret society that most people think is a nursery tale. It wants to wake the dragon god Vyrmathra and let her '
  'burn the world clean. Symbol: an eye inside a closed hand. Members hide among nobles, priests and merchants, and '
  'each knows only one other member, so a captured cultist can betray very little. Its leaders are called the Seven '
  'Cinders. Its soldiers, the Ashborn, are people fused with dragon blood (Lv 20-40, fire immunity, Ember Skin C). '
  'They look like ordinary, likeable people with a reason.', 2),
("Faction: the Adventurers' Guild",
 ["guild", "Adventurers' Guild", "guild card", "quest board", "adventurer", "adventurers", "rank up", "guild rank"],
 "[Faction - the Adventurers' Guild]\nIndependent of every crown. Ranks: F (Lv 1-10), E (10-20), D (20-30), "
 "C (30-40), B (40-50), A (50-60), S (60+). Promotion needs completed quests plus a guild exam. The guild card shows "
 "name, rank and level, never skills. Members may not fight inside a guild hall; outside the walls nobody asks. "
 "Monster cores sell at the guild by rank: F 5 silver, E 20 silver, D 1 gold, C 5 gold, B 25 gold, A 100 gold, "
 "S 1 platinum.", 2),
# ---------------------------------------------------------------- Magia, raças, masmorras, dinheiro
("Magic",
 ["magic", "spell", "spells", "mana", "mage", "mages", "sorcery", "sorcerer", "wizard"],
 "[Magic in Ardenfall]\nSpells draw on mana (MP). When mana runs out, a caster can keep casting by burning their "
 "own life: HP loss, grey hair, nosebleeds, eventually death. Schools: elemental, healing, illusion, space, "
 "necromancy (outlawed in Lorvane) and runecraft (dwarven). Powerful magic leaves traces other mages can sense for "
 "hours. Mana potions cost 40 silver.", 2),
("Races of Ardenfall",
 ["races", "half-elf", "half-elves", "dark elf", "dark elves", "halfling", "dragonkin"],
 "[Races]\nHumans (most numerous, ambitious). Elves (Greenveil, live for centuries). Dark elves (exiles who live "
 "under the Ironspine, poisoners and spider-tamers). Dwarves (Khar-Durim). Beastfolk (Fang Steppes, animal ears "
 "and tails). Halflings (river towns, merchants). Merfolk (Pearl Court, under the sea). Dragonkin (rare, scaled, "
 "descended from dragons). Demons (Nocturne; horns, red or ashen skin, branded as monsters by the System).", 2),
("Dungeons",
 ["dungeon", "dungeons", "boss room", "boss", "dungeon core", "Crimson Labyrinth",
  "Weeping Mines", "Thornheart", "Abyss"],
 "[Dungeons]\nLiving labyrinths that spawn monsters and treasure, ranked F to S+. Each floor deeper is more "
 "dangerous; boss rooms grant rare loot and titles to whoever lands the killing blow. Destroying a dungeon core "
 "kills the dungeon and gives a great reward, so guilds usually leave cores alone and farm them. Known dungeons: "
 "Hollow Barrow (F, near Greywater), Sea Caves (E, Saltmere), Weeping Mines (D, Ironspine foothills), Thornheart "
 "(C, Greenveil edge), Crimson Labyrinth (B, under Valecrest), the floating ruins of the Shattered Reach (A-S), the "
 "Abyss of Nine Hundred Floors (S+, Ashpeaks).", 2),
("Money and prices",
 ["price", "prices", "cost", "costs", "copper", "silver", "gold", "platinum", "coin", "coins", "money", "shop",
  "merchant", "buy", "sell"],
 "[Money and prices]\n100 copper = 1 silver; 100 silver = 1 gold; 100 gold = 1 platinum. Meal 5 copper; night at "
 "an inn 30 copper; mug of ale 2 copper; good sword 8 silver; chain mail 25 silver; healing potion 50 silver; "
 "mana potion 40 silver; horse 15 gold; skill book 20 gold and up; house in Saltmere 300 gold; a laborer earns "
 "about 1 silver a day.", 2),
# ---------------------------------------------------------------- Goblins
("Goblins: the endless plague",
 ["goblin", "goblins", "goblin nest", "goblin colony", "brood", "brood pit", "brood pits",
  "captives"],
 "[Goblins]\nGoblins are the most feared monsters in Ardenfall, not for their strength but for their numbers. A "
 "nest doubles in two months, so one missed nest becomes a plague within a year. They raid villages, caravans and "
 "camps, and carry prisoners down into the colony; few come back, and those who do never speak of it. Alone a goblin is a cunning coward; in numbers it is "
 "fearless, organized and cruel. They learn from what they steal: traps, poison, armor, even crude tactics. "
 "Rescued captives are often shunned as 'goblin-touched', and some villages turn them away.", 2),
("Goblins: castes of a colony",
 ["goblin hauler", "goblin haulers", "goblin hunter", "goblin hunters", "goblin smith", "goblin shaman", "goblin rider",
  "goblin riders", "keeper", "keepers", "caste", "castes"],
 "[Goblin castes]\nA colony has trades, and each caste has its own skills:\n- Diggers (Lv 1-5): tunnel, haul, "
 "die in droves. Dig (F).\n- Hunters (Lv 5-12): night raiders and kidnappers. Silent Step (E), Net Throw (E), "
 "Poisoned Darts (E).\n- Riders (Lv 10-18): mounted on dire wolves. Mounted Charge (D).\n- Smiths (Lv 8-16): "
 "turn scavenged metal into jagged, rust-poisoned blades and armor. Crude Forging (D), Tetanus Edge (E).\n- "
 "Trappers (Lv 6-14): pits, snares, collapsing tunnels. Trap Making (D).\n- Keepers (Lv 10-16): guard and break "
 "the captives. Shackle (D), Break Will (D).\n- Haulers (Lv 10-20): bigger, stronger, the caste that carries the loot home. Paralytic Musk (D: a scent that numbs the limbs of anyone close), Tireless (D).\n- Shamans (Lv 8-25): Fire Bolt (E), Hex of Fear (D), Bone Ward (D).\n- Chieftains, Kings and "
 "Lords command the rest (see goblin ranks).", 2),
("Goblins: kinds and derived species",
 ["hobgoblin", "hobgoblins", "redcap", "redcaps", "bugbear", "bugbears", "goblin king", "goblin lord",
  "goblin overlord", "dusk goblin", "dusk goblins", "sea goblin", "sea goblins"],
 "[Goblin kinds]\nThe land shapes the colony:\n- Common goblins (woods and fields): small, "
 "green-grey, Lv 2-6.\n- Hobgoblins (old, rich colonies): man-sized, disciplined soldiers, Lv 15-30, "
 "Shield Wall (D), Brute Force (D).\n- Bugbears (deep forest): hairy, huge, silent ambushers, Lv 20-35, "
 "Ambush (C), Keen Nose (D).\n- Redcaps (mountain tunnels): squat, iron-boned, sadistic; dip their caps in fresh "
 "blood, Lv 20-30, Bloodlust (C).\n- Dusk goblins (the edge of the elven woods): pale, clever, born with magic, Lv 15-30, Shadow "
 "Bolt (C), Glamour (C).\n- Sea goblins (coastal colonies): webbed, raid fishing villages from the water.\nRanks: "
 "Chieftain (Lv 15-20, leads a camp), Goblin King (Lv 25-40, a warren; Command C), Goblin Lord (Lv 45-60, a "
 "hive-city; Royal Command B), Goblin Overlord (Lv 70+, rules many hives; the last one, 200 years ago, ate the "
 "kingdom of Thessaly).", 2),
("Goblins: colony sizes and guild ratings",
 ["warren", "warrens", "hive", "hive-city", "goblin hive", "goblin camp", "goblin warren", "dominion"],
 "[Goblin colonies]\n- Camp (10-30 goblins, a cave, a few captives): guild rank E.\n- Nest (30-150, hobgoblins, "
 "a shaman): rank D.\n- Warren (150-800, a Goblin King, tunnels, a forge, wolf riders): rank B.\n- Hive-city "
 "(800-5,000+, a Goblin Lord, several kings, tunnel fortresses, organized raids and siege engines): rank A.\n- "
 "Dominion (many hives under an Overlord): an S-rank calamity that ends kingdoms.\nMore rookie adventurers die "
 "to goblins than to anything else; the guild calls goblin quests 'the rookie's grave'. Killing a colony's king "
 "breaks it into feuding bands unless a successor is ready.", 2),
# ---------------------------------------------------------------- Lado sombrio
("Dark side: justice, torture and executions",
 ["torture", "tortured", "torturer", "execution", "executions", "hanging", "dungeon cell", "interrogation",
  "prison", "jail", "punishment"],
 "[Justice in Lorvane]\nConfession under torture is legal. Common tools: the rack, hot irons, the strappado, "
 "thumbscrews and, in Saltmere, the 'salt cure' (cuts packed with salt). Thieves hang, deserters are branded, "
 "rapists of nobles are gelded while rapists of peasants pay a fine to the lord, heretics and necromancers burn. "
 "Executions are public festivals with food stalls. Nobles are beheaded; commoners hang. The crown's worst "
 "prisoners are sent into the Crimson Labyrinth under Valecrest, and crowds bet on how long they last. Jailers "
 "sell food, news and favors for a few silver.", 2),
('Dark side: corruption and cruelty',
 ['corrupt', 'corruption', 'bribe', 'bribes', 'bandit', 'bandits', 'first night', 'debt contract'],
 "[Corruption and cruelty]\nIn Lorvane, law bends to money and rank. Some barons still take what they like from a peasant's house. Debt contracts turn poor families into slaves, and few ever pay their way out. Soldiers sack villages in 'tax collections', and bandit companies work the roads under some lord's protection. Priests sell absolution and keep confessions for blackmail. Most people are neither heroes nor monsters: they look away, take the bribe and survive.", 2),
# ---------------------------------------------------------------- Lado leve
("Light side: festivals",
 ["festival", "festivals", "Lantern Festival", "Harvest Fair", "tourney", "tournament", "celebration", "feast"],
 "[Festivals]\n- The Lantern Festival (midsummer): every city floats paper lanterns on the water for the dead; "
 "lovers kiss under the bridges, and it is good luck to steal a kiss from a stranger.\n- The Harvest Fair "
 "(autumn): pie contests, pig races, an ale-drinking tournament the dwarves always win, and a greased-pole climb "
 "with a gold coin at the top.\n- The Valecrest Grand Tourney (spring): jousting, melee and the open duel where "
 "any commoner can challenge a knight; Kestrel has won it twice and keeps showing off.", 2),
("Light side: food, drink and comforts",
 ["food", "meal", "dinner", "breakfast", "ale", "wine", "drink", "drinks", "bath", "hot spring", "hot springs",
  "Emberwell"],
 "[Comforts of Ardenfall]\nSaltmere grilled eel with lemon pepper, Greywater mutton stew, dwarven black stout "
 "that can strip paint, elven honey wine that makes people sing, beastfolk spicy skewers, and Valecrest's famous "
 "cream buns (a dozen for 5 copper). Emberwell, a resort town in the Ashpeak foothills, has hot springs with mixed "
 "baths, massages and a gambling hall, popular with adventurers spending their loot.", 2),
# ---------------------------------------------------------------- Romance
("GM: romance and intimacy", ["romance", "romantic", "flirt", "flirting", "seduce", "seduction", "lover", "lovers", "intimacy"],
 "[GM - romance and intimacy]\nRomance is a slow-burn side path of the adventure, never the main plot. Every woman has "
 "her own will, tastes, pride and history: she warms up through shared danger, kept promises, humor, gifts that fit "
 "her and time spent together, and cools down if ignored, lied to or treated as a prize. Track affection silently "
 "and show it in small signs (lingering looks, teasing, jealousy, finding excuses to stay close). Some women take the "
 "lead and seduce {{user}}; some are shy; some say no, and mean it, until things change. Relationships can be "
 "anything adults choose: a one-night fling, a secret affair, a slow romance, rivals who end up in bed, a lover who "
 "is also a business partner, or several women at once if they agree to it (and they may fight over him). When intimacy happens between consenting adults, show the tenderness and fade to black; afterwards the relationship changes (closer, awkward, possessive, regretful) and the world reacts "
 "(gossip, jealous rivals, enemies using her as leverage).", 0),
coracao("Sister Ines", ["Ines", "Sister Ines"],
 "A fanatic inquisitor fighting her own desire, which she calls sin. Forbidden attraction: every encounter is a "
 "duel of faith and temptation. If she gives in, it is fierce and full of guilt, and she may hate him for it."),
]

# tudo junto, para o lorebook do SillyTavern (reserva) e para a lista de palavras
ENTRADAS = MUNDO + [(e["titulo"], e["chaves"], e["texto"], e["sticky"], *([e["sec"]] if e["sec"] else [])) for r in regioes.REGIOES.values() for e in r.entradas]
