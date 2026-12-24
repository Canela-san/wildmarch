// Passa uma resposta do modelo pelo motor, com o mundo carregado: node uma.mjs resposta.txt chat.jsonl
import fs from 'node:fs'; import { M, tabela, op } from './base.mjs';
const L = fs.readFileSync(process.argv[3], 'utf8').trim().split('\n').map(JSON.parse).slice(1);
const antes = L.findLast(m => m.extra?.rpg).extra.rpg; const u = L.findLast(m => m.is_user);
const r = M.processar(fs.readFileSync(process.argv[2], 'utf8'), structuredClone(antes), op({ jogador: 'Canela', msgUsuario: u.mes, pegarSempre: true }));
console.log(r.texto); console.log('-----'); console.log(M.paraTexto(r.estado, tabela)); console.log(r.niveis, 'faltou cena:', r.faltouCena, r.estado.com, r.estado.lugar, r.estado.hora);
