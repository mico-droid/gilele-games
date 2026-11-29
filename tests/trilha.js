// VALIDADOR DO trilha.json — rode antes de usar a trilha na aula.
//
//   node tests/trilha.js games/cerrado/trilha.json
//   node tests/trilha.js                       (valida todas as trilhas de games/*/trilha.json)
//
// As mensagens são em PORTUGUÊS SIMPLES e dizem SEMPRE o nó e o campo: quem edita o
// arquivo pode ser o pedagogo, não o programador.
//
// O que ele pega (os erros típicos de edição à mão):
//   · campo obrigatório faltando        · id repetido
//   · desafio que cobra algo que nenhum trecho anterior ensinou
//   · texto sem pt / en / es            · soma dos minutos fora de 15–30
//   · tipo de desafio que não existe na biblioteca
//   · papel de bot inválido             · trecho sem nenhum humano visível
//   · carta do álbum citada que não existe
//   · cartão ou placa comprida demais para a idade
import fs from "node:fs";
import path from "node:path";
import { gerarCodigo, lerCodigo, montarCodigoTurma, conferirCodigoTurma, normSecret } from "../engine/quest/code.js";

const TIPOS_DESAFIO = ["quiz", "coleta", "ordenar", "encaixar", "mecanismo", "rota", "combinar"];
const PAPEIS = ["ajuda", "atrapalha", "guia", "colega", "figurante", "informante"];
const HUMANOS = ["guia", "colega", "figurante", "informante"];
const IDIOMAS = ["pt", "en", "es"];
const FORMAS = ["triangulo", "quadrado", "circulo", "estrela"];

let erros = [], avisos = [];
const erro = (onde, msg) => erros.push(`❌ ${onde}: ${msg}`);
const aviso = (onde, msg) => avisos.push(`⚠️  ${onde}: ${msg}`);

/** Confere que um texto do JSON tem os três idiomas. */
function texto(v, onde, campo, { max = 0, obrig = true } = {}) {
  if (v == null || v === "") {
    if (obrig) erro(onde, `falta o campo "${campo}".`);
    return;
  }
  if (typeof v === "string") { aviso(onde, `o campo "${campo}" é um texto solto; o certo é { "pt": "...", "en": "...", "es": "..." }.`); return; }
  if (!v.pt) erro(onde, `o campo "${campo}" está sem o texto em português ("pt").`);
  for (const l of IDIOMAS) if (!v[l]) aviso(onde, `o campo "${campo}" está sem o idioma "${l}" (o jogo vai mostrar o português).`);
  if (max) {
    for (const l of IDIOMAS) {
      if (!v[l]) continue;
      const n = String(v[l]).split(/\s+/).filter(Boolean).length;
      if (n > max) aviso(onde, `o campo "${campo}" (${l}) tem ${n} palavras; nesta idade o limite é ~${max}. Encurte.`);
    }
  }
}

