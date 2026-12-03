# Gilelê Games — notas para desenvolvimento

- Monorepo publicado no GitHub Pages (mico-droid/gilele-games). Sem etapa de build: ES modules puros.
- Motor em `engine/` (entrada `engine/ez.js`). Jogos em `games/<id>/` importam `../../engine/ez.js`.
- Three.js fixado em `engine/three.js` (CDN jsDelivr). Atualizar só ali.
- Toda mudança no motor precisa manter o `games/demo` funcionando (é o jogo-modelo e o teste).
- Todo jogo deve: ter PWA (manifest próprio + `registerPWA("../../sw.js")`), PT/EN/ES via `addStrings`, controles de toque e teclado, e na tela inicial `gameLinks(t("title"))` (🏠 Gilelê Games · 📲 Instalar · 📤 Compartilhar).
- Público pode incluir crianças (ECA Digital): sem chat livre (só frases prontas), sem login, sem coletar dados pessoais, analytics sem nomes/códigos de sala.
- Ao mudar arquivos cacheados de forma incompatível, subir a versão `CACHE` em `sw.js`.
- Licença PolyForm Noncommercial (uso comercial reservado ao autor).
- Próximos jogos planejados: Corrida política, Visita a locais, RPG multiplayer, Treinamentos para empresas.
- Apagão: Sobreviva (`games/sobrevivencia/`): seguir `PLANO.md` (decisões do autor no topo). `boot.js` escolhe o modo: `?modo=aprender` → `learn.js` (Aprendizado, conteúdo em `lessons.js`), senão `main.js` (Apagão Real, Cap. 1 = 72 h num apartamento em Goiânia). Testes no console: `GAME.advance(h)` (Apagão) e `GAME.startLesson(GAME.byId.id)` / `GAME.reset()` (Aprendizado). `social.js` (comum aos dois modos): itens no chão (gd/gp/gq/gl), troca entre jogadores (to/tc/ta/tx, sem texto livre) e mochila nas costas (presença `bg`). Faixa infantil sem cenas pesadas (chaves `_k`). Era 5 (armas) só como itens de jogo que espantam: sem instrução real, sem arma de fogo nem explosivo. Mapa real do OpenStreetMap (EM TESTES): opção "📍 Minha cidade" no Apagão Real (`main.js` + `city.js {homeOnly}` + `geo.js` `fitHome` + `osmcity.js`) e modo livre `?modo=cidade` → `cidade.js` `runExplorer` ("Explorar minha cidade"); ver o fim do `PLANO.md`. Textos novos com prefixo (`geo…`/`osm…`/`map_…`): `addStrings` sobrescreve chaves iguais do motor/jogo.
- Auto Escola (`games/auto-escola/`) v1 jogável: seguir `PLANO.md`. Pesos das infrações = fichas do MBEDV (anexo oficial de 01/02/2026), em `rules.js`.
- Motor v0.2.0: `vehicle.js`, `road.js`, `traffic.js` + ganchos `world.onBeforeRender/onAfterRender` (retrovisores e overlays).
- Testes da Auto Escola: `GAME.tick(dt)` + `tests/autopilot.js` (um motorista correto deve fazer a prova sem infrações). Em física, o passo interno é ≤ 2,5 ms (o modelo da embreagem fica instável com passos maiores).
- Portal (`index.html`): jogos "Prontos" ficam primeiro; os outros vão na seção "Em desenvolvimento/testes" (classe `dev`). SEMPRE perguntar ao dono se um jogo novo/alterado está Pronto ou não. Hoje: prontos = EZ Obby, Parkour Tabuada (dono liberou em 14/11/2026), Tabuada Simples (ex-Batalha da Tabuada, renomeada em 14/11/2026), Apagão: Sobreviva (dono liberou em 13/11/2026), Playground Testes; em testes = Auto Escola e Expedição pelo Cerrado (publicado assim em 29/11/2026).
- Motor v0.3.0: `throw.js` (`createThrowables`): pegar/carregar/arremessar objetos, alvos, sync multijogador por eventos (tg/tt/tr/td/th/ts). Exemplo em `games/demo`.
- Motor v0.3.1: `screen(content, { x })` põe um ✕ no canto superior direito (true = fecha; função = ação de cancelar). Toda tela/caixa nova deve ter ✕ (pedido do dono). Editor, configurações, amigos, instalar e frases prontas já têm.
- Analytics: `initGTM()` (container GTM-54JJ46D9, Consent Mode v2 com anúncios sempre negados) em todo jogo e no portal; `track(evento, params)` já manda `game_id` e `app_mode`. Eventos padrão: game_start, game_end, level_complete, lesson_start, lesson_complete, target_hit, select_game, install_click, app_installed, share, lang_change. Nunca dados pessoais nos params.
- Privacidade: `privacidade.html` (raiz, PT/EN/ES) explica armazenamento local, estatísticas, multijogador e anúncios (Shopee "publi"), e tem o botão que desliga as estatísticas (`localStorage "ez:noanalytics"="1"`, respeitado por `initGTM`/`track` e pelos jogos HTML avulsos). Todo jogo (inclusive os futuros) mostra o link 🔒 Privacidade na tela inicial: vem automático em `gameLinks()`; em jogo HTML avulso (Tabuada, EZ Obby) pôr o link à mão.
- EZ Obby (`games/ez-obby/`): HTML único (three r128), trazido para o monorepo em 24/11/2026 (antes ficava em mico-droid/ez-obby, servido em mico-droid.github.io/ez-obby). Usa o `sw.js` da raiz, manifest próprio com os ícones `icons/ez-obby-*`, e links relativos para o portal, a privacidade e o Parkour Tabuada. O repositório antigo continua no ar: quem instalou o app por lá segue na versão antiga até reinstalar pelo portal.
- Parkour Tabuada (`games/parkour-tabuada/`): HTML único derivado do EZ Obby, só com o modo tabuada. Operações: soma, subtração, multiplicação, divisão e "Todas" (`OPS`/`tabQ`); subtração e divisão são as inversas da soma/multiplicação da tabuada do t. Progresso por operação em `localStorage "pktab_prog"`; salas PeerJS com prefixo `pktab-v1-` (separadas do EZ Obby). Visual do boneco é compartilhado com o EZ Obby (mesma origem, chave `ezobby_look2`). O EZ Obby não tem mais o modo tabuada: o botão leva para este jogo.
- Motor v0.3.2 (pedido do dono, 14/11/2026): o círculo do joystick fica SEMPRE visível durante o jogo (canto inferior esquerdo; no toque vai para o dedo e volta ao soltar; dá para arrastar o próprio círculo). No PC mostra "w a s d" minúsculas, o pino segue as teclas e a letra apertada acende. Vale também para os HTML avulsos (Parkour Tabuada, EZ Obby).
- Marca escrita (24/11/2026): **Gilelê Games** em tudo que o jogador lê (portal, PWA, rodapé dos jogos, estampa da camiseta). O domínio (gilelegames.com), os repositórios e as URLs continuam sem acento. O motor virou "Gilelê Engine".
- Motor v0.5.0 — visual mais rico (pedido do dono, 24/11/2026). `engine/scenery.js` (`createScenery(world, phys)`): terreno com relevo e manchas (`ground`), morros no horizonte (`hills`), monte pisável (`mound`), água (`water`) e lago com margem (`pond`), caminho curvo (`path`), ponte (`bridge`), escada (`stairs`), casinha (`hut`), cerca (`fence`), árvore/moita/pedra (`tree`/`bush`/`rock`), grama e flores em massa por InstancedMesh (`meadow`), espalhar natureza evitando o que já existe (`scatter`), e coisas vivas: `windmill`, `balloons`, `birds`, `butterflies` (fogem de quem chega perto), `fireflies`, `campfire`, `mushroom` (trampolim), `chest` (abre perto), `beacon`, `swing`, `reactive`. Chamar `sc.update(dt, x, y, z)` no loop (ou `sc.autoUpdate()`, que segue a câmera). `grass` em `scatter` é densidade por 100 m², não número absoluto.
- Céu v0.5.0: `engine/sky.js` agora tem duas camadas de nuvem fofa (com topo iluminado), neblina no horizonte e silhueta de morros; e o domo passou a valer em TODOS os níveis de qualidade (antes o "Leve" ficava sem céu). `createWorld({ dome: false })` desliga; `{ sky2: { clouds, hills } }` força.
- Trilhas v0.5.0 (`engine/audio.js`): `adventure` (padrão; animada, baixo em colcheias + sub-grave), `castle` (trecho difícil: grave pulsante, menor com trítono) e `chase`. `Audio.danger(true)` entra na trilha de perigo e `Audio.danger(false)` volta para a anterior. Composições originais — não copiar trilha de jogo existente.
- Uniforme da marca: a camiseta do boneco é SEMPRE branca com "Gilelê Games" estampado na frente e nas costas (`BRAND` em `engine/avatar.js`; igual nos HTML avulsos). O slot `c[1]` do look deixou de ser "camisa" e virou cor de detalhe (gola, punho, barra, saia); o slot "Mangas" saiu do editor.
- HTML avulsos (Parkour Tabuada, EZ Obby): têm cópia própria disso — bloco `SCN` (cenário r128) e `BRAND`/`brandDecal` logo antes de "playground props", trilhas `adventure`/`castle` em `SONGS`, e `SCN.update(...)`/`SCN.clear()` no loop e no reset. Mudou no motor → replicar nos dois.
- Site (24/11/2026): **duas portas de entrada**. `index.html` = página comercial para escolas e empresas (visual sóbrio azul-petróleo #0F2A3D + âmbar #E8A33D, fonte Manrope, seletor Escolas/Empresas, portfólio com print de cada jogo, formulário que monta a mensagem e abre o WhatsApp — não há servidor). `jogos.html` = portal só com os jogos, sem texto de venda, **na mesma identidade da home** (24/11/2026: azul-petróleo + âmbar, Manrope, logo `icons/portal.svg` e ícone de cada jogo nos cartões; antes era colorido verde/azul). Tem barra com Instalar (só aparece se ainda não estiver instalado), Compartilhar e PT/EN/ES; é para onde vão as crianças e para onde aponta o botão 🏠 de todos os jogos (`PORTAL_URL` e o padrão de `gameLinks`), além do `start_url` do PWA. Links entre as duas: "Sou criança" no menu da home e "Para escolas e empresas" no rodapé do portal infantil.
- Ícones (24/11/2026): família sóbria em `icons/*.svg` (fundo #0F2A3D, traço branco 26px, um detalhe âmbar) — `portal.svg` (monograma gl) e um por jogo. O app instalado do portal (`manifest.webmanifest` da raiz) usa `icons/portal-192/512.png` e `portal-maskable-512.png`, gerados do `portal.svg` (24/11/2026). Cada jogo também tem o próprio ícone de app: `icons/<slug>-192/512.png` e `-maskable-512.png`, gerados dos SVG (24/11/2026) — auto-escola, playground (games/demo), apagao (games/sobrevivencia), parkour-tabuada e tabuada-simples (games/tabuada). Os PNG antigos (`icon-192/512`, as duas meninas) não são mais usados. Gerar novo: `rsvg-convert -w 512 -h 512 icons/<slug>.svg -o icons/<slug>-512.png` (maskable = render a 410 px centralizado em 512 com fundo #0F2A3D).
- Links internos são SEMPRE relativos (24/11/2026): ainda não há domínio fixo, então nada de `https://mico-droid.github.io/gilele-games/...` no repo — `PORTAL_URL` virou `../../jogos.html` e `related_applications` dos manifests aponta para o próprio arquivo. Não há mais nenhuma URL absoluta para o próprio site.
- Pendente do chat "Site gilelegames para escolas": o repaint do gameplay (HUD, materiais e paleta sóbria dentro dos jogos) e a casca padrão da tela inicial. O desenho dessa casca e a folha de ícones ficaram no artifact "gilele games — portal" (`jogo.html` e `icones.html`), não no repositório.
- Contato do site: tudo vai para o WhatsApp **+55 62 98411-8113** (botão flutuante + formulário de orçamento, que monta a mensagem e abre o `wa.me` já preenchido). Não há servidor nem envio por e-mail — o dono não quis.
- Portal infantil: os cartões usam print de cada jogo em `shots/<id>.jpg` (640×360, JPEG ~40 KB), não emoji. Para refazer um print: abrir o jogo, esconder HUD/menus e recortar em 16:9.
- Motor v0.5.1 — correções pedidas pelo dono em 24/11/2026 (sessão de bugs):
  - `el.replaceChildren(a, b, null)` escreve a palavra **"null"** na tela (o DOM converte para texto; só o `h()` filtra). Em `replaceChildren` sempre usar `...[ … ].filter(Boolean)`. Era a origem do "null" embaixo da escolha de mapa no "Apagão Real · Novo jogo".
  - Atalhos de teclado nas telas: botão com `data-k="next"` responde a ⏎/→/Espaço e `data-k="back"` a ←/Backspace; Esc fecha (usa o ✕). Só a tela de cima responde e inputs são ignorados. No PC o `h()` põe a dica (`.ez-kbd`) dentro do botão. Marcados: `pagedScreen`, as opções dos diálogos (`opts[].k`) e o botão final.
  - `.ez-btn.ok` = verde fixo: confirmação final ("Entendi", "▶ Jogar"). O "Voltar/Sair" continua cinza. (No Apagão o `--ez-accent` é âmbar, por isso a classe própria.)
  - `onAppHide(fn)` (core): trocar de aba, minimizar ou apagar a tela → pausa o jogo e `Audio.suspend()` (não mexe na preferência de música). `world.setPaused()` também suspende/volta o áudio. Todo jogo novo deve chamar `onAppHide(() => { if (playing) pause(); })`. Nos HTML avulsos é a função `onAppHide()` própria + `Snd.suspend/resume`.
  - Celular deitado (`@media (max-height:560px)`): as frases prontas do chat saem do rodapé e abrem a partir do topo com rolagem (motor e os dois HTML avulsos).
- Controles no PC (pedido do dono, 24/11/2026): **ação = J ou botão direito do mouse**; **pular = Espaço ou clique esquerdo** (clique curto, até 400 ms e 6 px — se arrastar, continua sendo câmera). A tecla E saiu. Em `engine/input.js` (`DEFAULT_KEYS.act` e os ponteiros do canvas); textos de ajuda atualizados.
- Multijogador v0.5.1 (refeito em 24/11/2026; as correções de 19/11 nunca chegaram ao repositório e os `.patch` se perderam):
  - `engine/turn.js` = conta do TURN (Metered, app "gilele", **chave pública** — nunca a `sk_`). `engine/ice.js` = `iceServers()`, que busca as credenciais temporárias, guarda por 1 h em `localStorage "gilele:ice"` e, se falhar, devolve só o STUN (o multijogador continua como antes).
  - `engine/net.js`: entra na sala com 20 s + uma nova tentativa (era 12 s e desistia); `peer.reconnect()` quando cai o servidor de sinalização; e reconexão automática do convidado (3 tentativas, 1,2/2,4/3,6 s) antes de avisar "anfitrião saiu".
  - HTML avulsos: mesma coisa à mão no bloco `RTC`. **O canal de dados era `{reliable:false}`** — era o que derrubava presença e o sincronismo de modo (jogadores conectados não se viam); agora é `{reliable:true}`.
  - Vale para os três HTML avulsos: `games/parkour-tabuada`, `games/ez-obby` (cópia do monorepo) e o repositório antigo `mico-droid/ez-obby`. Mudou a rede num → replicar nos três.
  - `installNotes()` (ui.js): avisos do Android (abrir no Chrome, "Instalar assim mesmo" do Play Protect, aprovação do Family Link). Entra sozinho na tela "Como instalar" de todo jogo via `gameLinks()`; nos HTML avulsos (Tabuada, Parkour, EZ Obby) o texto está no `pwaHow`/`installAndroid`.
- Instruções com várias etapas (cartões, "Como jogar", intros): além de "Próximo ▶" sempre ter "◀ Voltar" para reler a anterior (`pagedScreen` em `sobrevivencia/menu.js` já faz; string `backP`).

- Motor v0.3.2: `openRoomPanel(room, { actions })` aceita botões extras quando já há sala; `room.create("ABCD")` recria a sala com um código pedido. No Apagão, `roomActions`/`bootRoom` (`menu.js`) põem "Jogar Aprendizado / Jogar Apagão Real" na tela de amigos e levam a sala (mesmo código) e os convidados quando o dono troca de modo (`?sala=…&host=1` / `&segue=1`, mensagem `goto`).
- Motor v0.3.3: correr em todo jogo 3D. `createPlayer({ run })` (padrão 1,6×; `false` desliga): Shift segurado no teclado, botão 🏃 (liga/desliga) no toque, `me.running`. No Parkour Tabuada (HTML avulso) é `RUN=1.3` com Shift e `#runBtn`. Jogo 3D novo deve ter correr (pedido do dono).
- Motor v0.4.0 — gráficos realistas (pedido do dono, 15/11/2026): nível em `localStorage "gilele:quality"` (auto | low "Leve" | medium "Equilibrado" | high "Realista"), compartilhado por TODOS os jogos (mesma origem, inclusive EZ Obby). Decidido ao abrir o jogo em `engine/three.js` (`THREE.GFX`): nos níveis 1–2 todo `MeshLambertMaterial` vira `MeshStandardMaterial` (PBR) automaticamente. `engine/sky.js`: céu (domo com degradê, sol, nuvens no nível 2, estrelas à noite) que segue `scene.background` e o `sun`, + mapa de ambiente (reflexos) com `scene.environmentIntensity` caindo à noite. ACES + exposição 0,78; `hemi.intensity` é escalado ×0,5 por dentro (os jogos continuam setando o valor antigo). Pintura/vidro dos carros (`vehicle.js`) e moedas (`props.js`) brilhantes. Auto: PC=2, celular=1, celular fraco ou lento (`gilele:autoSlow`)=0. Trocar Leve↔outros vale ao reabrir.
- HTML avulsos (Parkour Tabuada, EZ Obby, three r128): mesmo recurso no bloco `window.GFX` logo após o three.min.js; `GFX.setup(renderer,scene,camera,sun,hemi)` → `gfxUpdate(dt)` antes de cada render; botão "🎨 Gráficos" no menu (troca e recarrega). Em r128 o ambiente é feito via CubeCamera + `pmrem.fromCubemap` (fromScene sai vermelho/RGBE).
- Motor v0.5.2 — rodada de testes gerais do dono (25/11/2026):
  - **Casca padrão da tela inicial**: `homeScreen({icon,title,subtitle,look,onLook,body,room,roomActions,reopen,note,world})`
    em `engine/ui.js` monta o mesmo topo em todos os jogos 3D: idiomas · 📤 Compartilhar · 📲 Instalar · ⚙️ (o
    `openSettings`, com música/sons/gráficos/idioma) · título · subtítulo · boneco com o NOME e o ✏️ Editar ao lado ·
    botões do jogo (`body`) · 👥 Multijogador · 🏠 Gilelê Games · 🔒 Privacidade. Usam: `games/demo`,
    `games/sobrevivencia` (Apagão e Aprendizado) e `games/auto-escola`. Os HTML avulsos têm a mesma casca à mão
    (bloco `.hometop`/`.hochar` no `#menu`). `gameLinks()` continua para telas antigas; `gameLinkParts()` devolve
    cada botão separado. **Corrigido de quebra**: o link 🔒 Privacidade do motor apontava para
    `../../jogos.htmlprivacidade.html`.
  - **Editor do boneco fechado por padrão** nos HTML avulsos: virou o overlay `#charOv`, aberto pelo ✏️ ou pelo
    próprio boneco; o `#pvWrap` (canvas do preview) é MOVIDO entre a tela inicial e o editor (é o mesmo renderer).
  - **Personagem inicial aleatório**: `loadLook()` (motor) e o bloco equivalente nos avulsos sorteiam e já salvam
    quando ainda não há boneco guardado.
  - **Itens desbloqueáveis** (`engine/unlocks.js`, cópia nos avulsos): livres = `none, glasses, hat`; a cada grande
    vitória libera o próximo de `ACC_CHAIN` = headphones, cape, afro, pet, catears, cap, emo, helmet, halo, horns,
    crown. Progresso em `localStorage "gilele:unlocks"` (compartilhado por todos os jogos); `"gilele:unlockHalf"`
    guarda a meia vitória. Grandes vitórias: terminar o EZ Obby / o Parkour (e a tabuada do 9), terminar o
    Aprendizado, terminar o capítulo do Apagão, e **2 missões no modo difícil do Apagão = 1 item** (`grantWin({half:true})`).
    No editor os trancados aparecem translúcidos com 🔒 (`accChips`). `ACC_HAIR` (afro, emo, helmet) ocupa o lugar
    do cabelo; `cape` e `pet` são peças fora da cabeça e têm animação no `animate()`.
  - **Comemorações** (`engine/party.js`, cópia nos avulsos): `celebrate({big})` — final ~22 s (10x) com confete,
    fogos, emoji e a trilha **`victory`**; parcial (bandeira, missão, aula, tabuada) ~6,6 s (3x). O CSS é injetado
    pelo próprio módulo. `grantWin()` solta o item novo e avisa por toast.
  - **Trilha mais alta**: ganho da música 0,13 → **0,28** (`MUSIC_VOL`), com os médios das trilhas `adventure` e
    `castle` reforçados e o sub-grave reduzido — alto-falante de celular não toca abaixo de ~200 Hz, o grave só
    gastava volume. Nova trilha `victory`; novos sons `fanfare`, `cheer`, `firework`.
  - **Configurações no botão de fechar** (Parkour e EZ Obby): ♫ e 🔊 saíram da barra de cima (ficaram ocultos no
    DOM), o ⏸ virou **✕** e a pausa ganhou "⚙️ Opções" (overlay `#cfgOv` com bots, música, sons e gráficos),
    como já era no Apagão.
  - Pendente do mesmo pedido: lista pública de salas no multijogador (pool de anfitriões) — depende de servidor
    ou de um esquema de IDs fixos no PeerJS; o dono topou deixar para depois.
- **Salas públicas sem servidor (25/11/2026)** — `PUBLIC_SLOTS` em `engine/net.js` (e cópia no bloco `RTC` dos
  HTML avulsos): 12 vagas fixas (`PUBA`…`PUBM`). Quem abre sala pública ocupa um desses apelidos no PeerJS
  (`room.createPublic()`); quem procura testa as vagas uma a uma (`room.listPublic(onStep)`) — criar um apelido já
  usado dá `unavailable-id`, e é isso que revela a sala aberta. Por isso a lista mostra QUAIS salas estão abertas,
  mas **não quantos jogadores** tem em cada uma (quem entra numa cheia recebe o aviso "sala cheia" de sempre).
  A busca roda em lotes de 4 (≈3–5 s no total) e cria peers descartáveis — não encosta no protocolo da sala, então
  o multijogador de código continua exatamente como estava. Trocar por lista de verdade quando existir o Worker.
  Aviso de segurança (ECA): a sala pública é anunciada como "pode entrar gente que você não conhece" e o chat
  continua sendo só frases prontas.
- **Tela inicial refeita (25/11/2026, 2ª rodada)** — o dono achou a casca anterior "pouco profissional" e
  pediu o estilo Fall Guys / Rocket League: **o cenário 3D do jogo É a tela inicial**, sem painel e sem rolagem.
  - Motor: `homeScreen()` agora usa `screen(..., { bare: true })` (sem `.ez-card`), com véus de gradiente em
    cima e embaixo para o texto ser legível sobre qualquer cenário. Layout: idiomas + 📲 + ⚙️ nos cantos de
    cima · título e subtítulo flutuando · boneco no meio (`createAvatarPreview(cv, { hero: true })`: fundo
    transparente, sem o disquinho de grama, respira e dá pulinhos, girando devagar) · pílula com o nome e ✏️ ·
    botões do jogo na base (`buttons`, o principal com a classe `.main`) · rodapé 📤 🏠 🔒.
  - **Câmera de vitrine**: com a tela inicial aberta, `homeScreen` assume a câmera do jogo e dá a volta
    devagar num ponto do cenário (`scenicAt`, padrão = posição do jogador; `scenicDist` 30, `scenicUp` 21 —
    vista de maquete, de cima, que nunca entra dentro de parede; ângulos baixos entravam em casas e placas).
    Devolve a câmera ao fechar. Nenhum jogo mexe na câmera com o menu aberto, por isso dá para assumir.
  - Apagão/Aprendizado: `modeHome()` (em `menu.js`) dá os botões compactos — ▶ Continuar (principal) e
    🆕 Novo jogo, que abre a `modeMenu` de sempre numa caixa. `extra:` serve para a linha de faixa etária.
  - HTML avulsos: o `#menu` virou tela cheia transparente com o mesmo desenho, e o boneco do meio é o
    **personagem do jogo mesmo** (já existia uma câmera de menu; agora ela gira mais devagar, de cpt 0.42 e
    cd 13, e o boneco dá pulinhos). O editor ficou dono do `#pvWrap` — não há mais troca de lugar do canvas.
- Trilha **adventure** virou **rock/metal** (152 bpm, Lá menor, guitarra abafada em semicolcheia + riff
  pentatônico). O acessório **capacete saiu** da lista (o dono quis evitar a linha sobrando no editor).
- `jogos.html`: o logo do topo apontava para `./` (a página comercial) — era o "voltar" que levava o dono
  para o lugar errado. Agora fica na própria página; e a barra ganhou **🏫 Para escolas e empresas**.
- Rodada de 25/11/2026 (tarde):
  - **Volume por faixa**: cada trilha agora tem `gain` próprio (`applyGain()` no motor e nos avulsos, chamado
    quando a música troca). As trilhas antigas foram compostas com notas bem mais baixas que as novas e sumiam
    dentro do jogo: `chill` 2.3, `chase` 1.9/1.8, `happy` 2.0, `funk` 1.7, `apagao` 2.4 (em `menu.js`).
  - **Guitarra de verdade no motor**: `engine/audio.js` ganhou o `gtrBus` (WaveShaper tanh + lowpass 2400 →
    musicG), exposto como `k.gtr`; o riff da `adventure` passa por ele. Os avulsos já tinham o `rockBus`
    (agora 0,5 em vez de 0,35).
  - **`rock` virou power metal** nos avulsos (168 bpm, Mi menor, galope colcheia+2 semicolcheias, bumbo duplo,
    solo em notas longas). É a trilha da maioria dos temas, então é ela que toca dentro do jogo. O Apagão
    mantém a trilha própria (`apagao`), que reage ao perigo em 3 níveis — só subiu de volume.
  - **Sair do jogo pergunta antes**: o 🏠 virou botão (não é mais `<a href>`) e abre "Quer mesmo sair?" com
    Sim/Não — no motor via `gameLinkParts.leave()`, nos avulsos via `askLeave()`.
  - `jogos.html`: ordem dos jogos prontos passou a ser Apagão → Parkour Tabuada → EZ Obby → Playground →
    Tabuada Simples (o dono quis o Apagão em primeiro e a Tabuada Simples por último).
- **Volume igual em todas as trilhas (25/11/2026)** — o dono cobrou "o volume tem que ser sempre o mesmo em
  todos os jogos". Em vez de chutar, as trilhas foram **medidas**: um renderizador offline em Node sintetiza
  cada música (os mesmos osciladores, envelopes, ruído, distorção tanh e filtro do jogo), aplica um passa-altas
  de 320 Hz (o que o alto-falante de celular realmente toca) e mede o RMS. O alvo é **0,023** e todas as
  trilhas foram ajustadas pelo campo `gain` até baterem nesse número (motor e avulsos).
  - Motor: `adventure` 1 (referência) · `castle` 4,3 · `chill` 5 · `chase` 4,9 · `victory` 2,05 ·
    `apagao` 3,3 (em `menu.js`).
  - Avulsos: `rock` 0,9 · `adventure` 3,15 (lá não passa pelo rockBus) · `castle` 4,3 · `happy` 2,4 ·
    `funk` 2,6 · `victory` 2,05.
  - A trilha do Apagão também foi **remisturada**: estava com a música em 0,03–0,11 e o bumbo em 0,55, ou
    seja, só se ouvia a batida. Agora a parte melódica carrega o volume.
  - **Limitador** (`DynamicsCompressorNode`, threshold −8, ratio 8) entre o master e a saída, nos dois lados:
    com ganhos altos os picos passavam de 1. Picos medidos hoje: 0,3 a 0,76.
  - **Música x efeitos** (conferência pedida logo depois): medidos os sons de ação com o mesmo renderizador,
    a música tinha ficado ~1,5x acima do pulo. Acertado com `MUSIC_VOL` 0,28 → **0,24** e `SFX_VOL` 0,55 →
    **0,62** (constante nova, nos dois lados). Resultado medido: música 0,0197 · pulo 0,0171 · moeda 0,0168 ·
    checkpoint 0,0287 · média dos sons de ação dos avulsos 0,0239. Pouso e clique ficam de propósito bem
    mais baixos (0,003–0,004). Ao mexer em qualquer volume, refazer as duas medições juntas.
  - Para refazer a medição: o renderizador fica em `/tmp/meas` durante a sessão; são ~80 linhas que importam
    `engine/audio.js` com `SONGS`/`SFX` exportados (e, para os avulsos, extraem `SONGS`/`fx` do HTML por texto).
    Vale recriar se mexer nas trilhas.
- **Botão Voltar do celular** (`guardBack()` em `engine/ui.js`, cópia nos avulsos): o jogo mantém sempre uma
  entrada falsa no histórico (`history.pushState`); ao voltar, o navegador consome essa entrada, o jogo
  pergunta "Quer mesmo sair?" e repõe a entrada. Apertar voltar de novo fecha a pergunta. Assim não dá para
  sair sem confirmar, por mais vezes que aperte.
- **Rodada de correções de 25/11/2026 (noite) — 10 itens apontados pelo dono:**
  - **Apagão Real não iniciava** (item 6): a caixa "🆕 Novo jogo" (`modeHome` em `menu.js`) não era
    fechada ao escolher o modo — ficava por cima do jogo já rodando, então parecia que o jogo não
    abria e o boneco não aparecia. Agora `modeHome` embrulha as ações (`pick`) e fecha a caixa antes
    de chamar `on.*`. **Toda caixa que chama uma ação do jogo tem de se fechar primeiro.**
  - **Service worker**: js/css/json do próprio site passaram a ser **rede primeiro** (`sw.js`), com o
    cache só como reserva offline. O "devolve o cache e atualiza depois" entregava metade dos módulos
    velhos e metade novos numa publicação nova e o jogo abria quebrado. `CACHE` = `gilele-v47`.
  - **Editor do boneco, aba Cabelo** (item 5): bicho/ET/zumbi/carinha não têm cabelo e a aba ficava
    vazia (`"—"`). Agora mostra a cor do cabelo e os tipos menino/menina para trocar ali mesmo
    (`noHair`). Era isto que o dono via quando o sorteio inicial caía num bicho.
  - **Sair do jogo em loop** (item 10): `leaveToPortal()` em `engine/ui.js` (e cópia nos avulsos).
    O "Sim, sair" não fechava a pergunta e usava `location.href`, deixando a página do jogo + as
    entradas falsas no histórico; no portal, o voltar caía no jogo com a pergunta na tela. Agora
    fecha a pergunta, conta as entradas falsas (`fakeEntries`) e faz `history.go(-n)` quando veio do
    portal (senão `location.replace`). Navegação interna do Apagão virou `location.replace`.
  - **EZ Obby** (itens 2 e 4): botões da base em **largura cheia** (`#menu .modes` em coluna); **saiu**
    a escolha inicial dos 3 trajetos (todos jogam o normal; os 3 níveis ficam só no editor de trajeto)
    e **saiu** o botão "Mapa 2D"; e nasceu a **área livre** (`buildArena`, constante `ARENA`): descampado
    46×79 de chão normal com esconderijos, quadrados de poder e uma **corrida de 1 minuto** (linha verde
    → linha vermelha, `arenaRace`), seguida de uma **subida sem limbo** montada em cima do chão — quem
    cai aterriza no chão (`preSafe` é o ponto seguro do alto) — e só depois começa o trajeto normal.
  - **Parkour Tabuada** (itens 1 e 3): fonte menor nos nomes das operações; e **nada de ícones de ação
    em cima da cabeça** — o jogo lia a mochila de poderes do EZ Obby (`ezobby_inv`, mesma origem) num
    jogo que não tem poderes. `inv` fica sempre vazio e `setIcons("")`.
  - **Editor padronizado nos avulsos** (item 9): `buildEditor()` com as mesmas abas do motor
    (Tipo · Cabelo · Cores · Acessório · Rosto) e 🎲 Aleatório · Cancelar · ✔ Salvar; "Cores" agora é só
    detalhe + calça (a camiseta é o uniforme da marca), como no motor. O editor do motor
    (`openAvatarEditor`) continua sendo o original — os avulsos não importam ES modules, então mantêm a
    cópia espelhada. Mudou num → replicar nos dois.
  - **Apagão, ruas limpas** (item 8): `onStreet()`/`STREETS` em `city.js`; postes e árvores que caíam na
    pista saíram, `building()` empurra qualquer construção para dentro do quarteirão e a casa de
    enchimento que invadia a rua x=−24 mudou de lugar. A **bateria do celular** virou um selo dentro do
    próprio ícone 📱 do HUD (`.sv-batt`), fora do topo.
  - **Apagão, bairro vivo** (item 7): comércios ganharam **porta de verdade** (`shopDoor`) e ficam
    abertos por mais tempo; **21 casas** (`HOUSE_SPOTS`) com a regra do dono — 50% abertas (paredes com
    vão de porta, piso e telhado que some quando você entra), 50% destas com **itens no chão**
    (`houseLoot()`) e 50% destas com um **morador** que não deixa levar nada (`guard` novo no
    `setupSocial`/`social.js`). E **moradores de rua**: um por rua (8), 10% agressivos (empurram) e 10%
    ladrões (levam dinheiro ou um item) — só agem depois do apagão (`updateDwellers`).
- **Ajustes de 26/11/2026 (madrugada) — o que faltou da rodada da noite:**
  - **Itens das casas não apareciam**: `houseLoot()` só roda no `newState()`, então quem **continuou**
    o jogo salvo ficava com `st.ground` vazio — e era exatamente o caso do dono. `load()` agora
    completa uma vez (`st.f.hloot`) quando o save é antigo. Jogo novo já nasce com a marca.
  - **"Não está 50%"**: as 21 casas da lista ficavam todas longe (o quarteirão de casa só tinha os
    vizinhos, que são caixas fechadas). Agora `HOUSE_SPOTS` é **ordenada pela distância de `HOME`**
    antes de aplicar a regra, e a casa anônima do próprio quarteirão (10,−15) entrou na lista — ou
    seja, a casa mais perto de casa é aberta, com item e com morador. São 22 casas: 11 abertas,
    6 com item, 3 com morador. Conferir no console: `GAME.casas()`, `GAME.bots()`, `GAME.itens()`.
  - **Bots: o dobro de dia.** 8 à noite, **16 de dia** (`nDay = nNight * 2`); os `dayOnly` somem
    quando `isDark()`. Papéis: 2 agressivos, 2 ladrões, e **metade do total conversa** (`b.talk`) —
    dessa metade, metade topa trocar (`b.trades`) e metade diz que não quer trocar nada.
  - **Conversa com frases prontas + troca** (`talkTo`, `nearestTalker`): usa o `openMenu` padrão do
    jogo; 3 perguntas prontas com resposta diferente antes e depois do apagão, e a troca de 1 item
    por 1 item (`setupTrade` sorteia o que ele dá e os 3 que aceita). **Nunca texto livre** (ECA).
  - **Morador da casa**: metade troca, metade não. Quem **fecha uma troca com o morador** vira amigo
    (`b.friend`) e passa a poder pegar os itens daquela casa — antes o morador só bloqueava.
  - De brinde: o prompt de interação do Apagão ainda dizia "E · " (a tecla E saiu em 24/11/2026);
    agora diz "J · " nos dois modos. E `GAME.bots()`/`GAME.itens()` não quebram mais se chamados
    na tela inicial (quando `st` ainda é null).

- **Rodada de 25/11/2026 (noite, 2ª lista do dono) — motor 0.5.4, `CACHE` `gilele-v48`:**
  - **Prints do portal comercial**: o `index.html` mostrava Parkour Tabuada + EZ Obby, e nenhum dos
    dois deixava ver matéria escolar. Agora o notebook usa o print novo do Parkour (lousa com
    `3 × 2 = ?`) e o celular usa `shots/apagao-phone.jpg` (recorte 9:18 do Apagão). O print
    `shots/sobrevivencia.jpg` do portal infantil também foi trocado pelo novo.
  - **✕ na tela inicial de todo jogo**: `gameLinkParts()` passou a devolver `close` (botão ✕) e
    `leave` (a função), e o `homeScreen()` põe o ✕ no canto de cima, ao lado do ⚙️ — abre a mesma
    janela "Quer mesmo sair?" do 🏠. Nos HTML avulsos é o `#homeX` do bloco `.hometools`, chamando
    `askLeave()`; na Tabuada Simples (2D) é o `data-a="leave"` da `topBar()` com a caixa própria
    (`LEAVE_T`/`askLeave`), já que ela não tem o motor.
  - **Menu do ✕ durante a partida**: conferido em todos — Playground e Auto Escola (`🏠 menu`),
    Apagão e Aprendizado (`exitMenu`), Explorar a cidade (`toMain`), Parkour e EZ Obby (`pMenuBtn`),
    Tabuada Simples (`data-a="back"`/`home`). Todos voltam para a tela inicial.
  - **Parkour Tabuada, plataformas maiores**: a plataforma da conta foi de 12×4 para **16×6** (e a
    parede subiu de 14 para 18 de largura, senão dava para contorná-la) e as duas de chegada depois
    das respostas foram de 6×6 e 6×5 para **10×8** e **10×7**. As quatro plataformas das respostas
    continuam pequenas de propósito.
  - **Apagão, tela inicial**: o botão único 🆕 Novo jogo (que abria uma caixa com a lista de modos)
    virou **🆕 Novo Jogo Apagão** + **🎓 Novo Jogo Treino**, com 🏙️ Explorar minha cidade em cinza
    embaixo (`modeHome` em `menu.js`; strings `newReal`/`newLearn`). A `modeMenu` continua existindo
    para telas antigas. Quem tem jogo salvo segue vendo ▶ Continuar como botão principal.
  - **Tecla de ação**: os últimos textos que ainda diziam "aperte E" saíram (`how2` e `bagEmptyHint`
    em `strings.js`, `intro` do Aprendizado em `learn.js`). As linhas de ajuda dos dois modos do
    Apagão agora dizem também **Espaço: pular**. Regra: ação = **J** (ou botão direito), pulo =
    **Espaço** (ou clique esquerdo curto).
- **Pulo e botão direito (25/11/2026, itens 7 e 8) — motor 0.5.5, `CACHE` `gilele-v49`:**
  - **Pulo 50% mais alto e 50% mais demorado**: altura e tempo de voo são os dois proporcionais a
    `1/g`, então basta dividir a gravidade **do boneco** por 1,5 — a velocidade inicial do pulo
    (`JUMP`/`C.jump` = 12,8) não muda. No motor virou `C.gScale = 2/3` em `createBody` (`physics.js`),
    aplicado em `const g = phys.gravity * (C.gScale || 1)`; o `phys.gravity` (34) continua o mesmo
    para o resto do mundo. Nos HTML avulsos, `GRAV` passou a ser `34*2/3` (lá o `GRAV` só é usado
    pelo corpo do boneco). Efeito colateral de propósito: cair de uma borda também é ~22% mais lento.
    Não mexer só no `JUMP`: subir a velocidade aumenta a altura ao quadrado e o tempo só linearmente.
  - **Menu de contexto do navegador bloqueado**: o botão direito é a ação (igual ao J), mas o
    `contextmenu` só estava bloqueado no `canvas` — o HUD, os botões e as telas ficam por cima dele,
    então o menu aparecia assim mesmo. Agora o bloqueio é na **página inteira**
    (`addEventListener("contextmenu", …)` no topo do `engine/input.js`, que todo jogo do motor
    carrega via `ez.js`, e uma cópia nos dois HTML avulsos), com exceção de `input`, `textarea`,
    `select` e `contenteditable`, para não atrapalhar o colar. A Tabuada Simples não entrou: é 2D e
    não tem ação no botão direito.
- **Botões da tela inicial (25/11/2026, itens 9 e 10) — motor 0.5.6, `CACHE` `gilele-v50`:**
  - **Dois por linha no celular**: `.ez-home-base` virou flex com `flex: 1 1 calc(50% - 9px)`, numa
    caixa de `min(520px, 94vw)` centralizada. O `.main` ocupa a linha inteira (`flex-basis: 100%`) e
    um botão sozinho na última linha cresce e preenche. No PC (≥720px) volta ao `flex: 0 1 auto` de
    antes, tudo numa linha só.
  - Apagão: os botões de jogo novo **perderam o `.main`** (senão o verde ocuparia a linha toda) e o
    "🏙️ Explorar minha cidade" virou **"🗺️ Mapa real"** na tela inicial (`m_cityHome`; a `modeMenu`
    continua com o nome longo). Resultado no celular: ▶ Continuar (quando há save) numa linha,
    depois 🆕 Novo Jogo Apagão · 🎓 Novo Jogo Treino e 🗺️ Mapa real · 👥 Multijogador.
  - **Altura dos botões −15%**: `.ez-home-base .ez-btn` 11px → **8px** de padding (fonte 16 → 15),
    `.main` 14px → **10px** (fonte 19 → 18), rodapé 7px → **5px**; mesma coisa no `#menu .modes` dos
    HTML avulsos. Objetivo é deixar o cenário 3D do fundo aparecer. A Tabuada Simples ficou de fora:
    é 2D, não tem cenário atrás dos botões.
- **"Sair para o menu" padronizado (25/11/2026, item 3 revisto) — motor 0.5.7, `CACHE` `gilele-v51`:**
  O dono não encontrou a saída no Parkour Tabuada porque lá o botão da pausa dizia só "🏠 Menu".
  O texto agora é **um só, no motor**: `exitMenu` em `engine/i18n.js` ("🏠 Sair para o menu" ·
  "🏠 Exit to menu" · "🏠 Salir al menú"). Usam a chave do motor: Playground, Auto Escola (pausa e
  fim de prova), Apagão (pausa e fim de jogo), Aprendizado e Explorar a cidade. As cópias locais
  foram **apagadas** (`exitMenu` de `sobrevivencia/strings.js` e `toMain` de `cidade.js`) para não
  divergirem de novo — `addStrings` sobrescreve as chaves do motor, então texto repetido no jogo
  vence o padrão sem avisar. Nos HTML avulsos é o `toMenu` dos três blocos de idioma.
  **Regra: botão de sair da partida sempre `t("exitMenu")`; não escrever o texto à mão.**
  A Tabuada Simples ficou de fora: é 2D, não tem menu de pausa (sai pelos botões ◀ e 🏠 Início).
- **Itens 8b, 11 e 12 (25/11/2026) — motor 0.5.8, `CACHE` `gilele-v52`:**
  - **Tabuada Simples** também bloqueia o `contextmenu` da página (toque longo abria o menu do
    navegador por cima dos cartões); campos de texto continuam livres.
  - **✕ sempre no topo DIREITO**: nos HTML avulsos o `#pauseBtn` era o PRIMEIRO item do `#topbar`
    (ficava à esquerda); agora é o último da primeira linha, com `margin-left:auto`. No Playground e
    na Auto Escola o botão da pausa ainda era "⏸" — virou **✕**, como nos outros (já ficava à
    direita por causa do `.ez-spacer`). **Padrão: o ✕ fecha/pausa e mora no canto superior direito,
    tanto na tela inicial quanto no HUD.**
  - **Nome do jogador ao lado do boneco**: no motor o `cv` e a pílula do nome passaram a viver dentro
    de `div.ez-home-char` (`position: relative`), com `.ez-home-name` em `position: absolute` à
    direita e centrada na vertical (`max-width: 44%`). O canvas do boneco ganhou a altura que a
    pílula ocupava. Mesma coisa à mão nos HTML avulsos: a `.homename` entrou para dentro da
    `.homemid` (que virou `position: relative`) e flutua à direita.
- **Apelido filtrado e botão Salvar verde (25/11/2026, itens 12b e 14) — motor 0.6.0, `CACHE` `gilele-v53`:**
  - **`engine/words.js`** (novo, exportado pelo `ez.js`): `cleanName(s)`, `isBadName(s)` e `NAME_MAX`
    (14). Normaliza só para CONFERIR (tira acento, desfaz leet `0→o 1→i 3→e 4→a 5→s 7→t @→a $→s`,
    troca pontuação por espaço, encolhe letra repetida) e usa duas listas: **WORD** (curtas e
    ambíguas — só no começo de palavra, senão "cu" pega "curitiba" e "puta" pega "disputa") e
    **TIGHT** (5+ letras, sem ambiguidade — valem também no texto colado, para pegar
    "c.a.r.a.l.h.o" e "xXputinhaXx"). PT, EN e ES.
  - **Onde roda**: `sanitizeLook()` chama `cleanName`, então o filtro vale para o nome digitado **e
    para o que chega pela rede** (sala pública mostra o apelido de estranhos — é o caso que importa
    para o ECA). No editor, digitar não apaga nada: o palavrão é avisado ao **salvar**
    (`toast(t("nameBad"))`), senão parecia bug. Apelido reprovado vira `""` → mostra "Jogador".
  - Cópia espelhada do bloco nos dois HTML avulsos (`BAD_WORD`/`BAD_TIGHT`/`normName`/`isBadName`/
    `trimName`/`cleanName`, logo antes do `sanitizeLook`). **Mudou a lista num → mudar nos dois.**
    Ao mexer: nunca pôr palavra curta na TIGHT e testar com Curitiba, Assunção, Cuca, Disputa,
    Computador, Pinto, Veadeiros antes de subir.
  - **Botão Salvar/confirmar é SEMPRE verde** (`.ez-btn.ok`): o ✔ Salvar do editor do motor estava
    com a cor do tema (âmbar no Apagão) e o "✔ Usar este lugar" do mapa real também. Nos HTML
    avulsos a classe `.play` já era verde. Regra: confirmação final = `.ok`; Voltar/Cancelar = cinza.
- **Jogo travado com meia tela cinza (25/11/2026, item 15) — motor 0.6.1, `CACHE` `gilele-v54`:**
  Sintoma do dono, intermitente e só no celular: entra no Apagão Real, metade da tela fica cinza
  (chão/parede), e **andar não muda a visão**; F5 resolve. Não foi reproduzido — o que existe agora
  são três redes de segurança para o estado que explica exatamente esse sintoma (o mundo parado com
  o HUD na frente e a câmera presa onde estava, às vezes dentro de uma parede):
  - **Menu fantasma**: o loop do Apagão só roda com `playing && !menuOpen && st && !st.ended`. Se
    `menuOpen` ficar `true` sem nenhuma tela na página, o jogo congela calado. Watchdog novo nos
    dois modos: `menuOpen` + nenhum `.ez-screen` por mais de 0,5 s → destrava sozinho, devolve o
    joystick e escreve `[gilele] menu fantasma` no console.
  - **`openMenu` à prova de erro**: a tela passou a ser criada ANTES do `draw()`, e o `draw()` vai
    num `try/catch` que fecha o menu. Antes, um erro dentro do `build()` deixava `menuOpen = true`
    para sempre e sem tela nenhuma para fechar — o travamento perfeito.
  - **Câmera de vitrine solta**: `homeScreen()` para a câmera cênica também quando o elemento da
    tela sai do DOM sem passar pelo `close()`. Se ela continuasse rodando, ela mandaria na câmera e
    a visão não mudaria com o jogador andando.
  Se voltar a acontecer, pedir o console: `[gilele] menu fantasma` confirma a primeira hipótese.

- **Série Escolar — jogo 1 "Expedição pelo Cerrado" (`games/cerrado/`), motor 0.7.0, `CACHE` `gilele-v55`
  (26–27/11/2026).** Segue o artifact "Série Escolar — arquitetura comum aos 4 jogos". É **um motor de
  trilha + pacotes de conteúdo**: os outros 3 jogos da série (Egito, Laboratório dos Elementos, Código da
  Vida) só acrescentam `trilha.json` + `scene.js`. Cada um tem a sua própria tarefa agendada.
  - **O `trilha.json` manda na sequência.** Ordem dos nós, o que cada trecho ensina, desafios, dicas,
    placas, bots, colecionáveis e recompensas saem só do JSON — o código não tem ordem nem conteúdo
    escolar fixo. O arquivo é editado por programador **e por pedagogo**: nomes de campo em português,
    textos curtos, campo opcional `nota_pedagogica` por nó (BNCC, o jogo ignora) e um
    `TRILHA-LEIA-ME.md` de 1 página em cada pasta de jogo.
  - **Escolar fica em `engine/quest/`**: `quest.js` (motor de trilha), `quest/challenges.js` (biblioteca
    FECHADA de 7 desafios: quiz, coleta, ordenar, encaixar, mecanismo, rota, combinar),
    `quest/grade.js` (nota com peso + tela de conclusão), `quest/album.js` (cartas da matéria) e
    `quest/code.js` (o código da nota). **Tipo de desafio novo entra na biblioteca, nunca na pasta do jogo.**
  - **Genérico fica fora de `engine/quest/`** — serve Apagão, EZ Obby, Auto Escola, Tabuada e os
    treinamentos, tudo **desligado por padrão**: `engine/npc.js` (`createNPC` com os 6 papéis — ajuda,
    atrapalha, guia, colega, figurante, informante —, `createCrowd` de figurantes baratos que somem de
    longe e caem pela metade no modo Leve, e `openNpcTalk` com frases prontas, sem texto livre);
    `engine/pickups.js` (objetos para encontrar e colecionáveis); `engine/profile.js` (perfil local:
    apelido, carteira de moedas e, por jogo, concluído, data, última e melhor nota, moedas e
    colecionáveis); `engine/finish.js` (`openFinishScreen`, a comemoração final que grava no perfil);
    `addGate` e `addSign({lines, icone})` em `props.js`; `rewardPop()` em `party.js` (a `celebrate` de
    6,6 s era longa demais para cada acerto).
  - **Nota e código**: `nota = 10 × pontos / possíveis`, com `peso` por desafio; 1ª tentativa = peso
    cheio, 2ª = 70%, depois = 40% e o jogo ensina de novo. O código de 4 dígitos carrega a nota cifrada
    com o **segredo da turma** (`sha256(segredo|apelido|data)`). **Gerar e ler são a MESMA função**, em
    `engine/quest/code.js` — arquivo sem DOM e sem imports, usado pelo jogo, pela página `verificar/` e
    pelo teste em Node. O SHA-256 é em **JS puro e síncrono** de propósito: o `crypto.subtle` é assíncrono,
    quebra em `file://` e não roda no validador. Conferido contra o `crypto` do Node.
  - **`verificar/index.html`** (raiz, PT/EN/ES, linkada no portal em "👩‍🏫 Para professores"): segredo da
    turma salvo no navegador, um aluno por vez **e** a turma inteira colada de uma vez (aceita espaço,
    vírgula, ponto e vírgula e tabulação) com botão de copiar para a planilha. Sem servidor e sem login.
    **Limite conhecido e aceito**: com 4 dígitos, código de outro aluno/dia/turma é recusado na maioria
    das vezes, mas ~30–50% das vezes passa e mostra uma nota qualquer — por isso a página pede para
    conferir apelido e data. Apertar = 5 dígitos ou verificação em servidor.
  - **`tests/trilha.js`**: `node tests/trilha.js games/cerrado/trilha.json` (sem argumento valida todas).
    Mensagens em português simples dizendo **o nó e o campo**. Pega campo faltando, id repetido, desafio
    que cobra algo não ensinado antes, idioma faltando, soma dos `min` fora de 15–30, tipo de desafio
    inexistente, papel de bot inválido, trecho sem humano, carta inexistente e placa/cartão comprido
    demais para a idade. Roda também **3.240 idas-e-voltas do código da nota**.
  - **Diretrizes lúdicas (valem nos 4)**: aventura, não prova. Mundo vivo — ~5 figurantes andando,
    informantes parados que respondem 1–3 dúvidas sem entregar a resposta, e **pelo menos 1 humano por
    trecho** (o validador cobra). Atrapalhar nunca mata, nunca bloqueia e nunca tira nota. Bot sempre
    com marcador visual diferente dos jogadores reais. 8–9 anos: placa com até ~15 palavras, 2–3
    alternativas, muito ícone, uma ideia nova por trecho.
  - **Placa lida ao CHEGAR PERTO** (~3,5 m), não pelo ✋: com um bot ao lado, a ação ia para o bot e a
    criança ficava presa sem entender. Cada ponto ainda não lido tem um "❗" flutuante.
  - Testes no console: `GAME.atual`, `GAME.estado`, `GAME.pular()`, `GAME.abrirTudo()`, `GAME.fim()`.
  - Regressão conferida nesta rodada: **todos** os jogos de `games/` + portal + privacidade +
    verificador abrem sem erro de console (não só o demo).
  - **Pendente**: o dono ainda não disse se o jogo entra no portal como "Pronto" ou "Em
    desenvolvimento/testes" — está em **testes** até ele responder.

- **Rodada de correções do dono em 27/11/2026 (Cerrado, 6 itens) — motor 0.7.1:**
  - **Balão de fala cortado** (`makeTextSprite` em `engine/avatar.js`, vale para TODOS os jogos):
    o balão era de UMA linha com a fonte encolhendo até 26px, então fala comprida saía cortada.
    Agora quebra em até **3 linhas**, o canvas cresce junto, o sprite tem a altura certa e, no
    limite, corta com reticências. `Character.say` subiu o balão (`top + 0.55 + altura/2`) para
    não cobrir a cabeça. Etiqueta de nome continua numa linha só.
  - **Bot grudado no jogador**: `createNPC` só segue se o JSON pedir (`"segue": true`) — antes todo
    papel `colega` seguia para sempre. Nenhum bot da trilha usa. Os bots foram **espalhados pelos
    lugares que importam** (1–2 por trecho, nenhum amontoado na entrada) e ganharam
    **`descanso`** (padrão 26 s de silêncio entre falas): bot tagarela faz a criança parar de ler.
  - **Criança perdida** → três ajudas, todas genéricas do motor em **`engine/guide.js`**
    (`createGuide`, desligada por padrão, serve qualquer jogo): **caixinha sobre a cabeça do boneco**
    com a missão de agora e a distância, **seta** dentro dela que gira com a câmera, e **facho de luz
    amarelo + anel no chão** no lugar da missão — o mesmo desenho do Apagão. O motor de trilha aponta
    sozinho: a placa não lida mais perto, depois o portão, e nos desafios de mundo o próximo item
    (coleta) ou poste (rota). E o **caminho do chão** virou pista de verdade: borda clara larga +
    terra laranja por cima + pedrinhas nas laterais de 8 em 8 m (`CURVA` em `scene.js`); as manchas
    de terra do cenário saíram de perto da pista para não confundir.
  - **Abertura com a professora**: o nó `intro` aceita `falante` (nome + ícone) e o cartão aparece
    como fala dela ("🗣️ Dona Marta"). O **último cartão é montado pelo motor** com a lista das
    paradas, lida da ordem dos `nos` — mudar a ordem muda a lista sem reescrever texto.
  - **Bicho tem de parecer bicho**: `createNPC` aceita `modelo`, uma função que monta um
    `THREE.Group` próprio (wrapper `criarModelo` em `npc.js`, com etiqueta, balão e passinho).
    `games/cerrado/scene.js` exporta `ANIMAIS` = tatu, sarue, loboGuara, tamandua, capivara. O
    JSON liga com `"modelo": "tatu"`. Humano não leva `modelo`; bot de bicho sem `modelo` vira
    aviso no validador.
  - **Ficha com imagem**: `"foto"` em cada item de `ensina` → ao chegar perto, a ficha abre com a
    imagem, o nome e o texto. `"foto": "termiteiro.svg"` usa o arquivo direto; nome sem extensão
    tenta `.jpg` → `.png` → `.svg`. **Trocar por foto real = largar o `.jpg` em
    `games/cerrado/fotos/` e mudar a extensão no campo.** Hoje são 12 ilustrações `.svg` feitas à
    mão (esta sessão não tem saída de rede para baixar foto). O validador confere se o arquivo existe.
  - **Placa agora abre ao CHEGAR PERTO** (~3,5 m) e cada ponto não lido tem "❗" flutuante.
  - Regressão refeita depois do `avatar.js` (compartilhado): todos os jogos + portal + verificador
    abrem sem erro, e a partida completa do Cerrado roda de ponta a ponta sem erro de console.

- **2ª rodada de correções do dono em 27/11/2026 — motor 0.7.2, `CACHE` `gilele-v57`.**
  **Tudo aqui vale para os 4 jogos da Série Escolar**, não só o Cerrado — quem fizer Egito,
  Laboratório dos Elementos e Código da Vida herda de graça (é tudo motor).
  - **Pista comprida de ponta a ponta**: o caminho do chão (`CURVA` em `scene.js`) nasce ANTES
    da entrada e passa DEPOIS do último portão. Pista que "acaba no meio" faz a criança achar
    que chegou ao fim. **Regra: a pista cobre a trilha inteira, com folga nas duas pontas.**
  - **Personagem da história não é robô** (`engine/avatar.js` + `engine/npc.js`): o `Character`
    ganhou `opt.prefix` — o "🤖" era fixo para `kind: "bot"` e aparecia na professora. Agora só
    bot de preenchimento leva 🤖; quem diferencia bot de jogador real no multijogador é o
    **marcador colorido** em cima da cabeça. E o `createNPC` aceita **`genero`** ("m"/"f"): sem
    ele, o `randomLook` sorteava ET, zumbi ou bicho para a professora. A função `pessoa()` em
    `npc.js` monta um visual de gente, com semente pelo nome (o mesmo personagem sai igual toda
    partida). **Regra: todo humano do JSON leva `genero`; todo bicho leva `modelo`.**
  - **Mapa aberto: missão futura fica trancada.** A criança pode chegar numa parada adiantada.
    Nesse caso o motor **não abre a ficha** (não ensina fora de ordem): mostra só o NOME e lembra
    a missão de agora — "🔒 Pequi — é mais pra frente! Termine primeiro: Campo sujo" (toast com
    descanso de 6 s). Nada é marcado como lido.
  - **Contador de subetapa**: missão com partes mostra "2 de 5" numa pílula escura dentro da
    caixinha da missão (`guia.missao({ passo: { feito, total } })`) e no balão da tarefa. Vale
    para `coleta` e `rota` — e para qualquer desafio novo que tenha etapas.
  - **BUG do aviso em loop (coleta)**: item errado voltava para o chão por TEMPO (1,4 s). Como a
    criança continuava parada em cima, era pego de novo na hora → erro, aviso, erro, aviso, sem
    fim. Agora o item só reaparece **quando a criança se afasta** (> 3,4 m) e depois de um
    descanso mínimo. **Regra geral: nada que gera aviso pode voltar embaixo do jogador parado.**
  - **Dígito verificador no código da turma** (`engine/quest/code.js`): `montarCodigoTurma("Ciências 3A")`
    → `"CIENCIAS 3A-8"`; `conferirCodigoTurma()` devolve `{ok}` e o jogo avisa **na hora** se o
    aluno digitou errado, com o botão Começar bloqueado. Antes, código da turma errado gerava em
    silêncio um código de nota que a professora lia como nota qualquer. Pega **89,8%** dos erros
    de uma letra (1 dígito). Código antigo sem dígito continua aceito (`semDigito: true`).
    **`normSecret`/`normNick` agora tiram ACENTO**: a professora escreve "Ciências", a criança
    digita "CIENCIAS" e dá no mesmo — erro de letra continua sendo pego.
  - **Link da professora**: `games/<jogo>/?turma=CIENCIAS%203A-8&prof=Nome~f~ponytail~e8c15a~f97316~a0673f`.
    O aluno clica e entra com o código já preenchido ("✅ A professora já preencheu"); só escolhe
    o apelido. A página `verificar/` gera o link, com seletor de jogo e botão de copiar.
  - **Perfil da professora** (item 8): a página `verificar/` ganhou "🧍 Como você aparece no jogo"
    — nome, tipo (professora/professor), cabelo, cor do cabelo, pele e cor da roupa, com **boneco
    de preview em SVG** desenhado na própria página (ela não tem o motor 3D). Fica em
    `localStorage "gilele:profPerfil"` e viaja no link; **nada vai para servidor nenhum**. No jogo,
    o perfil substitui o bot `guia` que o nó `intro` aponta como `falante`.
  - **De brinde**: o botão "▶ Começar" da tela do aluno estava **sem texto** (o `h()` foi chamado
    sem filho). Achado pelo teste que procurava o botão pelo nome.
  - `tests/trilha.js` ganhou `testarDigito()` (erro de uma letra + acento) e a medição dos códigos
    emprestados foi **corrigida**: para UM par (apelido, data, segredo) errado o deslocamento é
    fixo, então a taxa daquele caso é 0% ou 100%; a média de ~50% só aparece variando a chave.
    O teste antigo media um deslocamento só e acusava falha à toa.

- **Rodada de 29/11/2026 (chat novo, a partir do patch) — motor 0.8.0, `CACHE` `gilele-v58`.**
  **Tudo aqui vale para os 4 jogos da Série Escolar** (é motor): Egito, Laboratório dos Elementos e
  Código da Vida herdam sem fazer nada.
  - **Painel de missão fixo** (`engine/mission-panel.js`, `createMissionPanel`, genérico e desligado
    por padrão): o `.sv-goals` do Apagão trazido para o motor. UMA missão por vez com **o que fazer**
    e **por quê**, a lista com ✅ feita / ▶ agora / ⬜ a fazer, ✕ que minimiza para "🚩 Ver missão",
    pisca quando a missão muda e, no celular, a lista e o "por quê" ficam recolhidos ("▾ toque para
    ver a lista"). O motor de trilha liga sozinho: missões = nós `trecho` + `desafio` na ordem do JSON;
    a subetapa ("2/5") vem do mesmo `passo` do guia. Campo novo **opcional** em qualquer nó:
    `"porque": {pt,en,es}` (sem ele: trecho → "Para aprender a <objetivo>", desafio → "O portão só
    abre com a resposta certa"). Desafio sem `titulo` aparece na lista como "🚪 Portão: <trecho anterior>".
  - **"O caminho laranja não vai até o fim" — DUAS causas, achadas jogando:**
    1. A pista era chapada em y fixo e o chão tem relevo (`amp`): entre z ≈ −4 e −72 o terreno sobe
       até 0,36 e **cobria a pista** (só as pedrinhas apareciam). Correção genérica: `sc.heightAt(x, z)`
       (altura visual exata do chão, mesma interpolação dos triângulos) e `sc.path` agora **segue o
       relevo** por padrão (`follow: true`; o `y` virou altura ACIMA do chão). Vale para o Playground
       também. **Regra: coisa fina no chão (pista, mancha, marco) usa `sc.heightAt`.**
    2. A câmera nascia no padrão do motor (yaw π, olhando +z) = **de costas para a trilha**: a criança
       via o toco de pista atrás da entrada acabar a 14 m. Agora `olharParaTrilha()` vira a câmera
       para o 1º trecho ao carregar e ao começar.
  - Névoa (`fog: [70, 240]`) não era a causa: de qualquer ponto a pista some só depois de ~70 m.
  - Passarela da vereda girada para o SENTIDO da pista (cruzava de lado, com corrimão na frente).
  - Caras dos NPCs conferidas em close (15 personagens): nenhuma cabeça de robô na cena (procura pelo
    visor `#22d3ee` = 0), todo humano com `g` m/f. Corrigido no JSON: "Caio" estava com gênero "f".
    Repetem nome (e visual, porque a semente é o nome): Seu Antônio ×2, Rafa ×2, Tatu-bola ×2 — se for
    o mesmo personagem reaparecendo, ok; senão, dar nome diferente.
  - **Teste de partida inteira automatizado** (fora do repo, recriar se precisar): um "aluno robô" em
    Playwright segue `GAME.guia.alvo` em passos de 1,6 m, fecha as fichas e resolve quiz/ordenar com a
    resposta do JSON; coleta e rota se resolvem só seguindo a seta. Termina em ~4 min, sem erro de console.
    Precisa de `GAME.guia` e `GAME.painel` (expostos). CDNs mapeadas para cópias locais (npm pack).
  - **Mundo fechado em CORREDOR (opção A escolhida pelo dono, 29/11/2026) — motor 0.8.1, `CACHE` `gilele-v59`.**
    `engine/corridor.js` (`createCorridor`, genérico e desligado por padrão): grade de 1 m com o que é
    andável — faixa do caminho + uma **clareira CONVEXA por parada** (fecho convexo do conteúdo + o
    pedaço do caminho mais perto, engordado) — e toda célula vizinha vira **cerca viva** (moitas em
    InstancedMesh + mourões) com **colisão de 5 m** (o pulo do motor chega a ~3,6 m). A cerca é baixa
    para a câmera: a criança VÊ o que vem adiante, mas só chega passando pelos portões.
    - Liga com `"corredor": { "largura": 9, "extra": [[x, z, raio]] }` no `trilha.json`. As clareiras
      saem **sozinhas** do conteúdo (placas, bots e as rotas deles, cartas, moedas, props, itens da
      coleta, postes da rota); `extra` é só para marco do cenário fora do JSON. `"clareira": raio`
      num nó muda o tamanho da dele. O `buildTerrain` do jogo devolve `{ caminho }` (a mesma `CURVA`
      da pista), que o corredor segue.
    - **Portão de parede a parede**: `corr.portao()` fecha a linha do portão até a cerca, mesmo onde
      o corredor alarga; e `addGate` ganhou `blockH` (colisão invisível mais alta que o portão).
    - **Convexa de propósito**: com clareiras em "dedos" (um círculo por ponto + ligação), a seta
      apontava reto e a criança batia na cerca entre dois dedos (o teste ficava preso).
    - **Regra para o JSON**: nada de uma parada pode ficar ATRÁS do próprio portão. Achado e corrigido
      no Cerrado: a roda de itens da coleta (centro −24, raio 7) passava do portão em −30 → centro e
      cercado foram para −21; o informante da rota (9, −63) estava atrás do portão em −62 → (9, −58).
    - Também saiu um **cupinzeiro no meio da pista** (−1, −16) que travava o boneco (já existia).
    - Teste (Playwright, fora do repo): pela grade (`GAME.corredor.alcanca(ax,az,bx,bz,abertos)`) —
      do início chega na frente do 1º portão e não passa dele; com os portões abertos chega ao fim;
      todo conteúdo `dentro()`; e **andando de verdade** (teclas + pulo) contra a cerca e o portão o
      boneco não sai. A partida inteira com colisão termina em ~4,7 min, sem erro.
    - Os 5 figurantes (`figurantes.rotas`) continuam andando FORA da cerca (são enfeite, sem física):
      dão vida ao que se vê por cima da cerca.
    - **Depois (mesmo dia): o dono pediu a cerca SÓ INDICATIVA** — "não precisa proibir a criança de
      explorar". `"bloquear": false` no `corredor` tira a colisão da cerca (e o `blockH` dos portões):
      caminho e cerca guiam, a trava de conteúdo continua (missão futura não abre a ficha). O padrão
      do motor continua `bloquear: true` para quem quiser o mundo fechado de verdade.
  - **Artifact do Cerrado — CUIDADO com os caminhos:** no artifact os arquivos do jogo ficam na RAIZ e
    o motor em `engine/`, então `main.js` e `scene.js` importam `./engine/…` (no repo é `../../engine/…`).
    Publicar o `scene.js` do repo sem trocar isso deu **tela azul sem nada** (29/11/2026: o módulo do
    motor dava 404). Antes de publicar: copiar o jogo para uma pasta com esse layout, trocar
    `"../../engine/` → `"./engine/` nos .js da raiz e testar servindo a pasta num SUBCAMINHO
    (o artifact não fica na raiz do domínio, então `../../` "funciona" localmente e engana).
  - Portal: o Cerrado segue em **"Em desenvolvimento/testes"** (dono confirmou em 29/11/2026).
  - Fotos reais das fichas: o dono decidiu deixar as ilustrações `.svg` por enquanto.

- **Correções da publicação do Cerrado (29/11/2026) — `CACHE` `gilele-v60`:**
  - Jogo renomeado para **"Expedição ao Cerrado"** (EN "Cerrado Expedition", ES "Expedición al Cerrado"); no
    portal aparece "Expedição ao Cerrado (3º ano)". O `cerTitle`/`cerDesc` aparecia cru porque as strings tinham
    ficado FORA dos objetos `pt/en/es` do `addStrings` em `jogos.html` — conferir isso ao acrescentar chaves.
  - `verificar/` virou **"Área dos Professores"** com duas seções: **➕ Crie uma sala** (4 passos: nome da turma
    → código da sala; nome do professor; visual; link + copiar + enviar pelo WhatsApp via `wa.me/?text=`) e
    **📊 Ver notas** (código da sala + "Um aluno" / "Vários de uma vez"). Na tela do aluno o texto também virou
    "código da sala".
  - **Separador do dígito verificador = PONTO** (`CIENCIAS 3A.8`): traço é difícil no teclado do celular.
    `normSecret` converte `-D` final em `.D`, então código antigo com traço continua valendo e dá a mesma nota.
  - **A data saiu do código da nota** (`hashH` ignora `data`): a professora não precisa informar a data.
    Consequência aceita: o código do mesmo aluno na mesma sala vale em qualquer dia.
  - Visual da professora: cabelos **Cacheado longo** (`curlylong`, existe no `ALLHAIR` mas NÃO no editor dos
    alunos) e **Black power** (no link vem `afro` → no boneco é `h:"none", a:"afro"`); cores de cabelo azul, rosa,
    verde e vermelho; e **rosto** (os 4 dos alunos: feliz, normal, debochado, sério/bravo), 7º campo do `prof=`.
  - `index.html`: 4º destaque do topo "Em 3 idiomas" (grade 2×2).
- **Prova da nota para a professora (29/11/2026, item 7) — `CACHE` `gilele-v61`. Vale para TODOS os jogos da
  Série Escolar** (está em `openConclusao`, `engine/quest/grade.js`): quando a partida foi feita com código de
  sala, a tela final mostra "📸 Mostre para a professora" — tirar print OU "📤 Enviar para a professora"
  (`navigator.share`, senão copia) / "💬 WhatsApp". O link (`linkConferencia`) é
  `verificar/?sala=…&apelido=…&cod=…&nota=…&jogo=…#notas`. A Área dos Professores (`conferirLinkDoAluno`) abre em
  "Ver notas › Um aluno", já preenchida, e **recalcula a nota pelo código** — a `nota` do link é só o que o aluno
  alega: mostra "✅ Confere", "⚠️ Não confere (vale a do código)" ou "❌ código inválido", e avisa se a sala do link
  for diferente da sala salva no aparelho da professora. Não troca a sala salva dela.

- **Correções de 29/11/2026 (tarde) — escolha de personagem + Cerrado — motor 0.8.2, `CACHE` `gilele-v62`:**
  - **Boneco travado na 1ª partida (BUG do motor, valia para todos os jogos):** `world.onUpdate()` devolvia um
    "remover" que fazia `splice(indexOf(fn), 1)`; chamado duas vezes, o `indexOf` dava −1 e o splice apagava o
    **último** callback da lista — o loop do jogo. O `homeScreen` chamava o `stopScenic` duas vezes sempre que a
    tela inicial era fechada por dentro (✏️ editar boneco, idioma, ⚙️, 👥). Resultado: abriu o editor na tela
    inicial → o boneco não anda (o joystick acende, o mundo desenha). Reload "consertava" porque aí a criança já
    não abria o editor. Corrigido: remover é idempotente, `stopScenic` também, o loop itera uma CÓPIA da lista
    e um erro num callback não derruba os outros (`[gilele] erro no loop` no console).
  - **Rosto em todos os tipos**: carinha, cavalo e zumbi agora usam os 4 rostos (normal mantém o rosto próprio
    de cada um). Cavalo e carinha montam rosto e cabelo num grupo "crânio" (`skull`) que imita a cabeça padrão;
    no cavalo a boca vai no focinho (`buildHorseHead(head, lk, face)`).
  - **Cabelo: lista ÚNICA** `HAIR_LIST` para qualquer personagem (inclusive bicho, ET, cavalo, zumbi, carinha,
    professor e professora): curto, espetado, longo, rabo, maria-chiquinha, chanel, cacheado, careca, black power
    e **Super**. `HAIRS.m/f` apontam para ela (compatibilidade). **Black power virou cabelo** (`h: "afro"`):
    saiu de `ACCS`/`ACC_CHAIN` e `sanitizeLook` converte o look antigo `a: "afro"` em `h: "afro"`. O anel do
    black power deixa a frente livre (cobria o rosto). A Área dos Professores usa a mesma lista.
  - **Easter egg "Super"** (cabelo de mechas para cima; o nome é só "Super") + **pose de vitória**
    `victoryPose({ world, me })` em `engine/victory.js`: pose de força (`pose = "power"` no `Character`),
    rosto "sigma" (bravo), aura amarela (PointLight + esfera aditiva + faíscas), cabelo piscando de cor
    (`ret.hair` = peças do cabelo guardadas pelo `buildAvatar`) e câmera de FRENTE girando devagar. Ligar DEPOIS
    do loop do jogo. Usam: Série Escolar (`terminar()`, a tela final abre 4,5 s depois), Apagão (fim do
    capítulo) e Aprendizado (última aula, 12 s). HTML avulsos: objeto `VIC` (cópia), ligado no `showWin()`.
  - **Cerrado sem código da sala**: o campo diz "(opcional)" e há o botão azul **🎈 Jogar só por diversão
    (sem código)** — joga igual, só não sai o código da nota (some quando a criança veio pelo link da professora).
  - **Tecla na dica de ação**: "💬 Conversar com Dona Marta (J)" / "🔍 Examinar (J)" (`qTalk {a}` + `qKey`).
  - HTML avulsos (Parkour Tabuada, EZ Obby): tudo acima replicado à mão (listas, `buildHair` afro/super/curlylong,
    `faceHappy`, cavalo/carinha/zumbi com rosto e cabelo, editor sem "noHair"/"noFace", `headTop` com cabelo alto).

- **Bateria de testes com alunos-robô (29/11/2026) e correções — `CACHE` `gilele-v63`. Vale para os 4 jogos da Série Escolar.**
  Robô em Playwright (fora do repo) simulando professora, alunos honestos, crianças lentas de 10 anos e malandros.
  - **Código da nota com 5 dígitos** (`engine/quest/code.js`): `r` de 0 a 9 (`MAX_PAYLOAD` 1009, `MOD` 100000) →
    chute/código emprestado passa em ~1% (com 4 dígitos passava em ~50%). O **jogo entra no hash**
    (`hashH(segredo, apelido, jogo)`; `gerarCodigo/lerCodigo({ …, jogo })`, `jogo` = `gameId`): código do Cerrado
    não vale no Egito. A Área dos Professores tem o seletor **Jogo** em "Ver notas" (`#jogoN`, valor = gameId;
    acrescentar cada jogo novo ali e no `#jogo` do link). Códigos de 4 dígitos antigos deixam de valer.
  - **Espaços não contam no código da sala** (`normSecret` tira todos): `montarCodigoTurma("Ciências 3A")` →
    `CIENCIAS3A.4`. **Sem o número final é bloqueado** (`conferirCodigoTurma` → `erro: "semDigito"`, string
    `qSecretNoDigit`): antes entrava calado e a nota nunca batia.
  - **Link de conferência**: vale a sala SALVA no aparelho da professora; link de outra sala = ❌ "Não vale"
    (antes mostrava "✅ Confere" de uma sala inventada pelo aluno). Sem sala salva usa a do link e avisa.
  - **Rota sem dica em loop** (`challenges.js`): poste fora da ordem conta UM erro por encostada (`armado`,
    rearma a > 4 m) e `mostrarDica` nunca empilha (uma aberta por vez). Antes eram ~9 janelas em 2 s e, no
    celular, a criança ficava presa. O poste do círculo do Cerrado saiu de perto do portão (0,−60 → −5,−57).
  - **Continuar de onde parou** (`quest.js`, `localStorage "gilele:questSave:<gameId>"`): salva depois de cada
    parada (índice, notas dos portões, moedas), vale 12 h e só para o mesmo apelido + sala; ao começar pergunta
    "▶ Continuar / 🆕 Começar do zero". Apagado ao terminar.
  - **Tela final**: nota e código em caixas separadas (no celular grudavam: "5,21431"); com código, a festa
    dura 3 s (`openFinishScreen({ festaMs })`) para o print sair limpo.

- Cerrado, rodada de 02/12/2026 (pedido do dono):
  - Nome: "2ª série infantil" (antes "3º ano"; "infantil" para não confundir com o ensino médio). Só o nome mudou.
  - **Chegar perto não dispara mais nada** no motor de trilha (`engine/quest.js`): placa, portão, item da coleta e poste da rota só MOSTRAM a opção ("🔍 Examinar", "🚪 Abrir o portão", "✋ Pegar…", "📍 Marcar o poste…") e agem com ✋ / J, igual ao Apagão. Desafios de mundo usam `ctx.addAcao(fn)` → `{ d2, texto, fazer }` (sem `addAcao`, coleta/rota caem no comportamento antigo).
  - O 💬 de baixo saiu; o 💬 do topo só aparece com amigos na sala. ✋ virou o botão grande.
  - Moedas seguem o relevo (`sc.heightAt`) e `createCoins(world, { radius })` (Cerrado usa 1,4 m); o contador 🪙 pula e mostra "+1".
  - Trilha dobrada: 3 paradas novas (Viveiro de mudas → encaixar partes da planta; Toca dos bichos → quiz; Trilha limpa → coleta do lixo, desafio final peso 2) e desafios antigos maiores (coleta 5 itens, rota com ⭐, quiz com 5 perguntas). Mapa até z ≈ −212 (`scene.js`: chão 560 e morros centrados em z = −95). Minutos do JSON recalibrados para o tempo real.
  - Lobo-guará refeito (ficha `fotos/lobo-guara.svg` e modelo 3D `ANIMAIS.loboGuara`, que agora anda na Toca dos bichos).
  - Cabelo "Super" mais alto (mechas 1,5×) no motor e nos dois HTML avulsos; entrou também na Área dos Professores (`verificar/`), que além disso cortava o código da nota em 4 dígitos (agora 5).
