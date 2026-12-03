# 🌿 Expedição pelo Cerrado — plano do jogo 1 da Série Escolar

> **Status (26/11/2026):** v1 jogável, **em testes** até o dono liberar.
> Série/matéria: **2ª série infantil** (nome mudado de "3º ano" em 02/12/2026, só o nome) · Ciências + localização espacial (Geometria) · 8–9 anos · 15–30 min.
> Arquitetura: segue o documento **"Série Escolar — arquitetura comum aos 4 jogos"** (26/11/2026).
> Este jogo é o mais caro da série: ele **constrói o motor de trilha** que os outros 3 reusam.

## O que este jogo entregou para a série (motor)

### Genérico (serve TODOS os jogos, inclusive os que não são aula) — fora de `engine/quest/`
| Arquivo | O que entrou |
|---|---|
| `engine/npc.js` **(novo)** | `createNPC` com 6 papéis (`ajuda`, `atrapalha`, `guia`, `colega`, `figurante`, `informante`), rota simples, perseguição, parado; falas em bolha; marcador visual de bot; `createCrowd` (figurantes baratos, somem de longe e reduzem no modo Leve); `openNpcTalk` (1–3 dúvidas prontas, sem texto livre). |
| `engine/pickups.js` **(novo)** | `createPickups`: objetos para encontrar e colecionáveis com emoji flutuante, brilho e som. |
| `engine/profile.js` **(novo)** | Perfil local do jogador (`localStorage` via `shared`, tudo em `try/catch`): apelido, moedas da carteira e, por jogo, concluído, data, última e melhor nota, moedas ganhas e colecionáveis. |
| `engine/finish.js` **(novo)** | `openFinishScreen`: tela de comemoração final genérica (confete, moedas da partida + carteira, colecionáveis novos, linhas extras que o jogo quiser). Grava no perfil ao abrir. |
| `engine/props.js` | `addGate` (portão de duas folhas que abre com animação e tira a colisão) e `addSign` com `lines`/`icon`. **Assinaturas antigas intactas.** |
| `engine/party.js` | `rewardPop` (recompensa curta de acerto: emoji subindo + som) — a `celebrate` de 6,6 s era longa demais para cada resposta. |

Tudo isso **nasce desligado**: nenhum jogo existente muda de comportamento sem pedir.

### Escolar — `engine/quest/`
| Arquivo | O que faz |
|---|---|
| `engine/quest.js` | Motor de trilha: carrega o `trilha.json`, monta o mundo com a paleta do jogo, percorre os nós **na ordem do JSON**, abre portão por conhecimento, HUD, bots do JSON, conclusão. |
| `engine/quest/challenges.js` | Biblioteca fechada de 7 desafios: `quiz`, `coleta`, `ordenar`, `encaixar`, `mecanismo`, `rota`, `combinar`. Interface única `run(no, ctx) → {ok, acertos, erros, pontos}`. |
| `engine/quest/grade.js` | Nota com peso, código de 4 dígitos cifrado com o segredo da turma (**mesma função que o verificador usa**) e a tela de conclusão escolar sobre a `openFinishScreen`. |
| `engine/quest/album.js` | Álbum da matéria (cartas com emoji, nome e 1 fato). |

## Divergências encontradas entre o documento e o motor real (e o que foi feito)
1. **Versão do motor**: o documento fala de `engine/ez.js` v0.4.0; o repositório está em **v0.6.1**. Nada incompatível — subiu para **v0.7.0** com os módulos novos.
2. **`createBot` não serve para os 6 papéis**: o que existe é um andarilho aleatório, sem rota, sem fala, sem parado e sem marcador. Foi mantido **intacto** (o Playground usa) e os papéis nasceram no `engine/npc.js`, novo e genérico.
3. **SHA-256**: o documento manda `sha256(segredo|apelido|data)`. O `crypto.subtle` do navegador é **assíncrono e só funciona em contexto seguro** (falha em `file://`) e não roda no validador em Node sem ajuste. O repositório ganhou um **SHA-256 em JS puro e sincrono** (`engine/quest/grade.js`, ~40 linhas), usado **pelos dois lados** (jogo e verificador) e testável no Node. O algoritmo e os números do documento não mudaram.
4. **Portão**: o motor não tinha portão; entrou em `props.js` como peça genérica (`addGate`).
5. **Perfil/comemoração**: o `engine/party.js` só tinha confete. O perfil e a tela final viraram módulos genéricos próprios, como o documento pede.
6. **Tela inicial**: o documento não cita a casca `homeScreen()` (ela é de 25/11). O jogo usa a casca padrão, como os outros jogos 3D.

