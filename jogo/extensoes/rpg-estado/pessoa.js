// A história é contada a "you". Às vezes o modelo escorrega e escreve "Canela replies, his voice steady": aqui isso volta para a segunda pessoa.
// Só mexe no que o narrador diz do jogador, nunca dentro de aspas nem nas linhas do Sistema. Testes: mundo/testes/cena.mjs
const esc = (t) => String(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const IRREGULAR = { is: 'are', was: 'were', has: 'have', does: 'do', goes: 'go', dies: 'die', lies: 'lie', ties: 'tie', "isn't": "aren't", "wasn't": "weren't", "hasn't": "haven't", "doesn't": "don't" };
const VERBOS = 'says|asks|replies|answers|mutters|whispers|turns|looks|smiles|nods|leans|shakes|watches|takes|pulls|holds|steps|walks|sits|stands|grins|reaches|points|shrugs|wipes|taps|opens|closes|glances|glares|swallows|drains|frowns|raises|lifts|stares|pushes|puts|keeps|lets|draws|drops|grabs|moves|runs|crouches|kneels|follows|waits|listens|breathes|feels|sees|hears|tries|sets|slides|slips|throws|lowers|tightens|presses|pauses|adds|gives|picks|places|makes|goes|has|is|does';
/** "replies" -> "reply", "watches" -> "watch". */
export const semS = (v) => { const m = v.toLowerCase(); if (IRREGULAR[m]) return IRREGULAR[m]; if (/[^aeiou]ies$/.test(m)) return `${v.slice(0, -3)}y`; if (/(?:ch|sh|ss|x|zz)es$/.test(m)) return v.slice(0, -2); return /[^s]s$/.test(m) ? v.slice(0, -1) : v; };

function frase(f, nome, segue, meio) {   // meio: vem logo depois de "...," e por isso não abre frase
    const N = esc(nome); let dele = false; const inicio = (t, i) => !(meio && !t.slice(0, i).trim()) && (!t.slice(0, i).replace(/[\s*_"“”—–-]+$/, '').trim() || /[.!?…]["”*]?\s*$/.test(t.slice(0, i))); const you = (t, i) => (inicio(t, i) ? 'You' : 'you');
    let t = f.replace(new RegExp(`\\b${N}['’]s\\b`, 'g'), (_, i, s) => (inicio(s, i) ? 'Your' : 'your'));
    t = t.replace(new RegExp(`\\b${N} ((?:\\w+ly |also |only |just |then |still |never |always |barely )?)([a-z']+)\\b`, 'g'), (tudo, adv, v, i, s) => { if (!/s$|n't$/.test(v) || /^(?:as|this|his|its|across|towards|always|perhaps|besides|less|yes|us)$/.test(v)) return tudo; dele = true; return `${you(s, i)} ${adv}${semS(v)}`; });
    t = t.replace(new RegExp(`\\b${N}\\b`, 'g'), (_, i, s) => { if (inicio(s, i)) dele = true; return you(s, i); });
    if (!dele && segue && /^\W*He\s/.test(t)) { t = t.replace(/\bHe ((?:\w+ly |also |only |just |then |still |never |always |barely )?)([a-z']+)\b/, (_, adv, v) => `You ${adv}${semS(v)}`); dele = true; }
    if (dele) t = t.replace(new RegExp(`((?:,|,? and|,? then|,? but) (?:\\w+ly )?)(${VERBOS})\\b(?! ?['’])`, 'g'), (_, a, v) => `${a}${semS(v)}`).replace(/\bhimself\b/g, 'yourself').replace(/\bhis\b/g, 'your').replace(/\bhe ([a-z']+)\b/g, (_, v) => `you ${semS(v)}`).replace(/\bhim\b/g, 'you');
    return { t, dele };
}
/** A narração inteira, parágrafo por parágrafo. */
export function emVoce(texto, jogador) {
    const nome = String(jogador || '').split(' ')[0]; if (nome.length < 3 || !new RegExp(`\\b${esc(nome)}\\b`).test(texto)) return texto;
    return texto.split('\n').map(l => {
        if (!l.includes(nome) || /^\W*\[|\[System\]|Status\b/.test(l)) return l; let segue = false;
        return l.split(/(["“][^"”]*["”])/).map((p, i, ps) => { if (i % 2) return p; const meio = i > 0 && /,["”]$/.test(ps[i - 1]); return p.split(/(?<=[.!?…])(\s+)/).map((f, k) => { if (k % 2 || !f.trim()) return f; const r = frase(f, nome, segue, meio && k === 0); segue = r.dele; return r.t; }).join(''); }).join('');
    }).join('\n');
}
