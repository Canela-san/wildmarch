// Imagens de momento, do começo ao fim: a resposta crua passa pelo motor, a ficha muda e a imagem certa sai. Sem modelo. Uso: node momentos.mjs
import { execFileSync } from 'node:child_process'; import { M, E, mundo, ficha, op } from './base.mjs';
const { preparar, escolher } = await import(E + '../rpg-imagens/escolha.js');
const PY = `import sys,json; sys.path.insert(0,'${new URL('../../retratos', import.meta.url).pathname}')
import galeria as G; from legendas import legenda; from adultas import adulta; from regiao_imagem import regiao
print(json.dumps([{"id":g[0],"tipo":g[1],"titulo":g[2],"chaves":g[3],"requer":g[4],"legenda":legenda(g),"adulta":adulta(g),"regiao":regiao(g),"arquivo":"x",**{k:v for k,v in (g[6] if len(g)>6 else {}).items() if k not in("neg","ref","legenda","regiao")}} for g in G.GALERIA if not adulta(g)]))`;
const galeria = preparar(JSON.parse(execFileSync('python3', ['-c', PY], { maxBuffer: 5e7 }).toString()));
let ok = 0, n = 0;
/** resposta crua -> motor -> escolha. quer: regex do id de momento, ou '' para nenhum. */
function caso(nome, texto, quer, x = {}, msg = 'I look around', cena = 'Day 1, night | Greywater, back alley | With: nobody | HP 60/110 | MP 60/75', dado) {
    const antes = ficha({ lugar: 'Greywater, back alley', regiao: 'greywater', hp: 60, hpMax: 110, cobre: 212, itens: ['rough tunic', 'iron dagger', 'health potion x2'], missoes: [{ nome: 'Rat cull', obj: '', feita: false }], ...x });
    const r = M.processar(`${texto}\n\n[Scene: ${cena}]`, antes, op({ M: mundo, msgUsuario: msg, dado }));
    const ids = escolher({ mes: r.texto, pedido: msg, estado: { regiao: 'greywater', ...r.estado }, antes }, galeria, { vistos: new Map(), grupos: new Map(), i: 1 }, []).map(i => i.id); const k = ids.filter(i => i.startsWith('k_'));
    n++; const certo = quer ? k.length >= 1 && k.every(i => new RegExp(`^(?:${quer})$`).test(i)) : !k.length; ok += certo; if (!certo) console.log('ERRO', nome, `| quer ${quer || 'nada'} | saiu ${ids.join(', ') || 'nada'} | cond ${r.estado.condicoes}`);
}
const S = (l) => `**[System] ${l}**`; const CHUVA = 'Rain ticks on the barrels, and the lane goes on being a lane.';
caso('Mira morre', `The spider drops on Mira before she can turn. Its fangs go in under her jaw. She does not scream.\n\n${S('Mira Thornwood has died.')}\n\nHer hand opens. The bow falls into the leaves.`, 'k_luto[12]', { com: ['Mira Thornwood'] });
caso('morre alguém que ele não conhece', `They hang the deserter at noon. The rope creaks for a while.\n\n${S('Kael has died.')}\n\n${CHUVA}`, '', { com: ['Mira Thornwood'] }, undefined, 'Day 1, noon | Greywater, square | With: Mira Thornwood | HP 60/110 | MP 60/75');
caso('procurado', `Your face is on the board, badly drawn, with a price under it in red ink.\n\n${S('You are now wanted in Greywater. Bounty: 5 silver.')}\n\n${CHUVA}`, 'k_procurado[12]');
caso('cartaz de outro', `The clerk pins up a sheet and smooths it with his thumb.\n\n${S('Wanted: Garrick Vane, dead or alive. Bounty: 2 gold.')}\n\n${CHUVA}`, '');
caso('febre', `You cannot stop shaking, and it is not the cold. The water in the cup shakes with you.\n\n${S('Condition gained: Marsh fever.')}\n\n${CHUVA}`, 'k_doente[12]');
caso('tonto não é doente', `Your ears ring and the wall leans over you for a moment.\n\n${S('Condition gained: Dazed.')}\n\n${CHUVA}`, '');
caso('perdeu a mão', `The axe falls. Your left hand stays on the block, and it takes you a moment to understand whose it is.\n\n${S('Permanent injury: left hand severed.')}\n\n${CHUVA}`, 'k_mutilado1');
caso('perdeu um olho', `The hook goes in and comes out, and half of the world goes with it. Your eye is on the floor.\n\n${S('You have lost your left eye.')}\n\n${CHUVA}`, 'k_mutilado2');
caso('marca de escravo não é mutilação', `The iron is white when it comes out of the coals. The smell is you.\n\n${S('Condition gained: Slave brand.')}\n\n${CHUVA}`, '');
caso('escapou', `The chain drops into the straw. The door is open and nobody is in the corridor. You run until the street takes you.\n\n${S('You have escaped.')}\n\n${CHUVA}`, 'k_livre[12]', { condicoes: ['Captive'] }, 'I slip the chain and run');
caso('recompensa', `She counts the tails twice, writes something, and pushes the coins across the wood.\n\n${S('Quest completed: Rat cull. Reward: 3 silver. +20 EXP.')}\n\n${CHUVA}`, 'k_pago[12]');
caso('aceitar missão não é pagamento', `He pins the paper back and says the well has been sour since autumn.\n\n${S('Quest accepted: The Sour Well. Reward: 4 silver.')}\n\n${CHUVA}`, '');
caso('poção', `You bite the cork off and drink. It tastes of rust and mint, and the hole in your side stops leaking.\n\n${CHUVA}`, 'k_pocao[12]', {}, 'I drink a health potion');
caso('vendeu a poção', `The apothecary holds the bottle to the light and names a price.\n\n${S('Item sold: health potion.')}\n${S('+20 silver.')}\n\n${CHUVA}`, '', {}, 'I sell a health potion');
caso('curandeiro', `The healer presses two fingers along your side, sets the ribs and binds your chest with linen strips. It hurts less already.\n\n${CHUVA}`, 'k_curado[12]', { condicoes: ['Cracked ribs'], feridas: [{ n: 'Cracked ribs', ate: 4 }] }, 'I pay the healer to treat my ribs');
caso('roubado', `A hand is in your pocket and then it is gone, and so is the weight on your belt.\n\n${S('Item lost: coin purse.')}\n\n${CHUVA}`, 'k_roubado[12]');
caso('pagou caro não é roubo', `You count the coins out for the room and the bath, and the innkeeper bites every one.\n\n${S('-200 copper.')}\n\n${CHUVA}`, '', {}, 'I pay for the room');
caso('preso leva tudo: é captura, e não roubo', `A sack comes down over your head. Your wrists are tied behind you with wet rope.\n\n${S('You have been captured by slavers.')}\n\n${CHUVA}`, 'k_preso[12]');
caso('morreu: só a imagem da morte', `The blade goes in under your ribs, and the sky is suddenly very large.\n\n${S('HP -60.')}\n${S('You have died.')}\n\nThe last thing you see is the rain coming down.`, 'k_morte[12]', {}, 'I charge', undefined, { tipo: 'luta', res: 'ruim', p: 20, dano: 60 });
const FORJA = 'Day 5, morning | Greywater, the forge | With: nobody | HP 110/110 | MP 60/75';
caso('a adaga fica pronta', `Bran unwraps the cloth and puts it into your hand without a word.\n\n${S('Item obtained: Nest mother fang dagger with a venom groove (C).')}\n\n${CHUVA}`, 'k_arma[12]', {}, 'I collect my dagger', FORJA);
caso('a armadura fica pronta', `The tanner turns you round once and pulls a strap tight.\n\n${S('Item obtained: nest-silk leather armor (D).')}\n\n${CHUVA}`, 'k_armadura[12]', {}, 'I collect my armor', FORJA);
caso('uma faca de cozinha não é a obra-prima', `He gives you a knife for the bread.\n\n${S('Item obtained: small knife.')}\n\n${CHUVA}`, '', {}, 'I take the knife', FORJA);
caso('comprou facas de arremesso', `He counts six into the belt and rolls it shut.\n\n${S('Item bought: steel throwing knives x6. -3 silver.')}\n\n${CHUVA}`, 'k_facas1', { cobre: 900 }, 'I buy throwing knives', FORJA);
caso('vendeu a seda', `She holds the cloth to the window for a long time, and then she pays.\n\n${S('Item sold: silk gown. +8 silver.')}\n\n${CHUVA}`, 'k_seda[12]', { itens: ['silk gown'] }, 'I sell the gown', FORJA);
caso('vendeu o troféu', `The clerk stops writing. The whole room comes to look.\n\n${S('Item sold: royal spinneret of a Nest mother (E trophy). +25 silver.')}\n\n${CHUVA}`, 'k_trofeu1', { itens: ['royal spinneret of a Nest mother (E trophy) x2'] }, 'I sell one spinneret', FORJA);
caso('passou a pomada', `You rub it in. It stings, and then it is only skin.\n\n${CHUVA}`, 'k_remedio[12]', { itens: ['burn salve'], condicoes: ['Burned hand'], feridas: [{ n: 'Burned hand', ate: 40 }] }, 'I use the burn salve', FORJA);
caso('conversa comum', `Mother Hesper stirs the pot and says nothing for a long time. The cat looks at you, then at the door.\n\n${CHUVA}`, '');
console.log(`${ok}/${n}`); process.exit(ok === n ? 0 : 1);
