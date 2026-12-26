# A régua de poder do mundo inteiro: níveis, ranks, quanto cada rank vale e como uma skill sobe.
# gerar_estado.py passa isto para o jogo (regras.js). Para criar um rank novo, acrescente em todas as tabelas.
RANKS = ["F", "E", "D", "C", "B", "A", "S", "S+"]          # EX é só para Unique Skill, fica fora da régua

# Rank de alguém = nível. Cada rank são 10 níveis; o S vai até 89 e o S+ começa no 90.
NIVEL_MIN = dict(zip(RANKS, (1, 10, 20, 30, 40, 50, 60, 90)))
QUEM = {
    "F": "villagers, vermin, a lone goblin or wolf; can kill a careless man",
    "E": "trained guards, hunters, hobgoblins; one beats three villagers",
    "D": "veteran adventurers, ogres, owlbears; one can empty a farm",
    "C": "knights, trolls, wyverns; one can break a village",
    "B": "famous champions, basilisks, inquisitors; one can break a town's walls",
    "A": "names known in every kingdom; one decides a battle",
    "S": "living legends, elder monsters; one decides a war",
    "S+": "beyond the scale: Demon Generals, true dragons, things that were gods; armies do not matter",
}

# {p} nas skills: defesa, chance, bônus em %.   {d}: quantas vezes um golpe normal.
PCT = dict(zip(RANKS, (5, 10, 15, 22, 32, 45, 60, 75)))
DANO = dict(zip(RANKS, ("1.2", "1.4", "1.7", "2.1", "2.7", "3.5", "4.5", "6")))

# Como a skill sobe. Uma cópia do mesmo rank vale 3 pontos, uma do rank logo abaixo vale 1, mais fraca não vale nada:
# besouro F leva uma skill até E e um pouco além; para chegar em C é preciso caçar coisa de rank D e C.
# Cópia de rank maior: a skill passa direto para o rank dela. Usar a skill em luta contra alguém do rank dela ou mais: 1 ponto.
# S -> S+ não vem de cópias: só fundindo duas skills S.
# Em cópias do mesmo rank: 3, 4, 6, 8, 10 e 15 (46 do F ao S).
META = dict(zip(RANKS, (9, 12, 18, 24, 30, 45, None, None)))
PONTOS_COPIA = 3

# Diferença de rank: contra alguém de rank maior, cada rank de diferença corta o efeito da skill pela metade.
CORTE_POR_RANK = 0.5
DEFESA_MAX = 75      # % máximo de redução, somando tudo
DEFESA_EXTRA = 0.15  # só a melhor defesa vale inteira; as outras somam 15% do que valem