## Conteúdo (o que a criança aprende)
Objetivos (ids usados no `trilha.json`):
- `vivo` — diferenciar seres vivos de elementos não vivos.
- `comer` — identificar plantas e animais comestíveis e perigosos.
- `cadeia` — montar uma cadeia alimentar simples.
- `rota` — localização espacial: direções (frente/esquerda/direita, pontos cardeais simples) e formas no percurso.

Trilha (a ordem está no JSON, não no código):
1. `intro` — a missão: o equilíbrio do pedaço de Cerrado saiu de lugar.
2. `trecho` **campo-sujo** — ensina `vivo` (placas curtas + objetos para examinar). Guia: brigadista.
3. `desafio` **coleta** — levar só os seres vivos para o cercado.
4. `trecho` **vereda** — ensina `rota` (mapa, direções, formas das pedras do caminho).
5. `desafio` **rota** — chegar ao posto de observação seguindo as 3 direções.
6. `trecho` **cerradão** — ensina `comer` (pequi, baru × fruto perigoso).
7. `desafio` **quiz** — comestível ou perigoso (2–3 alternativas).
8. `trecho` **beira do córrego** — ensina `cadeia` (quem come quem).
9. `desafio` **ordenar** (final) — montar a cadeia alimentar e devolver o equilíbrio.
10. `trecho` **viveiro** — ensina `planta` (raiz, caule, folha, flor e fruto). *(02/12/2026)*
11. `desafio` **encaixar** — montar a planta.
12. `trecho` **toca** — ensina `bicho` (pelo/pena/escama/casco; anda/voa/nada/rasteja). Lobo-guará e tamanduá andando.
13. `desafio` **quiz** — quem é quem na toca.
14. `trecho` **trilha limpa** — ensina `cuidar` (lixo, fogo, água limpa).
15. `desafio` **coleta** (final, peso 2) — recolher só o lixo.
16. `conclusao` — comemoração, moedas, álbum, nota e código.

> 02/12/2026: a trilha antiga (4 paradas) durava menos de 10 min; o dono pediu o dobro. Entraram as paradas 10–15 e os desafios antigos ficaram maiores.

Fauna e flora reais: lobo-guará, tamanduá-bandeira, tatu-bola, saruê, ipê-amarelo, pequi, baru, termiteiro, buriti das veredas, capivara, gavião.

## Mundo vivo (diretriz obrigatória)
- **5 figurantes** humanos genéricos andando em rotas simples: dois colegas da excursão, turista fotografando, pesquisadora de binóculo e um casal de piquenique.
- **Informantes parados**: brigadista no posto de observação e a professora na entrada — 1–3 dúvidas curtas por trecho, **nunca a resposta do desafio**.
- **Todo trecho tem pelo menos 1 humano visível** (o validador cobra isso).
- Bichos com papel: **tatu-bola** dá dica (`ajuda`) e **saruê** esconde um fruto e embaralha uma placa (`atrapalha`) — nunca mata, nunca bloqueia, nunca tira nota.
- **Colega humano**: a Rafa, aluna da mesma turma, anda junto, pensa em voz alta, erra de propósito de vez em quando e comemora os acertos.

## Decisões a confirmar com o dono
- **Entrada no portal: "Pronto" ou "Em desenvolvimento/testes"?** Até a resposta, fica em **testes** (regra do repo: nunca decidir sozinho).
- Ícone do jogo (`icons/cerrado.svg` + PNGs) e print do portal (`shots/cerrado.jpg`) ainda não existem — precisam ser gerados como os outros.

## Ideias extras (sugestões, não implementadas)
- **Binóculo** (botão 🔭): aponta e mostra o nome do bicho de longe — vira jeito de ganhar carta do álbum à distância.
- **Modo professor** (`?modo=aula`): abre a trilha sem nota, para projetar na lousa.
- **Trilha noturna**: a mesma trilha com `sc.setNight(true)` e vaga-lumes, para a aula sobre animais noturnos.
- **Carta rara**: o lobo-guará só aparece se a criança não espantar as borboletas no caminho.