function validar(arquivo) {
  const nome = path.basename(path.dirname(arquivo));
  let T;
  try { T = JSON.parse(fs.readFileSync(arquivo, "utf8")); }
  catch (e) { erro(arquivo, "o arquivo não é um JSON válido — " + e.message + ". Confira vírgulas e chaves."); return; }

  const raiz = `trilha "${nome}"`;
  for (const c of ["id", "serie", "tempo_alvo"]) if (T[c] == null) erro(raiz, `falta o campo "${c}".`);
  texto(T.titulo, raiz, "titulo");
  texto(T.missao, raiz, "missao", { max: 20 });

  // ---------- objetivos
  const objetivos = T.objetivos || [];
  if (!objetivos.length) erro(raiz, 'a lista "objetivos" está vazia: sem objetivo não há o que avaliar.');
  const idsObj = new Set();
  objetivos.forEach((o, i) => {
    const onde = `${raiz} › objetivo ${i + 1}`;
    if (!o.id) erro(onde, 'falta o campo "id" (um nome curto, como "vivo").');
    else if (idsObj.has(o.id)) erro(onde, `o id "${o.id}" está repetido.`);
    else idsObj.add(o.id);
    texto(o.descricao || o.desc, onde, "descricao");
  });

  // ---------- álbum
  const idsAlbum = new Set();
  (T.album || []).forEach((c, i) => {
    const onde = `${raiz} › carta ${i + 1}`;
    if (!c.id) erro(onde, 'falta o campo "id".');
    else if (idsAlbum.has(c.id)) erro(onde, `o id de carta "${c.id}" está repetido.`);
    else idsAlbum.add(c.id);
    if (!c.emoji) aviso(onde, 'sem "emoji": a carta vai aparecer com uma estrela.');
    texto(c.nome, onde, "nome");
    texto(c.fato, onde, "fato", { max: 18 });
  });

  // ---------- nós
  const nos = T.nos || [];
  if (!nos.length) { erro(raiz, 'a lista "nos" está vazia: não há trilha para percorrer.'); return; }
  const ensinados = new Set();     // objetivos já ensinados ATÉ AQUI
  const idsNo = new Set();
  let minutos = 0, trechos = 0, desafios = 0, temConclusao = false;

  nos.forEach((no, i) => {
    const onde = `${raiz} › nó ${i + 1}${no.id ? ' ("' + no.id + '")' : ""} [${no.tipo || "sem tipo"}]`;
    if (!["intro", "trecho", "desafio", "conclusao"].includes(no.tipo)) {
      erro(onde, `o campo "tipo" tem de ser intro, trecho, desafio ou conclusao (está "${no.tipo}").`);
      return;
    }
    if (no.id) { if (idsNo.has(no.id)) erro(onde, `o id "${no.id}" está repetido em outro nó.`); else idsNo.add(no.id); }
    if (no.min == null) erro(onde, 'falta o campo "min" (minutos estimados deste nó).');
    else minutos += +no.min || 0;

    if (no.tipo === "intro") {
      if (!(no.cartoes || []).length) erro(onde, 'a "intro" está sem "cartoes".');
      (no.cartoes || []).forEach((c, k) => texto(c, `${onde} › cartão ${k + 1}`, "cartao", { max: 22 }));
      if ((no.cartoes || []).length > 3) aviso(onde, `são ${no.cartoes.length} cartões; o limite recomendado é 3 (dose de informação).`);
    }

    if (no.tipo === "trecho") {
      trechos++;
      texto(no.titulo, onde, "titulo", { obrig: false });
      const ensina = no.ensina || [];
      if (!ensina.length) erro(onde, 'o trecho não ensina nada: a lista "ensina" está vazia.');
      if (ensina.length > 3) aviso(onde, `o trecho ensina ${ensina.length} coisas; o limite recomendado é 3 por trecho.`);
      ensina.forEach((en, k) => {
        const o2 = `${onde} › ensina ${k + 1}`;
        if (!en.obj) erro(o2, 'falta o campo "obj" (qual objetivo este item ensina).');
        else if (!idsObj.has(en.obj)) erro(o2, `o "obj" é "${en.obj}", que não está na lista de objetivos.`);
        else ensinados.add(en.obj);
        if (!en.placa && !en.texto) erro(o2, 'precisa de "placa" (texto da placa) ou de "examinar" + "texto".');
        if (en.placa) texto(en.placa, o2, "placa", { max: 15 });
        if (en.texto) texto(en.texto, o2, "texto", { max: 18 });
        if (en.onde && (!Array.isArray(en.onde) || en.onde.length !== 2)) erro(o2, 'o campo "onde" tem de ser [x, z].');
        if (en.foto) {
          const pasta = path.join(path.dirname(arquivo), "fotos");
          const temExt = /\.(jpg|jpeg|png|svg|webp|gif)$/i.test(en.foto);
          const tem = temExt ? fs.existsSync(path.join(pasta, en.foto))
                             : ["jpg", "png", "svg"].some((e) => fs.existsSync(path.join(pasta, en.foto + "." + e)));
          if (!tem) erro(o2, `a foto "${en.foto}" não existe: ponha ${en.foto}.jpg (ou .png/.svg) na pasta fotos/.`);
        } else aviso(o2, 'sem "foto": a criança vê só o desenho do jogo. Uma imagem de verdade ensina muito mais.');
      });
      (no.descobertas || []).forEach((d, k) => {
        if (!idsAlbum.has(d.album)) erro(`${onde} › descoberta ${k + 1}`, `a carta "${d.album}" não existe na lista "album".`);
      });
      // mundo vivo: todo trecho precisa de pelo menos 1 humano visível
      const humanos = (no.bots || []).filter((b) => HUMANOS.includes(b.papel));
      const figGlobal = (T.figurantes && (T.figurantes.quantos ?? 0)) > 0;
      if (!humanos.length && !figGlobal) erro(onde, "o trecho não tem nenhum humano visível (guia, colega, informante ou figurante). Jogo vazio passa impressão ruim.");
      else if (!humanos.length) aviso(onde, "o trecho não tem humano próprio; só os figurantes gerais passam por aqui. Vale pôr um guia ou informante.");
    }

    if (no.tipo === "desafio") {
      desafios++;
      if (!TIPOS_DESAFIO.includes(no.desafio)) erro(onde, `o tipo de desafio "${no.desafio}" não existe. Use um destes: ${TIPOS_DESAFIO.join(", ")}.`);
      if (!no.obj) erro(onde, 'falta o campo "obj" (que objetivo este desafio cobra).');
      else if (!idsObj.has(no.obj)) erro(onde, `o "obj" é "${no.obj}", que não está na lista de objetivos.`);
      else if (!ensinados.has(no.obj)) erro(onde, `este desafio cobra "${no.obj}", mas NENHUM trecho antes dele ensinou isso. Ponha o ensino antes ou troque o "obj".`);
      texto(no.enunciado, onde, "enunciado", { max: 20 });
      const dicas = no.dicas || [];
      if (dicas.length < 2) aviso(onde, `tem ${dicas.length} dica(s); o certo são 3 (1ª tentativa, 2ª e a hora de ensinar de novo).`);
      dicas.forEach((d, k) => texto(d, `${onde} › dica ${k + 1}`, "dica", { max: 18 }));
      if (no.peso != null && !(+no.peso > 0)) erro(onde, 'o campo "peso" tem de ser um número maior que zero.');
      if (no.recompensa && no.recompensa.album && !idsAlbum.has(no.recompensa.album)) erro(onde, `a recompensa cita a carta "${no.recompensa.album}", que não existe em "album".`);
      if (no.portao && (!Array.isArray(no.portao) || no.portao.length < 2)) erro(onde, 'o campo "portao" tem de ser [x, z] (ou [x, z, giro]).');

      // campos próprios de cada tipo
      if (no.desafio === "quiz") {
        const ps = no.perguntas && no.perguntas.length ? no.perguntas : [no];
        if (!(no.perguntas || []).length && !(no.alternativas || []).length) erro(onde, 'o quiz está sem "perguntas".');
        ps.forEach((p, k) => {
          const o2 = `${onde} › pergunta ${k + 1}`;
          texto(p.enunciado, o2, "enunciado", { max: 20 });
          const alts = p.alternativas || [];
          if (alts.length < 2) erro(o2, "precisa de pelo menos 2 alternativas.");
          if (alts.length > 3) aviso(o2, `tem ${alts.length} alternativas; nesta idade (8–9 anos) o certo são 2 ou 3.`);
          const certas = alts.filter((a) => a.certa).length;
          if (certas !== 1) erro(o2, `tem ${certas} alternativa(s) marcada(s) com "certa": true — precisa de exatamente 1.`);
          alts.forEach((a, j) => texto(a.texto, `${o2} › alternativa ${j + 1}`, "texto", { max: 12 }));
        });
      }
      if (no.desafio === "coleta") {
        const crit = no.criterio;
        if (!crit) erro(onde, 'a coleta está sem "criterio" (o nome do campo que diz se o item conta, ex.: "vivo").');
        const itens = no.itens || [];
        if (itens.length < 3) erro(onde, "a coleta precisa de pelo menos 3 itens (certos e errados misturados).");
        const certos = itens.filter((it) => it[crit]).length;
        if (!certos) erro(onde, `nenhum item tem "${crit}": true — não há nada certo para coletar.`);
        if (certos === itens.length) aviso(onde, "todos os itens são certos: sem item errado o desafio não ensina a escolher.");
        if (no.quantos != null && +no.quantos > certos) erro(onde, `"quantos" é ${no.quantos}, mas só existem ${certos} itens certos.`);
        itens.forEach((it, k) => {
          const o2 = `${onde} › item ${k + 1}`;
          if (!it.id) erro(o2, 'falta o campo "id".');
          texto(it.nome, o2, "nome", { max: 6 });
        });
      }
      if (no.desafio === "ordenar") {
        const sq = no.sequencia || [];
        if (sq.length < 3) erro(onde, 'a sequência precisa de pelo menos 3 peças (a ordem certa é a ordem do JSON).');
        const ids = new Set();
        sq.forEach((s, k) => {
          const o2 = `${onde} › peça ${k + 1}`;
          if (!s.id) erro(o2, 'falta o campo "id".');
          else if (ids.has(s.id)) erro(o2, `o id "${s.id}" está repetido na sequência.`);
          else ids.add(s.id);
          texto(s.texto, o2, "texto", { max: 6 });
        });
      }
      if (no.desafio === "encaixar") {
        const lug = no.lugares || [], pec = no.pecas || [];
        if (!lug.length) erro(onde, 'o encaixar está sem "lugares".');
        if (!pec.length) erro(onde, 'o encaixar está sem "pecas".');
        const idsPeca = new Set(pec.map((p) => p.id));
        lug.forEach((l, k) => {
          const o2 = `${onde} › lugar ${k + 1}`;
          texto(l.rotulo, o2, "rotulo", { max: 8 });
          if (!l.aceita) erro(o2, 'falta o campo "aceita" (o id da peça que entra aqui).');
          else if (!idsPeca.has(l.aceita)) erro(o2, `"aceita" cita a peça "${l.aceita}", que não existe em "pecas".`);
        });
      }
      if (no.desafio === "mecanismo") {
        const cs = no.contas && no.contas.length ? no.contas : [no];
        if (!(no.contas || []).length && no.resposta == null) erro(onde, 'o mecanismo está sem "contas".');
        cs.forEach((c, k) => {
          const o2 = `${onde} › conta ${k + 1}`;
          texto(c.enunciado, o2, "enunciado", { max: 20 });
          if (!Number.isFinite(+c.resposta)) erro(o2, 'o campo "resposta" tem de ser um número.');
          if (c.opcoes && !c.opcoes.map(Number).includes(+c.resposta)) erro(o2, 'a "resposta" não está entre as "opcoes".');
        });
      }
      if (no.desafio === "rota") {
        const ps = no.pontos || [];
        if (ps.length < 2) erro(onde, 'a rota precisa de pelo menos 2 pontos.');
        ps.forEach((p, k) => {
          const o2 = `${onde} › ponto ${k + 1}`;
          if (!Array.isArray(p.onde) || p.onde.length !== 2) erro(o2, 'o campo "onde" tem de ser [x, z].');
          if (p.forma && !FORMAS.includes(p.forma)) erro(o2, `a forma "${p.forma}" não existe. Use: ${FORMAS.join(", ")}.`);
          texto(p.instrucao, o2, "instrucao", { max: 16 });
        });
      }
      if (no.desafio === "combinar") {
        const pec = no.pecas || [], cbs = no.combinacoes || [];
        if (!cbs.length) erro(onde, 'o combinar está sem "combinacoes".');
        const idsPeca = new Set(pec.map((p) => p.id));
        cbs.forEach((c, k) => {
          const o2 = `${onde} › combinação ${k + 1}`;
          for (const lado of ["a", "b"]) {
            if (!c[lado]) erro(o2, `falta o campo "${lado}".`);
            else if (!idsPeca.has(c[lado])) erro(o2, `o campo "${lado}" cita a peça "${c[lado]}", que não existe em "pecas".`);
          }
          texto(c.resultado, o2, "resultado", { max: 8 });
        });
      }
    }

    if (no.tipo === "conclusao") temConclusao = true;

    // bots de qualquer nó
    (no.bots || []).forEach((b, k) => {
      const o2 = `${onde} › bot ${k + 1}`;
      if (!PAPEIS.includes(b.papel)) erro(o2, `o papel "${b.papel}" não existe. Use: ${PAPEIS.join(", ")}.`);
      texto(b.nome, o2, "nome", { obrig: b.papel !== "figurante" });
      if (b.papel === "informante") {
        const dv = b.duvidas || [];
        if (!dv.length) erro(o2, "o informante está sem dúvidas para responder (1 a 3).");
        if (dv.length > 3) aviso(o2, `o informante tem ${dv.length} dúvidas; o limite é 3.`);
        dv.forEach((d, j) => {
          texto(d.pergunta, `${o2} › dúvida ${j + 1}`, "pergunta", { max: 10 });
          texto(d.resposta, `${o2} › dúvida ${j + 1}`, "resposta", { max: 18 });
        });
      }
      if (b.papel === "ajuda" && !(b.falas && b.falas.dica)) erro(o2, 'o bot de ajuda precisa de "falas.dica".');
      if (b.papel === "atrapalha" && !(b.falas && b.falas.graca)) aviso(o2, 'o bot que atrapalha ficaria melhor com "falas.graca".');
      if (b.papel === "guia" && !(b.falas && b.falas.oi)) erro(o2, 'o guia precisa de "falas.oi" (o que ele fala ao chegar).');
      if (b.modelo && !/^[a-z][a-zA-Z]*$/.test(b.modelo)) erro(o2, `o "modelo" de bicho "${b.modelo}" não parece um nome válido da paleta (ex.: tatu, sarue).`);
      if (["ajuda", "atrapalha"].includes(b.papel) && !b.modelo) aviso(o2, 'bot de bicho sem "modelo": ele vai aparecer como um boneco humano com nome de animal.');
      if (b.rota && (!Array.isArray(b.rota) || b.rota.some((p) => !Array.isArray(p) || p.length !== 2))) erro(o2, 'a "rota" tem de ser uma lista de [x, z].');
    });
  });

  // ---------- regras da trilha inteira
  if (minutos < 15 || minutos > 30) erro(raiz, `a soma dos "min" deu ${minutos} minutos; tem de ficar entre 15 e 30 (uma aula).`);
  if (!trechos) erro(raiz, "a trilha não tem nenhum trecho de ensino.");
  if (!desafios) erro(raiz, "a trilha não tem nenhum desafio.");
  if (!temConclusao) aviso(raiz, 'não há nó "conclusao"; o jogo vai mostrar a nota no fim de qualquer jeito.');
  for (const id of idsObj) if (!ensinados.has(id)) aviso(raiz, `o objetivo "${id}" está na lista mas nenhum trecho ensina.`);
  const cobrados = new Set(nos.filter((n) => n.tipo === "desafio").map((n) => n.obj));
  for (const id of idsObj) if (!cobrados.has(id)) aviso(raiz, `o objetivo "${id}" é ensinado mas nenhum desafio cobra.`);
  console.log(`\n📄 ${arquivo} — ${nos.length} nós · ${trechos} trechos · ${desafios} desafios · ${minutos} min · ${(T.album || []).length} cartas`);
}

