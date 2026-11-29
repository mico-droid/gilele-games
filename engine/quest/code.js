// CÓDIGO DA NOTA — a MESMA função nos dois lados (jogo e página do professor).
//
// Este arquivo não importa nada e não toca no DOM de propósito: ele roda igual no
// jogo, na página verificar/ e no teste em Node (tests/trilha.js). Se gerar e ler
// não forem a mesma função, a professora lê nota errada — então é um arquivo só.
//
// Como funciona (item 9 do documento da Série Escolar):
//   O código de 5 dígitos CARREGA a nota, cifrada com o segredo da turma.
//   A professora não confere a nota da tela: ela DESCOBRE a nota a partir do código.
//   Print editado não muda nada — o que vale é o que sai do código.
//
// Limite honesto, aceito de propósito: o aluno digita o segredo da turma, então ele
// conhece o segredo; quem abrir o código-fonte consegue fabricar um código válido.
// O objetivo é impedir print editado e código emprestado de colega ou de outra turma — sem
// nenhuma infraestrutura. Para apertar: 5 dígitos, ou verificação num servidor.

// ---------------------------------------------------------------- SHA-256 em JS puro
// Por que não `crypto.subtle`: é assíncrono, só funciona em contexto seguro (quebra em
// file://) e não roda no validador em Node sem adaptação. São 30 linhas — vale a troca.
const K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];
const rr = (x, n) => (x >>> n) | (x << (32 - n));

/** Bytes UTF-8 de um texto (sem TextEncoder: funciona em qualquer lugar). */
function utf8(str) {
  const out = [];
  for (let i = 0; i < str.length; i++) {
    let c = str.codePointAt(i);
    if (c > 0xffff) i++;
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return out;
}

/** SHA-256 de um texto → array de 32 bytes. */
export function sha256Bytes(str) {
  const msg = utf8(str);
  const len = msg.length;
  msg.push(0x80);
  while (msg.length % 64 !== 56) msg.push(0);
  const bits = len * 8;
  msg.push(0, 0, 0, 0, (bits >>> 24) & 255, (bits >>> 16) & 255, (bits >>> 8) & 255, bits & 255);
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const w = new Array(64);
  for (let i = 0; i < msg.length; i += 64) {
    for (let j = 0; j < 16; j++) w[j] = (msg[i + j * 4] << 24) | (msg[i + j * 4 + 1] << 16) | (msg[i + j * 4 + 2] << 8) | msg[i + j * 4 + 3];
    for (let j = 16; j < 64; j++) {
      const s0 = rr(w[j - 15], 7) ^ rr(w[j - 15], 18) ^ (w[j - 15] >>> 3);
      const s1 = rr(w[j - 2], 17) ^ rr(w[j - 2], 19) ^ (w[j - 2] >>> 10);
      w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, hh] = H;
    for (let j = 0; j < 64; j++) {
      const S1 = rr(e, 6) ^ rr(e, 11) ^ rr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + S1 + ch + K[j] + w[j]) | 0;
      const S0 = rr(a, 2) ^ rr(a, 13) ^ rr(a, 22);
      const mj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + mj) | 0;
      hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
    H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + hh) | 0;
  }
  const out = [];
  for (const x of H) out.push((x >>> 24) & 255, (x >>> 16) & 255, (x >>> 8) & 255, x & 255);
  return out;
}

// ---------------------------------------------------------------- o código em si
// 5 dígitos desde 29/11/2026 (teste com alunos-robô): com 4 dígitos e r até 49, METADE dos chutes
// passava como código válido com nota qualquer. Agora r vai de 0 a 9 → só ~1% dos chutes passa.
export const DIGITOS = 5, MOD = 100000;
export const MAX_PAYLOAD = 1009;   // 100 + 101 * 9

/**
 * Apelido e segredo entram normalizados: maiúsculas, sem espaço nas pontas e SEM ACENTO.
 * Tirar o acento é de propósito: a criança de 8 anos digita "CIENCIAS" e a professora
 * escreveu "Ciências" — isso não pode virar nota errada. Erro de LETRA continua sendo
 * pego pelo dígito verificador; diferença de acento, não.
 */
