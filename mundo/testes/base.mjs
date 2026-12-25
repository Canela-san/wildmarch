// Carrega o motor e os dados como o jogo faz. Usado pelos outros testes.
import fs from 'node:fs';
export const E = process.env.EXT || new URL('../../jogo/extensoes/rpg-estado/', import.meta.url).pathname;   // EXT=/pasta/ testa uma cópia antes de publicar
export const M = await import(E + 'motor.js'); export const W = await import(E + 'mundo.js'); export const D = await import(E + 'diretor.js'); export const C = await import(E + 'combate.js'); export const EF = await import(E + 'efeitos.js');
const ler = (f) => JSON.parse(fs.readFileSync(E + f));
export const tabela = ler('skills.json'); export const N = ler('narracao.json'); export const B = C.preparar(ler('bestiario.json')); export const dados = D.preparar(ler('tramas.json')); export const mundo = W.preparar(ler('mundo.json'));
C.usarSkills(tabela); export const semente = 'teste';
/** Acaso repetível. */
export function acaso(n) { let a = n; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const op = (x = {}) => ({ jogador: 'Canela', tabela, msgUsuario: 'I attack it', pegarSempre: true, B, N, semente, ...x });
export const ficha = (x = {}) => Object.assign(M.estadoInicial(), { lv: 3, exp: 0, hp: 110, hpMax: 110, mp: 75, mpMax: 75, STR: 5, AGI: 11, INT: 9, VIT: 10, MAG: 15, provisorio: 0, unica: 'Thief (EX)', unicaTexto: 'x',
    skills: [{ nome: 'Hard Carapace', rank: 'E', prog: 1 }, { nome: 'Bioluminescence', rank: 'E', prog: 5 }], lugar: 'Wildmarch, shallow forest', hora: 'late afternoon', dia: 1, com: [] }, x);
export function rodar(testes) { let ok = 0; for (const [nome, f] of testes) { let r; try { r = f(); } catch (e) { r = e.stack; } if (r === true) ok++; else console.log('ERRO', nome, '\n  ', typeof r === 'string' ? r : JSON.stringify(r)); } console.log(`${ok}/${testes.length}`); }