// ---------------------------------------------------------------- teste ida-e-volta do código da nota
let falhas = 0;
function testarCodigo() {
  const notas = [0, 0.1, 2.5, 5, 6.3, 7, 8.5, 9.9, 10];
  const apelidos = ["Zé", "ANA MARIA", "joão", "Lu", "Maria-Clara"];
  const datas = ["2026-11-26", "2026-01-01", "2027-06-30"];
  const segredos = ["CIENCIAS3A", "turma b 2026", "x"];
  let n = 0;
  for (const nota of notas) for (const ap of apelidos) for (const dt of datas) for (const sg of segredos) for (let r = 0; r < 50; r += 7) {
    n++;
    const cod = gerarCodigo({ nota, apelido: ap, segredo: sg, data: dt, nonce: r });
    if (!/^\d{4}$/.test(cod)) { falhas++; console.log(`  ❌ código fora de formato: ${cod}`); continue; }
    const lido = lerCodigo({ codigo: cod, apelido: ap, segredo: sg, data: dt });
    if (!lido.ok || Math.abs(lido.nota - nota) > 1e-9) { falhas++; console.log(`  ❌ ida-e-volta falhou: nota ${nota}, apelido ${ap}, data ${dt} → ${JSON.stringify(lido)}`); }
  }
  // Código do colega / de ontem / de outra turma: com 4 dígitos só ~50% são recusados de cara
  // (limite conhecido e aceito do documento — 10000 códigos para 5050 notas possíveis).
  //
  // ATENÇÃO ao medir: para UM par (apelido, data, segredo) errado, o deslocamento do código é
  // um número FIXO, então a taxa daquele caso é 0% ou 100%, não 50%. A média só aparece
  // variando a CHAVE errada. Por isso aqui sorteamos muitas chaves erradas.
  const porChave = (mudar) => {
    let recusou = 0, tot = 0;
    for (let k = 0; k < 120; k++) {
      const apelido = "Aluno" + k, data = "2026-11-" + String((k % 28) + 1).padStart(2, "0");
      const segredo = "TURMA" + k;
      const c = gerarCodigo({ nota: 8.5, apelido, segredo, data, nonce: k % 50 });
      const arg = Object.assign({ codigo: c, apelido, segredo, data }, mudar(k));
      tot++; if (!lerCodigo(arg).ok) recusou++;
    }
    return (recusou / tot) * 100;
  };
  const taxas = [
    ["apelido do colega", porChave((k) => ({ apelido: "Outro" + k }))],
    ["outra turma", porChave((k) => ({ segredo: "OUTRA" + k }))],
  ];
  let recusados = 0;
  for (const [nome, taxa] of taxas) {
    if (taxa < 35 || taxa > 65) { falhas++; console.log(`  ❌ ${nome}: ${taxa.toFixed(0)}% recusados — esperado ~50%.`); }
    else recusados++;
    console.log(`  · ${nome}: ${taxa.toFixed(0)}% recusados de cara (nos outros, a nota que sai é aleatória — a professora confere o apelido).`);
  }
  // a data não entra mais no código (29/11/2026): outro dia tem de dar a MESMA nota
  {
    const c = gerarCodigo({ nota: 7.5, apelido: "Zé", segredo: "CIENCIAS3A.8", data: "2026-11-26", nonce: 3 });
    const r = lerCodigo({ codigo: c, apelido: "Zé", segredo: "CIENCIAS3A-8", data: "2027-02-10" });
    if (!r.ok || Math.abs(r.nota - 7.5) > 1e-9) { falhas++; console.log("  ❌ o código mudou com a data ou com o separador (. ou -)."); }
  }
  // chute aleatório: a recusa esperada é ~49,5%
  let bons = 0, total = 4000;
  for (let i = 0; i < total; i++) {
    const c = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
    if (lerCodigo({ codigo: c, apelido: "Zé", segredo: "CIENCIAS3A", data: "2026-11-26" }).ok) bons++;
  }
  console.log(`\n🔐 código da nota: ${n} idas-e-voltas, ${falhas} falha(s) · ${recusados}/2 códigos emprestados recusados · chute aleatório aceito em ${(bons / total * 100).toFixed(1)}% (esperado ~50,5%)`);
  if (falhas) erros.push(`❌ código da nota: ${falhas} ida(s)-e-volta(s) com resultado errado.`);
}

