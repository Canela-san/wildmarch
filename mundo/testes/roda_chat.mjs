import fs from 'fs';
const EXT = process.env.EXT || new URL('../../jogo/extensoes/rpg-estado', import.meta.url).pathname;
const M = await import(EXT + '/motor.js');
const tabela = JSON.parse(fs.readFileSync(EXT + '/skills.json'));
const L = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').map(JSON.parse).slice(1);
let e = M.estadoInicial(); let u = '';
for (const [i, m] of L.entries()) {
    if (m.is_user) { u = m.mes; continue; }
    if (i === 0) continue;
    const r = M.processar(m.mes, e, { jogador: 'Canela', tabela, msgUsuario: u, pegarSempre: true });
    e = r.estado;
    console.log(`\n<<<<<<<< ${i} >>>>>>>>\n${r.texto}\n---- ${M.paraTexto(e, tabela).split('\n').slice(0, 2).join(' / ')} | skills ${e.skills.map(s => s.nome + s.rank + s.prog)} | quests ${JSON.stringify(e.missoes)}`);
}
