// Em que momento uma imagem marcada como adulta poderia sair. O jogo público não tem nenhuma, então a resposta aqui é sempre "nunca".
// Quem quiser as próprias regras põe um intimo.local.js nesta pasta (fica fora do Git), com as mesmas três funções.
// Se houver criança na cena, nenhuma sai, seja qual for a regra.
const CRIANCA = /\b(?:child(?:ren)?|kids?|toddlers?|infants?|bab(?:y|ies)|newborns?|orphans?|orphanage|school(?:girl|boy)s?|teen(?:s|age\w*)?|underage|youngsters?|urchins?|(?:little|young|younger|youngest|small) (?:ones?|girls?|boys?|sisters?|brothers?|daughters?|sons?))\b/i;

const meu = await import('./intimo.local.js').catch(() => null);

/** Existe criança (ou alguém que pode ser) nesta cena? */
export const criancaNaCena = meu?.criancaNaCena ?? ((...textos) => textos.some(t => CRIANCA.test(String(t || ''))));
/** O clima de cada trecho da resposta, ou null quando nada adulto pode sair. */
export const clima = meu?.clima ?? (() => null);
/** Quem está com ele neste trecho. */
export const parceira = meu?.parceira ?? (() => 0);