/** O dígito verificador do código da turma pega erro de digitação? */
function testarDigito() {
  const alfabeto = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let pego = 0, n = 0;
  for (const base of ["CIENCIAS3A", "TURMA B 2026", "MARTA401", "X", "ESCOLA MUNICIPAL 5 ANO"]) {
    const completo = montarCodigoTurma(base);
    const r = conferirCodigoTurma(completo);
    if (!r.ok) { falhas++; console.log(`  ❌ o código "${completo}" não passa na própria conferência.`); }
    const b = normSecret(base);
    for (let i = 0; i < b.length; i++) for (const ch of alfabeto) {
      if (b[i] === ch) continue;
      n++;
      if (!conferirCodigoTurma(b.slice(0, i) + ch + b.slice(i + 1) + completo.slice(-2)).ok) pego++;
    }
  }
  // acento não pode virar erro: a criança digita "CIENCIAS", a professora escreveu "Ciências"
  const comAcento = montarCodigoTurma("Ciências 3A");
  const semAcento = conferirCodigoTurma("CIENCIAS 3A." + comAcento.slice(-1));
  if (!semAcento.ok) { falhas++; console.log("  ❌ o mesmo código com e sem acento deu diferente."); }
  console.log(`\n🔢 dígito da turma: ${(pego / n * 100).toFixed(1)}% dos erros de uma letra são pegos na hora (${pego}/${n}) · acento não atrapalha`);
}

// ---------------------------------------------------------------- main
const args = process.argv.slice(2);
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
let arquivos = args.length ? args : fs.readdirSync(path.join(raiz, "games"))
  .map((d) => path.join(raiz, "games", d, "trilha.json")).filter((f) => fs.existsSync(f));
if (!arquivos.length) { console.log("Nenhum trilha.json encontrado."); process.exit(0); }
arquivos.forEach(validar);
testarCodigo();
testarDigito();

console.log("");
if (avisos.length) { console.log(`⚠️  ${avisos.length} aviso(s) — não impedem a aula, mas vale olhar:`); avisos.forEach((a) => console.log("   " + a)); console.log(""); }
if (erros.length) { console.log(`❌ ${erros.length} erro(s) — corrija antes de usar na aula:`); erros.forEach((e) => console.log("   " + e)); process.exit(1); }
console.log("✅ Tudo certo. A trilha está pronta para a aula.");
