// Tradução do pedido para outros modelos. Uso: node formato.cjs
const F = require('../../jogo/plugins/rpg-fila/formato.js'); let ok = 0, n = 0; const T = (nome, v) => { n++; if (v) ok++; else console.log('ERRO', nome); };
const P = '[SYSTEM_PROMPT]rules[/SYSTEM_PROMPT][INST]hi[/INST]You wake.</s>[SYSTEM_PROMPT]lore[/SYSTEM_PROMPT][INST]I run[/INST][SYSTEM_PROMPT]note[/SYSTEM_PROMPT]';
T('turnos', F.turnos(P).map(x => x.quem).join() === 'system,user,model,system,user,system');
const g = F.gemma(P); T('sem marca antiga', !/INST|SYSTEM_PROMPT|<\/s>/.test(g)); T('termina na vez do modelo', g.endsWith('<|turn>model\n<|channel>thought\n<channel|>')); T('fala do modelo fechada', g.includes('<|turn>model\nYou wake.<turn|>\n'));
const c = F.gemma(`${P}You run fast.\n\nYou`); T('continuação segue o texto', c.endsWith('<channel|>You run fast.\n\nYou'));
const a = F.gemma('[SYSTEM_PROMPT]rules[/SYSTEM_PROMPT][INST]hi[/INST]You wake.</s>'); T('a leitura antecipada é começo do pedido', F.gemma('[SYSTEM_PROMPT]rules[/SYSTEM_PROMPT][INST]hi[/INST]You wake.</s>[INST]go[/INST]').startsWith(a.replace(/<\|turn>model\n<\|channel>thought\n<channel\|>$/, '')));
T('Cydonia não muda', F.traduzir({ prompt: P }, 'koboldcpp/TheDrummer_Cydonia-24B').prompt === P); const t = F.traduzir({ prompt: P, stop: ['</s>', '\nCanela:', '[INST]'] }, 'koboldcpp/MeroMero-26B-A4B'); T('paradas', t.stop.includes('<turn|>') && t.stop.includes('\nCanela:') && !t.stop.includes('</s>'));
// as outras famílias: cada uma com as suas marcas, sem sobrar nenhuma do Mistral, e terminando na vez do modelo
for (const [fam, fim] of [['gemma', '<start_of_turn>model\n'], ['chatml', '<|im_start|>assistant\n'], ['llama3', '<|start_header_id|>assistant<|end_header_id|>\n\n'], ['command', '<|CHATBOT_TOKEN|>'], ['glm', '<|assistant|>\n']]) {
    const x = F.traduzir({ prompt: P, stop: ['</s>', '\nCanela:'] }, 'qualquer', { formato: fam }); T(`${fam}: sem marca antiga`, !/INST|SYSTEM_PROMPT|<\/s>/.test(x.prompt)); T(`${fam}: vez do modelo`, x.prompt.endsWith(fim)); T(`${fam}: tem tudo`, ['rules', 'hi', 'You wake.', 'lore', 'I run', 'note'].every(p => x.prompt.includes(p)));
    T(`${fam}: paradas`, x.stop.includes('\nCanela:') && !x.stop.includes('</s>') && F.FAMILIAS[fam].para.every(s => x.stop.includes(s))); T(`${fam}: continuação`, F.escrever(`${P}You run`, fam).endsWith('You run'));
}
T('gemma antigo não tem turno de sistema', !/<start_of_turn>system/.test(F.escrever(P, 'gemma'))); T('quem pensa em voz alta começa com o pensamento fechado', F.escrever(P, 'chatml', true).endsWith('<think>\n\n</think>\n\n')); T('a anotação vence o nome', F.traduzir({ prompt: P }, 'gemma-4', { formato: 'chatml' }).prompt.includes('<|im_start|>'));
console.log(`${ok}/${n}`); process.exit(ok === n ? 0 : 1);
