// Uso: node vetores.js pasta-da-extensao     Lê galeria.json e atualiza vetores.json (só as legendas que mudaram).
const fs = require('fs'); const path = require('path');
const { criar } = require('./frases.js');
(async () => {
    const pasta = process.argv[2]; const arq = path.join(pasta, 'vetores.json');
    const galeria = JSON.parse(fs.readFileSync(path.join(pasta, 'galeria.json'), 'utf8')).filter(g => g.legenda);
    let velho = {}; try { velho = JSON.parse(fs.readFileSync(arq, 'utf8')); } catch { /* primeira vez */ }
    const novo = {}; let frase = null; let feitas = 0;
    for (const g of galeria) {
        if (velho[g.id]?.t === g.legenda) { novo[g.id] = velho[g.id]; continue; }
        frase ??= await criar();
        novo[g.id] = { t: g.legenda, v: Array.from(await frase(g.legenda), x => Math.round(x * 1e4) / 1e4) }; feitas++;
    }
    fs.writeFileSync(arq + '.tmp', JSON.stringify(novo)); fs.renameSync(arq + '.tmp', arq);
    console.log(`${galeria.length} legendas, ${feitas} novas`);
})();
