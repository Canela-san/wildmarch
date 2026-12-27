// Imagens do jogador usando as habilidades dele. A imagem de uma família (luz, casca, teia...) só entra quando tudo isto bate:
//   1. ele tem uma skill dessa família na ficha;
//   2. ela foi usada agora: ele pediu na mensagem, ou a narração diz o nome dela (as passivas, "so: true", dispensam o pedido);
//   3. uma frase da narração mostra o efeito NELE ("light bursts from your palm"), e não no inimigo nem no cenário.
// A família sai do nome da skill, então vale também para as que o modelo inventa e para as fundidas. A primeira que bater ganha.
const P = '(?:\\w+[ -]){0,3}'; const F = '[^.!?]{0,90}';   // algumas palavras no meio; dentro da mesma frase
const MAO = '(?:palms?|hands?|fingers?|fingertips|fists?|knuckles|wrists?)'; const PELE = '(?:skin|forearms?|arms?|chest|shoulders?|ribs|back|hide|body|flesh)';
const re = (...l) => new RegExp(l.join('|'), 'i');
export const FAMILIAS = {
    veneno: { nome: /poison|venom|toxi|disease|plague|tetanus|sting\b/i,
        sinal: re(`\\byour ${P}(?:venom|poison|toxin)\\b`, `\\byour ${P}(?:blade|dagger|knife|sword|stone|nails|teeth|bite|weapon)\\b${F}\\b(?:venom|poison)`, `\\b(?:the|your) (?:venom|poison|toxin) (?:takes|works|spreads|goes|sinks|does|is (?:already|doing|working)|reaches|finds|runs|climbs)\\b`),
        nao: /\b(?:burns?|climb\w*|spread\w*|crawl\w*|pump\w*) (?:in|into|up|through|toward) (?:your|the) (?:\w+ )?(?:arm|forearm|leg|blood|veins?|elbow|shoulder|hand)\b|\benters your\b/i },
    mente: { nome: /\b(?:mind|thought|psych|psion|telepath|hypno|suggestion|phantasm|illusion|emotion|dominat|memory touch|truth sense|intent sense|sense twist|mental|lull\b)/i,
        sinal: re(`\\byour (?:mind|will|thoughts?|attention)\\b${F}\\b(?:reach\\w*|push\\w*|press\\w*|slid\\w*|slip\\w*|spread\\w*|touch\\w*|close\\w*|sink\\w*|go(?:es)?|open\\w*|find\\w*|brush\\w*|wrap\\w*|into|through)`, `\\byou ${P}(?:reach|push|press|slide|slip|lean|look|listen|step|send|plant)\\b${F}\\b(?:mind|minds|thoughts?|head|skull|will)\\b`, `\\b(?:his|her|its|their) (?:eyes|face|mind|gaze|expression|will)\\b${F}\\b(?:blank|empt\\w*|glaz\\w*|slack\\w*|vacant|unfocus\\w*|go(?:es)? (?:flat|still|soft|quiet)|cracks?|breaks?|gives? way|obeys?)`, '\\bbehind (?:his|her|its|their|your) eyes\\b', '\\b(?:points? of light|the shape of (?:a|his|her|its) (?:mind|thought))\\b') },
    acido: { nome: /acid|corro/i, sinal: re('\\bacid\\b', `\\byour ${P}${MAO}\\b${F}\\b(?:hiss\\w*|smok\\w*|dissolv\\w*|corrod\\w*|sizzl\\w*|melt\\w*)`) },
    corrupcao: { nome: /\bblight|corrupt|\bwither|unmending|black flame|\brot (?!venom)/i,   // antes de fogo (Black Flame) e de cura (Unmending)
        sinal: re(`\\b(?:grey|gray|black|rot|blight|corruption|decay|dark (?:smoke|flame))\\b${F}\\b(?:from|leaves?|around|out of|along|over|under|on) your ${P}(?:${MAO}|touch|blade|dagger|arms?)`, `\\byour ${P}(?:${MAO}|touch|blade|dagger|cut|spear)\\b${F}\\b(?:grey|gray|black|wither\\w*|rot\\w*|blight\\w*|decay\\w*|corrupt\\w*|does not close|will not close|stays open)`, `\\b(?:wound|cut|flesh)\\b${F}\\b(?:does not|will not|refuses to|cannot) (?:close|knit|heal|grow back)`) },
    fogo: { nome: /searing|fire|flam|burn|ember (?!skin)|cinder|blaz|inferno|lava|magma|molten|scorch/i,
        sinal: re(`\\byour ${P}(?:${MAO}|mouth|throat|breath|arms?)\\b${F}\\b(?:fire|flames?|embers?|burn\\w*|blaz\\w*|cinders?|coal)`, `\\b(?:fire|flames?|embers?|cinders?|a live coal)\\b${F}\\b(?:from|leaves?|around|out of|along|over|off) your ${P}(?:${MAO}|mouth|throat|arms?|lips)`, `\\byou breathe (?:out )?(?:\\w+ ){0,3}(?:fire|flames?)\\b`, `\\bwhat you breathe out is (?:fire|flame)`, `\\byou ${P}(?:throw|hurl|fling|spit|loose|send|cast)\\b${F}\\b(?:fire\\w*|flames?|cinders?|coal)`),
        nao: /\b(?:campfire|hearth|torch\w*|candle|stew|hold\w* your hands (?:out )?to|warm\w* your)\b/i },
    gelo: { nome: /frost|\bice\b|icy|freez|frozen|glaci|rime|\bcold\b/i,
        sinal: re(`\\b(?:frost|ice|rime|cold)\\b${F}\\b(?:from|leaves?|around|out of|under|along|beneath) your ${P}(?:${MAO}|touch|grip)`, `\\byour ${P}(?:${MAO}|touch|grip)\\b${F}\\b(?:frost|ice|icy|freez\\w*|frozen)`) },
    raio: { nome: /shock|lightning|electr|static|storm(?! ?cloud)|spark/i,
        sinal: re(`\\b(?:lightning|sparks?|current|electricity|a charge)\\b${F}\\b(?:from|leaves?|around|out of|along|between|over|down) your ${P}(?:${MAO}|arms?|skin)`, `\\byour ${P}(?:${MAO}|arms?|skin)\\b${F}\\b(?:crackl\\w*|sparks?|lightning|electric\\w*)`) },
    vento: { nome: /wind blade|air (?:cut|blade|slash)|razor wind/i,
        sinal: re(`\\b(?:air|wind)\\b${F}\\b(?:from|leaves?|off) your ${P}(?:${MAO}|arms?)`, `\\byour ${P}(?:${MAO}|arms?)\\b${F}\\b(?:the air|wind)\\b`, `\\byou ${P}(?:cut|slash|slice|sweep)\\b${F}\\b(?:the air|wind)\\b`) },
    pedra: { nome: /stone spike|earth spike|rock (?:spear|lance)|spike.{0,8}stone/i,
        sinal: re(`\\b(?:stones?|spikes?|earth|ground|rock)\\b${F}\\b(?:stands? up|bursts?|erupts?|rises?|shoots? up|comes? up|splits?|drives? up)\\b`) },
    luz: { nome: /biolum|\blight (?!step|body)|lumin|glow|radian|flash|siren light|\blight$|halo|dawn/i,
        sinal: re(`\\byour ${P}(?:${MAO}|skin|eyes|body|arms?|chest|veins)\\b${F}\\b(?:glow\\w*|shin(?:e|es|ing)\\b|shimmer\\w*|flar\\w*|flash\\w*|lights? up|lit up|ignit\\w*|puls\\w*|luminous|burst\\w* (?:with|into) (?:\\w+ )?light)`, `\\b(?:light|glow|flash|radiance|flare)\\b${F}\\b(?:from|off|out of|around|between|in|over|above) your ${P}(?:${MAO}|skin|eyes|body|arms?|chest)`, `\\byou (?:flare|flash|glow|blaze|light up)\\b`),
        nao: /\b(?:lantern|lamp|torch\w*|candle|window|shutters?|sun\w*|moon\w*|falls? (?:on|onto|over|across) your|fire\w*|flames?)\b/i },
    trevas: { nome: /shadow bolt|dark (?!vision)|darkness|curse|hex|void|abyss|necrotic/i,
        sinal: re(`\\b(?:dark(?:ness)?|shadows?|black\\w*|cold)\\b${F}\\b(?:gather\\w*|leaves?|from|around|out of|in|between|over) your ${P}(?:${MAO}|arms?|touch)`, `\\byour ${P}(?:${MAO}|curse|bolt)\\b${F}\\b(?:dark(?:ness)?|shadows?|black\\w*)`) },
    enxame: { nome: /swarm (?!tactics)|hive|larva|insect (?:command|king|lord)|vermin/i,
        sinal: re(`\\b(?:swarm|beetles|ants|insects|wasps|moths|larvae|legs and wings)\\b${F}\\b(?:obey\\w*|answer\\w*|listen\\w*|wait\\w*|gather\\w*|circle\\w*|come\\w*|rise\\w*|turn\\w*)\\b`, `\\byour ${P}(?:swarm|larvae?|insects)\\b`) },
    mortos: { nome: /command dead|necro|undead|raise|grave|corpse/i,
        sinal: re(`\\b(?:bones?|skeletons?|corpses?|the dead|body|bodies)\\b${F}\\b(?:rise\\w*|stand\\w*|obey\\w*|turn\\w*|wait\\w*|climb\\w*|sit\\w* up|assembl\\w*|get\\w* up)`) },
    raizes: { nome: /root|vine|branch|bramble|thorn (?!skin)|seed|forest ward|wood/i,
        sinal: re('\\b(?:roots?|vines?|brambles?|branches|thorns?)\\b' + F + '\\b(?:burst\\w*|seiz\\w*|grab\\w*|rise\\w*|wrap\\w*|clos\\w*|answer\\w*|coil\\w*|tighten\\w*|climb\\w*)') },
    teia: { nome: /web|silk|thread|net throw|spinner/i,
        sinal: re(`\\b(?:silk|web\\w*|strands?|threads?|net)\\b${F}\\b(?:from|leaves?|off|out of) your ${P}(?:${MAO}|arms?)`, `\\byour ${P}(?:web|silk|strands?|threads?|net|line)\\b`, `\\byou ${P}(?:shoot|fire|fling|spray|cast|loose|send|throw|spit|spin|swing|climb|drop)\\b${F}\\b(?:web|silk|strands?|threads?|net|line)\\b`),
        nao: /\b(?:holds?|stick\w*|tangl\w*|trap\w*|cling\w*|wrap\w*) (?:to |around |on )?(?:you\b|your)|\bcut\w* (?:yourself|your\w*) (?:free|loose)|\byou (?:saw|cut|hack|tear) at\b/i },
    nevoa: { nome: /mist|spirit body|phase|ghost form|incorporeal|slime split|smoke form/i,
        sinal: re(`\\byour ${P}(?:body|arms?|edges|chest|hands?|outline|flesh|shape)\\b${F}\\b(?:mist|smoke|fog|vapor|nothing|thin\\w*|come\\w* apart|dissolv\\w*)`, `\\byou (?:become|turn (?:in)?to|dissolve|come apart|thin)\\b`, `\\b(?:goes|passes|cuts|swings|slides) (?:straight |right |clean )?through (?:you\\b|the (?:place|space|air) where you)`) },
    sangue: { nome: /blood drain|blood burst|sap drain|life drain|leech|vampir|devour/i, sinal: re(`\\bblood\\b${F}\\b(?:into (?:you|your)|warm|thread|flows?|rises?)`, `\\byou (?:drink|drain|swallow)\\b`, `\\byour ${P}(?:fist|hand|fingers)\\b${F}\\b(?:wound|scratch|cut|bite)\\b${F}\\b(?:opens?|bursts?|answers?|tears?)`), nao: /\byour (?:own )?blood\b/i },
    rugido: { nome: /war cry|roar|shriek|howl|scream|thunderclap|terrif|battle cry|bellow/i, sinal: re(`\\byour (?:roar|cry|shout|howl|scream|voice|shriek|yell|bellow)\\b`, `\\byou (?:\\w+ ){0,2}(?:roar|howl|bellow|shriek|scream)\\b`) },
    // Clicker, Echo Call e o que sair delas. "You hear a click" é de outro
    som: { nome: /click|echo call|sonic|\bsounds?\b|resonan|\bhum\b|buzz|chorus|mimicry|\bvoices?\b|whistle|chime|frequenc|vibrat|shatterscream|dead note|many mouths/i,
        sinal: re(`\\byou ${P}(?:click|hum|buzz|whistle|shriek)\\b`, `\\byou ${P}(?:releas\\w*|let|unleash\\w*|emit\\w*|send|loose|make|throw|push|force|give)\\b${F}\\b(?:clicks?|clicking|hum|humming|buzz\\w*|shriek|sounds?|pulse|frequency|note|whistle|noise|burst of (?:sound|noise)|sound ?waves?|echo\\w*)\\b`,
            `\\b(?:sounds?|clicks?|clicking|pulse|hum|shriek|buzz\\w*|noise|note|sound ?waves?|frequency)\\b${F}\\b(?:from|out of|leaves?|past|between|behind|in) your ${P}(?:throat|mouth|lips|lungs|teeth|tongue|chest)\\b`, `\\byour ${P}(?:clicks?|clicking|hum|buzz\\w*|pulse|sonic|echo\\w*|sound ?waves?|shriek|frequency)\\b`, `\\bthe echo(?:es)?\\b${F}\\b(?:com\\w*|return\\w*|bounc\\w*|draws?|paints?|shows?|tells?|maps?)`),
        nao: /\byou (?:\w+ )?(?:hear|heard|listen|catch|feel|recogni[sz]e)\b|\byour (?:own |exact )?(?:voice|words?|name)\b|\b(?:its|their|the (?:creature|beast|monster|thing)'s) (?:\w+ ){0,2}(?:click\w*|hum|buzz\w*|song|shriek|voice)/i },
    tremor: { nome: /thunder hoof|stomp|quake|tremor|earth(?!worm)/i, sinal: re(`\\byou (?:\\w+ ){0,3}(?:stamp|stomp|bring your (?:foot|boot|heel) down)\\b`, `\\byour (?:foot|boot|heel)\\b${F}\\b(?:ground|floor|earth|stone)\\b`) },
    casca: { nome: /carapace|shell|\bhide\b(?! tracks)|iron skin|stone skin|scale|bone (?:ward|body)|ember skin|thorn skin|harden|bark|armor(?!er)/i, so: true,
        sinal: re(`\\byour ${P}${PELE}\\b${F}\\b(?:harden\\w*|turns? (?:hard|dark|to (?:shell|stone|iron))|ridged|like (?:a |an )?(?:shell|chitin|iron|stone|slate|beetle)|shell|chitin|plates?|carapace)\\b`, `\\b(?:blade|knife|dagger|sword|axe|claws?|teeth|fangs|arrow|spear|jaws|mandibles?|club|stinger)\\b${F}\\b(?:skids?|scrapes?|glances?|slides?|bounces?|skitters?|rings?|finds? shell|stops?)\\b[^.!?]{0,25}\\b(?:off|against|across|on|from) your\\b`, `\\byour (?:carapace|shell|hardened skin)\\b`),
        nao: /\b(?:opens?|tears?|cuts?|rips?) (?:your|into|through)\b/i },
    salto: { nome: /\bleap|jump|pounce|bound\b|spring(?! water)/i, sinal: re(`\\byou (?:\\w+ ){0,3}(?:leap|jump|spring|vault|soar|bound|launch yourself)\\b`, `\\byour (?:leap|jump)\\b`), nao: /\b(?:awake|to your feet|at (?:a|every) (?:sound|noise|shadow))\b/i },
    voo: { nome: /flight|\bfly|wind step|skywalk|glide|light body|wings?\b|gust/i, sinal: re(`\\byou (?:\\w+ ){0,3}(?:fly|float|glide|hover|hang in the air|step on(?:to)? (?:the )?(?:air|wind)|rise|weigh)\\b`, `\\b(?:wind|air)\\b${F}\\b(?:holds?|carr(?:y|ies)|lifts?) you\\b`, `\\byour (?:feet|boots) (?:leave|do not touch|barely touch)\\b`) },
    chifre: { nome: /charge|\bram\b|\brush\b|tackle|\bhorn|gore/i, sinal: re(`\\byou (?:\\w+ ){0,3}(?:charge|ram|barrel|hurtle)\\b`, `\\byou lower your (?:head|shoulder)\\b`, `\\byour (?:charge|shoulder)\\b${F}\\b(?:into|hits?|slams?|drives?|through|takes?)\\b`) },
    parede: { nome: /wall|climb|gecko|spider step|cling/i, sinal: re(`\\byou (?:\\w+ ){0,3}(?:climb|crawl|cling|scale|go up)\\b${F}\\b(?:wall|stone|ceiling|trunk|bark|rock|cliff|side|tower)\\b`, `\\byour ${P}${MAO}\\b${F}\\b(?:stick|hold|cling|grip|purchase)\\b`) },
    sombra: { nome: /sneak|silent|camoufl|light step|ambush|stealth|^shadow (?!bolt|pocket)|invisib|unseen|scent ghost|hide (?:in|tracks)|muffle|faint presence|vanish|after ?image|slip free|vital point|assassinat|last breath|nightwalker|status veil|overlooked/i,
        sinal: re(`\\byou (?:\\w+ ){0,4}(?:melt|slip|creep|vanish|blend|fade|sink into|press yourself|become part)\\b`, `\\b(?:does not|doesn't|do not|don't|never|nobody|no one|neither)\\b[^.!?]{0,40}\\b(?:sees?|notices?|hears?)\\b`, '\\b(?:unseen|unnoticed|invisible|transparent)\\b', `\\byour (?:shadow|outline|afterimages?|footprints|prints|tracks|trail|steps|wrists)\\b`, `\\byou ${P}(?:step|come|climb|walk) out of ${P}(?:shadow|dark|darkness|smoke)\\b`, `\\b(?:black )?smoke\\b${F}\\byou\\b`, `\\byour (?:blade|dagger|knife|hand)\\b${F}\\b(?:from behind|throat|mouth|back|kidney|ribs|nape)\\b`) },
    unica: { nome: /borrowed shadow|nailed shadow|pale twin/i, sinal: re('\\bshadow\\b', `\\b(?:copy|twin|double) of (?:you|yourself)\\b`, `\\byour (?:twin|copy|double)\\b`) },
    olhos: { nome: /night vision|keen eyes|dark ?(?:sight|vision)|echo sight|eyes? of|hawk ?eye/i, sinal: re(`\\byour eyes\\b${F}\\b(?:adjust\\w*|glow\\w*|gather\\w*|drink\\w*|catch\\w*|pierc\\w*|pick\\w*|find\\w*)`, '\\bthe (?:dark|darkness|night)\\b' + F + '\\b(?:opens?|thins?|gives? way|turns? (?:grey|green|silver)|is no longer)\\b', `\\byou (?:can )?see\\b${F}\\b(?:in the dark|as if it were day|clearly)`) },
    rastro: { nome: /track|keen nose|scent(?! ghost)|life sense|door sense|hunter'?s? (?:sense|instinct)|memory sap/i,
        sinal: re(`\\b(?:trail|tracks?|prints?|scent|smell)\\b${F}\\b(?:tells?|says?|leads?|goes|runs?|speaks?|pulls?|opens?)\\b`, `\\byou (?:\\w+ ){0,2}(?:read|follow|kneel|smell|sniff|crouch)\\b${F}\\b(?:trail|tracks?|prints?|ground|scent|mud|air)\\b`) },
    regen: { nome: /regenerat|hibernat|royal jelly|self.?heal|recovery|second wind/i, so: true,
        sinal: re(`\\b(?:edges of the|your|the) (?:\\w+ ){0,2}(?:wounds?|cuts?|gash(?:es)?|flesh|skin|bite|burns?|scratch(?:es)?)\\b${F}\\b(?:clos\\w*|knit\\w*|seal\\w*|mend\\w*|heal\\w*|pull\\w* (?:back )?together)`), nao: /\b(?:not|never|won't|doesn't|refuses? to) (?:\w+ )?(?:clos|knit|seal|mend|heal)/i },
    cura: { nome: /^heal|heal(?:ing)? (?:touch|hands?|light)|mending|\bcure|lay on hands|blessing/i, sinal: re(`\\byour ${P}${MAO}\\b${F}\\b(?:warm\\w*|glow\\w*|light|gold\\w*|heal\\w*|clos\\w*)`, `\\b(?:wound|cut|bleeding)\\b${F}\\b(?:under|beneath) your ${P}${MAO}`) },
    garra: { nome: /mandible|claw|maul|fang|\bbite\b|\bjaws?\b|iron grip|crush(?:ing)? grip|pincer|talon|line cutter/i,
        sinal: re(`\\byour ${P}(?:${MAO}|jaws?|teeth|grip|claws?)\\b${F}\\b(?:clamp\\w*|clos\\w*|crush\\w*|snap\\w*|crack\\w*|tear\\w*|rip\\w*|sink\\w*|lock\\w*)`) },
    forca: { nome: /brute|strength|crushing blow|might|titan|giant'?s|iron muscles/i, sinal: re(`\\byou (?:\\w+ ){0,3}(?:lift|heave|hoist|shoulder|smash|shatter|crush|hurl|wrench|tear)\\b`, `\\byou get your (?:shoulder|back|hands) under\\b`, `\\byour (?:blow|fist|arms?)\\b${F}\\b(?:ground|cracks?|shatters?|lifts?)`) },
};
const SOLTA = new Set('hard body touch shot form sense step keen skin blow command night light dark self the of and iron great true lesser greater'.split(' '));   // palavras de nome de skill que sozinhas não dizem nada
const NEGA = /\b(?:you (?:do not|don't|did not|cannot|can't|could)|without|instead of|nothing happens|refuses? to|fails? to|let (?:your|the) (?:\w+ )?(?:hands?|light) (?:stay|fade)|(?:keep|kept|stays?) (?:\w+ ){0,3}hidden|would be)\b/i;

/** Família de uma skill pelo nome, ou null. */
export function familiaDe(nome) { for (const [f, x] of Object.entries(FAMILIAS)) if (x.nome.test(nome)) return f; return null; }

/** O que ele usou nesta resposta: Map família -> { k: trecho, forca }. narr: trechos da narração; m: { pedido, estado, antes }. */
export function poderes(narr, m) {
    const usos = new Map(); const minhas = (m.antes?.skills?.length ? m.antes : m.estado)?.skills || []; if (!minhas.length) return usos;
    const pedido = String(m.pedido || '').replace(/["“][^"”]*["”]/g, ' '); const pergunta = /^\s*(?:can|could|would|what|how|should|is|are|does|do)\b[^.!]*\?\s*$/i.test(pedido);
    for (const s of minhas) {
        const f = familiaDe(s.nome); if (!f || usos.get(f)?.forca >= 0.8) continue; const x = FAMILIAS[f];
        const nome = new RegExp(`\\b${s.nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        const palavras = s.nome.toLowerCase().split(/[\s-]+/).filter(p => p.length > 2 && !SOLTA.has(p));
        const pediu = !pergunta && (nome.test(pedido) || x.nome.test(pedido) || palavras.some(p => new RegExp(`\\b${p}(?:s|es|ing|ed)?\\b`, 'i').test(pedido)) || PEDE[f]?.test(pedido));
        narr.forEach((n, k) => {
            const dito = nome.test(n.texto); if (!pediu && !dito && !x.so) return;
            for (const frase of n.texto.split(/(?<=[.!?…])\s+/)) {
                if (!x.sinal.test(frase) || x.nao?.test(frase) || NEGA.test(frase)) continue;
                const forca = 0.5 + (pediu ? 0.2 : 0) + (dito ? 0.1 : 0); if (!usos.has(f) || forca > usos.get(f).forca) usos.set(f, { k, forca });
                break;
            }
        });
    }
    return usos;
}
// jeitos de pedir sem dizer o nome da skill
const PEDE = {
    sombra: /\b(?:hid(?:e|ing)|sneak\w*|invisible|shadows?|vanish\w*|behind|unseen|quiet\w*|silent\w*|tracks|ropes)\b/i,
    mente: /\b(?:minds?|psychic\w*|mental\w*|thoughts?|telepath\w*|hypno\w*|illusions?|(?:read|control|break) (?:him|her|them))\b/i,
    teia: /\b(?:weav\w*|spin(?:ning)?|swing\w*|webs?|silk)\b/i, veneno: /\b(?:venom\w*|poison\w*|toxin\w*|antidote|brew\w*)\b/i,
    luz: /\b(?:my light|glow|light up|blind (?:it|him|her|them)|dazzle|flash)\b/i, sombra: /\b(?:sneak|hide|creep|slip past|stay (?:low|hidden|quiet)|unseen)\b/i, olhos: /\b(?:in the dark|look around|my eyes)\b/i,
    rastro: /\b(?:track|trail|footprints?|read the ground|sniff|smell)\b/i, parede: /\bclimb\b/i, forca: /\b(?:lift|smash|break (?:it|down)|carry)\b/i, sangue: /\bdrain|drink (?:its|his|her) blood\b/i, mortos: /\b(?:skeleton|corpse|the dead)\b/i,
    fogo: /\b(?:burn|set (?:it|him|them) on fire)\b/i, corrupcao: /\b(?:corrupt\w*|blight\w*|rot (?:it|him|her|them)|wither)\b/i, gelo: /\bfreeze\b/i, garra: /\b(?:bite|crush|catch the blade)\b/i, som: /\b(?:high[- ]intensity|loud(?:est)?|sound|noise|click\w*|hum(?:ming)?|buzz\w*|scream|shriek)\b/i, voo: /\b(?:fly|glide)\b/i, cura: /\bheal\b/i, chifre: /\b(?:charge|ram)\b/i,
};
