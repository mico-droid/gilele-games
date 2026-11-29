# Como mexer no `trilha.json` (guia de 1 página)

Este arquivo é **todo o conteúdo escolar** do jogo. Trocar a ordem dos trechos, mudar uma
pergunta ou pôr outra placa é **só editar aqui** — não precisa mexer em nenhum programa.
Quem edita pode ser o pedagogo; quem confere é o validador (última seção).

> **Regra de ouro:** nada é perguntado antes de ser ensinado. Todo desafio aponta para um
> objetivo (`obj`) que um **trecho anterior** ensinou. O validador reclama se isso quebrar.

## 1. O arquivo por cima

| Campo | O que é |
|---|---|
| `titulo`, `missao` | Nome do jogo e a frase da missão, na tela inicial. |
| `serie`, `idade`, `materias` | Só informação (aparece na tela inicial). |
| `tempo_alvo` | Minutos esperados. O validador exige que a soma dos `min` fique entre **15 e 30**. |
| `objetivos` | A lista do que a criança deve aprender. Cada um tem um `id` curto (`vivo`, `rota`…). |
| `album` | As cartas colecionáveis (emoji, nome e **um** fato curto). |
| `figurantes` | As pessoas que andam pelo parque só para o mundo não ficar vazio. |
| `nos` | **A trilha.** A ordem desta lista é a ordem que a criança percorre. |

**Todo texto vai nos 3 idiomas:** `{ "pt": "...", "en": "...", "es": "..." }`. Faltando `en`
ou `es`, o validador avisa (o jogo mostra o `pt`).

## 2. Os tipos de nó

- **`intro`** — a abertura, falada pela **professora**. Campos:
  - `falante`: quem fala (`nome` e `icone`). O nome aparece no cartão como "🗣️ Dona Marta".
  - `cartoes`: os textos dela (até 3). O jogo **acrescenta sozinho** um último cartão com a
    lista das paradas da trilha, montada a partir da ordem dos `nos` — mudou a ordem, mudou a lista,
    sem reescrever texto nenhum.
  - `bots`: ponha aqui a própria professora, para ela ficar no mundo (papel `guia`).
- **`trecho`** — onde o jogo **ensina**. Campos:
  - `titulo`, `centro` (`[x, z]`: onde fica no mapa), `min` (minutos).
  - `ensina`: a lista de coisas para ler/examinar. Cada item tem `obj` (qual objetivo ensina) e
    **ou** `placa` (texto na placa de madeira) **ou** `examinar` + `texto` (objeto do cenário).
    `icone` põe um emoji grande. `onde` é a posição. `nome` é o título da ficha.
  - **`foto`** — a imagem que a criança vê quando chega perto (o polígono do jogo não é
    indicativo o bastante). O arquivo fica em `games/cerrado/fotos/`.
    **Para trocar por uma foto de verdade:** ponha, por exemplo, `termiteiro.jpg` na pasta
    `fotos/` e escreva `"foto": "termiteiro.jpg"` no lugar de `"termiteiro.svg"`. Só isso.
    (Hoje são desenhos `.svg` feitos à mão, para a trilha já funcionar; foto real é melhor.)
  - `descobertas`: cartas do álbum espalhadas (`{ "album": "pequi", "onde": [x, z] }`).
  - `moedas`: lista de `[x, z]`. Moeda é prêmio de jogo e **não muda a nota**.
  - `bots`: as pessoas e bichos deste trecho (ver abaixo).
- **`desafio`** — o portão fechado. Campos: `desafio` (o tipo), `obj`, `peso` (para a nota),
  `enunciado`, `dicas` (até 3), `recompensa` (`moedas` e/ou `album`), `portao` (`[x, z]`) e os
  campos próprios do tipo.
- **`conclusao`** — a comemoração, a nota e o código. Só precisa de `min`.

Qualquer nó aceita **`nota_pedagogica`**: um texto livre com o objetivo de aprendizagem ou a
habilidade BNCC. **O jogo ignora esse campo** — é anotação para quem edita.

## 3. Os 7 tipos de desafio (não existem outros)

| `desafio` | O que a criança faz | Campos próprios |
|---|---|---|
| `quiz` | Escolhe a resposta (2–3 alternativas nesta idade). | `perguntas[]` com `enunciado` e `alternativas[]` (`certa: true` na correta) |
| `coleta` | Anda pelo mundo e pega só o que atende ao critério. | `criterio`, `quantos`, `itens[]` (cada item com o campo do critério: `"vivo": true`) |
| `ordenar` | Toca nas peças na ordem certa. | `sequencia[]` — **a ordem do JSON é a ordem certa** |
| `encaixar` | Põe cada peça no seu lugar. | `lugares[]` (`aceita`) e `pecas[]` |
| `mecanismo` | Resolve uma conta para abrir o portão. | `contas[]` com `enunciado`, `resposta` e `opcoes` |
| `rota` | Passa pelos postes na ordem, lendo direção e forma. | `pontos[]` com `onde`, `forma` (`triangulo`/`quadrado`/`circulo`) e `instrucao` |
| `combinar` | Junta duas peças e gera outra. | `pecas[]` e `combinacoes[]` (`a`, `b`, `resultado`) |