const semAcento = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export const normNick = (s) => semAcento(s).trim().toUpperCase();
// O separador do dígito verificador é PONTO (pedido do dono, 29/11/2026: o traço é difícil no
// teclado do celular). O traço antigo continua aceito e vira ponto aqui, então "X-8" e "X.8"
// dão o mesmo segredo — o código da nota não muda conforme o aluno digitou um ou outro.
// Espaços NÃO contam (criança digita "ciencias3a.8" ou "CIENCIAS 3A.8" e dá no mesmo).
export const normSecret = (s) => semAcento(s).toUpperCase().replace(/\s+/g, "").replace(/-(\d)$/, ".$1");
/** Data no formato do código: AAAA-MM-DD. Aceita Date, "AAAA-MM-DD" ou nada (= hoje, local). */
export function normDate(d) {
  if (d instanceof Date) {
    const p = (n) => String(n).padStart(2, "0");
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  }
  const s = String(d ?? "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  return normDate(new Date());
}

/**
 * H = 4 primeiros bytes de sha256(segredo|apelido|jogo), em 0..99999.
 * A DATA SAIU do código (pedido do dono, 29/11/2026: "a professora não precisa saber a data
 * da partida, isso só complica"). O parâmetro `data` continua aceito e é ignorado, para não
 * quebrar quem chama. Consequência aceita: o código do mesmo aluno na mesma turma vale em
 * qualquer dia (a professora vê a nota da última partida que o aluno mostrar).
 */
export function hashH(segredo, apelido, jogo) {
  // o JOGO entra na conta: código do Cerrado não vale no Egito (mesma sala, mesmo aluno)
  const b = sha256Bytes(normSecret(segredo) + "|" + normNick(apelido) + "|" + String(jogo || "").trim().toLowerCase());
  const n = ((b[0] << 24) | (b[1] << 16) | (b[2] << 8) | b[3]) >>> 0;
  return n % MOD;
}

/**
 * Gera o código de 5 dígitos que CARREGA a nota.
 * gerarCodigo({ nota, apelido, segredo, jogo, nonce })
 * `nonce` (0..9) só existe para o mesmo 8,5 sair com códigos diferentes.
 */
export function gerarCodigo({ nota, apelido, segredo, jogo, nonce } = {}) {
  const notaIdx = Math.max(0, Math.min(100, Math.round((+nota || 0) * 10)));
  const r = Number.isFinite(+nonce) ? Math.max(0, Math.min(9, Math.floor(+nonce))) : Math.floor(Math.random() * 10);
  const payload = notaIdx + 101 * r;
  const H = hashH(segredo, apelido, jogo);
  return String((payload + H) % MOD).padStart(DIGITOS, "0");
}

/**
 * Lê a nota de um código. Devolve { ok, nota } ou { ok:false, erro }.
 * lerCodigo({ codigo, apelido, segredo, jogo })
 */
export function lerCodigo({ codigo, apelido, segredo, jogo } = {}) {
  const c = String(codigo ?? "").replace(/\D/g, "");
  if (c.length !== DIGITOS) return { ok: false, erro: "formato" };
  const H = hashH(segredo, apelido, jogo);
  const payload = (((+c - H) % MOD) + MOD) % MOD;
  if (payload > MAX_PAYLOAD) return { ok: false, erro: "invalido" };
  return { ok: true, nota: (payload % 101) / 10 };
}

// ---------------------------------------------------------------- código da turma com dígito
// Problema real: se o aluno DIGITA errado o código da turma, o jogo não tinha como saber.
// Ele jogava, saía um código de 4 dígitos cifrado com o segredo errado, e a professora lia
// uma nota qualquer sem desconfiar. Agora o código da turma termina com um dígito que
// confere o resto: errou uma letra, o jogo avisa na hora (pedido do dono, 27/11/2026).
//
//   montarCodigoTurma("CIENCIAS3A")  →  "CIENCIAS3A.7"
//   conferirCodigoTurma("CIENCIAS3A.7")  →  { ok: true, base: "CIENCIAS3A" }   (o "-7" antigo também vale)
//   conferirCodigoTurma("CIENCIAS3B.7")  →  { ok: false, erro: "digito" }
//
// Um dígito pega ~90% dos erros de digitação — o suficiente para avisar o aluno na hora,
// que é o objetivo. O código inteiro (com o dígito) é o que entra no hash da nota.

/** O dígito verificador de uma base (0–9). */
export function digitoTurma(base) {
  const b = sha256Bytes("turma|" + normSecret(base));
  return String(((b[0] << 8 | b[1]) >>> 0) % 10);
}
/** Base + dígito, no formato que a professora passa para a turma. */
export function montarCodigoTurma(base) {
  const b = normSecret(base).replace(/[-.\s]+$/, "");
  if (!b) return "";
  return b + "." + digitoTurma(b);
}
/**
 * Confere um código da turma digitado.
 *   { ok: true, base, completo }            → o dígito bate
 *   { ok: false, erro: "semDigito" }        → faltou o número final (bloqueia)
 *   { ok: false, erro: "digito" | "vazio" } → errado
 */
export function conferirCodigoTurma(txt) {
  const s = normSecret(txt);
  if (!s) return { ok: false, erro: "vazio" };
  const m = s.match(/^(.*)\.(\d)$/);
  if (!m) return { ok: false, erro: "semDigito", base: s };   // sem o número final a nota nunca bateria
  const base = m[1].trim();
  if (!base) return { ok: false, erro: "vazio" };
  if (digitoTurma(base) !== m[2]) return { ok: false, erro: "digito", base };
  return { ok: true, base, completo: base + "." + m[2] };
}
