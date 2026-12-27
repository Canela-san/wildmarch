# Lista de imagens da galeria do RPG: retratos de NPCs e cenas.
# Cada item: id, tipo ("npc", "cena" ou "batalha"), título, palavras-chave que fazem a imagem aparecer no chat,
# palavras que também precisam aparecer (cenas), e o pedido para o gerador (tags do Animagine XL 4.0).
# Gerar: wildmarch imagens   (com o ComfyUI ligado e o jogo parado)
from pessoal import PREFIXOS, bloco, com_minhas, minha
import re

QUALIDADE = "masterpiece, high score, great score, absurdres"
NEGATIVO = ("lowres, bad anatomy, bad hands, text, error, missing finger, extra digits, fewer digits, cropped, "
            "worst quality, low quality, low score, bad score, average score, signature, watermark, username")

GALERIA = [
# ---------------------------------------------------------------- NPCs de Greywater e arredores
("wren", "npc", "Wren, the old ranger", ["Wren"], [],
 "1boy, solo, old man, elderly, grey beard, weathered face, scar, ranger, green hooded cloak, crossbow on lap, "
 "wooden peg leg, sitting on chair, barn interior, lantern light, stern eyes, upper body"),
("maddy", "npc", "Maddy", ["Maddy"], [],
 "1girl, solo, adult woman, freckles, auburn hair, side braid, pencil behind ear, smirk, green tunic, apron, "
 "holding ledger, wooden counter, barn interior, lantern light, upper body"),
("hollin", "npc", "Reeve Hollin", ["Hollin"], [],
 "1boy, solo, fat middle-aged man, sweat, balding, thin mustache, velvet doublet, gold chain necklace, nervous "
 "smile, wooden hall, candles, upper body"),
("bran", "npc", "Bran Oakes, blacksmith", ["Bran"], [],
 "1boy, solo, huge muscular man, bald, missing ear, scars, blacksmith, leather apron, holding hammer, forge, "
 "fire, sparks, sweat, serious, upper body"),
("dunstan", "npc", "Father Dunstan", ["Dunstan"], [],
 "1boy, solo, adult man, thin, gaunt face, looking at viewer, face focus, priest, short dark hair, white and gold robes, sun pendant, cold eyes, "
 "chapel interior, candles, stained glass, upper body"),
("hesper", "npc", "Mother Hesper", ["Hesper"], [],
 "1girl, solo, old woman, elderly, wrinkled skin, long grey hair, wild hair, knowing smile, shawl, herbs, hut "
 "interior, hanging dried herbs, candles, cauldron, upper body"),
("nellie", "npc", "Nellie Pike", ["Nellie"], [],
 "1girl, solo, mature female, plump, brown hair, hair bun, laughing, apron, holding cleaver, tavern interior, "
 "fireplace, warm lighting, upper body"),
("garret", "npc", "Garret Vance (Iron Wolves)", ["Garret"], [],
 "1boy, solo, handsome young man, blond hair, arrogant smirk, steel breastplate, sword, blue cape, medieval "
 "tavern interior, fireplace, upper body"),
("sela", "npc", "Sela (Iron Wolves)", ["Sela"], [],
 "1girl, solo, adult woman, short black hair, sarcastic expression, leather armor, longbow, quiver, forest "
 "background, upper body"),
("kell", "npc", "Brother Kell (Iron Wolves)", ["Kell"], [],
 "1boy, solo, adult man, mature face, stubble, nervous expression, cleric, grey robes, mace, sun pendant, short brown hair, medieval tavern interior, fireplace, upper body"),
("jory", "npc", "Jory (Iron Wolves)", ["Jory"], [],
 "1boy, solo, young man, grin, messy red hair, rogue, dark leather armor, daggers, flipping coin, alley, upper body"),
("aldo", "npc", "Aldo Fenn, the miller", ["Aldo"], [],
 "1boy, solo, middle-aged man, jovial smile, round face, flour on clothes, miller, apron, watermill interior, "
 "flour sacks, ominous shadow, upper body"),
("vael", "npc", "Sister Vael of the Seven Cinders", ["Vael"], [],
 "1girl, solo, mature female, beautiful, pale skin, long white hair, red eyes, serene smile, crimson and black "
 "robes, standing stones, red glow, night, upper body"),
("varrick", "npc", "Captain Varrick of the Red Hounds", ["Varrick"], [],
 "1boy, solo, rugged handsome man, dark beard, scar on cheek, laughing, twin axes, red cloak, leather and chain "
 "armor, bandit, campfire, night, upper body"),
("skarnak", "npc", "Skarnak the Smiling, Goblin King", ["Skarnak"], [],
 "goblin, monster, solo, goblin king, grey green skin, pointy ears, wide grin, sharp teeth, crude iron crown, "
 "bone necklace, fur cloak, cave, torchlight, upper body"),
("ines", "npc", "Sister Ines Varga, inquisitor", ["Ines"], [],
 "1girl, solo, adult woman, red hair, scar on face, fierce eyes, inquisitor, holding white mask, white and silver "
 "armor, chains, holy symbol, muddy medieval town street, small chapel behind her, overcast, upper body"),
("barty", "npc", "Barty Pennywhistle", ["Barty", "Pennywhistle"], [],
 "1boy, solo, halfling, short, chubby, curly brown hair, big grin, peddler, colorful patched coat, huge backpack "
 "full of junk, road, upper body"),
("tobias", "npc", "Tobias Grell, the Butcher", ["Tobias", "Tobias Grell"], [],
 "1boy, solo, huge gaunt man, wild matted hair, blood on mouth, crazed eyes, ragged clothes, bone totems, dark "
 "forest, horror, upper body"),

# ---------------------------------------------------------------- Cenas
("c_greywater", "cena", "Greywater", ["Greywater"], [],
 "no humans, scenery, medieval village inside a tall wooden palisade, stone well in a muddy square, timber-framed houses, thatched roofs, carts, puddles, overcast sky, dark forest behind the palisade"),
("c_lantern", "cena", "The Last Lantern", ["Last Lantern"], [],
 "scenery, tavern interior, medieval inn, low wooden beams, large fireplace, people drinking, warm lighting, "
 "tankards"),
("c_guild", "cena", "Greywater guild post", ["guild post", "quest board"], [],
 "no humans, scenery, indoors, adventurer guild hall, large wooden notice board on the wall covered with many papers, long reception counter with an open book, wooden tables and stools, weapons on the wall, high wooden beams, hanging lanterns, warm light"),
("c_fork", "cena", "The edge of the Wildmarch", ["Wildmarch"], [],
 "no humans, scenery, forest edge, ancient dark forest, dirt path splitting into three paths, fog, giant trees"),
("c_barrow", "cena", "The Hollow Barrow", ["Hollow Barrow"], [],
 "no humans, scenery, burial mound, stone doorway, grassy hill, dark entrance, dead trees, mist"),
("c_mill", "cena", "Millbrook mill at night", ["Millbrook"], ["watermill", "the mill", "miller", "Aldo"],
 "no humans, scenery, stone watermill, large wooden water wheel, creek, medieval european village, night, moonlight, one lit window, fog, eerie"),
("c_stones", "cena", "The Weeping Stones", ["Weeping Stones"], [],
 "no humans, scenery, ring of ancient standing stones, glowing runes, red liquid dripping, deep forest, night, "
 "red glow"),
("c_hounds", "cena", "The Red Hounds' camp", ["Red Hounds", "Kessel"], [],
 "no humans, scenery, ruined stone tower, wooden stockade, bandit camp, campfires, crates, red banners with a dog emblem, night"),
("c_pyre", "cena", "The witch's pyre", ["Hesper"], ["pyre", "burn", "burning", "stake", "flames"],
 "old woman tied to a wooden stake, long grey hair, shawl, pile of firewood, burning torches, angry crowd of villagers with pitchforks, village square, night, from behind the crowd, wide shot"),
("c_raid", "cena", "Goblin raid", ["goblin", "goblins"], ["raid", "burning", "on fire", "flames", "torches"],
 "goblins with torches, green skin, pointy ears, burning farmhouse, burning barn, fleeing cows, night, smoke, fire, wide shot"),
("c_warren", "cena", "The Gnashing Warren", ["Gnashing Warren", "warren"], [],
 "no humans, scenery, huge dark cave mouth in a hillside, crude spiked wooden palisade, skulls on wooden stakes, smoke, dusk, red sky, dead trees"),
("c_glade", "cena", "The Moonbell glade", ["Moonbell"], [],
 "no humans, scenery, forest glade, glowing blue flowers, will-o-wisps, floating lights, night, magical"),
]

# ---------------------------------------------------------------- Batalhas e momentos (repetem, com variações)
# Canela. Barba, cicatriz no olho e cabelo curto são marcas que o modelo repete sempre: com "medium hair" ele mudava de
# cabelo a cada imagem e às vezes saía feminino. O retrato do perfil (canela_perfil.png) usa o mesmo CAN.
_CARA = "black hair, short hair, beard, facial hair, thick eyebrows, green eyes, scar across eye, toned male"
_ROUPA = "white shirt, sleeves rolled up, brown leather shoulder harness, brown gloves, dark brown pants"
CAN = f"1boy, male focus, mature male, handsome, {_CARA}, {_ROUPA}"
# O Canela em cenas de ação: quantas pessoas e a cena vêm antes (ver _acao), e só no fim o rosto e a roupa.
CAN_LUTA = f"{_CARA}, {_ROUPA}"
LUTA = ["attack", "attacks", "attacking", "lunge", "lunges", "slash", "slashes", "strike",
        "strikes", "fight", "fighting", "battle", "swing", "swings", "stab", "stabs", "claws",
        "dodge", "dodges", "parry", "ambush",
        "charge", "charges", "rush", "rushes", "leaps", "arrow", "arrows", "snaps", "thrashes", "hisses",
        "snarls", "growls", "roars", "shrieks", "blade", "blow", "bites"]
# Palavras que o Narrador usa ao roubar uma skill e ao subir de nível
ROUBO = ["skill stolen", "stolen skill", "steal this skill", "available for theft", "Thief activated", "absorbed",
         "absorbs", "skill acquired", "New skill", "skill gained"]
NIVEL = ["Level up", "Leveled up", "level increased", "reached level", "new level"]

_CABELO_CURTO = "black hair, short hair"
def _acao(cena):
    """Ordem que o modelo entende: quantas pessoas, que ele é homem, o monstro e a cena, e só no fim cabelo e roupa."""
    n = next((x for x in ("3boys", "2boys", "1girl") if cena.startswith(x)), "")
    cena = cena[len(n):].lstrip(", ")
    # sem isto ele luta de costas para o inimigo; mas contra bicho, árvore ou tentáculo, "facing another" desenha um segundo Canela
    if "from side" in cena and re.search(r"battle|fight", cena) and (n in ("2boys", "3boys") or re.search(r"goblin|bandit|cultist|skeleton|orc\b|knight|undead", cena)):
        cena = cena.replace("from side", "facing another, from side", 1)
    if n == "1girl":   # inimiga: ela vem primeiro e ele em primeiro plano de costas, senão ela sai homem e com a roupa dele
        return f"1boy, 1girl, mature female, {cena}, man in the foreground from behind, holding a sword, {_CABELO_CURTO}, {_ROUPA}, battle, horror"
    quem = n or "1boy"
    # sem "tall, broad shoulders": essas marcas passavam para o monstro, e o goblin saía um gigante musculoso
    # de costas não se vê o rosto dele: a cicatriz, a barba e os olhos verdes iam parar na cara do monstro
    ele = ", ".join(t for t in CAN_LUTA.split(", ") if not re.search(r"beard|facial hair|eyebrows|eyes|scar", t)) if "from behind" in cena else CAN_LUTA
    return ", ".join([quem, "male focus, mature male", cena, ele])
def luta(gid, titulo, chaves, cena, grupo, repetir=6, neg=""):
    return (gid, "batalha", titulo, chaves, LUTA, _acao(cena),
            {"grupo": grupo, "repetir": repetir, **({"neg": neg} if neg else {})})

def so_bicho(gid, titulo, chaves, cena, grupo, repetir=6, neg=""):
    """Só a criatura, vista pelos olhos dele: com os dois na imagem, o monstro sai com a cara do Canela e ele sai com a careca do orc."""
    return (gid, "batalha", titulo, chaves, LUTA, cena, {"grupo": grupo, "repetir": repetir, "neg": neg or "1boy, human, 1girl, cute"})

GALERIA += [
luta("b_goblin1", "Goblins!", ["goblin", "goblins"], "fighting a goblin, short skinny goblin, green skin, pointy ears, ragged loincloth, goblin attacking him with a rusty knife, open mouth, sharp teeth, he slashes with a dagger, motion lines, from side, battle, blood, forest path, daylight", "goblin"),
luta("b_goblin2", "Surrounded", ["goblin", "goblins"], "many small goblins, green skin, pointy ears, skinny, sharp teeth, surrounded, goblins jumping at him, he slashes a goblin with a rusty sword, blood, from side, fighting, battle, torches, forest, night", "goblin"),
("b_goblin3", "batalha", "Goblin ambush", ["goblin", "goblins"], LUTA,
 "goblins, green skin, long pointy ears, ugly, sharp teeth, evil grin, ragged leather clothes, crouching on a thick tree branch, aiming a bow, arrow, more goblins hiding among the leaves, looking down, ambush, forest, daylight, battle",
 {"grupo": "goblin", "repetir": 6, "neg": "1girl, female, human, elf, cute, chibi, fairy, wings, hat, orc, giant, muscular goblin",
  "legenda": "goblin archers hiding in the trees, an ambush in the forest, arrows flying"}),
so_bicho("b_hob", "Hobgoblin", ["hobgoblin", "hobgoblins"], "no humans, monster, (huge muscular hobgoblin with orange skin, tusks and long pointy ears:1.3), bald, iron armor, raising a spiked club, roaring, incoming attack, from below, cave, torchlight", "hobgoblin", neg="1boy, human, beard, 1girl, cute"),
luta("b_wolf1", "Dire wolves", ["wolf", "wolves", "dire wolf"], "huge grey wolf, animal, dire wolf pouncing in mid-air, attacking him, open mouth, fangs, claws, he leans back and thrusts a dagger at it, motion lines, from side, forest, fallen leaves, daylight, battle", "wolf"),
luta("b_wolf2", "The pack", ["wolf", "wolves", "dire wolf"], "pack of black wolves, animals, bared fangs, lunging at him, attacking, he swings a torch at them, sword in the other hand, from side, night, full moon, forest, mist", "wolf"),
luta("b_ant1", "Giant ants", ["ant", "ants"], "giant ants, arthropod, black ants the size of dogs, mandibles, swarm, he kicks an ant away and swings a sword, from side, forest floor, ant hill, daylight, battle", "ant"),
luta("b_ant2", "The ant queen", ["ant queen"], "giant queen ant, arthropod, huge abdomen, mandibles, translucent eggs, he faces it with a sword, from behind, size difference, underground tunnel, dim light", "antqueen", 10),
luta("b_beetle1", "Giant beetle", ["beetle", "beetles"], "giant stag beetle, arthropod, shiny black shell, six legs, huge mandibles, charging at him, he leaps aside and swings a short sword, from side, size difference, forest, daylight, battle", "beetle"),
luta("b_beetle2", "Iron carapace", ["beetle", "beetles"], "giant rhinoceros beetle, arthropod, single long horn, brown shell, six legs, the horn clashes with his sword, sparks, from side, forest, battle", "beetle"),
luta("b_spider1", "Spider", ["spider", "spiders"], "giant spider, arthropod, eight legs, hairy, many eyes, lunging down at him, attacking, fangs, he leans back and slashes upward with a dagger, from side, spider web, silk, dark forest, battle", "spider"),
luta("b_spider2", "Webwood", ["spider", "spiders", "broodmother"], "giant spider, arthropod, eight legs, many eyes, fangs, thick spider webs, cocoons, he cuts a web with a sword, from behind, size difference, ravine, fog, battle", "spider"),
luta("b_hornet", "Killer hornets", ["hornet", "hornets"], "giant hornets, arthropod, yellow and black stripes, wings, stingers, swarm diving at him, attacking, he swings a torch at them, from side, cliff, blue sky, battle", "hornet"),
luta("b_boar", "Wild boar", ["boar", "boars", "Old Tusk"], "huge wild boar, animal, brown fur, tusks, charging at him, mud splash, he braces and thrusts a spear at it, from side, forest, daylight, battle", "boar"),
luta("b_owlbear", "Owlbear", ["owlbear"], "owlbear, owl head, bear body, brown feathers, beak, huge claws swinging at him, attacking, size difference, he leans back and slashes with a sword, from side, forest, battle", "owlbear", 10),
luta("b_bandit1", "Bandits", ["bandit", "bandits", "Red Hounds"], "2boys, bandit with red cloak and hood, scarf over mouth, clashing swords, sword fight, sparks, from side, forest road, daylight, battle", "bandit"),
luta("b_bandit2", "Red Hounds", ["bandit", "bandits", "Red Hounds"], "2boys, bearded bandit in red cloak, dual wielding axes, attacking, he blocks with a sword, from side, campfire, tents, night, battle", "bandit"),
luta("b_skel1", "Skeletons", ["skeleton", "skeletons", "ghoul", "ghouls"], "skeleton warriors, undead, bones, rusty swords, broken shields, he smashes a skeleton with a sword, bone fragments, from side, crypt, torchlight, battle", "skeleton"),
luta("b_skel2", "The Barrow King", ["Barrow King"], "skeleton knight, undead, skull face, glowing blue eyes, tattered cape, iron crown, rusted armor, greatsword raised, towering over him, he stands before it with a sword, from behind, size difference, stone tomb, crypt, blue candlelight, battle", "barrowking", 10),
luta("b_cult", "Cultists", ["cultist", "cultists", "Ashborn"], "cultists in black hooded robes, curved daggers, a man with burning cracked skin behind them, he fights with a sword, from side, standing stones, fire, night, battle", "cult"),
luta("b_slime", "Slime", ["slime", "slimes"], "giant green slime monster, translucent blob, bubbles, bones floating inside the slime, towering over him, he holds a sword, from behind, size difference, forest, daylight, battle", "slime"),
("s_roubo1", "batalha", "Skill stolen", ROUBO, [],
 f"{CAN}, glowing blue energy flowing from a defeated monster into his open hand, particles, magic, holographic "
 "window, forest, night", {"grupo": "roubo", "repetir": 6}),
("s_roubo2", "batalha", "Skill stolen", ROUBO, [],
 f"{CAN}, kneeling over a fallen monster, blue light rising into his chest, glowing eyes, magic, dark", {"grupo": "roubo", "repetir": 6}),
("s_roubo3", "batalha", "Skill stolen", ROUBO, [],
 _acao("several small blue holographic windows floating around him, he touches one of them with a finger, from side, dark forest, night, blue glow"), {"grupo": "roubo", "repetir": 6}),
("s_level1", "batalha", "Level up", NIVEL, [],
 _acao("pillar of golden light around him, golden particles, looking at his glowing hands, wide shot, forest clearing, night"), {"grupo": "nivel", "repetir": 8}),
("s_level2", "batalha", "Level up", NIVEL, [],
 f"{CAN}, clenched fist, golden glowing aura, wind, floating holographic window, confident smile", {"grupo": "nivel", "repetir": 8}),

# ---------------------------------------------------------------- Greywater, segunda leva
("pell", "npc", "Pell the fishmonger", ["Pell"], [],
 "1boy, solo, halfling, short, round face, loud grin, fishmonger, apron, cart of fish, medieval market square, upper body"),
("hob", "npc", "Sergeant Hob", ["Hob"], [],
 "1boy, solo, middle-aged man, stubble, lazy smile, town guard, dented chain mail, spear, holding dice, wooden "
 "palisade gate, upper body"),
("crake", "npc", "Crake, the Baron's steward", ["Crake"], [],
 "1boy, solo, thin man, sharp face, cold smile, black coat, ink stained fingers, ledger, stone manor hall, candles, upper body"),
("wenna", "npc", "Wenna", ["Wenna"], [],
 "1girl, solo, adult woman, tall, sunburned skin, brown hair in ponytail, blunt expression, farmer, hunting bow, "
 "simple dress, farmhouse, fields, forest edge, upper body"),
("gideon", "npc", "Gideon Marsh", ["Gideon"], [],
 "1boy, solo, old man, grizzled, scarred, tired eyes, stubble, worn leather armor, tankard, old map on table, "
 "tavern corner, candlelight, upper body"),
("fennick", "npc", "Fennick the bard", ["Fennick"], [],
 "1boy, solo, young man, dandy, feathered hat, smug smile, holding lute, colorful clothes, tavern stage, upper body"),
("c_hut", "cena", "Mother Hesper's hut", ["Hesper's hut", "willows"], [],
 "no humans, scenery, crooked hut by willow trees, river, herbs drying, smoke from chimney, dusk"),
("c_redroot", "cena", "Redroot Hollow", ["Redroot"], [],
 "no humans, scenery, forest hollow, tall earthen ant mounds, thick red tree roots, sunbeams, moss"),
("c_webwood", "cena", "Webwood Ravine", ["Webwood"], [],
 "no humans, scenery, narrow ravine, giant spider webs between rock walls, white silk cocoons hanging, dead trees, fog, dim light, creepy"),
("c_spire", "cena", "The Fallen Spire", ["Fallen Spire"], [],
 "no humans, scenery, crashed white tower leaning out of the ground in a forest, glowing blue glyphs, overgrown, epic"),
("c_moldehall", "cena", "Moldehall", ["Moldehall"], [],
 "no humans, scenery, stone manor on a hill, grey sky, guards, gloomy"),
("c_wenna", "cena", "Wenna's farm", ["Wenna's farm"], [],
 "no humans, scenery, small lonely farmhouse with thatched roof, barn, broken wooden fence, vegetable garden, edge of a dark forest, evening, warm window light"),

# ---------------------------------------------------------------- Outras regiões (básico)
("c_saltmere", "cena", "Saltmere", ["Saltmere"], [],
 "no humans, scenery, port city, harbor full of ships, cliffs with mansions, docks, sunset"),
("c_chainmarket", "cena", "The Chain Market", ["Chain Market"], [],
 "scenery, medieval port town square, wooden stage, iron cages, hanging chains and shackles, crowd from behind, ships, overcast, grim", {"neg": "1girl, female, smile"}),
("c_mermaid", "cena", "The Gutted Mermaid", ["Gutted Mermaid"], [],
 "scenery, rowdy pirate tavern interior, dancers on stage, sailors, lanterns"),
("c_seacaves", "cena", "The Sea Caves", ["Sea Caves"], [],
 "no humans, scenery, flooded sea cave dungeon, glowing water, wet rocks"),
("c_valecrest", "cena", "Valecrest", ["Valecrest"], [],
 "no humans, scenery, white citadel on a cliff above a river, great medieval city, banners, sunny"),
("c_academy", "cena", "Astralis Academy", ["Astralis"], [],
 "scenery, magic academy castle on a river island, students in uniforms, towers"),
("c_greenveil", "cena", "Greenveil", ["Greenveil"], [],
 "no humans, scenery, colossal ancient forest, elven tree city, glowing lanterns, mist"),
("c_kharduram", "cena", "Khar-Durim", ["Khar-Durim"], [],
 "no humans, scenery, giant underground dwarven hall, stone pillars, rivers of lava, forges"),
("c_steppes", "cena", "The Fang Steppes", ["Fang Steppes"], [],
 "scenery, endless grassland, nomad yurts, horses, wolf banners, sunset"),
("c_lumenhold", "cena", "Lumenhold", ["Lumenhold"], [],
 "no humans, scenery, white holy city on a lake, golden cathedral, light rays"),
("c_nocturne", "cena", "Nocturne", ["Nocturne"], [],
 "no humans, scenery, obsidian demon city, red sky, black towers"),
("c_ashpeaks", "cena", "The Ashpeaks", ["Ashpeaks", "Vyrmathra"], [],
 "scenery, volcanoes, huge sleeping dragon silhouette under lava light, ash sky"),
("c_reach", "cena", "The Shattered Reach", ["Shattered Reach", "floating ruins"], [],
 "no humans, scenery, floating ruins of a sky city above a scarred wasteland, waterfalls falling from islands"),
("pip", "npc", "Pip", ["Pip"], [],
 "1girl, solo, adult woman, fox ears, fox tail, orange red hair, sly grin, thief, dark clothes, harbor alley, night, lanterns, upper body"),
("aldous", "npc", "Brother Aldous", ["Aldous"], [],
 "1boy, solo, young man, kind awkward smile, priest robes, holding book, small chapel, candles, upper body"),
("sabine", "npc", "Sabine Holt", ["Sabine"], [],
 "1girl, solo, tall woman, scars, short ash blonde hair, greatsword on back, tankard, tavern, upper body"),
("oskar", "npc", "Oskar Vell", ["Oskar"], [],
 "1boy, solo, fat man, perfumed, rings, silk robes, cruel smile, slave market stage, chains, upper body"),
("kessa", "npc", "Mother Kessa, the Widow", ["Kessa", "Mother Kessa"], [],
 "1girl, solo, old woman, black veil, poison vial, smugglers den, candles, upper body"),
("garrick", "npc", "Garrick Thorne", ["Garrick"], [],
 "1boy, solo, middle-aged man, eyepatch, grey beard, muscular, guildmaster, adventurers guild hall, upper body"),
("lina", "npc", "Lina", ["Lina"], [],
 "1girl, solo, adult woman, half-elf, pointy ears, cheerful smile, receptionist uniform, guild counter, upper body"),
("whiskers", "npc", "Admiral Whiskers", ["Admiral Whiskers"], [],
 "no humans, huge fat orange cat sleeping on a wooden counter, guild hall"),
("cassius", "npc", "Cassius Vire", ["Cassius"], [],
 "1boy, solo, handsome young man, golden hair, charming smile, rich merchant clothes, contract scroll, luxurious office, upper body"),
("kestrel", "npc", "Kestrel", ["Kestrel"], [],
 "1girl, solo, adult woman, black hair in high ponytail, cocky grin, floating weapons around her, arena, upper body"),
("elara", "npc", "Saint Elara", ["Elara"], [],
 "1girl, solo, adult woman, nun, sad eyes, golden light, gilded cell, upper body"),
("lucas", "npc", "Lucas Moreau", ["Lucas"], [],
 "1boy, solo, young man, earnest face, knight armor, large glowing shield, palace hall, upper body"),
("dorian", "npc", "Dorian Ash", ["Dorian"], [],
 "1boy, solo, young man, white hair, bitter expression, black flames in hand, dark armor, demon city, upper body"),
("edmund", "npc", "Crown Prince Edmund", ["Edmund"], [],
 "1boy, solo, handsome man, prince, crown, charming smile, cold eyes, glass greenhouse with roses, upper body"),
("seraphine", "npc", "Princess Seraphine", ["Seraphine"], [],
 "1girl, solo, adult woman, princess, silver hair, cold intelligent eyes, library, candlelight, upper body"),
("roderic", "npc", "General Roderic", ["Roderic"], [],
 "1boy, solo, middle-aged man, general, plate armor, scarred, stern, war camp, banners, upper body"),
("vashkar", "npc", "The Demon Lord Vashkar", ["Vashkar", "Demon Lord"], [],
 "1boy, solo, demon lord, horns, calm smile, long dark hair, black and red regalia, obsidian throne, upper body"),
("morvaine", "npc", "Morvaine, the Bone Duchess", ["Morvaine"], [],
 "1girl, solo, mature female, elegant, pale, black gown, bone crown, hall of bones, upper body"),
("gorrath", "npc", "Gorrath the Ruinous", ["Gorrath"], [],
 "1boy, solo, giant, titan warrior, huge muscular, grey skin, massive axe, battlefield, upper body"),
("sylvara", "npc", "Sylvara of a Thousand Faces", ["Sylvara"], [],
 "1girl, solo, mature female, succubus, beautiful, small horns, seductive smile, half-closed eyes, elegant black ball gown, deep neckline, cleavage, bare shoulders, palace ballroom, sensitive, upper body"),
("ashknight", "npc", "The Ashen Knight", ["Ashen Knight"], [],
 "1boy, solo, knight in ash grey armor, tattered cape, ember glow, ruins, upper body"),
("morra", "npc", "Captain Morra Vane", ["Morra"], [],
 "1girl, solo, adult woman, pirate captain, tricorn hat, cutlass, ship deck, storm, upper body"),
("ilythiel", "npc", "Queen Ilythiel", ["Ilythiel"], [],
 "1girl, solo, elf queen, ancient, long silver hair, leaf crown, forest throne, upper body"),
("brannoc", "npc", "High King Brannoc", ["Brannoc"], [],
 "1boy, solo, dwarf king, braided beard, crown, rune hammer, stone throne hall, upper body"),
("ulgar", "npc", "Ulgar, the Wolf Khan", ["Ulgar", "Wolf Khan"], [],
 "1boy, solo, wolf ears, wolf tail, muscular, beastfolk warlord, fur cloak, steppe camp, upper body"),
("ophelia", "npc", "Archmage Ophelia Strand", ["Ophelia"], [],
 "1girl, solo, mature female, archmage, long purple robes, glasses, magic tower study, upper body"),
("daichi", "npc", "Daichi Mori, Hero of Dawn", ["Daichi"], [],
 "1boy, solo, young man, arrogant smile, hero, golden armor, holy sword, cathedral, upper body"),
("sofia", "npc", "Sofia Reyes, Hero of Mercy", ["Sofia"], [],
 "1girl, solo, adult woman, kind eyes, hero, white robes, glowing barrier, cathedral, upper body"),
("marcus", "npc", "Marcus Webb, Hero of Judgment", ["Marcus"], [],
 "1boy, solo, man, fanatic eyes, hero, silver armor, spear, cathedral, upper body"),
("malachai", "npc", "Grand Inquisitor Malachai Venn", ["Malachai"], [],
 "1boy, solo, old man, grand inquisitor, white mask pushed up, piercing eyes, cathedral, upper body"),
]

# ---------------------------------------------------------------- Lado sombrio (sem sexo), ninho goblin, chefes, sensual
def grupo(gid, tipo, titulo, chaves, requer, pos, nome, repetir=10, neg=""):
    return (gid, tipo, titulo, chaves, requer, pos, {"grupo": nome, "repetir": repetir, **({"neg": neg} if neg else {})})
# Cenas com várias pessoas: o gerador junta frases ("two men hanged by the neck, hooded executioner") numa figura só.
# Funciona melhor em etiquetas curtas, um assunto principal, quantas pessoas no começo, e o SEM_MOCA no neg quando
# a cena é de homens (sem ele, sai uma moça de anime no meio).
SEM_MOCA = "1girl, female, smile"
RAPTO = ["kidnapped", "kidnap", "kidnapping", "abducted", "abduction", "dragged away", "carried off"]
ESCRAVO = ["slave", "slaves", "chained", "shackled", "slave collar", "slave caravan"]
MORTOS = ["dead bodies", "slaughtered", "massacre", "piles of bodies", "bodies everywhere"]
TORTURA = ["torture", "tortured", "torturer", "rack", "hot iron", "interrogation"]
NINHO = ["goblin nest", "nest", "warren", "tunnels", "colony", "lair"]
GOB = ["goblin", "goblins"]
BORDEL = ["brothel", "courtesan", "courtesans", "Rosehip House", "whore", "whores", "prostitute", "prostitutes"]
DANCA = ["dancer", "dancers", "dancing girl", "dancing girls"]
TERMAS = ["hot spring", "hot springs", "mixed bath", "bathhouse", "bath house", "Emberwell"]
SENS = "mature female, beautiful, sensitive"
exec(bloco("palavras"))   # as palavras das suas linhas (privado/galeria.py)
GALERIA += [
grupo("d_rapto1", "cena", "Taken in the night", RAPTO, [], "goblins, green skin, pointy ears, sharp teeth, (two ugly goblins carrying a big tied sack between them:1.4), running, from side, holding a torch, dark forest path, night, fog, horror", "rapto", neg="1girl, female, human, muscular goblin, giant"),
grupo("d_rapto2", "cena", "Taken in the night", RAPTO, [], "2boys, male focus, black hooded cloaks, hood up, shaded face, (carrying a large sack over shoulder:1.2), rope, horse, wooden cart, medieval village, dirt street, night, fog, moonlight, lantern, sneaking, wide shot, sinister", "rapto", neg="1girl, female, smile, modern, japanese architecture"),
grupo("d_escravo1", "cena", "Slave caravan", ESCRAVO, [], "line of prisoners in rags walking, iron collars linked by a long chain, heads down, armed guard on horseback, whip, muddy road, rain, wide shot", "escravo"),
grupo("d_escravo2", "cena", "Slave pens", ESCRAVO, [], "multiple boys, male focus, skinny men, beard, dirty torn shirts, (inside a cage, behind bars:1.3), iron bars, hands on the bars, metal collar, sad, looking down, "
      "wooden dock, medieval, overcast, grim", "escravo", neg=SEM_MOCA + ", hood, cloak, armor, muscular, modern, skyscraper, city"),
grupo("d_escravo3", "cena", "Auction", ESCRAVO, [], "multiple boys, male focus, wooden stage, chained men standing in a line, ragged clothes, "
      "iron collars, heads down, fat man in rich robes pointing at them, crowd from behind in the foreground, harbor, ships, grim", "escravo", neg=SEM_MOCA),
grupo("d_mortos1", "cena", "Aftermath", MORTOS, [], "multiple boys, male focus, corpses, battlefield, dead soldiers in armor lying in the mud, broken spears, torn banners, crows on the bodies, smoke, grey sky, wide shot", "mortos", neg="1girl, female, standing"),
grupo("d_mortos2", "cena", "Aftermath", MORTOS, [], "burned village ruins, bodies under sheets, smoke, survivors "
      "weeping, grim", "mortos"),
grupo("d_forca", "cena", "Public hanging", ["hanged", "gallows", "noose", "execution"], [], "2boys, hanged, noose, rope around neck, wooden gallows, hanging corpses, limp, head down, ragged clothes, bound arms, feet off the ground, from below, crows, medieval village, crowd silhouettes in the foreground, overcast, grey sky, grim, horror", "forca", neg="armor, weapon, sword, giant, monster, 1girl"),
grupo("d_forca2", "cena", "Public hanging", ["hanged", "gallows", "noose", "execution"], [], "1boy, male focus, hanged, noose, rope around neck, corpse, limp, closed eyes, head tilt, ragged shirt, arms behind back, barefoot, wooden gallows, full body, crowd below, medieval houses, crows, grey sky, death, horror", "forca", neg="armor, weapon, sword, giant, monster, 1girl"),
grupo("d_tortura1", "cena", "The question room", TORTURA, [], "no humans, dungeon torture chamber, chains on walls, "
      "rack, brazier with hot irons, blood stains, torchlight, grim", "tortura"),
grupo("d_tortura2", "cena", "Interrogation", TORTURA, [], "2boys, male focus, hooded torturer in a leather apron, holding a glowing hot iron rod, "
      "man chained to a chair, ragged clothes, sweat, screaming, facing another, from side, dungeon, brazier, torchlight, dark, horror", "tortura", neg=SEM_MOCA),
grupo("g_tunel", "cena", "Inside the warren", NINHO, GOB, "narrow dirt cave tunnel, goblins with torches walking, green skin, pointy ears, "
      "bones and skulls on the ground, crude wooden bridge, underground, dark", "ninho", 8),
grupo("g_forja", "cena", "The goblin forges", NINHO, GOB, "goblin smiths hammering jagged blades, crude forge, sparks, "
      "underground cave, goblin, monster", "ninho", 8),
grupo("g_despensa", "cena", "The larder", NINHO, GOB, "goblin larder cave, meat hooks, bones, carcasses, "
      "flies, dim light, goblin, monster, horror", "ninho", 8),
grupo("g_xama", "cena", "Shaman rite", NINHO, GOB, "goblin shamans dancing around a green fire, skull totems, cave, "
      "goblin, monster", "ninho", 8),
("g_jaulas", "cena", "The brood pens", ["brood pit", "brood pits", "brood pen", "brood pens", "cages"], GOB,
 "dark cave prison, wooden cages, captive villagers in ragged clothes huddled together, despair, goblin guards with "
 "spears, dim torchlight, grim"),
("g_trono", "cena", "Skarnak's throne", ["Skarnak's throne", "throne cave"], [],
 "goblin king on a throne of bones in a huge cave, crude iron crown, goblin court, torches, goblin, monster"),

# chefes e apex
("x_carvalho", "chefe", "The Hanged Oak", ["Hanged Oak"], [],
 "giant corrupted oak tree monster, bodies hanging from branches, glowing amber heart in trunk, dead clearing, "
 "fog, horror, monster, no humans"),
("x_cervo", "chefe", "The Ghost Stag", ["Ghost Stag"], [],
 "giant white spirit stag with glowing antlers of light, ancient forest, dawn, mist, majestic, no humans"),
("x_aranha", "chefe", "The Broodmother", ["broodmother"], [],
 "no humans, spider, (huge black spider with eight long legs and a bloated abdomen:1.4), many red eyes, fangs, cocoons hanging on thick webs behind it, dark ravine, monster, horror, from below"),
("x_golem", "chefe", "Sky-golem", ["sky-golem", "sky golem"], [],
 "no humans, giant stone golem, white marble body, glowing blue runes carved on its chest, single glowing eye, ancient ruined hall, tilted pillars, floating rubble, from below"),
("x_matriarca", "chefe", "The Brine Matriarch", ["Brine Matriarch"], [],
 "huge crab witch monster, barnacle shell, flooded cave, glowing water, monster, no humans"),
("x_kraken", "chefe", "The Kraken", ["Kraken"], [],
 "no humans, octopus, (giant octopus tentacles wrapped around a wooden sailing ship:1.4), kraken, suction cups, storm, huge waves, lightning, wide shot"),
("x_colmeia", "chefe", "The Hive Mother", ["Hive Mother", "Deep Hunger"], [],
 "giant eyeless insectoid queen, glitching red light, swarm, dwarven ruins, horror, monster, no humans"),
("x_basilisco", "chefe", "Basilisk queen", ["basilisk"], [],
 "giant basilisk serpent, glowing eyes, petrified warriors, forest ruins, monster, no humans"),
("x_vampiro", "chefe", "The Vampire Lord", ["Vampire Lord", "Mornveil"], [],
 "1boy, vampire lord, pale, red eyes, elegant black coat, gothic castle hall, candles, blood goblet"),
("x_dragao", "chefe", "Vyrmathra", ["Vyrmathra"], [],
 "colossal black dragon awakening in a volcano, lava, glowing eyes, ash sky, no humans"),
("x_acougueiro", "chefe", "The Butcher of the Wildmarch", ["the Butcher", "Butcher of the Wildmarch"], [],
 "1boy, tall gaunt man, long matted white hair, sunken eyes, bloody apron, crouching by a campfire, holding a cleaver, animal carcasses on hooks, bones, dark forest, night, horror"),
("x_vael", "chefe", "The red moon rite", ["red moon", "ritual", "rite"], ["Vael", "Covenant", "cultist", "cultists"],
 "1girl, white haired priestess raising her arms, ring of standing stones, red moon, cultists in robes, red light"),

# coleção sensual (adultas, ecchi)
("odile", "npc", "Madam Odile", ["Odile"], [],
 f"1girl, solo, {SENS}, voluptuous, dark red lips, velvet dress, deep neckline, cleavage, seductive smile, "
 "brothel parlor, red lanterns, upper body"),
("juniper", "npc", "Juniper", ["Juniper"], [],
 f"1girl, solo, {SENS}, red hair, freckles, cheerful smile, loose silk robe, bare shoulders, brothel room, candles, upper body"),
("saffi", "npc", "Saffi", ["Saffi"], [],
 f"1girl, solo, {SENS}, cat ears, cat tail, playful wink, short silk dress, cleavage, brothel lounge, upper body"),
("delphine", "npc", "Delphine", ["Delphine"], [],
 f"1girl, solo, {SENS}, long blonde hair, cold elegant beauty, sheer silk gown, bare shoulders, luxurious room, upper body"),
("mirela", "npc", "Mirela", ["Mirela"], [],
 "1girl, solo, mature female, shy, brown hair, modest simple dress, worried eyes, brothel hallway, upper body"),
("isolde", "npc", "Isolde the sorceress", ["Isolde"], [],
 f"1girl, solo, {SENS}, long black hair, violet eyes, teasing smile, black dress with thigh slit, cleavage, "
 "magic sparks, tavern room, candlelight, upper body"),
("rook", "npc", "Rook", ["Rook"], [],
 f"1girl, solo, {SENS}, cat ears, cat tail, black hair, golden eyes, revealing light armor, midriff, daggers, "
 "smirk, caravan camp, upper body"),
grupo("e_bordel1", "cena", "The Rosehip House", BORDEL, [], "2girls, mature female, sensitive, one blonde and one black-haired woman in silk robes, sitting side by side on red cushions, holding wine cups, smiling, red lanterns, medieval parlor, curtains", "bordel"),
grupo("e_bordel2", "cena", "The Rosehip House", BORDEL, [], f"1girl, {SENS}, courtesan sitting by a window in a silk "
      "robe, folding fan, candlelight, curtains", "bordel"),
grupo("e_bordel3", "cena", "The Rosehip House", BORDEL, [], f"multiple girls, {SENS}, women in towels in a steamy "
      "bathhouse, wooden tubs, lanterns", "bordel"),
grupo("e_danca1", "cena", "Dancers", DANCA, [], f"multiple girls, {SENS}, belly dancers in revealing outfits on "
      "a tavern stage, sailors cheering, lanterns", "danca"),
grupo("e_danca2", "cena", "Dancer", DANCA, [], f"1girl, {SENS}, dancer with veils, bare midriff, spinning, "
      "firelight, tavern", "danca"),
grupo("e_termas1", "cena", "Hot springs", TERMAS, [], f"multiple girls, {SENS}, women relaxing in an outdoor hot "
      "spring, towels, steam, rocks, night, lanterns", "termas"),
grupo("e_termas2", "cena", "Hot springs", TERMAS, [], f"1girl, {SENS}, woman in a hot spring with wet hair, "
      "towel, steam, looking back over shoulder, smile", "termas"),
]

# ---------------------------------------------------------------- Mais variações de roubar skill e subir de nível
# As variações com palavras exigidas (inimigo na cena) têm preferência quando o inimigo aparece na resposta;
# as genéricas servem para qualquer situação.
def roubo(gid, cena, requer=()):
    return (gid, "batalha", "Skill stolen", ROUBO, list(requer), _acao(cena), {"grupo": "roubo", "repetir": 6})
def roubo_pov(gid, bicho, lugar, requer=()):
    """Em primeira pessoa: o monstro morto ocupa a imagem e só a mão do Canela aparece. Com ele inteiro na cena, o bicho sumia."""
    p = (f"{bicho}, defeated, lying on the ground, full body, blue glowing light flowing out of the body, "
         f"pov, pov hands, brown leather gloves, one hand reaching out, open palm, blue light flowing into the palm, {lugar}, dramatic lighting")
    return (gid, "batalha", "Skill stolen", ROUBO, list(requer), p, {"grupo": "roubo", "repetir": 6, "neg": "1girl, female, breasts, long hair, bare hands"})
def nivel(gid, cena, requer=()):
    return (gid, "batalha", "Level up", NIVEL, list(requer), _acao(cena), {"grupo": "nivel", "repetir": 8})
INSETO = ["insect", "insects"]
GALERIA += [
roubo("r_gen4", "standing in the rain, blue glowing runes spiraling around his raised forearm, looking at his hand, from side, dark forest, night"),
roubo("r_gen5", "clenched fist raised in front of his chest, blue glowing particles flowing into the fist, hand focus, upper body, dark background"),
roubo("r_gen6", "blue ghost of a beast dissolving into his open palm, from side, dungeon corridor, torchlight"),
roubo("r_gen7", "holographic blue window floating in front of him, reading it with a grin, sunset, forest clearing"),
roubo("r_gen8", "crouching, one palm on the ground, blue light rising from the grass around his hand, from side, morning mist, forest"),
roubo("r_gen9", "standing, from behind, outstretched arms, looking up, aura, streams of blue light swirling around him, cave, dark"),
roubo_pov("r_besouro", "dead giant stag beetle on its back, arthropod, insect, legs curled up, cracked black shell", "forest floor, daylight",
      ["beetle", "beetles"] + INSETO),
roubo_pov("r_formiga", "dead giant black ants, arthropod, insect, legs curled up", "ant hill, forest, daylight",
      ["ant", "ants"]),
roubo_pov("r_aranha", "dead giant spider on its back, arthropod, hairy, eight legs curled up, torn spider web", "dark forest",
      ["spider", "spiders"]),
roubo_pov("r_vespa", "dead giant hornet, arthropod, insect, yellow and black stripes, broken wings", "rocky cliff, daylight",
      ["hornet", "hornets"]),
roubo_pov("r_goblin", "dead goblin corpse, monster, bald, skinny, green skin, pointy ears, big nose, fangs, closed eyes, leather armor, blood pool", "forest, night",
      ["goblin", "goblins", "hobgoblin"]),
roubo_pov("r_lobo", "dead grey wolf lying on its side, animal, closed eyes, blood", "forest, moonlight, night",
      ["wolf", "wolves"]),
roubo_pov("r_javali", "dead wild boar lying on its side, animal, tusks, closed eyes, mud, blood", "forest, daylight", ["boar", "boars"]),
roubo_pov("r_humano", "dead bandit lying face down, red cloak, dropped axe, blood pool", "forest road, grey sky",
      ["bandit", "bandits", "Red Hounds", "cultist", "cultists"]),
roubo_pov("r_morto", "skeleton warrior collapsed in a pile of bones, undead, skull, rusty sword", "crypt, torchlight",
      ["skeleton", "skeletons", "ghoul", "ghouls", "undead"]),
nivel("lv3", "forest clearing, golden light and swirling leaves around him, looking at his hands"),
nivel("lv4", "hilltop at night, golden light rising around him, starry sky, wind, arms slightly open, eyes closed, wide shot"),
nivel("lv5", "golden holographic window floating in front of him, surprised, small grin, from side, upper body, forest, daylight"),
nivel("lv6", "rain, golden glow around him, raindrops floating, looking up, from below, dark forest"),
nivel("lv7", "standing in a pillar of golden light, golden particles, glowing, clenched fists, looking up, dead giant beetles on their backs on the ground, wide shot, forest",
      ["insect", "insects", "ant", "ants", "beetle", "beetles", "spider", "spiders", "hornet", "hornets"]),
nivel("lv8", "standing over dead goblins, small goblins lying on the ground, green skin, golden light around him, holding a bloody sword, forest, night, moonlight, cowboy shot", ["goblin", "goblins"]),
nivel("lv9", "inside a cave, golden glowing veins of light on his skin, crystals, triumphant"),
]
















# ---------------------------------------------------------------- Tudo o que faltava: chefes em luta, bestiário, eventos
# Lutas com o Canela usam luta() (aparecem com palavras de combate); o resto, palavras próprias da cena.
# NOVAS_PERTO / NOVAS_LONGE entram nas rodadas da ordem de geração (perto vem antes).
NOVAS_PERTO, NOVAS_LONGE = [], []
def _n(lista, *itens):
    for it in itens:
        GALERIA.append(it); lista.append(it[0])
GORE = "blood, blood splatter, gore, guro"
MORTE = ["dies", "died", "dead", "killed", "slain", "falls dead", "corpse", "lifeless", "finished off"]

# chefes perto de Greywater: 2 lutas + o fim de cada um
_n(NOVAS_PERTO,
 luta("b_oak1", "The Hanged Oak", ["Hanged Oak"], "giant tree monster, treant, wooden body, tree bark, face carved in the trunk, glowing amber eyes, long branches as arms, corpses hanging from the branches by ropes, he holds an axe, from behind, size difference, dead forest, fog, horror", "chefe_oak", 10, neg="fur, insect, spider, animal"),
 luta("b_oak2", "The Hanged Oak", ["Hanged Oak"], "(giant tree monster:1.2), treant, tree bark, face in the trunk, glowing amber eyes, wooden claws, roots wrapped around his leg, he swings an axe, amber sap, wood splinters, from side, dead forest, night, battle, horror", "chefe_oak", 10),
 grupo("x_carvalho2", "chefe", "The Hanged Oak burns", ["Hanged Oak"], MORTE + ["burns", "burning", "fire"], "giant corrupted oak tree burning, flames, glowing amber heart cracking, falling bodies, embers, night, no humans, horror", "chefe_oak", 10),
 luta("b_brood1", "The Broodmother", ["broodmother", "Broodmother"], "enormous spider queen, arthropod, eight legs, many green eyes, dripping venom, egg sacs, he stands with a sword, from behind, size difference, spider web ravine, green light, battle, horror", "chefe_brood", 10),
 luta("b_brood2", "The Broodmother", ["broodmother", "Broodmother"], "(giant spider:1.3), spider, many small spiders, spider web, egg sacs, he is tangled in white silk threads, holding a knife, dark ravine, night, battle, horror", "chefe_brood", 10),
 grupo("x_aranha2", "chefe", "The Broodmother falls", ["broodmother", "Broodmother"], MORTE, "giant dead spider on its back, legs curled, green ichor pooling, torn webs, ravine, dawn light, no humans", "chefe_brood", 10),
 luta("b_bking1", "The Barrow King", ["Barrow King"], "skeleton king, undead, rusted iron crown, rusted plate armor, red cape, greatsword clashing with his sword, sparks, from side, tomb, blue fire, battle", "chefe_bking", 10),
 luta("b_bking2", "The Barrow King", ["Barrow King"], "(skeletons:1.3), undead, many skeleton warriors with rusty swords, giant skeleton king with a golden crown, green glowing eyes, stone coffins, he holds a sword, from behind, crypt, green fog, battle, horror", "chefe_bking", 10),
 grupo("x_bking", "chefe", "The Barrow Blade", ["Barrow Blade", "Barrow King"], MORTE + ["Barrow Blade", "chest"], "shattered skeleton king on a stone throne, open treasure chest, cold iron sword glowing pale blue, crypt, dust, no humans", "chefe_bking", 10),
 luta("b_bqueen", "The Brood Beetle queen", ["Brood Beetle", "beetle queen", "Brood Beetle queen"], "giant beetle queen, arthropod, bloated pale abdomen, larvae, slimy eggs, mandibles, he holds a torch and a sword, from behind, size difference, dungeon, battle, horror", "chefe_bqueen", 10),
 luta("b_gutrag1", "Gutrag One-Ear", ["Gutrag", "One-Ear"], "2boys, hobgoblin, orc, monster boy, green skin, bald, tusks, one ear missing, scars, plate armor, huge cleaver clashing with his sword, sparks, size difference, from side, goblin camp, torches, night, battle", "chefe_gutrag", 10),
 luta("b_gutrag2", "Gutrag One-Ear", ["Gutrag", "One-Ear"], "(hobgoblin warlord:1.2), monster, green skin, tusks, roaring, goblin horde charging behind him, burning tents, he stands alone with a sword, from behind, ravine, night, fire, battle", "chefe_gutrag", 10),
 grupo("x_gutrag", "chefe", "Gutrag's head", ["Gutrag", "One-Ear"], MORTE + ["severed head", "beheaded", "his head on", "head on a spike"], f"no humans, (severed goblin head on a wooden spike:1.4), green skin, one long pointy ear, open mouth, tusks, burning camp behind, night, {GORE}, horror", "chefe_gutrag", 10),
 luta("b_skarnak1", "Skarnak the Smiling", ["Skarnak", "Goblin King"], "goblin king, tall green goblin, wide grin, iron crown, fur cape, jagged greatsword clashing with his sword, sparks, from side, throne of bones, huge cave, goblins watching, battle", "chefe_skarnak", 10),
 luta("b_skarnak2", "Skarnak the Smiling", ["Skarnak", "Goblin King"], "(goblin king laughing:1.2), green skin, iron crown, green poison mist, armored hobgoblins closing in, he is on one knee with a sword, from behind, cave, battle, horror", "chefe_skarnak", 10),
 grupo("x_skarnak", "chefe", "The king is dead", ["Skarnak", "Goblin King"], MORTE + ["crown"], f"dead goblin king slumped on a throne of bones, crown fallen, sword through his chest, fleeing goblins, cave, {GORE}, no humans", "chefe_skarnak", 10),
 luta("b_butcher1", "The Butcher", ["the Butcher", "Butcher of the Wildmarch"], "2boys, tall gaunt madman, long white hair, pale, bloody apron, bone cleaver, attacking, he blocks with a sword, from side, forest camp, carcasses on hooks, campfire, night, battle, horror", "chefe_butcher", 10),
 luta("b_butcher2", "The Butcher", ["the Butcher", "Butcher of the Wildmarch"], "2boys, (gaunt madman:1.2), long white hair, bloody mouth, wide eyes, lunging, grabbing his arm, bone totems, dark forest, blood splatter, from side, battle, horror", "chefe_butcher", 10),
 luta("b_vael1", "Sister Vael", ["Vael", "Sister Vael"], "1girl, witch, very long white hair, red eyes, long black dress, wide sleeves, blood magic, floating blades of blood, evil smile, facing viewer, standing stones, red moon, night", "chefe_vael", 10, neg="2boys, androgynous"),
 luta("b_vael2", "Sister Vael", ["Vael", "Sister Vael"], "(tentacles made of blood:1.2), glowing red magic circle, cultists in black hooded robes with daggers, he slashes with a sword, from behind, standing stones, red moon, night, battle, horror", "chefe_vael", 10),
 luta("b_varrick1", "Varrick", ["Varrick"], "2boys, laughing bearded man, long black hair, red cape, dual wielding axes, duel, weapons clashing, sparks, from side, burning wooden stockade, night, battle", "chefe_varrick", 10),
 luta("b_varrick2", "Varrick", ["Varrick"], "2boys, bearded man with two axes charging, red cape, bandits in the background, he braces with a sword, from behind, ruined stone tower, rain, mud, battle", "chefe_varrick", 10),
 luta("b_brutus", "Brutus", ["Brutus"], "giant ogre, grey skin, iron collar, iron club smashing the ground, he jumps aside with a sword, from side, size difference, wagons, muddy road, rain, battle", "chefe_brutus", 10),
 luta("b_golem1", "The sky-golem", ["sky-golem", "sky golem"], "giant stone golem, white marble body, glowing blue runes, one blue eye firing a beam, he dodges, from behind, size difference, ruined ancient hall, floating rubble, battle", "chefe_golem", 10),
 grupo("x_golem2", "chefe", "The golem falls", ["sky-golem", "sky golem"], MORTE + ["destroyed", "shatters", "broken"], "no humans, (broken white stone golem lying on the floor in pieces:1.4), severed stone arm, cracked stone head, one dim eye, rubble, sparks, tilted ancient hall, blue glyphs on the walls", "chefe_golem", 10),
 luta("b_cervo", "The Ghost Stag", ["Ghost Stag"], "giant white stag, glowing antlers, animal, head lowered to charge, light particles, he braces with a spear, from behind, size difference, ancient forest, mist, battle", "chefe_cervo", 10),
 grupo("x_cervo2", "chefe", "Mercy", ["Ghost Stag"], ["mercy", "spare", "spared", "lowers", "bows"], _acao("giant white stag, animal, glowing antlers, floating light particles, he kneels before it with his sword on the ground, from side, size difference, ancient forest, dawn, mist, peaceful"), "chefe_cervo", 10),
)

# bestiário que ainda não tinha imagem (perto: Wildmarch, Barrow, goblins)
_n(NOVAS_PERTO,
 luta("b_rat1", "Giant rats", ["giant rat", "giant rats", "rat", "rats"], "swarm of giant rats, animals, mangy fur, sharp teeth, he swings a torch, from behind, crypt, bones, torchlight, battle", "rat"),
 luta("b_rat2", "Giant rats", ["giant rat", "giant rats", "rat", "rats"], "(giant rat:1.3), animal, mangy fur, long teeth, red eyes, leaping at him, he holds a knife, from behind, granary, grain sacks, lantern light, blood, battle", "rat"),
 luta("b_ghoul1", "Ghouls", ["ghoul", "ghouls"], "ghouls, undead, pale emaciated bodies, long claws, hairless monster, sharp teeth, lunging at him from open tombs, attacking, he slashes a ghoul with a sword, from side, crypt, green fog, battle, horror", "ghoul"),
 ("b_ghoul2", "batalha", "Ghouls", ["ghoul", "ghouls"], LUTA, "no humans, (ghoul:1.4), undead, zombie, bald, pale grey skin, emaciated, bloody mouth, long claws, crouching over a dead body, looking up at viewer, crypt, torchlight, blood, blood splatter, horror", {"grupo": "ghoul", "repetir": 6, "legenda": "a pale ghoul looks up from the corpse it was eating, blood on its mouth", "neg": "1girl, female, hair, cute, skeleton, skull"}),
 luta("b_centi", "Giant centipede", ["centipede", "centipedes"], "giant centipede, arthropod, countless legs, orange legs, black segmented body, mandibles, coiled above him, he raises a sword, from behind, size difference, wet cave, battle, horror", "centipede"),
 luta("b_rabbit", "Horned rabbits", ["horned rabbit", "horned rabbits"], "white rabbits with a single horn, animals, jumping at him, he falls backward surprised, tall grass, meadow, blue sky, comedic, battle", "rabbit"),
 luta("b_wisp", "Will-o'-wisps", ["will-o'-wisp", "wisp", "wisps"], "blue will-o'-the-wisps, floating flames, he wades knee-deep in black water, hands of corpses reaching from the water, from behind, swamp, night, fog, horror", "wisp"),
 luta("b_redcap", "Redcaps", ["redcap", "redcaps"], "goblins with blood-red caps, iron boots, scythes, evil grin, he blocks a scythe with a sword, from side, forest, night, blood splatter, battle", "redcap"),
 luta("b_rider", "Wolf riders", ["wolf rider", "wolf riders", "goblin rider", "goblin riders"], "goblins riding giant wolves, green skin, spears, charging at him, attacking, he braces with a spear, from side, forest, night, moonlight, battle", "rider"),
 luta("b_gshaman", "Goblin shaman", ["goblin shaman", "shaman", "hedge shaman"], "goblin shaman, green skin, bone mask, skull staff, green magic, he shields his face with his arm, from side, cave, green fire, battle", "gshaman"),
 so_bicho("b_trap", "Goblin traps", ["trap", "traps", "pit trap", "snare", "trappers"], "goblin, monster, (three ugly goblins looking down from the edge of a pit and laughing:1.4), green skin, long pointy ears, sharp teeth, from below, pov, looking at viewer, wooden spikes, dirt walls, roots, daylight above", "gtrap", neg="1boy, human, 1girl, cute, elf, hair"),
 so_bicho("b_kobold", "Kobolds", ["kobold", "kobolds"], "no humans, monster, (three small scaly kobolds with dog snouts:1.4), yellow eyes, hunched, snarling, holding pickaxes, lantern, looking at viewer, mine tunnel, wooden beams, lantern light, incoming attack", "kobold", neg="1boy, human, 1girl, cute, animal ears, chibi"),
 so_bicho("b_orc1", "Orcs", ["orc", "orcs"], "no humans, orc, monster, (huge orc with green skin and tusks:1.3), war paint, roaring, swinging a huge cleaver at viewer, incoming attack, from below, motion lines, forest", "orc"),
 ("b_orc2", "batalha", "Orcs", ["orc", "orcs"], LUTA, "no humans, (orc warband:1.3), group of huge orcs, green skin, tusks, iron armor, battle axes, spears, tattered war banners, marching toward viewer, burning village, smoke, from below, horror", {"grupo": "orc", "repetir": 6, "legenda": "an orc warband marches out of a burning village with axes and banners", "neg": "1girl, female, human, cute, chibi"}),
 luta("b_ogre", "Ogre", ["ogre", "ogres"], "(giant ogre:1.2), monster, bald, fat, big belly, orange skin, tusks, loincloth, holding a wooden club, roaring, looking down, he stands before it with a sword, from behind, size difference, broken cart, forest road, battle", "ogre"),
 luta("b_troll1", "Troll", ["troll", "trolls"], "giant troll, grey mossy skin, long arms, long nose, reaching for him, he raises a sword, from behind, size difference, stone bridge, river, battle", "troll"),
 luta("b_troll2", "Troll", ["troll", "trolls"], "(giant troll on fire:1.2), monster, grey skin, screaming, he holds a burning torch, from behind, size difference, stone bridge, night, flames, battle, horror", "troll"),
 luta("b_lizard", "Lizardmen", ["lizardman", "lizardmen"], "lizardmen, green scales, reptile heads, tails, thrusting spears at him, attacking, rising from water, he parries with a sword, from side, swamp, reeds, mist, battle", "lizard"),
 luta("b_ashborn", "Ashborn", ["Ashborn"], "2boys, (monster man with black cracked skin:1.2), glowing orange cracks, burning hair, topless male, glowing eyes, burning fist, he blocks with a sword, from side, ruined chapel, embers, fire, battle", "ashborn"),
 luta("b_eel", "Giant eels", ["giant eel", "giant eels", "eel", "eels"], "giant eel, long black body, lightning, rising out of the water, open mouth, sharp teeth, towering over him, he raises a sword, from behind, size difference, flooded cave, blue light, battle", "eel"),
)
# vitórias sangrentas e sem humanos (aparecem quando um inimigo morre)
_n(NOVAS_PERTO,
 grupo("d_gore1", "cena", "After the slaughter", ["goblin", "goblins"], MORTE + ["slaughter", "bloodbath"], f"multiple boys, goblin, monster boy, green skin, pointy ears, dead, corpses, lying on back, empty eyes, open mouth, ragged clothes, stab wound, severed arm, crows, forest clearing, blood pool, {GORE}, from above, horror", "gore", 8, neg="1girl, female, standing, skull, helmet, muscular"),
 grupo("d_gore2", "cena", "After the slaughter", ["bandit", "bandits", "Red Hounds"], MORTE + ["slaughter", "bloodbath"], f"multiple boys, male focus, (dead soldiers lying on the ground:1.4), corpses, closed eyes, on back, red cloaks, mud, broken spears, crows, burning wooden stockade in background, rain, {GORE}, grim, wide shot", "gore", 8, neg=SEM_MOCA + ", standing, log, tree stump, hood"),
 grupo("d_gore3", "cena", "Bloodied", ["blood", "bloodied", "covered in blood"], ["covered in blood", "soaked in blood", "drenched in blood", "blood-soaked"], _acao("covered in blood, holding a bloody sword, dead goblins on the ground around him, green skin, severed arm, looking down, wide shot, night, moonlight, blood, blood splatter, gore, guro"), "gore", 8),
 grupo("d_gore4", "cena", "Dismembered", ["severed", "dismembered", "cut in half", "decapitated", "beheaded"], [], f"goblin, monster boy, green skin, bald, dead, (severed goblin head on the ground:1.3), severed arm, blood pool, broken swords, muddy battlefield, crows, {GORE}, horror", "gore", 8, neg="1girl, female, standing, muscular, hair, long hair"),
)

# eventos do lore que ainda não tinham imagem
_n(NOVAS_PERTO,
 ("c_brightwater1", "cena", "The Brightwater farm", ["Brightwater", "Brightwater farm", "farm raid", "raided farm"], [],
  f"no humans, raided farmhouse burning at night, slaughtered cows, goblin arrows in the door, bloody drag marks into the forest, {GORE}, grim"),
 grupo("c_brightwater2", "cena", "Brightwater, the morning after", ["Brightwater", "Brightwater farm"], ["morning", "dawn", "aftermath", "ashes", "bury", "graves"],
  "1boy, male focus, old farmer kneeling before a fresh grave, holding a sword, wooden crosses, burned farmhouse, charred beams, smoke, crows, dawn, overcast, wide shot, grim", "brightwater", 12, neg=SEM_MOCA),
 grupo("c_assalto1", "cena", "Night assault on Greywater", ["night assault", "palisade attack", "siege of Greywater", "goblin horde"], [],
  "huge goblin horde attacking a wooden palisade at night, burning arrows, ladders, militia with spears on the wall, fire, chaos, blood, goblin, monster", "assalto", 6),
 grupo("c_assalto2", "cena", "The palisade burns", ["night assault", "palisade attack", "siege of Greywater", "goblin horde"], ["gate", "breach", "breached", "burning", "fire"],
  f"goblin horde, many small goblins, green skin, pointy ears, torches, running through a broken wooden gate, burning palisade, village men with pitchforks, corpses on the ground, night, fire, {GORE}, monster", "assalto", 6, neg=SEM_MOCA + ", muscular goblin"),
 ("c_assalto3", "cena", "Holding the wall", ["night assault", "palisade attack", "siege of Greywater", "goblin horde"], LUTA, "no humans, (many small goblins climbing over a wooden palisade wall:1.3), short skinny goblins, green skin, pointy ears, sharp teeth, ladders, knives, torches, from above, night, fire, smoke, horror", {"grupo": "assalto", "repetir": 6, "legenda": "goblins swarm over the wooden palisade at night with ladders and torches", "neg": "1girl, female, cute, chibi, flying, wings, orc, giant, muscular goblin"}),
 ("c_tithe", "cena", "The black tithe", ["tithe cart", "goblin tithe", "Molde's tithe", "Molde's pact"], [],
  "covered cart guarded by baron's soldiers at a forest edge at night, goblins waiting in the trees, lanterns, sinister deal, grim"),
 grupo("c_falsos1", "cena", "The false goblins", ["false goblins", "goblin masks", "masked raiders", "fake raid"], [],
  "human raiders wearing crude goblin masks attacking a village at night, torches, swords, burning hut, grim", "falsos", 10),
 grupo("c_falsos2", "cena", "Unmasked", ["false goblins", "goblin masks", "masked raiders", "fake raid"], ["unmask", "unmasked", "mask", "baron's men", "soldiers"],
  "1boy, male focus, dead soldier lying on his back, chainmail, closed eyes, green wooden goblin mask on the ground beside his head, blood pool, from above, torchlight, night, grim", "falsos", 10, neg=SEM_MOCA + ", standing"),
 grupo("c_peste1", "cena", "The grey cough", ["plague", "grey cough", "plague cart", "quarantine"], [],
  "plague cart full of grey-skinned corpses pulled through a muddy village, plague doctor mask, smoke, despair, grim, horror", "peste", 10),
 grupo("c_peste2", "cena", "Quarantine", ["plague", "grey cough", "plague cart", "quarantine"], ["quarantine", "sealed", "burn", "burning"],
  "multiple boys, male focus, soldiers with spears, cloth over their mouths, narrow medieval street, red cross painted on a wooden door, planks nailed over the door, smoke, night, fire in the distance, grim", "peste", 10, neg=SEM_MOCA),
 grupo("c_arena1", "cena", "The blood pit", ["blood pit", "the pit"], [],
  f"1boy, male focus, gladiator, topless male, ragged pants, broken spear, facing a giant monster, owl head, bear body, brown feathers, beak, size difference, from behind, round sand arena, stone walls, crowd watching from above, torn corpse, {GORE}, battle", "arena", 8, neg="1girl, female, robe, hood"),
 grupo("c_arena2", "cena", "The blood pit", ["blood pit", "the pit"], LUTA,
  _acao("2boys, hobgoblin with a cleaver, monster boy, orange skin, bald, tusks, he blocks with a sword, from side, sandy arena pit, stone walls, nobles watching from above, blood on the sand, battle"), "arena", 8),
 grupo("c_arena3", "cena", "Fed to the beasts", ["blood pit", "the pit"], MORTE + ["feed", "fed", "beasts", "loser"],
  f"no humans, (giant ant:1.4), arthropod, insect, two huge black ants with big mandibles, tearing at a corpse, broken chains, bones, sand pit, stone walls, {GORE}, horror", "arena", 8),
 ("c_thornhollow", "cena", "Thornhollow", ["Thornhollow", "goblin camp"], [],
  "scenery, goblin camp in a forest ravine, crude wooden palisade, sharpened logs, ragged tents, skulls on wooden stakes, campfire smoke, a few small goblins far away, dusk, wide shot"),
 grupo("c_afogadas", "cena", "The drowned shrine", ["drowned shrine", "Sallow Ford", "Mother of Waters"], [],
  "flooded stone shrine in reeds, offerings of flowers, a drowned body in a white dress floating face down, candles on the water, fog, horror", "afogadas", 12),
 ("c_ashby", "cena", "The Ashby seizure", ["Ashby"], ["seize", "seizure", "seized", "debt", "debts"],
  "multiple boys, male focus, medieval soldiers, helmets, chainmail, red tabards, carrying a wooden chest out of a thatched cottage, old man kneeling in the mud, begging, goat on a rope, cart full of furniture, muddy village street, overcast, wide shot, grim",
  {"neg": SEM_MOCA + ", skirt", "legenda": "baron's soldiers taking furniture and livestock out of peasant homes, a poor village, people kneeling in the mud"}),
 ("c_moldecela", "cena", "Moldehall's cells", ["Moldehall"], ["cell", "cells", "dungeon", "prisoner", "prisoners"],
  "multiple boys, male focus, prison cell, iron bars, two gaunt men sitting against a stone wall, beards, ragged clothes, shackles, chains, straw on the floor, rats, wet stone, dungeon, torchlight, dark, grim", {"neg": SEM_MOCA + ", window, outdoors"}),
 ("c_mercado", "cena", "Market day", ["market day", "Liar's Night"], [],
  "busy village market day, juggler, pig race, fish stalls, laughing villagers, muddy square, sunny, cheerful"),
 ("c_lanternas", "cena", "The Harvest Lantern festival", ["Harvest Lantern", "lantern festival", "harvest festival"], [],
  "night festival in a village square, paper lanterns floating on a river, couples dancing, cider barrels, music, warm light, romantic"),
 grupo("s_ranking", "batalha", "World announcement", ["Reincarnator Ranking", "world announcement", "global announcement", "ranking"], [],
  "giant glowing blue status window in the night sky above a village, ranking list of names, people looking up in awe, fantasy", "ranking", 15),
 grupo("s_fusao", "batalha", "Skill fusion", ["fusion", "fuse", "fused", "fusing"], ["skill", "skills"],
  _acao("red glowing orb and blue glowing orb spiraling together above his open palm, magic, upper body, dark background, light on his face"), "fusao", 10),
 ("e_igreja", "cena", "The Church's inquisition", ["Inquisition", "inquisitor", "inquisitors", "white masks"], [],
  "inquisitors in white masks and white robes marching through a town with torches, burning books, frightened townsfolk, grim"),
 ("c_orfanato", "cena", "Saint Meridian orphanage", ["orphanage", "Saint Meridian"], [],
  "no humans, scenery, old stone orphanage, worn front door, laundry lines, poor harbor district, medieval, overcast, grey sky"),
 ("c_corte", "cena", "The royal court", ["royal court", "King Aldric", "Lorvane"], [],
  "multiple boys, male focus, throne room, old king with a white beard and a crown, sitting on a golden throne, knights in armor standing in rows, red carpet, banners, candles, wide shot", {"neg": "1girl, female"}),
)
# longe: monstros e chefes de outras regiões
_n(NOVAS_LONGE,
 luta("b_matriarca", "The Brine Matriarch", ["Brine Matriarch"], "(giant crab monster with the torso of a witch:1.2), barnacles, seaweed hair, huge claws raised, towering over him, he braces with a spear, from behind, size difference, flooded sea cave, battle", "chefe_matriarca", 10),
 luta("b_crab", "Crab-men", ["crab-men", "crab man", "crabmen"], "(humanoid crab monsters:1.3), red shell, big pincers, surrounding him, he swings a sword, from behind, flooded cave, glowing water, battle", "crab"),
 ("b_drowned", "batalha", "The drowned dead", ["drowned dead", "drowned one", "drowned ones", "drowned sailor", "drowned sailors"], LUTA, "no humans, (drowned zombies:1.3), undead, bloated blue-grey skin, seaweed, empty white eyes, rising out of black water, arms reaching toward viewer, sea cave, dim blue light, horror", {"grupo": "drowned", "repetir": 6, "legenda": "drowned corpses rise from the black water with their arms out", "neg": "1girl, female, cute, hat"}),
 luta("b_kraken", "The Kraken", ["Kraken"], "(giant octopus tentacles:1.3), kraken, wooden ship deck, mast, he cuts a tentacle with a sword, from behind, storm, huge waves, rain, battle", "chefe_kraken", 10),
 luta("b_wyvern", "Wyvern", ["wyvern", "wyverns"], "(wyvern:1.3), dragon, green scales, spread wings, stinger tail, diving at him, he aims a bow \\(weapon\\), from behind, mountain cliff, wind, battle", "wyvern"),
 luta("b_basilisk", "Basilisk", ["basilisk"], "(giant snake:1.3), green scales, crown-like crest, open mouth, fangs, towering over him, he holds a sword, from behind, size difference, stone statues of warriors, forest ruins, battle", "chefe_basilisk", 10),
 luta("b_vampire", "The Vampire Lord", ["Vampire Lord", "Mornveil"], "2boys, (vampire lord:1.2), pale skin, red eyes, long white hair, black cape, bats, claws, he slashes with a sword, from side, gothic hall, candles, blood, battle", "chefe_vampire", 10),
 luta("b_hive", "The Hive Mother", ["Hive Mother", "Deep Hunger"], "(giant insect queen:1.3), arthropod, no eyes, red glitch, swarm of insects, he holds a torch, from behind, size difference, dwarven ruins, battle, horror", "chefe_hive", 10),
 luta("b_dragon", "Vyrmathra", ["Vyrmathra"], "(giant black dragon breathing fire:1.2), wings spread, he hides behind a broken shield, from behind, size difference, volcano, lava, ash, battle", "chefe_dragon", 10),
 luta("b_morvaine", "Morvaine", ["Morvaine", "Bone Duchess"], "1girl, necromancer, pale skin, very long black hair, purple eyes, long black dress, bone crown, purple magic, cruel smile, facing viewer, skeletons rising from the ground around her, throne of bones, night", "chefe_morvaine", 10, neg="2boys, androgynous"),
 luta("b_gorrath", "Gorrath", ["Gorrath"], "(giant demon warrior:1.2), red skin, horns, black armor, massive axe raised, he stands before him with a sword, from behind, size difference, battlefield, fire, battle", "chefe_gorrath", 10),
 luta("b_ashknight", "The Ashen Knight", ["Ashen Knight"], "2boys, knight in black full armor, helmet, ash falling, burning sword clashing with his sword, sparks, from side, burning ruins, battle", "chefe_ashknight", 10),
 luta("b_wardens", "Thorn Wardens", ["Thorn Wardens"], "(elf archers:1.2), pointy ears, green hooded cloaks, standing on giant tree branches, many arrows raining down, he runs with a shield raised, from behind, ancient forest, battle", "wardens"),
 luta("b_paladin", "Paladins of Dawn", ["Paladins of Dawn", "paladin", "paladins"], "(knights in shining white armor:1.2), glowing swords, white banners, charging, he stands alone with a sword, from behind, plain, sunlight, battle", "paladin"),
 luta("b_heroes", "The summoned Heroes", ["Hero of Judgment", "summoned heroes", "Hero of Mercy"], "3boys, hero in golden armor with a glowing sword, spearman leaping, he blocks with a sword, from side, cathedral square, sunlight, battle", "heroes"),
)

# Lugares novos de cada região (22/12). Cada um só aparece quando a história está lá: ver regiao_imagem.py.
_n(NOVAS_LONGE,
 # Saltmere
 ("c_drydock", "cena", "The Dry Dock", ["Dry Dock"], [],
  "no humans, scenery, indoors, cozy medieval inn inside the wooden ribs of an unfinished ship, curved wooden beams, round porthole windows, view of the sea, small wooden tables, bowls of soup, hanging lanterns, warm light"),
 ("c_ebbmarket", "cena", "The Ebb Market", ["Ebb Market"], [],
  "scenery, night market on wet sand under a huge wooden pier, thick wooden pillars covered with barnacles, lanterns on poles, small stalls, hooded people with masks, puddles, reflections, dark sea, night"),
 ("c_farol", "cena", "The Breakwater lighthouse", ["Breakwater", "lighthouse"], [],
  "no humans, scenery, old stone lighthouse at the end of a long line of black rocks, glowing lamp, stormy sea, big waves, night, dark clouds, eerie"),
 ("c_wrackline", "cena", "Wrackline", ["Wrackline"], [],
  "no humans, scenery, poor fishing hamlet on a grey beach, wooden huts, driftwood, wrecked ships with broken masts on a reef, lanterns hanging on a cliff, storm, dusk"),
 ("c_escada", "cena", "The Lamp Stair", ["Lamp Stair"], [],
  "no humans, scenery, very long stone staircase climbing between medieval houses on a cliff, hundreds of small lit lanterns along the steps, dusk, harbor and sea far below"),
 # Valecrest
 ("c_lowcity", "cena", "The Low City", ["Low City"], [],
  "no humans, scenery, narrow alley between very tall crooked medieval wooden houses leaning on each other, laundry lines, thick fog, one lantern, wet cobblestones, stairs going down to a river, dawn"),
 ("c_luto", "cena", "The Mourning Market", ["Mourning Market"], [],
  "no humans, scenery, medieval market street, stalls with black cloth, wooden coffins standing in a row, black candles, wreaths of dry flowers, overcast, gloomy"),
 ("c_labirinto", "cena", "The Crimson Labyrinth", ["Crimson Labyrinth", "the Labyrinth"], [],
  "no humans, scenery, dungeon, red stone staircase going down into darkness, towering red stone walls, maze, torches, bones on the floor, dried blood, horror"),
 ("c_seteluzes", "cena", "The Seven Lamps", ["Seven Lamps"], [],
  "no humans, scenery, burned ruined building, broken windows, (seven iron lanterns in a row above the front door:1.2), only one lantern glowing, weeds, night, fog, eerie"),
 ("c_vidro", "cena", "The Dueling Glass", ["Dueling Glass"], [],
  "no humans, scenery, indoors, round arena, (transparent glass floor over dark water:1.2), empty stone benches in a circle, tall windows, reflection, dramatic light"),
 ("c_leak", "cena", "House Ash", ["the Leak", "House Ash"], [],
  "no humans, scenery, indoors, cozy stone common room, (wooden buckets on the floor catching dripping water:1.2), water drops falling from the ceiling, fireplace, worn armchair, blankets, piles of books, candles, rain outside the window"),
 # Lumenhold
 ("c_causeway", "cena", "The Pilgrims' Causeway", ["Causeway"], [],
  "scenery, (long white stone bridge:1.3) crossing a calm lake, water, reflection, people in plain cloaks walking away, from behind, white city with golden domes on the horizon, morning, fog"),
 ("c_espera", "cena", "The Waiting", ["the Waiting"], [],
  "scenery, (many grey tents:1.2), lake shore, sick people lying on straw mats, bandages, long queue of people, white holy city across the water, overcast, sad", {"neg": "modern, car"}),
 ("c_velas", "cena", "The Lake of Candles", ["Lake of Candles"], [],
  "no humans, scenery, (many candles floating on water, floating lanterns:1.3), dark lake, reflection, dusk, mist, white cathedral on the horizon, melancholic", {"neg": "indoors, room"}),
 ("c_rosas", "cena", "The Garden of the Reformed", ["Garden of the Reformed", "the Reformed"], [],
  "scenery, terraces of white roses, gardeners in plain white robes standing still in a row, same empty smile, looking at viewer, garden shears, white cathedral behind, bright daylight, unsettling, eerie"),
 ("c_tribunal", "cena", "The House of Ashes", ["House of Ashes"], [],
  "no humans, scenery, indoors, elegant white courtroom, one empty wooden chair in the center of the room, iron drain in the stone floor, tall windows, white banners with a golden sun, ash on the floor, ominous"),
 # Greenveil
 ("c_sael", "cena", "Sael Ithren", ["Sael Ithren"], [],
  "no humans, scenery, elven city high up in giant trees, rope bridges, round wooden houses growing from the trunks, glowing lanterns, half of the windows dark, night, mist, seen from below"),
 ("c_openhand", "cena", "The Open Hand", ["Open Hand", "Guest Glade"], [],
  "no humans, scenery, indoors, small tavern inside a giant hollow tree, wooden bar counter, shelves with bottles, dartboard on the wall, round window, lanterns, cozy"),
 ("c_pomar", "cena", "The Silent Orchard", ["Silent Orchard"], [],
  "no humans, scenery, orchard, rows of pale trees, (glowing white apples on the branches:1.3), fruit, apple, fallen apples on the grass, fog, twilight, dreamlike, eerie", {"neg": "building, house, cherry blossoms"}),
 ("c_folhas", "cena", "The Archive of Leaves", ["Archive of Leaves"], [],
  "no humans, scenery, ancient grove, giant tree with golden leaves, glowing writing on every leaf, floating leaves, wooden ladders and small platforms, soft light, magical"),
 ("c_prado", "cena", "The Drowned Meadow", ["Drowned Meadow"], [],
  "no humans, scenery, shallow clear lake in a deep forest, stone statues of deer and of an elf warrior standing in the water, water lilies, mist, eerie", {"neg": "fountain"}),
 # Khar-Durim
 ("c_barril", "cena", "The Last Barrel", ["Last Barrel"], [],
  "scenery, indoors, enormous dwarven beer hall carved in rock, one gigantic wooden barrel as large as a house, long tables and benches, beer mugs, bearded dwarves drinking, lanterns, warm light"),
 ("c_cogumelos", "cena", "The Lamp Gardens", ["Lamp Gardens"], [],
  "no humans, scenery, underground cave garden, terraces of giant glowing mushrooms, blue and golden light, small waterfalls, stone bench, peaceful"),
 ("c_portas", "cena", "The Shut Doors", ["Shut Doors"], [],
  "no humans, scenery, underground stone street, (row of tall iron doors welded shut:1.2), metal door, plates of food on the floor, a few candles, darkness, eerie, horror", {"neg": "sky, window"}),
 ("c_slagford", "cena", "Slagford", ["Slagford"], [],
  "no humans, scenery, grim mining town on a slope of black gravel, one muddy street, crooked wooden buildings, stranded wagons, snow, mountains, chimney smoke, overcast"),
 # as estepes
 ("c_fogo", "cena", "The Khan's Fire", ["Khan's Fire"], [],
  "scenery, huge bonfire in the middle of a nomad camp at night, warriors with wolf ears sitting around the fire, yurts on wooden wheels, sparks, starry sky"),
 ("c_ossos", "cena", "The Bone Road", ["Bone Road"], [],
  "no humans, scenery, (giant dragon skeleton:1.3), skull, ribcage, bones, grass field, small wagons between the giant ribs, sunset, long shadows, sky", {"neg": "building, wings, city"}),
 ("c_pipas", "cena", "Widow's Hill", ["Widow's Hill"], [],
  "no humans, scenery, (many colorful kites flying in the sky:1.3), kite, string, grassy hill, wind, clouds, huge sky, late afternoon, melancholic", {"neg": "building, airplane"}),
 ("c_estaca", "cena", "Brandt's Stake", ["Brandt's Stake"], [],
  "no humans, scenery, (burned black wooden fort:1.2), charred palisade, closed gate with heavy chains, skeletons, crows, ash, dead grass, plain, horror", {"neg": "stone castle"}),
 # Nocturne
 ("c_vesper", "cena", "Karn Vesper", ["Karn Vesper"], [],
  "no humans, scenery, gothic city of black glass on a cliff, thin spires, harbor with black stairs, red lanterns, night, moon, black sea"),
 ("c_brasas", "cena", "The Lampless Market", ["Lampless Market"], [],
  "scenery, night market lit only by glowing coals, demons with horns and grey skin, steam from big pots, black glass knives on red cloth, dark street"),
 ("c_estufa", "cena", "Morvaine's Conservatory", ["Conservatory"], [],
  "skeleton, multiple skeletons, skeletons wearing black suits, playing violin, orchestra, music stands, inside a huge greenhouse, glass dome ceiling, orange trees, chandelier, candles, night, elegant, eerie, wide shot"),
 ("c_espantalho", "cena", "The Ash Fields", ["Ash Fields"], [],
  "no humans, scenery, (scarecrows made of rusty knight armor:1.3), helmets, wooden crosses in rows, red soil, farm field, rain, crows, fog, grey sky, horror", {"neg": "building, city, 1boy"}),
 ("c_wrackilha", "cena", "Wrack Island", ["Wrack Island"], [],
  "no humans, scenery, pirate haven in a tropical cove, ships with black sails, houses made of old ship hulls, lanterns, palm trees, dusk"),
 # o norte
 ("c_dragaodado", "cena", "The Loaded Dragon", ["Loaded Dragon"], [],
  "scenery, indoors, lavish medieval gambling hall, red carpets, round tables with dice, cards and gold coins, golden dragon statue, red lanterns, crowd of gamblers"),
 ("c_reliquias", "cena", "Relic Row", ["Relic Row"], [],
  "no humans, scenery, narrow street of small antique shops, strange magic relics in the windows, a glowing sword, a white stone head, floating feathers, snow, lanterns, dusk"),
 ("c_plummet", "cena", "Camp Plummet", ["Camp Plummet"], [],
  "no humans, scenery, (floating islands with ruins in the sky:1.3), long ropes hanging down, many small tents on a red plain below, wind, clouds, sunset", {"neg": "city"}),
 ("c_valevidro", "cena", "Glass Valley", ["Glass Valley"], [],
  "scenery, valley of melted green glass, (dark silhouettes of people trapped inside the glass:1.2), holding hands, translucent, sunlight shining through, desolate, eerie, horror", {"neg": "building, city"}),
 ("c_abismo", "cena", "The Abyss", ["Abyss of Nine Hundred Floors", "the Abyss"], [],
  "no humans, scenery, (colossal round hole in the ground:1.3), abyss, spiral stone stairs along the inner wall, darkness below, small wooden hut at the edge, red sky, volcano on the horizon, from above", {"neg": "castle, city, tower"}),
 # as estradas
 ("c_carnaval", "cena", "The Moonlit Carnival", ["Moonlit Carnival"], [],
  "scenery, night carnival in an empty field, striped tents, strings of lanterns, masked performers standing still, full moon, fog, eerie"),
)

# Os lugares de cada região por onde se passa mais: a taverna, a guilda, o mercado, a rua principal (22/12)
_n(NOVAS_LONGE,
 # Saltmere
 ("c_ancora", "cena", "The Salted Anchor", ["Salted Anchor"], [],
  "scenery, indoors, large medieval guild hall in an old wooden warehouse, rusty anchor hanging on the wall, notice board covered with papers, long tables, adventurers drinking, fat orange cat sleeping on the counter, lanterns, warm light"),
 ("c_brinewalk", "cena", "The Brinewalk", ["Brinewalk"], [],
  "scenery, busy medieval docks, wet wooden planks, tall sailing ships, warehouses, food stalls, crates and barrels, sailors carrying cargo, seagulls, daylight"),
 ("c_rookery", "cena", "The Rookery", ["Rookery"], [],
  "no humans, scenery, slum built of old wrecked ships stacked on a shore, rope bridges, laundry lines, small lit windows in the ship hulls, dusk"),
 ("c_terraco", "cena", "The Gilded Terrace", ["Gilded Terrace"], [],
  "no humans, scenery, white mansions on top of a sea cliff, balconies of blue glass, marble fountain, harbor far below, sunny, blue sky"),
 # Valecrest
 ("c_guildareal", "cena", "The Grand Guild Hall", ["Grand Guild Hall"], [],
  "scenery, indoors, grand white marble hall, brass rails, long queue of adventurers, reception counters, huge wall covered with small name plates, high windows, sunlight"),
 ("c_cidadela", "cena", "The White Citadel", ["White Citadel"], [],
  "no humans, scenery, white palace on a high white cliff above a foggy medieval city, many towers, a single lit window, night, moon"),
 ("c_candlewick", "cena", "Candlewick Row", ["Candlewick Row"], [],
  "no humans, scenery, narrow medieval street of small print shops, sheets of paper drying on lines, wooden signs with a feather quill, candles in the windows, fog, evening"),
 ("c_aurora", "cena", "The Cathedral of Dawn", ["Cathedral of Dawn"], [],
  "no humans, scenery, indoors, gothic cathedral, huge round stained glass window, red light falling on wooden pews, candles, dust in the light"),
 ("c_torneio", "cena", "The Tourney Fields", ["Tourney Fields"], [],
  "scenery, medieval tournament field, striped tents, banners, wooden stands with a crowd, knight in armor riding a horse with a lance, mud, sunny"),
 ("c_refeitorio", "cena", "The Refectory", ["Refectory"], [],
  "scenery, indoors, huge dining hall of a magic academy, four long wooden tables, adult students in dark cloaks eating, old portraits on the walls, candles, high windows", {"regiao": ["valecrest"]}),
 # Lumenhold
 ("c_catedral", "cena", "The Grand Cathedral", ["Grand Cathedral"], [],
  "no humans, scenery, indoors, enormous white cathedral with a golden dome, thousands of lit candles, altar, stairs behind the altar, light rays, holy"),
 ("c_pao", "cena", "The Bread Cloister", ["Bread Cloister"], [],
  "scenery, indoors, convent bakery at night, silent nuns kneading dough at a long table, brick ovens, fresh loaves of bread, warm light, candles"),
 # Greenveil
 ("c_hem", "cena", "The Hem", ["the Hem", "The Hem"], [],
  "no humans, scenery, edge of an ancient forest, giant trees, (row of old mossy standing stones:1.2), moss, arrow with white feathers stuck in the ground, mist, silent", {"neg": "building, house"}),
 ("c_threadmarket", "cena", "Threadmarket", ["Threadmarket"], [],
  "scenery, open air market in a forest meadow, stalls separated by colorful threads, elves and human merchants, bow \\(weapon\\), jars of honey, morning light"),
 ("c_nomes", "cena", "The Grove of Names", ["Grove of Names"], [],
  "scenery, quiet grove of very old trees, elf woman in a long green cloak touching a tree trunk with one hand, from behind, morning mist, soft light, melancholic"),
 # Khar-Durim
 ("c_undergate", "cena", "The Undergate", ["Undergate"], [],
  "scenery, indoors, vast underground hall with carved stone pillars, crowd of travelers with luggage, merchant booths, lanterns, huge closed stone gate"),
 ("c_fundicao", "cena", "The Rune Foundry", ["Rune Foundry"], [],
  "scenery, underground forge, bearded dwarf hammering a glowing sword on an anvil, blue glowing runes, molten metal, sparks, smoke"),
 ("c_muro", "cena", "The Ledger Wall", ["Ledger Wall"], [],
  "no humans, scenery, underground, (long black stone wall covered with engraved text:1.2), many small candles and flowers on the ground, dim light, dark", {"neg": "building, house, sky"}),
 ("c_elevador", "cena", "The Long Lift", ["Long Lift"], [],
  "no humans, scenery, (iron cage elevator hanging from huge chains:1.3), chain, deep dark mine shaft, underground, one lantern, eerie", {"neg": "building, sky, house"}),
 # as estepes
 ("c_movel", "cena", "The Moving City", ["Moving City"], [],
  "no humans, scenery, from above, wide shot, vast grassland, nomad camp, many round white tents, rows of yurts, wooden carts, herd of horses, colorful flags on poles, distant hills, golden hour"),
 ("c_pedras", "cena", "The Singing Stones", ["Singing Stones"], [],
  "no humans, scenery, (ring of tall standing stones, stonehenge:1.3), round holes in the stones, grassy hill, wind, storm clouds, dramatic sky", {"neg": "building, castle, house"}),
 ("c_harrow", "cena", "Fort Harrow", ["Fort Harrow"], [],
  "no humans, scenery, wooden log fort on a bare hill, palisade, watchtower, blue flag, open gate, dirt road, overcast"),
 # Nocturne
 ("c_educado", "cena", "The Polite Devil", ["Polite Devil"], [],
  "no humans, scenery, indoors, small tidy bedroom, (one white goose standing on the floor:1.3), bird, narrow bed, straw, window, red night sky, candle"),
 ("c_contratos", "cena", "The Contract House", ["Contract House"], [],
  "scenery, indoors, silent gothic hall, demon clerks with horns writing at tall desks, red ink, long paper scrolls, candles, solemn"),
 ("c_niveis", "cena", "The Wall of Levels", ["Wall of Levels"], [],
  "no humans, scenery, long black memorial wall covered with carved names, flowers and candles on the ground, red evening sky, light rain, melancholic"),
 ("c_marnegro", "cena", "The Black Sea", ["Black Sea"], [],
  "no humans, scenery, (lone sailing ship:1.2), still black sea, calm water, reflection of stars, night, mist, eerie", {"neg": "city, building, waves", "regiao": ["nocturne", "estradas", "saltmere"]}),
 # o norte
 ("c_novebanhos", "cena", "The Nine Baths", ["Nine Baths"], [],
  "no humans, scenery, outdoor hot spring pools at night, steam, paper lanterns, wooden bathhouse, snow on the roofs"),
 ("c_estatuas", "cena", "The Field of Fallen Statues", ["Fallen Statues"], [],
  "no humans, scenery, (giant broken stone faces half buried in red sand:1.3), fallen statues, desert, small campfire, twilight, stars, eerie", {"neg": "building, city, house"}),
 ("c_sino", "cena", "The Tremor Bell", ["Tremor Bell"], [],
  "no humans, scenery, tall narrow bell tower in a snowy mountain town, big bronze bell, basket hanging on a rope, smoking volcano in the background"),
)
# Escala: no começo da história os insetos são pequenos (do tamanho de um dedo) e o Canela luta com pedra e
# galho. As imagens gigantes só saem quando a resposta fala em bicho grande; as pequenas, quando fala em
# bicho pequeno, pedra ou pisar. A janela do Sistema ("Mandible Bite", "Horn Charge") não conta como luta.
GRANDE = ["huge", "massive", "dog-sized", "horse-sized", "enormous", "monstrous"]
PEQUENO = ["tiny", "small", "finger", "inches", "inch", "palm-sized", "stone", "rock", "stick", "crush", "crushes",
           "crushed", "stomp", "stomps", "step on", "flick"]
_gr = {"b_beetle1", "b_beetle2", "b_ant1", "r_besouro", "r_formiga", "lv7"}
GALERIA[:] = [(it[0], it[1], it[2], it[3], list(GRANDE), *it[5:]) if it[0] in _gr else it for it in GALERIA]
_n(NOVAS_PERTO,
 ("b_beetle_p1", "batalha", "Bug hunting", ["beetle", "beetles"], PEQUENO,
  "1boy, solo, white shirt, sleeves rolled up, hand focus, brown glove, hand holding a grey rock above a beetle, (small black stag beetle with six legs and two mandibles on a mossy log:1.4), beetle, bug, forest floor, sunbeams, close-up",
  {"grupo": "beetle", "repetir": 6, "neg": "egg, fruit, ball, sphere, orb, gem", "legenda": "a man crushing a small stag beetle on a log with a rock"}),
 ("b_beetle_p2", "batalha", "Bug hunting", ["beetle", "beetles"], PEQUENO,
  "1boy, solo, white shirt, sleeves rolled up, hand focus, open palm, brown glove, small shiny beetle on the palm, bug, forest, close-up, depth of field",
  {"grupo": "beetle", "repetir": 6, "legenda": "a small shiny beetle crawling on a man's open palm"}),
 ("b_ant_p1", "batalha", "Ant trouble", ["ant", "ants"], PEQUENO,
  "1boy, solo, white shirt, sleeves rolled up, leather boot stepping on the ground, foot focus, line of small ants, bugs, dead bird, forest floor, close-up, sunlight",
  {"grupo": "ant", "repetir": 6, "legenda": "a colony of small ants swarming around a dead bird on the forest floor"}),
 ("r_besouro_p", "batalha", "Skill stolen", ROUBO, ["beetle", "beetles"],
  "beetle, bug, insect, dead beetle lying on its back on a green leaf, blue light particles rising from the beetle, close-up, macro, forest floor, blurry background, dark, blue glow, pov hands, brown gloves, reaching",
  {"grupo": "roubo", "repetir": 6, "neg": "1girl, female, flower, butterfly, fish", "legenda": "a tiny dead beetle, a thread of blue light rising from it into his fingers"}),
 ("r_formiga_p", "batalha", "Skill stolen", ROUBO, ["ant", "ants"],
  "1boy, solo, white shirt, sleeves rolled up, hand focus, brown glove, small dead ants on the dirt, bugs, tiny blue sparks rising into the palm, forest floor, close-up, blue glow",
  {"grupo": "roubo", "repetir": 6, "legenda": "tiny dead ants on the ground, blue sparks rising from them into his hand"}),
 ("c_vagalumes", "cena", "Fireflies", ["firefly", "fireflies"], [],
  "no humans, swarm of glowing fireflies in a dark forest clearing at dusk, low branches, ferns, magical, peaceful"),
)

# ---------------------------------------------------------------- Cenas gerais (vida de aventureiro)
# Servem para muitos momentos, com qualquer personagem: aparecem quando a narração descreve uma cena parecida com a
# "legenda", mesmo sem nenhuma palavra-chave. Não têm gente no foco, então nunca mostram a pessoa errada.
# Para criar outra: _geral("v_nome", "Título em inglês", "frase em inglês do que está acontecendo", "tags do pedido")
_COM_GENTE = ("v_rua", "v_portao", "v_multidao", "v_taverna", "v_cidade", "v_grupo")
# Quando a ficha diz que você CHEGOU a um lugar com uma destas palavras no nome ("Wildmarch, Mira's camp"), a cena geral dele aparece,
# mesmo que o texto fale mais do caminho do que da chegada. "Near the stream" não conta como chegar ao riacho.
LOCAIS = {
    "v_acampamento": ["camp", "campsite", "encampment", "lean-to", "bivouac"], "v_fogueira": ["camp", "campsite", "campfire", "bivouac"],
    "v_quarto": ["guest room", "rented room", "inn room", "your room", "upstairs room"], "v_taverna": ["tavern", "alehouse", "taproom", "common room"],
    "v_porto": ["harbor", "harbour", "docks", "quay", "wharf"], "v_viela": ["alley", "back alley"], "v_navio": ["ship's deck", "main deck", "aboard ship"],
    "v_ervas": ["apothecary", "herbalist", "healer's hut", "healer's house"], "v_capela": ["chapel"], "v_celeiro": ["barn", "hayloft"],
    "v_ponte": ["bridge", "old bridge"], "v_caverna": ["cave", "cavern", "cave mouth", "cave entrance"], "v_tunel": ["tunnel", "tunnels"],
    "v_ruina": ["ruins", "ruin"], "v_cela": ["cell", "prison cell", "jail", "dungeon cell"], "v_pantano": ["swamp", "bog", "marsh", "mire"],
    "v_cripta": ["crypt", "catacombs", "tomb"], "v_esgoto": ["sewer", "sewers"], "v_biblioteca": ["library", "archive"], "v_salao": ["great hall", "banquet hall"],
    "v_forja": ["forge", "smithy"], "v_penhasco": ["cliff", "cliffs", "cliff edge", "gorge"], "v_cachoeira": ["waterfall"], "v_encruzilhada": ["crossroads"],
    "v_riacho": ["stream", "creek", "brook"],
}
# so_fundo=True: a imagem só serve de fundo da tela (rpg-imagens/fundo.js) e nunca entra no meio da história.
def _geral(gid, titulo, legenda, pedido, requer=(), neg="", so_fundo=False):
    return (gid, "cena", titulo, [], list(requer), f"{'' if gid in _COM_GENTE else 'no humans, '}scenery, medieval fantasy, {pedido}",
            {"grupo": gid, "repetir": 40, "geral": True, "legenda": legenda, **({"local": LOCAIS[gid]} if gid in LOCAIS else {}), **({"neg": neg} if neg else {}), **({"so_fundo": True} if so_fundo else {})})
# de viagem: servem em qualquer estrada
_n(NOVAS_PERTO,
 _geral("v_barcaca", "River barge", "a flat river barge with cargo and a lantern drifting down a wide river",
        "(boat:1.3), watercraft, long flat wooden cargo boat floating on a river, barrels and crates on the deck, lantern on a pole, water, ripples, reeds, riverbank, sky, dusk, outdoors", neg="house, building, architecture, village"),
 _geral("v_passo", "Mountain pass", "a narrow mountain pass in the snow, wind, a steep road",
        "narrow path between two dark cliffs, (mountain:1.2), mountainous horizon, snow, snowing, wind, footprints in the snow, overcast, grey sky, outdoors", neg="building, house, vehicle, wagon, ship"),
 _geral("v_planicie", "Open plains", "endless grass plains under a huge sky, tall grass moving in the wind",
        "endless plain of tall golden grass, wind, huge sky, big clouds, a thin dirt road, sunset"),
 _geral("v_encruzilhada", "Crossroads", "a lonely crossroads with a wooden signpost, two roads, choosing the way",
        "(old wooden signpost:1.3), wooden boards shaped like arrows, fork in the dirt road, two paths, grass field, crow, bare tree, grey sky, horizon, medieval, outdoors", neg="traffic sign, road sign, round sign, modern, building, house, castle, tower, church, city"),
)

_n(NOVAS_PERTO,
 _geral("v_acampamento", "Camp in the forest", "a camp at an old logging site in the forest, a tent, tree stumps and stacked logs",
        "small camp in a forest clearing, canvas tent, tree stumps, stacked logs, bedroll, evening light"),
 _geral("v_fogueira", "Campfire", "a small campfire at night in the forest, a cooking pot, bedrolls, resting for the night",
        "campfire, small cooking pot hanging over the fire, blankets on the grass, backpack, fallen log, forest, night, stars, sparks, warm light"),
 _geral("v_pegadas", "Tracks", "small footprints in the mud leading into the forest, following tracks",
        "small bare footprints in wet mud, trail of footprints leading into a dark forest, ferns, close-up, low angle, late afternoon"),
 _geral("v_simbolo", "A mark on the bark", "a strange symbol carved into the bark of a tree",
        "old tree trunk, occult symbol, emblem, circle, carving on trunk centered, engraved lines, sap, moss, dim forest, mystery, eerie, close-up"),
 _geral("v_teia", "Webs between the trees", "a big spider web stretched between two trees in the forest",
        "large spider web between two trees, dew drops, silk, dark forest, sunbeams, eerie"),
 _geral("v_trilha", "Forest trail", "walking along a narrow trail through the forest between ferns and old trees",
        "narrow forest trail, ferns, tall old trees, moss, sunbeams, daylight"),
 _geral("v_mata_noite", "The forest at night", "the dark forest at night, moonlight between the trees, strange noises",
        "dark forest, night, moonlight through branches, mist, glowing eyes in the distance, eerie"),
 _geral("v_riacho", "The stream", "a shallow stream in the forest, washing or drinking water among the rocks",
        "shallow stream, mossy rocks, clear water, forest, dappled light"),
 _geral("v_chuva", "Rain", "heavy rain falling on the forest, taking shelter from the storm",
        "heavy rain, forest, puddles, dark clouds, rock overhang, grey light"),
 _geral("v_casa_aberta", "The open door", "a cottage door left open at night, an empty child's bed inside, the child is gone",
        "small cottage at night, front door wide open, empty small bed inside, wooden toy on the floor, moonlight, eerie",
        ["empty bed", "bed is empty", "door open", "open door", "door stands open", "unlocked", "child's bed", "small bed", "never woke"]),
 _geral("v_rua", "Village street", "a busy muddy village street by day, carts, chickens, people working and staring, a smith hammering",
        "muddy medieval village street, timber-framed houses, carts, chickens, people working, daylight"),
 _geral("v_rua_noite", "Village street at night", "an empty village street at night with a few lanterns lit",
        "empty medieval village street, night, few lanterns, shuttered windows, fog"),
 _geral("v_portao", "The town gate", "guards at the wooden town gate, arriving at the palisade",
        "wooden palisade gate, two medieval guards with spears, dirt road, afternoon"),
 _geral("v_quarto", "A room at the inn", "a small inn room with a bed, a candle and a window, going to sleep",
        "small medieval inn room, bed with wool blanket, candle on a stool, window, night, cozy"),
 _geral("v_mesa", "Hot food", "a tavern table with hot stew, bread and mugs of ale, eating a meal",
        "wooden tavern table, bowl of stew, bread, cheese, mugs of ale, candle, warm light, food focus"),
 _geral("v_taverna", "The tavern", "a crowded loud tavern common room at night, people drinking ale, singing, a hearth fire, a barkeep behind the bar",
        "crowded medieval tavern interior, common room, long wooden tables, people drinking, mugs of ale, hearth fire, hanging lanterns, night, warm light, wide shot"),
 _geral("v_cartas", "The card table", "gambling at a card table in a tavern, playing cards or dice for coins, cheating at the game",
        "round wooden table, playing cards, dice, piles of coins, mug of ale, knife stuck in the table, candle, dark tavern, from above"),
 _geral("v_porto", "The harbor at night", "a harbor at night, docks, sailing ships, wet cobblestones, the smell of fish and salt",
        "medieval harbor, night, wooden docks, sailing ships, ropes, barrels, lanterns, wet cobblestone, fog, sea, wide shot"),
 _geral("v_viela", "The alley", "a dark narrow alley in a city at night, being followed or ambushed between the buildings",
        "narrow dark alley, medieval city, night, wet cobblestone, single lantern, long shadows, stairs, fog, eerie"),
 _geral("v_navio", "At sea", "sailing on a ship at sea, on the deck of a sailing ship, waves and wind",
        "wooden sailing ship deck, mast, white sails, ropes, ocean, waves, clouds, daylight, wide shot"),
 _geral("v_cidade", "The big city", "a crowded street in a big stone city, market stalls, tall houses, carriages",
        "crowded medieval city street, tall stone buildings, market stalls, banners, carriage, people walking, daylight, wide shot"),
 _geral("v_loja", "The shop", "a shop with weapons and armor on the walls, buying equipment from a merchant",
        "medieval weapon shop interior, swords and shields on the wall, leather armor on a stand, wooden counter, daylight"),
 _geral("v_ervas", "Herbs and potions", "potion bottles and dried herbs on a healer's shelf",
        "potion bottles, dried herbs hanging, mortar and pestle, wooden shelf, candlelight"),
 _geral("v_capela", "The chapel", "inside a small village chapel with candles and wooden pews, praying",
        "small medieval chapel interior, wooden pews, candles, sun symbol on the altar, light rays"),
 _geral("v_celeiro", "The barn", "inside a barn with hay and tools, hiding or sleeping in the hay",
        "barn interior, hay, tools on the wall, ladder, dust in the light"),
 _geral("v_campo", "Farm fields", "barley fields and a small farm by the road, farmers at work",
        "barley field, small farmhouse, scarecrow, dirt path, blue sky, summer"),
 _geral("v_estrada", "The road", "traveling along a dirt road between fields and hills",
        "dirt road, rolling hills, wooden signpost, clouds, daylight, wide shot"),
 _geral("v_ponte", "The stone bridge", "crossing an old stone bridge over a river",
        "old stone bridge, river, willow trees, mist, morning"),
 _geral("v_amanhecer", "Dawn", "sunrise over the forest, a new day begins",
        "sunrise over a vast forest, mist in the valley, orange sky, birds, wide shot"),
 _geral("v_entardecer", "Dusk", "the sun setting behind the hills, the light is fading",
        "sunset, forest edge, long shadows, red sky, first stars"),
 _geral("v_lua", "Full moon", "the full moon over the rooftops or the trees",
        "full moon, clouds, treetops, night sky, wide shot"),
 _geral("v_caverna", "Cave mouth", "the dark entrance of a cave in the rocks",
        "cave entrance, rocks, roots, darkness inside, forest, eerie"),
 _geral("v_tunel", "Dark tunnel", "walking through a dark narrow tunnel by torchlight",
        "dungeon corridor, narrow tunnel, brick walls, vaulted ceiling, burning torch on the wall, wet stone floor, darkness at the end, vanishing point, dark, indoors", neg="sky, outdoors, daylight, river, tree, bridge"),
 _geral("v_ruina", "Old ruins", "overgrown ruins of an ancient building in the forest",
        "overgrown ancient ruins, broken columns, vines, statue without a head, forest, sunbeams"),
 _geral("v_sangue", "A trail of blood", "a trail of blood on the leaves, signs of a struggle, something was dragged away",
        "trail of blood on fallen leaves, drag marks, broken branches, forest floor, blood, dusk"),
 _geral("v_animal_morto", "A carcass", "a dead animal torn open in the forest, flies, something killed it",
        "dead deer on the forest floor, torn open, ribs, blood, flies, crows, forest, gore",
        requer=("carcass", "carcasses", "dead deer", "dead boar", "dead animal", "gutted", "entrails", "flies", "torn open", "half-eaten", "rotting meat")),
 _geral("v_bau", "The chest", "opening an old treasure chest full of coins and items",
        "open wooden treasure chest, gold coins, dagger, scrolls, dark room, golden light"),
 _geral("v_carta", "The letter", "reading a letter or an old journal by candlelight",
        "handwritten letter, broken wax seal, old journal, quill, wooden table, candlelight, close-up"),
 _geral("v_moedas", "Payment", "counting coins, paying or receiving a reward",
        "pile of silver and copper coins, leather pouch, wooden counter, close-up"),
 _geral("v_multidao", "Angry crowd", "an angry crowd of villagers shouting in the square with torches and pitchforks",
        "angry crowd of villagers, pitchforks, torches, village square, dusk, seen from behind"),
 _geral("v_cela", "The cell", "locked in a stone prison cell with iron bars",
        "stone prison cell, iron bars, straw on the floor, chain on the wall, small window, moonlight"),
 ("v_treino", "cena", "Training yard", [], [],
  _acao("training, swinging a wooden sword at a straw target on a wooden post, sweat, dirt yard, wooden fence, weapon rack, medieval village, morning light, from side"),
  {"grupo": "v_treino", "repetir": 40, "geral": True, "legenda": "training with a wooden sword against a practice dummy", "neg": "metal sword, monster"}),
)

# ---------------------------------------------------------------- Aparência fixa dos personagens
# Cada personagem tem UMA descrição (a) usada no retrato base e em todos os retratos extras, para o rosto,
# o cabelo e a roupa ficarem iguais. Os extras usam o retrato base como referência no IP-Adapter
# ("ref"), então o base precisa existir antes; o gerador espera por ele sozinho.
#   a     = aparência: pessoa, idade e corpo, rosto, cabelo, olhos, marcas, roupa de sempre
#   base  = cenário e pose do retrato base (o primeiro, sem referência)
#   x     = retratos extras: (cenário e pose, palavras que precisam aparecer na resposta; [] = qualquer hora)
#   t, k  = título e palavras-chave (só para personagens novos, que ainda não têm linha acima)
#   longe = True para quem está longe de Greywater (extras com prioridade baixa)
PERS = {
# --- Greywater, a floresta e os arredores (perto: prioridade alta) ---
"wren": dict(a="1boy, old man, elderly, long white beard, white hair, weathered face, wrinkles, scar on cheek, grey eyes, "
    "stern, dark green hooded cloak, hood up, dark green tunic, wooden peg leg",
    base="sitting on a wooden chair, medieval wooden crossbow on his lap, bow limbs, bowstring, barn interior, lantern light, cowboy shot",
    x=[("aiming, holding crossbow, crossbow, on one knee, forest edge, morning mist, cowboy shot", ["crossbow", "aim", "aims", "shot"]),
       ("standing at the guild door, pointing at a map, serious, barn interior, daylight, upper body", []),
       ("sitting at a table, reading a thick old handwritten book, one finger on the page, candle, barn interior, night, upper body", ["book", "ledger", "page", "pages", "regenerate", "regeneration", "grow back", "grows back"])]),
"maddy": dict(c="1girl, adult woman, slim, freckles, orange hair, medium hair, side braid, brown eyes, thick eyebrows",
    a="1girl, adult woman, slim, freckles, orange hair, medium hair, side braid, brown eyes, thick eyebrows, smirk, green shirt, rolled up sleeves, brown apron, brown pants, pencil behind ear",
    base="holding ledger, wooden counter, barn interior, lantern light, upper body",
    x=[("holding an old sword with both hands, sword practice, behind a barn, dawn, sweat, determined, cowboy shot", ["sword", "training", "practice", "practicing", "spar"]),
       ("laughing, leaning on the guild counter, chin on hand, barn interior, lantern light, upper body", []),
       ("writing in a ledger by candlelight, tongue out, concentrating, guild counter, night, upper body", []),
       ("throwing a book, angry, embarrassed, blush, barn interior, upper body", ["Red Mags", "her stories"]),
       ("sneaking through a forest in oversized leather armor, nervous grin, holding a sword, cowboy shot", ["sneaks", "sneaked", "followed you", "stowaway", "borrowed armor"], "oversized leather armor, brown pants, boots"),
       ("looking down at a small metal badge in her open palm, crying, tears, dungeon wall, torch on the wall, upper body", ["badge", "Corin", "father", "journal"], "green tunic, brown leather jerkin, brown hooded cloak"),
       ("fighting a giant rat with a sword, battle stance, dungeon, torchlight, dynamic angle, cowboy shot", ["swings her sword", "slashes", "parries", "her sword"], "green tunic, brown leather jerkin, brown pants, leather boots, sword at hip, brown hooded cloak"),
       ("laughing, blood on face, small cuts, both hands resting on the pommel of a longsword planted in the ground, european longsword, crossguard, forest, sunset, cowboy shot", ["bloody", "after the fight", "kiss", "kissed"], "green tunic, brown leather jerkin, brown pants, brown hooded cloak"),
       ("sitting at a bedside, worried, holding an old man's hand, candlelight, upper body", ["bedside", "fever", "wounded", "injured", "sick"]),
       ("holding a ribbon, blushing, looking away, paper lanterns, night, festival, upper body", ["festival", "ribbon", "Harvest Lantern"], "green dress, white blouse, flower in hair"),
       ("walking on a dirt road, rolled blanket and leather satchel on her back, medieval traveler, wide smile, looking back, morning, cowboy shot", ["leave Greywater", "backpack", "on the road", "journey"], "green tunic, brown leather jerkin, brown pants, leather boots, sword at hip, brown hooded cloak"),
       ("sitting on a fence, eating an apple, teasing smile, farm, daylight, cowboy shot", []),
       ("angry pout, blush, arms crossed, looking away, barn interior, upper body", ["jealous", "jealousy", "pout", "pouts"]),
       ("splashing water, laughing, wet hair, wet clothes, river, summer, sensitive, upper body", ["river", "swim", "swimming", "bathing pool"], "white shirt, brown pants"),
       ("asleep at the guild counter, head on a ledger, candle, night, upper body", []),
       ("pointing a sword forward, shouting orders, determined, battlefield, cowboy shot", ["shouts orders", "tactics", "command"], "green tunic, brown leather jerkin, brown pants, leather boots, sword at hip, brown hooded cloak"),
       ("sitting by a campfire, wrapped in a cloak, sleepy smile, night, forest, upper body", ["campfire", "camp"], "green tunic, brown leather jerkin, brown pants, leather boots, sword at hip, brown hooded cloak")]),
"hollin": dict(a="1boy, fat middle-aged man, bald, thin black mustache, double chin, sweat, small eyes, red velvet doublet, "
    "black shirt, thick gold chain necklace",
    base="nervous smile, wooden hall, candles, upper body",
    x=[("counting coins nervously at a desk, coin purse, candlelight, upper body", ["bribe", "bribes", "coin purse", "counts coins"]),
       ("giving a speech in a muddy town square, raised hand, crowd in background, cowboy shot", ["square", "speech", "announce", "announces", "crowd"])]),
"bran": dict(a="1boy, huge muscular man, bald, dark skin, tan skin, missing ear, scars, burn scars on arms, thick neck, serious, "
    "brown sleeveless shirt, leather harness, leather apron",
    base="holding hammer, forge, fire, sparks, sweat, upper body",
    x=[("hammering a glowing blade on an anvil, sparks flying, forge, fire, cowboy shot", ["anvil", "forge", "forging", "hammer", "smith"]),
       ("arms crossed, examining a giant beetle shell on a workbench, workshop, daylight, upper body", ["shell", "carapace", "sell", "price"]),
       ("bent over an anvil, holding a small hammer, (small glowing orange blade on the anvil:1.2), wide focused eyes, sweat, night, dark forge, single fire, sparks, cowboy shot", ["night", "bars the door", "does not stop", "does not look up", "focus", "forgets", "all night"]),
       ("holding a finished dagger flat on his two open palms, looking down at it, moved, faint smile, grey morning light, cold forge, upper body", ["finished", "it is done", "masterpiece", "wrapped in cloth", "never made", "drawing"])]),
"dunstan": dict(a="1boy, adult man, thin, gaunt face, sunken cheeks, short dark hair, slicked back hair, cold grey eyes, thin lips, "
    "white and gold priest robes, golden sun pendant",
    base="looking at viewer, chapel interior, candles, stained glass, upper body",
    x=[("preaching with a raised fist, furious, pulpit, chapel interior, candles, upper body", ["sermon", "preach", "preaches", "preaching", "heresy", "heretic"])]),
"hesper": dict(a="1girl, old woman, elderly, wrinkled skin, long grey hair, wild hair, grey eyes, knowing smile, brown patterned shawl, "
    "layered peasant clothes, bead necklaces",
    base="hut interior, hanging dried herbs, candles, cauldron, upper body",
    x=[("stirring a bubbling cauldron, green steam, hut interior, candles, upper body", ["cauldron", "brew", "brews", "potion", "cure", "remedy"]),
       ("tied to a wooden stake, defiant, angry villagers with torches behind her, night, cowboy shot", ["stake", "pyre", "witch hunt", "mob", "burn the witch"]),
       ("holding out a small glass bottle toward viewer, shelves full of small bottles and jars, dried herbs, hut interior, candles, upper body", ["bottle", "vial", "salve", "antidote", "draught", "tonic", "powder"])]),
"nellie": dict(a="1girl, mature female, plump, curvy, brown hair, hair bun, brown eyes, rosy cheeks, white blouse, brown apron",
    base="laughing, tavern interior, fireplace, warm lighting, upper body",
    x=[("carrying tankards of ale through a crowded tavern, laughing, warm lighting, cowboy shot", ["ale", "tankard", "tankards", "mug", "drinks"]),
       ("angry, holding a cleaver, tavern kitchen, upper body", ["cleaver", "furious"])]),
"garret": dict(a="1boy, handsome young man, blond hair, short hair, blue eyes, arrogant smirk, steel breastplate, blue cape, longsword",
    base="medieval tavern interior, fireplace, upper body",
    x=[("sword drawn, battle stance, forest, dynamic angle, cowboy shot", ["sword", "duel", "fight", "fights"]),
       ("wounded, blood on face, leaning against a tree, exhausted, forest, upper body", ["wounded", "injured", "ambush", "bleeding"])]),
"sela": dict(c="1girl, adult woman, mature female, black hair, blue-black hair, medium hair, bob cut, parted bangs, sidelocks, "
    "grey eyes, sharp eyes, pale skin, small silver hoop earrings",
    a="1girl, adult woman, black hair, bob cut, parted bangs, grey eyes, pale skin, small hoop earrings, sarcastic expression, white long sleeve shirt, brown leather corset vest, front lacing, leather shoulder pauldron, leather bracers, dark pants",
    base="longbow, forest background, upper body",
    x=[("drawing bow, holding arrow, arrow \\(projectile\\), holding bow \\(weapon\\), bow \\(weapon\\), aiming, forest, wind, cowboy shot", ["bow", "arrow", "arrows", "aim", "aims"]),
       ("sitting by a campfire, rolling her eyes, night, forest, upper body", ["campfire", "camp", "bonfire"]),
       ("walking on a forest road, looking back over her shoulder, smirk, morning light, cowboy shot", ["road", "journey", "travel", "on the road"]),
       ("laughing despite herself, hand covering mouth, tavern, warm lighting, upper body", ["laughs", "laughing", "laughed"]),
       ("soaked in rain, wet hair, annoyed, raising her hood, dark forest, upper body", ["rain", "storm", "wet", "soaked"]),
       ("sleeping by a campfire wrapped in a cloak, peaceful face, night, upper body", ["sleep", "sleeps", "asleep", "sleeping"]),
       ("wounded, bandaged arm, gritting teeth, sitting against a rock, forest, upper body", ["wounded", "injured", "bandage", "bleeding"]),
       ("kneeling behind a fallen log, drawing bow, holding arrow, arrow \\(projectile\\), holding bow \\(weapon\\), bow \\(weapon\\), focused, ambush, dusk, cowboy shot", ["ambush", "hiding", "take cover"]),
       ("blushing, looking away, arms crossed, flustered, campfire, night, upper body", ["blush", "blushes", "blushing", "flustered"]),
       ("sensitive, sitting in a hot spring, wet hair, relaxed smile, steam, rocks, upper body", ["bath", "bathe", "bathing", "hot spring", "pool"], "wrapped in a white towel, bare shoulders"),
       ("drinking ale at a tavern table, flushed cheeks, teasing smirk, holding a tankard, upper body", ["drunk", "tankard", "drinking"]),
       ("soft smile, wind in her hair, sunset, hilltop, looking at viewer, upper body", ["sunset", "dusk"]),
       ("eating stew from a wooden bowl by a campfire, cheeks full, content, night, upper body", ["stew", "meal", "eating"]),
       ("close combat, slashing with a hunting knife, fierce expression, forest, dynamic angle, cowboy shot", ["knife", "dagger", "melee", "close combat"]),
       ("riding a brown horse on a forest trail, hair blowing, cowboy shot", ["horse", "ride", "rides", "riding", "mount"]),
       ("sitting cross-legged at camp, fletching arrows, concentrated, afternoon light, upper body", ["fletch", "fletching", "feathers"]),
       ("angry, shouting, pointing a finger at the viewer, forest camp, upper body", ["furious", "argue", "argues", "yells"]),
       ("crying silently, tears on cheeks, hugging her knees, night, moonlight, upper body", ["cry", "cries", "crying", "tears", "sob"]),
       ("walking through a busy market, holding a red apple, curious, medieval town, daylight, cowboy shot", ["market", "shop", "shopping", "merchant"]),
       ("sensitive, wading in a river, wet white shirt, wet hair, splashing water, laughing, summer, cowboy shot", ["river", "swim", "swims", "swimming", "wade", "stream"]),
       ("winter cloak with fur hood, snow falling, visible breath, cold red cheeks, upper body", ["snow", "winter", "freezing", "frost"]),
       ("holding a torch in a dark dungeon corridor, cautious, bow on back, stone walls, cowboy shot", ["dungeon", "cave", "torch", "ruins", "crypt", "tunnel"]),
       ("proud grin, standing with one foot on a dead giant beetle, bow on shoulder, forest, cowboy shot", ["victory", "slain", "trophy", "triumph"]),
       ("just woke up, yawning, stretching arms, messy hair, tent entrance, dawn, upper body", ["dawn", "yawn", "yawns", "wakes up", "woke up"]),
       ("sensitive, sitting on an inn bed, bare legs, teasing smile, candlelight, cowboy shot", ["inn room", "bedroom", "her bed"], "oversized loose white shirt"),
       ("studying a map spread on a rock, frowning, finger on the route, forest, upper body", ["map", "route", "directions"]),
       ("surprised, wide eyes, mouth open, startled, forest, upper body", ["surprised", "shocked", "startled", "gasp", "gasps"]),
       ("sitting on a cliff edge, legs dangling, looking at a vast valley, peaceful, sunrise, from behind, wide shot", ["cliff", "overlook", "valley below"])]),
"kell": dict(a="1boy, adult man, mature face, stubble, short brown hair, brown eyes, nervous expression, grey cleric robes, "
    "sun pendant, mace",
    base="medieval tavern interior, fireplace, upper body",
    x=[("casting healing magic, glowing golden hands, praying, forest, upper body", ["heal", "heals", "healing", "pray", "prayer"])]),
"jory": dict(a="1boy, young man, messy red hair, spiky hair, red eyes, grin, dark leather armor, yellow scarf, daggers",
    base="flipping coin, alley, upper body",
    x=[("sitting on a crate, playing dice, grin, tavern, upper body", ["dice", "gamble", "gambling", "bet"]),
       ("sneaking in the shadows, dagger drawn, night, alley, cowboy shot", ["sneak", "sneaks", "shadows", "stealth"])]),
"aldo": dict(a="1boy, middle-aged man, short brown hair, tan skin, brown eyes, warm smile, black shirt, rolled up sleeves, "
    "white miller apron, flour on clothes",
    base="watermill interior, flour sacks, ominous shadow, upper body",
    x=[("half of face in shadow, cold eyes, holding a coil of rope, dark cellar, candle, upper body", ["cellar", "rope", "secret", "children"])]),
"vael": dict(a="1girl, mature female, beautiful, pale skin, long white hair, red eyes, serene smile, earrings, ornate crimson and black robes",
    base="standing stones, red glow, night, upper body",
    x=[("raising a ritual dagger, red moon, standing stones, red glow, night, cowboy shot", ["ritual", "dagger", "red moon", "sacrifice"])]),
"varrick": dict(a="1boy, rugged man, muscular, long dark hair, thick dark beard, scar on cheek, brown eyes, cold stare, red cloak, red scarf, leather and chain armor, twin axes",
    base="laughing, sitting by a campfire, night, upper body",
    x=[("dual wielding, holding two battle axes, battle cry, forest, dynamic angle, cowboy shot", ["axe", "axes", "attack", "attacks"]),
       ("counting gold coins in a tent, smug grin, candle, upper body", ["loot", "deal", "bribe"])]),
"pell": dict(a="1boy, adult man, halfling, short, chubby, round face, short hair, curly brown hair, sideburns, stubble, freckles, loud grin, fishmonger apron, rolled up sleeves",
    base="cart of fish, medieval market square, upper body",
    x=[("shouting and waving a fish, crowded market square, upper body", ["fish", "market", "gossip"])]),
"hob": dict(a="1boy, middle-aged man, old face, wrinkles, pot belly, thick stubble, receding brown hair, brown eyes, lazy smile, dented chain mail, blue town guard tabard, kettle helmet, spear",
    base="holding dice, wooden palisade gate, upper body",
    x=[("on the palisade wall at night, holding a torch, alarmed, cowboy shot", ["palisade", "wall", "watch", "alarm", "gate"])]),
"crake": dict(a="1boy, thin man, middle-aged, sharp face, slicked back black hair, narrow eyes, cold smile, black coat, high collar",
    base="holding a quill over a ledger, stone manor hall, candles, upper body",
    x=[("writing in a ledger at a desk, candlelight, sinister, upper body", ["ledger", "accounts", "tithe", "debt"])]),
"wenna": dict(c="1girl, adult woman, mature female, tall, athletic, toned arms, sunburned skin, tan, freckles, brown hair, long ponytail, messy bangs, green eyes, small scar on chin",
    a="1girl, adult woman, mature female, tall, athletic, toned arms, sunburned skin, tan, freckles, brown hair, long ponytail, messy bangs, green eyes, small scar on chin, blunt expression, simple brown dress, rolled up sleeves, leather belt, leather bracers",
    base="hunting bow, farmhouse, fields, forest, upper body",
    x=[("drawing bow, holding arrow, arrow \\(projectile\\), holding bow \\(weapon\\), bow \\(weapon\\), aiming, from side, forest, cowboy shot", ["hunt", "hunting", "bow", "deer"]),
       ("standing in a farmyard at dawn, holding a pitchfork, grey wolfhound beside her, upper body", []),
       ("guarding a broken fence at night, hunting bow, lantern, dark forest behind, tense, cowboy shot", ["fence", "treeline", "goblin", "goblins", "scouts"]),
       ("laughing loudly at a farmhouse table, black bread and stew, candlelight, upper body", ["supper", "dinner", "stew", "meal"]),
       ("hugging a worn hunting bow \\(weapon\\), crying silently, forest, grey sky, upper body", ["Hal", "husband", "bones"]),
       ("kneeling at a wooden grave marker, wildflowers, farm hill, sunset, from side, cowboy shot", ["grave", "burial", "funeral"]),
       ("touching carvings on a tree trunk, serious, deep forest, cowboy shot", ["marks", "carvings", "Thornhollow"]),
       ("harvesting wheat with a sickle, sweat, golden field, summer, cowboy shot", ["harvest", "wheat", "field"]),
       ("arms crossed, glaring, standing in a farmhouse doorway, defiant, cowboy shot", ["Crake", "deed", "steward"]),
       ("leaning on a hayloft beam, half smile, looking at viewer, hay, warm light, sensitive, cowboy shot", ["hayloft", "stay the night", "her bed"]),
       ("tying a ribbon, straight look, slight smile, paper lanterns, night, festival, upper body", ["festival", "ribbon", "Harvest Lantern"], "green dress, white blouse, hair down"),
       ("brushing a mule in a barn, morning light, calm, cowboy shot", []),
       ("drawing bow, holding arrow, arrow \\(projectile\\), holding bow \\(weapon\\), bow \\(weapon\\), aiming, inside a farmhouse, window, fire and smoke outside, night, determined, upper body", ["raid", "raiders", "burning", "flames"]),
       ("washing clothes at a river, wet arms, sunlight, relaxed smile, upper body", ["river", "washing", "laundry"]),
       ("feeding a giant beetle in a barn, amused, gentle, cowboy shot", ["tame", "taming", "stable"])]),
"gideon": dict(a="1boy, old man, grizzled, short grey hair, grey stubble, scarred face, tired blue eyes, broken nose, worn brown leather armor, grey scarf, old sword at hip",
    base="tankard, old map on table, tavern corner, candlelight, upper body",
    x=[("pointing at an old map, telling a story, tavern, candlelight, upper body", ["map", "Spire"])]),
"fennick": dict(a="1boy, male focus, mature male, adult man, square jaw, short hair, blonde hair, curly hair, facial hair, stubble, green eyes, smug smile, goatee beard, mustache, wide feathered hat, colorful striped doublet, puffy sleeves, short cape, holding lute",
    base="tavern stage, upper body",
    x=[("singing and playing lute, tavern stage, crowd, warm lighting, cowboy shot", ["song", "sing", "sings", "ballad", "lute"])]),
"odile": dict(c="1girl, mature female, beautiful, voluptuous, black hair, elegant updo, hair ornament, dark red lips, mole under eye, amber eyes, half-closed eyes",
    a="1girl, mature female, beautiful, voluptuous, black hair, elegant updo, hair ornament, dark red lips, mole under eye, amber eyes, half-closed eyes, sensitive, burgundy velvet dress, deep neckline, cleavage, pearl necklace, black lace gloves",
    base="seductive smile, brothel parlor, red curtains, candles, upper body",
    x=[("lounging on a chaise longue, holding a wine glass, teasing smile, brothel parlor, candles, cowboy shot", []),
       ("whispering behind a folding fan, sly eyes, brothel parlor, upper body", ["secret", "secrets", "rumor", "information"]),
       ("on a balcony at sunset, wine glass, river view, red lanterns, contemplative, cowboy shot", []),
       ("playing cards, hiding an ace in her sleeve, sly smile, candlelight, upper body", ["cards", "gamble", "gambling"]),
       ("pruning roses in a walled garden, gardening gloves, gentle smile, daylight, cowboy shot", ["garden", "roses"]),
       ("holding a black leather ledger, serious, boiler room, steam, dim light, upper body", ["black book", "Saltmere", "Fane"]),
       ("cold fury, pointing, brothel parlor, red light, upper body", ["bruise", "punish", "punished", "hurt one of"]),
       ("knitting by a fireplace, worried frown, night, upper body", ["worried sick", "knits", "knitting", "waits up"]),
       ("holding a hidden stiletto, alert, dark hallway, night, tense, cowboy shot", ["assassin", "intruder", "stiletto"]),
       ("sitting at a vanity mirror, letting her hair down, soft candlelight, upper body", ["stay the night", "bedroom", "night together"], "dark red silk robe, hair down"),
       ("angry, holding a letter, gold coins on a desk, office, candlelight, upper body", ["Crake", "protection", "fee"]),
       ("laughing, head thrown back, wine glass, candlelight, upper body", []),
       ("leaning on a doorframe, rain, night, looking at viewer, cowboy shot", ["flee", "fleeing", "run away"], "black hooded cloak, burgundy dress, hood down")]),
"juniper": dict(c="1girl, adult woman, beautiful, curvy, dark red hair, long wavy hair, yellow flower hair ornament, freckles, green eyes",
    a="1girl, adult woman, beautiful, curvy, dark red hair, long wavy hair, yellow flower hair ornament, freckles, green eyes, sensitive, cheerful smile, pink silk robe, off shoulder",
    base="brothel room, candles, upper body",
    x=[("sitting on a windowsill, silk robe, playful smile, red lanterns, candles, cowboy shot", []),
       ("whispering, leaning close, worried, candlelight, upper body", ["Pike", "magistrate", "secret"]),
       ("holding a basket of honey buns, beaming, sunny street, daylight, cowboy shot", ["pastry", "pastries", "buns", "honey buns"], "white blouse, brown bodice, long green skirt, white apron"),
       ("listening with chin on hands, sparkling eyes, fascinated, candlelight, upper body", ["stories", "tale", "tales"]),
       ("crying, holding a small wooden toy horse, tears, window, rain, upper body", ["Ned", "brother", "Millbrook"]),
       ("hiding a small diary behind her back, nervous smile, candlelight, upper body", ["diary", "evidence"]),
       ("bruise on cheek, covering it with her hair, sad smile, mirror, candlelight, upper body", ["bruise", "bruised", "hit her"]),
       ("kneading dough in an old bakery, flour on face, laughing, morning light, cowboy shot", ["bakery", "bakehouse", "Honey Crust", "dough"], "white blouse, brown bodice, long green skirt, white apron"),
       ("dancing, twirling, skirt flowing, paper lanterns, night, festival, laughing, cowboy shot", ["dance", "dancing", "dances", "twirls"], "green dress, white blouse"),
       ("holding out a ribbon, hopeful smile, blush, paper lanterns, night, upper body", ["ribbon", "her ribbon", "festival", "Harvest Lantern"], "green dress, white blouse"),
       ("walking by a river in daylight, shy smile, wind in hair, cowboy shot", ["stroll", "date", "walk by the river"], "simple blue dress, white blouse"),
       ("lying in bed under a blanket, laughing, messy hair, morning light, upper body", ["woke up", "wakes up", "next morning"]),
       ("eating a pastry at a bakery window, content, rain outside, upper body", [], "white blouse, brown bodice, long green skirt, white apron"),
       ("whispering gossip behind her hand, mischievous, tavern, upper body", ["gossip", "rumor", "rumors"])]),
"saffi": dict(c="1girl, adult woman, beautiful, slender, cat girl, lilac cat ears, lilac cat tail, short hair, lilac hair, yellow eyes, slit pupils, fang",
    a="1girl, adult woman, beautiful, slender, cat girl, lilac cat ears, lilac cat tail, short hair, lilac hair, yellow eyes, slit pupils, fang, sensitive, playful wink, black choker, short purple silk dress, cleavage, gold bangles",
    base="brothel lounge, cushions, upper body",
    x=[("stretching like a cat on cushions, playful, brothel lounge, cowboy shot", []),
       ("(short hair:1.2), dancing with silk veils, smiling, lanterns, cowboy shot", ["dance", "dances", "dancing"]),
       ("holding up a stolen ring, sticking out tongue, playful, brothel lounge, upper body", ["stole", "stolen", "thief"]),
       ("running across rooftops at night, leaping, moon, laughing, dynamic angle, full body", ["roof", "rooftop", "rooftops", "chase"]),
       ("sitting on a bell tower ledge, swinging legs, moon, town below, smug, cowboy shot", ["bell tower"]),
       ("holding a glowing white metal shard, blue light on face, curious, dark room, upper body", ["shard", "Spire"]),
       ("opening a treasure box full of shiny trinkets, delighted, sparkling eyes, candle, upper body", ["treasure", "trinket", "trinkets", "shiny"]),
       ("trapeze acrobat hanging upside down, circus tent, spotlight, colorful, full body", ["circus", "carnival", "Moonlit Carnival", "trapeze"], "purple circus leotard, sequins, sparkles"),
       ("eating grilled fish with her fingers, happy, tavern, upper body", ["fish"]),
       ("curled up asleep on a pile of cushions, tail over nose, peaceful, cowboy shot", []),
       ("sulking, ears flat, hugging a pillow, pouting, upper body", ["ignored", "forgot", "sulk", "sulking", "jealous"]),
       ("hugging herself, scared, looking away, rain on window, night, upper body", ["feelings", "in love", "more than a toy"]),
       ("dancing on a rooftop under the stars, silk ribbon, graceful, night, full body", ["under the stars", "rooftop dance"]),
       ("in a hot spring, steam, wet hair, splashing, playful, upper body", ["hot spring", "bath", "bathhouse", "bathe"]),
       ("crouching on a tree branch, pointing ahead, forest, cowboy shot", ["scout", "scouting"], "dark purple tunic, leather vest, shorts, boots")]),
"delphine": dict(c="1girl, adult woman, beautiful, tall, slender, long blonde hair, straight hair, light blue eyes, pale skin, cold elegant beauty",
    a="1girl, adult woman, beautiful, tall, slender, long blonde hair, straight hair, light blue eyes, pale skin, cold elegant beauty, sensitive, expressionless, white silk gown, off-shoulder, silver hairpin, pearl earrings",
    base="luxurious room, upper body",
    x=[("reading a hidden letter by candlelight, dark cloak over her gown, serious, upper body", ["letter", "spy", "Seraphine", "message"]),
       ("playing a harp, eyes closed, serene, luxurious room, candlelight, upper body", ["harp"]),
       ("writing a coded letter with a quill, wary glance, candlelight, night, upper body", ["cipher", "code", "report"]),
       ("pouring wine while holding a tiny vial, cold eyes, candlelight, upper body", ["poison", "vial", "feast"]),
       ("sneaking through a stone corridor, torch, tense, cowboy shot", ["Moldehall", "courier", "sneak"], "dark hooded cloak, black clothes, black gloves"),
       ("holding a small silver lantern pin, conflicted, rain on window, night, upper body", ["Lantern Society", "lantern pin", "her orders"]),
       ("reading poetry in a garden, morning light, faint smile, cowboy shot", ["poetry", "poem", "garden"], "pale blue dress, white shawl"),
       ("laughing, hand over mouth, surprised at herself, sunlight, upper body", ["she laughs", "she laughed", "her laugh"]),
       ("tears on a cold face, looking at viewer, candlelight, upper body", ["confess", "confession", "the truth"]),
       ("smiling sweetly, hand hidden behind her back holding a dagger, ballroom, cowboy shot", ["banquet", "ballroom"], "elegant blue ball gown, long white gloves"),
       ("lying in bed with a white sheet, looking at the ceiling, thoughtful, dawn light, upper body", ["at dawn", "morning after"]),
       ("burning a letter in a candle flame, cold, determined, upper body", ["burns the letter", "candle flame"]),
       ("holding a ribbon, hesitant, alone in an alley, paper lanterns, night, upper body", ["festival", "ribbon"], "pale blue dress, dark cloak")]),
"mirela": dict(c="1girl, adult woman, slender, long brown hair, low ponytail, hazel eyes, gentle face",
    a="1girl, adult woman, slender, long brown hair, low ponytail, hazel eyes, gentle face, shy, worried eyes, modest grey dress, white collar, white apron",
    base="brothel hallway, upper body",
    x=[("crying quietly, sitting on stairs, dim hallway, upper body", ["debt", "cry", "cries", "crying", "tears"]),
       ("small hopeful smile, holding a coin purse, sunlight through window, upper body", ["free", "freedom", "paid"]),
       ("hanging laundry in a backyard, humming, wind, sunlight, cowboy shot", ["laundry", "washing"]),
       ("mending a shirt by candlelight, needle and thread, small smile, upper body", ["mend", "mending", "sew", "sewing"]),
       ("holding a pressed blue cornflower, nostalgic, soft light, upper body", ["cornflower", "Ashby"]),
       ("reading a contract in secret behind a door, scared, candle, upper body", ["contract", "contracts", "forged"]),
       ("singing alone by a river at dawn, eyes closed, mist, peaceful, cowboy shot", ["sings", "singing", "her voice"]),
       ("flinching, hands raised defensively, frightened, dim kitchen, upper body", ["Crake", "shouted", "shouts"]),
       ("sitting in the back of a prison cart, hands tied with rope, crying, snowy road, cowboy shot", ["prison cart", "dragged", "first snow"]),
       ("reading a letter at a farmhouse door, tearful smile, autumn village, cowboy shot", ["her mother", "her family"], "brown peasant dress, knitted shawl"),
       ("watching a contract burn in a fireplace, tears of relief, smile, upper body", ["burns the contract", "burned contract", "contract burns"]),
       ("green glowing light from her hands, healing, determined, candlelight, upper body", ["heal", "healing", "glowing hands"]),
       ("standing in sunlight outside town, shy smile, wind in hair, cowboy shot", ["new life", "free woman"], "simple blue dress, white blouse, hair down"),
       ("incoming kiss, eyes closed, blushing, sunset, close-up", ["kiss", "kissed", "kisses"], "simple blue dress, white blouse, hair down"),
       ("working at a bakery counter, flour on apron, small smile, morning light, upper body", ["bakery", "Honey Crust"], "brown dress, white apron, hair down")]),
"isolde": dict(c="1girl, mature female, beautiful, tall, very long hair, black hair, straight hair, hair over shoulder, violet eyes, long eyelashes, purple eyeshadow, pale skin",
    a="1girl, mature female, tall, very long hair, black hair, straight hair, violet eyes, purple eyeshadow, pale skin, sensitive, teasing smile, silver circlet, silver jewelry, long black dress, thigh slit, cleavage, long sleeves",
    base="magic sparks, inn room, candles, upper body",
    x=[("casting purple magic, glowing runes around her hands, night, cowboy shot", ["spell", "magic", "cast", "casts"]),
       ("sitting in a wooden bathtub, wet hair, steam, candles, teasing smile, upper body", ["bath", "bathing", "hot spring", "hot springs"], "wrapped in a white towel, bare shoulders, sensitive"),
       ("sitting cross-legged on a bed, reading an old book, wine glass, inn room, candles, upper body", []),
       ("reaching toward viewer, glowing violet eyes, curious smile, inn room, candlelight, upper body", ["read your skill", "reading your skill", "Mana Sense", "what are you"]),
       ("from behind, backless dress, glowing rune tattoo on back, looking over shoulder, pained, candlelight, upper body", ["tattoo", "glyph", "glyphs", "her back"], "black backless dress, silver circlet"),
       ("collapsed on the floor, clutching her chest, glowing runes on skin, pain, purple light, cowboy shot", ["collapse", "collapses", "collapsed", "flare", "flares"]),
       ("hiding in a dark cellar, hood up, finger to lips, candle, tense, upper body", ["Ines", "inquisitor", "inquisition", "hide", "hiding"], "black hooded traveling cloak, black dress, thigh slit, leather boots, silver circlet"),
       ("standing before a wall of glowing blue glyphs, awe, tilted ancient hall, floating dust, cowboy shot", ["Spire", "Fallen Spire", "glyph wall"], "black hooded traveling cloak, black dress, thigh slit, leather boots, silver circlet"),
       ("casting a huge purple magic circle, wind, hair flowing, battle, night, dynamic angle, full body", ["Arcane Bolt", "magic circle", "battle"]),
       ("eating breakfast with a glass of wine, sleepy, bored, inn table, morning light, upper body", ["breakfast"]),
       ("on an inn balcony at night, watching paper lanterns below, wistful, wind in hair, cowboy shot", ["festival", "lanterns", "balcony"]),
       ("pressing a flower into a book, gentle smile, soft light, upper body", ["flower", "flowers", "pressed"]),
       ("crying, angry, rain, night, upper body", ["betray", "betrayed", "Corvane", "teacher"]),
       ("blushing, looking away, flustered, rare honest smile, candlelight, upper body", ["confess", "confession", "her feelings", "in love"]),
       ("walking through a forest, annoyed at the mud, holding her skirt, cowboy shot", ["mud", "muddy", "journey", "travel"], "black hooded traveling cloak, black dress, thigh slit, leather boots, silver circlet")]),
"rook": dict(c="1girl, adult woman, beautiful, cat girl, black cat ears, black cat tail, black hair, short hair, messy hair, golden eyes, slit pupils, fang, scar on shoulder, lean, toned, curvy",
    a="1girl, adult woman, cat girl, black cat ears, black cat tail, black hair, short hair, messy hair, golden eyes, slit pupils, fang, scar on shoulder, toned, sensitive, smirk, light leather armor, black crop top, midriff, leather shorts, fingerless gloves, twin daggers at hips",
    base="caravan wagons, dusk, upper body",
    x=[("fighting with twin daggers, agile leap, forest, dynamic angle, cowboy shot", ["dagger", "daggers", "fight", "attack"]),
       ("lazing on a wagon roof, sunbathing, sly smile, caravan, cowboy shot", ["caravan", "wagon", "lazy"]),
       ("sleeping in a sunbeam on a windowsill, curled up, tail wrapped around, peaceful, cowboy shot", []),
       ("stealing food from a plate, mouth full, sly eyes, tavern, upper body", ["her plate", "your plate", "steals food", "stole"]),
       ("slamming a tankard on a table, grinning, flushed cheeks, drinking contest, tavern, upper body", ["drinking contest", "tankard", "contest"]),
       ("sitting on a chapel roof at night, full moon, tail swaying, looking down at viewer, cowboy shot", ["roof", "rooftop", "race", "climb"]),
       ("furious, bared fangs, ears flat, gripping daggers, burning bandit camp, night, cowboy shot", ["Varrick", "Red Hounds", "revenge"]),
       ("lying in bed with a bandaged shoulder, eyes half closed, content, candlelight, upper body", ["wound", "wounded", "bandage", "purr", "purrs"]),
       ("holding a torn banner with a gull emblem, sad smile, campfire, night, upper body", ["banner", "Gull Company"]),
       ("relaxing in a hot spring, steam, wet hair, smug, upper body", ["hot spring", "bathing pool", "bathe"]),
       ("pouncing from above, daggers drawn, forest, dynamic angle, action, full body", ["pounce", "pounces", "ambush"]),
       ("counting coins on a bed, cross-legged, tail swishing, candle, upper body", ["counts her coins", "debt", "Drowned Hand"]),
       ("holding a ribbon in her teeth, playful, paper lanterns, night, festival, upper body", ["festival", "ribbon", "Harvest Lantern"]),
       ("annoyed, soaking wet, ears drooping, rain, scowl, upper body", ["rain", "soaked", "wet"]),
       ("lying on grass, laughing, tail curled, sunny meadow, flowers, from above, cowboy shot", [])]),
"ines": dict(a="1girl, adult woman, tall, long red hair, scar across cheek, amber eyes, fierce eyes, white and silver plate armor, white cape, chains, holy symbol, longsword",
    base="wearing a smooth white mask over the lower half of her face, muddy medieval street, upper body",
    x=[("interrogating someone, cold expression, torchlight, dungeon, upper body", ["interrogate", "question", "questions", "heresy"])]),
"skarnak": dict(a="goblin, monster, goblin king, grey green skin, pointy ears, red eyes, wide grin, sharp teeth, crude iron crown, "
    "bone necklace, fur cloak",
    base="cave, torchlight, upper body",
    x=[("sitting on a throne of bones, laughing, huge cave, torchlight, cowboy shot", ["throne", "court", "king"])]),
# --- personagens novos dos eventos (perto) ---
"will": dict(t="Will Hale", k=["Will Hale", "young Will", "Brightwater boy"],
    a="1boy, young man, scrawny, messy straw blond hair, freckles, blue eyes, teary eyes, dirty beige shirt, suspenders, patched brown pants, hay on clothes, holding old rusty sword",
    base="burned farm, smoke, ruined barn, upper body",
    x=[("begging at a wooden counter, desperate, barn interior, lantern light, upper body", ["beg", "begs", "sisters"])]),
"gutrag": dict(t="Gutrag One-Ear", k=["Gutrag", "One-Ear"],
    a="hobgoblin, monster, tall, muscular, dark green skin, one ear missing, scars, yellow eyes, tusks, war paint, "
    "stolen steel breastplate, crude axe",
    base="goblin camp, thorn palisade, torchlight, upper body",
    x=[("roaring, raising a crude axe, goblins behind him, night, cowboy shot", ["attack", "roar", "roars", "charge"])]),
"pike": dict(t="Magistrate Pike", k=["Pike", "Corwin Pike", "magistrate"],
    a="1boy, plump middle-aged man, soft face, receding brown hair, round spectacles, small brown eyes, polite smile, ink stained fingers, black magistrate robes, white collar, silver chain of office",
    base="holding a wine cup, courtroom, wooden bench, upper body",
    x=[("sweating, cowering, terrified, candlelight, upper body", ["threat", "threaten", "afraid", "beg"])]),
"grimsby": dict(t="Grimsby the jailer", k=["Grimsby", "jailer"],
    a="1boy, middle-aged man, masculine, bald, wrinkles, stubble, wide jaw, pale skin, gentle smile, calm eyes, leather apron, rolled up sleeves, ring of keys",
    base="dungeon corridor, torchlight, upper body",
    x=[("writing calmly in a notebook, torture tools on the wall behind, torchlight, upper body", ["confession", "question room", "torture"])]),
"brusk": dict(t="Brusk", k=["Brusk"],
    a="1boy, middle-aged man, muscular, shaved head, broken nose, scars, grey eyes, stern, steel legionnaire armor, red sash, red cape, short sword",
    base="holding a large rectangular shield at his side, caravan camp, wagons, dusk, cowboy shot",
    x=[("shield raised, battle stance, caravan, cowboy shot", ["shield", "fight", "attack"])]),
"benedek": dict(t="Old Benedek", k=["Benedek", "Old Benedek"],
    a="1boy, old man, kind smile, wrinkles, bald on top, white hair, short white beard, brown eyes, plain brown monk robes, rope belt, herb satchel, dried herbs",
    base="riverside hut, herbs, warm light, upper body",
    x=[("kneeling at a drowned shrine, sinister smile, river, fog, night, cowboy shot", ["shrine", "Mother of Waters", "cult"])]),
"molde": dict(t="Baron Molde", k=["Baron Molde", "Molde", "the baron"],
    a="1boy, middle-aged man, noble, fat man, double chin, big belly, sweat, short red beard, red hair, cruel eyes, fur-trimmed coat, gold rings",
    base="manor hall, fireplace, hunting trophies, upper body",
    x=[("watching from a balcony, cruel smile, quarry arena below, torches, upper body", ["blood pit", "arena"])]),
# --- longe (prioridade baixa) ---
"barty": dict(longe=True, a="1boy, halfling, short, chubby, curly brown hair, pointy ears, big grin, colorful patched coat",
    base="huge backpack full of junk, road, upper body",
    x=[("haggling, showing a strange trinket, market stall, upper body", ["trinket", "buy", "sell"])]),
"tobias": dict(longe=True, a="1boy, huge gaunt man, tall, long matted grey hair, long dirty beard, crazed pale eyes, sunken cheeks, blood on mouth, ragged black clothes, bone necklace, bone totems, cleaver",
    base="dark forest, horror, upper body",
    x=[("eating from a bone, crouching, bloody, dark forest, horror, cowboy shot", ["eat", "eats", "eating", "Gluttony"])]),
"mira": dict(t="Mira Thornwood", k=["Mira", "Mira Thornwood"],
    c="1girl, adult woman, mature female, slim, toned, dark red hair, long hair, single braid, hair pulled back, grey-green eyes, thin scar across eyebrow",
    a="1girl, adult woman, mature female, slim, toned, dark red hair, long hair, single braid, hair pulled back, grey-green eyes, thin scar across eyebrow, calm expression, worn brown leather armor, dark green short cloak, leather bracers, belt with short sword",
    base="holding bow \\(weapon\\), bow \\(weapon\\), forest path, late afternoon light, upper body",
    x=[("kneeling on the ground, touching footprints in the mud, serious, forest, from side, full body", ["tracks", "footprints", "trail", "kneels", "crouches"]),
       ("drawing bow, holding arrow, arrow \\(projectile\\), holding bow \\(weapon\\), bow \\(weapon\\), aiming, focused, from side, forest, upper body", ["arrow", "arrows", "bow", "draws", "nocks", "aims"]),
       ("blushing, annoyed, looking away, hand on hip, forest, upper body", ["blush", "blushes", "flushes", "cheeks", "compliment"]),
       ("stirring a smoking pot over a campfire, defensive pout, burnt food, night, forest, cowboy shot", ["cook", "cooks", "stew", "pot", "burnt", "supper"]),
       ("sitting on a tree stump, tying a knot in a cord, thoughtful, sad eyes, dusk, forest, cowboy shot", ["knot", "knots", "cord"]),
       ("sleeping against a tree, wrapped in a cloak, peaceful, campfire light, night, upper body", ["asleep", "sleeps", "sleep", "dreams"]),
       ("night watch, sitting on a log, holding bow \\(weapon\\), bow \\(weapon\\), bow across her knees, moonlight, alert, forest, cowboy shot", ["watch", "first watch", "keeps watch"]),
       ("fighting with a short sword, dodging, determined, small cuts, forest, from side, cowboy shot", ["short sword", "slashes", "parries", "dodges"]),
       ("hood up, rain, wet face, looking back over her shoulder, forest, upper body", ["rain", "storm", "soaked"]),
       ("drinking ale at a tavern table, relaxed, small smile, warm light, upper body", ["ale", "tavern", "inn", "mug", "drinks"]),
       ("laughing, flour on her cheek and hands, kneading bread dough, small kitchen, morning, upper body", ["bread", "flour", "bakes", "dough"], "white shirt, rolled up sleeves, brown apron"),
       ("angry, pointing, arguing, clenched fist, forest, upper body", ["argues", "snaps", "glares", "shouts"]),
       # em viagem, em perigo, em paz: lugares e momentos diferentes, para ela não repetir quando anda com você
       ("laughing, eyes closed, campfire light, night, forest, upper body", ["laughs", "laughing", "laughed"]),
       ("wounded, bandaged arm, gritting teeth, sitting against a rock, forest, cowboy shot", ["wounded", "injured", "bandage", "bleeding", "limps"]),
       ("holding a roll of white bandages, kneeling, worried, looking at viewer, forest camp, cowboy shot", ["tends", "salve", "poultice", "cleans the wound", "your wound", "bandages"]),
       ("mending a leather glove, needle and thread, sitting on a log, focused, campfire light, night, cowboy shot", ["mends", "sews", "needle", "stitches", "gloves"]),
       ("holding a hawk feather up to the light, small smile, forest clearing, morning light, upper body", ["feather", "feathers"]),
       ("holding a torch, dark stone corridor, alert, stone walls, shadows, cowboy shot", ["torch", "dungeon", "crypt", "tunnel", "ruins", "cave"]),
       ("hiding behind a mossy tree trunk, crouching, finger to her lips, alert, dusk, forest, cowboy shot", ["hide", "hides", "hush", "ambush"]),
       ("standing beside a dead giant beetle, wiping sweat from her forehead, tired smile, forest, cowboy shot", ["victory", "slain", "killed", "it's over"]),
       ("messy hair, yawning, blanket around her shoulders, sitting by a dead campfire, dawn, mist, forest, cowboy shot", ["dawn", "yawns", "wakes", "woke up", "morning"]),
       ("crouching by a stream, filling a waterskin, clear water, mossy rocks, morning mist, forest, full body", ["stream", "river", "waterskin", "creek"]),
       ("winter cloak with fur hood, snow falling, visible breath, cold red cheeks, snowy forest, upper body", ["snow", "winter", "freezing", "frost"]),
       ("climbing a rocky mountain path, wind, clouds below, looking back, reaching out her hand to viewer, cowboy shot", ["mountain", "climb", "climbs", "ridge", "mountains"]),
       ("sitting on a cliff edge, looking at a vast green valley, sunset, wind, from behind, wide shot", ["cliff", "valley", "overlook", "sunset", "horizon"]),
       ("walking through a foggy swamp, knee-deep dark water, dead trees, tense, cowboy shot", ["swamp", "marsh", "bog", "mire"]),
       ("standing in tall golden grass, wind, hand shading her eyes, wide open plain, blue sky, cowboy shot", ["grass", "plains", "steppe", "meadow", "field"]),
       ("riding a brown horse, forest road, wind in her cloak, morning light, cowboy shot", ["horse", "rides", "riding", "saddle"]),
       ("studying a map spread on a wooden table, finger on the map, thoughtful, candlelight, night, upper body", ["map", "route"]),
       ("walking through a busy market, medieval town, food stalls, daylight, wary look, crowd in background, cowboy shot", ["market", "merchant", "stall", "shop"]),
       ("leaning on a wooden pier railing, sea, sailing ships, seagulls, wind, cloudy sky, upper body", ["sea", "harbor", "pier", "docks", "ship"]),
       ("standing outside an old stone chapel, hood up, uneasy, evening light, upper body", ["chapel", "church", "temple", "shrine"]),
       ("reading a letter, worried, inn room, candlelight, night, upper body", ["letter", "reads", "parchment"]),
       ("sitting on a windowsill, one knee up, looking at the rain outside, inn room, candle, night, cowboy shot", ["inn room", "window", "upstairs"], "hair down, white linen shirt, brown pants"),
       ("festival at night, paper lanterns, town square, shy smile, hands behind her back, looking at viewer, cowboy shot", ["festival", "dance", "dances", "dress", "music"], "hair down, dark green dress, long sleeves, embroidered belt"),
       ("noble ballroom, chandeliers, holding a wine glass, awkward, looking aside, upper body", ["ballroom", "gown", "banquet", "nobles"], "hair bun, elegant dark green evening gown, long sleeves"),
       ("crying silently, tears on her cheeks, sitting by a campfire, hugging her knees, night, forest, cowboy shot", ["cries", "crying", "tears", "sobs"]),
       ("surprised, wide eyes, mouth open, stepping back, forest, upper body", ["surprised", "startled", "gasps", "shocked"]),
       ("soft smile, looking at viewer, reaching out her hand to viewer, campfire light, night, upper body", ["your hand", "gently", "trust", "together", "thank you"]),
       ("lying on the grass, looking up at the stars, peaceful smile, arms behind her head, night, from above, cowboy shot", ["stars", "night sky", "constellation"]),
       ("looking up in awe, giant ancient trees, glowing mushrooms, violet light, elven forest, cowboy shot", ["glowing", "elven", "elves", "ancient trees", "awe"])]),
"pip": dict(c="1girl, adult woman, slender, fox girl, fox ears, fox tail, orange red hair, medium hair, messy hair, green eyes, fang",
    a="1girl, adult woman, slender, fox girl, fox ears, fox tail, orange red hair, medium hair, messy hair, green eyes, fang, sly grin, dark hooded cloak, hood down, dark leather vest, black shirt, belt pouches",
    base="harbor alley, night, lanterns, upper body",
    x=[("picking a pocket in a crowded market, sly grin, upper body", ["steal", "pickpocket", "purse"]),
       ("eating a candy apple on a rooftop, legs dangling, night, stars, cowboy shot", []),
       ("tossing a coin purse, winking, crowded market, daylight, upper body", ["market", "stolen", "stole"]),
       ("picking a lock, tongue out, concentrating, dark corridor, lantern, upper body", ["lock", "lockpick", "picks the lock"]),
       ("lying on a roof, pointing at the stars, smiling, night sky, from above", ["stars", "roof", "rooftop"]),
       ("crouching on a wagon roof at night, spying, ears perked, campfires below, cowboy shot", ["caravan", "Kessel", "Oskar", "Brusk"]),
       ("pleading, teary eyes, grabbing viewer's sleeve, alley, night, upper body", ["Tilly", "help me"]),
       ("kneeling on a forest road, crying with relief, dawn, cowboy shot", ["rescued", "freed", "reunited"]),
       ("pulling down her collar to show an old brand scar, vulnerable, candlelight, upper body", ["brand", "scar"]),
       ("half fading into shadows, dagger, night alley, dynamic angle, cowboy shot", ["Shadowstep", "melts into the shadows"]),
       ("guilty, hiding a letter, looking away, ears down, night, upper body", ["Drowned Hand", "betray", "sell out"]),
       ("hugging a stolen wine bottle, giggling, tavern, upper body", ["wine", "bottle"]),
       ("asleep on a rooftop, curled up, tail as a pillow, one ear up, night, cowboy shot", ["asleep", "curled up"]),
       ("holding a ribbon, pretending not to care, peeking, paper lanterns, night, upper body", ["festival", "ribbon"])]),
"aldous": dict(longe=True, a="1boy, young man, slim, short brown hair, messy hair, round glasses, hazel eyes, kind awkward smile, plain grey priest robes, rope belt, wooden sun pendant, ink stained fingers",
    base="holding book, small chapel, candles, upper body", x=[("handing out bread to the poor, harbor street, upper body", [])]),
"sabine": dict(longe=True, a="1girl, tall woman, adult, muscular, scars, short ash blonde hair, grey eyes, leather armor, greatsword on back",
    base="tankard, tavern, upper body", x=[("swinging a greatsword, battle, cowboy shot", ["greatsword", "fight", "attack"]),
       ("polishing a greatsword by candlelight, tired, empty tavern, night, upper body", ["polish", "polishes", "cannot sleep", "drinks alone"])]),
"oskar": dict(longe=True, a="1boy, fat man, middle-aged, oiled black hair, thin mustache, dark eyes, cruel smile, many gold rings, gold earring, purple silk robes, embroidered sash",
    base="slave market stage, chains, upper body", x=[("counting coins, smug, luxurious office, upper body", ["gold", "deal", "price"])]),
"kessa": dict(longe=True, a="1girl, old woman, elderly, wrinkled skin, thin, grey hair, hair bun, black veil, dark eyes, sharp eyes, thin lips, black mourning dress, high collar, lace trim, silver brooch, black gloves",
    base="knitting, rocking chair, smugglers den, candles, small bottles, upper body", x=[("pouring poison into a cup, candlelight, upper body", ["poison", "cup", "wine"])]),
"garrick": dict(longe=True, a="1boy, middle-aged man, muscular, eyepatch over left eye, short grey hair, full grey beard, weathered face, brown eye, long navy blue coat, brass buttons, leather vest, white shirt, belt",
    base="adventurers guild hall, upper body", x=[("slamming a fist on a desk, angry, office, upper body", ["rank", "promotion"])]),
"lina": dict(longe=True, a="1girl, adult woman, half-elf, pointy ears, long light brown hair, half updo, blue eyes, cheerful smile, white blouse, dark blue vest, blue neck ribbon, long skirt",
    base="guild counter, upper body", x=[("handing over a quest paper, smiling, guild counter, upper body", ["quest", "request", "board"])]),
"cassius": dict(longe=True, a="1boy, handsome young man, golden blonde hair, medium hair, slicked back hair, amber eyes, charming smile, dark green velvet coat, gold embroidery, white cravat, gold rings, black gloves",
    base="contract scroll, luxurious office, upper body", x=[("offering a handshake, sly smile, upper body", ["contract", "deal", "offer"])]),
"kestrel": dict(longe=True, a="1girl, adult woman, athletic, black hair, high ponytail, side bangs, brown eyes, small scar on cheek, cocky grin, long bright red scarf, short leather jacket, black high collar shirt, leather belts, black pants, gloves",
    base="floating weapons around her, arena, upper body", x=[("in mid-air, many floating swords pointed forward, arena, cowboy shot", ["fight", "duel", "attack"])]),
"elara": dict(longe=True, a="1girl, adult woman, nun, thin, freckles, very short brown hair, brown eyes, tired crooked smile, white nun veil, white and gold habit, long sleeves, golden sun pendant",
    base="sitting on a windowsill, gilded cell, barred window with a view of a lake, golden light, upper body", x=[("healing a wounded man, golden light in her hands, tired, white hall, upper body", ["heal", "heals", "miracle", "wound"])]),
"lucas": dict(longe=True, a="1boy, young man, short brown hair, parted hair, blue eyes, earnest face, clean shaven, polished silver plate armor, blue tabard, white cape, longsword at hip",
    base="large glowing shield, palace hall, upper body", x=[("blocking with a glowing shield, battle, cowboy shot", ["shield", "block", "protect"])]),
"dorian": dict(longe=True, a="1boy, young man, slim, medium black hair, messy hair, hair over one eye, red eyes, dark circles, bitter expression, burn scars on hands, black plate armor, torn black cape, dark sword",
    base="black flames in hand, demon city, upper body", x=[("surrounded by black flames, angry, ruins, cowboy shot", ["flame", "flames"])]),
"edmund": dict(longe=True, a="1boy, handsome man, prince, wavy golden hair, medium hair, cold blue eyes, charming smile, gold crown, white and gold military coat, epaulettes, red sash, white gloves",
    base="glass greenhouse with roses, upper body", x=[("holding a red rose, cold smile, palace balcony, night, upper body", ["Rose Pavilion"])]),
"seraphine": dict(longe=True, a="1girl, adult woman, princess, slender, long black hair, braided crown, cold blue eyes, intelligent gaze, pale skin, thin silver tiara, plain grey dress, long sleeves, high collar",
    base="holding a chess piece, library, candlelight, upper body", x=[("studying a map, war room, candlelight, upper body", ["map", "plan", "spy"])]),
"roderic": dict(longe=True, a="1boy, middle-aged man, general, broad shoulders, short black hair, greying temples, short beard, crooked nose, scar across nose, stern, grey eyes, worn brown military coat, dark steel breastplate, red scarf",
    base="war camp, banners, upper body", x=[("on horseback, raising a sword, army, cowboy shot", ["army", "war", "charge"])]),
"vashkar": dict(longe=True, a="1boy, demon lord, tall, large curved black horns, long dark hair, red eyes, grey skin, pointy ears, small reading glasses, calm polite smile, black high collar coat, gold trim",
    base="pouring tea from a teapot, quiet study, bookshelves, black glass window, night, upper body", x=[("standing over a map of the world on a stone table, candlelight, thoughtful, cowboy shot", ["map", "sums", "war"])]),
"morvaine": dict(longe=True, a="1girl, mature female, tall, elegant, pale skin, long black hair, straight hair, purple eyes, black lips, bone crown, black gown, high collar, long sleeves, bone necklace",
    base="hall of bones, upper body", x=[("raising skeletons with green magic, graveyard, night, cowboy shot", ["undead", "skeleton", "necromancy"])]),
"gorrath": dict(longe=True, a="1boy, giant, titan warrior, huge muscular, grey skin, long black hair, black beard, yellow eyes, scars, war paint, fur loincloth, iron shoulder armor, massive axe",
    base="battlefield, upper body", x=[("swinging a massive axe, battlefield, dust, cowboy shot", ["axe", "attack", "charge"])]),
"sylvara": dict(longe=True, a="1girl, mature female, succubus, beautiful, sensitive, small horns, long purple hair, pink eyes, seductive smile, "
    "half-closed eyes, elegant black ball gown, deep neckline, cleavage",
    base="ballroom, upper body", x=[("lounging on a throne, legs crossed, seductive smile, dark palace, cowboy shot", [])]),
"ashknight": dict(longe=True, a="1boy, knight, ash grey full plate armor, cracked armor, full helmet, horned helmet, glowing ember eyes, embers, tattered grey cape, huge burned greatsword, no face",
    base="ember glow, ruins, upper body", x=[("raising a burning sword, ruins, embers, cowboy shot", ["sword", "fight", "attack"])]),
"morra": dict(longe=True, a="1girl, mature female, pirate captain, broad shoulders, tan skin, long dark hair, wavy hair, silver hoop earrings, brown eyes, laughing, black tricorn hat, long red coat, white shirt, brown corset, cutlass",
    base="ship deck, storm, upper body", x=[("laughing at the helm, waves, sunset, cowboy shot", ["ship", "sail", "helm"])]),
"ilythiel": dict(longe=True, a="1girl, elf queen, mature female, adult, long pointy ears, very long white hair, green eyes, tired sad expression, thin crown of silver leaves, simple long white robe, long sleeves",
    base="sitting between the roots of a giant tree, barefoot, ancient forest, mist, cowboy shot", x=[("walking among giant glowing trees, serene, cowboy shot", ["Greenveil", "ancient tree"])]),
"brannoc": dict(longe=True, a="1boy, dwarf, old man, short, stocky, short uneven white beard, long white hair, thick eyebrows, brown eyes, big nose, iron crown, heavy engraved plate armor, fur mantle, war hammer",
    base="rune hammer, stone throne hall, upper body", x=[("hammering runes into steel, forge, cowboy shot", ["forge", "rune", "runes"])]),
"ulgar": dict(longe=True, a="1boy, mature male, huge muscular man, wolf ears, torn ear, wolf tail, long grey hair, grey beard, yellow eyes, scars, tired stern face, beastfolk warlord, fur cloak",
    base="sitting by a huge campfire, nomad camp, night, upper body", x=[("on horseback at the head of an army of riders, steppe, sunset, cowboy shot", ["riders", "army", "march", "war"])]),
"ophelia": dict(longe=True, a="1girl, old woman, elderly, archmage, long silver hair, single braid, violet eyes, round glasses, kind tired smile, wrinkles, long purple robes, gold star embroidery, grey knitted cardigan",
    base="holding a teacup, magic tower study, bookshelves, upper body", x=[("lecturing with a glowing magic circle, classroom, upper body", ["lesson", "class", "lecture", "magic"])]),
"daichi": dict(longe=True, a="1boy, young man, japanese, short black hair, spiky hair, brown eyes, arrogant smile, ornate golden armor, white cape, glowing holy sword, gauntlets",
    base="cathedral, upper body", x=[("holy sword glowing, battle stance, cowboy shot", ["sword", "fight", "duel"])]),
"sofia": dict(longe=True, a="1girl, adult woman, brown skin, curly brown hair, hair tied up with a white bandage, brown eyes, dark circles, kind eyes, tired smile, white hooded robes, hood down, gold trim, satchel",
    base="kneeling beside a sick man on a straw mat, tents, golden light in her hands, upper body", x=[("healing wounded soldiers, golden light, upper body", ["heal", "healing", "wounded"])]),
"marcus": dict(longe=True, a="1boy, adult man, tall, short blond hair, buzz cut, blue eyes, calm polite smile, square jaw, polished silver armor, white tabard, golden sun emblem, long spear",
    base="cathedral, upper body", x=[("charging with a spear, battle, cowboy shot", ["spear", "charge", "attack"])]),
"malachai": dict(longe=True, a="1boy, old man, grand inquisitor, gaunt face, wrinkles, long white hair, piercing grey eyes, white mask pushed up on forehead, white robes, red stole, gold trim, black gloves",
    base="feeding sparrows at a window, small bare stone room, soft morning light, upper body", x=[("pointing accusingly, crowd, burning pyre, cowboy shot", ["heresy", "heretic", "pyre", "trial"])]),
# --- as outras regiões (22/12): companheiras novas e gente que ele encontra viajando ---
"linnet": dict(longe=True, t="Linnet Grave", k=["Linnet"], a="1girl, adult woman, tall, slender, pale skin, long straight black hair, blunt bangs, dark grey eyes, expressionless, long black coat, white collar, grey scarf",
    base="holding a shovel over her shoulder, foggy old cemetery, dawn, upper body",
    x=[("sitting beside a bed, holding the hand of an old dying man, candlelight, gentle, upper body", ["dying", "last words", "the dead", "dead man"]),
       ("sitting by a tower window, writing in a small black notebook, rain, wooden bucket catching water, candle, upper body", ["notebook", "writes", "last words"])]),
"ysorel": dict(longe=True, t="Ysorel of the Thorn Wardens", k=["Ysorel"], a="1girl, elf, mature female, tall, dark skin, brown skin, long pointy ears, copper hair, braided bun, hair stick, green eyes, stern expression, dark green hooded cloak, hood down, brown leather bracers",
    base="standing on a huge tree branch, ancient forest, mist, upper body",
    x=[("drawing bow, holding arrow, arrow \\(projectile\\), holding bow \\(weapon\\), bow \\(weapon\\), aiming, forest, wind, cowboy shot", ["bow", "arrow", "arrows", "aims"]),
       ("carving a small wooden figure with a knife, lantern light, night, sad, upper body", ["carves", "carving", "wooden face", "brother"])]),
"ulla": dict(longe=True, t="Ulla Stillhammer", k=["Ulla"], a="1girl, mature female, stocky, muscular arms, broad shoulders, black hair, single thick braid, brown eyes, laughing, scars on arms, leather blacksmith apron, white shirt, sleeves rolled up, brown gloves",
    base="hammering glowing metal on an anvil, glowing runes, underground forge, sparks, upper body",
    x=[("kneeling, putting a plate of food on the floor in front of a tall iron door, candle, sad, dark stone hall, cowboy shot", ["plate", "plates", "door", "brothers"])]),
"tsera": dict(longe=True, t="Tsera of the Hawk clan", k=["Tsera"], a="1girl, adult woman, lean, toned, tan skin, amber eyes, short brown hair, feather hair ornament, brown and white feathers on arms, feathered forearms, leather vest, fur collar, nomad clothes, smirk",
    base="standing on the edge of a cliff, arms slightly open, wide grassy plains far below, wind, cowboy shot",
    x=[("drawing bow, holding arrow, arrow \\(projectile\\), holding bow \\(weapon\\), bow \\(weapon\\), aiming, tall grass, wind, cowboy shot", ["bow", "arrow", "arrows", "aims"])]),
"ruhne": dict(longe=True, t="Ruhne, the mapmaker", k=["Ruhne"], a="1girl, adult woman, demon girl, slender, blue skin, colored skin, short broken horns, dark hair, hair bun, round glasses, yellow eyes, black high collar coat, ink stained fingers, polite smile",
    base="drawing a map with a quill, desk covered with maps, black glass window, night, candle, upper body",
    x=[("holding out her open hand to catch a snowflake, wonder, snow, night, upper body", ["snow", "snows", "first time"])]),
"brisa": dict(longe=True, t="Brisa Tallow", k=["Brisa"], a="1girl, adult woman, mature female, toned, dark skin, brown skin, curly blonde hair, goggles on head, wide grin, sleeveless shirt, leather harness, coiled rope, baggy pants, white metal prosthetic leg",
    base="standing on the edge of a floating stone ruin, sky, clouds, wind, cowboy shot",
    x=[("jumping off a floating rock, falling, arms spread, rope tied to her harness, laughing, sky, clouds, dynamic angle, full body", ["jump", "jumps", "leaps", "dive", "falls", "falling"])]),
"hesk": dict(longe=True, t="Commander Hesk", k=["Hesk"], a="1boy, handsome middle-aged man, tired eyes, short brown hair, stubble, dark blue uniform coat, silver buttons, polished black boots, sword at hip",
    base="leaning on a railing above a harbor, night, lanterns, upper body", x=[]),
"thorpe": dict(longe=True, t="Inspector Agnes Thorpe", k=["Thorpe", "Agnes"], a="1girl, mature female, middle-aged woman, short greying brown hair, friendly bored expression, brown long coat, notebook",
    base="eating nuts from a paper bag, foggy medieval street, morning, upper body", x=[]),
"ferrar": dict(longe=True, t="Goodman Ferrar, the executioner", k=["Ferrar"], a="1boy, enormous man, bald, gentle smile, thick arms, dark leather clothes, white baker apron, flour on hands",
    base="holding a fresh pie, small tidy kitchen, large axe hanging on the wall behind him, upper body", x=[]),
"thandor": dict(longe=True, t="Thandor of the Archive", k=["Thandor"], a="1boy, elf, old man, long pointy ears, long white hair, kind absent smile, green robes, pressed flower in chest pocket",
    base="holding a glowing golden leaf between his hands, ancient grove, floating leaves, soft light, upper body", x=[]),
"hreida": dict(longe=True, t="Captain Hreida Coldlamp", k=["Hreida"], a="1girl, old woman, elderly, stocky, short grey hair, stern, scar on brow, heavy steel armor, fur collar, round shield",
    base="holding a lantern in front of a dark tunnel, underground, upper body", x=[]),
"nhal": dict(longe=True, t="Nhal, the silk seller", k=["Nhal"], a="1girl, mature female, dark elf, grey skin, colored skin, long pointy ears, white hair, white eyelashes, pale eyes, calm expression, black silk robe, large spider brooch",
    base="market stall with rolls of white silk, dark stone gate, oil lamps, upper body", x=[]),
"bortha": dict(longe=True, t="Old Mother Bortha", k=["Bortha"], a="1girl, old woman, elderly, very wrinkled skin, wolf ears, white hair, blind, white eyes, toothless smile, layered nomad clothes, bone necklace",
    base="holding a wooden bowl of stew, inside a white tent, warm light, upper body", x=[]),
"yeva": dict(longe=True, t="Yeva Wolf-Daughter", k=["Yeva"], a="1girl, adult woman, mature female, muscular, black wolf ears, long black hair, scar across lips, yellow eyes, fierce grin, sharp teeth, fur cloak, leather armor, curved sword",
    base="on horseback, tall grass, riders behind her, sunset, cowboy shot", x=[]),
"kettu": dict(longe=True, t="Kettu, the matchmaker", k=["Kettu"], a="1boy, middle-aged man, fox ears, two fox tails, orange hair, sly friendly smile, long red coat, many rings, small ledger",
    base="nomad market, tents, colorful cloth, daylight, upper body", x=[]),
"ziv": dict(longe=True, t="Inspector Ziv", k=["Ziv"], a="1boy, demon, middle-aged man, thin, narrow face, purple skin, colored skin, two horns, one broken horn, neat grey coat, belt with ink pads, spectacles",
    base="stamping a paper at a small folding table, black glass harbor, overcast, upper body", x=[]),
"achren": dict(longe=True, t="Widow Achren", k=["Achren"], a="1girl, mature female, old woman, demon, dark blue skin, colored skin, small horns, white hair, twin braids, sad kind eyes, plain dark dress, apron, flour on sleeves",
    base="setting a table for two, narrow kitchen, candle, night, upper body", x=[]),
"meg": dict(longe=True, t="Toothless Meg", k=["Toothless Meg", "Meg"], a="1girl, old woman, elderly, bald, one gold tooth, wide grin, weathered face, gold earrings, striped shirt, leather vest",
    base="counting coins on a barrel, pirate ship deck, sunset, upper body", x=[]),
"dole": dict(longe=True, t="Professor Ignace Dole", k=["Dole"], a="1boy, middle-aged man, sunburned face, messy grey hair, short beard, dusty explorer coat, leather satchel, magnifying glass",
    base="studying glowing glyphs on a white stone wall, ruins, upper body", x=[]),
"abelheira": dict(longe=True, t="The beekeeper", k=["beekeeper"], a="1girl, old woman, tall, very short silver hair, amber eyes, straight posture, calm smile, simple grey dress, shawl",
    base="standing barefoot in the snow beside wooden beehives, bees flying around her, snowy mountain, steam, cowboy shot", x=[]),
"dilly": dict(longe=True, t="Dilly Quick, guild courier", k=["Dilly"], a="1girl, adult woman, tall, long legs, freckles, short messy brown hair, grin, courier cap, leather satchel full of letters, brown traveling clothes, boots",
    base="running on a dirt road, holding out a letter, dog running beside her, daylight, cowboy shot", x=[]),
"ferdinand": dict(longe=True, t="Ferdinand Oake, royal mapmaker", k=["Ferdinand", "Oake"], a="1boy, old man, straw hat, white beard, sunburned nose, brown vest, rolled up maps under his arm",
    base="pushing a wooden measuring wheel along a dirt road, concentrating, fields, daylight, cowboy shot", x=[]),
"quill": dict(longe=True, t="The Misses Quill", k=["Quill"], a="3girls, multiple girls, triplets, old woman, wrinkled skin, grey hair, hair bun, matching grey shawls, matching grey dresses, same calm smile",
    base="lineup, standing side by side in a row, facing viewer, holding knitting needles, grey yarn, empty road, thick fog, wooden wagon in background, eerie, full body", x=[]),
}




# ---------------------------------------------------------------- As suas linhas que não vão para o Git
# Ficam em privado/galeria.py, no mesmo formato. Sem o arquivo, nada acontece aqui.
exec(bloco("cenas"))


# ================================================================ Imagens de 23/12
# NOVAS_DEPOIS: uma imagem de cada pessoa, lugar e bicho das outras regiões. Ficam depois na fila, mas passam na frente
# sozinhas quando a história viaja para lá (ou com a tecla r no painel).
NOVAS_DEPOIS = []

# ---------------------------------------------------------------- O Canela usando as habilidades
# Não têm palavra-chave. A família diz de que skill se trata ("luz" serve para Bioluminescence, Light Lure e qualquer outra de luz que o
# modelo invente) e a imagem só sai se ele TEM uma skill dessas, usou agora e a narração mostra o efeito nele.
# As famílias e os sinais ficam em jogo/extensoes/rpg-imagens/poderes.js.
#   poder("p_nome", "Título", "familia", "cena em tags", "legenda", requer=[palavras que pedem esta versão])
# Nada de inimigo nem de lugar reconhecível: a mesma imagem serve contra uma aranha na caverna ou um guarda na rua.
_CORTE = "speed lines, dark blurry background, dramatic lighting"
def so_isto(linha, pedido):
    """Troca o pedido inteiro da linha: para quando a ficha do Canela atrapalha (só a mão aparece, falta uma luva)."""
    return (*linha[:5], pedido, *linha[6:])
def poder(gid, titulo, familia, cena, legenda, requer=(), neg=""):
    return (gid, "cena", titulo, [], list(requer), _acao(cena),
            {"grupo": f"poder_{familia}", "repetir": 12, "poder": familia, "legenda": legenda, **({"neg": neg} if neg else {})})
_n(NOVAS_PERTO,
 # luz
 poder("p_luz1", "Living lantern", "luz", "raised open palm, (soft green light glowing from his palm:1.3), light particles, green light on his face, dark background, night, from side, upper body",
       "his palm glows like a lantern in the dark", neg="fire, flame, lamp"),
 poder("p_luz2", "Flash!", "luz", f"outstretched arm, (blinding white flash of light bursting from his open palm:1.3), light rays, lens flare, squinting, from side, upper body, {_CORTE}",
       "a blinding flash bursts from his palm", ["flash", "flashes", "flashbang", "blind", "blinds", "blinded", "blinding", "dazzle", "dazzles", "dazzled", "dazzling", "burst", "bursts", "searing"], neg="fire, flame"),
 poder("p_luz3", "A light below ground", "luz", "walking, (small glowing orb of green light floating above his palm:1.2), narrow stone cave, wet rocks, long shadows, darkness, from side",
       "a floating light above his palm shows the way through a dark cave", ["cave", "cavern", "tunnel", "tunnels", "passage", "crypt", "dungeon", "mine", "cellar", "underground", "warren", "barrow"], neg="fire, torch, sky"),
 # casca, pele dura
 poder("p_casca1", "Hard shell", "casca", f"guarding, clenched fist held up in front of his face, bent elbow, (black insect shell armor covering his forearm:1.3), shiny chitin, sparks, clenched teeth, front view, upper body, {_CORTE}",
       "his forearm hardens like beetle shell and takes the blow", neg="full armor, helmet, shield, outstretched arm, sword, weapon, gold"),
 poder("p_casca2", "It does not go through", "casca", f"guarding, two clenched fists held up in front of his chest, bent elbows, (black insect shell armor covering both forearms:1.3), shiny chitin, claw scratches on the shell, sparks, standing, front view, upper body, {_CORTE}",
       "claws scrape across his arms and find shell instead of flesh", ["claw", "claws", "teeth", "fangs", "jaws", "bite", "bites", "mandibles", "talons"], neg="full armor, helmet, shield, sword, weapon, stick, wood, crossed arms, sitting"),
 # investida
 poder("p_chifre1", "Horn Charge", "chifre", f"shoulder tackle, charging forward, leaning low, leading with his right shoulder, (cone of blue light around his shoulder:1.2), cracked ground, dust trail, debris flying, from side, full body, {_CORTE}",
       "he lowers his shoulder and charges like a horned beetle", neg="horns, horn, single horn, forehead mark, forehead jewel, demon, animal, weapon"),
 poder("p_chifre2", "Through the door", "chifre", "solo, charging forward shoulder first, (shattered wooden door:1.3), broken planks flying toward viewer, wood splinters, dust, faint blue energy, motion lines, front view",
       "he rams a door and it bursts into splinters", ["door", "doors", "gate", "barricade", "shutters", "planks", "hinges"], neg="horns on head, demon, 2boys, multiple boys, clone, twins"),
 # teia
 poder("p_teia1", "Web Shot", "teia", f"outstretched arm, (white silk threads shooting from his palm:1.3), spider silk, web, from side, upper body, {_CORTE}",
       "white silk shoots from his palm", neg="spider, giant spider"),
 poder("p_teia2", "A line of silk", "teia", "holding onto a thick white rope with both hands above his head, (hanging from a rope:1.3), hanging in the air over a deep dark ravine, full body, from side, night, wind",
       "he swings across a gap on a line of silk", ["swing", "swings", "climb", "climbs", "ledge", "gap", "ravine", "descend", "rafters", "lower yourself", "let yourself down"], neg="spider, bridge"),
 # veneno
 so_isto(poder("p_veneno1", "Venom on the blade", "veneno", "",
       "green venom drips from his blade", neg="sword, multiple weapons, hand, ornate, jewel"),
       "no humans, still life, (single dagger lying on a dark flat stone:1.3), short straight blade, plain wooden handle, small simple guard, (green liquid coating the blade:1.3), green drops on the stone, dark background, close-up, from above"),
 poder("p_veneno2", "It works slowly", "veneno", "from behind, holding a dagger with green liquid on it, (large dark monster silhouette collapsing in front of him:1.1), green mist, dust, dark background, night",
       "the venom spreads and the enemy begins to fall", ["knees", "stagger", "staggers", "slows", "slower", "trembles", "trembling", "foam", "convulses", "collapses", "spreads", "veins", "sways"]),
 # ácido
 so_isto(poder("p_acido1", "The lock melts", "acido", "",
       "acid from his hand eats through an iron lock", ["lock", "door", "bars", "hinges", "chain", "chains", "gate"]),
       "1boy, solo, hand focus, brown glove, white shirt sleeve, hand touching an (old iron padlock:1.3) on a wooden door, (bright green acid dripping down the padlock:1.3), melting metal, smoke, dark, close-up"),
 poder("p_acido2", "Acid", "acido", f"throwing green liquid from his hand, (green acid splash:1.3), smoke, drops burning holes in the ground, from side, {_CORTE}",
       "acid flies from his hand and smokes where it lands"),
 # mãos que esmagam
 poder("p_garra1", "An iron bite", "garra", f"crushing a rock in his bare fist, (cracked stone breaking in his grip:1.2), fragments flying, blue glow around his hand, clenched teeth, upper body, {_CORTE}",
       "his hand clamps shut and whatever it holds cracks"),
 # salto e vento
 poder("p_salto1", "Leap", "salto", "(jumping high in the air:1.3), midair, holding a sword over his head, wind, speed lines, dark sky, from below",
       "he leaps high into the air, blade raised"),
 poder("p_salto2", "Rooftops", "salto", "(jumping between rooftops:1.3), midair, medieval town, tiled roofs, chimneys, full moon, night, from below",
       "he jumps from roof to roof above the street", ["roof", "roofs", "rooftop", "rooftops", "balcony", "chimney"]),
 poder("p_voo1", "On the wind", "voo", "(floating in the air:1.3), wind swirling around him, clouds, sky, looking down, from below",
       "he stands on the wind", neg="wings"),
 # paredes, sombras e sentidos
 poder("p_parede1", "Wall Crawl", "parede", "(climbing a stone wall with bare hands:1.2), clinging to the wall, night, ground far below, from above",
       "he clings to the wall like an insect"),
 poder("p_sombra1", "Unseen", "sombra", "crouching in deep shadow, hiding, (half of his body hidden in darkness:1.2), holding a dagger, faint light on his eyes, dark background, from side",
       "he crouches in the shadows and nobody sees him"),
 poder("p_olhos1", "Eyes in the dark", "olhos", "(glowing green eyes:1.3), face half in shadow, darkness, faint green light, close-up, looking at viewer",
       "his eyes catch the light like an animal's; the dark is no longer dark"),
 poder("p_rastro1", "The trail", "rastro", "kneeling, one hand touching the ground, (faint glowing blue footprints on the ground:1.3), trail of footprints, mist, dark, from side",
       "he kneels and reads a trail nobody else can see"),
 # corpo
 poder("p_regen1", "The wound closes", "regen", "holding up his bent forearm, looking at it, (long cut on his forearm glowing soft green:1.2), thin steam, sweat, a little blood, dark background, front view, upper body",
       "the wound on his arm knits itself shut", neg="outstretched arm, foreshortening, blood splatter, red light"),
 poder("p_cura1", "Mending", "cura", "kneeling, (soft golden light glowing under both hands:1.2), hands over a bandaged arm lying on a blanket, warm light, dark background, hand focus",
       "golden light under his hands closes someone's wound"),
 poder("p_forca1", "Too heavy for a man", "forca", "(lifting a huge boulder over his head:1.3), veins on arms, clenched teeth, sweat, cracked ground, dust, dark background, from side",
       "he lifts a boulder no man should lift"),
 poder("p_forca2", "Crushing blow", "forca", f"punching the ground, (shockwave, cracked earth:1.2), rocks flying, dust, dynamic angle, from side, {_CORTE}",
       "his blow cracks the ground open", ["crack", "cracks", "shatter", "shatters", "ground", "stone", "smash", "smashes", "crater"]),
 poder("p_tremor1", "The ground answers", "tremor", f"stomping on the ground, (cracks spreading through the ground:1.3), earthquake, rocks flying, dust, from side, {_CORTE}",
       "he stamps once and the ground shakes"),
 poder("p_rugido1", "The roar", "rugido", f"shouting, open mouth, (shockwave of air in front of him:1.2), dust and leaves flying, from side, upper body, {_CORTE}",
       "his roar rolls out like a blow"),
 # elementos
 poder("p_fogo1", "Burning fist", "fogo", f"punching, (right fist on fire:1.3), pyrokinesis, flames around his arm, embers, from side, upper body, {_CORTE}",
       "his fist burns and the blow leaves fire behind"),
 poder("p_fogo2", "Breath of fire", "fogo", "(breathing fire:1.3), cone of flames from his mouth, embers, smoke, dark background, from side, upper body",
       "a cone of flame pours from his mouth", ["breath", "breathe", "breathes", "exhale", "exhales", "mouth", "throat", "lungs", "cone"], neg="dragon, cigarette"),
 poder("p_fogo3", "Fire bolt", "fogo", f"outstretched arm, (fireball flying from his palm:1.3), pyrokinesis, trail of fire, embers, from side, {_CORTE}",
       "a bolt of fire leaves his hand", ["bolt", "bolts", "throw", "throws", "hurl", "hurls", "fling", "fireball", "launch", "fires"]),
 poder("p_gelo1", "Frost touch", "gelo", "outstretched hand, cryokinesis, (ice spreading from his hand:1.3), ice crystals, frost, cold breath, blue light, dark background, from side, upper body",
       "ice spreads from his touch"),
 poder("p_raio1", "Lightning in the hand", "raio", "clenched fist, electrokinesis, (blue lightning around his arm:1.3), electricity, sparks, dark background, upper body",
       "lightning crawls around his arm"),
 poder("p_trevas1", "Shadow bolt", "trevas", "outstretched arm, dark magic, (black and purple energy gathering in his palm:1.2), black smoke, dark background, from side, upper body",
       "cold black energy gathers in his palm"),
 poder("p_raizes1", "Roots", "raizes", "kneeling, one hand on the ground, (huge tree roots erupting from the ground around him:1.4), giant twisted wooden roots, dirt and stones flying, dark forest, wide shot",
       "roots burst from the ground at his touch", neg="insect, wings, tentacles, close-up"),
 # coisas mais estranhas
 poder("p_mortos1", "The dead obey", "mortos", "outstretched hand, necromancy, (skeletons rising from the ground behind him:1.3), green ghost light, fog, night",
       "skeletons rise from the earth at his command"),
 poder("p_enxame1", "The swarm obeys", "enxame", "arms slightly open, (swarm of black beetles flying around him:1.3), many insects, green light, dark background, from below",
       "a swarm of insects circles him and waits for orders"),
 poder("p_nevoa1", "Mist", "nevoa", "(left half of his body dissolving into white mist:1.3), calm face, dark background, from side, upper body",
       "his body turns to mist and the blow passes through"),
 poder("p_sangue1", "Blood drain", "sangue", "open hand, (stream of red mist flowing into his palm:1.3), red glow on his face, dark background, grim, upper body",
       "blood rises like red mist and flows into his hand"),
)

# ---------------------------------------------------------------- Momentos da ficha
# Quem chama é o motor, e não palavras: ele morreu, ficou por um fio ou foi capturado nesta resposta.
def momento(gid, titulo, quando, pedido, legenda, requer=(), neg="", repetir=3, **opc):
    return (gid, "cena", titulo, [], list(requer), pedido, {"grupo": f"momento_{quando}", "repetir": repetir, "quando": quando, "legenda": legenda, **({"neg": neg} if neg else {}), **opc})
_n(NOVAS_PERTO,
 momento("k_morte1", "You died", "morte", _acao("lying on his back on dark ground, dead, closed eyes, pale skin, blood pool, old sword beside his hand, grim, from above"), "he lies dead on the ground, the sword beside his hand"),
 momento("k_morte2", "The window closes", "morte", "1boy, solo, white shirt, sleeves rolled up, hand focus, brown glove, hand lying open on dark ground, blood, (blue holographic window breaking apart:1.2), night, close-up", "his hand lies open and the blue window breaks apart"),
 momento("k_fio1", "Barely standing", "fio", _acao("on one knee, leaning on a sword stuck in the ground, heavy bleeding, blood on face, torn shirt, exhausted, heavy breathing, dark blurry background, from side"), "bleeding, on one knee, he holds himself up with his sword"),
 momento("k_fio2", "Your own blood", "fio", "1boy, solo, white shirt, sleeves rolled up, pov hands, brown gloves covered in blood, looking down at his own hands, blurry ground, dark, close-up", "his own blood runs over his hands"),
 momento("k_preso1", "Captured", "preso", _acao("sitting on the ground, arms behind back, tied up with rope, bruise on face, blood on lip, glaring, darkness, single beam of light, from above"), "tied up on the ground, bruised"),
 momento("k_preso2", "Behind the bars", "preso", _acao("sitting inside a (wooden cage:1.4), behind bars, tied wrists, bruise on face, looking out, cage on a horse cart, muddy road, night, torchlight, blurry armed men in background"), "he sits in a cage on a cart while armed men walk beside it", ["cage", "cart", "wagon", "bars"]),
 # quem decide é a ficha: alguém que estava com ele morreu, a cabeça dele tem preço, pegou febre, perdeu um pedaço, escapou, foi pago...
 momento("k_luto1", "What is left of them", "luto", "no humans, (small grave with a wooden cross:1.4), grave marker, freshly dug soil, white flowers in front of the cross, one worn leather glove hanging on the cross, grass, trees, rain, grey sky, close-up, somber", "a fresh grave with a wooden cross in the rain", neg="mountain, volcano, lava, fire, castle"),
 momento("k_luto2", "You were too late", "luto", _acao("kneeling on the ground, head down, from behind, beside a body covered by a dark cloak, mud, rain, grey light, grief, dark forest"), "he kneels beside a body covered with a cloak"),
 momento("k_procurado1", "Your face on the board", "procurado", "no humans, wooden notice board, (wanted poster:1.3), old parchment with a rough ink portrait of a bearded man, nails, torn papers, medieval street, rain, night, lantern light, close-up", "a wanted poster with his face nailed to a notice board"),
 momento("k_procurado2", "They know you here", "procurado", _acao("wearing a dark hooded cloak, hood up, face half in shadow, looking back over shoulder, night market street, paper lanterns, blurry background, tense, upper body"), "hooded, he looks back over his shoulder in a night street"),
 momento("k_doente1", "Fever", "doente", _acao("lying in a narrow bed under a wool blanket, sweat, pale skin, half-closed eyes, heavy breathing, candle on a stool, small dark wooden room, from side"), "he lies in a narrow bed, pale and sweating with fever"),
 momento("k_doente2", "It is in the blood", "doente", "1boy, solo, white shirt, sleeves rolled up, hand focus, forearm with (black veins:1.2) under pale skin, clenched fist, sweat, candle light, dark background, close-up", "black veins climb his forearm"),
 momento("k_mutilado1", "What the axe took", "mutilado", "1boy, solo, male focus, mature male, (amputee:1.4), (missing hand:1.4), left forearm ends in a bandaged stump, bloody bandages, pain, clenched teeth, sweat, pale, sitting against a stone wall, upper body, dim cold light, black hair, short hair, beard, facial hair, thick eyebrows, green eyes, scar across eye, toned male, white shirt, sleeves rolled up", "he holds the bandaged stump of his arm against his chest", ["hand", "arm", "finger", "fingers", "wrist"], neg="gloves, fist, crossed arms"),
 momento("k_mutilado2", "One eye less", "mutilado", _acao("(bandage over one eye:1.3), blood on bandage, upper body, pale, tired, looking at viewer, dark background, candle light"), "a bloody bandage covers one of his eyes", ["eye", "eyes"]),
 momento("k_livre1", "Out", "livre", _acao("running through an open iron gate at night, torn shirt, cut rope hanging from his wrist, looking back, moonlight, mist, wet cobblestones, motion blur"), "he runs out through an open gate at night, a cut rope on his wrist"),
 momento("k_livre2", "The chain on the floor", "livre", "no humans, (broken iron shackles:1.2) and chain on a wet stone floor, straw, open cell door, beam of light from the doorway, dust, dungeon", "broken shackles lie on the floor of an open cell"),
 momento("k_pago1", "Paid", "pago", "no humans, (pile of silver coins and copper coins:1.4), coins spilling from a small open drawstring pouch, wooden table, letter with a wax seal, candle, warm light, close-up", "silver and copper coins on a wooden counter beside a signed paper", neg="briefcase, bag, satchel, book, chest", repetir=20),
 momento("k_pago2", "Job done", "pago", _acao("standing at a wooden counter, holding a small leather coin pouch, tired, dirty clothes, faint smile, candle light, shelves with papers, from side"), "tired and dirty, he weighs a small pouch of coins at a counter", repetir=20),
 momento("k_pocao1", "The red bottle", "pocao", _acao("standing, drinking, (holding a small glass bottle of red potion to his lips:1.3), closed eyes, blood on cheek, sweat, upper body, profile, dark forest, night"), "he drinks a red potion in the dark", neg="upside down, lying, spill, splash, wine glass, tongue", repetir=15),
 momento("k_pocao2", "Rust and mint", "pocao", "1boy, solo, hand focus, brown glove holding a (small round glass bottle:1.2), glowing red liquid, cork, blood on glove, dark blurry background, close-up", "a gloved hand holds a small bottle of glowing red liquid", repetir=15),
 momento("k_curado1", "The healer's table", "curado", "no humans, wooden table, clean linen bandages, bowl of water with blood, needle and thread, dried herbs hanging, small bottles, candle light, warm light, close-up", "a healer's table with bandages, needle and thread, and a bowl of red water", repetir=10),
 momento("k_curado2", "Stitched", "curado", _acao("sitting on a wooden stool, arm in a sling, bandaged forehead, tired, relieved, dried herbs hanging from the ceiling, small bottles on shelves, warm candle light"), "he sits on a stool with his arm in a sling, herbs hanging above him", repetir=10),
 momento("k_roubado1", "The strings are cut", "roubado", "no humans, (empty leather coin pouch:1.2) with cut strings lying on wet cobblestones, single copper coin, puddle, medieval alley, night, rain, close-up", "an empty purse with cut strings lies on wet cobblestones"),
 momento("k_roubado2", "Gone", "roubado", _acao("looking down at his empty belt, hand on hip, shocked, open mouth, medieval market street, blurry crowd in background, day"), "he finds his belt empty in the middle of a market street"),
)

# ---------------------------------------------------------------- Bichos pequenos (os que ele caça por skill, e os que só passam)
def miudo(gid, titulo, chaves, pedido, legenda, evita=(), requer=(), neg=""):
    return (gid, "cena", titulo, chaves, list(requer), f"no humans, animal focus, {pedido}", {"grupo": gid, "repetir": 25, "evento": True, "leve": True, "legenda": legenda, **({"evita": list(evita)} if evita else {}), **({"neg": neg} if neg else {})})
_ENORME = GRANDE + ["giant", "dire", "queen", "broodmother", "horned"]
_n(NOVAS_PERTO,
 miudo("n_aranha", "A small spider", ["spider", "spiders"], "(spider:1.4), arthropod, eight legs, small garden spider in the center of a round (spider web:1.3), dew drops, ferns, forest, morning light, close-up", "a small spider sits in its web between the ferns", _ENORME, PEQUENO, neg="beetle, ladybug, shell, egg"),
 miudo("n_sapo", "Frog", ["frog", "frogs", "toad", "toads"], "green frog sitting on a mossy stone, wet skin, stream, close-up, forest, blurry background", "a frog sits on a wet stone by the stream", _ENORME),
 miudo("n_lagarto", "Lizard", ["lizard", "lizards", "gecko", "salamander", "newt"], "small brown lizard on a sunlit rock, close-up, grass, blurry background", "a small lizard warms itself on a rock", _ENORME),
 miudo("n_rato", "Field mouse", ["mouse", "mice", "vole", "shrew"], "small brown mouse between roots and dry leaves, whiskers, close-up, forest floor, blurry background", "a field mouse freezes between the roots", _ENORME),
 miudo("n_cobra", "Snake", ["snake", "snakes", "adder"], "snake coiled on dry leaves, tongue out, scales, close-up, forest floor, looking at viewer", "a snake lies coiled in the dry leaves", _ENORME),
 miudo("n_mariposa", "Moths", ["moth", "moths"], "moth, bug, (pale brown moth with two open patterned wings sitting on a wooden table:1.4), furry body, antennae, candle beside it, night, dark background, from above", "moths circle a light in the dark", _ENORME + ["dream", "paper"], neg="paper lantern, lantern, butterfly"),
 miudo("n_minhoca", "Under the log", ["worm", "worms", "earthworm", "earthworms", "grub", "grubs"], "(earthworm:1.4), pink earthworms and fat white grubs curling on dark wet soil, dead leaves, rotten wood, macro, close-up, from above", "grubs and worms curl in the wet earth under a rotten log", _ENORME, neg="water, river, scenery, snake"),
 miudo("n_morcego", "Bats", ["bats"], "small bats hanging from a cave ceiling, some of them flying, dark cave, dim light, from below", "bats hang from the cave ceiling", _ENORME + ["blind"]),
 miudo("n_corvo", "Crows", ["crow", "crows", "raven", "ravens"], "black crow on a bare branch, looking at viewer, grey sky, fog, eerie", "a crow watches from a bare branch", _ENORME + ["ash"]),
 miudo("n_lebre", "Hare", ["hare", "hares", "rabbit", "rabbits"], "(rabbit:1.3), brown hare sitting upright, two long ears standing straight up, whiskers, tall grass, meadow, morning light, full body, from side", "a hare sits up in the grass and listens", _ENORME, neg="floppy ears, deer, horns, antlers"),
 miudo("n_peixe", "Trout", ["trout", "carp", "minnow", "minnows"], "two silver trout swimming in a clear shallow stream, pebbles, water ripples, from above", "trout hang in the clear water of the stream", _ENORME),
 miudo("n_vespa", "Wasps", ["wasp", "wasps", "bee", "bees", "bumblebee"], "wasps crawling on a grey paper nest hanging from a branch, insects, close-up, forest, daylight", "wasps crawl over a grey nest on a branch", _ENORME + ["glass"]),
 miudo("n_raposa", "Fox", ["fox", "foxes"], "red fox standing between birch trees, looking at viewer, autumn leaves, dusk", "a fox stops between the trees and looks back", _ENORME + ["dust"]),
 miudo("n_coruja", "Owl", ["owl", "owls"], "owl on a branch, big yellow eyes, night, moon, forest, looking at viewer", "an owl turns its head on a branch in the night", _ENORME),
 miudo("n_cervo", "Deer", ["deer", "doe", "fawn"], "deer drinking from a forest stream, ears up, mist, morning light", "a deer lifts its head from the stream", _ENORME + ["ghost", "carcass", "dead"]),
 miudo("n_caracol", "Snail", ["snail", "snails"], "snail on a wet green leaf, rain drops, close-up, macro, forest", "a snail crosses a wet leaf", _ENORME),
 miudo("n_grilo", "Cricket", ["cricket", "crickets", "grasshopper", "grasshoppers", "cicada"], "(grasshopper:1.3), bug, small brown cricket on a green leaf, long bent hind legs, long thin antennae, full body, from side, night, moonlight, dew, blurry background", "a cricket sings on a blade of grass", _ENORME, neg="frog, cockroach, butterfly, centipede, dragonfly, cropped, giant"),
 miudo("n_ourico", "Hedgehog", ["hedgehog", "hedgehogs", "porcupine"], "(hedgehog:1.3), small brown hedgehog, sharp spines, pointed nose, dry leaves, forest floor, dusk, close-up", "a hedgehog noses through the dry leaves", _ENORME),
 miudo("n_toupeira", "Mole", ["mole", "moles", "badger", "badgers"], "(black fur:1.4), black mouse, round fluffy body, no ears, (long pointed pink snout:1.2), tiny closed eyes, (wide pink front paws with long claws:1.2), whiskers, sitting on a mound of fresh dirt, grass, morning light, from side, close-up", "a mole pushes up out of the fresh earth", _ENORME + ["cheek", "skin"], neg="cow, pig, calf, bear, crab, bird, beak, penguin, white fur, white animal, grey fur, ears, long tail, tail, big eyes, multiple animals, hole"),
 miudo("n_esquilo", "Squirrel", ["squirrel", "squirrels", "chipmunk"], "red squirrel on a mossy branch, bushy tail, holding a nut, ears up, forest, morning light, close-up", "a squirrel stops on a branch with a nut in its paws", _ENORME),
 miudo("n_pardal", "Small birds", ["sparrow", "sparrows", "finch", "thrush", "pigeon", "pigeons", "dove"], "three small brown sparrows on an old wooden fence, feathers fluffed, morning light, close-up, blurry background", "sparrows line up along an old fence", _ENORME + ["sorrow", "grey finch"]),
 miudo("n_doninha", "Weasel", ["weasel", "weasels", "stoat", "ferret", "marten"], "(weasel:1.3), small long brown weasel with a white belly standing on its hind legs between roots, alert, black eyes, forest floor, close-up", "a weasel stands up between the roots and stares", _ENORME, neg="cat, fox, dog"),
)

# ---------------------------------------------------------------- Mais cenas gerais
_n(NOVAS_PERTO,
 _geral("v_ferido", "Binding the wound", "cleaning and bandaging a wound by the fire, blood on the cloth",
        "bloody bandages, strips of white cloth, bowl of red water, needle and thread, small knife, campfire light, blanket, night, close-up, still life"),
 _geral("v_cozinhar", "Meat over the fire", "meat roasting on a stick over a campfire in the forest, cooking a meal",
        "(roasted meat on a stick:1.3), browned meat chunks on skewers over a small campfire, flames, smoke, embers, ring of stones, forest, night, food focus, close-up", neg="raw meat, lava, well"),
 ("v_vigia", "cena", "The night watch", [], [], _acao("sitting beside dying embers, sword across his knees, awake, blankets with sleeping shapes behind the fire, dark forest, night, from behind"),
  {"grupo": "v_vigia", "repetir": 40, "geral": True, "legenda": "sitting awake beside the embers of a campfire in the forest at night, keeping watch while the others sleep"}),
 _geral("v_espreita", "Watching them", "hiding in the forest behind leaves and watching a camp from a distance",
        "view through dark leaves, distant camp with tents and a fire, tiny silhouettes, night, blurry foreground, (leaves in the foreground:1.2), stealth, eerie"),
 ("v_fuga", "cena", "Run", [], [], _acao("(running away:1.2), looking back over his shoulder, scared, dark forest, branches, motion blur, mud, night"),
  {"grupo": "v_fuga", "repetir": 40, "geral": True, "legenda": "running for his life through the forest, something chasing him", "neg": "monster, smile"}),
 _geral("v_neblina", "Fog", "thick fog in the forest, a still shape standing between the trees",
        "(thick white fog:1.3), bare trees, faint dark silhouette standing far away, forest, dawn, eerie, horror"),
 _geral("v_mapa", "The map", "an old map spread on a table, planning the way",
        "old hand-drawn map on a wooden table, (parchment map:1.3), mountains and forest drawn in ink, dagger, candle, compass, close-up, from above"),
 _geral("v_quadro", "Quest board", "a notice board covered with quest sheets, choosing a job",
        "(bulletin board:1.4), wooden board on a wall, many parchment notices pinned with nails, overlapping papers, ink sketches of monsters, tavern, lantern light, front view, straight-on", neg="modern, computer, table, desk, paper lantern"),
 _geral("v_enterro", "Graves", "fresh graves, a burial in the rain",
        "graveyard, (row of fresh graves with simple wooden crosses:1.4), mounds of dark wet earth, shovel stuck in the ground, wilted flowers, bare tree, rain, grey sky", neg="river, lake, fire"),
 _geral("v_neve", "First snow", "snow falling on a silent forest",
        "snow falling, pine forest, footprints in the snow, grey sky, silence, winter, wide shot"),
 _geral("v_pantano", "The bog", "a black swamp with dead trees and mist over the water",
        "dark swamp, black water, dead trees, reeds, mist, small pale lights, dusk, eerie", neg="building, boat"),
 _geral("v_cripta", "Steps going down", "stone stairs going down into a dark crypt",
        "stone stairs descending into darkness, crypt entrance, cobwebs, skulls in wall niches, torch, dust, horror", neg="sky, outdoors"),
 _geral("v_ossos", "Bones", "a heap of old bones and skulls on the ground",
        "pile of human bones and skulls, torn cloth, rusty helmet, cave floor, torchlight, dark, horror"),
 _geral("v_esgoto", "The sewers", "a brick sewer tunnel with dirty water",
        "brick sewer tunnel, dirty green water, rusty grate, rats, lantern light, wet walls, dark, indoors", neg="sky, outdoors, train"),
 _geral("v_biblioteca", "Among the shelves", "tall shelves of old books in a silent library",
        "old library interior, tall wooden bookshelves, ladder, piles of old books, candle, dust in the light, night"),
 _geral("v_salao", "The lord's table", "a feast in a noble hall, long table, candles, rich people",
        "medieval great hall, long banquet table, roast meat, silver plates, many candles, banners, tall windows, night, wide shot"),
 _geral("v_forja", "At the forge", "a glowing blade on the anvil in a hot forge",
        "(glowing orange sword blade on an anvil:1.2), hammer, sparks, forge fire, tongs, dark workshop, close-up"),
 _geral("v_carroca", "On the wagon", "riding on a merchant's wagon along the road",
        "covered wooden wagon pulled by two horses, crates and sacks, dirt road, hills, afternoon light, wide shot", neg="car, truck, modern"),
 _geral("v_penhasco", "The edge", "standing at the edge of a cliff, a long drop below",
        "cliff edge, deep gorge, river far below, wind, fog, birds, rope tied to a rock, from above, vertigo"),
 _geral("v_cachoeira", "The waterfall", "a waterfall falling into a deep pool in the forest",
        "tall waterfall, deep blue pool, wet rocks, ferns, mist, rainbow, forest, daylight"),
 _geral("v_ninho", "Eggs", "a cluster of pale insect eggs in a dark hollow, something moves inside",
        "(cluster of pale glowing insect eggs:1.3), slime, dark hollow, shadows moving inside the eggs, roots, close-up, horror"),
 _geral("v_ritual", "The circle", "a ritual circle drawn in blood with black candles",
        "(ritual circle drawn in blood on a stone floor:1.3), black candles, small bones, dark room, red light, horror, from above"),
 _geral("v_porta", "The locked door", "an old iron-bound door, locked, light under it",
        "old wooden door with iron bands, big lock, light under the door, dark stone corridor, cobwebs, eerie", neg="sky, outdoors"),
 _geral("v_lavar", "Washing it off", "washing blood off the hands in the cold water of a stream",
        "red water in a shallow stream, bloody cloth on a stone, blood swirling in clear water, pebbles, close-up",
        requer=("wash", "washes", "washing", "rinse", "rinses", "rinsing", "scrub", "scrubs", "scrubbing")),
)

# ---------------------------------------------------------------- Mais lutas com o que mais aparece (o bicho vem para cima de você)
# Mira e Sela juntas. Só saem certas com cada uma descrita no próprio parêntese, começando pela cor do cabelo: com "woman on the
# left / on the right" as roupas trocam de dona. Aparecem quando as duas estão no mesmo trecho da história.
DUPLA = []
def juntas(gid, pedido, legenda):
    return (gid, "cena", "Mira and Sela", ["Mira"], ["Sela"], "2girls, adult women, mature female, "
            "(redhead woman with long dark red hair in a single braid, grey-green eyes, thin scar across eyebrow, worn brown leather armor, dark green short cloak:1.1), "
            "(black-haired woman with short black hair, bob cut, grey eyes, small hoop earrings, white long sleeve shirt, brown leather corset vest, leather shoulder pauldron:1.1), " + pedido,
            {"grupo": "dupla", "repetir": 20, "regiao": [], "legenda": legenda, "neg": "3girls, 1boy, twins, same hair color"})
_n(DUPLA,
 juntas("dupla_1", "walking side by side on a forest road, morning light, looking at each other, cowboy shot", "two women walk side by side on a forest road in the morning"),
 juntas("dupla_2", "sitting side by side by a campfire, talking, small smiles, night, forest, cowboy shot", "two women talk beside a campfire at night"),
 juntas("dupla_3", "back to back, holding weapons, determined, surrounded, forest, dusk, dynamic angle, cowboy shot", "two women fight back to back in the forest"),
 juntas("dupla_4", "sitting at a tavern table, laughing, mugs of ale, warm light, upper body", "two women laugh over mugs of ale at a tavern table"),
 juntas("dupla_5", "leaning over a map on a wooden table, planning, serious, candlelight, night, upper body", "two women plan a route over a map by candlelight"),
 juntas("dupla_6", "facing each other, arguing, annoyed, arms crossed, forest camp, daylight, cowboy shot", "two women argue face to face in the camp"),
 juntas("dupla_7", "sheltering together under a rock overhang, heavy rain, wet hair, tired, forest, evening, cowboy shot", "two women shelter from the rain under a rock"),
)

def fera(gid, titulo, chaves, pedido, legenda, neg="", regiao="", grupo=""):
    """Bicho sozinho, visto pelos seus olhos: sai melhor do que com o Canela na cena, porque nada dele passa para o monstro."""
    if "skinny goblin" in pedido or "small goblins" in pedido: neg = ", ".join(filter(None, [neg, "orc, giant, muscular goblin"]))   # goblin é baixo e magro
    gente = re.search(r"\b(?:[1-6](?:boys?|girls?|other)|people|travelers|servants|goblins|pirates|soldiers)\b", pedido)   # com gente na cena, "no humans" briga com o resto
    if not neg and not gente: neg = "monster girl, cute, chibi, ball, sphere"
    return (gid, "batalha", titulo, chaves, LUTA, pedido if gente else f"no humans, {pedido}",
            {"grupo": grupo or gid.rstrip("0123456789"), "repetir": 6, "legenda": legenda, **({"neg": neg} if neg else {}), **({"regiao": regiao.split()} if regiao else {})})
def rival(gid, titulo, chaves, pedido, legenda, neg="", regiao="", grupo=""):
    """Gente (ou quase) que ele enfrenta, também vista pelos seus olhos."""
    g = fera(gid, titulo, chaves, "", legenda, neg, regiao, grupo); return (*g[:5], pedido, g[6])
def com_ref(linha, ref, peso):
    """A mesma criatura de outra imagem: o IP-Adapter copia o jeito dela."""
    return (*linha[:6], {**linha[6], "ref": ref, "peso": peso})
def com_bau(linha):
    """Só com um baú na cena: "the mimic" no meio da floresta é a criatura que imita vozes, e não o baú com dentes."""
    return (*linha[:4], ["chest", "chests", "coffer", "lid", "strongbox", "trunk lid", "hinges"], *linha[5:])
# da sua história: lugares e criaturas que apareceram jogando
_n(NOVAS_PERTO,
 ("c_miracamp", "cena", "Mira's camp", ["Mira's camp", "Mira's Camp", "Mira's hidden camp", "Mira Thornwood's camp", "Mira's lean-to"], [],
  "no humans, scenery, medieval fantasy, deep forest, wide shot, (primitive shelter:1.3), (slanted roof made of long branches, sticks and leaves:1.4) leaning against a big old tree trunk, open front, brown blanket on the ground under it, small campfire on the grass, few small stones around the fire, one small backpack, ferns, dusk, warm firelight",
  {"grupo": "c_miracamp", "repetir": 40, "legenda": "a makeshift lean-to against a large oak tree in a small forest clearing, a small fire in a stone ring", "neg": "tent, house, building, cabin, arch, stone wall, bricks, fireplace, oven, door, window, cave, smoke"}),
 fera("x_crawler", "Bark-Skinned Crawler", ["Bark-Skinned Crawler", "bark-skinned crawler", "bark-skinned crawlers"],
  "(small wooden monster:1.3), crawling on all fours, skin of cracked tree bark, (no eyes:1.3), eyeless twisted face, (wide open mouth full of needle teeth:1.2), long thin arms, claws, coming out of dark bushes, forest floor, dead leaves, dusk, horror, creepy",
  "a small eyeless creature with skin like cracked bark, long spindly arms and a wide mouth of needle teeth comes out of the bushes", neg="1girl, 1boy, human, hair, clothes, cute, flower, tree house", regiao="greywater"),
)
_n(NOVAS_PERTO,
 fera("b_goblin4", "Knife in the dark", GOB, "goblin, short skinny goblin, green skin, pointy ears, big yellow eyes, open mouth, sharp teeth, leaping at viewer, holding a rusty knife, pov, incoming attack, dark forest, night, motion blur, horror", "a goblin leaps out of the dark with a rusty knife", grupo="goblin"),
 fera("b_goblin5", "Goblin archers", GOB, "(ugly old goblin:1.4), goblins, green wrinkled skin, bald, long pointy ears, big crooked nose, yellow eyes, sharp teeth, ragged leather clothes, drawing a short bow, arrow aimed at viewer, standing on a fallen log, from below, forest, dusk", "goblin archers aim their crude bows from a fallen log", neg="1girl, female, cute, hair, hair ornament, chibi, fairy, elf, human, child, orc, giant, muscular", grupo="goblin"),
 fera("b_goblin6", "They come running", GOB, "many small goblins running toward viewer, green skin, pointy ears, torches, clubs, screaming, dark forest, night, wide shot, horror", "a pack of goblins comes running between the trees with torches", grupo="goblin"),
 fera("b_wolf3", "The lunge", ["wolf", "wolves", "dire wolf"], "(huge grey wolf lunging at viewer:1.2), open jaws, sharp teeth, saliva, claws, pov, incoming attack, forest, night, moonlight, motion blur", "a wolf lunges with open jaws", grupo="wolf"),
 fera("b_spider3", "From above", ["spider", "spiders"], "(giant spider hanging from a silk thread above viewer:1.2), eight legs, many eyes, dripping fangs, from below, dark forest canopy, webs, incoming attack, horror", "a giant spider drops on its thread, fangs dripping", grupo="spider"),
 rival("b_bandit3", "Your purse", ["bandit", "bandits", "Red Hounds"], "2boys, male focus, bandits, dark hoods, scarf over mouth, dirty leather armor, one pointing a (short sword:1.2) at viewer, one holding a wooden club, pov, forest road, fallen tree, late afternoon, menacing", "two bandits block the road and point a sword at you", neg="gun, rifle, bow, crossbow", grupo="bandit"),
 fera("b_skel3", "Out of the coffin", ["skeleton", "skeletons"], "skeleton, undead, (skeleton warrior with a skull and bony arms sitting up in an open stone coffin:1.4), holding a rusty sword, blue glowing eye sockets, torn chainmail, crypt, dust, torchlight, horror", "a skeleton climbs out of its coffin, sword in hand", grupo="skeleton"),
 fera("b_slime2", "What it ate", ["slime", "slimes"], "(huge translucent green slime:1.3), bones and a dissolving sword inside its body, filling a stone corridor, dungeon, torchlight, wet floor, horror", "a huge slime fills the corridor, bones floating inside it", grupo="slime"),
 # os que ainda não tinham imagem nenhuma e vivem por perto
 fera("b_gobcaca1", "Goblin hunters", ["goblin hunter", "goblin hunters", "goblin kidnapper", "goblin kidnappers"], "goblin, monster, (short skinny goblin with a green face, long pointy ears and yellow eyes:1.3), brown cloak, holding a blowpipe, net on his back, crouching on a thick branch, looking at viewer, from below, forest, night, moonlight, horror", "a hooded goblin hunter crouches on a branch with a blowpipe and a net"),
 fera("b_urso1", "Cave bear", ["cave bear", "cave bears", "black bear", "brown bear", "a bear", "the bear"], "(huge brown bear standing on two legs:1.2), roaring, open mouth, sharp teeth, claws, saliva, from below, cave entrance, forest, dusk, incoming attack", "a huge bear rears up and roars", neg="cute, clothes"),
 rival("b_capanga1", "Cutthroats", ["cutthroat", "cutthroats", "thug", "thugs", "footpad", "footpads", "mugger", "muggers"], "3boys, male focus, thugs, hoods, scarves over mouth, holding knives, blocking a narrow alley, looking at viewer, from below, medieval city, night, single lantern, wet cobblestone", "three men with knives block the alley"),
 rival("b_guarda1", "The guard", ["town guard", "town guards", "guardsman", "guardsmen", "watchmen", "city watch", "city guards"], "3boys, male focus, (human men:1.2), medieval town guards, stern faces, stubble, kettle helmets, padded armor, chainmail, holding spears, pointing spears at viewer, pov, torches, street, night", "town guards level their spears and shout orders", neg="mask, skull, skeleton, monster, glowing eyes, covered face"),
 com_bau(fera("b_mimico1", "Mimic", ["mimic", "mimics"], "mimic, (wooden treasure chest with sharp teeth:1.3), long purple tongue, eyes in the dark inside, gold coins, dungeon, torchlight, incoming attack, horror", "the treasure chest opens and it is full of teeth")),
 fera("b_bugbear1", "Bugbear", ["bugbear", "bugbears"], "(bugbear:1.2), furry monster, (snarling goblin face:1.3), long pointy ears, yellow eyes, fangs, shaggy brown fur, broad shoulders, holding a spiked wooden club, looking at viewer, upper body, front view, dark forest, night, horror", "a huge shaggy bugbear looms out of the dark with a club", neg="headless, faceless, hat, helmet, bear, 1girl, cute"),
 rival("b_merc1", "Mercenaries", ["mercenary", "mercenaries", "sellsword", "sellswords"], "2boys, male focus, veteran mercenaries, steel breastplates, scars, stubble, greatsword, battle axe, walking toward viewer, muddy road, overcast, from below", "two scarred mercenaries walk forward with drawn weapons"),
 rival("b_escravista1", "Slavers", ["slaver", "slavers", "slave catcher", "slave catchers"], "2boys, male focus, manhunters, long leather coats, wide-brimmed hats, holding a net, holding a club, cruel smile, wooden cart with iron bars behind them, road, dusk, looking at viewer", "slave catchers spread a net, their barred cart waiting behind them"),
 rival("b_lutador1", "Pit fighter", ["pit fighter", "pit fighters", "gladiator", "gladiators"], "1boy, male focus, topless male, huge muscular man, bald, scars, leather bracers, spiked gauntlet, shouting, sand arena, crowd in background, torches, from below, looking at viewer", "a huge scarred pit fighter roars in the arena"),
)

# ---------------------------------------------------------------- 25/12: onde a trilha das crianças passa
_n(NOVAS_PERTO,
 ("c_lenha", "cena", "The logging site", ["logging site", "logging camp", "lumber camp", "loggers' camp", "logging road", "sawmill", "field of stumps"], [],
  "no humans, scenery, medieval fantasy, abandoned logging camp in a dark forest, (tree stumps:1.2), stacked logs, axe left in a stump, empty wooden cart, torn canvas shelter, night, moonlight, thick fog, eerie, wide shot",
  {"grupo": "c_lenha", "repetir": 30, "regiao": ["greywater"], "legenda": "an abandoned logging camp at night, a sagging hut and logs left where they fell", "neg": "person, people, modern, truck, chainsaw"}),
 ("c_nevoa", "cena", "Fog on the trail", [], [],   # outra névoa, no mesmo grupo da v_neblina: nunca saem as duas juntas
  "no humans, scenery, medieval fantasy, narrow forest path at night, (thick white fog between black trees:1.3), roots across the path, faint lantern light far ahead, moonlight, ominous, wide shot",
  {"grupo": "v_neblina", "repetir": 40, "geral": True, "regiao": ["greywater"], "legenda": "a narrow path disappears into the fog between black trees", "neg": "person, people, modern, street lamp"}),
)

# ---------------------------------------------------------------- 25/12: lugares dos que vieram antes (SPOILER: mundo/regioes/antigos.py)
def lugar_deles(gid, titulo, chaves, pedido, legenda, regiao, neg="person, people, modern"):
    return (gid, "cena", titulo, chaves, [], f"no humans, scenery, medieval fantasy, {pedido}, wide shot", {"grupo": gid, "repetir": 30, "regiao": regiao.split(), "legenda": legenda, "neg": neg})
_n(NOVAS_LONGE,
 lugar_deles("c_estatua", "Larger than the chapel", ["statue of the Good Knight", "Good Knight's statue", "bronze knight", "Hallard's statue"], "small poor village, (huge bronze statue of a knight on a horse:1.3), fresh flowers at its base, many wooden grave markers behind it, overcast", "a huge bronze knight stands over a poor village, with fresh graves behind it", "estradas valecrest"),
 lugar_deles("c_giz", "On the door", ["numbers in chalk", "chalk numbers", "numbers on the door", "two numbers"], "old wooden farmhouse door, (white chalk tally marks on the door:1.2), lantern burning beside it, dusk, empty farmyard, calm animals, horror \\(theme\\)", "a farmhouse door with chalk marks on it; nobody answers", "estradas"),
 lugar_deles("c_janela", "The Lit Window", ["Lit Window"], "low timber inn alone on a grass plain at night, (one bright lamp in the window:1.3), dark shapes of mist waiting in the yard, stars, lonely, eerie", "a lonely inn with one lamp in the window; something waits in the yard", "estradas"),
 lugar_deles("c_valsa", "The wedding in the glade", ["Merrow Glen", "wedding in the glade", "wedding music"], "forest glade at night, long wedding table, paper lanterns in the trees, (candles in huge mounds of melted wax:1.3), old upright piano, flowers, magical, melancholic", "an empty wedding table in a glade, the candle wax a foot deep", "greenveil"),
 lugar_deles("c_tenda", "The long tent", ["long tent", "Low Cairn"], "long grey canvas tent on a slope of black gravel, mountain village, warm light inside the tent, horses standing in the rain, mist, dwarven mountain in background, melancholic", "a long tent glows on a black slope while horses stand in the rain", "khar_durim"),
 lugar_deles("c_pedra", "The stone at the gate", ["kneeling stone", "gate of Upright", "Upright"], "gate of a mud brick town on the steppe, (flat stone with two worn hollows in front of the gate:1.2), long queue of footprints in the dust, sunrise", "a worn stone lies before the gate of a mud brick town", "steppes"),
 lugar_deles("c_gramado", "The only green lawn", ["green lawn", "Stroud's Lodge", "hunting lodge"], "stone hunting lodge on a sea cliff, (perfect bright green lawn:1.3), black sea, dark red sky, table with wine glasses, hats hanging on the wall, uncanny", "a perfect green lawn before a lodge above the black sea", "nocturne"),
)

# ---------------------------------------------------------------- 24/12: o bosque prateado, os que caçam pelo som, e fundos novos
_MORTO = ["decaying", "dying", "dead", "rotting", "withering", "withered", "blackened", "black", "ruined", "fading", "silent", "burned", "burnt"]
_IMITA = ["slit", "clay", "needle-thin", "needle-fingers", "faceless", "eyeless", "ichor", "silver leaves", "silver trees", "no eyes", "no face", "sightless"]
_SOMBRIO = "eerie, horror"
_n(NOVAS_PERTO,
 # lugares com nome próprio. "fundo": o nome em qualquer parte do lugar já põe a imagem no fundo da tela
 ("c_prata", "cena", "The Silver Grove", ["Silver Grove", "silver grove", "grove of silver trees"], [],
  "no humans, scenery, medieval fantasy, grove of white birch trees, (shining silver leaves:1.3), branches meeting overhead like a tunnel, (large flat grey stone altar in the middle:1.2), carpet of fallen needles, night, moonlight, thin mist, mystical, eerie, wide shot",
  {"grupo": "c_prata", "repetir": 40, "fundo": True, "regiao": ["greywater"], "legenda": "a grove of silver-barked trees at night, branches forming a tunnel, a flat stone like an altar in the center", "neg": "building, house, temple, columns, person"}),
 ("c_prata2", "cena", "The grove is dying", [f"Silver Grove, {x}" for x in _MORTO] + [f"{x} Silver Grove" for x in _MORTO] + ["Silver Grove is dying"], [],
  "no humans, scenery, medieval fantasy, dying grove of pale white trees, (black shriveled leaves:1.3) falling like ash, white bark peeling off in strips, (cracked flat stone altar in the middle:1.2), black slime dripping from the stone, faint sickly green light on the ground, night, mist, eerie, horror, wide shot",
  {"grupo": "c_prata2", "repetir": 40, "fundo": True, "regiao": ["greywater"], "legenda": "the silver grove is dying at night, leaves turning black and falling, bark peeling away", "neg": "building, house, temple, columns, person"}),
 ("c_torres", "cena", "The bone-grove", ["Bone-Grove", "Bone Grove", "bone-grove", "bone grove", "Bone Towers", "bone towers", "bone tower", "bone-white grove", "bone-white tree clearing", "bone-white trees"], [],
  "no humans, scenery, medieval fantasy, clearing with dead bone-white trees, (tall towers made of stacked bones and animal skulls:1.3), antlers, small bones hanging from the branches on strings, night, moonlight, low mist, dark forest around, ominous, horror, wide shot",
  {"grupo": "c_torres", "repetir": 40, "fundo": True, "regiao": ["greywater"], "legenda": "a clearing of bone-white trees at night with towers of stacked bones", "neg": "building, house, castle, person"}),
 # criaturas e gente
 ("x_argila", "batalha", "The voice in the grove", ["vertical slit", "needle-thin fingers", "needle-fingers", "needle-like fingers", "grey clay", "mimic", "mimics", "Mimic"], _IMITA,
  "1other, solo, monster, (faceless:1.3), (grey wet clay skin:1.3), bony emaciated body, (one glowing vertical slit splitting its head:1.3), (abnormally long arms:1.2), long needle claws, hunched, crouching on a flat stone slab, reaching toward viewer, black slime dripping, white birch trees, falling leaves, night, moonlight, horror \\(theme\\)",
  {"grupo": "x_argila", "repetir": 6, "regiao": ["greywater"], "legenda": "a tall grey eyeless creature like wet clay with a glowing vertical slit stands on the flat stone and speaks in stolen voices", "neg": "1girl, hair, long hair, veil, cloak, robe, dress, clothes, armor, weapon, water, cute, eyes, breasts"}),
 com_ref(fera("x_silt", "Silt-Stalker", ["Silt-Stalker", "Silt-Stalkers", "silt-stalker", "silt-stalkers", "Silt Stalker", "silt stalker"],
  "monster, (thin grey creature crawling out of river mud on long arms:1.3), wet clay skin, smooth head with one glowing vertical slit, (long needle fingers:1.2), half of its body still under the mud, reaching toward viewer, mud splash, reeds, riverbank, night, moonlight, horror \\(theme\\)",
  "a grey faceless creature bursts out of the river mud, needle claws spread", neg="1girl, hair, long hair, veil, cloak, robe, clothes, eyes, red eyes, glowing eyes, horns, spear, cute, breasts", regiao="greywater"), "x_argila", 0.45),
 com_ref(fera("x_crawler2", "They heard you", ["crawlers", "Crawlers", "eyeless creatures", "eyeless things"],
  "(pack of many small wooden monsters:1.4), several creatures, skin of cracked tree bark, (no eyes:1.2), wide mouths full of needle teeth, long thin arms and claws, crawling on all fours down the trunks of several trees and over the ground toward viewer, dark forest, night, moonlight, horror \\(theme\\), wide shot",
  "a pack of eyeless creatures with bark skin crawls down the trees from every side", neg="1girl, 1boy, human, hair, clothes, cute, goblin", regiao="greywater", grupo="x_crawler"), "x_crawler", 0.4),
 fera("b_besouroluz", "Lights with legs", ["Bioluminescent Beetle", "Bioluminescent Beetles", "bioluminescent beetle", "bioluminescent beetles", "bioluminescent insects", "glowing beetles", "glowing insects"],
  "animal focus, beetle, bug, (many small beetles with glowing green bodies and six legs:1.4), antennae, crawling over tree roots, glowing green mushrooms, dark forest floor, night, bioluminescence", "a swarm of small glowing green beetles scuttles over the roots", neg="human, person, monster girl, cute, chibi, clothes, ball, sphere, orb, egg, blob, jewelry, giant, gem"),
 ("r_lanterna", "cena", "The man with the lantern", ["notched axe", "wide-brimmed hat", "broad-brimmed hat", "lantern man", "man with the lantern"], ["lantern", "axe", "hat"],
  "1boy, solo, thin old man, (wide-brimmed hat:1.2), face half in shadow, (glowing yellow cat eyes:1.2), crooked grin, missing tooth, tattered brown leather vest, holding up an old lantern, axe hanging at his belt, standing among ferns, dark forest, night, yellow lantern light, eerie, upper body",
  {"grupo": "r_lanterna", "repetir": 12, "regiao": ["greywater"], "legenda": "a man in a wide-brimmed hat stands in the dark with a lantern, his eyes reflecting the light like a cat's", "neg": "gun, cowboy, modern, cat ears, 1girl"}),
 ("x_alto", "cena", "Too tall, too thin", ["tall figure", "thin figure", "tall shape", "too tall", "too thin"], ["too thin", "unnatural", "whistling", "whistle", "jerky", "bend", "bends", "silhouetted", "hum", "motionless"],
  "1other, solo, (faceless shadow person:1.3), black silhouette, extremely tall and thin, full body, small round head tilted to the side, (very long thin arms hanging down to its knees:1.2), long fingers, standing still on a forest path, twisted bare oak tree on the left side, full moon, backlighting, white mist, dark forest, night, horror \\(theme\\), wide shot",
  {"grupo": "x_alto", "repetir": 12, "regiao": ["greywater"], "legenda": "a figure too tall and too thin stands silhouetted against the moonlight beside a twisted oak", "neg": "1girl, female, long hair, tree person, branches growing from body, cute, dress, hat, weapon, mountain"}),
 ("x_flauta", "cena", "The one who plays", ["bone flute", "bone pipe", "piper", "Piper", "flute"], ["bone", "bones", "grove", "white trees", "carved from"],
  "1other, solo, (hooded figure playing a long flute made of bone:1.3), ragged grey cloak, face hidden in darkness, pale thin fingers, sitting on a heap of bones, bone-white dead trees, night, moonlight, mist, eerie, wide shot",
  {"grupo": "x_flauta", "repetir": 12, "regiao": ["greywater"], "legenda": "a hooded figure plays a flute made of bone among white trees at night", "neg": "1girl, cute, smile, weapon"}),
 # o que está em volta
 _geral("v_corvo", "The messenger", "a dead raven on a flat stone with one silver feather beside it",
        "(crow:1.3), dead black bird lying on its side on a flat stone, closed eyes, limp black wing, blood, one small silver feather, moss, night, moonlight, close-up", neg="flying, standing, open eyes, person, white bird, giant feather"),
 _geral("v_toca", "Small shoes", "a dark den dug under the roots of a giant tree, a pair of small shoes in front of it",
        "close-up of the ground, (a pair of small old leather shoes lying in the mud:1.4), torn piece of blanket, twisted tree roots, dark hole between the roots behind them, dead leaves, night, single ray of moonlight, blurry background, eerie", neg="person, feet, house, building, village, tent, door, high heels, modern, sneakers"),
 _geral("v_grupo", "Single file", "a small group of adventurers walking in single file along a dark trail at night with one lantern",
        "4people, multiple others, from behind, (group of travelers walking in single file on a narrow forest trail:1.3), hooded cloaks, backpacks, bow \\(weapon\\) on back, one carrying a lantern, night, mist, warm lantern light, tall dark trees, wide shot", neg="looking at viewer, face, modern clothes, 1girl solo"),
 _geral("v_rio_noite", "The river at night", "a rushing river at night under limestone cliffs, a narrow muddy path along the bank",
        "wide rushing river, white water, (tall pale limestone cliffs:1.2), narrow muddy path along the riverbank, dark forest, night, moonlight on the water, mist, wide shot", neg="building, person, bridge"),
 _geral("v_fungos", "Where the ground glows", "glowing mushrooms along a hidden forest trail at night",
        "narrow trail between huge tree roots, (glowing green mushrooms:1.3), bioluminescence, small floating lights, dense dark forest, night, mist, wide shot", neg="person, house"),
 _geral("v_toras_noite", "The old logging site", "an abandoned logging clearing at night, stumps and rotting logs under the moon",
        "abandoned clearing full of (tree stumps:1.2), stacks of rotting logs, old axe stuck in a stump, broken wooden cart, dark forest around, night, moonlight, low mist, wide shot", neg="person, house, campfire"),
 # só fundos de tela
 _geral("v_mata_noite2", "Old roots", "an ancient forest at night, giant roots and moonbeams", "ancient dark forest, gigantic twisted tree roots, fallen mossy trunk, blue moonbeams, thick mist, few fireflies, night, wide shot", neg="person", so_fundo=True),
 _geral("v_mata_noite3", "Black pines", "a path between black pines at night, a thin moon", "path between tall black pine trees, thorn bushes, low fog, crescent moon behind the branches, cold blue light, night, wide shot", neg="person", so_fundo=True),
 _geral("v_penhasco_noite", "The ledge at night", "a cliff ledge at night above a dark forest and a river, moonlight", "grassy cliff ledge, endless dark forest below, river far below, big moon, stars, clouds, night, wide shot", neg="person, castle, city", so_fundo=True),
 _geral("v_trilha2", "Green light", "a mossy forest trail by day under giant oaks", "forest trail, giant old oak trees, moss covered stones, green light through the leaves, small white flowers, daylight, wide shot", neg="person", so_fundo=True),
 _geral("v_aurora_rio", "Mist on the river", "a river at dawn covered in mist", "calm river at dawn, thick mist over the water, reeds, pine forest, pink and gold sky, sunrise, wide shot", neg="person, building", so_fundo=True),
 _geral("v_toca_dentro", "Below the roots", "inside an earthen burrow with hanging roots and old bones", "inside an underground burrow, tunnel dug in the dirt, roots hanging from the ceiling, old bones on the floor, few small candles, crude wooden beams, low ceiling, darkness, wide shot", neg="person, window, sky, bricks", so_fundo=True),
 _geral("v_gruta", "The still water", "inside a natural cave with an underground pool and faint blue crystals", "inside a large natural cave, stalactites, underground pool, faint blue glowing crystals, wet rocks, darkness, wide shot", neg="person, sky, building", so_fundo=True),
 _geral("v_ruina_noite", "Ruins under the moon", "overgrown ruins at night, broken arches, moonlight", "overgrown stone ruins, broken arches, fallen columns, ivy, fog, night, moonlight, stars, wide shot", neg="person", so_fundo=True),
 _geral("v_estrada_noite", "The road at night", "a muddy road through dark hills at night", "muddy dirt road through dark hills, old wooden fence, bare trees, full moon, drifting clouds, night, wide shot", neg="person, modern, street lamp, car", so_fundo=True),
 _geral("v_portao_noite", "The closed gate", "a wooden palisade and a closed town gate at night, torches", "wooden palisade wall of a small medieval town, (closed wooden gate:1.2), two burning torches beside the gate, wooden watchtower, muddy road, night, stars, wide shot", neg="person, stone castle, modern", so_fundo=True),
 _geral("v_vila_dia", "The street by day", "an empty village street by day, thatched houses", "small medieval village street, timber-framed houses, thatched roofs, muddy street, wooden cart, barrels, chimney smoke, overcast sky, daylight, wide shot", neg="person, modern, street lamp", so_fundo=True),
 _geral("v_fazenda_noite", "One lit window", "a small farmhouse with one lit window at night", "small farmhouse with one lit window, barley field, scarecrow, wooden fence, night, moon, clouds, wide shot", neg="person, modern", so_fundo=True),
 _geral("v_cemiterio", "The old graves", "an old graveyard at night in the fog", "old graveyard, crooked mossy tombstones, rusty iron fence, dead tree, thick fog, small chapel in the background, night, moonlight, wide shot", neg="person", so_fundo=True),
 # as skills de som (Clicker, Echo Call e as que saírem delas)
 poder("p_som1", "Too loud", "som", f"shouting, one hand beside his open mouth, (visible circular sound waves bursting from his mouth:1.3), air ripples, leaves and dust blown away, from side, upper body, {_CORTE}",
       "a piercing burst of sound tears out of his throat", neg="fire, wind magic, microphone, wings"),
 poder("p_som2", "The echo comes back", "som", "kneeling on one knee, one hand on the ground, head up, eyes closed, listening, concentration, (thin glowing blue rings spreading out from him through the darkness:1.3), faint blue outlines of trees and rocks in the dark, black background, from side",
       "he clicks his tongue in the dark and the echo draws the shape of everything around him", ["echo", "echoes", "map", "maps", "shape", "shapes", "outline", "outlines", "returns", "bounce", "bounces", "walls", "darkness", "blind"], neg="fire, sword, weapon, blindfold"),
)

# O monstro glitch, como a história de 24/12 o descreveu: alto e curvado, membros compridos e finos, pelo colado de lama, cabeça de cão deformada,
# sem olhos, boca sem lábios que abre demais, mãos cinza e molhadas. Canta com a voz dos outros, pisca de um lugar para outro e nada o corta.
_CARA = "(deformed eyeless wolf head:1.3), long snout, pale skin stretched tight over the bone"
_FERA = f"monster, (tall hunched bipedal beast:1.3), emaciated, ribs showing, (abnormally long thin arms hanging to the ground:1.2), long grey claws, patches of dirty pale matted fur, dried mud, {_CARA}"
_RISO = "(lipless grin, far too many long teeth:1.2)"
_FALHA = "glitch, chromatic aberration, blurry double outline, muted colors, dark, night, horror \\(theme\\)"
_NAO_FERA = "eyes, glowing eyes, red body, antlers, horns, beak, deer head, giant, multiple monsters, muscular, cute, dog, armor, clothes, weapon, 1girl, hair ornament, text"
# com o Canela de frente na imagem: "eyes" e "clothes" no negativo apagavam o rosto dele
_NAO_FERA_COM_ELE = _NAO_FERA.replace("eyes, glowing eyes, ", "").replace("muscular, ", "").replace("clothes, ", "")
_GL = ["glitched beast", "Glitched Beast", "glitched monster", "glitched creature", "glitched thing", "glitched", "glitch"]
# efeito: a falha de TV aplicada depois (efeito_glitch.py). ref "fera_glitch": a b_glitch1 sem o efeito, para ser sempre o mesmo monstro
_MESMA = {"ref": "fera_glitch", "peso": 0.4}
def glitch(gid, titulo, requer, pedido, legenda, neg="", efeito=(0, 0, 1, 1, .8), **opc):
    return (gid, "batalha", titulo, _GL, list(requer), pedido, {"grupo": "glitch", "repetir": 1, "legenda": legenda, "neg": ", ".join(filter(None, [_NAO_FERA if not pedido.startswith("1boy") else _NAO_FERA_COM_ELE, neg])), "efeito": list(efeito), **opc})
_n(NOVAS_PERTO,
 glitch("b_glitch1", "It is not a wolf", [],
  f"1other, solo, {_FERA}, {_RISO}, standing over a small bloody carcass on the ground, blood dripping from its mouth, bone-white dead trees, single beam of moonlight from above, mist, {_FALHA}, full body",
  "a tall hunched glitched beast with spindly limbs and a deformed hound's snout stands over a half-devoured deer in the moonlight", efeito=(.2, .05, .95, .97, .8, .2, .36, .8)),
 glitch("b_glitch3", "It sings", ["sing", "sings", "singing", "song", "lullaby", "jaw", "jaws", "voice", "voices", "hum", "whisper", "whispering", "mouth", "maw", "grin", "mimicry"],
  f"1other, solo, monster, {_CARA}, (jaw unhinged, mouth hanging open far too wide:1.3), rows of long thin teeth, saliva, dirty pale matted fur, mud, head tilted to the side, face close to viewer, long grey wet fingers beside its mouth, black background, faint moonlight, {_FALHA}, close-up, portrait",
  "the beast's jaw unhinges far too wide and a human voice sings a lullaby out of it", efeito=(0, 0, 1, 1, .7, .08, .9), **_MESMA),
 glitch("b_glitch4", "Ten feet closer", ["flicker", "flickers", "flickering", "appears", "blurs", "blurring", "stutters", "stuttering", "phase", "phases", "closer", "skips", "skipped", "shimmer", "shimmers", "vanishes", "blur"],
  f"1other, {_FERA}, {_RISO}, (several transparent afterimages of the same beast behind it, each one closer to viewer:1.3), reaching toward viewer with a long arm, motion blur, static noise, forest path, dead trees, mist, {_FALHA}, incoming attack, pov",
  "the glitched beast flickers and is suddenly closer without having crossed the space between", **_MESMA),
 glitch("b_glitch5", "Do not turn around", ["behind you", "over your shoulder", "at your back", "back of your neck", "behind your", "breath on"],
  f"1boy, male focus, mature male, (man close to viewer, looking at viewer:1.2), scared, wide eyes, green eyes, beard, sweat, {_CABELO_CURTO}, {_ROUPA}, upper body, open mouth, turning pale, (long grey clawed hand resting on his shoulder from behind:1.3), pitch black darkness behind him, two small white glowing eyes far up in the darkness, dark forest, night, mist, horror \\(theme\\)",
  "something with his own shape is standing right behind him", neg="2boys, romantic, hug, smile, grin, skull, mask, animal ears, monster boy, multiple heads"),
 glitch("b_glitch6", "Steel goes through it", ["blade", "dagger", "arrow", "arrows", "sword", "stab", "stabs", "knife", "steel", "smoke", "thrust", "plunge"],
  _acao(f"(stabbing a tall emaciated beast with a dagger:1.2), the blade passes through its body like smoke, (body of the beast breaking into grey static and smoke around the blade:1.2), {_CARA} grinning down at him, long thin arms, dirty pale matted fur, size difference, from side, dead trees, {_FALHA}"),
  "his dagger sinks into the beast and passes through it as if it were smoke, and it keeps grinning", neg="sword, 2boys"),
 glitch("b_glitch7", "The claw goes through", ["claw", "claws", "clawed", "swipe", "swipes", "slash", "rakes", "ribs", "strikes", "limb"],
  _acao(f"(struck in the chest by the long grey claw of a tall emaciated beast:1.3), thrown backward, screaming in pain, blood spray, torn shirt, {_CARA}, {_RISO}, long thin arm, from side, motion lines, dead trees, {_FALHA}"),
  "the beast's long claw tears through his chest and throws him back", neg="sword, 2boys", efeito=(0, 0, .6, .8, .8, .28, .37, .74)),
 glitch("b_glitch8", "It will not cross", ["river", "water", "water's edge", "bank", "riverbank", "current"],
  f"1other, solo, {_FERA}, {_RISO}, crouching on all fours at the edge of a dark river, staring at viewer from the other bank, half hidden in mist, fragments of its body flickering away, reflection in the water, dead trees, {_FALHA}, wide shot, from afar",
  "the beast paces on the far bank of the river and does not cross, flickering in and out", **_MESMA),
 glitch("b_glitch9", "It finally breaks", ["dies", "dead", "killed", "slain", "collapses", "falls apart", "shatters", "dissolves", "crumbles", "unravels", "core", "stops moving"],
  f"1other, solo, {_FERA}, lying on the ground, (body shattering into floating grey fragments and square shards:1.3), broken jaw, cracked open chest with a small glowing red crystal core inside, black blood, dead leaves, bone-white dead trees, moonlight, {_FALHA}, from above",
  "the glitched beast is dead, its body coming apart into grey fragments around a small glowing core", **_MESMA),
 ("b_glitch2", "batalha", "Dungeon break", ["dungeon break", "dungeon breaks"], ["pour", "pours", "pouring", "monsters", "gate", "swarm", "horde", "spill", "spills", "cracks", "crack"],
  "monster, multiple others, (crowd of goblins and wolves running toward viewer:1.4), open mouths, claws, red eyes, (tall stone archway glowing red behind them:1.1), backlighting, red light, smoke, dark hill, night, horror \\(theme\\), from front",
  {"grupo": "glitch2", "repetir": 8, "legenda": "a dungeon gate cracks open like a face and red light runs out of it like blood", "neg": "1girl, 1boy, cute, armor, dragon, city, house, building, face on building, eyes on building, window"}),
 momento("k_morte_glitch1", "It stands over you", "morte",
  f"1boy, solo, (dead man lying on his back on the moss:1.3), pale skin, closed eyes, deep wound on his chest, blood pool, {_CABELO_CURTO}, {_ROUPA}, (huge thin shadow of a monster with long claws falling over him:1.3), dead white trees, moonlight, from above, {_FALHA}",
  "he lies dead on the moss under the flickering shadow of the glitched beast", ["glitch", "glitched", "glitching", "flickering", "flickers", "static", "stuttering", "stutters"], neg="2boys, hug, eyes on monster, sword, text", efeito=[0, 0, 1, .62, .8]),
 momento("k_morte_glitch2", "The last thing you hear", "morte",
  f"1other, solo, pov, lying on the ground looking up, from below, (emaciated beast leaning over viewer:1.3), {_CARA}, face very close to viewer, {_RISO}, jaw hanging open, saliva, long grey fingers reaching for viewer, dead white branches and moon above, blood on the lens, vignetting, {_FALHA}",
  "from the ground he sees the beast's face lean down over him, still singing", ["glitch", "glitched", "glitching", "flickering", "flickers", "static", "stuttering", "stutters"], neg=_NAO_FERA, efeito=[0, 0, 1, 1, .9], **_MESMA),
)
# ---------------------------------------------------------------- 24/12: bichos venenosos da mata, a Poison Maker e as sedas
_n(NOVAS_PERTO,
 fera("b_aranhinhas", "A thousand little legs", ["spiderling", "spiderlings", "baby spiders", "tiny spiders", "small spiders", "mini spiders"],
  "animal focus, spider, (dozens of small black spiders crawling over an old lantern:1.4), thin white webs, dead leaves, forest floor, dim light, from above, creepy", "dozens of tiny spiders swarm over the forest floor", neg="ball, sphere, orb, egg, berry, giant spider, monster girl, human, cute"),
 fera("b_tecela", "The palace of webs", ["weaver spider", "weaver spiders", "orb weaver", "orb weavers"],
  "animal focus, spider, (giant garden spider with eight long striped legs:1.4), fangs, many eyes, golden abdomen, full body, clinging to a huge round spider web between two trees, silk threads, dew drops, dark forest, sunbeams, eerie", "a big weaver spider waits in the middle of a palace of webs", neg="human, person, monster girl, cute, chibi, clothes, ball, sphere, orb, egg, blob, jewelry, ornament, water"),
 fera("b_vibora", "Marsh viper", ["marsh viper", "marsh vipers", "pit viper", "pit vipers", "red adder"],
  "animal focus, snake, (huge dark green viper striking at viewer:1.3), open mouth, long fangs dripping with venom, coiled body, scales, red eyes, reeds, black water, mist, incoming attack", "a marsh viper strikes with dripping fangs", neg="human, cute, lamia, monster girl, dragon, horns"),
 fera("b_sapo", "Dream toad", ["dream toad", "dream toads", "dream toad king"],
  "animal focus, (frog:1.3), fat old frog, warty purple skin with yellow spots, half-closed eyes, sitting on a mossy stone, yellow smoke around it, strange flowers, forest at dusk, dreamlike, eerie", "a fat toad breathes out a yellow haze that makes the forest swirl", neg="human, person, monster girl, cute, chibi, clothes, ball, sphere, orb, egg, blob, jewelry, frog girl, hat, mushroom, mushroom hat, toad \\(mario\\), mario \\(series\\)"),
 fera("b_viuva", "One red dot", ["little widow", "little widows", "winter widow", "winter widows", "red-dot spider"],
  "animal focus, spider, (black widow spider with eight long thin shiny legs:1.4), red hourglass mark on its abdomen, hanging upside down on a messy web, full body, rotten log, dark forest, single ray of light, eerie", "a black widow with a red mark waits in its web under a log", neg="human, person, monster girl, cute, chibi, clothes, ball, sphere, orb, egg, blob, jewelry, gem"),
 poder("p_veneno3", "Poison maker", "veneno", "(three floating drops of different glowing liquids swirling above his open palm, green, purple and pale blue:1.3), thin colored smoke, looking at them with a slight smile, dark background, from side, upper body",
       "he mixes different venoms above his palm, each with its own color", ["mix", "mixes", "mixing", "brew", "brews", "dose", "drops", "blend", "colors", "new venom", "antidote", "mist", "cloud", "thicker", "stronger"], neg="fire, potion bottle, wings, multiple arms"),
 poder("p_teia3", "Silk cloth", "teia", "sitting by a campfire, looking down at his hands, (holding a long white silk cloth in both hands:1.3), shining white threads between his fingers, calm, night, warm light, forest, upper body, from front",
       "he weaves fine white cloth out of his own silk", ["cloth", "weave", "weaves", "weaving", "fabric", "shawl", "ribbon", "spin", "spins", "spinning", "sew", "bandage", "hammock"], neg="spider, needle, sword, weapon, sleeping, closed eyes, crossed arms"),
 poder("p_teia4", "Through the canopy", "teia", "(swinging through a forest on a long white silk rope:1.3), midair, one hand gripping the rope, legs bent, giant trees, sunbeams, leaves flying, motion lines, dynamic angle, from below",
       "he swings from tree to tree on a line of silk", ["trees", "tree", "branch", "branches", "canopy", "trunk", "trunks", "treetops"], neg="spider, bridge, spider-man, mask, bodysuit"),
 poder("p_teia5", "Venom silk", "teia", f"arms apart, (glowing green threads stretched between his two hands:1.3), string, spider silk, green drops falling, serious, closed mouth, front view, upper body, {_CORTE}",
       "the silk between his hands drips with green venom", ["venom", "venomous", "poison", "poisoned", "poisonous", "toxin", "drips", "dripping"], neg="spider, bow, weapon, green skin, green beard, glowing mouth, smile, grin, red string, white hair, grey hair"),
)
# ---------------------------------------------------------------- 24/12: o resto dos bichos que dão veneno, seda e regeneração
_BICHO = "human, person, monster girl, cute, chibi, clothes"
_n(NOVAS_PERTO,
 fera("b_bolha", "Do not touch", ["blister beetle", "blister beetles"],
  "animal focus, beetle, bug, (long red and black beetle with six legs and antennae:1.4), full body, from side, standing on a big green leaf, orange liquid dripping from its legs, smoke rising from the leaf, forest, dim light", "a red and black beetle sweats something that burns the leaf under it", neg="human, person, monster girl, cute, chibi, clothes, ball, sphere, orb, egg, blob, jewelry, ladybug, spider, vehicle"),
 fera("b_escorpiao", "The tail first", ["vinegar scorpion", "vinegar scorpions", "bark scorpion", "bark scorpions", "scorpion", "scorpions"],
  "animal focus, (scorpion:1.3), arthropod, dark brown scorpion on tree bark, two pincers, one curved tail with a stinger, green drop on the stinger, forest, blurry background, from side", "a scorpion the color of bark raises a dripping tail", neg="human, person, monster girl, cute, chibi, clothes, ball, sphere, orb, egg, blob, jewelry, multiple tails, extra tail, dinosaur, dragon, monster, crab, spider"),
 fera("b_salamandra", "Frost on a leaf", ["rime newt", "rime newts"],
  "animal focus, (salamander:1.3), pale blue newt, smooth wet skin, black eyes, lying on green moss covered with white frost, looking at viewer, cold mist, dark forest, blurry background, close-up", "a pale newt sits in a ring of frozen moss", neg="human, person, monster girl, cute, chibi, clothes, ball, sphere, orb, egg, blob, jewelry, frog, dragon, wings, feathers, crystal, ice block, spikes, multiple tails, extra tail"),
 fera("b_sanguessuga", "It was already on you", ["red leech", "red leeches", "leech", "leeches"],
  "animal focus, (worm:1.3), three long dark red leeches on a wet black root, segmented shiny bodies, small round mouths with teeth, swamp water, reeds, dim light, close-up, horror \\(theme\\)", "red leeches rise in the black water toward something warm", neg="human, person, monster girl, cute, chibi, clothes, ball, sphere, orb, egg, blob, jewelry, snake, tentacles, shell, whale, cave, waterfall"),
 fera("b_vespa", "One needle", ["needle wasp", "needle wasps", "wasp", "wasps"],
  "(black and yellow wasp with a very long needle stinger:1.3), flying toward viewer, blurred wings, drop of venom on the stinger, more wasps behind it, forest, sunbeams, macro, incoming attack", "a wasp comes straight at you behind a stinger as long as a needle", neg=_BICHO + ", bee, fairy"),
 fera("b_musgo", "The leg grows back", ["moss newt", "moss newts"],
  "animal focus, (salamander:1.3), green newt with moss and tiny mushrooms growing on its back, short legs, short tail, lying on a wet mossy stone, looking at viewer, stream, ferns, forest floor, green light, close-up", "a mossy newt sits still while a new leg grows on it", neg="human, person, monster girl, cute, chibi, clothes, ball, sphere, orb, egg, blob, jewelry, frog, long tail, multiple tails, extra tail, curled tail, spikes, dinosaur, snake"),
 fera("b_lagarta", "Silk by the yard", ["silk caterpillar", "silk caterpillars"],
  "animal focus, caterpillar, bug, (big fat white caterpillar with many small legs and a round head:1.4), black eyes, crawling on a tree branch, white silk thread coming from its mouth, small cocoons hanging behind it, full body, from side, forest, soft light", "a fat white caterpillar spins shining thread from branch to branch", neg="human, person, monster girl, cute, chibi, clothes, ball, sphere, orb, egg, blob, jewelry, snail, shell, cloth, spiral, dress"),
 fera("b_calafrio", "Steps behind you", ["shiver moth", "shiver moths"],
  "animal focus, moth, bug, (five big grey moths with wide open wings flying toward viewer:1.4), fuzzy bodies, feathery antennae, eyespots on the wings, grey dust, one dead tree, night, fog, dark forest, full moon, eerie, horror \\(theme\\)", "grey moths turn around a dead tree and their dust falls like ash", neg="human, person, monster girl, cute, chibi, clothes, ball, sphere, orb, egg, blob, jewelry, butterfly, fairy"),
 fera("b_rinoceronte", "The old horn", ["rhinoceros beetle", "rhino beetle", "old beetle"],
      "animal focus, (rhinoceros beetle:1.3), beetle, bug, insect, kabutomushi, one long forked horn, smooth glossy black shell, six thin legs, antennae, on a fallen log, ancient forest, dusk light, from side",
      "an old rhinoceros beetle, black and scarred, lowers its long horn", neg="human, person, monster girl, cute, chibi, clothes, ball, sphere, orb, egg, blob, jewelry, mammal, hooves, elephant, dragon, spikes, armor, monster, thick legs"),
 fera("b_formiga", "The red carpet", ["fury ant", "fury ants"],
  "animal focus, ant, bug, (three giant red ants with six legs and big mandibles:1.4), red eyes, antennae, marching toward viewer, many ants behind them, forest floor, tree roots, dead leaves, from low angle, menacing", "a carpet of red ants pours over the roots toward you", neg="human, person, monster girl, cute, chibi, clothes, ball, sphere, orb, egg, blob, jewelry, spider, petals, gem"),
 fera("b_abelha", "Lullaby", ["lullaby bee", "lullaby bees"],
  "bee, bug, (many golden bees flying around a big beehive hanging from a branch:1.4), honey, honeycomb, transparent wings, golden pollen in the air, a bear sleeping on the ground below, warm sunbeams, forest, peaceful, dreamlike", "golden bees hum around their hive, and a bear sleeps under it", neg="human, person, monster girl, cute, chibi, clothes, ball, sphere, orb, egg, blob, jewelry, winnie the pooh"),
 fera("b_caracol", "No birdsong", ["hush snail", "hush snails"],
  "animal focus, (snail:1.2), pale snail on a mossy stone, dark spiral shell, two eyestalks, head raised, wet slime trail, fog, dim forest, blurry background, close-up, from side, eerie", "pale snails cross a wet stone, and the birds above them make no sound", neg="human, person, monster girl, cute, chibi, clothes, ball, sphere, orb, egg, blob, jewelry, two heads, tail, multiple shells, water"),
 fera("b_mosca", "Loose tongues", ["gossip fly", "gossip flies"],
  "animal focus, fly, bug, (big shiny green flies with red eyes and transparent wings:1.4), sitting on the rim of a spilled wooden cup, red wine on a wooden table, candle light, tavern interior", "green flies land around spilled wine while two friends start shouting", neg="human, person, monster girl, cute, chibi, clothes, ball, sphere, orb, egg, blob, jewelry, modern, bee, glass"),
 fera("b_carrapato", "Swollen blue", ["mana tick", "mana ticks"],
  "animal focus, bug, (big black tick with eight short legs and a swollen glowing blue abdomen:1.4), full body, crawling on a stone with carved runes, more ticks behind it, dark ruin, from above, creepy", "ticks swollen with blue light cling to an old carved stone", neg="human, person, monster girl, cute, chibi, clothes, ball, sphere, orb, egg, blob, jewelry, gem, spider web, robot"),
 fera("b_louva", "It steps back to watch", ["red-eyed mantis", "red-eyed mantises", "giant mantis", "mantis"],
  "animal focus, (praying mantis:1.3), bug, giant green insect, triangular head, big red eyes, two folded spiked forelegs, long thin body, standing on a dead branch, dark forest, moonlight, from below, menacing", "a giant mantis with red eyes raises its forelegs in the moonlight", neg="human, person, monster girl, cute, chibi, clothes, ball, sphere, orb, egg, blob, jewelry, weapon, scythe, holding weapon, armor, leaf, plant, robot, spider"),
 fera("b_mariposa", "Big as a cloak", ["pale moth", "pale moths", "moth king"],
  "moth, bug, animal focus, (giant white moth:1.3), fuzzy white body, feathery antennae, black eyes, eyespots on its open wings, front view, night, dark forest, fog, glowing dust, eerie", "a pale moth as big as a cloak opens its wings in the fog", neg="human, person, monster girl, cute, chibi, clothes, ball, sphere, orb, egg, blob, jewelry, bird, feathers, feathered wings, beak, dove, owl, butterfly, fairy"),
 fera("b_musaranho", "A heart that never slows", ["fever shrew", "fever shrews", "shrew", "shrews"],
  "animal focus, (mouse \\(animal\\):1.2), small brown furry shrew, long pointed snout, tiny ears, red eyes, open mouth, sharp red teeth, angry, whiskers, white steam around it, dead leaves, forest floor, close-up", "a tiny steaming shrew bares its red fangs among the dead leaves", neg="human, person, monster girl, cute, chibi, clothes, ball, sphere, orb, egg, blob, jewelry, reptile, lizard, bird, beak, scales, plush, rabbit, multiple animals"),
 fera("b_lebre", "Three sides at once", ["quickblood hare", "quickblood hares"],
  "animal focus, (rabbit:1.2), lean grey hare running toward viewer, long ears, red eyes, open mouth, full body, dirt flying, burned grass, bushes, night, forest edge, motion blur", "a red-eyed hare comes at you faster than an animal should", neg="human, person, monster girl, cute, chibi, clothes, ball, sphere, orb, egg, blob, jewelry, blade, sword, horns, antlers, ribbon, deer, bunny girl, plush, airplane, aircraft, vehicle, bird"),
)
# ---- as skills da mente e as criaturas de onde elas vêm (24/12). Receita dos bichos: a etiqueta primeiro, corpo inteiro, quantas patas; nada de "macro"
_CORPO = _BICHO + ", ball, sphere, orb, egg, blob, jewelry"
_n(NOVAS_PERTO,
 poder("p_mente1", "Something listens back", "mente", "touching the side of his head with two fingers, eyes closed, concentration, (pale violet rings of light spreading from his forehead:1.3), hair lifted by the energy, dark background, from side, upper body",
       "he closes his eyes and reaches for the minds around him", ["mind", "minds", "thought", "thoughts", "feel", "sense", "listen", "reach", "presence", "lie", "lying"], neg="fire, sword, weapon, crown, horns, text"),
 poder("p_mente2", "The pulse", "mente", f"outstretched arm, open palm toward viewer, glowing violet eyes, (violet shockwave distorting the air in front of his hand:1.3), stones and dust thrown away, from front, upper body, {_CORTE}",
       "a wave with no sound leaves him and everything in front of him staggers", ["pulse", "wave", "blood", "nose", "skull", "staggers", "drops", "pain", "head", "brain", "scream"], neg="fire, sword, weapon, wings, magic circle"),
 poder("p_mente3", "Strings", "mente", "from behind, one hand raised, (thin glowing violet threads going from his fingers to dark silhouettes of people standing still:1.3), empty street, night, fog, eerie, wide shot",
       "threads nobody else can see go from his fingers to people who stand still and wait", ["obey", "obeys", "kneel", "kneels", "will", "order", "orders", "control", "puppet", "blank", "empty", "stops", "waits"], neg="fire, spider web, puppet, doll, sword, multiple heads"),
 poder("p_mente4", "What is not there", "mente", "standing in a misty forest, (faint transparent ghostly afterimages of himself on both sides:1.2), violet mist, calm face, looking at viewer, night, cowboy shot",
       "there are three of him in the mist and only one casts a shadow", ["illusion", "phantom", "copies", "false", "ghost", "vanish", "flicker", "shape", "shapes", "three"], neg="fire, sword, weapon, crowd, fight"),
 fera("b_tentilhao", "It sings what you feel", ["sorrow finch", "sorrow finches"],
  "animal focus, bird, (three small dark blue finches sitting on a thin branch:1.4), open beaks, singing, feathers, tail, full body, rain drops, misty forest, soft grey light, melancholy", "small blue birds sing the mood of whoever stands under the tree", neg=_CORPO + ", crow, owl"),
 fera("b_piolho", "Somebody repeats you", ["thought louse", "thought lice"],
  "animal focus, bug, (pale translucent insect with six thin legs and two antennae crawling on dark hair:1.4), round eyes, full body, from above, dim light, eerie", "a pale insect sits in the hair and whispers", neg=_CORPO + ", spider, face"),
 fera("b_corca", "It ran before you decided", ["flinch deer"],
  "animal focus, deer, (slender brown deer leaping away:1.3), looking back at viewer, wide eyes, ears up, four legs, hooves, full body, forest clearing, morning mist, motion blur", "a deer leaps away before anybody has moved", neg=_CORPO + ", antlers, horns"),
 fera("b_vendado", "It flies around minds", ["blindfold bat", "blindfold bats"],
  "animal focus, bat \\(animal\\), (big black bat with spread wings and no eyes flying toward viewer:1.4), smooth face without eyes, open mouth, fangs, full body, dark forest, night, moonlight, horror \\(theme\\)", "a bat without eyes swerves around you and hits the tree", neg=_CORPO + ", vampire, glowing eyes"),
 fera("b_pega", "Leave the ring on the sill", ["liar's magpie", "liar's magpies"],
  "animal focus, bird, magpie, (black and white magpie holding a gold ring in its beak:1.4), long tail, full body, perched on a wooden window sill, thatched village behind it, evening light", "a magpie holds a gold ring and looks at you as if you had offered it", neg=_CORPO + ", crow, pigeon"),
 fera("b_saporubro", "One croak", ["migraine toad", "migraine toads"],
  "animal focus, (frog:1.3), dark red frog, warty skin, big inflated throat, sitting on a log in a swamp, looking at viewer, purple mist, reeds, dusk, eerie, from side", "a red toad fills its throat and every nose nearby bleeds", neg=_CORPO + ", frog girl, hat, mushroom, mushroom hat, toad \\(mario\\), mario \\(series\\)"),
 fera("b_corujao", "Do not look", ["lantern owl", "lantern owls"],
  "animal focus, owl, bird, (large grey owl with huge glowing orange eyes:1.4), spiral pattern in its eyes, looking at viewer, talons, full body, perched on a dead branch, night, dark forest, fog, eerie", "an owl turns its eyes slowly in opposite directions", neg=_CORPO + ", hat"),
 fera("b_lebres", "Forty heads turn", ["whisper hare", "whisper hares"],
  "animal focus, (rabbit, too many rabbits:1.3), crowd of grey rabbits sitting in tall grass, all staring at viewer, ears up, field at dusk, fog, eerie, wide shot", "forty hares turn their heads at the same moment", neg=_CORPO + ", solo, bunny girl, plush, white rabbit"),
 fera("b_miragem", "Your own footprints, ahead", ["mirage fox", "mirage foxes"],
  "animal focus, (fox, white fox:1.2), three silver foxes standing in a row in the snow, the two foxes behind are transparent and ghostly, glowing pale eyes, bushy tails, birch forest, mist, night", "a silver fox stands where three of it stand", neg=_CORPO + ", glass, ice, crystal, black fur, fox girl, nine tails, multiple tails, kitsune"),
 fera("b_nervo", "The water felt like knives", ["nerve eel", "nerve eels"],
  "animal focus, (moray eel:1.3), fish, long black eel lifting its head out of dark water, open mouth, small sharp teeth, purple glowing stripes on its skin, reeds, swamp, night, menacing", "a black eel touches once and the water starts to hurt", neg=_CORPO + ", ring, circle, wheel, snake, dragon, tentacles, multiple heads"),
 fera("b_diabrete", "It likes a quarrel", ["gloom imp", "gloom imps"],
  "monster, demon, (small old wrinkled grey demon with bat wings and a wide grin sitting on a wooden beam:1.4), pointed ears, long fingers, full body, tavern ceiling, two dark silhouettes arguing below, candle light, from below", "a grey thing with bat wings listens to two friends quarrel and smiles", neg=_CORPO + ", child, girl, boy, elf"),
)
_n(NOVAS_LONGE,
 fera("b_moeda", "Look at the coin", ["hedge hypnotist", "street hypnotist"],
  "1boy, old man, male focus, grey beard, patched hooded cloak, (swinging a gold coin on a string toward viewer:1.4), glowing eyes, thin smile, roadside, dusk, campfire behind him, upper body", "a man in a patched cloak swings a coin and speaks very softly", neg="1girl, young, crown, armor, multiple arms"),
 fera("b_eguanoite", "What the sleepers see", ["night mare", "night mares", "nightmare horse"],
  "animal focus, horse, (black skeletal horse with a pale burning mane:1.4), glowing white eyes, four legs, hooves, full body, standing over people sleeping around a dying campfire, night, fog, horror \\(theme\\)", "a black horse stands over a sleeping camp and the sleepers scream without waking", neg="cute, rider, saddle, unicorn, horn, wings"),
 fera("b_marionete", "It walks a few steps too long", ["puppeteer cap", "puppeteer caps", "puppet cap"],
  "monster, wolf, (undead wolf standing upright on two legs with pale mushrooms growing from its head and neck:1.4), empty white eyes, white threads, full body, dark cave, glowing spores, horror \\(theme\\)", "a wolf with mushrooms behind its ears walks upright", neg="cute, clothes, armor, werewolf, muscular, girl"),
 fera("b_confessor", "One question at a time", ["confessor", "confessors", "truth-finder", "truth-finders"],
  "1boy, male focus, adult man, bald, thin face, white and gold priest robe, (gold blindfold covering his eyes:1.3), hands folded, two armored guards behind him, stone hall, candles, looking at viewer, upper body, menacing", "a blindfolded priest asks one question and waits", neg="1girl, young, smile, wings, crown"),
 fera("b_esfinge", "It knew before it asked", ["veiled sphinx", "veiled sphinxes", "sphinx"],
  "monster, (giant winged lion with a golden veil over its face lying on broken columns:1.4), paws, folded wings, tail, full body, desert ruins, sunset, small travelers sitting in a circle below", "a winged lion with a veiled face waits among broken columns", neg="human, person, breasts, monster girl, cute, chibi"),
 fera("b_devorador", "It opens a mind like a letter", ["thought-eater", "thought-eaters", "thought eater", "thought eaters"],
  "monster, 1other, (tall thin creature in a dark noble robe with a smooth pale head without a face:1.4), very long pale fingers holding a thread of violet light, candle lit study, bowed servants standing in a row behind it, eerie, horror \\(theme\\)", "a faceless thing in a noble robe draws a thread of light out of the air while its servants smile", neg="cute, 1girl, eyes, mouth, tentacles, octopus, hair"),
 fera("b_semcoroa", "Everybody kneels", ["crownless king", "crownless kings"],
  "monster, ghost, (giant transparent blue ghost of an old king sitting on a stone throne:1.4), empty glowing eyes, long beard, ragged royal cloak, rows of kneeling people seen from behind, ruined throne room, cold light, wide shot", "a dead king without a crown looks down on people who kneel in rows", neg="crown, cute, 1girl, young"),
)
# ---- a sombra (25/12): os que não se deixam ver, e ele usando o que aprendeu com eles. Receita dos bichos: peso só no nome da espécie, sem palavra ambígua
_n(NOVAS_PERTO,
 poder("p_sombra2", "Into the shadow", "sombra", "standing against a stone wall at night, (black shadow rising over his legs and chest like water:1.2), half of his body melting into the dark, calm face, faint green eyes, moonlight, alley, from side, cowboy shot",
       "the shadow of the wall takes him in up to the chest", ["shadow", "shadows", "dark", "melt", "melts", "sink", "wall", "meld"], neg="fire, monster, tentacles, wings, cape"),
 poder("p_sombra3", "Nobody there", "sombra", "standing in heavy rain at night, (transparent, see-through body:1.3), rain drops drawing his outline, wet street, glowing lantern visible through his chest, eerie, cowboy shot",
       "only the rain shows where he is standing", ["invisible", "invisibility", "transparent", "unseen", "outline", "nobody", "through", "rain", "glass"], neg="fire, monster, ghost, skeleton, umbrella"),
 poder("p_sombra4", "From behind", "sombra", "2boys, standing right behind a hooded bandit, gloved hand over the mouth of the bandit, dagger in the other hand, (from behind:1.1), dark forest, night, moonlight, close distance, tense, upper body",
       "a hand closes over a bandit's mouth from behind, and there is a dagger", ["behind", "throat", "back", "backstab", "silent", "silently", "mouth", "blade", "knife", "dagger", "guard", "sentry", "sneak"], neg="romantic, hug, kiss, smile, sword, 1girl"),
 poder("p_sombra5", "Gone", "sombra", f"turning away, (burst of thick black smoke around his body:1.3), only his face and one arm still visible, looking back at viewer, night, ruined courtyard, upper body, {_CORTE}",
       "black smoke bursts and he is already leaving it", ["vanish", "vanishes", "smoke", "gone", "disappear", "disappears", "empty", "escape", "away"], neg="fire, cigarette, monster, wings, explosion"),
 poder("p_sombra6", "Out of another shadow", "sombra", "stepping out of a black shadow on the ground, (one leg and half of his body still inside the pool of darkness:1.2), dagger in hand, moonlit ruins, tall columns, long shadows, wide shot, from front",
       "he climbs out of a shadow that is not his", ["step", "steps", "behind", "shadow", "shadows", "other side", "comes out", "emerge", "cold"], neg="fire, water, monster, tentacles, sword"),
 poder("p_sombra7", "They follow the wrong one", "sombra", f"running to the right, motion blur, (three transparent afterimages of himself trailing behind him:1.2), forest, night, arrows flying, side view, {_CORTE}",
       "he runs, and what is left of him runs the other way", ["afterimage", "afterimages", "image", "images", "decoy", "copy", "wrong", "blur", "false"], neg="fire, crowd, sword, wings"),
 poder("p_sombra8", "No trail", "sombra", "crouching on a muddy forest path, sweeping the ground with a leafy branch, footprints in the mud, looking back over his shoulder, morning fog, ferns, trees, from side, full body",
       "he walks backwards with a branch and the footprints are gone", ["tracks", "track", "footprints", "footprint", "prints", "trail", "trace", "scent", "branch"], neg="fire, weapon, monster, broom"),
 poder("p_sombra9", "Loose", "sombra", "sitting on the floor of a stone cell, cut ropes falling from his wrists, looking down at his free hands, straw, light through a barred window, serious, upper body",
       "the ropes fall from his wrists", ["rope", "ropes", "wrists", "bonds", "free", "shackles", "chain", "chains", "knot", "slip", "loose"], neg="monster, weapon, fire, blood, 1girl"),
 poder("p_sombra10", "The city belongs to him", "sombra", "crouching on the edge of a rooftop at night, looking down at lamplit streets, dark hooded cloak over his shirt, moon behind him, chimneys, city, from side, full body",
       "he crouches on a roof above the lamps and nobody looks up", ["roof", "rooftop", "rooftops", "city", "street", "streets", "window", "night", "lamps", "guards"], neg="fire, monster, sword, wings, modern city, skyscraper"),
 fera("b_arminho", "Not one print", ["trackless stoat", "trackless stoats"],
  "animal focus, (stoat:1.3), weasel, white fur, black tail tip, long slim body, running across clean snow, full body, winter forest, dead hen on the snow, cold light", "a white stoat runs over the snow and leaves no prints", neg=_CORPO + ", fox, cat, multiple tails"),
 fera("b_folha", "A leaf with eyes", ["leaf-tail", "leaf-tails", "leaf-tail gecko", "leaf-tail geckos"],
  "animal focus, (gecko:1.4), small lizard, flat brown body, flat leaf-shaped tail, large round eyes, clinging head down to a mossy tree trunk, brown bark, night, dark forest, macro, close-up, from side", "what looked like a dead leaf on the bark has eyes", neg=_CORPO + ", frog, snake, dinosaur, dragon, horns, spikes, lantern, lamp, multiple tails"),
 fera("b_corujamuda", "The brook has no sound", ["hush owl", "hush owls"],
  "animal focus, (owl:1.3), bird, dark grey owl flying toward viewer, wide silent wings, black eyes, talons, night, forest brook, moonlight, incoming attack", "a grey owl comes down on you and there is no sound at all", neg=_CORPO + ", hat, multiple heads"),
 fera("b_tritinta", "Black drops", ["ink newt", "ink newts"],
  "animal focus, (black newt:1.3), salamander, underwater, swimming in clear water, smooth black skin, four short legs, one long flat tail, (cloud of black ink in the water behind it:1.2), pebbles, full body, from side", "a black newt sits in the cloud it has just made", neg=_CORPO + ", extra legs, multiple tails, frog, snake, dinosaur, fish"),
 fera("b_vidraca", "Clear as a window", ["pane moth", "pane moths", "windowpane moth", "windowpane moths"],
  "animal focus, (butterfly:1.2), bug, insect with completely transparent glass wings, dark thin veins, sitting on a white flower, forest seen through its wings, sunbeams, close-up", "you can read the forest through its wings", neg=_CORPO + ", fairy, bird, feathers"),
 fera("b_doninha", "Through a closed hand", ["slip weasel", "slip weasels"],
  "animal focus, (weasel:1.3), brown and white fur, long thin body squeezing out of a small hole between stones, looking at viewer, open mouth, small teeth, full body, field wall, daylight", "a weasel pours itself out of a hole too small for it", neg=_CORPO + ", fox, cat, snake, multiple tails"),
 fera("b_caoesquecido", "Since when is he with us", ["overlooked dog", "overlooked dogs"],
  "animal focus, (dog:1.2), plain brown dog sitting at the edge of the firelight, looking at viewer, forest at night, campfire, bedrolls, eerie calm, full body", "a brown dog sits by the fire and nobody can say since when", neg=_CORPO + ", collar, multiple dogs, wolf, puppy"),
 fera("b_gaio", "One bird, twice", ["flicker jay", "flicker jays"],
  "animal focus, (two blue jays:1.3), bird, one blue jay perched on a branch in the background, (the other one faded and transparent:1.2), diving in the foreground, wings folded, forest, daylight, from side", "the jay is still on the branch and already at your eyes", neg=_CORPO + ", feathers in hair, multiple heads, extra wings, three birds, flock"),
 fera("b_picanco", "One thorn", ["needle shrike", "needle shrikes", "butcherbird", "butcherbirds"],
  "animal focus, (shrike:1.2), small grey bird with a black mask and hooked beak, perched on a thorn bush, long thorns, overcast sky, dark mood, close-up, looking at viewer", "a small masked bird studies your neck from a thorn bush", neg=_CORPO + ", crow, owl"),
 fera("b_cuco", "It says that it is a wren", ["liar cuckoo", "liar cuckoos"],
  "animal focus, size difference, (one very fat grey baby bird overflowing a tiny nest:1.4), fluffy, wide open red mouth, begging, (one tiny brown wren standing on the rim of the nest:1.1), branch, leaves, green light, close-up", "something far too large sits in the nest and is being fed", neg=_CORPO + ", egg, chicken, owl, same size, twins, three birds"),
 fera("b_graveto", "That tree was not there", ["stick stalker", "stick stalkers"],
  "monster, insect, (giant praying mantis made of grey bark:1.4), long thin body, triangular insect head, compound eyes, two folded forelegs, long antennae, thin bent legs, standing on a forest path, fog, eerie, full body, from front", "one of the dead saplings by the path has knees", neg=_BICHO + ", spider, human face, robot, green, empty forest"),
 fera("b_gatosombra", "The darkest part of the shadow", ["shade cat", "shade cats"],
  "animal focus, (black panther:1.1), small black cat beast made of smoke at the edges, lying in deep shadow under tree roots, two pale yellow eyes, night, forest, moonlight, looking at viewer", "two pale eyes open in the darkest part of the shadow", neg=_CORPO + ", kitten, collar, bell, multiple tails"),
 fera("b_carrasco", "It wears the others", ["hangman bug", "hangman bugs", "assassin bug", "assassin bugs"],
  "monster, (giant assassin bug:1.2), insect, long curved beak, six thin legs, back covered with a heap of dry empty insect shells, cave entrance, dim light, full body, horror \\(theme\\)", "a heap of dry husks has six legs and a needle", neg=_BICHO + ", spider, scorpion, robot"),
 rival("b_cacador", "Behind you since the brook", ["poacher", "poachers"],
  "1boy, male focus, adult man, stubble, brown hood up, patched green cloak, holding a hunting knife in one hand, stepping out from behind a tree, ferns, coil of rope on his shoulder, forest, dusk, cowboy shot, menacing", "a hooded man stands up out of the ferns with a skinning knife in his hand", neg="1girl, elf, pointy ears, smile, handsome, young, sword, bow, stick, multiple weapons"),
 rival("b_facanoturna", "The dark part of the doorway", ["night knife", "night knives"],
  "1boy, male focus, adult man, black hood, black scarf over his mouth, cold eyes, stepping out of a dark doorway, curved knife held low, narrow alley, night, one dead lantern, cowboy shot, menacing", "somebody steps out of the dark part of a doorway with a knife held low", neg="1girl, smile, ninja, katana, sword, young"),
 fera("b_pantera", "It comes out of your own", ["shadow panther", "shadow panthers"],
  "animal focus, (black panther:1.3), large, leaping out of a black shadow on the ground toward viewer, claws, open mouth, fangs, green eyes, campfire light, night forest, incoming attack, motion blur", "a panther leaps out of a shadow on the ground", neg=_CORPO + ", collar, wings, multiple heads"),
 fera("b_invisivel", "The snow draws it", ["unseen stalker", "unseen stalkers"],
  "monster, (large transparent four-legged beast, only its outline visible:1.3), snow falling on its back, glass-like body, footprints in snow, dark pine forest, night, eerie, full body", "falling snow draws the back of something that is not there", neg=_BICHO + ", eyes, ice sculpture, crystal, deer"),
 rival("b_semrosto", "The new footman", ["faceless assassin", "faceless assassins"],
  "1boy, male focus, slim man in a black servant uniform, (smooth blank white mask without holes:1.2), white gloves, holding a silver tray with one glass of red wine, dark palace corridor, candles, upper body, eerie", "the new footman offers you a glass, and nobody could describe him", neg="1girl, eyes, smile, clown, hat, hair ornament"),
 fera("b_meiodia", "Nothing stands there", ["Noon Shadow"],
  "scenery, (huge black human-shaped shadow lying across the grass of a sunny clearing:1.3), nothing casting it, bright midday sun, still trees, circle of dead grass, from above, eerie", "a black shadow lies on the grass at noon, and nothing throws it", neg="person, animal, night, building, cute"),
)
_n(NOVAS_LONGE,
 poder("p_unica1", "It got up without him", "unica", "sitting on a chair in a room with one candle, (his shadow on the wall standing up by itself with one arm raised:1.3), looking at it over his shoulder, dark, eerie, from side",
       "he sits still, and his shadow on the wall stands up", ["shadow", "wall", "stands", "without"], neg="monster, multiple boys, fire, wings"),
 poder("p_unica2", "Pinned", "unica", "crouching, driving a dagger into a black shadow on the cobblestones, (long shadow of another man on the ground:1.1), sunset, street, long shadows, serious, from side, full body",
       "he drives a dagger through a shadow and somebody stops in the middle of a step", ["shadow", "pin", "pinned", "nail", "dagger", "holds"], neg="monster, blood, fire, sword"),
 poder("p_unica3", "The pale one", "unica", "2boys, twins, standing back to back with a pale colorless copy of himself, (the other one completely white and grey:1.2), white hair on the copy, ruins, night, upper body",
       "a colorless copy of him stands at his back", ["twin", "copy", "pale", "double", "himself"], neg="1girl, romantic, hug, monster, smile"),
 rival("b_gatuno", "Someone small, just behind you", ["cutpurse", "cutpurses"],
  "1boy, male focus, adult man, thin, stubble, flat cap, ragged brown coat, throwing a handful of ash toward viewer, coin purse in the other hand, crowded narrow market street, evening, cowboy shot", "a thin man throws ash at your eyes, and your purse is in his other hand", neg="1girl, child, young, smile, sword"),
 fera("b_hospede", "One plate too many", ["grey guest", "grey guests"],
  "monster, ghost, (pale grey faded man sitting at an inn table:1.2), empty plate in front of him, hollow eyes, dust colored clothes, candles, other guests in color looking away, eerie", "a grey man sits among the guests and none of them looks at him", neg="1girl, cute, smile, young"),
 fera("b_lince", "One of them is a second old", ["twin lynx", "twin lynxes"],
  "animal focus, (lynx:1.3), grey spotted fur, ear tufts, leaping toward viewer in the snow, faint transparent copy of the same lynx behind it, pine forest, mountains, incoming attack", "two lynxes leap, and only one of them throws up snow", neg=_CORPO + ", collar, multiple tails, tiger"),
 rival("b_anatomista", "One thin knife, very clean", ["anatomist", "anatomists"],
  "1boy, male focus, adult man, gaunt, grey sideburns, round glasses, long black coat, leather apron, holding a thin scalpel, cart with straw behind him, foggy street, night, lantern, upper body, polite smile, menacing", "a man in an apron looks at your chest the way others look at a clock", neg="1girl, young, sword, blood"),
 fera("b_paciencia", "It has all the time there is", ["Old Patience"],
  "monster, (gigantic pale white blind cave spider crab:1.2), very long thin legs like pillars, no eyes, in a vast dark cavern, small round stones arranged in rows on a flat rock in front of it, tiny lantern light, wide shot, awe", "something as large as a chapel bends over a board of small stones", neg=_BICHO + ", eyes, web, robot, red eyes"),
)
# a ordem desta rodada: o que tem mais chance de aparecer na próxima sessão sai primeiro
_JA = ["b_glitch1", "b_glitch3", "b_glitch7", "k_morte_glitch2",                                                          # o monstro: aparição, canto, golpe, morte
       "x_argila", "c_prata2", "c_prata", "c_torres", "r_lanterna", "x_alto", "x_silt", "x_crawler2", "p_som1", "v_rio_noite", "v_toras_noite", "v_mata_noite2", "v_fungos",
       "v_toca", "b_glitch4", "b_aranhinhas", "p_veneno3", "b_glitch6", "p_teia4", "k_morte_glitch1", "p_som2", "v_mata_noite3", "v_toca_dentro", "x_flauta", "b_tecela", "p_teia5", "v_penhasco_noite",   # o caminho à frente
       "b_glitch5", "b_vespa", "b_musgo", "b_formiga", "b_lagarta", "b_viuva", "b_vibora", "b_glitch9", "b_salamandra", "b_calafrio", "b_escorpiao", "b_musaranho", "b_abelha", "b_bolha", "b_louva", "b_mariposa", "b_sanguessuga", "b_carrapato", "b_caracol", "b_lebre", "b_mosca", "p_teia3", "b_sapo", "v_grupo", "v_aurora_rio", "v_corvo", "b_glitch8", "v_trilha2", "b_besouroluz",
       "v_gruta", "v_ruina_noite", "v_estrada_noite", "v_portao_noite", "p_mente1", "p_mente2", "b_corujao", "b_vendado", "b_saporubro", "b_miragem", "p_mente3", "b_tentilhao", "b_glitch2", "v_vila_dia", "v_cemiterio", "v_fazenda_noite"]        # mais longe

# ---------------------------------------------------------------- A volta à cidade (27/12): vender, encomendar, comprar remédio, e depois caçar fogo, gelo e corrupção
PERS.update({
"sabeth": dict(regiao=["greywater"], t="Sabeth Orr, the assayer", k=["Sabeth Orr", "Sabeth"], a="1girl, mature female, 48 years old, fat, broad shoulders, round face, long grey braid, brown eyes, wrinkles, soot on cheek, brown work dress, leather apron, magnifying lens on a neck chain",
    base="holding a small rock up to her eye, squinting, brass scales on the table, ore, glass bottles, wooden shed, daylight, upper body",
    x=[("pouring one drop from a small glass bottle onto a metal plate, thin smoke, concentrating, wooden shed, brass scales, upper body", ["acid", "drop", "test", "tests", "reagent", "oil", "bottle", "vial"]),
       ("pushing silver coins across a wooden table, sly smile, brass scales, small bottles, lantern light, upper body", ["silver", "coins", "price", "pays", "sold", "deal"])]),
"tam": dict(regiao=["greywater"], t="Old Tam, the tanner", k=["Old Tam", "Tam"], a="1boy, old man, elderly, 66 years old, short, thin, wrinkles, bald on top, white side hair, white stubble, cheerful smile, missing tooth, stained brown apron, rolled up sleeves",
    base="standing in front of stretched animal hides on wooden frames, riverbank, daylight, upper body",
    x=[("measuring a piece of brown leather on a table with a knotted cord, workshop, hides hanging, daylight, upper body", ["measure", "measures", "leather", "lining", "cut", "cuts", "armor", "stitch"])]),
})
_n(NOVAS_PERTO,
 # o que ele encomendou, comprou ou vendeu: quem decide é a ficha
 momento("k_encomenda1", "The fire stays lit", "encomenda", "no humans, scenery, indoors, dark blacksmith forge at night, (small glowing orange blade lying on an anvil:1.3), hammer, tongs, coals, sparks in the air, closed wooden door, smoke", "a small blade glows on the anvil in a forge that should be closed at this hour", neg="sword, long blade, window light, modern", repetir=10),
 momento("k_encomenda2", "He forgot to eat", "encomenda", "no humans, still life, wooden workbench, (old ink drawing of a dagger on yellow parchment:1.3), black curved fang beside it, small metal ingots, untouched bowl of soup, candle, dark workshop, from above", "an old drawing of a dagger is spread on the bench beside a black fang and a bowl of cold soup", neg="text, sword, hands", repetir=10),
 momento("k_arma1", "Worthy of a name", "arma", "no humans, still life, (dagger with a curved black fang blade:1.4), single weapon, thin green groove along the blade, dark leather grip, steel guard, lying on grey cloth on an anvil, embers, dark forge, close-up, from above", "a dagger with a black fang for a blade lies on a cloth on the anvil", neg="sword, multiple weapons, hand, gold, jewel", repetir=6),
 momento("k_arma2", "The weight of it", "arma", _acao("holding a dagger in front of his face, (black curved dagger:1.3), looking at it, orange firelight on his face, dark forge, embers, upper body"), "he turns a new dagger in the light of the forge", neg="sword, multiple weapons, katana, helmet", repetir=6),
 momento("k_armadura1", "It does not make a sound", "armadura", "no humans, still life, (light brown leather armor vest on a wooden stand:1.4), white silk lining, straps, buckles, rivets, tanner workshop, hides hanging, daylight, close-up", "a light leather armor lined with white silk hangs on a stand", neg="metal armor, plate armor, helmet, body, mannequin head", repetir=6),
 momento("k_armadura2", "Tighten that one", "armadura", "1boy, solo, male focus, mature male, black hair, short hair, beard, facial hair, thick eyebrows, green eyes, scar across eye, toned male, white shirt, (fitted dark brown leather armor vest:1.3), brown gloves, tightening a strap on his chest, looking down, workshop, daylight, upper body", "he tightens the last strap of his new leather armor", neg="metal armor, plate armor, pauldrons, helmet, cape", repetir=6),
 momento("k_facas1", "Six, and all of them straight", "facas", "no humans, still life, (six small steel throwing knives in a row on a leather belt:1.4), plain, balanced, wooden counter, daylight, close-up, from above", "six throwing knives lie in a row on a leather belt", neg="sword, scissors, fork, spoon, hand, blood", repetir=6),
 momento("k_remedio1", "It stings first", "remedio", "1boy, solo, white shirt, sleeves rolled up, hand focus, (rubbing white salve on his forearm:1.3), small open clay jar beside him, red scratch on the skin, wooden table, candle light, close-up", "he rubs salve into a wound on his forearm", neg="extra arms, extra hands, blood, monster", repetir=10),
 momento("k_remedio2", "Down in one", "remedio", _acao("sitting on a fallen log, drinking, (holding a small green glass bottle to his lips:1.3), closed eyes, grimace, sweat, forest, morning light, upper body"), "he drinks a small green bottle in one go and pulls a face", neg="wine glass, spill, red potion, lying", repetir=10),
 momento("k_seda1", "Where are the worms?", "vendaseda", "no humans, still life, (folded white silk cloth on a wooden counter:1.4), shining fabric, small stack of silver coins, brass scale, warm candle light, close-up", "folded white silk shines on a counter beside a stack of silver", neg="person, hands, bed, pillow", repetir=10),
 momento("k_seda2", "Hold it to the light", "vendaseda", _acao("standing at a market stall, (holding up a long white silk cloth with both hands:1.3), sunlight shining through the fabric, medieval village street, blurry people, upper body"), "he holds a length of white silk up to the light at a market stall", neg="wedding dress, veil on head, curtain, 1girl", repetir=10),
 momento("k_frasco1", "Clean work", "vendafrasco", "no humans, still life, (row of small corked glass bottles with green, amber and blue liquid:1.4), wooden table, brass scales, silver coins, chunks of ore, wooden shed, daylight, close-up", "a row of small bottles stands between a pair of scales and some silver", neg="person, hands, wine bottle, label, text", repetir=10),
 momento("k_trofeu1", "The room goes quiet", "vendatrofeu", "no humans, still life, (large pale spider spinneret organ wrapped in dark cloth:1.2), white silk threads coming out of it, wooden guild counter, heap of silver coins, open ledger, quill, lantern light, close-up", "a pale thing that still leaks silk lies on the guild counter beside a heap of silver", neg="person, live spider, egg, food, text", repetir=10),
 # a oficina de rua
 poder("p_teia6", "Made to measure", "teia", "sitting at a wooden table in a small inn room, (sewing a long white silk gown:1.2), white cloth spread over the table, looking down, calm, window, daylight, from side, upper body",
       "he sews a white silk gown at a table by the window", ["gown", "veil", "apron", "shirt", "sew", "sews", "hem", "seam", "bowstring", "spool", "inn", "table"], neg="1girl, wearing dress, wedding, spider, needle in hand up close"),
 so_isto(poder("p_veneno4", "Four bottles before noon", "veneno", "", "small bottles of green and amber liquid cool beside a mortar", ["bottle", "bottles", "vial", "vials", "salve", "reagent", "oil", "cork", "corks", "mortar", "jar", "brew", "antidote"], neg="person, hands, laboratory, modern, label, text"),
       "no humans, still life, (small corked glass bottles with green and amber liquid:1.3), stone mortar and pestle, dried herbs, small copper pot over a tiny flame, thin steam, wooden table, window light, close-up"),
 poder("p_mente5", "It was his own idea", "mente", "leaning on a wooden counter, faint confident smile, (one thin violet thread of light rising from his fingertips:1.3), violet glint in his eyes, warm workshop light, blurry background, upper body",
       "he leans on the counter and a thread of violet light leaves his fingers", ["idea", "price", "investment", "smith", "forge", "coins", "deal", "Bran", "merchant", "counter", "shop"], neg="2boys, monster, night, fog, weapon"),
 ("x_facas", "cena", "It crosses the clearing", ["throwing knife", "throwing knives"], ["throw", "throws", "leaves your hand", "flick", "spin", "spins", "sinks", "buries", "hits", "misses"], _acao(f"throwing a small knife, (small steel knife flying toward viewer:1.3), outstretched arm, focused, foreshortening, forest, {_CORTE}"),
  {"grupo": "x_facas", "repetir": 8, "legenda": "he throws a small knife and it flies straight", "neg": "sword, multiple weapons, bow, extra arms, dagger in both hands"}),
 # as skills que ele vai buscar
 poder("p_fogo4", "Searing edge", "fogo", f"swinging a dagger, (dagger blade glowing red hot:1.3), trail of embers behind the blade, orange light on his face, from side, upper body, {_CORTE}",
       "the edge of his dagger glows like iron from the coals", ["edge", "blade", "dagger", "glows", "steel", "sear", "sears", "searing", "cauterize", "stump"], neg="sword, multiple weapons, burning clothes"),
 poder("p_gelo2", "Ice spear", "gelo", f"throwing, outstretched arm, (long sharp spear of clear ice flying from his hand:1.4), cold mist, ice shards, blue light, from side, {_CORTE}",
       "a spear of ice leaves his hand", ["spear", "spears", "shard", "shards", "lance", "pins", "throw", "hurl", "shatters"], neg="metal spear, sword, wooden spear, fire"),
 poder("p_gelo3", "Winter in his mouth", "gelo", "exhaling, (wide cone of white frost and snow from his mouth:1.3), frozen grass, ice on the branches, pale blue light, dark forest, from side, upper body",
       "he breathes out and the grass in front of him turns white", ["breathe out", "you exhale", "from your mouth", "from your lungs", "frost breath"], neg="fire, smoke, cigarette, smoking, beard ice"),
 poder("p_raio2", "From one to the next", "raio", f"outstretched arm, (branching blue lightning leaping from his hand to several dark silhouettes:1.3), electricity, bright flash, night, from behind, {_CORTE}",
       "lightning jumps from his hand and from one body to the next", ["jumps to", "leaps to", "chain lightning", "from one to", "the second", "the next one"], neg="sword, sun, fire"),
 poder("p_vento1", "Nobody sees what did it", "vento", f"slashing the air with an empty open hand, (curved pale blade of wind:1.3), leaves cut in half, grass bending, shirt blown by the wind, from side, {_CORTE}",
       "he cuts the air with an open hand and leaves fall in halves", neg="sword, weapon, fire, wings"),
 poder("p_pedra1", "The ground stands up", "pedra", f"on one knee, palm pressed on the ground, (row of sharp stone spikes bursting out of the earth:1.3), dust, cracked ground, dirt flying, from side, full body, {_CORTE}",
       "he puts his palm on the ground and a row of stone teeth comes up", neg="crystal, ice, sword, building"),
 poder("p_sangue2", "The scratch opens", "sangue", f"clenched raised fist, (red droplets hanging in the air around his fist:1.3), red light, grim, dark background, front view, upper body, {_CORTE}",
       "he closes his fist and red drops hang still in the air", ["burst", "bursts", "opens", "answers", "drops", "wound", "scratch"], neg="fire, gem, rose, petals, injury on face"),
 poder("p_corrupcao1", "A coin of grey skin", "corrupcao", "reaching out, (dark grey smoke around his open hand:1.3), black veins of shadow on his glove, withered grey leaves falling, dead grass, grim, dark forest, from side, upper body",
       "grey smoke clings to his hand and the leaves around it wither", neg="fire, green, purple, skeleton, multiple hands"),
 poder("p_corrupcao2", "It stays open", "corrupcao", f"throwing, outstretched arm, (jagged black spear made of shadow flying from his hand:1.4), trail of black smoke, dying grass, from side, {_CORTE}",
       "a shard of black rot leaves his hand", ["spear", "shard", "throw", "hurl", "flies", "lance", "bolt"], neg="metal spear, fire, sword, feathers"),
 poder("p_corrupcao3", "A cut that forgot how to close", "corrupcao", f"slashing with a dagger, (dagger trailing black smoke:1.3), black arc in the air, low stance, serious, from side, full body, {_CORTE}",
       "his dagger draws a black line that does not fade", ["cut", "cuts", "blade", "dagger", "edge", "slash", "line", "close"], neg="sword, fire, multiple weapons, katana"),
 poder("p_corrupcao4", "Black flame", "corrupcao", "holding up his open palm, (black fire burning above his palm:1.4), black flames with a thin white outline, dark red embers, shadows on his face, night, upper body",
       "a black fire burns on his palm and gives no warmth", ["flame", "flames", "fire", "burns", "burning"], neg="orange fire, blue fire, purple, candle, lamp"),
 poder("p_regen2", "It grew back", "regen", "looking at his own raised left hand, flexing fingers, (left sleeve torn off at the elbow:1.2), faint green light under the skin of his bare forearm, steam, calm, dark background, upper body",
       "his sleeve ends at the elbow and the arm below it is new", ["grown again", "grows back", "grow back", "grew back", "growing back", "regrow", "regrows", "new fingers", "new hand", "new arm", "stump", "the missing"], neg="missing hand, stump, extra arms, gore, blood, glove on left hand"),
 # os que se refazem
 fera("b_fita", "Both halves", ["ribbon worm", "ribbon worms"], "monster, (long flat red worm:1.4), glossy red ribbon-like body, coiled over wet stones, no legs, no eyes, pale ring mouth, swamp water, reeds, dim green light, full body", "a flat red worm as long as a man crosses the wet stones", neg=_BICHO + ", snake, scales, ribbon bow, gift, tongue, legs"),
 fera("b_remendo", "Click", ["mend hound", "mend hounds"], "monster, animal focus, (large gaunt grey hound:1.3), scars all over its body, patchy fur, front leg bent at a wrong angle, growling, yellow eyes, ruined stone wall, night, moonlight, full body, from front", "a scarred grey hound stands on a leg that is setting itself", neg=_CORPO + ", collar, puppy, extra legs, multiple heads, stitches, zombie"),
 fera("b_crosta", "Armored in old wounds", ["scab bear", "scab bears"], "monster, animal focus, (huge bear covered in thick dark brown scab plates:1.4), cracked crust like bark on its back and shoulders, small eyes, roaring, pine forest, overcast, full body, incoming attack", "a bear armored in its own old wounds comes through the pines", neg=_CORPO + ", metal armor, teddy bear, horns, rock golem, collar"),
 fera("b_cervopele", "The hide on the bush", ["skinless stag", "skinless stags"], "monster, animal focus, (red stag with raw red muscle instead of fur:1.3), large antlers, dark eyes, steam rising from its body, standing on a grey moor, mist, dawn, eerie, full body, from side", "a stag without a hide stands steaming on the moor", neg=_CORPO + ", skeleton, extra legs, multiple heads, cute, fur"),
 fera("b_trollmae", "The rocking chair under the bridge", ["troll matron", "troll matrons", "troll mother"], "monster, 1other, (huge old female troll:1.3), grey-green wrinkled skin, long tusks, tangled grey hair, rags, one arm smaller and paler than the other, sitting under a stone bridge, bones, night, fire, wide shot, looking at viewer", "an old troll sits under the bridge, one arm paler than the other", neg="human, young, beautiful, cute, breasts, nude, 1girl"),
 fera("b_enforcado", "Nine ropes", ["gibbet ogre", "gibbet ogres"], "monster, 1other, giant ogre, (many cut hanging ropes around his thick neck:1.3), crooked neck, grey skin, ragged trousers, holding a huge wooden beam like a club, crossroads, crows, stormy sky, from below, full body, incoming attack", "an ogre with nine cut ropes around its neck swings the beam of a gallows", neg="human, handsome, cute, armor, multiple heads, tie, scarf"),
 # de onde saem os ataques
 fera("b_texugo", "Nails from the forge", ["coal badger", "coal badgers"], "animal focus, (badger:1.4), black and white striped head, (long claws glowing orange like hot iron:1.3), smoke, standing at the mouth of a burrow, scorched earth, dusk, growling, full body", "a badger with claws like hot iron backs into its hole", neg=_CORPO + ", bear, raccoon, fire body, multiple tails"),
 fera("b_fole", "Three breaths, and the reeds are on fire", ["bellows toad", "bellows toads"], "animal focus, monster, (huge fat toad with a swollen throat glowing orange:1.4), warty brown skin, embers leaking from its closed mouth, burning reeds, swamp, evening, full body", "a fat toad swells in the reeds, and its throat glows", neg=_CORPO + ", frog prince, dragon, wings, tongue"),
 fera("b_garca", "Winter around one leg", ["rime heron", "rime herons"], "animal focus, (tall white heron:1.4), bird, long beak, standing on one leg in a pond, (ring of ice around its leg:1.2), floating shards of ice, cold mist, green summer forest, full body, from side", "a heron stands on one leg in water that has frozen around it", neg=_CORPO + ", crane wife, two birds, extra legs, extra wings, snowing"),
 fera("b_lontra", "The slide of ice", ["white otter", "white otters"], "animal focus, (three white otters:1.3), sliding down a riverbank covered in ice, playful, small sharp teeth, frost breath, green forest, stream, daylight, full body", "white otters play on a slide of ice down a green bank", neg=_CORPO + ", weasel, seal, dog, fish, snowman"),
 fera("b_marta", "No cloud anywhere", ["storm marten", "storm martens"], "animal focus, (pine marten:1.3), brown fur standing on end, (blue electric sparks around its body:1.3), leaping between branches toward viewer, treetops, clear sky, incoming attack", "a marten leaps from the treetops with sparks in its fur", neg=_CORPO + ", pikachu, pokemon, squirrel, fox, multiple tails"),
 fera("b_andorinha", "A breath later, the cut", ["razor swift", "razor swifts"], "animal focus, (four dark swifts flying in a line:1.3), birds, long curved wings, thin white slashes of wind behind them, grass cut in halves, open field, bright sky, motion blur, wide shot", "four dark birds pass in a line, and the grass falls after them", neg=_CORPO + ", extra wings, sword, crow, feathers falling"),
 fera("b_toupeirap", "It never comes up", ["boulder mole", "boulder moles"], "scenery, (row of tall sharp stones bursting out of the ground toward viewer:1.4), cracked earth, dirt flying, long mound of fresh soil, forest clearing, daylight, dust, low angle", "a row of stones stands up out of the ground, one after another", neg="person, animal, building, graveyard, tombstone, crystal, ice"),
 fera("b_lanceta", "One small bite", ["lancet bat", "lancet bats"], "animal focus, (dark red bat hanging upside down:1.4), folded wings, one long thin fang, red eyes, large ears, branch, night forest, single drop of blood, moonlight, close-up", "a dark red bat hangs upside down and calls to the blood", neg=_CORPO + ", vampire, extra wings, multiple heads"),
 fera("b_corvocinza", "One dead branch", ["blight crow", "blight crows"], "animal focus, (five grey crows sitting on one dead branch:1.3), pale eyes, black dust falling from their feathers, the rest of the tree green, orchard, overcast, eerie, silent, from below", "five grey crows sit on the one dead branch of a green tree", neg=_CORPO + ", dove, pigeon, extra wings, red eyes"),
 fera("b_driade", "She used to guard a tree", ["withered dryad", "withered dryads"], "monster, plant monster, 1other, (tall thin figure made of dead grey wood and bark:1.4), hollow eyes, branches instead of hair, black sap, roots, ring of grey dead grass, dead orchard, dusk, eerie, full body", "a figure of dead wood stands in a ring of grey grass", neg="1girl, skin, breasts, nude, cute, green leaves, flowers, clothes"),
 fera("b_louvatumulo", "It cuts once", ["grave mantis", "grave mantises"], "monster, insect, (giant black praying mantis:1.4), long scythe forelegs folded in prayer, thin body, old tombstones, dead grass, mist, evening, full body, eerie", "a black mantis prays among the headstones", neg=_BICHO + ", robot, scythe weapon, green, multiple heads"),
 fera("b_santo", "Candles in a room with no door", ["rot saint", "rot saints"], "monster, 1other, undead, (mummified hermit in a rotten grey robe:1.3), both hands raised in blessing, halo of black smoke, hollow eyes, many grey candles, small stone crypt, dim light, horror \\(theme\\), full body", "a dried hermit lifts both hands to bless you", neg="human, young, handsome, 1girl, cute, gold, bright"),
 # os lugares
 ("c_ensaiadora", "cena", "The assayer's lean-to", ["Sabeth Orr"], ["shelf", "shelves", "scales", "lean-to", "bottles", "ore", "salts", "table", "stall"], "no humans, scenery, small wooden shed interior, (brass balance scales on a table:1.3), pieces of ore, crystals, rows of small glass bottles, leather pouches, lens, daylight through the planks", {"neg": "modern, laboratory, clock, text"}),
 ("c_curtume", "cena", "The tannery by the river", ["Old Tam", "tannery"], ["tannery", "hides", "vats", "smell", "stink", "river"], "no humans, scenery, outdoors, medieval tannery on a riverbank, (animal hides stretched on wooden frames:1.3), wooden vats, brown water, small workshop, overcast", {"neg": "modern, live animal, laundry"}),
 ("c_barranco", "cena", "The Scorched Bank", ["Scorched Bank"], [], "no humans, scenery, riverbank of dark burnt clay, (reeds burned black in the shape of fans:1.2), smoke, small burrows glowing faintly orange, marsh, evening", {"neg": "volcano, lava, city, building"}),
 ("c_aguafria", "cena", "Coldwater", ["Coldwater"], [], "no humans, scenery, small round forest pool in summer, (thin ice on the water:1.3), frost on the green ferns around it, cold mist, sunbeams, still", {"neg": "winter, snow covered forest, building, ice castle"}),
 ("c_pinheiros", "cena", "The Split Pines", ["Split Pines"], [], "no humans, scenery, rocky ridge, (tall pine trees split in half by lightning:1.3), black scorched trunks, clear sky, wind, wide view over a forest valley", {"neg": "building, storm, rain, city"}),
 ("c_pomarcinza", "cena", "The Grey Orchard", ["Grey Orchard"], [], "no humans, scenery, abandoned orchard, rows of apple trees, (half of the trees grey and dead:1.3), grey grass, small family graveyard, old farmhouse far away, overcast, eerie", {"neg": "flowers, bright, city, church"}),
)
_CIDADE = ["k_encomenda1", "bran4", "k_arma1", "k_arma2", "bran5", "k_trofeu1", "k_seda1", "k_frasco1", "sabeth", "wren4", "k_armadura1", "k_facas1", "hesper4", "p_mente5", "p_teia6", "p_veneno4", "k_encomenda2", "k_seda2", "k_armadura2", "x_facas",   # na cidade, na ordem em que ele vai passar
           "tam", "k_remedio1", "k_remedio2", "sabeth3", "sabeth2", "tam2", "c_ensaiadora", "c_curtume",
           "c_aguafria", "b_garca", "b_texugo", "b_corvocinza", "c_barranco", "b_fole", "b_remendo", "p_fogo4", "p_gelo2", "p_corrupcao1", "c_pomarcinza", "b_louvatumulo", "b_lontra", "b_marta", "c_pinheiros", "b_andorinha", "b_fita", "b_lanceta", "b_toupeirap", "b_driade", "b_crosta",   # as caçadas em volta
           "p_corrupcao3", "p_corrupcao2", "p_gelo3", "p_raio2", "p_vento1", "p_pedra1", "p_sangue2", "p_corrupcao4", "p_regen2", "b_cervopele", "b_santo", "b_trollmae", "b_enforcado"]
_REFAZER = ["p_veneno1", "p_chifre1", "b_glitch2", "b_graveto", "b_cacador", "b_folha", "b_cuco", "b_gaio", "b_tritinta"]   # 27/12: saíram erradas e foram reescritas

GALERIA += [("c_poca", "cena", "The hidden pool", ["bathing pool", "hidden pool"], [],
  "no humans, scenery, small warm spring pool between big mossy rocks, steam, willow branches, folded cloth and a wooden bucket on a rock, evening light, river in the background")]
NOVAS_PERTO.append("c_poca")

# ---------------------------------------------------------------- Pessoas que ainda não tinham rosto (mundo/regioes/*.py)
# "regiao" só é preciso para quem não tem ficha própria no mundo (o dono de uma estalagem, por exemplo).
PERS.update({
# --- perto ---
"nan": dict(regiao=["greywater"], t="Nan Purcell, village elder", k=["Nan Purcell", "Nan"], a="1girl, old woman, elderly, wrinkled skin, sharp observant eyes, white hair, black headscarf, dark shawl, thin lips",
    base="sitting on a wooden bench in front of a cottage, village street, watermill in background, overcast, upper body", x=[]),
"vintry": dict(regiao=["greywater"], t="Lord Vintry", k=["Vintry"], a="1boy, nobleman, pale skin, thin face, black goatee, slicked back black hair, bored cruel smile, dark red velvet coat, white cravat, rings",
    base="sitting in a wooden theater box, holding opera glasses, torchlight, dark, upper body", x=[]),
# --- os que vieram da mesma noite (SPOILER) ---
"noemi": dict(longe=True, regiao=["valecrest"], t="A maid with a tray", k=["Noemi", "maid with the tray"], a="1girl, mature female, adult woman, 34 years old, latina, tan skin, dark brown hair, neat low bun, tired kind brown eyes, plain grey maid dress, high collar, white apron, long sleeves",
    base="holding a silver tray with one empty cup, palace dining hall, candlelight, blurred guests behind her looking away, looking at viewer, surprised, upper body",
    x=[("standing behind a chair at a long banquet table, everybody else blurred and looking away, single sharp figure, small knife hidden under a tray, dim candlelight, eerie, cowboy shot", ["behind", "chair", "knife", "nobody", "guests", "dinner", "table"])]),
"wanjiru": dict(longe=True, regiao=["steppes"], t="The drummer", k=["Wanjiru"], a="1girl, mature female, tall adult woman, 29 years old, very dark skin, shaved head, bald, strong shoulders, gold earrings, taped fingers, brown leather vest, red sash, wide trousers",
    base="sitting in front of a felt tent, tapping two fingers on a saddle, steppe grass, sunset, tired smile, upper body",
    x=[("playing a huge war drum with both hands, eyes closed, crowd of riders with spears behind her, dust, sunset, dramatic lighting, cowboy shot", ["drum", "drums", "beat", "beats", "rhythm", "riders", "battle", "play", "plays"])]),
"piotr": dict(longe=True, regiao=["greenveil"], t="The Orchardman", k=["Piotr", "Orchardman"], a="1boy, mature male, 47 years old, grey beard, short grey hair, round glasses, gentle eyes, linen shirt, sleeves rolled up, stained gardener apron",
    base="pouring tea at a wooden table in an orchard, green light, strange trees, kind smile, upper body",
    x=[("bandaging the leg of a fox, orchard at dusk, (trees with branches shaped like human hands:1.2), hanging lanterns, calm, unsettling, from side", ["orchard", "graft", "hands", "fox", "tree", "trees", "arm", "wound", "seam"])]),
"vivian": dict(longe=True, regiao=["reach"], t="Lady Seven", k=["Vivian", "Lady Seven"], a="1girl, mature female, adult woman, 36 years old, east asian, sharp eyes, black hair, short bob cut, long sleeve black evening dress, high collar, one black glove, pearl earrings",
    base="sitting at a card table in a gambling hall, holding cards, one glass, red carpet, lanterns, dry smile, upper body",
    x=[("pulling off a black glove, extending her bare hand toward viewer for a handshake, gambling hall, falling glass in the air behind her, broken chandelier light, tense, upper body", ["hand", "shake", "shakes", "glove", "luck", "touch", "touches", "coin"])]),
"davi": dict(longe=True, t="A man with a nosebleed", k=["Davi"], a="1boy, adult man, 31 years old, latino, brown skin, thin face, stubble, messy dark brown hair, tired eyes, dark circles, dried blood under his nose, long worn coat with many pockets",
    base="sitting by a campfire at night, catching a falling tin cup without looking, roadside camp, crooked smile, upper body",
    x=[("stepping aside while a knife flies past his face, motion blur, transparent afterimages of himself, blood running from his nose, roadside inn, night, dramatic lighting, cowboy shot", ["nose", "nosebleed", "blood", "seconds", "again", "sidesteps", "dodges", "before"])]),
# --- os que vieram antes (SPOILER: mundo/regioes/antigos.py) ---
"hallard": dict(longe=True, regiao=["estradas", "valecrest"], t="The Good Knight", k=["Hallard", "Good Knight", "Ser Owain"], a="1boy, mature male, 39 years old, handsome, short fair hair, fair beard, warm smile, blue eyes, (dented silver plate armor:1.1), blue cape",
    base="holding a wooden cup at an outdoor village feast, lanterns, tables, smiling villagers in background, evening, upper body",
    x=[("sitting on a brown horse on top of a hill, looking down at a burning village in the distance, back to the sunset, calm face, wind in his cape, dramatic lighting, wide shot", ["hill", "horse", "Bramble", "rides", "burning", "village", "watching"])]),
"reck": dict(longe=True, regiao=["estradas"], t="A polite young man", k=["Jonah Reck", "Reck"], a="1boy, adult man, 35 years old, thin, very pale skin, neat dark brown hair, clean shaven, empty light grey eyes, plain grey coat, piece of white chalk hanging from a string around his neck",
    base="sitting by a campfire at night, friendly smile, sleeping wagons in background, dark road, upper body",
    x=[("writing on a wooden door with white chalk, seen from behind, looking over his shoulder at viewer, farmhouse, lamp light, night, horror \\(theme\\)", ["chalk", "door", "number", "numbers", "count", "counts", "writes"])]),
"dagny": dict(longe=True, regiao=["estradas"], t="The landlady", k=["Dagny"], a="1girl, old woman, 63 years old, long grey braid, strong arms, kind tired face, blue eyes, flour on her hands, brown wool dress, white apron, sleeves rolled up",
    base="standing behind the counter of a low timber inn, oil lamps, bread on the counter, upper body", x=[]),
"haas": dict(longe=True, regiao=["valecrest", "estradas"], t="Magistrate Haas", k=["Haas"], a="1boy, old man, 71 years old, thin, straight back, short white hair, clean shaven, deep wrinkles, tired grey eyes, old black coat, white collar",
    base="sitting at a wooden table under a big oak tree, open book, jug of water, village square, overcast, serious, upper body", x=[]),
"averill": dict(longe=True, regiao=["valecrest"], t="Lord Averill", k=["Averill"], a="1boy, adult man, nobleman, 26 years old, wavy chestnut hair, pale skin, green eyes, thin charming smile, black velvet coat, white cravat, black gloves",
    base="standing in a portrait gallery, old paintings of noblemen on the wall behind him, candlelight, upper body",
    x=[("bowing on a small private theater stage, red curtain, footlights, (many empty chairs in front:1.1), theatrical pose, eerie, cowboy shot", ["stage", "theatre", "theater", "applause", "voices", "performance", "bow", "bows"])]),
"benno": dict(longe=True, regiao=["saltmere"], t="Uncle Benno", k=["Benno"], a="1boy, mature male, 52 years old, fat, round face, bald, stubble, kind wet eyes, white shirt, sleeves rolled up, stained apron",
    base="behind the counter of a tiny cookshop, stirring a big steaming pot, ladle, hanging onions, warm light, night, upper body", x=[]),
"gil": dict(longe=True, regiao=["saltmere"], t="The baker of the Rookery", k=["Gil"], a="1boy, adult man, 44 years old, thin, brown skin, short curly black hair, tired gentle eyes, burn scars on his forearms, linen shirt, flour, (thick leather gloves:1.2)",
    base="holding a tray of steaming bread, small bakery inside a wooden ship hull, oven glow, shy smile, upper body", x=[]),
"ursula": dict(longe=True, regiao=["lumenhold"], t="The Sunday Sister", k=["Ursula", "Sunday Sister"], a="1girl, mature female, 48 years old, cropped grey hair, square jaw, muscular forearms, confident smile, grey eyes, plain white nun robe without veil, sleeves rolled up",
    base="washhouse interior, steam, white sheets hanging on lines, morning light, wiping her hands with a towel, upper body",
    x=[("standing in front of tall shelves full of (small glass jars with faint colored lights inside:1.3), holding one jar up to the lamp, dark storeroom, curious smile, eerie, cowboy shot", ["jar", "jars", "shelf", "shelves", "label", "labels", "mangle"])]),
"casper": dict(longe=True, regiao=["greenveil"], t="The man at the keys", k=["Casper", "Rosander"], a="1boy, adult man, 34 years old, slim, messy fair hair, stubble, dark circles, haunted blue eyes, old black tailcoat, white shirt, bandaged fingers",
    base="playing an old upright piano in a forest glade at night, paper lanterns in the trees, candles covered in melted wax, sad smile, upper body", x=[]),
"amos": dict(longe=True, regiao=["khar_durim"], t="Brother Amos", k=["Amos"], a="1boy, mature male, 44 years old, soft round face, short brown beard, brown hair, very gentle eyes, grey wool jacket",
    base="sitting on a bench inside a long canvas tent, holding a cup of tea out to viewer, iron stove, warm light, upper body",
    x=[("sitting in the middle of a crowd of thin smiling people with blank eyes, long tent, lamp light, all of them looking at viewer, unsettling, eerie, wide shot", ["everyone", "smile", "smiles", "smiling", "worry", "worries", "content", "listens"])]),
"teodora": dict(longe=True, regiao=["steppes"], t="The Standing Queen", k=["Teodora", "Standing Queen"], a="1girl, mature female, 41 years old, (very tall muscular woman:1.2), broken nose, short dark brown hair, brown eyes, sleeveless leather jerkin, wool trousers, iron bracelet, no crown",
    base="standing in front of a mud brick gate, arms crossed, steppe grass, sunrise, crowd in background, upper body",
    x=[("lifting a huge iron gate off its hinges with both hands, straining, dust, fire behind her, crowd of freed slaves cheering, dramatic lighting, from below, cowboy shot", ["gate", "lifts", "lift", "strength", "fort", "backs", "battle", "fight"])]),
"stroud": dict(longe=True, regiao=["nocturne"], t="Mr. Stroud, host", k=["Stroud"], a="1boy, mature male, 50 years old, ruddy face, thick grey mustache, neat grey hair, cheerful cold eyes, brown tweed hunting coat, silver whistle on a cord",
    base="standing on a perfect green lawn in front of a stone hunting lodge, black sky, holding a glass of red wine, welcoming smile, upper body", x=[]),
"solheim": dict(longe=True, regiao=["reach"], t="The Night Nurse", k=["Ingrid", "Night Nurse", "Solheim"], a="1girl, old woman, 74 years old, white braid wrapped around her head, round kind face, wrinkles, pale blue eyes, dark blue knitted shawl, small old clock on her wrist",
    base="sitting on a chair next to a bed, knitting, candle, snow outside the window, night, gentle smile, upper body",
    x=[("holding out her open hand toward viewer, sitting beside a bed, one candle, (four faint ghostly figures standing behind her:1.2), dark room, snow outside the window, calm, eerie, cowboy shot", ["hand", "hands", "holds", "hold", "take", "home", "light", "waits"])]),
# --- Saltmere ---
"tamsin": dict(longe=True, t="Old Tamsin, bookseller", k=["Tamsin"], a="1girl, old woman, elderly, wrinkled skin, blind, closed eyes, white hair, messy hair bun, dark green shawl, high collar, small silver brooch",
    base="holding an open old book close to her face, ship cabin interior, shelves full of books, oil lamp, upper body", x=[]),
"perrine": dict(longe=True, t="Dame Perrine Soult", k=["Perrine", "Soult"], a="1girl, old woman, plump, rosy cheeks, curly grey hair, generous smile, purple velvet dress, pearl necklace, lace gloves, feathered hat",
    base="holding a cake on a plate, doorstep, seaside street, daylight, upper body", x=[]),
"rafe": dict(longe=True, t="Rafe Quennell, auctioneer", k=["Rafe", "Quennell"], a="1boy, adult man, handsome, dark skin, short curly black hair, trimmed beard, melancholic eyes, burgundy coat, white cravat, gold earring",
    base="sitting alone at a small table, glass of wine, candle, night, dark tavern, upper body", x=[]),
"ilse": dict(longe=True, t="Ilse Marrow, lamplighter", k=["Ilse"], a="1girl, old woman, thin, plain face, short grey hair, flat cap, dark blue wool coat, grey scarf",
    base="lighting a street lamp with a long pole, stone stairs, sea fog, dusk, cowboy shot", x=[]),
"maris": dict(longe=True, t="Doctor Maris Teague", k=["Maris", "Teague"], a="1girl, mature female, middle-aged woman, thick forearms, tan skin, short brown hair, grey streaks, smoking pipe in mouth, white shirt, sleeves rolled up, stained leather apron",
    base="small surgery room, cabinet with glass jars behind her, lamp light, upper body", x=[]),
"hanne": dict(longe=True, t="Hanne Brask, harpoon smith", k=["Hanne", "Brask"], a="1girl, mature female, muscular arms, tan skin, short messy red hair, laughing, soot on face, sleeveless shirt, leather apron",
    base="holding a giant iron harpoon, seaside forge, sparks, upper body", x=[]),
"jost": dict(longe=True, t="Nine-Finger Jost, bell ringer", k=["Jost"], a="1boy, old man, very thin, bald, white stubble, sunken cheeks, stern, long dark coat",
    base="holding the rope of a big bronze bell, night market on a beach, lanterns, upper body", x=[]),
"ottoline": dict(longe=True, t="Captain Ottoline Grebe", k=["Ottoline", "Grebe"], a="1girl, mature female, stocky, square jaw, cheerful grin, short blonde hair, captain hat, navy blue coat, brass buttons",
    base="both hands on a ship's wheel, river boat, wide river, trees, morning, upper body", x=[]),
"vant": dict(longe=True, t="Mister Vant", k=["Vant"], a="1boy, slim gentleman, pale skin, thin face, polite smile, black top hat, black gloves, black frock coat, dark red tie, shadow over his eyes",
    base="standing at the edge of lantern light, small table with black glass bottles, night market, upper body", x=[]),
"rosalind": dict(longe=True, regiao=["saltmere"], t="Madam Rosalind", k=["Rosalind"], a="1girl, mature female, dark red hair, hair up, sharp eyes, smirk, dark green dress, black shawl, many rings",
    base="behind a tavern bar, pouring rum into a glass, dim light, lanterns, upper body", x=[]),
"corm": dict(longe=True, regiao=["saltmere"], t="Corm Addle, innkeeper", k=["Corm"], a="1boy, huge man, big belly, bald, brown beard, gentle eyes, anchor tattoo on arm, striped shirt, apron",
    base="carving a wooden spoon with a small knife, inn inside an old ship hull, warm light, upper body", x=[]),
# --- Valecrest e a Academia ---
"ambrose": dict(longe=True, t="Lord Ambrose Vance", k=["Ambrose Vance", "Lord Vance", "Ambrose"], a="1boy, old man, very thin, white hair, white mustache, hopeful sad eyes, worn blue velvet coat, faded gold embroidery",
    base="reading a letter, dining table, candles, empty chairs, upper body", x=[]),
"sylvie": dict(longe=True, t="Lady Sylvie", k=["Sylvie"], a="1girl, adult woman, elegant, long wavy pale hair, silver high collar dress, long gloves, wistful eyes, folding fan covering her mouth",
    base="ballroom, chandelier light, blurry dancing couples in background, upper body", x=[]),
"lazlo": dict(longe=True, t="Lazlo Penn, apothecary", k=["Lazlo", "Penn"], a="1boy, adult man, thin, messy brown hair, dark circles under eyes, nervous, round glasses, white shirt, sleeve garters, brown vest",
    base="mixing potions behind a counter, shelves of glass bottles, apothecary shop, night, upper body", x=[]),
"theda": dict(longe=True, t="Theda Marsh-Brown, armorer", k=["Theda"], a="1girl, old woman, strong arms, short grey hair, squinting, burn marks on hands, leather apron, sleeves rolled up",
    base="examining a dented steel breastplate, armor workshop, helmets on the wall, upper body", x=[]),
"cadmus": dict(longe=True, t="Professor Cadmus Weir", k=["Cadmus", "Weir"], a="1boy, middle-aged man, elegant, slicked back dark hair, grey temples, thin mustache, amused smile, black fencing coat, single white glove",
    base="holding a rapier upright in salute, stone courtyard, morning, upper body", x=[]),
"imogen": dict(longe=True, t="Professor Imogen Thrale", k=["Imogen", "Thrale"], a="1girl, mature female, messy dark hair, white streak in hair, tired eyes, crooked smile, brown academic robe, chalk dust on sleeves",
    base="standing in front of a blackboard with dungeon maps, lecture hall, many lit candles, upper body", x=[]),
"bettany": dict(longe=True, t="Nurse Bettany", k=["Bettany"], a="1girl, old woman, sturdy, grey hair, white headscarf, raised eyebrow, grey dress, white apron, sleeves rolled up",
    base="folding a white sheet, infirmary, row of empty beds, morning light, upper body", x=[]),
"cyprian": dict(longe=True, t="Cyprian Vale-Ormond", k=["Cyprian"], a="1boy, young adult man, handsome, golden blond hair, blue eyes, arrogant smile, white and gold uniform, silver cape, sword at hip",
    base="academy courtyard, sunlight, chin up, upper body", x=[]),
"tove": dict(longe=True, t="Tove Anders", k=["Tove"], a="1girl, adult woman, tall, strong, freckles, blonde hair, twin braids, blue eyes, blush, grey uniform coat, steel pauldron",
    base="carrying a huge greatsword on her shoulder, training yard, daylight, cowboy shot", x=[]),
"jasper": dict(longe=True, t="Jasper Nock", k=["Jasper", "Nock"], a="1boy, young adult man, thin, spectacles, curly black hair, sly smile, dark blue uniform coat with many pockets",
    base="opening his coat, small papers and trinkets in the lining, school corridor, night, candle, upper body", x=[]),
"honora": dict(longe=True, regiao=["valecrest"], t="Honora Blake, guildmistress", k=["Honora"], a="1girl, old woman, silver hair, tight hair bun, stern, sharp eyes, black high collar coat, gold chain, reading glasses",
    base="stamping a document at a large desk, grand hall, marble wall behind her, upper body", x=[]),
"abernathy": dict(longe=True, t="Mrs. Abernathy", k=["Abernathy"], a="1girl, old woman, neat white hair, hair bun, strict polite smile, black dress, white lace collar",
    base="holding a small silver bell, elegant dining room, breakfast table, morning light, upper body", x=[]),
"oriel": dict(longe=True, t="Mr. Oriel, librarian", k=["Oriel"], a="1boy, old man, very tall, stooped, long thin face, white hair, dark green robe",
    base="shushing, finger to mouth, underground library, green lamps, tall bookshelves, upper body", x=[]),
# --- Lumenhold ---
"aurelian": dict(longe=True, t="Pontiff Aurelian VII", k=["Aurelian", "Pontiff"], a="1boy, extremely old man, wrinkled pale skin, long white beard, bright blue eyes, tall white mitre, heavy white and gold robes",
    base="sitting on a golden throne, raised hand, blessing, cathedral steps, pilgrims in background, sunlight, cowboy shot", x=[]),
"fabian": dict(longe=True, t="Fabian Loke, ticket seller", k=["Fabian", "Loke"], a="1boy, fat middle-aged man, round face, kind smile, clean white collar, grey clerk robe",
    base="sitting behind a small wooden ticket window, holding out a paper ticket, tents behind him, daylight, upper body", x=[]),
"quire": dict(longe=True, t="Brother Quire, corrector", k=["Quire"], a="1boy, adult man, thin, monk, tonsure, squinting, brown robe, ink stained fingers",
    base="sitting at a desk, cutting a page with a small knife, candle, dark room without windows, old books, upper body", x=[]),
"harke": dict(longe=True, t="Harke, the guild's man", k=["Harke"], a="1boy, middle-aged man, unshaven, messy grey hair, tired friendly smile, worn leather coat, bronze badge",
    base="small attic room, almost empty notice board behind him, candles, upper body", x=[]),
"wat": dict(longe=True, t="Old Wat, gravedigger", k=["Old Wat", "Wat"], a="1boy, old man, stooped, white beard, flat cap, muddy brown coat",
    base="leaning on a shovel, row of freshly dug graves, foggy dawn, cowboy shot", x=[]),
"sunnifa": dict(longe=True, t="Doctor Sunnifa Lund", k=["Sunnifa", "Lund"], a="1girl, adult woman, mature female, silver grey hair, single braid, tired sharp eyes, frown, brown coat, leather medical bag",
    base="inside a tent, sick beds in background, lantern light, upper body", x=[]),
"radegund": dict(longe=True, regiao=["lumenhold"], t="Mother Radegund", k=["Radegund"], a="1girl, old woman, nun, strong forearms, laughing, white habit, sleeves rolled up, flour on arms",
    base="kneading bread dough, big stone oven, monastery kitchen, upper body", x=[]),
"tilda": dict(longe=True, t="Goodwife Tilda Moan", k=["Tilda"], a="1girl, middle-aged woman, mature female, thin, pale, droopy sad eyes, grey dress, white cap, prayer beads",
    base="holding a candle, narrow inn corridor, night, upper body", x=[]),
# --- Greenveil ---
"oswen": dict(longe=True, t="Oswen of the Archive", k=["Oswen"], a="1girl, elf, mature female, long pointy ears, long brown hair, silver streaks in hair, gentle tired smile, green and brown robe",
    base="library grown from living trees, golden leaves, soft light, upper body", x=[]),
"ilun": dict(longe=True, t="Ilun of House Alder", k=["Ilun"], a="1boy, elf, young adult man, long pointy ears, short messy auburn hair, big grin, green tunic",
    base="playing a battered trumpet, treehouse room full of human trinkets, upper body", x=[]),
"sennet": dict(longe=True, t="Sennet of House Willow, healer", k=["Sennet"], a="1girl, elf, mature female, round face, long pointy ears, short black hair, green painted lines on arms, sleeveless white robe, calm eyes",
    base="healer's hut, shelf of sealed glowing glass jars behind her, upper body", x=[]),
"eldrane": dict(longe=True, t="Eldrane of House Oak", k=["Eldrane"], a="1boy, elf, old man, tall, straight posture, long pointy ears, long silver hair, solemn, dark green judge robe",
    base="sitting alone in a bare wooden room, hands folded, moonlight, upper body", x=[]),
"wyneth": dict(longe=True, t="Wyneth", k=["Wyneth"], a="1girl, elf, mature female, long pointy ears, short brown hair, scar on neck, homesick eyes, fine green elven dress, stained apron",
    base="cooking a pancake in a small pan, beautiful empty kitchen, flowers, soft light, upper body", x=[]),
"stobb": dict(longe=True, regiao=["greenveil"], t="Gaffer Stobb", k=["Stobb"], a="1boy, old man, short, white sideburns, weathered face, whistle on a cord around neck, green vest",
    base="market at the edge of a forest, colorful stalls, daylight, stern, upper body", x=[]),
"dorrick": dict(longe=True, regiao=["greenveil"], t="Dorrick Paine, innkeeper", k=["Dorrick"], a="1boy, old man, bald, cheerful, grey mustache, red cheeks, white shirt, suspenders, towel on shoulder",
    base="behind a wooden bar, dartboard on the wall, inn inside a living tree, warm light, upper body", x=[]),
# --- Khar-Durim ---
"toller": dict(longe=True, t="Toller Grim, census-taker", k=["Toller"], a="1boy, dwarf, old man, long nose, grey beard, dark circles under eyes, tall hat, worn coat, ink bag",
    base="writing in a long ledger, stone hall, oil lamp, upper body", x=[]),
"stonebread": dict(longe=True, t="Deacon Stonebread", k=["Stonebread"], a="1boy, dwarf, old man, enormous belly, long white beard, kind eyes, grey robe, stone dust",
    base="carving small letters on a stone wall with a chisel, candles, underground, upper body", x=[]),
"orsk": dict(longe=True, t="Orsk Barrelhand, caravan master", k=["Orsk", "Barrelhand"], a="1boy, dwarf, stocky, big red beard, laughing, fur coat, gold rings",
    base="standing beside a wagon loaded with axes, snowy mountain town, daylight, upper body", x=[]),
# --- Estepes ---
"dogan": dict(longe=True, t="Dogan the Bear", k=["Dogan"], a="1boy, huge man, very broad, bear ears, brown hair, thick beard, shy smile, fur vest, bare arms",
    base="embroidering flowers on a white cloth, sitting in front of a tent, sunset, upper body", x=[]),
"jonas": dict(longe=True, t="Jonas Krug, engineer", k=["Jonas", "Krug"], a="1boy, middle-aged man, thin, broken round glasses, messy hair, stubble, dirty white shirt, ink stains",
    base="studying a blueprint, huge wooden siege engine behind him, nomad camp, upper body", x=[]),
"oyu": dict(longe=True, t="Shaman Oyu", k=["Oyu"], a="1girl, old woman, cat ears, silver hair, small bells in her hair, whisker markings, patterned shawl, bead necklace",
    base="burning herbs in a bowl, smoke, tall standing stones, dawn, upper body", x=[]),
"vole": dict(longe=True, t="Captain Emmerich Vole", k=["Emmerich", "Vole"], a="1boy, adult man, mild face, freckles, light brown hair, thin smile, blue and white officer uniform, long sleeves",
    base="sitting at a dinner table, candles, two glasses of wine, dark fort room, upper body", x=[]),
# --- Nocturne ---
"emil": dict(longe=True, t="Doctor Emil Sand", k=["Emil"], a="1boy, old man, sunburned nose, grey hair, stubble, kind tired eyes, stained white coat, sleeves rolled up",
    base="holding a roll of bandages, small clinic, red light through the window, upper body", x=[]),
"dreg": dict(longe=True, t="Corporal Dreg", k=["Dreg"], a="1boy, demon, giant muscular man, red skin, colored skin, large horns, sad eyes, black army coat, necklace of teeth",
    base="holding a small paper list with both hands, black glass street, dusk, upper body", x=[]),
# --- o norte ---
"poole": dict(longe=True, t="Doctor Ames Poole", k=["Poole"], a="1boy, middle-aged man, tan skin, slicked back hair, confident smile, blue silk robe over white shirt",
    base="holding a silver flask, wooden terrace above steaming pools, snow, towel on shoulder, upper body", x=[]),
"ansel": dict(longe=True, t="Big Ansel, head porter", k=["Ansel"], a="1boy, huge broad man, dark hair, short beard, gentle eyes, brown wool coat",
    base="carrying a towering load of crates on his back, snowy mountain path, cowboy shot", x=[]),
"ottilie": dict(longe=True, regiao=["reach"], t="Ottilie Grau, of the Nine Baths", k=["Ottilie"], a="1girl, mature female, broad shoulders, plump, rosy skin, blonde hair, hair bun, white linen dress, ring of keys",
    base="carrying a stack of folded towels, wooden bathhouse entrance, steam, snow, upper body", x=[]),
"hask": dict(longe=True, regiao=["reach"], t="Lucky Hask, the dealer", k=["Hask"], a="1boy, old man, thin, slicked silver hair, thin mustache, sad smile, white gloves, black vest, bow tie",
    base="shuffling playing cards, green card table, lamp light, dark casino, upper body", x=[]),
"zora": dict(longe=True, regiao=["reach"], t="Madame Zora Flint", k=["Zora"], a="1girl, old woman, wrinkled skin, monocle, dark red turban, many necklaces, dark red shawl",
    base="examining a small glowing relic, cluttered antique shop, lamp light, upper body", x=[]),
"fern": dict(longe=True, t="Auntie Fern", k=["Auntie Fern", "Fern"], a="1girl, old woman, dimples, warm smile, white hair, hair bun, round glasses, grey knitted shawl",
    base="knitting a grey scarf beside a big hearth, cozy shelter, warm light, upper body", x=[]),
})
_PESSOAS_NOVAS = {"tamsin", "perrine", "rafe", "ilse", "maris", "hanne", "jost", "ottoline", "vant", "rosalind", "corm", "ambrose", "sylvie", "lazlo", "theda", "cadmus", "imogen", "bettany",
    "cyprian", "tove", "jasper", "honora", "abernathy", "oriel", "aurelian", "fabian", "quire", "harke", "wat", "sunnifa", "radegund", "tilda", "oswen", "ilun", "sennet", "eldrane", "wyneth", "stobb",
    "dorrick", "toller", "stonebread", "orsk", "dogan", "jonas", "oyu", "vole", "emil", "dreg", "poole", "ansel", "ottilie", "hask", "zora", "fern"}

# ---------------------------------------------------------------- Lugares que ainda não tinham imagem
_n(NOVAS_DEPOIS,
 # Saltmere
 ("c_balanca", "cena", "The Weighhouse", ["Weighhouse"], [], "no humans, scenery, grand stone hall, (giant brass balance scale as tall as a house:1.3), nine carved chairs in a half circle, high windows, light rays, indoors", {"neg": "modern, clock"}),
 ("c_tribunalmar", "cena", "The Drowned Court", ["Drowned Court"], [], "no humans, scenery, flooded stone cellar, (single wooden post standing in dark water:1.2), ropes, lanterns on the walls, stone steps, empty chair, dark, horror, indoors", {"neg": "sky, outdoors"}),
 ("c_cordoaria", "cena", "The Ropewalk", ["Ropewalk"], [], "no humans, scenery, very long wooden shed interior, (many long ropes stretched along the whole hall:1.2), wooden wheels, dust, light through planks, vanishing point, indoors"),
 ("c_salinas", "cena", "The Whites", ["the Whites", "salt pans", "salt works"], [], "no humans, scenery, (endless white salt flats:1.3), piles of white salt, shallow water, wooden rakes, blinding sun, white sky, heat haze, outdoors", {"neg": "snow, ice, mountain, building", "regiao": ["saltmere"]}),
 ("c_maoafogada", "cena", "The Drowned Hand", ["Drowned Hand"], [], "1boy, hand focus, holding a knife behind his back, (blue thread tied around his left sleeve cuff:1.3), dark coat, wet wooden dock, night, lantern, close-up, from behind", {"legenda": "a thief with a blue thread on the left cuff hides a knife behind his back"}),
 ("c_blackwake", "cena", "The Blackwake", ["Blackwake"], [], "no humans, scenery, (fleet of ships with black sails:1.3), dark sea, storm clouds, moon, lanterns, waves, night, wide shot", {"neg": "modern ship"}),
 # Valecrest
 ("c_ladders", "cena", "The Ladders", ["the Ladders", "lifting cage", "lifting cages"], [], "no humans, scenery, huge stone stairs up a cliff between two parts of a city, (wooden lifting cages hanging from chains:1.3), giant wooden treadwheel, terraces, medieval city, daylight, wide shot", {"neg": "modern, elevator", "regiao": ["valecrest"]}),
 ("c_carruagem", "cena", "The Quiet Carriage", ["Quiet Carriage"], [], "no humans, scenery, elegant quiet inn dining room, white tablecloths, silver bell on a table, porcelain cups, tall window with a river view, morning light, indoors"),
 ("c_stacks", "cena", "The Sunk Stacks", ["Sunk Stacks"], [], "no humans, scenery, underground library, (deep round shaft lined with bookshelves:1.2), spiral staircase going down, green lamps, wet stone, darkness below, from above"),
 # Lumenhold
 ("c_scriptorium", "cena", "The Scriptorium", ["Scriptorium"], [], "multiple boys, monks in brown robes sitting at rows of writing desks, from behind, quills, open books, tall windows, light rays, silence, large stone hall, wide shot", {"neg": "1girl, female"}),
 ("c_folded", "cena", "The Folded Hands", ["Folded Hands"], [], "no humans, scenery, plain pilgrim inn dormitory, row of narrow beds with grey blankets, single candle, bare walls, wooden ceiling with painted sun, night, indoors"),
 # Greenveil
 ("c_devolvidos", "cena", "The Returned Glade", ["Returned Glade"], [], "no humans, scenery, beautiful wooden houses built around giant trees, fresh flowers on every door, baskets of food left on the steps, empty paths, soft light, melancholic, forest"),
 ("c_thornheart", "cena", "Thornheart", ["Thornheart"], [], "no humans, scenery, (tunnel made of giant thorny brambles:1.3), huge thorns, twisted black vines, faint red light, mist, dark, horror", {"neg": "flower, sky, building"}),
 # Khar-Durim
 ("c_quiethall", "cena", "The Quiet Hall", ["Quiet Hall"], [], "no humans, scenery, underground stone hall, (stone statues of dwarves half sunk into the walls:1.3), long beards, closed eyes, rows of candles, silence, dark, indoors", {"neg": "sky, outdoors"}),
 ("c_coldshoulder", "cena", "Coldshoulder Pass", ["Coldshoulder"], [], "no humans, scenery, snowy mountain road blocked by (a landslide of black rocks:1.2), small stone watchtower on the cliff above, thin smoke from its chimney, dusk, cold, wide shot", {"neg": "house, village, modern"}),
 ("c_weepingmines", "cena", "The Weeping Mines", ["Weeping Mines"], [], "no humans, scenery, old mine tunnel, wooden supports, (water running down the walls:1.2), silver veins in the rock, mine cart on rails, lantern, dark, indoors", {"neg": "sky, outdoors, train"}),
 # Estepes
 ("c_maestenda", "cena", "The Mothers' Tent", ["Mothers' Tent"], [], "no humans, scenery, low round white felt tent, (many pairs of boots left in front of the entrance:1.2), warm light inside, grass plains, dusk, first stars", {"neg": "castle, house, shoes store"}),
 ("c_saltlick", "cena", "Salt Lick", ["Salt Lick"], [], "scenery, crowded border market on open grass plains, felt tents on one side, wooden wagons on the other, horses, colorful cloth, traders, banners, dust, daylight, wide shot", {"neg": "castle, modern"}),
 # Nocturne
 ("c_yard", "cena", "Gorrath's Yard", ["Gorrath's Yard"], [], "scenery, huge demon in black armor standing alone in the middle of a black stone yard, long line of small people waiting, red sky, long shadows, from behind, wide shot"),
 ("c_pearl", "cena", "The Pearl Court", ["Pearl Court"], [], "no humans, scenery, (underwater city with towers of coral and pearl:1.3), green light, fish, rows of iron shackles hanging from chains in the current, glass dome, deep sea", {"neg": "mermaid, sky"}),
 # o norte
 ("c_warmhearth", "cena", "The Warm Hearth", ["Warm Hearth"], [], "no humans, scenery, cozy shelter hall, big stone hearth, soup pot, long wooden tables, grey knitted blankets on every chair, snow outside the window, night, warm light, indoors"),
)

# ---------------------------------------------------------------- Criaturas: uma de cada, vistas pelos olhos dele
_n(NOVAS_DEPOIS,
 # --- de qualquer região, do nível baixo ao alto ---
 fera("b_imp1", "Imp", ["imp", "imps"], "imp, small demon, red skin, bat wings, horns, tail, sharp grin, holding a silver key, sitting on stolen books, candle, dark room, looking at viewer", "a small red imp grins and holds up a stolen key"),
 rival("b_assassino1", "Assassin", ["assassin", "assassins", "hired killer", "master assassin"], "1boy, male focus, assassin, black hood, mask covering mouth, holding a thin dagger, stepping out from behind a curtain, dark bedroom, moonlight through the window, looking at viewer, horror", "an assassin steps out from behind the curtain, dagger in hand"),
 rival("b_duelista1", "Duelist", ["duelist", "duelists", "duellist"], "1boy, male focus, nobleman, elegant, rapier pointed at viewer, one hand behind his back, confident smile, white shirt, stone courtyard, dawn, spectators in background", "a duelist levels his rapier and smiles"),
 rival("b_mago1", "Battle mage", ["battle mage", "battle mages", "battlemage", "war mage"], "1boy, male focus, mage, long blue coat, floating, (glowing magic circles around his hands:1.2), lightning, broken ground, dust, ruins, from below", "a battle mage floats above broken ground, magic circles around his hands"),
 fera("b_wight1", "Wight", ["wight", "wights", "barrow-wight"], "undead warrior, (pale corpse in ancient rusted armor:1.2), glowing blue eyes, frost, cold breath, holding an old sword, stone tomb doorway, fog, dark, horror, looking at viewer", "a wight in ancient armor stands in the tomb doorway, breath like frost"),
 fera("b_wraith1", "Wraith", ["wraith", "wraiths"], "ghost, (floating tattered black cloak:1.2), darkness under the hood, long bony fingers reaching toward viewer, candles, ruined hall, fog, horror", "a wraith drifts closer, all the candles leaning away"),
 fera("b_gargula1", "Gargoyle", ["gargoyle", "gargoyles"], "(stone gargoyle:1.3), monster, bat wings, horns, cracked grey stone skin, diving from a cathedral roof, claws, night, rain, incoming attack, from below", "a gargoyle drops from the roof like masonry"),
 fera("b_treant1", "Treant", ["treant", "treants", "walking tree"], "treant, (giant walking tree:1.3), wooden face, beard of moss, branches as arms, birds flying away, ancient forest, sunbeams, from below", "a giant walking tree turns its wooden face"),
 fera("b_minotauro1", "Minotaur", ["minotaur", "minotaurs"], "minotaur, monster, bull head, huge muscular body, horns, brown fur, holding a giant axe, charging, stone labyrinth corridor, torchlight, dust, incoming attack", "a minotaur charges down the corridor with a giant axe"),
 fera("b_manticora1", "Manticore", ["manticore", "manticores"], "manticore, monster, lion body, (old human face:1.1), scorpion tail, bat wings, sharp teeth, smiling, rocky cliff, dusk, horror, looking at viewer", "a manticore smiles with a human face"),
 fera("b_grifo1", "Griffin", ["griffin", "griffins"], "griffin, eagle head, lion body, huge wings spread, landing on a mountain road, talons, wind, cloudy sky, from below", "a griffin lands on the road with its wings spread"),
 fera("b_hidra1", "Hydra", ["hydra", "hydras"], "hydra, (giant serpent monster with many heads:1.3), green scales, open mouths, fangs, rising from a dark swamp lake, mist, night, from below", "a hydra rises from the swamp, every head awake"),
 fera("b_yeti1", "Yeti", ["yeti", "yetis"], "yeti, (giant white furry ape monster:1.2), ice on fur, roaring, snowstorm, mountain, night, from below", "a yeti roars in the snowstorm"),
 fera("b_lince1", "Snow lynx", ["snow lynx", "snow lynxes"], "lynx, large white wild cat, spotted fur, pale blue eyes, crouching on a snowy rock, stalking, pine forest, snowing, looking at viewer", "a white lynx crouches on a snowy rock and watches"),
 fera("b_geada1", "Rime hounds", ["rime hound", "rime hounds"], "pack of white wolves, (ice growing on their fur:1.2), frost breath, glowing blue eyes, ice on the ground, snow, night, looking at viewer", "rime hounds breathe frost over the ground"),
 fera("b_harpia1", "Harpies", ["harpy", "harpies"], "monster, (giant vulture with a screaming human face:1.2), black feathers, talons, diving from the sky, cliff, storm clouds, incoming attack, from below, horror", "a harpy dives from the cliff, screaming", neg="1girl, cute, nude, breasts"),
 rival("b_bruxa1", "Bog hag", ["bog hag", "swamp hag", "hag"], "1girl, old woman, witch, hunched, grey-green skin, long wet grey hair, black eyes, crooked smile, ragged brown dress, standing in swamp water, holding a lantern, mist, night, horror", "a hag stands in the swamp with a lantern and beckons", neg="cute, young, cleavage"),
 fera("b_escaravelho1", "Tomb scarabs", ["tomb scarab", "tomb scarabs", "scarab swarm"], "animal focus, bug, (beetles:1.3), many shiny black beetles crawling out of a cracked stone wall, six legs, antennae, sand, torchlight, dark tomb, horror", "scarabs pour out of the tomb wall like water"),
 fera("b_escorpiao1", "Sand scorpion", ["sand stalker", "sand stalkers", "sand scorpion", "giant scorpion"], "animal focus, (scorpion:1.3), one giant scorpion bursting out of the sand, two big claws, raised stinger, eight legs, sand flying, desert, harsh sunlight, from below, incoming attack", "a giant scorpion bursts out of the sand"),
 fera("b_rastejador1", "Cave crawler", ["cave crawler", "cave crawlers", "blind crawler"], "monster, (pale eyeless insect creature:1.2), long legs, clinging to a cave ceiling, open mouth full of teeth, screaming, dark cave, light from below, horror", "a blind pale crawler screams from the cave ceiling"),
 rival("b_pirata1", "Pirates", ["pirate", "pirates", "corsair", "corsairs"], "3boys, male focus, pirates, bandanas, cutlasses, jumping onto a ship deck, ropes, smoke, fire, sea, night, looking at viewer, from below", "pirates swing onto the deck through smoke and rope"),
 rival("b_sereia1", "Siren", ["siren", "sirens"], "1girl, monster girl, pale grey skin, long wet black hair, fish scales, webbed fingers, sharp teeth, dress of dark seaweed, sitting on a sea rock, singing, shipwreck, fog, night, moonlight, horror", "a siren sings on a rock beside a wreck", neg="nude, breasts, cute, cleavage"),
 rival("b_demonio1", "Demon soldiers", ["lesser demon", "lesser demons", "demon soldier", "demon soldiers"], "2boys, male focus, demon soldiers, red skin, large horns, black plate armor, holding halberds, falling ash, red sky, walking toward viewer, from below", "demon soldiers march through falling ash"),
 rival("b_sucubo1", "Succubus", ["succubus", "succubi", "incubus"], "1girl, mature female, demon girl, small black horns, red eyes, black high collar evening gown, long gloves, holding a glass of wine, sitting at a candlelit table, faint smile, winged shadow on the wall behind her", "a woman smiles across the table and her shadow has wings", neg="nude, cleavage, lingerie, bare shoulders"),
 rival("b_vampiro1", "Vampire", ["vampire", "vampires"], "1boy, male focus, vampire, pale skin, red eyes, fangs, slicked back black hair, black high collar coat, blood on lips, walking down a dark grand staircase, candles, moonlight, looking at viewer", "a vampire comes down the dark stairs with blood on his lips"),
 fera("b_dracocapim1", "Grass drake", ["horse-eater", "grass drake", "grass drakes"], "(long brown wingless dragon running through tall grass:1.2), lizard, open jaws, dust, plains, golden light, incoming attack", "a grass drake runs its prey down through the tall grass"),
 fera("b_djinn1", "Glass djinn", ["djinn", "djinns", "glass djinn"], "djinn, (giant spirit made of blue glass and sand:1.2), smoke body, glowing eyes, smiling, desert, night, stars, from below", "a djinn of glass and sand rises over the desert"),
 fera("b_gigantegelo1", "Frost giant", ["frost giant", "frost giants"], "(colossal giant made of ice and stone:1.2), white beard, holding a boulder over its head, snowy mountains, tiny trees below, blizzard, from below, size difference", "a frost giant lifts a boulder above the mountains"),
 rival("b_cavabissal1", "Abyssal knight", ["abyssal knight", "abyssal knights"], "1boy, male focus, black spiked full plate armor, horned helmet, red glowing eyes, holding a huge black sword, crows, battlefield, red sky, from below, looking at viewer", "an abyssal knight in black spiked armor salutes with his sword"),
 fera("b_roc1", "Storm roc", ["storm roc", "storm rocs"], "(gigantic eagle:1.2), lightning on its wings, dark storm clouds, mountains, talons, from below, incoming attack", "a storm roc blots out the sky"),
 fera("b_wyrm1", "Wyrm-spawn", ["wyrm-spawn", "wyrmspawn"], "young dragon, black scales, wings spread, smoke from its mouth, crouching on melted snow, burning wagon, night, from below", "a young dragon plays with a burning wagon"),
 fera("b_bispo1", "Plague bishop", ["plague bishop", "plague bishops"], "undead, (skeleton bishop in rotten golden robes:1.2), tall mitre, holding a bell, flies, green mist, ruined cathedral, horror", "a rotten bishop raises his bell in the ruined cathedral"),
 fera("b_lodo1", "Bog mother", ["bog mother"], "(giant mud monster rising from a swamp:1.2), many human hands in the mud, lily pads, dead trees, mist, night, horror, from below", "something made of mud and drowned hands rises from the bog"),
 fera("b_leviata1", "Drowned leviathan", ["leviathan", "leviathans"], "(colossal rotting whale monster rising from the sea:1.3), exposed ribs, old harpoons in its back, small sailing ship, storm, night, horror, wide shot", "a dead leviathan rises beside the ship"),
 rival("b_void1", "One too many", ["void stalker", "void stalkers"], "multiple others, five hooded travelers sitting around a campfire, (one of them has no face:1.3), black void under the hood, forest, night, horror", "one person too many sits at the fire, and one of them has no face"),
 fera("b_dragao1", "Dragon", ["dragon", "dragons"], "dragon, giant, red scales, horns, smoke from nostrils, one huge golden eye, lying on a hoard of gold, dark cave, looking at viewer", "a dragon opens one golden eye on its hoard"),
 rival("b_semjura1", "The oathless king", ["oathless king"], "1boy, male focus, undead king, skeletal face, broken crown, black rusted armor, sitting on a stone throne, kneeling skeleton knights, blue torches, dark hall, from below", "a dead king waits on his throne among kneeling knights"),
 fera("b_estrela1", "Star-eater", ["star-eater", "star eater"], "cosmic horror, (giant dark mouth in the night sky swallowing the stars:1.3), black tentacles, ruined tower below, horror, wide shot", "something in the sky is eating the stars"),
 fera("b_codex1", "Angel of the Codex", ["angel of the codex", "codex angel"], "(angel made of many white wings and wheels of light:1.2), many eyes, floating blue holographic windows, golden light, white void, eerie", "an angel of wings and eyes corrects the world"),
 rival("b_arquimago1", "War archmage", ["war archmage", "war archmages"], "1boy, male focus, old man, archmage, long white beard, long white hair, black robe, floating, (many magic circles in the sky:1.2), burning battlefield, from below", "an archmage floats over a burning battlefield"),
 # --- só de uma região ---
 fera("b_gelatina1", "Bell jellies", ["bell jelly", "bell jellies"], "(giant glowing jellyfish:1.3), long thin tentacles, pale blue light, dark water under a wooden pier, night, eerie", "pale glowing jellies rise under the pier", regiao="saltmere"),
 fera("b_caranguejo1", "Rope crabs", ["rope crab", "rope crabs"], "animal focus, crab, (giant crab cutting a thick rope with its claw:1.3), eight legs, barnacles, wet wooden dock, night, lantern light, incoming attack", "a rope crab cuts the mooring line", regiao="saltmere"),
 fera("b_sal1", "Salt wight", ["salt wight", "salt wights"], "undead man, (body covered in white salt crystals:1.3), white eyes, reaching arms, walking toward viewer, wooden dock, night, fog, horror", "a dead man crusted with salt walks up the dock", regiao="saltmere"),
 fera("b_lurker1", "Harbor lurker", ["harbor lurker", "harbor lurkers"], "animal focus, (moray:1.3), one giant moray fish rising from black water, slimy dark skin, open jaws, sharp teeth, wooden pier, night, lantern light, horror, from above, incoming attack", "something huge opens its jaws under the pier", regiao="saltmere"),
 fera("b_gaivota1", "Rag gulls", ["rag gull", "rag gulls"], "animal focus, bird, seagull, (flock of ragged seagulls diving at viewer:1.3), dirty feathers, sharp beaks, diving at viewer, sun behind them, ship mast, sails, incoming attack, from below", "rag gulls dive out of the sun", regiao="saltmere"),
 fera("b_papel1", "Paper moths", ["paper moth", "paper moths"], "animal focus, bug, (moths:1.3), a swarm of white moths flying over an open book, ink writing on their wings, antennae, old library, torn books, candlelight, eerie", "a swarm of paper moths eats the books", regiao="valecrest"),
 fera("b_rubro1", "Crimson hound", ["crimson hound", "crimson hounds"], "(large dark red hound:1.2), dog, red dust falling from its fur, glowing eyes, walking slowly, red stone corridor, torchlight, looking at viewer, horror", "a crimson hound walks behind, never running", regiao="valecrest"),
 fera("b_vulto1", "Labyrinth shade", ["labyrinth shade", "labyrinth shades"], "tall black shadow figure without a face, very long arms touching both walls, end of a red brick corridor, darkness, vanishing point, horror", "a faceless shade closes the end of the corridor", regiao="valecrest"),
 rival("b_penitente1", "Penitents", ["penitent", "penitents"], "3boys, male focus, monks in torn grey robes, blindfold, rope tying them together, scars, barefoot, walking toward viewer, foggy road, horror", "blindfolded penitents come down the road, roped together", regiao="lumenhold"),
 fera("b_santo1", "Marble saint", ["marble saint", "marble saints"], "(cracked marble statue of a saint:1.3), white stone, halo, one raised arm, mud on its feet, blood on its hand, row of statues, dark cathedral corridor, candlelight, horror, looking at viewer", "one of the marble saints has moved", regiao="lumenhold"),
 fera("b_sonho1", "Dream moths", ["dream moth", "dream moths"], "animal focus, bug, (moths:1.3), three giant soft grey moths with open wings and feathery antennae, glowing dust falling from their wings, a deer sleeping on the moss below, ancient forest, violet light, dreamy, eerie", "grey moths shed glowing dust over a sleeping deer", regiao="greenveil"),
 fera("b_musgo1", "Moss cat", ["moss cat", "moss cats"], "large wild cat, (fur made of green moss and small flowers:1.3), crouching like a mossy rock, stream, green eyes, ancient forest, looking at viewer", "a mossy rock opens its green eyes", regiao="greenveil"),
 fera("b_raiz1", "Root serpent", ["root serpent", "root serpents"], "(giant snake made of twisted tree roots:1.3), bark skin, bursting out of the forest floor, scattered campfire, night, incoming attack, from below", "a serpent of roots bursts up through the camp", regiao="greenveil"),
 fera("b_oco1", "Hollow warden", ["hollow warden", "hollow wardens"], "(wooden skeleton of an elf archer covered with ivy:1.2), aiming an old bow \\(weapon\\) at viewer, glowing green eyes, grown into a tree, ancient forest, mist, horror", "a warden grown into its tree still aims its bow", regiao="greenveil"),
 fera("b_carrapato1", "Stone ticks", ["stone tick", "stone ticks"], "animal focus, bug, (ticks:1.3), many round ticks with grey stone shells and eight short legs crawling on a rusty iron shield, mine tunnel, lantern light, close-up, horror", "stone ticks eat an iron shield", regiao="khar_durim"),
 fera("b_morcego1", "Blind bats", ["blind bat", "blind bats"], "animal focus, (bats:1.3), many large pale bats flying at a lantern, big ears, open mouths, spread wings, dark mine tunnel, incoming attack, horror", "blind bats come for the lamp", regiao="khar_durim"),
 fera("b_ferrugem1", "Rust drake", ["rust drake", "rust drakes"], "(wingless dragon with rust-red scales:1.2), red dust breath, lying on a pile of old nails and swords, deep cavern, orange light, from below", "a rust drake breathes red dust over a bed of nails", regiao="khar_durim"),
 fera("b_poeira1", "Dust foxes", ["dust fox", "dust foxes"], "two sand-colored foxes, bodies fading into dust, tall dry grass, wind, golden light, looking at viewer", "two foxes fade into the dust", regiao="steppes"),
 fera("b_grou1", "Razor cranes", ["razor crane", "razor cranes"], "animal focus, bird, crane \\(animal\\), (giant white crane with metal blade feathers:1.3), long neck, long legs, wings spread, dancing, cut grass around it, steppe, dawn, looking at viewer", "a crane dances with wings like blades", regiao="steppes"),
 fera("b_boi1", "Thunder ox", ["thunder ox", "thunder oxen"], "(massive black ox:1.2), lightning between its horns, stomping, cracked ground, herd behind it, storm clouds, steppe, incoming attack, from below", "a thunder ox stamps and the ground cracks", regiao="steppes"),
 fera("b_leao1", "Grass lion", ["grass lion", "grass lions"], "huge lion, (mane made of long golden grass:1.2), hidden in tall grass, stalking, steppe, sunset, looking at viewer", "a lion with a mane of grass stands up out of the steppe", regiao="steppes"),
 fera("b_bolso1", "Pocket imps", ["pocket imp", "pocket imps"], "three tiny imps, purple skin, little suits, (climbing out of a shadow on the floor:1.2), holding a stolen purse, black glass street, night, comedic", "three little imps climb out of his shadow with his purse", regiao="nocturne"),
 fera("b_cinza1", "Ash hounds", ["ash hound", "ash hounds"], "pack of black hounds, (glowing embers inside cracked ash bodies:1.2), smoke, bell on a collar, grey ash field, red sky, running toward viewer", "ash hounds run through the grey field, embers in their ribs", regiao="nocturne"),
 fera("b_vidro1", "Glass striders", ["glass strider", "glass striders"], "animal focus, bug, (stick insect:1.3), one giant transparent stick insect made of clear glass, six long thin legs, antennae, full body, reflections, black sand beach, overcast, eerie, from below", "something like broken window panes begins to walk", regiao="nocturne"),
 rival("b_viuva1", "Red widow", ["red widow", "red widows"], "1girl, tall woman, red mourning dress, long sleeves, (red veil covering her face:1.2), standing in a grey ash field beside a scarecrow, grey sky, horror", "a woman in a red veil stands beside a scarecrow", neg="cleavage, smile", regiao="nocturne"),
 fera("b_raia1", "Storm rays", ["storm ray", "storm rays"], "(giant manta ray leaping out of a wave:1.2), electricity, lightning, ship deck, night storm, incoming attack, from below", "a storm ray leaps out of the wave", regiao="nocturne"),
 fera("b_newt1", "Steam newts", ["steam newt", "steam newts"], "animal focus, (salamander:1.3), two giant orange and black salamanders lying at the edge of a steaming hot pool, wet skin, four short legs, one tail each, ice on the rocks, snow, steam, eerie", "steam newts smile in the hot pool", regiao="reach"),
 fera("b_corvos1", "Ash crows", ["ash crow", "ash crows"], "flock of black crows, (burning embers in their beaks:1.2), thatched roof on fire, night, smoke, from below", "crows drop burning embers on the roofs", regiao="reach"),
 fera("b_vespavidro1", "Glass wasps", ["glass wasp", "glass wasps"], "animal focus, bug, (wasps:1.3), three giant transparent wasps made of clear glass, long wings, stingers, desert of glass, sun glare, reflections, incoming attack", "wasps of clear glass, almost invisible", regiao="reach"),
 fera("b_raiaceu1", "Sky rays", ["sky ray", "sky rays"], "(giant manta ray flying in the sky:1.3), floating ruins, clouds, huge shadow, rope bridge, sunlight, from below", "a sky ray slides over the edge of the ruins", regiao="reach"),
)


# O IP-Adapter só entra nos retratos extras de NPC com cena mais aberta (corpo mais inteiro, ação, outro ângulo),
# onde a descrição sozinha errava cabelo e rosto. Peso leve (0.35): mais forte lavava as cores e apagava a cena.
# Retratos de busto ficam bons só com a descrição. O Canela não usa: nos testes, só a descrição saiu melhor.
from pedidos import ajustar, vestir
exec(bloco("ajustes"))
PEDE_REF = ("cowboy shot", "full body", "action", "dynamic", "from behind", "surrounded", "wide shot")
def precisa_ref(pedido):
    return False   # desligado: com as descrições detalhadas, o ganho era pequeno e as cores lavavam.
                   # Para religar: return any(m in pedido for m in PEDE_REF)

def _opc(item):
    return dict(item[6]) if len(item) > 6 else {}
_ids = {g[0]: n for n, g in enumerate(GALERIA)}
# Negativo extra das cenas "sensitive" dos retratos (gerar_galeria.py junta ao NEGATIVO pelo campo "neg").
NEG_ECCHI = ""
EXTRAS_PERTO, EXTRAS_LONGE, _EXTRAS_BASE = [], [], []
for pid, p in PERS.items():
    opc = {"grupo": pid, "repetir": 15, **({"regiao": p["regiao"]} if "regiao" in p else {})}
    if pid in _ids:
        gid, tipo, titulo, chaves, requer, pos, *_ = GALERIA[_ids[pid]]
        GALERIA[_ids[pid]] = (gid, tipo, titulo, chaves, requer, ajustar(p["a"], p["base"]), opc)
    else:
        titulo, chaves = p["t"], p["k"]
        GALERIA.append((pid, "npc", titulo, chaves, [], ajustar(p["a"], p["base"]), opc))
        (NOVAS_DEPOIS if pid in _PESSOAS_NOVAS else EXTRAS_LONGE if p.get("longe") else EXTRAS_PERTO).append(pid)  # retrato base de gente nova: cedo, se for de perto
    _EXTRAS_BASE.append(pid)
    for n, (cena, req, *roupa) in enumerate(p["x"], 2):
        xid = f"{pid}{n}"
        quem = vestir(p['c'], roupa[0]) if roupa else p["a"]   # 3º campo: roupa só daquela cena
        pos = ajustar(quem, cena)   # a cena vence a ficha: ver pedidos.py
        ox = dict(opc, ref=pid) if precisa_ref(cena) else dict(opc)
        if "sensitive" in pos:
            ox["neg"] = NEG_ECCHI   # cenas ousadas dos retratos: sem nudez
        GALERIA.append((xid, "npc", titulo, chaves, req, pos, ox))
        (EXTRAS_LONGE if p.get("longe") else EXTRAS_PERTO).append(xid)

# ---------------------------------------------------------------- Imagens criadas durante o jogo (/cena)
# O comando /cena do chat grava aqui cada imagem que você pede, com as palavras-chave que o modelo sugeriu,
# para ela voltar a aparecer quando a cena se repetir. Para tirar uma, apague o item do JSON (e o PNG).
import json as _json
from pathlib import Path as _Path
_cenas = _Path(__file__).resolve().parent / "cenas_do_jogo.json"
if _cenas.exists():
    for _c in _json.loads(_cenas.read_text()):
        GALERIA.append((_c["id"], _c["tipo"], _c["titulo"], _c["chaves"], _c.get("requer", []), _c["pedido"],
                        {"grupo": _c["id"], "repetir": 20}))






# ---------------------------------------------------------------- Arco: sem isto sai espada no lugar, ou um braço a mais
for _n, _g in enumerate(GALERIA):
    if "drawing bow" in _g[5]:
        _o = _opc(_g); _o["neg"] = ", ".join(filter(None, [_o.get("neg"), "extra arms, sword, multiple weapons"])); GALERIA[_n] = (*_g[:6], _o)

# ---------------------------------------------------------------- Homem é homem
# Proibições extras para quem o modelo às vezes desenha feminino: o Canela e os homens, quando não há mulher na cena.
NEG_HOMEM = "1girl, female, breasts"
NEG_CANELA = "1girl, female, breasts, cleavage, androgynous, bald, medium hair, long hair"
GENTE = r"knight|bandit|cultist|soldier|militia|elf|villager|nobles|crowd|people|corpse"
NEG_GOBLIN = "orc, giant, muscular goblin"   # goblin comum é baixo e magro
for _n, _g in enumerate(GALERIA):
    if not _g[5].startswith(("1boy", "2boys", "3boys")) or re.search(r"1girl|2girls|wom[ae]n|female|princess|maid", _g[5]): continue
    if minha(_g[0]) or _g[0].startswith("g_"): continue
    _o = _opc(_g); _o["neg"] = ", ".join(filter(None, [_o.get("neg"), NEG_HOMEM if _g[1] == "npc" else NEG_CANELA,
                                      NEG_GOBLIN if re.search(r"(?<!hob)goblin", _g[5]) and not re.search(r"hobgoblin|goblin king|warlord", _g[5]) and _g[1] != "npc" else ""]))
    if re.search(r"long [\w ]*hair", _g[5]): _o["neg"] = _o["neg"].replace(", medium hair, long hair", "")   # o cabelo comprido é do monstro
    # uma luta contra bicho às vezes saía com dois Canelas; onde há outras pessoas na cena, não entra
    if _g[5].startswith("1boy") and _g[1] == "batalha" and not re.search(GENTE, _g[5]): _o["neg"] += ", 2boys, clone, twins"
    if re.search(r"\bbald\b", _g[5]): _o["neg"] = _o["neg"].replace(", bald", "")   # o careca é o inimigo
    GALERIA[_n] = (*_g[:6], _o)

# ---------------------------------------------------------------- Ordem de geração
# As imagens que você mais deve ver vêm primeiro. O gerador segue esta lista; o que não estiver nela vem
# depois, na ordem do arquivo. Para adiantar uma imagem, mova o id para cima.
_SEU = [

    # agora: caçando insetos na floresta perto de Greywater
    "s_roubo1", "r_besouro", "r_formiga", "s_level1", "c_fork", "r_gen4", "lv3", "s_roubo2", "r_gen5", "lv7",
    "b_beetle1", "b_ant1", "c_redroot", "r_gen7", "s_level2", "b_beetle2", "s_roubo3", "r_gen8", "lv5",
    "b_spider1", "r_aranha", "c_webwood", "b_spider2", "b_hornet", "r_vespa", "b_slime", "b_boar", "r_javali",
    "r_gen6", "r_gen9", "lv4", "lv6", "lv9",
    "b_wolf1", "b_wolf2", "r_lobo", "b_goblin1", "b_goblin2", "b_goblin3", "r_goblin", "lv8",
    "c_glade", "x_aranha", "b_ant2", "b_owlbear", "c_barrow", "b_skel1", "b_skel2", "r_morto",
]
_PERTO = [
    # retratos extras de quem está perto (e os personagens novos dos eventos)
    *EXTRAS_PERTO,
  
    
    # de volta a Greywater e as tramas de perto
    "dunstan", "kell", "pell", "hob", "wenna", "c_wenna", "gideon", "fennick", "isolde", "rook",
    "odile", "juniper", "saffi", "delphine", "mirela", "e_bordel1", "e_bordel2", "e_bordel3",
    "c_mill", "c_stones", "b_cult", "x_vael", "c_raid", "d_rapto1", "d_rapto2", "c_hut", "c_pyre",
    "c_warren", "b_hob", "g_tunel", "g_forja", "g_despensa", "g_xama", "g_jaulas", "g_trono",
    "c_hounds", "b_bandit1", "b_bandit2", "r_humano", "x_carvalho", "x_cervo", "x_acougueiro",
    "c_spire", "x_golem", "crake", "c_moldehall", "d_escravo1", "d_mortos1", "d_mortos2", "d_forca",
    "d_tortura1", "d_tortura2", "d_escravo2", "d_escravo3",
    
]
_PERTO = com_minhas("_PERTO", _PERTO)
_LONGE = [
    # Saltmere (a estrada do sul)
    "c_saltmere", "pip", "aldous", "sabine", "garrick", "lina", "whiskers", "cassius", "oskar", "kessa",
    "c_chainmarket", "c_mermaid", "e_danca1", "e_danca2", "c_seacaves", "x_matriarca", "morra", "x_kraken",
    # o resto do mundo
    "c_valecrest", "c_academy", "ophelia", "kestrel", "lucas", "seraphine", "edmund", "roderic", "sylvara",
    "e_termas1", "e_termas2", "c_lumenhold", "elara", "malachai", "daichi", "sofia", "marcus",
    "c_greenveil", "ilythiel", "ines", "x_basilisco", "c_kharduram", "brannoc", "x_colmeia", "c_steppes", "ulgar",
    "x_vampiro", "c_reach", "c_ashpeaks", "x_dragao", "c_nocturne", "vashkar", "morvaine", "gorrath",
    "ashknight", "dorian",
    # retratos extras de quem está longe
    *EXTRAS_LONGE,
]

# O que você deve encontrar agora, uma imagem de cada assunto antes de repetir qualquer um. Vem antes de tudo.
# São três sessões de 40 (umas 2 horas cada). Cada uma mistura habilidades, bichos, cenas e pessoas. O painel mostra quanto falta da próxima.
SESSOES = [
 ("Na mata, caçando skills", [
    "p_luz1", "n_aranha", "p_casca1", "v_ferido", "p_teia1", "b_goblin4", "v_vigia", "p_chifre1", "n_sapo", "mira6",
    "p_veneno1", "b_wolf3", "v_espreita", "k_fio1", "n_mariposa", "p_luz2", "b_spider3", "v_cozinhar", "p_salto1", "n_lagarto",
    "b_urso1", "nan", "v_neblina", "p_regen1", "k_doente1", "b_gobcaca1", "v_fuga", "p_garra1", "n_cobra", "pip",
    "p_sombra1", "k_preso1", "k_luto1", "n_lebre", "b_bandit3", "p_acido1", "isolde3", "v_mapa", "k_pocao1", "k_morte1",
 ]),
 ("Na vila e na estrada", [
    "v_encruzilhada", "d_rapto2", "p_casca2", "b_skel3", "n_rato", "p_olhos1", "wenna2", "b_guarda1", "v_ossos", "p_forca1",
    "d_escravo2", "b_goblin5", "n_morcego", "v_cripta", "c_falsos2", "p_parede1", "b_capanga1", "v_ninho", "p_teia2", "k_pago1",
    "b_slime2", "v_enterro", "p_rastro1", "b_rat2", "odile5", "k_procurado1", "p_fogo1", "b_mimico1", "n_corvo", "k_fio2",
    "v_forja", "p_rugido1", "b_orc2", "v_pantano", "rook5", "k_livre1", "c_assalto2", "b_troll2", "k_roubado1", "k_preso2",
 ]),
 ("Monstros maiores, habilidades raras", [
    "b_oak2", "p_veneno2", "v_penhasco", "k_mutilado1", "b_ghoul2", "c_poca", "p_cura1", "b_brood2", "saffi5", "v_ritual",
    "b_bugbear1", "p_gelo1", "v_carroca", "b_bking2", "juniper5", "c_peste2", "n_coruja", "p_salto2", "b_goblin6", "v_cachoeira",
    "p_raio1", "delphine4", "x_golem2", "k_curado1", "vintry", "p_acido2", "b_merc1", "v_esgoto", "mirela5", "k_morte2",
    "b_gutrag2", "p_raizes1", "v_neve", "b_escravista1", "n_cervo", "p_trevas1", "c_arena2", "v_biblioteca", "p_forca2", "p_chifre2",
 ]),
]
_AGORA = _CIDADE + _REFAZER + _JA + ["c_miracamp", "x_crawler"] + [i for _, l in SESSOES for i in l]

# Diversificar: em vez de 9 retratos da mesma personagem seguidos, cada assunto (personagem, monstro, tipo
# de cena) ganha poucas imagens por vez, em rodadas (veja os passos 1 a 7 abaixo). As que já existem contam na cota.
# A ordem final está na PRIORIDADE, no fim do arquivo: perto, bichos ao alcance, longe, segundo olhar, quem anda com você, lendas, repetições.
# Sua lista do topo (_SEU) fica como está, na frente. Mude COTA_PERTO / COTA_LONGE para ajustar.
COTA_PERTO, COTA_LONGE = 3, 2
def _diversificar(perto, longe):
    from pathlib import Path
    pasta = Path(__file__).resolve().parent / "galeria"
    grupo = {it[0]: (it[6].get("grupo") if len(it) > 6 else None) or it[0] for it in GALERIA}
    tem = {}
    for gid, gr in grupo.items():   # as suas linhas não contam na cota dos retratos
        if not gid.startswith(_SUAS) and (gid in _AGORA or (pasta / f"{gid}.png").exists()): tem[gr] = tem.get(gr, 0) + 1
    def rodadas(lista):
        conta, saida = dict(tem), []
        for pos, gid in enumerate(dict.fromkeys(lista)):
            if gid in _SEU or gid in _AGORA or gid.startswith(_SUAS) or (pasta / f"{gid}.png").exists(): continue
            gr = grupo.get(gid, gid); n = conta.get(gr, 0); conta[gr] = n + 1
            saida.append((n, pos, gid))
        return sorted(saida)
    p, l = rodadas(perto), rodadas(longe)
    return ([g for n, _, g in p if n < COTA_PERTO]                      # 1) até 3 de cada coisa de perto
            + [g for n, _, g in p if COTA_PERTO <= n < COTA_PERTO + 2]    # 2) mais 2 de cada coisa de perto
            + [g for n, _, g in l if n < COTA_LONGE],                     # 3) até 2 de cada coisa longe
            [g for n, _, g in p if n >= COTA_PERTO + 2]                   # 6) o resto de perto (repetições)
            + [g for n, _, g in l if n >= COTA_LONGE])                    # 7) o resto de longe
_SUAS = PREFIXOS   # os ids das suas linhas (privado/galeria.py)
# suas linhas que estão no meio da lista ficam logo depois do topo, na ordem em que estavam
_SUAS_MEIO = [g for g in dict.fromkeys(_PERTO + _LONGE) if g.startswith(_SUAS) and g not in _SEU]
_perto, _longe = _PERTO + NOVAS_PERTO, _LONGE + NOVAS_LONGE
try:   # o que é de outra região (o orfanato de Saltmere, a corte de Valecrest) vai com as de longe
    from regiao_imagem import regiao as _reg
    _fora = [g[0] for g in GALERIA if g[0] in _perto and _reg(g) and "greywater" not in _reg(g)]
    _perto, _longe = [i for i in _perto if i not in _fora], _longe + _fora
except Exception as _e: print("   aviso: sem o mapa das regiões:", _e)
_variado, _repeticoes = _diversificar(_perto, _longe)
# Bicho que você já pode encontrar vem antes; chefe e lenda, que levam dezenas de níveis para aparecer, vêm depois de tudo que é novo.
# E o segundo retrato de quem mora longe espera o primeiro de todo mundo.
def _nivel():
    import json
    try: B = json.loads((Path(__file__).resolve().parent.parent / "jogo/extensoes/rpg-estado/bestiario.json").read_text(encoding="utf-8"))
    except (OSError, ValueError): return {}
    aqui = {"mata", "campo", "cidade", "estrada", "pantano", "subsolo", "ruina"}   # os terrenos em volta de Greywater
    de = {k.lower(): b["lv"][0] + (0 if aqui & set(b["onde"]) and (not b.get("r") or "greywater" in b["r"]) or b["lv"][0] >= 35 else 100) for b in B for k in b["chaves"]}
    n = {}
    for g in GALERIA:
        l = [de[k.lower()] for k in g[3] if k.lower() in de]
        if l: n[g[0]] = min(l)
    return n
from pathlib import Path
_lv = _nivel(); ALCANCE, LENDA = 22, 35
_k2 = [i for i in _variado if i.startswith("k_")]   # a segunda imagem de cada momento da ficha vem depois das suas linhas
_variado = [i for i in _variado if i not in _k2]
_SUAS_FIM = [g[0] for g in GALERIA if g[0].startswith(_SUAS) and g[0] not in _SEU + _SUAS_MEIO]   # 4) as suas que não estão em nenhuma lista
# 5) uma de cada pessoa, lugar e bicho das outras regiões, alternando os três tipos (na viagem, as da região passam na frente de tudo)
_tipo = {g[0]: g[1] for g in GALERIA}
_filas = [[i for i in NOVAS_DEPOIS if _tipo[i] == t] for t in ("npc", "cena", "batalha")]
_depois = [f[n] for n in range(max(map(len, _filas))) for f in _filas if n < len(f)]
_primeiros = set(_EXTRAS_BASE)
_segundos = [i for i in _variado if i in EXTRAS_LONGE and i not in _primeiros]
_ja_da = sorted((i for i in _variado + _depois if _lv.get(i, 99) <= ALCANCE and _tipo[i] != "npc"), key=lambda i: _lv[i])
_lendas = [i for i in _variado + _depois if LENDA <= _lv.get(i, 0) < 99]
_guarda = set(_segundos + _ja_da + _lendas)
_de_perto = [i for i in _variado if i in _perto and i not in _guarda]
_de_longe = [i for i in _variado if i not in _perto and i not in _guarda]
# quem anda com você: aparece em toda resposta, então as imagens novas dela vêm antes das repetições dos outros
_GRUPO_DELE = DUPLA + [i for i in _repeticoes if re.fullmatch(r"(?:mira|sela)\d+", i)]
# os primeiros retratos do jogo são de antes desta lista: numa instalação nova ainda não existem, e são de quem aparece logo no começo
_COMECO = ["garret", "sela", "jory", "c_greywater", "c_lantern", "c_guild", "wren", "maddy", "hollin", "bran", "hesper", "nellie", "aldo", "vael", "barty", "tobias",
           "varrick", "skarnak", "d_forca2"]
PRIORIDADE = list(dict.fromkeys(_COMECO + _AGORA + _SEU + _SUAS_MEIO + _de_perto + _ja_da + _de_longe + _SUAS_FIM + _k2 + [i for i in _depois if i not in _guarda]
                                + _GRUPO_DELE + _lendas + _segundos + _repeticoes))

