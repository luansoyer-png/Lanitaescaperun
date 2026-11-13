# SUPER LANITA RUN 🏃‍♀️🍳🚌👾🔤🎨⬆️🌍🔐

Jogo 2D de corrida infinita (*Endless Runner*) para navegadores, desenvolvido exclusivamente com **HTML5**, **CSS3**, **JavaScript Puro** e **Canvas API**, com sistema de contas e salvamento por usuário.

---

## 🌐 Versão Web (Navegador) vs. Versão PC (Desktop)

O projeto está organizado em duas partes separadas:
1. **[`Lanita-Run`](file:///c:/Users/luanm/OneDrive/%C3%81rea%20de%20Trabalho/Programa%C3%A7%C3%A3o/Lanita-Run)**: Versão limpa para navegadores web e publicação em servidores (`index.html`, `js/`, `css/`, `assets/`, `api/`).
2. **[`lanita pc`](file:///c:/Users/luanm/OneDrive/%C3%81rea%20de%20Trabalho/Programa%C3%A7%C3%A3o/lanita%20pc)**: Versão exclusiva para Windows contendo o **`Instalador_SuperLanitaRun.exe`** autônomo com o ícone da skin da personagem Lanita.

---

1. **Menu Inicial Temático (`assets/interface/start.jpg`) + Música Exclusiva (`musica_menu.mp3`) + Score na Tela Inicial**:
   - Menu inicial utilizando a arte `assets/interface/start.jpg` como tema visual.
   - A trilha sonora [`musica_menu.mp3`](file:///c:/Users/luanm/OneDrive/%C3%81rea%20de%20Trabalho/Programa%C3%A7%C3%A3o/Lanita-Run/musica_menu.mp3) toca **exclusivamente no Menu Inicial**, parando automaticamente assim que a partida começa.
   - **Score na Tela Inicial (Atualização a cada 5 minutos no Banco de Dados)**:
     - Exibe um mini-painel **🏆 SCORE (TOP USUÁRIOS)** sempre visível no topo da Tela Inicial e uma aba dedicada **🏆 Score (Usuários)** com o ranking completo de pontuação de cada usuário cadastrado.
     - Sincroniza e atualiza automaticamente a pontuação de cada usuário no Banco de Dados (**LocalStorage**, **IndexedDB** e API PHP [`api/db.php`](file:///c:/Users/luanm/OneDrive/%C3%81rea%20de%20Trabalho/Programa%C3%A7%C3%A3o/Lanita-Run/api/db.php)) **a cada 5 minutos** (`300.000 ms`), além de atualizar ao bater recorde e possuir botão **🔄 Atualizar Agora**.
   - Navegação por abas rápidas: **👥 Personagens (6)**, **🎨 Skins (50 🍳)**, **⬆️ Níveis / Evoluir** e **🏆 Score (Usuários)**.

2. **Banco de Dados de Contas (Login, Criação de Conta e Save Individual)**:
   - Tela de autenticação (**Entrar** / **Criar Conta**) para cada jogador criar seu login e senha.
   - Todo o progresso (recorde, saldo de frigideiras, personagens desbloqueados, skins compradas e níveis de habilidades) fica salvo individualmente na conta do usuário (via **IndexedDB** + `localStorage` + API PHP [`api/db.php`](file:///c:/Users/luanm/OneDrive/%C3%81rea%20de%20Trabalho/Programa%C3%A7%C3%A3o/Lanita-Run/api/db.php) para servidores web).

3. **Sistema Anti-Cache Automático para Servidor Web**:
   - Configuração completa em [`index.html`](file:///c:/Users/luanm/OneDrive/%C3%81rea%20de%20Trabalho/Programa%C3%A7%C3%A3o/Lanita-Run/index.html) (meta tags + carregamento dinâmico com *cache-busting* `?_t=timestamp` e limpeza de *CacheStorage*/*ServiceWorker*), além de [`.htaccess`](file:///c:/Users/luanm/OneDrive/%C3%81rea%20de%20Trabalho/Programa%C3%A7%C3%A3o/Lanita-Run/.htaccess) e [`_headers`](file:///c:/Users/luanm/OneDrive/%C3%81rea%20de%20Trabalho/Programa%C3%A7%C3%A3o/Lanita-Run/_headers) para que atualizações subidas no servidor apareçam imediatamente sem precisar limpar o cache do navegador.

4. **6 Personagens Selecionáveis (`assets/personagens/personagem01` a `06`)**:
   - **Lanita** (`personagem01`): Gratuita (desbloqueada desde o início).
   - **Elisa** (`personagem02`): 500 frigideiras.
   - **Luan** (`personagem03`): 500 frigideiras.
   - **Danilo** (`personagem04`): 500 frigideiras.
   - **Wagner** (`personagem05`): 500 frigideiras.
   - **Ytalo** (`personagem06`): 500 frigideiras.

5. **Cena Estática de Início de Jogo (`iniciogame.png` na Fase 01 — Rio de Janeiro) com Personagem 3x Maior e Balão de Fala com 10 Frases Randomizadas**:
   - No início de cada partida (Fase 01 — Rio de Janeiro), o jogo exibe o fundo estático [`assets/fases/fase01/fundos/iniciogame.png`](file:///c:/Users/luanm/OneDrive/%C3%81rea%20de%20Trabalho/Programa%C3%A7%C3%A3o/Lanita-Run/assets/fases/fase01/fundos/iniciogame.png) com a **imagem da personagem com o triplo (3x) do tamanho** (`174×180px`) e um **balão de fala estilo mangá menor e com fundo branco** (`.manga-speech-bubble`), nivelado a partir do canto direito superior do personagem (com ajuste dinâmico automático também em **Tela Cheia**).
   - A cada partida iniciada, o jogo sorteia aleatoriamente uma entre **10 frases hilárias**:
     1. *"Cansei de fingir que sou útil por hoje; agora preciso vazar pra casa porque deixei um feijão de molho que já deve estar criando sotaque e exigindo direitos trabalhistas."*
     2. *"Encerrei meu expediente no hospício, partiu casa antes que o monstro de roupas em cima da cadeira ganhe consciência e domine o quarto."*
     3. *"Meu cérebro deu tela azul da morte, estou indo embora agora porque tenho um encontro inadiável com a pia cheia de louça me julgando em silêncio."*
     4. *"Bati o ponto e saí correndo: tenho uma missão de alta complexidade em casa que consiste em ficar 40 minutos encarando a geladeira aberta esperando um lanche se teletransportar pra lá."*
     5. *"Fim de turno, clã! Tô vazando porque preciso ir pra casa separar a briga de egos entre os meus gatos e fingir que eu ainda mando em alguma coisa na minha vida."*
     6. *"Declarei falência da minha paciência aqui; agora vou pra casa encarar o evento canônico que é montar uma gaveta que comprei na internet sem ler o manual."*
     7. *"Larguei a caneta e abracei a liberdade, preciso voar pra casa porque prometi a mim mesmo que ia molhar as plantas antes que a minha samambaia vire esturricada em praça pública."*
     8. *"Desliguei o PC na velocidade da luz: preciso muito ir pra casa testar uma receita duvidosa do TikTok que provavelmente vai me render uma leve dor de barriga e muito arrependimento."*
     9. *"Já dei minha cota de esforço pro capitalismo hoje; agora vou vazar pra casa caçar a tampa de um pote de plástico que desapareceu numa dimensão paralela."*
     10. *"Cabo o milho, cabo a pipoca! Fui, preciso ir correndo pra casa tentar dobrar um lençol de elástico antes de aceitar a derrota e socar ele embolado no fundo do armário."*
   - Ao clicar/tocar ou pressionar `ESPAÇO`/`ENTER`, o personagem dispara correndo pela tela e o jogo muda para o cenário em movimento da fase.

6. **Pasta `skin` e 7 Skins Coloridas por Personagem (50 Frigideiras cada)**:
   - Cada um dos 6 personagens (`personagem01` a `personagem06`) possui uma subpasta `skin/` contendo **7 skins com cores diferentes** (`skin01.png` / `skin01_correndo.png` até `skin07.png` / `skin07_correndo.png`: *Rubi*, *Safira*, *Esmeralda*, *Ouro Solar*, *Ametista*, *Ciano Neon* e *Rosa Choque*).
   - Cada skin custa **50 frigideiras** e fica salva na conta do jogador.

7. **Sistema de Níveis e Evolução de Habilidades (5 Níveis por Habilidade)**:
   - Cada personagem pode evoluir individualmente **3 habilidades** até o **Nível 5**:
     - **❤️ Coração (`coracao`)**: Cada nível concede **+1 coração** inicial na partida (até +5 corações extras no Nível 5).
     - **⏱️ Duração dos Coletáveis (`duracao`)**: O efeito de cada coletável dura **7 segundos por nível** (Nível 1 = 7s, Nível 2 = 14s, Nível 3 = 21s, Nível 4 = 28s, Nível 5 = 35s).
     - **🍀 Sorte (`sorte`)**: Aumenta progressivamente a chance de aparecerem frigideiras especiais (**Dourada**, **Vermelha** e **Azul**) durante a partida.

8. **10 Fases Mundiais (`assets/fases/fase01` até `fase10`), Ciclo Dia/Noite, Batalha de Chefe e Tela "Parabéns!!!"**:
   - As 10 fases possuem os nomes das cidades mundiais:
     1. **Rio de Janeiro** (`fase01`)
     2. **Tokyo** (`fase02`)
     3. **Nova York** (`fase03`)
     4. **Cidade do México** (`fase04`)
     5. **Havaí** (`fase05`)
     6. **Ushuaia** (`fase06`)
     7. **Luanda** (`fase07`)
     8. **Sidney** (`fase08`)
     9. **Londres** (`fase09`)
     10. **Paris** (`fase10`)
   - Cada fase possui as subpastas `fundos/` (`fundo.png`, `fundo_noite.png` e, exclusivamente na `fase01` Rio de Janeiro, `iniciogame.png`), `obstaculos/` e `chefe/` (`chefe.png`).
   - Dentro de cada fase, o cenário alterna entre **Dia (`fundo.png`)** e **Noite (`fundo_noite.png`)** a cada **2.500 pontos**.
   - **Chefe de Fim de Fase (a cada 5.000 pontos) — Confronto Estático e 10 Frases Randomizadas**:
     - Ao alcançar a pontuação do Chefe, o contador de pontos para, os obstáculos normais saem da tela e **tanto a personagem quanto o Chefe param completamente na tela**.
     - Um **balão de fala estilo mangá** com fundo branco aparece sobre a personagem exibindo aleatoriamente uma entre **10 frases cômicas de confronto**:
       1. *"Nem respira direito, dá meia-volta bem devagarzinho e finge que a gente nem nasceu."*
       2. *"Meu Deus do céu, eu não tenho psicológico nem plano de saúde pra encarar o que tá logo ali na frente."*
       3. *"Olhei, processei a informação e meu instinto de sobrevivência mandou avisar que o caminho agora é dando ré."*
       4. *"Finge demência e anda rápido na direção contrária, porque se isso aí resolver olhar pra cá, acabou pra gente."*
       5. *"Olha, eu até tinha planos pro futuro, então prefiro fingir que nunca vi esse trecho da rua e sumir daqui."*
       6. *"Travei. Minha alma acabou de sair do corpo, deu uma olhada naquilo ali na frente e decidiu voltar correndo."*
       7. *"Esquece tudo o que eu disse sobre cortar caminho por aqui: meia-volta agora, e se você tem amor à vida, nem olha pra trás."*
       8. *"Se você der mais um passo pra frente, eu finjo que nem te conheço e saio em disparada pro outro lado."*
       9. *"Não faz nenhum barulho, não faz contato visual e pelo amor de Deus anda no passinho do caranguejo pra trás."*
       10. *"Rapaz, a coragem que eu achei que tinha evaporou todinha em três segundos; vira logo essa esquina antes que dê ruim!"*
     - **Assim que o jogador apertar qualquer botão, tecla ou tocar na tela**, o balão se fecha e **a luta contra o Chefe começa imediatamente!**
     - As **frigideiras continuam vindo** normalmente durante a luta contra o Chefe.
     - O Chefe dispara **raios laser vermelhos** em padrões únicos por fase e morre após **5 pisadas em cima dele** (com barra de vida no topo da tela).
     - Ao derrotar o Chefe, aparece a tela **"Parabéns!!!"** com o botão **"Próxima Fase"** para avançar.

9. **Letras Colecionáveis `L - A - N - I - T - A` Maiores (+1 Continue)**:
   - Durante cada fase, as letras **L, A, N, I, T, A** aparecem espalhadas nessa ordem exata com tamanho ampliado (`54px`) para facilitar a visualização e coleta.
   - Cada letra aparece apenas uma vez por fase (não reaparece se o jogador deixar passar uma).
   - Ao coletar todas as 6 letras na fase, o jogador ganha **+1 Continue** (`🎟️`), podendo continuar a partida exatamente de onde parou caso perca todos os corações.

10. **Movimentação Livre para Todos os Personagens + Pulo em 3 Estágios**:
    - Todos os 6 personagens podem se mover livremente para frente e para trás o tempo todo usando `A`/`D`, Setas `◄`/`►` ou os botões `◀`/`▶` na tela.
    - O pulo responde em 3 estágios (**Curto, Médio e Longo**) conforme a duração do clique do mouse, toque na tela ou tecla pressionada (`ESPAÇO` / `Seta para Cima`), sem poluir a tela com textos sobre a cabeça da personagem.

11. **Moedas 3D Giratórias e Poderes Especiais (Bota, Escudo e Martelo)**:
    - **Moeda Dourada (Giro 3D Contínuo)**: +10 pontos e +1 moeda no saldo. Rende visualmente em rotação 3D contínua no eixo vertical com relevo metálico e brilho dinâmico.
    - **🥾 Bota Veloz (Poder de Duplo Pulo — Raro)**: +50 pontos, +5 moedas e concede o poder de **Duplo Pulo** (com duração de `7s × Nível de Duração`).
    - **🛡️ Escudo Defensivo (Poder Protetor — Raro)**: +30 pontos, +3 moedas e ativa um **Escudo de Proteção** que anula 1 colisão de obstáculo sem perder coração (com duração de `7s × Nível de Duração`).
    - **🔨 Martelo Demolidor (Poder de Dano — Raro)**: +30 pontos, +3 moedas e concede munição de **Martelo de Demolição arremessável** (duração de `7s × Nível de Duração`). Pressione `X`, `Z`, `Shift` ou o botão `🔨` na tela para **arremessar o martelo giratório em alta velocidade e destruir qualquer obstáculo à frente**.

12. **Códigos Secretos na Tela Inicial**:
    - **`19048819` — Modo Automático Perfeito (`🤖AUTO`)**: Quando digitado na tela inicial ou menu, a personagem joga no piloto automático desviando dos obstáculos, arremessando martelos demolidores, coletando moedas/letras e derrotando os chefes.
    - **`01032018` — +500 Moedas**: Quando digitado na tela inicial ou menu, adiciona imediatamente **+500 moedas** ao saldo da carteira.
    - **`14061999` — Imortalidade (`🛡️IMORTAL`)**: Quando digitado na tela inicial ou menu, ativa o modo **Imortal**, tornando o personagem imune a perder vidas contra obstáculos, chefes e raios laser.
    - **`12539239730` — Desbloquear Todos os Mapas (Fases 01 a 10)**: Quando digitado na tela inicial ou menu, libera instantaneamente todas as 10 fases e cidades do jogo para todos os personagens no seletor de fases.
    - **`190402` até `190410` — Selecionar Fase Inicial**: Quando digitado na tela inicial, define em qual fase a partida iniciará:
      - `190402` ➔ Inicia na **Fase 02 (Tokyo)**
      - `190403` (ou `1904203`) ➔ Inicia na **Fase 03 (Nova York)**
      - `190404` ➔ Inicia na **Fase 04 (Cidade do México)**
      - `190405` ➔ Inicia na **Fase 05 (Havaí)**
      - `190406` ➔ Inicia na **Fase 06 (Ushuaia)**
      - `190407` ➔ Inicia na **Fase 07 (Luanda)**
      - `190408` ➔ Inicia na **Fase 08 (Sidney)**
      - `190409` ➔ Inicia na **Fase 09 (Londres)**
      - `190410` ➔ Inicia na **Fase 10 (Paris)**

13. **Chefes com Ataques Exclusivos e Progressivos por Fase (1 a 10)**:
    - **Fase 01 (Rio de Janeiro)**: Tiro Direto clássico em alturas alternadas (rasteiro, médio e alto).
    - **Fase 02 (Tokyo)**: Rajada dupla tecnológica em sequência veloz (*burst shot*).
    - **Fase 03 (Nova York)**: Laser duplo paralelo de alta tensão (alto e baixo simultâneos).
    - **Fase 04 (Cidade do México)**: Raio oscilante em onda senoidal (*wave laser*) com flutuação.
    - **Fase 05 (Havaí)**: Disparo triplo em leque (*spread shot* 3 direções angulares).
    - **Fase 06 (Ushuaia)**: Lança glacial supersônica com saltos aéreos do chefe.
    - **Fase 07 (Luanda)**: Laser bumerangue giratório que desacelera e volta pela tela.
    - **Fase 08 (Sidney)**: Pulso gravitacional denso com pulsos alternados rasteiro e aéreo.
    - **Fase 09 (Londres)**: Cortina perfurante tripla com fresta de escape rápida.
    - **Fase 10 (Paris)**: Chuva laser orbital diagonal caindo do céu combinada com lasers duplos frontais e flutuação senoidal acelerada.