## 4. Os 6 papéis de bot (campo `papel`)

| Papel | O que faz | Precisa de |
|---|---|---|
| `guia` | Adulto da história; explica o trecho. | `falas.oi`, `falas.dica` |
| `colega` | Criança da turma; anda junto, pensa em voz alta, às vezes erra de propósito. | `falas.oi`, `falas.pensa` |
| `ajuda` | Bicho que dá a dica do trecho. | `falas.dica`, `"bicho": true` |
| `atrapalha` | Faz graça (esconde fruto, embaralha placa). **Nunca mata, nunca bloqueia, nunca tira nota.** | `falas.graca` |
| `informante` | Fica parado e responde 1–3 dúvidas curtas. **Nunca entrega a resposta do desafio.** | `duvidas[]` com `pergunta` e `resposta` |
| `figurante` | Só anda por aí para o mundo não parecer vazio. | `rota` (lista de `[x, z]`) |

Cada bot tem `nome`, `icone` e `onde`. **Todo trecho precisa de pelo menos 1 humano visível**
(guia, colega, informante ou figurante) — o validador cobra isso.

Mais quatro campos de bot:
- **`genero`** — `"m"` ou `"f"`. **Todo bot humano precisa disso**, senão o motor sorteia o visual
  e pode sair um ET ou um zumbi no lugar da professora.
- **`modelo`** — o bicho de verdade da paleta do jogo (`tatu`, `sarue`, `loboGuara`, `tamandua`,
  `capivara`). **Bot de bicho tem de ter `modelo`**, senão ele aparece como um boneco de gente com
  nome de animal. Gente **não** leva `modelo`. `altura` ajusta onde fica a etiqueta do nome.
- **`descanso`** — segundos de silêncio entre uma fala e outra (padrão 26). Quanto maior, menos o
  bot fala. Bot tagarela faz a criança parar de ler.
- **`segue`** — `true` faz o bot andar atrás do jogador. **Use com muita parceria**: bot grudado o
  tempo todo atrapalha. Hoje nenhum bot da trilha usa.

## 5. Receitas rápidas

- **Trocar a ordem dos trechos:** mova o bloco `{ ... }` dentro de `nos`. Só cuide para que o
  trecho que ensina um objetivo venha **antes** do desafio que cobra aquele objetivo.
- **Trocar uma pergunta:** ache o desafio `quiz` e edite `perguntas`. Mantenha `"certa": true`
  em **uma** alternativa e no máximo 3 alternativas para esta idade.
- **Mudar uma placa:** ache o item em `ensina` e edite o texto da `placa`. **Até ~15 palavras**
  nesta faixa (8–9 anos) e uma ideia nova por trecho.
- **Pôr a foto real de alguma coisa:** largue o arquivo em `fotos/` e escreva o nome com a
  extensão no campo `foto` daquele item de `ensina`.
- **Mover um bot:** mude o `onde` (`[x, z]`). Deixe os bots **espalhados pelos lugares que
  importam**, não amontoados na entrada.
- **Pôr uma carta nova no álbum:** acrescente em `album` (`id`, `emoji`, `nome`, `fato`) e
  depois espalhe com `descobertas` em algum trecho, ou dê como `recompensa.album`.
- **Mudar o peso de um desafio:** campo `peso` (1 é o normal; o final está com 2).

## 6. O código da turma e o link para os alunos

A professora monta tudo na página **`verificar/`** (link "👩‍🏫 Para professores" no portal):

- Escreve o nome da turma e o sistema devolve o código com **dígito verificador**
  (`Ciências 3A` → `CIENCIAS 3A-8`). Se o aluno digitar errado, o jogo avisa na hora, em vez de
  gerar uma nota errada em silêncio. Acento não atrapalha: `CIENCIAS` e `Ciências` dão o mesmo.
- Monta **como ela aparece no jogo** (nome, cabelo, cor, pele) e vê o boneco ali mesmo.
- Copia o **link** e manda para a turma. Quem abre o link já entra com o código preenchido e com
  ela na entrada — o aluno só escolhe o apelido. Nada disso vai para servidor nenhum.

No jogo, o perfil do link substitui o bot `guia` que o nó `intro` aponta como `falante`.

## 7. Conferir antes de usar na aula

No computador, dentro da pasta do projeto:

```
node tests/trilha.js games/cerrado/trilha.json
```

Ele avisa em português simples **qual nó e qual campo** está com problema (campo faltando,
`id` repetido, desafio que cobra algo não ensinado antes, idioma faltando, tempo fora de
15–30 min, papel de bot inválido, trecho sem nenhum humano). Se não tiver como rodar, peça ao
programador — é um comando só.
