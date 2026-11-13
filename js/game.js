/**
 * ============================================================================
 * SUPER LANITA RUN — Jogo 2D Endless Runner (HTML5 / Canvas API / JS Puro)
 * ============================================================================
 * Recursos implementados:
 * - 5 Personagens selecionáveis e compráveis:
 *   1. Lanita (Gratuita)
 *   2. Elisa (500 frigideiras)
 *   3. Luan (500 frigideiras)
 *   4. Danilo (500 frigideiras)
 *   5. Wagner (500 frigideiras)
 * - Salvamento persistente em localStorage (recorde, saldo de frigideiras,
 *   personagens desbloqueados e personagem selecionado).
 * - Botão de PAUSE (no HUD e tecla P / ESC) + opção de TELA CHEIA (tecla F).
 * - 10 Fases organizadas em assets/fases/fase01..fase10 (fundos, obstaculos e
 *   chefe), com ciclo de DIA e NOITE a cada 2.500 pontos.
 * - Letras Colecionáveis L - A - N - I - T - A:
 *   • Aparecem espalhadas pela fase rigorosamente na ordem L, A, N, I, T, A.
 *   • Cada letra aparece apenas uma vez por fase (não reaparece se for perdida).
 *   • Ao coletar todas as 6 letras, o jogador ganha +1 CONTINUE!
 * - Batalha de CHEFE no final de cada fase (a cada 5.000 pontos):
 *   • O contador de pontos para temporariamente.
 *   • Todos os obstáculos normais são removidos, ficando o Chefe + Frigideiras.
 *   • O Chefe atira raios laser vermelhos em diferentes alturas para esquivar.
 *   • O Chefe possui uma barra de vida na tela e morre com 5 pisadas em cima dele.
 *   • Ao derrotar o Chefe, exibe a tela "Parabéns!!!" com botão "Próxima Fase".
 * - Pulo em 3 Estágios (Curto, Médio e Longo) conforme duração do clique,
 *   sem exibir texto do tipo de pulo acima da cabeça da personagem.
 * - Coletáveis de Frigideiras (com especiais raras):
 *   • Normal (+10 pts, +1 moeda)
 *   • Dourada (Rara: +50 pts, +5 moedas, concede Duplo Pulo)
 *   • Vermelha (Rara: +30 pts, +3 moedas, destrói 1 obstáculo ao colidir)
 *   • Azul (Rara: +30 pts, +3 moedas, permite andar p/ frente e p/ trás e
 *     permanece ativa até o personagem perder o próximo coração/vida!)
 * - Código Secreto "19048819" na Tela Inicial:
 *   • Quando digitado na tela inicial, ao clicar em START a personagem joga
 *     no modo automático mais perfeito possível (desviando de obstáculos,
 *     coletando frigideiras/letras e derrotando chefes automaticamente!).
 * ============================================================================
 */

(function () {
  'use strict';

  /* ==========================================================================
     1. CONFIGURAÇÕES GERAIS, PERSONAGENS, FASES, CHEFE E CÓDIGO SECRETO
     ========================================================================== */
  const CANVAS_WIDTH = 900;
  const CANVAS_HEIGHT = 400;
  const GROUND_Y = 340;

  // Códigos Secretos de Desenvolvedor na Tela Inicial / Menu:
  // - 19048819: Modo Automático Perfeito (🤖AUTO)
  // - 01032018: Ganha +500 Frigideiras / Moedas
  // - 14061999: Modo Imortalidade (🛡️IMORTAL)
  // - 12539239730: Libera todos os mapas e fases (01 a 10)
  // - 190402 até 190410 (ou 1904203): Selecionar fase inicial
  const SECRET_AUTOPILOT_CODE = '19048819';
  const SECRET_PANS_CODE = '01032018';
  const SECRET_IMMORTAL_CODE = '14061999';
  const SECRET_UNLOCK_ALL_MAPS_CODE = '12539239730';

  // Letras colecionáveis por fase (na ordem exata L - A - N - I - T - A)
  const LANITA_LETTERS = ['L', 'A', 'N', 'I', 'T', 'A'];
  // Marcos de pontuação dentro de cada fase de 5.000 pts nos quais cada letra aparece (1 única vez por fase)
  const LETTER_SPAWN_OFFSETS = [550, 1250, 1950, 2650, 3400, 4150];

  // Física e Pulo em 3 Estágios (Reduzido para ~55% da altura original, ágil e sem flutuação)
  const GRAVITY = 0.70;
  const JUMP_STAGES = {
    SHORT: {
      stage: 1,
      vy: -7.5
    },
    MEDIUM: {
      stage: 2,
      thresholdMs: 95,
      vy: -9.8
    },
    LONG: {
      stage: 3,
      thresholdMs: 200,
      vy: -11.9
    }
  };

  const INITIAL_SPEED = 6.0;
  const MAX_SPEED = 13.5;
  const SPEED_ACCELERATION = 0.0006;

  // Dimensões e Limites de Movimentação da Personagem
  const PLAYER_CONFIG = {
    defaultX: 90,
    minX: 35,
    maxX: 760,
    walkSpeed: 5.5,
    width: 58,
    height: 60,
    hitboxPaddingX: 10,
    hitboxPaddingY: 6
  };

  // Intervalo de Atualização do Score no Banco de Dados: a cada 5 minutos (300.000 ms)
  const SCORE_SYNC_INTERVAL_MS = 5 * 60 * 1000;

  // Chaves de Persistência e Banco de Dados de Contas e Score
  const STORAGE_KEYS = {
    HIGHSCORE: 'lanita_run_highscore',
    WALLET_PANS: 'super_lanita_wallet_pans',
    UNLOCKED_CHARS: 'super_lanita_unlocked_chars',
    SELECTED_CHAR: 'super_lanita_selected_char',
    UNLOCKED_SKINS: 'super_lanita_unlocked_skins',
    SELECTED_SKINS: 'super_lanita_selected_skins',
    CHAR_SKILL_LEVELS: 'super_lanita_char_skill_levels',
    ACCOUNTS_DB: 'super_lanita_accounts_db_v1',
    ACTIVE_USER: 'super_lanita_active_user_v1',
    SCOREBOARD_DB: 'super_lanita_scoreboard_db_v1',
    LAST_SCORE_SYNC: 'super_lanita_last_score_sync_v1'
  };

  // Catálogo dos 6 Personagens: Lanita, Elisa, Luan, Danilo, Wagner e Ytalo (500 🍳)
  const CHARACTERS = [
    {
      id: 'personagem01',
      name: 'Lanita',
      cost: 0,
      idlePath: 'assets/personagens/personagem01/personagem.png',
      runPath: 'assets/personagens/personagem01/personagem_correndo.png'
    },
    {
      id: 'personagem02',
      name: 'Elisa',
      cost: 500,
      idlePath: 'assets/personagens/personagem02/personagem.png',
      runPath: 'assets/personagens/personagem02/personagem_correndo.png'
    },
    {
      id: 'personagem03',
      name: 'Luan',
      cost: 500,
      idlePath: 'assets/personagens/personagem03/personagem.png',
      runPath: 'assets/personagens/personagem03/personagem_correndo.png'
    },
    {
      id: 'personagem04',
      name: 'Danilo',
      cost: 500,
      idlePath: 'assets/personagens/personagem04/personagem.png',
      runPath: 'assets/personagens/personagem04/personagem_correndo.png'
    },
    {
      id: 'personagem05',
      name: 'Wagner',
      cost: 500,
      idlePath: 'assets/personagens/personagem05/personagem.png',
      runPath: 'assets/personagens/personagem05/personagem_correndo.png'
    },
    {
      id: 'personagem06',
      name: 'Ytalo',
      cost: 500,
      idlePath: 'assets/personagens/personagem06/personagem.png',
      runPath: 'assets/personagens/personagem06/personagem_correndo.png'
    }
  ];

  // 7 Skins Coloridas para cada personagem (50 frigideiras cada) + Skin Padrão gratuita
  const SKIN_COST = 50;
  const CHARACTER_SKINS = [
    { id: 'default', name: 'Padrão', cost: 0, color: '#f8fafc' },
    { id: 'skin01', name: 'Rubi', cost: SKIN_COST, color: '#ef4444' },
    { id: 'skin02', name: 'Safira', cost: SKIN_COST, color: '#3b82f6' },
    { id: 'skin03', name: 'Esmeralda', cost: SKIN_COST, color: '#22c55e' },
    { id: 'skin04', name: 'Ouro Solar', cost: SKIN_COST, color: '#eab308' },
    { id: 'skin05', name: 'Ametista', cost: SKIN_COST, color: '#a855f7' },
    { id: 'skin06', name: 'Ciano Neon', cost: SKIN_COST, color: '#06b6d4' },
    { id: 'skin07', name: 'Rosa Choque', cost: SKIN_COST, color: '#ec4899' }
  ];

  // Sistema de Níveis de Habilidades (5 Níveis para cada uma das 3 habilidades)
  const MAX_SKILL_LEVEL = 5;
  const SKILL_UPGRADE_COST_BASE = 100;
  const SKILL_DEFINITIONS = [
    {
      id: 'coracao',
      name: '❤️ Coração',
      shortDesc: '+1 Coração por Nível',
      getEffectText: (lvl) => `+${lvl} ❤️ (${3 + lvl} Corações)`
    },
    {
      id: 'duracao',
      name: '⏱️ Duração Coletáveis',
      shortDesc: '7 Segundos por Nível',
      getEffectText: (lvl) => `${lvl * 7}s de efeito`
    },
    {
      id: 'sorte',
      name: '🍀 Sorte Especial',
      shortDesc: '+Chance de Poderes (Bota, Escudo, Martelo)',
      getEffectText: (lvl) => `+${lvl * 6}% Chance de Poderes`
    }
  ];

  // Progressão de Fases (a cada 5.000 pts), Nomes Mundiais e Ciclo Dia/Noite (a cada 2.500 pts)
  const TOTAL_PHASES = 10;
  const POINTS_PER_PHASE = 5000;
  const DAY_NIGHT_INTERVAL = 2500;
  const BOSS_ENABLED = false; // FLAG CENTRAL: Alterne para true para reativar todos os chefes
  const BOSS_MAX_HP = 5;

  const PHASE_NAMES = {
    1: 'Rio de Janeiro',
    2: 'Tokyo',
    3: 'Nova York',
    4: 'Cidade do México',
    5: 'Havaí',
    6: 'Ushuaia',
    7: 'Luanda',
    8: 'Sidney',
    9: 'Londres',
    10: 'Paris'
  };

  function getPhaseCityName(phaseNum) {
    return PHASE_NAMES[phaseNum] || `Fase ${phaseNum}`;
  }

  // Frases aleatórias da cena estática de início (iniciogame)
  const INTRO_QUOTES = [
    'Cansei de fingir que sou útil por hoje; agora preciso vazar pra casa porque deixei um feijão de molho que já deve estar criando sotaque e exigindo direitos trabalhistas.',
    'Encerrei meu expediente no hospício, partiu casa antes que o monstro de roupas em cima da cadeira ganhe consciência e domine o quarto.',
    'Meu cérebro deu tela azul da morte, estou indo embora agora porque tenho um encontro inadiável com a pia cheia de louça me julgando em silêncio.',
    'Bati o ponto e saí correndo: tenho uma missão de alta complexidade em casa que consiste em ficar 40 minutos encarando a geladeira aberta esperando um lanche se teletransportar pra lá.',
    'Fim de turno, clã! Tô vazando porque preciso ir pra casa separar a briga de egos entre os meus gatos e fingir que eu ainda mando em alguma coisa na minha vida.',
    'Declarei falência da minha paciência aqui; agora vou pra casa encarar o evento canônico que é montar uma gaveta que comprei na internet sem ler o manual.',
    'Larguei a caneta e abracei a liberdade, preciso voar pra casa porque prometi a mim mesmo que ia molhar as plantas antes que a minha samambaia vire esturricada em praça pública.',
    'Desliguei o PC na velocidade da luz: preciso muito ir pra casa testar uma receita duvidosa do TikTok que provavelmente vai me render uma leve dor de barriga e muito arrependimento.',
    'Já dei minha cota de esforço pro capitalismo hoje; agora vou vazar pra casa caçar a tampa de um pote de plástico que desapareceu numa dimensão paralela.',
    'Cabo o milho, cabo a pipoca! Fui, preciso ir correndo pra casa tentar dobrar um lençol de elástico antes de aceitar a derrota e socar ele embolado no fundo do armário.'
  ];

  // Diálogos de apresentação associados à identidade de cada personagem
  const CHARACTER_INTRO_QUOTES = {
    personagem01: [...INTRO_QUOTES],
    personagem02: [
      'Chega de papo furado! Minha moto tá na porta e hoje eu vou cruzar a cidade antes do sinal fechar!',
      'Larguei tudo na mesa e saí! Se alguém perguntar por mim, avisa que fui ser feliz no asfalto!',
      ...INTRO_QUOTES
    ],
    personagem03: [
      'Desliguei os servidores! Quem ligou, ligou; quem não ligou, só amanhã depois do meu café!',
      'Fechei o código, dei commit e fui! Se quebrar em produção, culpem o estagiário invisível!',
      ...INTRO_QUOTES
    ],
    personagem04: [
      'Hora do show! Deixei o trabalho pra trás porque a rua tá chamando e meu tênis tá tinindo!',
      ...INTRO_QUOTES
    ],
    personagem05: [
      'Missão cumprida por hoje! Agora é modo turbo ativado direto pro descanso!',
      ...INTRO_QUOTES
    ],
    personagem06: [
      'Bati o recorde do dia e parti! Ninguém me alcança quando a liberdade canta!',
      ...INTRO_QUOTES
    ]
  };

  // Frases aleatórias de confronto ao encontrar o Chefe no final de cada fase
  const BOSS_STANDOFF_QUOTES = [
    'Nem respira direito, dá meia-volta bem devagarzinho e finge que a gente nem nasceu.',
    'Meu Deus do céu, eu não tenho psicológico nem plano de saúde pra encarar o que tá logo ali na frente.',
    'Olhei, processei a informação e meu instinto de sobrevivência mandou avisar que o caminho agora é dando ré.',
    'Finge demência e anda rápido na direção contrária, porque se isso aí resolver olhar pra cá, acabou pra gente.',
    'Olha, eu até tinha planos pro futuro, então prefiro fingir que nunca vi esse trecho da rua e sumir daqui.',
    'Travei. Minha alma acabou de sair do corpo, deu uma olhada naquilo ali na frente e decidiu voltar correndo.',
    'Esquece tudo o que eu disse sobre cortar caminho por aqui: meia-volta agora, e se você tem amor à vida, nem olha pra trás.',
    'Se você der mais um passo pra frente, eu finjo que nem te conheço e saio em disparada pro outro lado.',
    'Não faz nenhum barulho, não faz contato visual e pelo amor de Deus anda no passinho do caranguejo pra trás.',
    'Rapaz, a coragem que eu achei que tinha evaporou todinha em três segundos; vira logo essa esquina antes que dê ruim!'
  ];

  function getRandomQuote(quotes) {
    if (!Array.isArray(quotes) || quotes.length === 0) return '';
    return quotes[Math.floor(Math.random() * quotes.length)];
  }

  // Definição dos 9 tipos de obstáculos padronizados a partir da Fase 1
  const OBSTACLE_TYPES = [
    {
      id: 'obstaculo_02',
      name: 'Drone Terrestre',
      fileName: 'obstaculo_02.png',
      width: 56,
      height: 48,
      yOffset: 0,
      color: '#ec4899',
      hitboxPadding: 4,
    },
    {
      id: 'obstaculo_05',
      name: 'Torre de Cristal',
      fileName: 'obstaculo_05.png',
      width: 40,
      height: 60,
      yOffset: 0,
      color: '#06b6d4',
      hitboxPadding: 4,
    },
    {
      id: 'obstaculo_06',
      name: 'Monólito de Pedra',
      fileName: 'obstaculo_06.png',
      width: 48,
      height: 52,
      yOffset: 0,
      color: '#8b5cf6',
      hitboxPadding: 4,
    },
    {
      id: 'obstaculo_07',
      name: 'Barreira Espinhosa',
      fileName: 'obstaculo_07.png',
      width: 56,
      height: 44,
      yOffset: 0,
      color: '#f43f5e',
      hitboxPadding: 4,
    },
    {
      id: 'obstaculo_11',
      name: 'Totem Tecnológico',
      fileName: 'obstaculo_11.png',
      width: 52,
      height: 52,
      yOffset: 0,
      color: '#eab308',
      hitboxPadding: 4,
    },
    {
      id: 'obstaculo_13',
      name: 'Caixa de Energia',
      fileName: 'obstaculo_13.png',
      width: 55,
      height: 42,
      yOffset: 0,
      color: '#3b82f6',
      hitboxPadding: 4,
    },
    {
      id: 'obstaculo_14',
      name: 'Coluna de Plasma',
      fileName: 'obstaculo_14.png',
      width: 42,
      height: 56,
      yOffset: 0,
      color: '#a855f7',
      hitboxPadding: 4,
    },
    {
      id: 'obstaculo_19',
      name: 'Mina Terrestre',
      fileName: 'obstaculo_19.png',
      width: 56,
      height: 34,
      yOffset: 0,
      color: '#ef4444',
      hitboxPadding: 4,
    },
    {
      id: 'obstaculo_31',
      name: 'Barricada de Contenção',
      fileName: 'obstaculo_31.png',
      width: 56,
      height: 35,
      yOffset: 0,
      color: '#10b981',
      hitboxPadding: 4,
    },
  ];

  // Estados do Jogo (incluindo INTRO para a cena estática iniciogame.png)
  const GAME_STATES = {
    START: 'START',
    INTRO: 'INTRO',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    PHASE_CLEAR: 'PHASE_CLEAR',
    GAME_OVER: 'GAME_OVER'
  };

  /* ==========================================================================
     1.5 BANCO DE DADOS DE CONTAS E SAVES (INDEXEDDB + LOCALSTORAGE + PHP SYNC)
     ========================================================================== */
  class AccountDatabase {
    constructor() {
      this.dbName = 'SuperLanitaRunAccountsDB';
      this.storeName = 'accounts';
      this.idb = null;
      this._initIndexedDB();
    }

    _initIndexedDB() {
      try {
        if (!('indexedDB' in window)) return;
        const req = indexedDB.open(this.dbName, 1);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(this.storeName)) {
            db.createObjectStore(this.storeName, { keyPath: 'username' });
          }
        };
        req.onsuccess = (e) => {
          this.idb = e.target.result;
          this._syncFromIndexedDB();
        };
      } catch (e) {}
    }

    _syncFromIndexedDB() {
      if (!this.idb) return;
      try {
        const tx = this.idb.transaction(this.storeName, 'readonly');
        const store = tx.objectStore(this.storeName);
        const getAllReq = store.getAll();
        getAllReq.onsuccess = () => {
          const rows = getAllReq.result || [];
          const localMap = this._readLocalAccounts();
          let changed = false;
          rows.forEach((acc) => {
            if (acc && acc.username && !localMap[acc.username]) {
              localMap[acc.username] = acc;
              changed = true;
            }
          });
          if (changed) {
            this._writeLocalAccounts(localMap);
          }
        };
      } catch (e) {}
    }

    _putIndexedDB(accountObj) {
      if (!this.idb || !accountObj) return;
      try {
        const tx = this.idb.transaction(this.storeName, 'readwrite');
        tx.objectStore(this.storeName).put(accountObj);
      } catch (e) {}
    }

    _readLocalAccounts() {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.ACCOUNTS_DB);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') return parsed;
        }
      } catch (e) {}
      return {};
    }

    _writeLocalAccounts(map) {
      try {
        localStorage.setItem(STORAGE_KEYS.ACCOUNTS_DB, JSON.stringify(map));
      } catch (e) {}
    }

    hashPassword(password) {
      const str = `lanita_salt_v1:${String(password)}`;
      let h1 = 0xdeadbeef ^ str.length;
      let h2 = 0x41c6ce57 ^ str.length;
      for (let i = 0; i < str.length; i++) {
        const ch = str.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761);
        h2 = Math.imul(h2 ^ ch, 1597334677);
      }
      h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
      h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
      return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
    }

    getCurrentUsername() {
      try {
        return localStorage.getItem(STORAGE_KEYS.ACTIVE_USER) || '';
      } catch (e) {
        return '';
      }
    }

    setCurrentUsername(username) {
      try {
        if (username) {
          localStorage.setItem(STORAGE_KEYS.ACTIVE_USER, username);
        } else {
          localStorage.removeItem(STORAGE_KEYS.ACTIVE_USER);
        }
      } catch (e) {}
    }

    getAccount(username) {
      if (!username) return null;
      const key = String(username).trim().toLowerCase();
      const map = this._readLocalAccounts();
      return map[key] || null;
    }

    register(username, password, initialSaveData) {
      const cleanName = String(username || '').trim();
      const key = cleanName.toLowerCase();
      if (key.length < 2) {
        return { ok: false, error: 'O login deve ter pelo menos 2 caracteres.' };
      }
      if (!password || String(password).length < 3) {
        return { ok: false, error: 'A senha deve ter pelo menos 3 caracteres.' };
      }
      const map = this._readLocalAccounts();
      if (map[key]) {
        return { ok: false, error: 'Este login já existe! Use a aba Entrar.' };
      }
      const account = {
        username: key,
        displayName: cleanName,
        passwordHash: this.hashPassword(password),
        saveData: initialSaveData || {},
        updatedAt: Date.now()
      };
      map[key] = account;
      this._writeLocalAccounts(map);
      this._putIndexedDB(account);
      this.setCurrentUsername(key);
      this._syncServer('register', { username: key, displayName: cleanName, password, saveData: account.saveData });
      return { ok: true, account };
    }

    login(username, password) {
      const cleanName = String(username || '').trim();
      const key = cleanName.toLowerCase();
      if (!key || !password) {
        return { ok: false, error: 'Preencha login e senha.' };
      }
      const map = this._readLocalAccounts();
      const acc = map[key];
      if (!acc) {
        return { ok: false, error: 'Usuário não encontrado! Clique em "Criar Conta".' };
      }
      if (acc.passwordHash !== this.hashPassword(password)) {
        return { ok: false, error: 'Senha incorreta!' };
      }
      this.setCurrentUsername(key);
      return { ok: true, account: acc };
    }

    saveAccountData(username, saveData) {
      if (!username) return;
      const key = String(username).trim().toLowerCase();
      const map = this._readLocalAccounts();
      if (!map[key]) return;
      map[key].saveData = saveData;
      map[key].updatedAt = Date.now();
      this._writeLocalAccounts(map);
      this._putIndexedDB(map[key]);
      this._syncServer('save', { username: key, saveData });
    }

    _readScoreboardCache() {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.SCOREBOARD_DB);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch (e) {}
      return [];
    }

    _writeScoreboardCache(list) {
      try {
        localStorage.setItem(STORAGE_KEYS.SCOREBOARD_DB, JSON.stringify(list));
      } catch (e) {}
    }

    /**
     * Retorna a lista ordenada de Score de cada usuário cadastrado no Banco de Dados
     */
    getLeaderboard() {
      const accountsMap = this._readLocalAccounts();
      const cachedServerList = this._readScoreboardCache();
      const mergedByUsername = {};

      cachedServerList.forEach((row) => {
        if (row && row.username) {
          const k = String(row.username).toLowerCase();
          mergedByUsername[k] = {
            username: k,
            displayName: row.displayName || row.username,
            score: Math.max(0, parseInt(row.score, 10) || 0),
            selectedCharacter: row.selectedCharacter || 'personagem01',
            updatedAt: parseInt(row.updatedAt, 10) || 0
          };
        }
      });

      Object.keys(accountsMap).forEach((uname) => {
        const acc = accountsMap[uname];
        if (!acc) return;
        const k = String(uname).toLowerCase();
        const save = acc.saveData || {};
        const accScore = Math.max(0, parseInt(save.highScore, 10) || 0);
        const existing = mergedByUsername[k];
        mergedByUsername[k] = {
          username: k,
          displayName: acc.displayName || uname,
          score: existing ? Math.max(existing.score, accScore) : accScore,
          selectedCharacter: save.selectedCharacter || (existing && existing.selectedCharacter) || 'personagem01',
          updatedAt: Math.max(acc.updatedAt || 0, (existing && existing.updatedAt) || 0)
        };
      });

      const list = Object.values(mergedByUsername);
      list.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return (b.updatedAt || 0) - (a.updatedAt || 0);
      });
      return list;
    }

    /**
     * Atualiza no Banco de Dados (LocalStorage + IndexedDB + Servidor PHP) a pontuação de cada usuário
     * e retorna o Ranking atualizado. Chamado automaticamente a cada 5 minutos!
     */
    syncAllUserScores(currentUsername, currentSaveData, onComplete) {
      if (currentUsername && currentSaveData) {
        const key = String(currentUsername).trim().toLowerCase();
        const map = this._readLocalAccounts();
        if (map[key]) {
          const prevHigh = (map[key].saveData && parseInt(map[key].saveData.highScore, 10)) || 0;
          const newHigh = Math.max(prevHigh, parseInt(currentSaveData.highScore, 10) || 0);
          map[key].saveData = Object.assign({}, map[key].saveData, currentSaveData, { highScore: newHigh });
          map[key].updatedAt = Date.now();
          this._writeLocalAccounts(map);
          this._putIndexedDB(map[key]);
        }
      }

      const localBoard = this.getLeaderboard();
      this._writeScoreboardCache(localBoard);
      const nowTs = Date.now();
      try {
        localStorage.setItem(STORAGE_KEYS.LAST_SCORE_SYNC, String(nowTs));
      } catch (e) {}

      if (location.protocol === 'http:' || location.protocol === 'https:') {
        fetch('api/db.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'sync_scores',
            username: currentUsername || '',
            saveData: currentSaveData || null
          })
        })
          .then((r) => r.json())
          .then((data) => {
            if (data && data.ok && Array.isArray(data.leaderboard)) {
              this._writeScoreboardCache(data.leaderboard);
            }
            if (typeof onComplete === 'function') {
              onComplete(this.getLeaderboard(), Date.now());
            }
          })
          .catch(() => {
            if (typeof onComplete === 'function') {
              onComplete(localBoard, nowTs);
            }
          });
      } else {
        if (typeof onComplete === 'function') {
          onComplete(localBoard, nowTs);
        }
      }
    }

    _syncServer(action, payload) {
      if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
      try {
        fetch('api/db.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(Object.assign({ action }, payload))
        }).catch(() => {});
      } catch (e) {}
    }
  }

  /* ==========================================================================
     2. GERENCIADOR DE ÁUDIO ARCADE (MÚSICA DE MENU musica_menu.mp3 + MÚSICA DO JOGO)
     ========================================================================== */
  class SoundManager {
    constructor() {
      this.ctx = null;
      this.muted = false;

      // Música exclusiva do Menu Inicial (musica_menu.mp3)
      this.menuMusic = new Audio('musica_menu.mp3');
      this.menuMusic.loop = true;
      this.menuMusic.volume = 0.48;
      this.menuMusic.addEventListener('error', () => {
        if (!this.menuMusic.src.includes('assets/som/musica_menu.mp3')) {
          this.menuMusic.src = 'assets/som/musica_menu.mp3';
        }
      });

      // Música da Partida
      this.bgMusic = new Audio('assets/som/Bossa Me - Peter Christiansen.mp3');
      this.bgMusic.loop = true;
      this.bgMusic.volume = 0.45;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      } else if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    /**
     * Toca a música exclusiva do Menu Inicial (musica_menu.mp3) e garante que a música da partida esteja parada
     */
    playMenuMusic() {
      this.stopMusic();
      if (this.muted) return;
      try {
        if (this.menuMusic.paused) {
          const p = this.menuMusic.play();
          if (p !== undefined) {
            p.catch(() => {});
          }
        }
      } catch (e) {}
    }

    stopMenuMusic() {
      try {
        this.menuMusic.pause();
        this.menuMusic.currentTime = 0;
      } catch (e) {}
    }

    playMusic() {
      this.stopMenuMusic();
      if (this.muted) return;
      try {
        this.bgMusic.currentTime = 0;
        const playPromise = this.bgMusic.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {});
        }
      } catch (e) {}
    }

    stopMusic() {
      try {
        this.bgMusic.pause();
        this.bgMusic.currentTime = 0;
      } catch (e) {}
    }

    pauseMusic() {
      try {
        this.bgMusic.pause();
      } catch (e) {}
    }

    resumeMusic() {
      this.stopMenuMusic();
      if (this.muted) return;
      try {
        this.bgMusic.play().catch(() => {});
      } catch (e) {}
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.muted) {
        this.bgMusic.pause();
        this.menuMusic.pause();
      } else if (window.lanitaGame) {
        if (window.lanitaGame.state === GAME_STATES.START) {
          this.playMenuMusic();
        } else if (window.lanitaGame.state === GAME_STATES.PLAYING || window.lanitaGame.state === GAME_STATES.INTRO) {
          this.resumeMusic();
        }
      }
      return this.muted;
    }

    playJump(stage = 1) {
      if (this.muted || !this.ctx) return;
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        const now = this.ctx.currentTime;
        osc.type = 'sine';
        const startFreq = 160 + (stage - 1) * 60;
        const endFreq = 480 + (stage - 1) * 110;
        osc.frequency.setValueAtTime(startFreq, now);
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.11);

        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

        osc.start(now);
        osc.stop(now + 0.11);
      } catch (e) {}
    }

    playLaserShoot() {
      if (this.muted || !this.ctx) return;
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        const now = this.ctx.currentTime;
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(780, now);
        osc.frequency.exponentialRampToValueAtTime(190, now + 0.14);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.start(now);
        osc.stop(now + 0.14);
      } catch (e) {}
    }

    playBossStomp() {
      if (this.muted || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const freqs = [280, 420, 640];
        freqs.forEach((f, i) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.type = 'square';
          osc.frequency.setValueAtTime(f, now + i * 0.04);
          gain.gain.setValueAtTime(0.22, now + i * 0.04);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.14);
          osc.start(now + i * 0.04);
          osc.stop(now + i * 0.04 + 0.14);
        });
      } catch (e) {}
    }

    playScoreMilestone() {
      if (this.muted || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const playTone = (freq, start, duration) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.2, start);
          gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
          osc.start(start);
          osc.stop(start + duration);
        };
        playTone(587.33, now, 0.08);
        playTone(880.00, now + 0.08, 0.14);
      } catch (e) {}
    }

    playPhaseUp() {
      if (this.muted || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const notes = [440, 554.37, 659.25, 880];
        notes.forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.06);
          gain.gain.setValueAtTime(0.22, now + idx * 0.06);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.2);
          osc.start(now + idx * 0.06);
          osc.stop(now + idx * 0.06 + 0.2);
        });
      } catch (e) {}
    }

    playObstacleDestroy() {
      if (this.muted || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const freqs = [300, 220, 520];
        freqs.forEach((f, i) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(f, now + i * 0.04);
          gain.gain.setValueAtTime(0.25, now + i * 0.04);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.15);
          osc.start(now + i * 0.04);
          osc.stop(now + i * 0.04 + 0.15);
        });
      } catch (e) {}
    }

    playGameOver() {
      if (this.muted || !this.ctx) return;
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        const now = this.ctx.currentTime;
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.linearRampToValueAtTime(80, now + 0.4);

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

        osc.start(now);
        osc.stop(now + 0.4);
      } catch (e) {}
    }

    playCollect(type = 'normal') {
      if (this.muted || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        if (type === 'golden' || type === 'red' || type === 'blue' || type === 'letter') {
          const baseChord = type === 'red'
            ? [440, 554.37, 659.25]
            : type === 'blue'
              ? [493.88, 659.25, 783.99]
              : [523.25, 659.25, 783.99];
          baseChord.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + i * 0.055);
            gain.gain.setValueAtTime(0.18, now + i * 0.055);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.22);
            osc.start(now + i * 0.055);
            osc.stop(now + i * 0.055 + 0.22);
          });
        } else {
          const osc1 = this.ctx.createOscillator();
          const gain1 = this.ctx.createGain();
          osc1.connect(gain1);
          gain1.connect(this.ctx.destination);
          osc1.type = 'triangle';
          osc1.frequency.setValueAtTime(660, now);
          osc1.frequency.exponentialRampToValueAtTime(880, now + 0.08);
          gain1.gain.setValueAtTime(0.2, now);
          gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
          osc1.start(now);
          osc1.stop(now + 0.14);
        }
      } catch (e) {}
    }

    playLifeLost() {
      if (this.muted || !this.ctx) return;
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        const now = this.ctx.currentTime;
        osc.type = 'square';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.linearRampToValueAtTime(120, now + 0.35);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
      } catch (e) {}
    }

    playExtraLife() {
      if (this.muted || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const freqs = [523.25, 659.25, 783.99, 1046.5];
        freqs.forEach((freq, i) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.07);
          gain.gain.setValueAtTime(0.22, now + i * 0.07);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.18);
          osc.start(now + i * 0.07);
          osc.stop(now + i * 0.07 + 0.18);
        });
      } catch (e) {}
    }
  }

  /* ==========================================================================
     3. GERENCIADOR DE ASSETS COM SUPORTE A FALLBACK PROCEDURAL
     ========================================================================== */
  class AssetManager {
    constructor() {
      this.images = {};
      this.status = {};
    }

    loadImages(assetManifest, onComplete) {
      const keys = Object.keys(assetManifest);
      let loadedCount = 0;
      let completed = false;
      const total = keys.length;

      if (total === 0) {
        if (onComplete) onComplete();
        return;
      }

      const finishOne = (img) => {
        img.onload = null;
        img.onerror = null;
        loadedCount++;
        if (!completed && loadedCount >= total) {
          completed = true;
          if (onComplete) onComplete();
        }
      };

      keys.forEach((key) => {
        const img = new Image();
        this.images[key] = img;
        this.status[key] = 'loading';

        img.onload = () => {
          this.status[key] = 'loaded';
          finishOne(img);
        };

        img.onerror = () => {
          this.status[key] = 'fallback';
          finishOne(img);
        };

        img.src = assetManifest[key];
      });
    }

    isImageReady(key) {
      return (
        this.status[key] === 'loaded' &&
        this.images[key] &&
        this.images[key].complete &&
        this.images[key].naturalWidth > 0
      );
    }

    getImage(key) {
      return this.images[key];
    }
  }

  /* ==========================================================================
     4. SISTEMA DE CENÁRIO E PARALLAX POR FASE (01..10) + DIA E NOITE A CADA 2500 PTS
     ========================================================================== */
  class Background {
    constructor(assetManager) {
      this.assets = assetManager;
      this.bgX = 0;
      this.mountainsX = 0;
      this.hillsX = 0;
      this.groundX = 0;
      this.currentPhase = 1;
      this.isNight = false;
      this.nightAlpha = 0.0;

      this.stars = [];
      for (let i = 0; i < 60; i++) {
        this.stars.push({
          x: Math.random() * CANVAS_WIDTH,
          y: Math.random() * 220,
          radius: Math.random() * 1.8 + 0.5,
          alpha: Math.random() * 0.7 + 0.3
        });
      }
    }

    reset(phase = 1) {
      this.currentPhase = phase;
      this.isNight = false;
      this.nightAlpha = 0.0;
      this.bgX = 0;
      this.mountainsX = 0;
      this.hillsX = 0;
      this.groundX = 0;
    }

    setPhase(newPhase) {
      this.currentPhase = newPhase;
    }

    getPhasePrefix(phaseNum) {
      return `fase${String(phaseNum).padStart(2, '0')}`;
    }

    update(speed, score = 0) {
      this.bgX = (this.bgX - speed * 0.2) % CANVAS_WIDTH;
      this.mountainsX = (this.mountainsX - speed * 0.35) % CANVAS_WIDTH;
      this.hillsX = (this.hillsX - speed * 0.6) % CANVAS_WIDTH;
      this.groundX = (this.groundX - speed) % CANVAS_WIDTH;

      this.isNight = (Math.floor(score / DAY_NIGHT_INTERVAL) % 2 === 1);
      const targetNightAlpha = this.isNight ? 1.0 : 0.0;

      this.nightAlpha += (targetNightAlpha - this.nightAlpha) * 0.05;
      if (Math.abs(this.nightAlpha - targetNightAlpha) < 0.002) {
        this.nightAlpha = targetNightAlpha;
      }
    }

    drawSeamlessLayer(ctx, imgKey, alpha = 1.0) {
      if (!this.assets.isImageReady(imgKey) || alpha <= 0.005) return false;

      ctx.save();
      ctx.globalAlpha = Math.min(1.0, Math.max(0.0, alpha));
      const img = this.assets.getImage(imgKey);

      ctx.drawImage(img, this.bgX, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.drawImage(img, this.bgX + CANVAS_WIDTH, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      if (this.bgX > 0) {
        ctx.drawImage(img, this.bgX - CANVAS_WIDTH, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      }
      ctx.restore();
      return true;
    }

    drawGameOverBg(ctx) {
      const prefix = this.getPhasePrefix(this.currentPhase);
      const key = `${prefix}_fundo_game_over`;
      if (this.assets.isImageReady(key)) {
        const img = this.assets.getImage(key);
        ctx.drawImage(img, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        return true;
      }
      return false;
    }

    drawIntroBg(ctx, characterId = null) {
      // 1. Procura primeiro o background individual da pasta 'inicio/iniciogame.png' do personagem selecionado
      if (characterId) {
        const charIntroKey = `${characterId}_inicio`;
        if (this.assets.isImageReady(charIntroKey)) {
          const img = this.assets.getImage(charIntroKey);
          ctx.drawImage(img, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
          return true;
        }
      }

      // 2. Fallback para a primeira fase (Rio de Janeiro)
      const introKey = 'fase01_iniciogame';
      const prefix = this.getPhasePrefix(this.currentPhase);
      const fallbackKey = `${prefix}_fundo`;
      if (this.currentPhase === 1 && this.assets.isImageReady(introKey)) {
        const img = this.assets.getImage(introKey);
        ctx.drawImage(img, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        return true;
      }
      if (this.assets.isImageReady(fallbackKey)) {
        const img = this.assets.getImage(fallbackKey);
        ctx.drawImage(img, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        return true;
      }
      return false;
    }

    render(ctx, isGameOver, isIntro = false, characterId = null) {
      if (isIntro) {
        if (!this.drawIntroBg(ctx, characterId)) {
          this.renderProceduralBackground(ctx, false, 0);
        }
        this.renderGround(ctx, false);
        return;
      }

      if (isGameOver) {
        if (!this.drawGameOverBg(ctx)) {
          this.renderProceduralBackground(ctx, true, this.nightAlpha);
        }
        this.renderGround(ctx, true);
        return;
      }

      const curPrefix = this.getPhasePrefix(this.currentPhase);
      const dayKey = `${curPrefix}_fundo`;
      const nightKey = `${curPrefix}_fundo_noite`;

      const hasDay = this.assets.isImageReady(dayKey);
      const hasNight = this.assets.isImageReady(nightKey);

      if (hasDay || hasNight) {
        if (this.nightAlpha < 0.999) {
          if (!this.drawSeamlessLayer(ctx, dayKey, 1.0)) {
            this.renderProceduralBackground(ctx, false, 0);
          }
        }
        if (this.nightAlpha > 0.001) {
          if (!this.drawSeamlessLayer(ctx, nightKey, this.nightAlpha)) {
            this.renderProceduralBackground(ctx, false, this.nightAlpha);
          }
        }
      } else {
        this.renderProceduralBackground(ctx, false, this.nightAlpha);
      }

      this.renderGround(ctx, false);
    }

    renderProceduralBackground(ctx, isGameOver, nightAlpha = 0) {
      const isNight = nightAlpha > 0.5;
      const skyGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
      if (isGameOver) {
        skyGrad.addColorStop(0, '#100618');
        skyGrad.addColorStop(0.7, '#2f081c');
        skyGrad.addColorStop(1, '#470b22');
      } else if (isNight) {
        skyGrad.addColorStop(0, '#030712');
        skyGrad.addColorStop(0.5, '#0f172a');
        skyGrad.addColorStop(0.85, '#1e1b4b');
        skyGrad.addColorStop(1, '#311042');
      } else {
        skyGrad.addColorStop(0, '#0c0721');
        skyGrad.addColorStop(0.5, '#291147');
        skyGrad.addColorStop(0.85, '#6d1b59');
        skyGrad.addColorStop(1, '#9d255f');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      ctx.fillStyle = '#ffffff';
      this.stars.forEach((star) => {
        ctx.globalAlpha = star.alpha;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1.0;

      ctx.fillStyle = isGameOver ? '#1c0a22' : (isNight ? '#090d16' : '#32144a');
      this.renderMountainPeaks(ctx, this.mountainsX, 230, 70, 180);

      ctx.fillStyle = isGameOver ? '#14061a' : (isNight ? '#060911' : '#210c36');
      this.renderMountainPeaks(ctx, this.hillsX, 280, 50, 130);
    }

    renderMountainPeaks(ctx, offsetX, baseY, peakHeight, peakWidth) {
      ctx.beginPath();
      const startX = offsetX - CANVAS_WIDTH;
      const endX = offsetX + CANVAS_WIDTH * 2;
      ctx.moveTo(startX, CANVAS_HEIGHT);

      for (let x = startX; x <= endX; x += peakWidth) {
        ctx.lineTo(x + peakWidth * 0.5, baseY - peakHeight);
        ctx.lineTo(x + peakWidth, baseY);
      }
      ctx.lineTo(endX, CANVAS_HEIGHT);
      ctx.closePath();
      ctx.fill();
    }

    renderGround(ctx, isGameOver) {
      const isNight = this.nightAlpha > 0.5;
      const groundGrad = ctx.createLinearGradient(0, GROUND_Y, 0, CANVAS_HEIGHT);
      if (isGameOver) {
        groundGrad.addColorStop(0, '#1b0515');
        groundGrad.addColorStop(1, '#09020a');
      } else if (isNight) {
        groundGrad.addColorStop(0, '#090d1a');
        groundGrad.addColorStop(1, '#020617');
      } else {
        groundGrad.addColorStop(0, '#140827');
        groundGrad.addColorStop(1, '#090314');
      }
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);

      ctx.strokeStyle = isGameOver ? '#ef4444' : (isNight ? '#06b6d4' : '#ec4899');
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y);
      ctx.lineTo(CANVAS_WIDTH, GROUND_Y);
      ctx.stroke();

      ctx.strokeStyle = isGameOver
        ? 'rgba(239, 68, 68, 0.3)'
        : (isNight ? 'rgba(6, 182, 212, 0.5)' : 'rgba(236, 72, 153, 0.4)');
      ctx.lineWidth = 2;
      const dashSpacing = 60;
      const shift = this.groundX % dashSpacing;

      for (let x = shift; x < CANVAS_WIDTH; x += dashSpacing) {
        ctx.beginPath();
        ctx.moveTo(x, GROUND_Y + 12);
        ctx.lineTo(x + 28, GROUND_Y + 12);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x + 18, GROUND_Y + 28);
        ctx.lineTo(x + 50, GROUND_Y + 28);
        ctx.stroke();
      }
    }
  }

  /* ==========================================================================
     5. SISTEMA DE PARTÍCULAS (POEIRA, DUPLO PULO E EXPLOSÃO)
     ========================================================================== */
  class ParticleSystem {
    constructor() {
      this.particles = [];
    }

    emitRunDust(x, y) {
      if (Math.random() < 0.4) {
        this.particles.push({
          x: x + Math.random() * 8,
          y: y + Math.random() * 4 - 2,
          vx: -(Math.random() * 2.5 + 1.5),
          vy: -(Math.random() * 1.0 + 0.2),
          radius: Math.random() * 3 + 2,
          alpha: 0.65,
          color: 'rgba(236, 72, 153,'
        });
      }
    }

    emitJumpDust(x, y) {
      for (let i = 0; i < 7; i++) {
        this.particles.push({
          x: x + Math.random() * 20 - 10,
          y: y,
          vx: (Math.random() - 0.5) * 4 - 1,
          vy: -(Math.random() * 2.5 + 0.5),
          radius: Math.random() * 4 + 2,
          alpha: 0.8,
          color: 'rgba(6, 182, 212,'
        });
      }
    }

    emitDoubleJumpDust(x, y) {
      for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2;
        this.particles.push({
          x: x,
          y: y,
          vx: Math.cos(angle) * (Math.random() * 3 + 1.5),
          vy: Math.sin(angle) * (Math.random() * 3 + 1.5) - 1.5,
          radius: Math.random() * 5 + 3,
          alpha: 0.95,
          color: 'rgba(250, 204, 21,'
        });
      }
    }

    emitExplosion(x, y, colorPrefix = 'rgba(239, 68, 68,') {
      for (let i = 0; i < 24; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spd = Math.random() * 6 + 2;
        this.particles.push({
          x: x,
          y: y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          radius: Math.random() * 6 + 3,
          alpha: 1.0,
          color: colorPrefix
        });
      }
    }

    update() {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.025;
        p.radius = Math.max(0, p.radius - 0.08);

        if (p.alpha <= 0 || p.radius <= 0) {
          this.particles.splice(i, 1);
        }
      }
    }

    render(ctx) {
      this.particles.forEach((p) => {
        ctx.fillStyle = `${p.color} ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    reset() {
      this.particles = [];
    }
  }

  /* ==========================================================================
     SISTEMA PADRONIZADO E REUTILIZÁVEL DE ANIMAÇÃO DE SPRITES DOS PERSONAGENS
     - Frame 0: Personagem parada (idle), utilizado exclusivamente quando parado
     - Frames 1 a 6: Sequência de corrida contínua em loop [1(R), 2, 3, 4, 5, 1(L)]
     - Retorno imediato ao Frame 0 ao parar a movimentação
     - Compatível automaticamente com novos personagens futuros e com skins
     ========================================================================== */
  class CharacterAnimator {
    constructor(characterId, assetManager) {
      this.characterId = characterId || 'personagem01';
      this.assets = assetManager;
      this.state = 'IDLE'; // 'IDLE' | 'RUNNING' | 'JUMP'
      this.currentFrame = 0; // 0 = Parado, 1..6 = Corrida
      this.animTimer = 0;
      this.frameDuration = 80; // Duração base de cada frame de corrida em ms
      this.runFrames = [1, 2, 3, 4, 5, 6];
      this.runIndex = 0;
      this.isJumping = false;
      this.isMoving = false;
    }

    setCharacter(charId) {
      if (this.characterId !== charId) {
        this.characterId = charId;
        this.reset();
      }
    }

    reset() {
      this.state = 'IDLE';
      this.currentFrame = 0;
      this.runIndex = 0;
      this.animTimer = 0;
      this.isJumping = false;
      this.isMoving = false;
    }

    setJumping(isJumping) {
      this.isJumping = !!isJumping;
      if (this.isJumping) {
        this.state = 'JUMP';
        this.currentFrame = 6;
      } else {
        // Ao aterrissar, retorna imediatamente ao estado correspondente (RUNNING ou IDLE)
        if (this.isMoving) {
          this.state = 'RUNNING';
          this.currentFrame = this.runFrames[this.runIndex];
        } else {
          this.state = 'IDLE';
          this.currentFrame = 0;
          this.runIndex = 0;
          this.animTimer = 0;
        }
      }
    }

    setMoving(isMoving) {
      this.isMoving = !!isMoving;
      if (this.isJumping) {
        this.state = 'JUMP';
        return;
      }

      if (!this.isMoving) {
        // Ao interromper a movimentação, retorna IMEDIATAMENTE ao frame 0!
        if (this.state !== 'IDLE' || this.currentFrame !== 0) {
          this.state = 'IDLE';
          this.currentFrame = 0;
          this.runIndex = 0;
          this.animTimer = 0;
        }
      } else {
        if (this.state !== 'RUNNING') {
          this.state = 'RUNNING';
          this.animTimer = 0;
          this.currentFrame = this.runFrames[this.runIndex];
        }
      }
    }

    update(dt = 16.67, speedRatio = 1) {
      if (this.state === 'JUMP') {
        // Estado exclusivo de pulo: mantém rigorosamente o SPRITE 6 durante todo o salto (subida e descida)
        this.currentFrame = 6;
        return;
      }

      if (this.state === 'RUNNING') {
        const dynamicDuration = Math.max(45, Math.min(120, this.frameDuration / Math.max(0.4, speedRatio)));
        this.animTimer += dt;
        if (this.animTimer >= dynamicDuration) {
          this.animTimer = 0;
          this.runIndex = (this.runIndex + 1) % this.runFrames.length;
          this.currentFrame = this.runFrames[this.runIndex];
        }
      } else {
        // Personagem parada: exclusivamente Frame 0
        this.currentFrame = 0;
      }
    }

    getFrameKey(skinId = 'default') {
      // 1. Estado exclusivo de pulo: utiliza pulo.png dedicado ou frame 6 durante todo o tempo no ar
      if (this.state === 'JUMP') {
        const jumpKeys = [
          `${this.characterId}_pulo`,
          `${this.characterId}_frame_6`,
          `${this.characterId}_frame_pulo`
        ];
        for (const jk of jumpKeys) {
          if (this.assets && this.assets.isImageReady(jk)) {
            return jk;
          }
        }
        if (skinId && skinId !== 'default') {
          const skinnedKey = `${this.characterId}_${skinId}_run`;
          if (this.assets && this.assets.isImageReady(skinnedKey)) {
            return skinnedKey;
          }
        }
        const runFallbackKey = `${this.characterId}_run`;
        if (this.assets && this.assets.isImageReady(runFallbackKey)) {
          return runFallbackKey;
        }
      }

      // 2. Se o personagem possui frames multi-pose do novo sistema (frame_0 para idle, frame_1..6 para corrida)
      const multiFrameKey = `${this.characterId}_frame_${this.currentFrame}`;
      if (this.assets && this.assets.isImageReady(multiFrameKey)) {
        return multiFrameKey;
      }

      // 3. Se houver skin selecionada (diferente de default), utiliza os sprites da skin
      if (skinId && skinId !== 'default') {
        const skinnedSuffix = (this.currentFrame === 0) ? 'idle' : 'run';
        const skinnedKey = `${this.characterId}_${skinId}_${skinnedSuffix}`;
        if (this.assets && this.assets.isImageReady(skinnedKey)) {
          return skinnedKey;
        }
      }

      // 4. Fallback retrocompatível automático para personagens legados (personagem.png e personagem_correndo.png)
      const suffix = (this.currentFrame === 0) ? 'idle' : 'run';
      return `${this.characterId}_${suffix}`;
    }
  }

  /* ==========================================================================
     6. CLASSE DA PERSONAGEM COM PULO EM 3 ESTÁGIOS (SEM TEXTO NA CABEÇA) E FRIGIDEIRA AZUL ATÉ PERDER CORAÇÃO
     ========================================================================== */
  class Player {
    constructor(assetManager, particleSystem, soundManager, playerId = 'p1') {
      this.playerId = playerId;
      this.assets = assetManager;
      this.particles = particleSystem;
      this.sounds = soundManager;

      this.x = (this.playerId === 'p2') ? (PLAYER_CONFIG.defaultX - 35) : PLAYER_CONFIG.defaultX;
      this.width = PLAYER_CONFIG.width;
      this.height = PLAYER_CONFIG.height;

      this.y = GROUND_Y - this.height;
      this.prevY = this.y;
      this.vy = 0;
      this.isGrounded = true;
      this.currentPlatform = null;

      this.characterId = 'personagem01';
      this.charId = this.characterId;
      this.skinId = 'default';

      // Controlador reutilizável de animação de frames dos personagens
      this.animator = new CharacterAnimator(this.characterId, this.assets);
      this.animTimer = 0;
      this.currentFrame = 0;
      this.frameDuration = 8;

      // Controle de Pulo em 3 Estágios (Curto, Médio, Longo conforme duração do clique)
      this.isHoldingJump = false;
      this.jumpHoldTime = 0;
      this.jumpStage = 0;

      // Poderes das Frigideiras Especiais (duração: 7 segundos por nível da habilidade Duração!):
      // 1. Frigideira Dourada -> Duplo Pulo
      this.hasDoubleJump = false;
      this.doubleJumpUsed = false;
      this.doubleJumpTimer = 0;

      // 2. Frigideira Vermelha -> Destruir 1 obstáculo
      this.hasRedShield = false;
      this.redShieldTimer = 0;

      // Todos os personagens podem se mover livremente para frente e para trás!
      this.canWalkHorizontally = true;
      this.moveLeftPressed = false;
      this.moveRightPressed = false;

      // 3. Martelo Demolidor -> Arremessável contra obstáculos!
      this.bluePanAmmo = 0;
      this.bluePanTimer = 0;
    }

    setCharacter(charId) {
      this.characterId = charId;
      this.charId = charId;
      if (this.animator) {
        this.animator.setCharacter(charId);
      }
    }

    setSkin(skinId) {
      this.skinId = skinId || 'default';
    }

    reset() {
      this.x = (this.playerId === 'p2') ? (PLAYER_CONFIG.defaultX - 35) : PLAYER_CONFIG.defaultX;
      this.y = GROUND_Y - this.height;
      this.prevY = this.y;
      this.vy = 0;
      this.isGrounded = true;
      this.currentPlatform = null;
      this.animTimer = 0;
      this.currentFrame = 0;
      if (this.animator) {
        this.animator.reset();
      }

      this.isHoldingJump = false;
      this.jumpHoldTime = 0;
      this.jumpStage = 0;

      this.doubleJumpUsed = false;
      this.canWalkHorizontally = true;
      this.moveLeftPressed = false;
      this.moveRightPressed = false;
    }

    activateGoldenPan(durationMs = 7000) {
      this.hasDoubleJump = true;
      this.doubleJumpUsed = false;
      this.doubleJumpTimer = durationMs;
    }

    activateRedPan(durationMs = 7000) {
      this.hasRedShield = true;
      this.redShieldTimer = durationMs;
    }

    addBluePanAmmo(amount = 1, durationMs = 7000) {
      this.bluePanAmmo += amount;
      this.bluePanTimer = durationMs;
    }

    activateBluePan(durationMs = 7000) {
      this.addBluePanAmmo(1, durationMs);
    }

    deactivateBluePan() {
      this.bluePanAmmo = 0;
      this.bluePanTimer = 0;
    }

    startJump() {
      if (this.isGrounded) {
        this.vy = JUMP_STAGES.SHORT.vy;
        this.isGrounded = false;
        this.currentPlatform = null;
        this.doubleJumpUsed = false;
        this.isHoldingJump = true;
        this.jumpHoldTime = 0;
        this.jumpStage = 1;
        if (this.animator) this.animator.setJumping(true);
        this.sounds.init();
        this.sounds.playJump(1);
        this.particles.emitJumpDust(this.x + this.width * 0.3, this.y + this.height);
      } else if (this.hasDoubleJump && !this.doubleJumpUsed) {
        this.vy = -10.5;
        this.doubleJumpUsed = true;
        this.currentPlatform = null;
        this.isHoldingJump = true;
        this.jumpHoldTime = 0;
        this.jumpStage = 1;
        if (this.animator) this.animator.setJumping(true);
        this.sounds.playJump(2);
        this.particles.emitDoubleJumpDust(this.x + this.width / 2, this.y + this.height / 2);
      }
    }

    endJump() {
      this.isHoldingJump = false;
    }

    jump(stageType = 'short') {
      this.startJump();
      if (stageType === 'medium' || stageType === 2) {
        this.vy = JUMP_STAGES.MEDIUM.vy;
        this.jumpStage = 2;
      } else if (stageType === 'long' || stageType === 3) {
        this.vy = JUMP_STAGES.LONG.vy;
        this.jumpStage = 3;
      }
    }

    update(speedMultiplier, activeObstacles = [], dt = 16.67, isBossActive = false, isMoving = true, platformsManager = null) {
      this.prevY = this.y;

      // Contagem regressiva da duração dos coletáveis (7 segundos por nível!)
      if (this.doubleJumpTimer > 0) {
        this.doubleJumpTimer = Math.max(0, this.doubleJumpTimer - dt);
        if (this.doubleJumpTimer === 0) {
          this.hasDoubleJump = false;
          this.doubleJumpUsed = false;
        }
      }
      if (this.redShieldTimer > 0) {
        this.redShieldTimer = Math.max(0, this.redShieldTimer - dt);
        if (this.redShieldTimer === 0) {
          this.hasRedShield = false;
        }
      }
      if (this.bluePanTimer > 0) {
        this.bluePanTimer = Math.max(0, this.bluePanTimer - dt);
        if (this.bluePanTimer === 0) {
          this.bluePanAmmo = 0;
        }
      }

      // Evolução do Pulo em 3 Estágios (Curto -> Médio -> Longo)
      if (this.isHoldingJump && !this.isGrounded) {
        this.jumpHoldTime += dt;

        if (this.jumpStage === 1 && this.jumpHoldTime >= JUMP_STAGES.MEDIUM.thresholdMs) {
          this.jumpStage = 2;
          this.vy = JUMP_STAGES.MEDIUM.vy;
          this.sounds.playJump(2);
        } else if (this.jumpStage === 2 && this.jumpHoldTime >= JUMP_STAGES.LONG.thresholdMs) {
          this.jumpStage = 3;
          this.vy = JUMP_STAGES.LONG.vy;
          this.sounds.playJump(3);
          this.isHoldingJump = false;
        }
      }

      // Movimentação Horizontal Livre (ativa para todos os personagens o tempo todo!)
      if (this.moveLeftPressed) {
        this.x = Math.max(PLAYER_CONFIG.minX, this.x - PLAYER_CONFIG.walkSpeed);
      }
      if (this.moveRightPressed) {
        this.x = Math.min(PLAYER_CONFIG.maxX, this.x + PLAYER_CONFIG.walkSpeed);
      }

      // Física vertical
      this.vy += GRAVITY;
      this.y += this.vy;

      let landedOnSurface = false;

      // 1. Aterrissagem sobre as Plataformas Suspensas (One-Way Platform Collision - Item 3.4)
      if (this.vy >= 0 && platformsManager) {
        const plat = platformsManager.checkOneWayCollision(this, this.prevY, this.y);
        if (plat) {
          this.y = plat.y - this.height;
          this.vy = 0;
          this.currentPlatform = plat;
          if (!this.isGrounded) {
            this.isGrounded = true;
            this.isHoldingJump = false;
            this.jumpStage = 0;
            this.doubleJumpUsed = false;
            if (this.animator) this.animator.setJumping(false);
            this.particles.emitJumpDust(this.x + this.width * 0.4, plat.y);
          }
          landedOnSurface = true;
        } else if (this.currentPlatform) {
          // Verifica se continua sobre a superfície da plataforma ou se saiu pela lateral
          const pLeft = this.x + this.width * 0.18;
          const pRight = this.x + this.width * 0.82;
          const stillOnPlat = (pRight > this.currentPlatform.x && pLeft < this.currentPlatform.x + this.currentPlatform.width);
          if (stillOnPlat && Math.abs(this.y + this.height - this.currentPlatform.y) <= 6) {
            this.y = this.currentPlatform.y - this.height;
            this.vy = 0;
            landedOnSurface = true;
            this.isGrounded = true;
          } else {
            // Saiu pela lateral da plataforma suspensa: cai naturalmente!
            this.currentPlatform = null;
            this.isGrounded = false;
          }
        }
      }

      // Obstáculos normais não possuem superfície de teto

      // 3. Limite do chão principal
      const groundLevel = GROUND_Y - this.height;
      if (!landedOnSurface) {
        if (this.y >= groundLevel) {
          this.y = groundLevel;
          this.vy = 0;
          this.currentPlatform = null;
          if (!this.isGrounded) {
            this.isGrounded = true;
            this.isHoldingJump = false;
            this.jumpStage = 0;
            this.doubleJumpUsed = false;
            if (this.animator) this.animator.setJumping(false);
            this.particles.emitJumpDust(this.x + this.width * 0.4, GROUND_Y);
          }
          landedOnSurface = true;
        } else {
          this.isGrounded = false;
        }
      }

      // Atualização dos frames através do CharacterAnimator (Parada, Corrida e Pulo)
      if (this.isGrounded) {
        if (this.animator) this.animator.setJumping(false);
        if (isMoving && speedMultiplier > 0) {
          this.animator.setMoving(true);
          this.animator.update(dt, speedMultiplier / INITIAL_SPEED);
          this.currentFrame = this.animator.currentFrame;
          this.particles.emitRunDust(this.x + 8, this.y + this.height - 2);
        } else {
          // Quando interrompe o movimento ou está parado: retorna IMEDIATAMENTE ao frame 0
          this.animator.setMoving(false);
          this.currentFrame = 0;
        }
      } else {
        // Estado exclusivo de pulo: SPRITE 6 obrigatório durante todo o tempo no ar (subida e descida)
        if (this.animator) this.animator.setJumping(true);
        this.currentFrame = 6;
      }
    }

    getHitbox() {
      return {
        x: this.x + PLAYER_CONFIG.hitboxPaddingX,
        y: this.y + PLAYER_CONFIG.hitboxPaddingY,
        width: this.width - PLAYER_CONFIG.hitboxPaddingX * 2,
        height: this.height - PLAYER_CONFIG.hitboxPaddingY * 1.5
      };
    }

    render(ctx, scaleMultiplier = 1) {
      const drawW = this.width * scaleMultiplier;
      const drawH = this.height * scaleMultiplier;
      const drawX = this.x;
      const drawY = (scaleMultiplier !== 1) ? (GROUND_Y - drawH) : this.y;

      if (this.hasRedShield) {
        ctx.save();
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(drawX + drawW / 2, drawY + drawH / 2, 34 * scaleMultiplier, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (this.bluePanAmmo > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(59, 130, 246, 0.65)';
        ctx.shadowColor = '#3b82f6';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.ellipse(drawX + drawW / 2, drawY + drawH - 2, 26 * scaleMultiplier, 6 * scaleMultiplier, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Indicador de Jogador 1 no modo multiplayer
      if (this.playerId === 'p1' && this.isMultiplayerMode) {
        ctx.save();
        ctx.fillStyle = '#06b6d4';
        ctx.font = '900 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#06b6d4';
        ctx.shadowBlur = 8;
        ctx.fillText('P1', drawX + drawW / 2, drawY - 6);
        ctx.restore();
      }

      // Indicador de Jogador 2 no modo multiplayer
      if (this.playerId === 'p2') {
        ctx.save();
        ctx.fillStyle = '#ec4899';
        ctx.font = '900 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#ec4899';
        ctx.shadowBlur = 8;
        ctx.fillText('P2', drawX + drawW / 2, drawY - 6);
        ctx.restore();
      }

      // Obtém o frame do animador (suporta Frame 0 para parado, Frames 1..6 para corrida, pulo, skins e fallback)
      const spriteKey = this.animator.getFrameKey(this.skinId);

      if (this.assets.isImageReady(spriteKey)) {
        const img = this.assets.getImage(spriteKey);

        // Preserva 100% da proporção original sem deformação nem estiramento
        const natW = img.naturalWidth || img.width || 1;
        const natH = img.naturalHeight || img.height || 1;
        const aspect = natW / natH;
        const frameH = drawH;
        const frameW = frameH * aspect;
        const frameX = drawX + (drawW - frameW) / 2;
        const frameY = drawY;

        if (!this.isGrounded) {
          ctx.save();
          ctx.translate(drawX + drawW / 2, drawY + drawH / 2);
          ctx.rotate(-0.06);
          ctx.drawImage(img, -frameW / 2, -frameH / 2, frameW, frameH);
          ctx.restore();
        } else {
          ctx.drawImage(img, frameX, frameY, frameW, frameH);
        }
      } else {
        ctx.save();
        if (scaleMultiplier !== 1) {
          ctx.translate(drawX, drawY);
          ctx.scale(scaleMultiplier, scaleMultiplier);
          ctx.translate(-this.x, -this.y);
        }
        this.renderProceduralLanita(ctx);
        ctx.restore();
      }
    }

    renderProceduralLanita(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);

      ctx.fillStyle = '#ec4899';
      ctx.beginPath();
      const hairOffset = (this.currentFrame === 0) ? 0 : 3;
      ctx.ellipse(8, 24 - hairOffset, 14, 18, -0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#6366f1';
      ctx.beginPath();
      ctx.roundRect(18, 22, 22, 18, 4);
      ctx.fill();

      ctx.fillStyle = '#ffedd5';
      ctx.beginPath();
      ctx.arc(29, 14, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  
    /* ==========================================================================
     SISTEMA DE PLATAFORMAS SUSPENSAS (ONE-WAY PLATFORMS)
     Nível 1: Meio da tela (Y ~ 245, altura 14px)
     Nível 2: Topo da tela (Y ~ 140, altura 14px - personagem totalmente visível)
     Visual Synthwave semi-transparente, vidro jateado e borda neon
     ========================================================================== */
  const PLATFORM_LEVELS = {
    MID: { y: 245, height: 14, label: 'Nível 1' },
    HIGH: { y: 140, height: 14, label: 'Nível 2' }
  };

  class PlatformManager {
    constructor() {
      this.platforms = [];
      this.spawnTimer = 0;
      this.minGap = 260;
    }

    reset() {
      this.platforms = [];
      this.spawnTimer = 0;
      this.spawnPlatform(PLATFORM_LEVELS.MID.y, 420, 220);
      this.spawnPlatform(PLATFORM_LEVELS.HIGH.y, 760, 240);
      this.spawnPlatform(PLATFORM_LEVELS.MID.y, 1100, 220);
    }

    spawnPlatform(y, customX = null, customW = null) {
      const width = customW || (190 + Math.floor(Math.random() * 70));
      const x = (customX !== null) ? customX : (CANVAS_WIDTH + 40);
      const level = (y === PLATFORM_LEVELS.HIGH.y) ? 2 : 1;
      const plat = {
        category: 'platform',
        x: x,
        y: y,
        width: width,
        height: 14,
        level: level,
        glowColor: level === 2 ? '#ec4899' : '#06b6d4',
        accentColor: level === 2 ? '#f472b6' : '#38bdf8'
      };
      this.platforms.push(plat);
      return plat;
    }

    update(speed) {
      for (let i = this.platforms.length - 1; i >= 0; i--) {
        const plat = this.platforms[i];
        plat.x -= speed;
        if (plat.x + plat.width < -80) {
          this.platforms.splice(i, 1);
        }
      }

      this.spawnTimer += speed;
      const lastPlat = this.platforms[this.platforms.length - 1];
      const distance = lastPlat ? (CANVAS_WIDTH - lastPlat.x) : 999;
      if (distance >= this.minGap && Math.random() < 0.045) {
        const chosenY = Math.random() < 0.55 ? PLATFORM_LEVELS.MID.y : PLATFORM_LEVELS.HIGH.y;
        this.spawnPlatform(chosenY);
      }
    }

    checkOneWayCollision(player, prevY, currY) {
      if (!player) return null;
      const footPrev = prevY + player.height;
      const footNow = currY + player.height;
      const footLeft = player.x + 10;
      const footRight = player.x + player.width - 10;

      for (let i = 0; i < this.platforms.length; i++) {
        const plat = this.platforms[i];
        if (footRight > plat.x && footLeft < plat.x + plat.width) {
          if (footPrev <= plat.y + 8 && footNow >= plat.y - 2) {
            return plat;
          }
        }
      }
      return null;
    }

    isPlayerOverPlatform(player, platform) {
      if (!player || !platform) return false;
      const footLeft = player.x + 10;
      const footRight = player.x + player.width - 10;
      return (footRight > platform.x && footLeft < platform.x + platform.width);
    }

    render(ctx) {
      this.platforms.forEach((plat) => {
        ctx.save();
        ctx.shadowColor = plat.glowColor;
        ctx.shadowBlur = 14;

        const bgGrd = ctx.createLinearGradient(plat.x, plat.y, plat.x, plat.y + plat.height);
        bgGrd.addColorStop(0, 'rgba(15, 23, 42, 0.88)');
        bgGrd.addColorStop(1, 'rgba(30, 41, 59, 0.72)');
        ctx.fillStyle = bgGrd;
        ctx.beginPath();
        ctx.roundRect(plat.x, plat.y, plat.width, plat.height, [4, 4, 6, 6]);
        ctx.fill();

        ctx.strokeStyle = plat.accentColor;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(plat.x + 2, plat.y + 1);
        ctx.lineTo(plat.x + plat.width - 2, plat.y + 1);
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = 1;
        for (let gx = plat.x + 18; gx < plat.x + plat.width - 14; gx += 22) {
          ctx.beginPath();
          ctx.moveTo(gx, plat.y + 4);
          ctx.lineTo(gx + 6, plat.y + plat.height - 3);
          ctx.stroke();
        }

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(plat.x + 4, plat.y + 2, 4, 3);
        ctx.fillRect(plat.x + plat.width - 8, plat.y + 2, 4, 3);

        ctx.restore();
      });
    }
  }

  /* ==========================================================================
     CATÁLOGO DINÂMICO DE OBSTÁCULOS (AUTO-DETECÇÃO + INFINITYFREE COMPATIBLE)
     ========================================================================== */
  class ObstacleCatalog {
    constructor(assetManager) {
      this.assets = assetManager;
      this.catalog = [
        { file: 'obstaculo_02.png', width: 56, height: 48, yOffset: 0 },
        { file: 'obstaculo_05.png', width: 40, height: 60, yOffset: 0 },
        { file: 'obstaculo_06.png', width: 48, height: 52, yOffset: 0 },
        { file: 'obstaculo_07.png', width: 56, height: 44, yOffset: 0 },
        { file: 'obstaculo_11.png', width: 52, height: 52, yOffset: 0 },
        { file: 'obstaculo_13.png', width: 55, height: 42, yOffset: 0 },
        { file: 'obstaculo_14.png', width: 42, height: 56, yOffset: 0 },
        { file: 'obstaculo_19.png', width: 56, height: 34, yOffset: 0 },
        { file: 'obstaculo_31.png', width: 56, height: 35, yOffset: 0 }
      ];
      this.lastChosenFile = null;
      this.loadCatalog();
    }

    loadCatalog() {
      if (typeof fetch === 'function') {
        fetch('assets/obstaculos/obstaculos.json')
          .then((res) => {
            if (!res.ok) throw new Error('Status ' + res.status);
            return res.json();
          })
          .then((data) => {
            const list = Array.isArray(data) ? data : (data && Array.isArray(data.obstacles) ? data.obstacles : []);
            if (list.length > 0) {
              this.catalog = list.map((item) => {
                if (typeof item === 'string') {
                  return { file: item, width: 46, height: 46, yOffset: 0 };
                }
                return {
                  file: item.file || item.name || 'obstaculo_02.png',
                  width: item.width || 46,
                  height: item.height || 46,
                  yOffset: item.yOffset || 0
                };
              });
            }
            this.preload();
          })
          .catch(() => {
            this.preload();
          });
      } else {
        this.preload();
      }
    }

    preload() {
      this.catalog.forEach((item) => {
        const key = 'obs_shared_' + item.file;
        const path = 'assets/obstaculos/' + item.file;
        if (!this.assets.isImageReady(key)) {
          this.assets.loadImage(key, path);
        }
      });
    }

    getRandomObstacle() {
      if (this.catalog.length === 0) {
        return { file: 'obstaculo_01.png', width: 44, height: 48, yOffset: 0 };
      }
      if (this.catalog.length === 1) return this.catalog[0];

      let chosen;
      let attempts = 0;
      do {
        const idx = Math.floor(Math.random() * this.catalog.length);
        chosen = this.catalog[idx];
        attempts++;
      } while (chosen.file === this.lastChosenFile && attempts < 10);

      this.lastChosenFile = chosen.file;
      return chosen;
    }
  }

  /* ==========================================================================
     SISTEMA DE SAVE PERSISTENTE E PROGRESSÃO INDIVIDUAL POR PERSONAGEM
     ========================================================================== */
  const SAVE_STORAGE_KEYS = {
    SAVES_LIST: 'SUPER_LANITA_SAVES_V2',
    ACTIVE_SAVE_ID: 'SUPER_LANITA_ACTIVE_SAVE_ID_V2'
  };

  class SaveManager {
    constructor() {
      this.saves = {};
      this.activeSaveId = null;
      this.init();
    }

    init() {
      try {
        const raw = localStorage.getItem(SAVE_STORAGE_KEYS.SAVES_LIST);
        if (raw) {
          this.saves = JSON.parse(raw) || {};
        }
      } catch (e) {
        this.saves = {};
      }

      try {
        this.activeSaveId = localStorage.getItem(SAVE_STORAGE_KEYS.ACTIVE_SAVE_ID);
      } catch (e) {
        this.activeSaveId = null;
      }

      const keys = Object.keys(this.saves);
      if (keys.length === 0) {
        const initial = this.createSave('Save 01');
        this.activeSaveId = initial.id;
      } else if (!this.activeSaveId || !this.saves[this.activeSaveId]) {
        this.activeSaveId = keys[0];
      }
      this.persist();
    }

    createSave(name) {
      const cleanName = (name || '').trim() || ('Save ' + (Object.keys(this.saves).length + 1));
      const id = 'save_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
      const newSave = {
        id: id,
        name: cleanName,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        highestUnlockedPhase: 1,
        completedPhases: [],
        characterPhaseHistory: {
          personagem01: [1]
        },
        selectedCharacter: 'personagem01',
        coins: 0,
        record: 0,
        controls: {
          p1: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'Space', throw: 'KeyX' },
          p2: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', throw: 'KeyF' }
        }
      };

      this.saves[id] = newSave;
      this.activeSaveId = id;
      this.persist();
      return newSave;
    }

    loadSave(id) {
      if (this.saves[id]) {
        this.activeSaveId = id;
        this.persist();
        return this.saves[id];
      }
      return null;
    }

    deleteSave(id) {
      if (this.saves[id]) {
        delete this.saves[id];
        const remaining = Object.keys(this.saves);
        if (remaining.length === 0) {
          const fresh = this.createSave('Save 01');
          this.activeSaveId = fresh.id;
        } else {
          this.activeSaveId = remaining[0];
        }
        this.persist();
        return true;
      }
      return false;
    }

    getActiveSave() {
      if (!this.activeSaveId || !this.saves[this.activeSaveId]) {
        const keys = Object.keys(this.saves);
        if (keys.length > 0) {
          this.activeSaveId = keys[0];
        } else {
          const fresh = this.createSave('Save 01');
          this.activeSaveId = fresh.id;
        }
      }
      return this.saves[this.activeSaveId];
    }

    getAllSaves() {
      return Object.values(this.saves).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    }

    updateActiveSave(updates) {
      const active = this.getActiveSave();
      if (!active) return;
      Object.assign(active, updates, { updatedAt: new Date().toISOString() });
      this.persist();
    }

    persist() {
      try {
        localStorage.setItem(SAVE_STORAGE_KEYS.SAVES_LIST, JSON.stringify(this.saves));
        if (this.activeSaveId) {
          localStorage.setItem(SAVE_STORAGE_KEYS.ACTIVE_SAVE_ID, this.activeSaveId);
        }
      } catch (e) {}
    }

    canCharacterEnterPhase(charId, phaseNum) {
      const save = this.getActiveSave();
      if (!save) return phaseNum === 1;

      const highest = save.highestUnlockedPhase || 1;
      if (phaseNum > highest) return false;
      if (phaseNum === 1) return true;

      const history = (save.characterPhaseHistory && save.characterPhaseHistory[charId]) || [];
      return history.includes(phaseNum) || history.includes(phaseNum - 1);
    }

    recordParticipation(charId, phaseNum) {
      const save = this.getActiveSave();
      if (!save) return;
      if (!save.characterPhaseHistory) save.characterPhaseHistory = {};
      if (!Array.isArray(save.characterPhaseHistory[charId])) {
        save.characterPhaseHistory[charId] = [];
      }
      if (!save.characterPhaseHistory[charId].includes(phaseNum)) {
        save.characterPhaseHistory[charId].push(phaseNum);
        this.persist();
      }
    }

    completePhase(phaseNum) {
      const save = this.getActiveSave();
      if (!save) return;
      if (!Array.isArray(save.completedPhases)) save.completedPhases = [];
      if (!save.completedPhases.includes(phaseNum)) {
        save.completedPhases.push(phaseNum);
      }
      if (phaseNum >= save.highestUnlockedPhase && phaseNum < 10) {
        save.highestUnlockedPhase = phaseNum + 1;
      }
      this.persist();
    }

    /**
     * Código secreto 12539239730: Desbloqueia todos os mapas (Fases 01 a 10)
     * para todos os personagens no save ativo.
     */
    unlockAllPhases() {
      const save = this.getActiveSave();
      if (!save) return;
      save.highestUnlockedPhase = 10;
      if (!Array.isArray(save.completedPhases)) save.completedPhases = [];
      if (!save.characterPhaseHistory) save.characterPhaseHistory = {};

      const allPhases = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const charIds = (typeof CHARACTERS !== 'undefined' && Array.isArray(CHARACTERS))
        ? CHARACTERS.map(c => c.id)
        : ['personagem01', 'personagem02', 'personagem03', 'personagem04', 'personagem05', 'personagem06'];

      charIds.forEach((cid) => {
        save.characterPhaseHistory[cid] = [...allPhases];
      });

      for (let p = 1; p <= 10; p++) {
        if (!save.completedPhases.includes(p)) {
          save.completedPhases.push(p);
        }
      }
      this.persist();
    }
  }

  /* ==========================================================================
     GERENCIADOR DE CONTROLES (MAPEAMENTO P1 E P2 COM PREVENÇÃO DE CONFLITOS)
     ========================================================================== */
  const DEFAULT_CONTROLS = {
    p1: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'Space', throw: 'KeyX' },
    p2: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', throw: 'KeyF' }
  };

  class ControlsManager {
    constructor(saveManager) {
      this.saveManager = saveManager;
      this.controls = JSON.parse(JSON.stringify(DEFAULT_CONTROLS));
      this.loadFromSave();
    }

    loadFromSave() {
      const save = this.saveManager.getActiveSave();
      if (save && save.controls) {
        this.controls = {
          p1: Object.assign({}, DEFAULT_CONTROLS.p1, save.controls.p1 || {}),
          p2: Object.assign({}, DEFAULT_CONTROLS.p2, save.controls.p2 || {})
        };
      } else {
        this.controls = JSON.parse(JSON.stringify(DEFAULT_CONTROLS));
      }
    }

    saveToActiveSave() {
      this.saveManager.updateActiveSave({ controls: this.controls });
    }

    getControls(player = 'p1') {
      return this.controls[player] || DEFAULT_CONTROLS[player];
    }

    setKey(player, action, code) {
      if (!this.controls[player]) return { error: 'Jogador inválido' };

      for (const act in this.controls[player]) {
        if (act !== action && this.controls[player][act] === code) {
          return { error: 'Tecla já atribuída a outra ação deste jogador!' };
        }
      }

      this.controls[player][action] = code;
      this.saveToActiveSave();
      return { success: true };
    }

    restoreDefaults() {
      this.controls = JSON.parse(JSON.stringify(DEFAULT_CONTROLS));
      this.saveToActiveSave();
    }

    getKeyLabel(code) {
      if (!code) return 'Nenhuma';
      if (code === 'Space') return 'Espaço';
      if (code.startsWith('Key')) return code.replace('Key', '');
      if (code.startsWith('Arrow')) return code.replace('Arrow', 'Seta ');
      if (code.startsWith('Digit')) return code.replace('Digit', '');
      return code;
    }
  }

  /* ==========================================================================
     7. SISTEMA DE COLETÁVEIS (FRIGIDEIRAS + LETRAS L-A-N-I-T-A EM ORDEM)
     ========================================================================== */
  class CollectableManager {
    constructor(assetManager, soundManager) {
      this.assets = assetManager;
      this.sounds = soundManager;
      this.items = [];
      this.spawnTimer = 0;
      this.spawnInterval = 2200;
      this.spawnCount = 0;
      this.luckLevel = 0;

      // Controle das Letras L - A - N - I - T - A na fase atual
      this.lettersSpawnedCount = 0;
      this.lettersCollectedFlags = [false, false, false, false, false, false];
    }

    setLuckLevel(lvl) {
      this.luckLevel = Math.max(0, Math.min(MAX_SKILL_LEVEL, lvl || 0));
    }

    reset() {
      this.items = [];
      this.spawnTimer = 0;
      this.spawnCount = 0;
      this.resetPhaseLetters();
    }

    resetPhaseLetters() {
      this.lettersSpawnedCount = 0;
      this.lettersCollectedFlags = [false, false, false, false, false, false];
      // Remove eventuais letras que ainda estivessem na tela
      this.items = this.items.filter((it) => !it.isLetter);
    }

    /**
     * Sistema de Verificação Inteligente de Posicionamento e Não-Sobreposição:
     * - Garante que moedas e itens especiais fiquem centralizados horizontalmente e
     *   SEMPRE acima da superfície da plataforma ou do chão, com espaço visual.
     * - Proíbe sobreposição entre moedas, itens especiais, letras, obstáculos e corpos de plataformas.
     */
    isPositionOccupied(x, y, w, h, platforms = [], obstacles = []) {
      const margin = 45; // Espaçamento horizontal mínimo de segurança entre itens

      // 1. Não sobrepor outros itens coletáveis existentes
      for (let i = 0; i < this.items.length; i++) {
        const other = this.items[i];
        const otherY = other.y + (other.floatOffset || 0);
        const overlapX = (x < other.x + other.size + margin) && (x + w + margin > other.x);
        const overlapY = (y < otherY + other.size + 24) && (y + h + 24 > otherY);
        if (overlapX && overlapY) return true;
      }

      // 2. Não sobrepor obstáculos
      if (obstacles && obstacles.length > 0) {
        for (let i = 0; i < obstacles.length; i++) {
          const obs = obstacles[i];
          const overlapX = (x < obs.x + obs.width + margin) && (x + w + margin > obs.x);
          const overlapY = (y < obs.y + obs.height + 20) && (y + h + 20 > obs.y);
          if (overlapX && overlapY) return true;
        }
      }

      // 3. Não ficar dentro nem atrás da imagem sólida de plataformas
      if (platforms && platforms.length > 0) {
        for (let i = 0; i < platforms.length; i++) {
          const plat = platforms[i];
          const inPlatX = (x + w > plat.x) && (x < plat.x + plat.width);
          if (inPlatX) {
            // Se invadir o corpo da plataforma (entre topo e fundo + margem)
            const intersectsBody = (y + h > plat.y) && (y < plat.y + plat.height + 6);
            if (intersectsBody) return true;
          }
        }
      }

      return false;
    }

    spawnCollectable(forcedType = null, platforms = [], obstacles = []) {
      this.spawnCount++;

      let panType = 'normal';
      if (forcedType) {
        panType = forcedType;
      } else {
        // A habilidade Sorte (níveis 1 a 5) aumenta a chance de vir frigideiras especiais!
        const eachSpecialChance = 0.03 + (this.luckLevel * 0.02);
        const roll = Math.random();
        if (roll < eachSpecialChance) {
          panType = 'golden';
        } else if (roll < eachSpecialChance * 2) {
          panType = 'red';
        } else if (roll < eachSpecialChance * 3) {
          panType = 'blue';
        }
      }

      const isSpecial = panType !== 'normal';
      const baseSize = panType === 'golden' ? 44 : (isSpecial ? 42 : 32);
      const clearance = 8; // Espaçamento visual limpo acima da superfície

      // Candidatos de superfície (Chão ou Plataformas ativas no ponto de entrada)
      let chosenSurfaceY = GROUND_Y;
      let targetX = CANVAS_WIDTH + 30 + Math.floor(Math.random() * 40);

      // Se houver plataforma visível na entrada da tela, 45% de chance de spawnar centralizada nela
      const viablePlats = (platforms || []).filter((p) => (p.x + p.width > CANVAS_WIDTH - 20) && (p.x < CANVAS_WIDTH + 240));
      if (viablePlats.length > 0 && Math.random() < 0.45) {
        const chosenPlat = viablePlats[Math.floor(Math.random() * viablePlats.length)];
        chosenSurfaceY = chosenPlat.y;
        // Centralizado horizontalmente na plataforma
        targetX = Math.round(chosenPlat.x + chosenPlat.width * 0.5 - baseSize / 2);
      }

      const targetY = chosenSurfaceY - baseSize - clearance;

      // Validação de posicionamento sem sobreposição
      let candidateX = targetX;
      let foundCleanSpot = false;
      const testOffsets = [0, 50, -50, 100];

      for (const off of testOffsets) {
        const testX = candidateX + off;
        if (!this.isPositionOccupied(testX, targetY, baseSize, baseSize, platforms, obstacles)) {
          candidateX = testX;
          foundCleanSpot = true;
          break;
        }
      }

      // Se todas as posições candidatas estiverem ocupadas, não gera o item naquele ciclo
      if (!foundCleanSpot) {
        return null;
      }

      const pointsMap = {
        normal: 10,
        red: 30,
        blue: 30,
        golden: 50
      };

      const item = {
        category: 'collectible',
        x: candidateX,
        y: targetY,
        size: baseSize,
        type: panType,
        isLetter: false,
        isGolden: panType === 'golden',
        points: pointsMap[panType] || 10,
        floatOffset: 0,
        floatDir: 1,
        angle: 0,
        spinAngle: Math.random() * Math.PI * 2,
        glowAlpha: 0.0,
        glowDir: 1
      };

      this.items.push(item);
      return item;
    }

    spawnLetter(letterIndex, platforms = [], obstacles = []) {
      if (letterIndex < 0 || letterIndex >= LANITA_LETTERS.length) return null;
      const char = LANITA_LETTERS[letterIndex];
      const size = 52;
      const clearance = 10;

      let chosenSurfaceY = GROUND_Y;
      let targetX = CANVAS_WIDTH + 25;

      const viablePlats = (platforms || []).filter((p) => (p.x + p.width > CANVAS_WIDTH - 20) && (p.x < CANVAS_WIDTH + 240));
      if (viablePlats.length > 0 && (letterIndex % 2 === 1)) {
        const chosenPlat = viablePlats[0];
        chosenSurfaceY = chosenPlat.y;
        targetX = Math.round(chosenPlat.x + chosenPlat.width * 0.5 - size / 2);
      }

      const targetY = chosenSurfaceY - size - clearance;

      let testX = targetX;
      for (const off of [0, 60, -60, 120]) {
        if (!this.isPositionOccupied(targetX + off, targetY, size, size, platforms, obstacles)) {
          testX = targetX + off;
          break;
        }
      }

      const letterItem = {
        category: 'collectible',
        x: testX,
        y: targetY,
        size: size,
        type: 'letter',
        isLetter: true,
        letterIndex: letterIndex,
        letterChar: char,
        points: 25,
        floatOffset: 0,
        floatDir: 1,
        angle: 0,
        glowAlpha: 0.5,
        glowDir: 1
      };

      this.items.push(letterItem);
      return letterItem;
    }

    update(speed, dt, score, allowSpawn = true, isBossActive = false, platforms = [], obstacles = []) {
      this.spawnInterval = Math.max(1300, 2200 - score * 0.06);

      // Spawna moedas/frigideiras respeitando plataformas e obstáculos existentes
      if (allowSpawn) {
        this.spawnTimer += dt;
        if (this.spawnTimer >= this.spawnInterval) {
          this.spawnTimer = 0;
          this.spawnCollectable(null, platforms, obstacles);
        }
      }

      // Verifica se deve spawnar a próxima letra de L-A-N-I-T-A espalhada pela fase (antes do Chefe)
      if (!isBossActive && this.lettersSpawnedCount < LANITA_LETTERS.length) {
        const scoreInPhase = score % POINTS_PER_PHASE;
        const targetOffset = LETTER_SPAWN_OFFSETS[this.lettersSpawnedCount];
        if (scoreInPhase >= targetOffset) {
          this.spawnLetter(this.lettersSpawnedCount, platforms, obstacles);
          this.lettersSpawnedCount++;
        }
      }

      for (let i = this.items.length - 1; i >= 0; i--) {
        const item = this.items[i];
        item.x -= speed;

        item.floatOffset += 0.07 * item.floatDir;
        if (Math.abs(item.floatOffset) > 5) item.floatDir *= -1;

        if (!item.isLetter) {
          item.angle += 0.025;
          item.spinAngle = (item.spinAngle || 0) + 0.075;
        }

        if (item.type !== 'normal') {
          item.glowAlpha += 0.04 * item.glowDir;
          if (item.glowAlpha >= 1) item.glowDir = -1;
          if (item.glowAlpha <= 0) item.glowDir = 1;
        }

        // Se sair pela esquerda da tela, é removida (se for uma letra, ela NÃO reaparece na fase!)
        if (item.x + item.size < -15) {
          this.items.splice(i, 1);
        }
      }
    }

    checkCollision(playerHitbox) {
      for (let i = this.items.length - 1; i >= 0; i--) {
        const item = this.items[i];
        const iy = item.y + item.floatOffset;
        const pad = 4;

        const collides = (
          playerHitbox.x < item.x + item.size - pad &&
          playerHitbox.x + playerHitbox.width > item.x + pad &&
          playerHitbox.y < iy + item.size - pad &&
          playerHitbox.y + playerHitbox.height > iy + pad
        );

        if (collides) {
          const collected = {
            type: item.type,
            isLetter: Boolean(item.isLetter),
            letterIndex: item.letterIndex,
            letterChar: item.letterChar,
            points: item.points,
            isGolden: item.type === 'golden'
          };
          this.items.splice(i, 1);
          return collected;
        }
      }
      return null;
    }

    render(ctx) {
      this.items.forEach((item) => {
        const iy = item.y + item.floatOffset;
        const cx = item.x + item.size / 2;
        const cy = iy + item.size / 2;

        ctx.save();
        ctx.translate(cx, cy);

        if (item.isLetter) {
          // Renderiza medalhão dourado brilhante MAIOR com a letra (L, A, N, I, T, A)
          const r = item.size / 2;
          ctx.shadowColor = '#facc15';
          ctx.shadowBlur = 18;

          const grd = ctx.createLinearGradient(-r, -r, r, r);
          grd.addColorStop(0, '#fde047');
          grd.addColorStop(1, '#ea580c');
          ctx.fillStyle = grd;
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fill();

          ctx.lineWidth = 3.5;
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();

          ctx.shadowBlur = 0;
          ctx.fillStyle = '#1e1b4b';
          ctx.font = '900 28px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(item.letterChar, 0, 2);
          ctx.restore();
          return;
        }

        if (item.type === 'normal') {
          // =========================================================================
          // MOEDA DOURADA EM ROTAÇÃO 3D REAL (EIXO VERTICAL + BRILHO METÁLICO)
          // =========================================================================
          const spin = Math.cos(item.spinAngle || 0);
          const absSpin = Math.max(0.08, Math.abs(spin));
          const radius = (item.size / 2) * 1.1;

          ctx.shadowColor = '#facc15';
          ctx.shadowBlur = 10;

          // Borda tridimensional visível quando a moeda gira de lado
          const edgeWidth = (1 - absSpin) * 5;
          if (edgeWidth > 0.8) {
            ctx.fillStyle = '#b45309';
            ctx.beginPath();
            ctx.ellipse(spin * 2, 0, Math.max(1, radius * absSpin), radius, 0, 0, Math.PI * 2);
            ctx.fill();
          }

          // Escala horizontal simulando rotação tridimensional contínua
          ctx.scale(spin, 1);

          // Face principal da moeda dourada
          const coinGrd = ctx.createRadialGradient(-radius * 0.25, -radius * 0.25, radius * 0.1, 0, 0, radius);
          coinGrd.addColorStop(0, '#fef08a');
          coinGrd.addColorStop(0.35, '#facc15');
          coinGrd.addColorStop(0.8, '#eab308');
          coinGrd.addColorStop(1, '#a16207');
          ctx.fillStyle = coinGrd;
          ctx.beginPath();
          ctx.arc(0, 0, radius, 0, Math.PI * 2);
          ctx.fill();

          // Borda chanfrada externa em alto relevo
          ctx.lineWidth = 2.4;
          ctx.strokeStyle = '#fef9c3';
          ctx.stroke();

          // Anel interno em baixo relevo
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = '#92400e';
          ctx.beginPath();
          ctx.arc(0, 0, radius * 0.74, 0, Math.PI * 2);
          ctx.stroke();

          // Estrela central gravada na moeda
          if (absSpin > 0.25) {
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#854d0e';
            ctx.font = `900 ${Math.round(radius * 0.9)}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('★', 0, 1.2);

            ctx.fillStyle = '#fef08a';
            ctx.fillText('★', 0, 0);
          }

          // Reflexo de brilho especular dinâmico
          const sheen = Math.sin(item.spinAngle * 2);
          if (sheen > 0.3 && absSpin > 0.35) {
            ctx.save();
            ctx.rotate(0.65);
            ctx.fillStyle = `rgba(255, 255, 255, ${(sheen - 0.3) * 0.75})`;
            ctx.fillRect(-radius * 0.45, -radius, radius * 0.28, radius * 2);
            ctx.restore();
          }

          ctx.restore();
          return;
        }

        // =========================================================================
        // PODERES ESPECIAIS: BOTA (DUPLO PULO), ESCUDO (DEFESA), MARTELO (DANO)
        // =========================================================================
        const half = item.size / 2;

        if (item.type === 'golden') {
          // 🥾 BOTA PARA DUPLO PULO (Aura Dourada + Asas de Velocidade)
          ctx.shadowColor = '#facc15';
          ctx.shadowBlur = 16;

          // Aura pulsante exterior
          const glowSize = item.size * 0.78;
          const grd = ctx.createRadialGradient(0, 0, glowSize * 0.2, 0, 0, glowSize * 1.15);
          grd.addColorStop(0, `rgba(250, 204, 21, ${0.65 + item.glowAlpha * 0.35})`);
          grd.addColorStop(1, 'rgba(250, 204, 21, 0)');
          ctx.fillStyle = grd;
          ctx.beginPath();
          ctx.arc(0, 0, glowSize * 1.15, 0, Math.PI * 2);
          ctx.fill();

          // Medalhão de fundo
          const bgGrd = ctx.createLinearGradient(-half, -half, half, half);
          bgGrd.addColorStop(0, '#fef08a');
          bgGrd.addColorStop(1, '#eab308');
          ctx.fillStyle = bgGrd;
          ctx.beginPath();
          ctx.arc(0, 0, half * 0.9, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();

          // Ícone da Bota de Salto Duplo
          ctx.shadowBlur = 0;
          ctx.font = `${Math.round(half * 1.15)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🥾', -1, 1);

          // Badge 2x indicativo de duplo pulo
          ctx.fillStyle = '#1e1b4b';
          ctx.beginPath();
          ctx.roundRect(half * 0.1, -half * 0.85, half * 0.8, half * 0.45, 4);
          ctx.fill();
          ctx.fillStyle = '#fde047';
          ctx.font = `900 ${Math.round(half * 0.38)}px sans-serif`;
          ctx.fillText('2X', half * 0.5, -half * 0.62);

        } else if (item.type === 'red') {
          // 🛡️ ESCUDO PARA PROTEÇÃO DEFENSIVA (Aura Carmesim Heróica)
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 16;

          const glowSize = item.size * 0.78;
          const grd = ctx.createRadialGradient(0, 0, glowSize * 0.2, 0, 0, glowSize * 1.15);
          grd.addColorStop(0, `rgba(239, 68, 68, ${0.7 + item.glowAlpha * 0.3})`);
          grd.addColorStop(1, 'rgba(239, 68, 68, 0)');
          ctx.fillStyle = grd;
          ctx.beginPath();
          ctx.arc(0, 0, glowSize * 1.15, 0, Math.PI * 2);
          ctx.fill();

          // Medalhão de fundo
          const bgGrd = ctx.createLinearGradient(-half, -half, half, half);
          bgGrd.addColorStop(0, '#fca5a5');
          bgGrd.addColorStop(1, '#dc2626');
          ctx.fillStyle = bgGrd;
          ctx.beginPath();
          ctx.arc(0, 0, half * 0.9, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();

          // Ícone do Escudo Protetor
          ctx.shadowBlur = 0;
          ctx.font = `${Math.round(half * 1.2)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🛡️', 0, 1);

        } else if (item.type === 'blue') {
          // 🔨 MARTELO PARA DAR DANO E DESTRUIR OBSTÁCULOS (Aura Azul Ciano de Combate)
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 16;

          const glowSize = item.size * 0.78;
          const grd = ctx.createRadialGradient(0, 0, glowSize * 0.2, 0, 0, glowSize * 1.15);
          grd.addColorStop(0, `rgba(56, 189, 248, ${0.7 + item.glowAlpha * 0.3})`);
          grd.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.fillStyle = grd;
          ctx.beginPath();
          ctx.arc(0, 0, glowSize * 1.15, 0, Math.PI * 2);
          ctx.fill();

          // Medalhão de fundo
          const bgGrd = ctx.createLinearGradient(-half, -half, half, half);
          bgGrd.addColorStop(0, '#7dd3fc');
          bgGrd.addColorStop(1, '#0284c7');
          ctx.fillStyle = bgGrd;
          ctx.beginPath();
          ctx.arc(0, 0, half * 0.9, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();

          // Ícone do Martelo de Combate
          ctx.shadowBlur = 0;
          ctx.font = `${Math.round(half * 1.2)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🔨', 0, 1);
        }

        ctx.restore();
      });
    }
  }

      /* ==========================================================================
     8. SISTEMA DE OBSTÁCULOS POR FASE PADRONIZADO (REAPROVEITANDO A REGRA DAS MOEDAS)
     ========================================================================== */
  class ObstacleManager {
    constructor(assetManager) {
      this.assets = assetManager;
      this.catalog = new ObstacleCatalog(this.assets);
      this.obstacles = [];
      this.minGapDistance = 300;
      this.currentPhase = 1;
      this.lastSpawnedId = null;
    }

    reset(phase = 1) {
      this.obstacles = [];
      this.currentPhase = phase;
      this.lastSpawnedId = null;
    }

    clearAll() {
      this.obstacles = [];
    }

    setPhase(phaseNum) {
      this.currentPhase = phaseNum;
    }

    /**
     * Sistema de Verificação Inteligente de Posicionamento e Não-Sobreposição
     * Reutiliza a exata mesma lógica aplicada às moedas em CollectableManager:
     * - Garante alinhamento preciso com plataformas ou com o chão.
     * - Proíbe sobreposição entre obstáculos, moedas, itens especiais, letras e corpos de plataformas.
     * - Mantém distância de segurança adequada para desvio e pulo seguro do jogador.
     */
    isPositionOccupied(x, y, w, h, platforms = [], collectables = [], speed = INITIAL_SPEED) {
      const minDistanceBetweenObstacles = 240 + (speed * 8);

      // 1. Não sobrepor outros obstáculos existentes no cenário (distância de pulo seguro)
      for (let i = 0; i < this.obstacles.length; i++) {
        const other = this.obstacles[i];
        const overlapX = (x < other.x + other.width + minDistanceBetweenObstacles) && (x + w + minDistanceBetweenObstacles > other.x);
        const overlapY = (y < other.y + other.height + 20) && (y + h + 20 > other.y);
        if (overlapX && overlapY) return true;
      }

      // 2. Não sobrepor moedas, itens especiais ou letras L-A-N-I-T-A
      if (collectables && collectables.length > 0) {
        const collectableMargin = 45;
        for (let i = 0; i < collectables.length; i++) {
          const item = collectables[i];
          const itemY = item.y + (item.floatOffset || 0);
          const overlapX = (x < item.x + item.size + collectableMargin) && (x + w + collectableMargin > item.x);
          const overlapY = (y < itemY + item.size + 24) && (y + h + 24 > itemY);
          if (overlapX && overlapY) return true;
        }
      }

      // 3. Não ficar dentro nem atravessar o corpo sólido de plataformas
      if (platforms && platforms.length > 0) {
        for (let i = 0; i < platforms.length; i++) {
          const plat = platforms[i];
          const inPlatX = (x + w > plat.x) && (x < plat.x + plat.width);
          if (inPlatX) {
            // Se intersectar o corpo da plataforma (entre topo e fundo + margem)
            const intersectsBody = (y + h > plat.y) && (y < plat.y + plat.height + 6);
            if (intersectsBody) return true;
          }
        }
      }

      return false;
    }

    /**
     * Spawna obstáculo utilizando a mesma lógica de posicionamento das moedas:
     * - Superfície de apoio (chão ou plataforma ativa na entrada).
     * - Alinhamento vertical rente à superfície de apoio.
     * - Alinhamento horizontal considerando espaço para aterrissagem.
     * - Validação inteligente de não-sobreposição com offsets alternativos.
     */
    spawnObstacle(forcedTypeId = null, platforms = [], collectables = [], speed = INITIAL_SPEED) {
      let config;

      if (forcedTypeId) {
        config = OBSTACLE_TYPES.find((t) => t.id === forcedTypeId) || OBSTACLE_TYPES[0];
      } else {
        // Seleciona um obstáculo variando a sequência sem repetir imediatamente
        const available = OBSTACLE_TYPES.filter((t) => t.id !== this.lastSpawnedId);
        const pool = available.length > 0 ? available : OBSTACLE_TYPES;
        config = pool[Math.floor(Math.random() * pool.length)];
        this.lastSpawnedId = config.id;
      }

      // 1. Superfície de apoio (exatamente como nas moedas em CollectableManager)
      let chosenSurfaceY = GROUND_Y;
      let targetX = CANVAS_WIDTH + 30 + Math.floor(Math.random() * 40);
      let onPlatform = false;

      // 2. Se houver plataforma viável na entrada da tela, chance proporcional de posicionar sobre ela
      const viablePlats = (platforms || []).filter((p) => (p.width >= 200) && (p.x + p.width > CANVAS_WIDTH - 20) && (p.x < CANVAS_WIDTH + 240));
      if (viablePlats.length > 0 && Math.random() < 0.35) {
        const chosenPlat = viablePlats[Math.floor(Math.random() * viablePlats.length)];
        chosenSurfaceY = chosenPlat.y;
        onPlatform = true;
        // Posicionado no terço final da plataforma, deixando os primeiros 100px 100% livres para pouso seguro
        targetX = Math.round(chosenPlat.x + chosenPlat.width * 0.65 - config.width / 2);
      }

      // 3. Altura vertical exata: apoiado perfeitamente na superfície da plataforma ou do chão
      const targetY = chosenSurfaceY - config.height - (config.yOffset || 0);

      // 4. Validação de posicionamento sem sobreposição (mesma regra das moedas)
      let candidateX = targetX;
      let foundCleanSpot = false;
      const testOffsets = [0, 50, -50, 100];

      for (const off of testOffsets) {
        const testX = candidateX + off;
        if (!this.isPositionOccupied(testX, targetY, config.width, config.height, platforms, collectables, speed)) {
          candidateX = testX;
          foundCleanSpot = true;
          break;
        }
      }

      // Se todas as posições candidatas estiverem ocupadas ou sobrepostas, adia o spawn
      if (!foundCleanSpot) {
        return null;
      }

      // 5. Garantir que o obstáculo permaneça estritamente dentro da área jogável
      if (targetY < 40 || targetY + config.height > GROUND_Y + 2) {
        return null;
      }

      const obstacle = {
        category: 'obstacle',
        config: config,
        phase: this.currentPhase,
        x: candidateX,
        y: targetY,
        width: config.width,
        height: config.height,
        yOffset: config.yOffset || 0,
        onPlatform: onPlatform
      };

      this.obstacles.push(obstacle);
      return obstacle;
    }

    update(speed, platforms = [], collectables = []) {
      for (let i = this.obstacles.length - 1; i >= 0; i--) {
        const obs = this.obstacles[i];
        obs.x -= speed;

        if (obs.x + obs.width < -40) {
          this.obstacles.splice(i, 1);
        }
      }

      const lastObstacle = this.obstacles[this.obstacles.length - 1];
      const lastWidth = lastObstacle ? lastObstacle.width : 0;
      const safeDistance = this.minGapDistance + (speed * 14) + (lastWidth * 0.4);

      if (!lastObstacle || (CANVAS_WIDTH - lastObstacle.x) >= safeDistance) {
        if (Math.random() < 0.05) {
          this.spawnObstacle(null, platforms, collectables, speed);
        }
      }
    }

    findCollidingObstacleIndex(playerHitbox) {
      for (let i = 0; i < this.obstacles.length; i++) {
        const obs = this.obstacles[i];
        if (obs.category && obs.category !== 'obstacle') continue;

        const padding = obs.config.hitboxPadding || 4;
        const obsHitbox = {
          x: obs.x + padding,
          y: obs.y + padding,
          width: obs.width - padding * 2,
          height: obs.height - padding * 2
        };

        const collides = (
          playerHitbox.x < obsHitbox.x + obsHitbox.width &&
          playerHitbox.x + playerHitbox.width > obsHitbox.x &&
          playerHitbox.y < obsHitbox.y + obsHitbox.height &&
          playerHitbox.y + playerHitbox.height > obsHitbox.y
        );

        if (collides) {
          return i;
        }
      }
      return -1;
    }

    checkCollision(playerHitbox) {
      return this.findCollidingObstacleIndex(playerHitbox) !== -1;
    }

    destroyObstacleAt(index) {
      if (index >= 0 && index < this.obstacles.length) {
        return this.obstacles.splice(index, 1)[0];
      }
      return null;
    }

    render(ctx) {
      this.obstacles.forEach((obs) => {
        const phaseNum = obs.phase || this.currentPhase;
        const phasePrefix = 'fase' + String(phaseNum).padStart(2, '0');
        const imgKey = phasePrefix + '_' + obs.config.id;

        let img = null;
        if (this.assets.isImageReady(imgKey)) {
          img = this.assets.getImage(imgKey);
        } else {
          // Fallback seguro: reutiliza a textura existente da Fase 01
          const f01Key = 'fase01_' + obs.config.id;
          if (this.assets.isImageReady(f01Key)) {
            img = this.assets.getImage(f01Key);
          } else if (this.assets.isImageReady('fase01_obstaculo_02')) {
            img = this.assets.getImage('fase01_obstaculo_02');
          }
        }

        if (img) {
          ctx.drawImage(img, obs.x, obs.y, obs.width, obs.height);
        }
      });
    }
  }

  /* ==========================================================================
     9. SISTEMA DE CHEFE DE FIM DE FASE (5 PISADAS + ATAQUES E LASERS ESPECÍFICOS POR FASE)
     ========================================================================== */
  class BossManager {
    constructor(assetManager, soundManager, particleSystem) {
      this.assets = assetManager;
      this.sounds = soundManager;
      this.particles = particleSystem;

      this.active = false;
      this.phase = 1;
      this.maxHp = BOSS_MAX_HP;
      this.hp = BOSS_MAX_HP;

      this.width = 110;
      this.height = 96;
      this.x = CANVAS_WIDTH + 40;
      this.baseY = GROUND_Y - this.height;
      this.y = this.baseY;
      this.vx = -3.8;
      this.vy = 0;

      this.hurtTimer = 0;
      this.patternTimer = 0;
      this.attackCounter = 0;

      this.lasers = [];
      this.laserTimer = 0;
      this.laserInterval = 1450;
    }

    reset() {
      this.active = false;
      this.hp = this.maxHp;
      this.lasers = [];
      this.hurtTimer = 0;
      this.patternTimer = 0;
      this.attackCounter = 0;
      this.y = this.baseY;
      this.vy = 0;
    }

    startBossFight(phaseNum) {
      this.active = true;
      this.phase = phaseNum;
      this.maxHp = BOSS_MAX_HP;
      this.hp = this.maxHp;
      this.x = CANVAS_WIDTH - 170;
      this.baseY = GROUND_Y - this.height;
      this.y = this.baseY;
      this.vx = -(3.8 + phaseNum * 0.22);
      this.vy = 0;
      this.hurtTimer = 0;
      this.patternTimer = 0;
      this.attackCounter = 0;
      this.lasers = [];
      this.laserTimer = 400;

      // Intervalos e cadência de ataque progressivamente mais desafiadores por fase
      const intervals = {
        1: 1550, // Rio de Janeiro: Tiro Direto em alturas clássicas
        2: 1350, // Tokyo: Tiro Duplo Rápido (Burst duplo)
        3: 1300, // Nova York: Laser de Alta Tensão Duplo (Alto e Baixo sincronizados)
        4: 1250, // Cidade do México: Ondas Senoidais Voadoras
        5: 1200, // Havaí: Salva Espalhada em 3 Ângulos (Spread Shot)
        6: 1100, // Ushuaia: Lança de Gelo Supersônica + Pulo do Chefe
        7: 1050, // Luanda: Laser Bumerangue que vai e volta
        8: 1000, // Sidney: Pulso Gravitacional Alto / Rasteiro Alternado
        9: 920,  // Londres: Barreira Tripla Perfurante com fresta de esquiva
        10: 820  // Paris: Chuva Orbital de Lasers Diagonais + Disparos Duplos
      };
      this.laserInterval = intervals[phaseNum] || Math.max(800, 1500 - phaseNum * 70);
    }

    shootRedLaser() {
      this.attackCounter++;
      const p = this.phase;

      // Cada um dos 10 Chefes tem um padrão e mecânica de ataque exclusivos:
      if (p === 1) {
        // FASE 01 — Rio de Janeiro: Tiro Direto Rasteiro/Médio (Aprendizado inicial)
        const heights = [GROUND_Y - 26, GROUND_Y - 54, GROUND_Y - 82];
        const chosenY = heights[Math.floor(Math.random() * heights.length)];
        this.createLaser(this.x - 18, chosenY, 46, 10, -9.2, 0);
      } else if (p === 2) {
        // FASE 02 — Tokyo: Rajada Dupla Tecnológica em Sequência (Burst)
        const chosenY = (this.attackCounter % 2 === 0) ? (GROUND_Y - 28) : (GROUND_Y - 66);
        this.createLaser(this.x - 18, chosenY, 42, 9, -10.5, 0);
        setTimeout(() => {
          if (this.active) {
            this.createLaser(this.x - 18, chosenY, 42, 9, -11.2, 0);
            this.sounds.playLaserShoot();
          }
        }, 220);
      } else if (p === 3) {
        // FASE 03 — Nova York: Laser Duplo Paralelo (Exige pulo no tempo preciso)
        const yLow = GROUND_Y - 26;
        const yHigh = GROUND_Y - 88;
        this.createLaser(this.x - 18, yLow, 52, 10, -10.2, 0);
        this.createLaser(this.x - 18, yHigh, 52, 10, -10.2, 0);
      } else if (p === 4) {
        // FASE 04 — Cidade do México: Raio Curvo Oscilante (Onda Senoidal)
        this.createLaser(this.x - 18, GROUND_Y - 56, 44, 11, -9.5, 0, { wave: true, amp: 28, freq: 0.08 });
      } else if (p === 5) {
        // FASE 05 — Havaí: Tiro Triplo em Leque (Spread Shot 3 direções)
        this.createLaser(this.x - 18, GROUND_Y - 50, 42, 10, -9.8, -1.8);
        this.createLaser(this.x - 18, GROUND_Y - 50, 42, 10, -10.2, 0);
        this.createLaser(this.x - 18, GROUND_Y - 50, 42, 10, -9.8, 1.8);
      } else if (p === 6) {
        // FASE 06 — Ushuaia: Lança Glacial Hiperveloz com salto aéreo do chefe
        this.vy = -7.5; // Chefe dá um salto glacial
        const chosenY = (this.attackCounter % 2 === 0) ? (GROUND_Y - 26) : (GROUND_Y - 58);
        this.createLaser(this.x - 20, chosenY, 68, 8, -13.6, 0);
      } else if (p === 7) {
        // FASE 07 — Luanda: Laser Bumerangue Giratório que desacelera e volta
        this.createLaser(this.x - 18, GROUND_Y - 48, 38, 14, -11.5, 0, { boomerang: true, origVx: -11.5 });
      } else if (p === 8) {
        // FASE 08 — Sidney: Pulso Gravitacional Gigante com pulso alternado
        const isGroundLaser = (this.attackCounter % 2 === 0);
        const yPos = isGroundLaser ? (GROUND_Y - 24) : (GROUND_Y - 76);
        this.createLaser(this.x - 24, yPos, 62, 14, -11.8, 0);
      } else if (p === 9) {
        // FASE 09 — Londres: Cortina Escura Tripla Perfurante com fresta de escape
        const freeGap = (this.attackCounter % 3); // 0=baixo livre, 1=meio livre, 2=alto livre
        if (freeGap !== 0) this.createLaser(this.x - 20, GROUND_Y - 26, 48, 10, -11.5, 0);
        if (freeGap !== 1) this.createLaser(this.x - 20, GROUND_Y - 56, 48, 10, -11.5, 0);
        if (freeGap !== 2) this.createLaser(this.x - 20, GROUND_Y - 86, 48, 10, -11.5, 0);
      } else if (p >= 10) {
        // FASE 10 — Paris: Chuva Laser Orbital Hiper-Acelerada + Raio Central Duplo
        const centerLaserY = (this.attackCounter % 2 === 0) ? (GROUND_Y - 26) : (GROUND_Y - 60);
        this.createLaser(this.x - 22, centerLaserY, 56, 12, -13.0, 0);
        // Raio que cai diagonalmente do céu
        const orbitalX = Math.max(120, Math.min(CANVAS_WIDTH - 120, this.x - 140 - (this.attackCounter % 4) * 80));
        this.createLaser(orbitalX, 10, 14, 48, -4.5, 9.8, { diagonal: true });
      }

      this.sounds.playLaserShoot();
    }

    createLaser(x, y, width, height, vx, vy, extra = {}) {
      this.lasers.push(Object.assign({
        x,
        y,
        baseY: y,
        width,
        height,
        vx,
        vy: vy || 0,
        age: 0,
        phase: this.phase
      }, extra));
    }

    update(dt) {
      if (!this.active) return;

      this.patternTimer += dt;

      if (this.hurtTimer > 0) {
        this.hurtTimer = Math.max(0, this.hurtTimer - dt);
      }

      // Física de movimentação horizontal e vertical do Chefe
      this.x += this.vx;
      if (this.x <= 30) {
        this.x = 30;
        this.vx = Math.abs(this.vx);
      } else if (this.x >= CANVAS_WIDTH - this.width - 30) {
        this.x = CANVAS_WIDTH - this.width - 30;
        this.vx = -Math.abs(this.vx);
      }

      // Gravidade para chefes que pulam (ex: Ushuaia) ou flutuação leve em fases altas
      if (this.vy !== 0 || this.y < this.baseY) {
        this.vy += 0.38;
        this.y += this.vy;
        if (this.y >= this.baseY) {
          this.y = this.baseY;
          this.vy = 0;
        }
      } else if (this.phase >= 4) {
        // Flutuação senoidal suave nos chefes avançados
        this.y = this.baseY + Math.sin(this.patternTimer * 0.0035) * (this.phase >= 8 ? 16 : 8);
      }

      // Disparador de lasers conforme cadência da fase
      this.laserTimer += dt;
      if (this.laserTimer >= this.laserInterval) {
        this.laserTimer = 0;
        this.shootRedLaser();
      }

      // Atualização dos lasers ativos
      for (let i = this.lasers.length - 1; i >= 0; i--) {
        const l = this.lasers[i];
        l.age += dt;
        l.x += l.vx;
        l.y += l.vy;

        // Comportamento especial 1: Onda Senoidal (Cidade do México)
        if (l.wave) {
          l.y = l.baseY + Math.sin(l.age * l.freq) * l.amp;
        }

        // Comportamento especial 2: Bumerangue (Luanda)
        if (l.boomerang) {
          l.vx += 0.22; // Desacelera para a esquerda e acelera de volta para a direita!
        }

        // Remoção fora dos limites da tela
        if (l.x + l.width < -40 || l.x > CANVAS_WIDTH + 60 || l.y > GROUND_Y + 40 || l.y < -60) {
          this.lasers.splice(i, 1);
        }
      }
    }

    checkPlayerInteraction(player) {
      if (!this.active) return null;

      const pBox = player.getHitbox();

      for (let i = this.lasers.length - 1; i >= 0; i--) {
        const l = this.lasers[i];
        const hitLaser = (
          pBox.x < l.x + l.width - 4 &&
          pBox.x + pBox.width > l.x + 4 &&
          pBox.y < l.y + l.height - 2 &&
          pBox.y + pBox.height > l.y + 2
        );
        if (hitLaser) {
          this.lasers.splice(i, 1);
          return 'PLAYER_HIT';
        }
      }

      const bossBox = {
        x: this.x + 10,
        y: this.y + 8,
        width: this.width - 20,
        height: this.height - 12
      };

      const overlapsBoss = (
        pBox.x < bossBox.x + bossBox.width &&
        pBox.x + pBox.width > bossBox.x &&
        pBox.y < bossBox.y + bossBox.height &&
        pBox.y + pBox.height > bossBox.y
      );

      if (!overlapsBoss) return null;

      const playerBottom = player.y + player.height;
      const bossTopZone = this.y + this.height * 0.48;

      if (player.vy >= 0 && playerBottom <= bossTopZone + 16) {
        player.vy = -12.2;
        player.isGrounded = false;
        player.doubleJumpUsed = false;

        if (this.hurtTimer <= 0) {
          this.hp = Math.max(0, this.hp - 1);
          this.hurtTimer = 380;
          this.sounds.playBossStomp();
          this.particles.emitExplosion(
            this.x + this.width / 2,
            this.y + 16,
            'rgba(250, 204, 21,'
          );

          if (this.hp <= 0) {
            this.particles.emitExplosion(
              this.x + this.width / 2,
              this.y + this.height / 2,
              'rgba(239, 68, 68,'
            );
            this.active = false;
            this.lasers = [];
            return 'BOSS_DEFEATED';
          }
          return 'STOMP';
        }
        return null;
      }

      if (this.hurtTimer <= 0) {
        return 'PLAYER_HIT';
      }
      return null;
    }

    render(ctx) {
      if (!this.active) return;

      this.lasers.forEach((l) => {
        ctx.save();
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.roundRect(l.x, l.y, l.width, l.height, 5);
        ctx.fill();

        ctx.fillStyle = '#fecaca';
        ctx.beginPath();
        ctx.roundRect(l.x + 4, l.y + 2.5, l.width - 8, l.height - 5, 3);
        ctx.fill();
        ctx.restore();
      });

      const isBlinking = this.hurtTimer > 0 && Math.floor(this.hurtTimer / 60) % 2 === 0;
      if (isBlinking) return;

      const phasePrefix = `fase${String(this.phase).padStart(2, '0')}`;
      const bossKey = `${phasePrefix}_chefe`;

      ctx.save();
      if (this.assets.isImageReady(bossKey)) {
        const img = this.assets.getImage(bossKey);
        ctx.drawImage(img, this.x, this.y, this.width, this.height);
      } else {
        ctx.fillStyle = '#991b1b';
        ctx.beginPath();
        ctx.roundRect(this.x + 10, this.y + 12, this.width - 20, this.height - 16, 18);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(this.x + 28, this.y + 4, this.width - 56, 10);
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(this.x + 22, this.y + 46, 12, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  /* ==========================================================================
     10. CLASSE PRINCIPAL DO JOGO (GAME CONTROLLER + PILOTO AUTOMÁTICO 19048819)
     ========================================================================== */
  class Game {
    constructor() {
      // Elementos do DOM
      this.canvas = document.getElementById('gameCanvas');
      this.ctx = this.canvas.getContext('2d');
      this.container = document.getElementById('game-container');

      // Telas e HUD
      this.screenAuth = document.getElementById('screen-auth');
      this.authForm = document.getElementById('auth-form');
      this.authUsername = document.getElementById('auth-username');
      this.authPassword = document.getElementById('auth-password');
      this.authFeedback = document.getElementById('auth-feedback');
      this.btnTabLogin = document.getElementById('btn-tab-login');
      this.btnTabRegister = document.getElementById('btn-tab-register');
      this.btnAuthSubmitText = document.getElementById('btn-auth-submit-text');
      this.authCurrentUser = document.getElementById('auth-current-user');
      this.btnLogoutAccount = document.getElementById('btn-logout-account');

      this.introDialogueBox = document.getElementById('intro-dialogue-box');
      this.introSpeakerName = document.getElementById('intro-speaker-name');
      this.introDialogueText = document.getElementById('intro-dialogue-text');
      this.btnIntroGo = document.getElementById('btn-intro-go');

      this.screenStart = document.getElementById('screen-start');
      this.screenPause = document.getElementById('screen-pause');
      this.screenPhaseClear = document.getElementById('screen-phase-clear');
      this.phaseClearSubtitle = document.getElementById('phase-clear-subtitle');
      this.screenGameOver = document.getElementById('screen-game-over');

      this.hudCurrentScore = document.getElementById('hud-current-score');
      this.hudPhaseNum = document.getElementById('hud-phase-num');
      this.hudTimeIcon = document.getElementById('hud-time-icon');
      this.hudHighScore = document.getElementById('hud-high-score');
      this.hudPansCount = document.getElementById('hud-pans-count');
      this.hudLivesDisplay = document.getElementById('hud-lives-display');
      this.hudContinuesCount = document.getElementById('hud-continues-count');
      this.hudLettersContainer = document.getElementById('hud-letters');

      // Barra de Vida do Chefe (Boss HUD)
      this.bossHud = document.getElementById('boss-hud');
      this.bossHudTitle = document.getElementById('boss-hud-title');
      this.bossHudHpText = document.getElementById('boss-hud-hp-text');
      this.bossHpBarFill = document.getElementById('boss-hp-bar-fill');

      // Badges de Poderes no HUD
      this.badgeDoubleJump = document.getElementById('power-double-jump');
      this.badgeRedPan = document.getElementById('power-red-pan');
      this.badgeBluePan = document.getElementById('power-blue-pan');
      this.badgeAutopilot = document.getElementById('power-autopilot');
      this.badgeImmortal = document.getElementById('power-immortal');
      this.startEditionBadge = document.getElementById('start-edition-badge');

      // Controles Touch de Movimento Livre + Arremesso da Frigideira Azul
      this.mobileMoveControls = document.getElementById('mobile-move-controls');
      this.btnMoveLeft = document.getElementById('btn-move-left');
      this.btnMoveRight = document.getElementById('btn-move-right');
      this.btnThrowBlue = document.getElementById('btn-throw-blue');

      // Elementos da Tela Inicial, Abas, Skins, Habilidades e Score
      this.startHighScore = document.getElementById('start-high-score');
      this.startWalletPans = document.getElementById('start-wallet-pans');
      this.startRunnerImg = document.getElementById('start-runner-img');
      this.startRunnerName = document.getElementById('start-runner-name');
      this.characterGrid = document.getElementById('character-grid');
      this.skinGrid = document.getElementById('skin-grid');
      this.skinCharTitle = document.getElementById('skin-char-title');
      this.skillsGrid = document.getElementById('skills-grid');
      this.menuTabsContainer = document.getElementById('menu-tabs');
      this.shopFeedback = document.getElementById('shop-feedback');

      // Elementos do Score (Placar de Pontuação de cada usuário na Tela Inicial)
      this.startScoreMiniBoard = document.getElementById('start-score-mini-board');
      this.scoreMiniList = document.getElementById('score-mini-list');
      this.scoreMiniSyncBadge = document.getElementById('score-mini-sync-badge');
      this.scoreboardList = document.getElementById('scoreboard-list');
      this.scoreSyncStatus = document.getElementById('score-sync-status');
      this.scoreSyncCountdown = document.getElementById('score-sync-countdown');
      this.btnSyncScoreNow = document.getElementById('btn-sync-score-now');

      // Banner de Fase / Poder
      this.phaseBanner = document.getElementById('phase-banner');
      this.phaseBannerSub = document.getElementById('phase-banner-sub');
      this.phaseBannerTitle = document.getElementById('phase-banner-title');

      // Elementos de Game Over
      this.gameOverScore = document.getElementById('game-over-score');
      this.gameOverPhase = document.getElementById('game-over-phase');
      this.gameOverHigh = document.getElementById('game-over-high');
      this.gameOverPans = document.getElementById('game-over-pans');
      this.gameOverWallet = document.getElementById('game-over-wallet');
      this.gameOverContinues = document.getElementById('game-over-continues');
      this.gameOverCharImg = document.getElementById('game-over-char-img');
      this.newRecordBadge = document.getElementById('new-record-badge');

      // Botões
      this.btnStart = document.getElementById('btn-start');
      this.btnStartFullscreen = document.getElementById('btn-start-fullscreen');
      this.btnNextPhase = document.getElementById('btn-next-phase');
      this.btnContinue = document.getElementById('btn-continue');
      this.btnContinueText = document.getElementById('btn-continue-text');
      this.btnRestart = document.getElementById('btn-restart');
      this.btnMenu = document.getElementById('btn-menu');
      this.btnPauseToggle = document.getElementById('btn-pause-toggle');
      this.btnResume = document.getElementById('btn-resume');
      this.btnPauseMenu = document.getElementById('btn-pause-menu');
      this.btnSoundToggle = document.getElementById('btn-sound-toggle');
      this.btnFullscreenToggle = document.getElementById('btn-fullscreen-toggle');

      // Módulos
      this.accountDb = new AccountDatabase();
      this.authMode = 'login';
      this.currentUser = this.accountDb.getCurrentUsername();

      this.sounds = new SoundManager();
      this.assets = new AssetManager();
      this.particles = new ParticleSystem();
      this.background = new Background(this.assets);
      this.platforms = new PlatformManager();
      this.saveManager = new SaveManager();
      this.controlsManager = new ControlsManager(this.saveManager);
      this.player1 = new Player(this.assets, this.particles, this.sounds, "p1");
      this.player2 = new Player(this.assets, this.particles, this.sounds, "p2");
      this.player = this.player1; // Compatibilidade com metodos legados

      // Variável central de controle do modo Multiplayer (sempre desativado por padrão)
      this.multiplayerEnabled = false;
      this.isMultiplayer = false;
      this.p2Lives = 0;
      this.p2Invincible = false;
      this.p2InvincibleTimer = 0;

      this.activeListeningKey = null;

      // Elementos do Menu Principal de 6 Botoes
      this.btnMenuPlay = document.getElementById("btn-menu-play");
      this.btnMenuPhases = document.getElementById("btn-menu-phases");
      this.btnMenuMultiplayer = document.getElementById("btn-menu-multiplayer");
      this.btnMenuControls = document.getElementById("btn-menu-controls");
      this.btnMenuSaves = document.getElementById("btn-menu-saves");

      // Modais e Diálogos
      this.modalPhaseSelect = document.getElementById("modal-phase-select");
      this.phaseCardsContainer = document.getElementById("phases-grid") || document.getElementById("phase-cards-container");
      this.btnCloseModalPhases = document.getElementById("btn-close-phase-select") || document.getElementById("btn-close-modal-phases");

      this.modalCharSelect = document.getElementById("modal-char-select");
      this.btnCloseModalChar = document.getElementById("btn-close-char-select");
      this.btnConfirmCharStart = document.getElementById("btn-confirm-char-start");
      this.charSelectGrid = document.getElementById("char-select-grid");

      this.modalMultiplayerPrep = document.getElementById("modal-multiplayer-prep");
      this.mpP1CharList = document.getElementById("mp-p1-char-list");
      this.mpP2CharList = document.getElementById("mp-p2-char-list");
      this.selectCharP1 = document.getElementById("select-char-p1");
      this.selectCharP2 = document.getElementById("select-char-p2");
      this.btnStartMultiplayerMatch = document.getElementById("btn-start-multiplayer-game") || document.getElementById("btn-start-multiplayer-match");
      this.btnCloseModalMp = document.getElementById("btn-close-mp-prep") || document.getElementById("btn-close-modal-mp");

      this.modalControlsConfig = document.getElementById("modal-controls-config");
      this.btnRestoreDefaultControls = document.getElementById("btn-restore-controls") || document.getElementById("btn-restore-default-controls");
      this.btnSaveControls = document.getElementById("btn-save-controls");
      this.btnCloseModalControls = document.getElementById("btn-close-controls-config") || document.getElementById("btn-close-modal-controls");

      this.modalSaveManager = document.getElementById("modal-save-manager");
      this.inputNewSaveName = document.getElementById("input-new-save-name");
      this.btnCreateNewSave = document.getElementById("btn-create-save-confirm") || document.getElementById("btn-create-new-save");
      this.savesListContainer = document.getElementById("saves-list") || document.getElementById("saves-list-container");
      this.btnCloseModalSaves = document.getElementById("btn-close-save-manager") || document.getElementById("btn-close-modal-saves");
      this.saveCurrentNameBadge = document.getElementById("save-current-name");

      this.hudP2Lives = document.getElementById("hud-p2-lives");
      this.hudP2LivesDisplay = document.getElementById("hud-p2-lives-display");
      this.obstacles = new ObstacleManager(this.assets);
      this.collectables = new CollectableManager(this.assets, this.sounds);
      this.boss = new BossManager(this.assets, this.sounds, this.particles);

      // Estado Persistente (Recorde, Moedas/Frigideiras, Personagens, Skins e Níveis)
      this.updateActiveSaveBadge();
      this.highScore = this.loadHighScore();
      this.walletPans = this.loadWalletPans();
      this.unlockedCharacters = this.loadUnlockedCharacters();
      this.selectedCharacter = this.loadSelectedCharacter();
      this.unlockedSkins = this.loadUnlockedSkins();
      this.selectedSkins = this.loadSelectedSkins();
      this.charSkillLevels = this.loadCharSkillLevels();

      // Códigos Secretos na Tela Inicial:
      // - 19048819 -> Modo Automático Perfeito
      // - 01032018 -> +500 Frigideiras
      // - 14061999 -> Imortalidade
      this.secretCodeBuffer = '';
      this.autoPilotEnabled = false;
      this.immortalModeEnabled = false;

      // Projéteis de Frigideira Azul arremessados pela personagem
      this.thrownBluePans = [];

      // Fase inicial selecionada via Código Secreto (190402..190410)
      this.selectedStartingPhase = 1;

      // Estado da Partida e Cena de Introdução Estática (iniciogame)
      this.state = GAME_STATES.START;
      this.introSubState = 'DIALOGUE'; // 'DIALOGUE' | 'RUNNING_OUT'
      this.introRunTimer = 0;
      this.score = 0;
      this.currentPhase = 1;
      this.nextBossScore = POINTS_PER_PHASE;
      this.speed = INITIAL_SPEED;
      this.lastScoreMilestone = 0;
      this.isNewRecordAchieved = false;
      this.bossStandoff = false;
      this.bossStandoffCooldown = 0;
      this.autoPilotStandoffTimer = 0;

      // Continues ganhos ao completar L-A-N-I-T-A
      this.continues = 0;

      // Coletáveis na partida atual
      this.collectedPans = 0;
      this.panPoints = 0;
      this.panPointsForLife = 100;
      this.lastLifeThreshold = 0;

      // Sistema de Vidas
      this.lives = 3;
      this.maxLives = 6;
      this.invincible = false;
      this.invincibleTimer = 0;
      this.INVINCIBLE_DURATION = 2000;
      this.blinkTimer = 0;

      this.startMenuAnimTimer = 0;
      this.startMenuFrame = 1;

      // Controle de Sincronização de Score de Cada Usuário no Banco de Dados a cada 5 minutos (300.000 ms)
      this.scoreSyncIntervalMs = SCORE_SYNC_INTERVAL_MS;
      this.lastScoreSyncTimestamp = Date.now();
      this.scoreSyncTimerId = null;
      this.scoreCountdownTimerId = null;

      this.lastTime = 0;
      this.animationFrameId = null;

      this.init();
    }

    init() {
      // Se já houver conta ativa logada no banco de dados, carrega o save dessa conta
      const activeAcc = this.accountDb.getAccount(this.currentUser);
      if (activeAcc) {
        this.applyAccountSaveData(activeAcc.saveData);
        this.updateAccountUI(activeAcc.displayName || activeAcc.username);
        if (this.screenAuth) {
          this.screenAuth.classList.add('hidden');
          this.screenAuth.setAttribute('aria-hidden', 'true');
        }
      } else {
        this.currentUser = '';
        this.updateAccountUI('Visitante');
        this.openAuthScreen('login');
      }

      if (this.saveManager) {
        this.saveManager.recordParticipation(this.selectedCharacter, this.currentPhase);
        if (this.isMultiplayer && this.player2) {
          this.saveManager.recordParticipation(this.player2.charId, this.currentPhase);
        }
      }
      this.player.setCharacter(this.selectedCharacter);
      this.player.setSkin(this.getSelectedSkinFor(this.selectedCharacter));

      const manifest = {
        botao_jogar: 'assets/interface/botao_jogar.png',
        icone_pontos: 'assets/interface/icone_pontos.png',
        frigideira: 'assets/coletaveis/frigideira.png',
        frigideira_dourada: 'assets/coletaveis/frigideira_dourada.png',
        frigideira_vermelha: 'assets/coletaveis/frigideira_vermelha.png',
        frigideira_azul: 'assets/coletaveis/frigideira_azul.png'
      };

      CHARACTERS.forEach((char) => {
        manifest[`${char.id}_idle`] = char.idlePath;
        manifest[`${char.id}_run`] = char.runPath;
        // Background individual de apresentação da pasta inicio/ de cada personagem
        manifest[`${char.id}_inicio`] = `assets/personagens/${char.id}/inicio/iniciogame.png`;
        // Frames individuais de animação (Frame 0 parado, Frames 1 a 6 de corrida + pulo)
        for (let frameIdx = 0; frameIdx <= 6; frameIdx++) {
          manifest[`${char.id}_frame_${frameIdx}`] = `assets/personagens/${char.id}/frames/frame_${frameIdx}.png`;
        }
        manifest[`${char.id}_pulo`] = `assets/personagens/${char.id}/frames/pulo.png`;
        // Registra as 7 skins na subpasta skin/ de cada personagem
        CHARACTER_SKINS.forEach((sk) => {
          if (sk.id !== 'default') {
            manifest[`${char.id}_${sk.id}_idle`] = `assets/personagens/${char.id}/skin/${sk.id}.png`;
            manifest[`${char.id}_${sk.id}_run`] = `assets/personagens/${char.id}/skin/${sk.id}_correndo.png`;
          }
        });
      });

      for (let f = 1; f <= TOTAL_PHASES; f++) {
        const prefix = `fase${String(f).padStart(2, '0')}`;
        if (f === 1) {
          // iniciogame.png existe exclusivamente na Fase 01 (Rio de Janeiro — primeira fase)
          manifest[`${prefix}_iniciogame`] = `assets/fases/${prefix}/fundos/iniciogame.png`;
        }
        manifest[`${prefix}_fundo`] = `assets/fases/${prefix}/fundos/fundo.png`;
        manifest[`${prefix}_fundo_noite`] = `assets/fases/${prefix}/fundos/fundo_noite.png`;
        manifest[`${prefix}_fundo_game_over`] = `assets/fases/${prefix}/fundos/fundo_game_over.png`;
        manifest[`${prefix}_chefe`] = `assets/fases/${prefix}/chefe/chefe.png`;
        OBSTACLE_TYPES.forEach((obs) => {
          manifest[`${prefix}_${obs.id}`] = `assets/fases/${prefix}/obstaculos/${obs.fileName}`;
        });
      }

      this.assets.loadImages(manifest, () => {
        this.updateStartRunnerPreview();
        this.renderCharacterShop();
        this.renderScoreboard();
      });

      this.renderCharacterShop();
      this.renderSkinShop();
      this.renderSkillsPanel();
      this.renderScoreboard();
      this.updateStartRunnerPreview();
      this.updateScoreDisplays();
      this.updateCollectableDisplays();
      this.setMultiplayerEnabled(false);
      this.updateLivesDisplay();
      this.updatePhaseDisplay();
      this.updatePowerBadges();
      this.updateLettersHud();
      this.updateContinuesHud();
      this.updateBossHud();

      this.bindEvents();

      // Sincroniza o Score de cada usuário no Banco de Dados ao iniciar e agenda atualização a cada 5 minutos (300.000 ms)
      this.syncScoresWithDatabase(false);
      this.scoreSyncTimerId = setInterval(() => {
        this.syncScoresWithDatabase(false);
      }, this.scoreSyncIntervalMs);
      this.scoreCountdownTimerId = setInterval(() => {
        this.updateScoreSyncCountdown();
      }, 1000);

      // Tenta iniciar a música exclusiva do Menu Inicial (musica_menu.mp3)
      this.sounds.playMenuMusic();

      this.lastTime = performance.now();
      this.gameLoop = this.gameLoop.bind(this);
      this.animationFrameId = requestAnimationFrame(this.gameLoop);
    }

    /* ========================================================================
       SCORE (RANKING DE PONTUAÇÃO DE CADA USUÁRIO NA TELA INICIAL — 5 EM 5 MIN NO BD)
       ======================================================================== */
    syncScoresWithDatabase(isManual = false) {
      const snapshot = this.currentUser ? this.getCurrentSaveSnapshot() : null;
      this.accountDb.syncAllUserScores(this.currentUser, snapshot, (leaderboard, syncedAt) => {
        this.lastScoreSyncTimestamp = syncedAt || Date.now();
        this.renderScoreboard(leaderboard);
        this.updateScoreSyncCountdown();

        if (this.scoreSyncStatus) {
          const dt = new Date(this.lastScoreSyncTimestamp);
          const hh = String(dt.getHours()).padStart(2, '0');
          const mm = String(dt.getMinutes()).padStart(2, '0');
          const ss = String(dt.getSeconds()).padStart(2, '0');
          this.scoreSyncStatus.textContent = `✅ Score atualizado no Banco de Dados às ${hh}:${mm}:${ss} (ciclo automático: 5 min)`;
        }
        if (isManual) {
          this.sounds.init();
          this.sounds.playCollect('normal');
          this.showShopFeedback('🏆 Score de todos os usuários sincronizado com o Banco de Dados!', '#4ade80');
        }
      });
    }

    updateScoreSyncCountdown() {
      const elapsed = Math.max(0, Date.now() - this.lastScoreSyncTimestamp);
      const remainingMs = Math.max(0, this.scoreSyncIntervalMs - elapsed);
      const totalSec = Math.ceil(remainingMs / 1000);
      const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
      const secs = String(totalSec % 60).padStart(2, '0');

      if (this.scoreSyncCountdown) {
        this.scoreSyncCountdown.textContent = `Próxima em: ${mins}:${secs}`;
      }
      if (this.scoreMiniSyncBadge) {
        this.scoreMiniSyncBadge.textContent = `🔄 ${mins}:${secs}`;
      }
    }

    renderScoreboard(boardData = null) {
      const list = Array.isArray(boardData) ? boardData : this.accountDb.getLeaderboard();
      const myKey = String(this.currentUser || '').toLowerCase();

      // 1. Atualiza o Mini-Painel de Score sempre visível no topo da Tela Inicial
      if (this.scoreMiniList) {
        this.scoreMiniList.innerHTML = '';
        if (list.length === 0) {
          const emptyEl = document.createElement('div');
          emptyEl.className = 'score-mini-row';
          emptyEl.textContent = 'Crie uma conta para pontuar!';
          this.scoreMiniList.appendChild(emptyEl);
        } else {
          list.slice(0, 3).forEach((entry, idx) => {
            const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉';
            const row = document.createElement('div');
            const isMe = myKey && entry.username === myKey;
            row.className = `score-mini-row ${isMe ? 'is-me' : ''}`;

            const userSpan = document.createElement('span');
            userSpan.className = 'score-mini-user';
            userSpan.textContent = `${medal} ${entry.displayName}`;

            const ptsSpan = document.createElement('span');
            ptsSpan.className = 'score-mini-pts';
            ptsSpan.textContent = this.formatScore(entry.score);

            row.appendChild(userSpan);
            row.appendChild(ptsSpan);
            this.scoreMiniList.appendChild(row);
          });
        }
      }

      // 2. Atualiza a Aba Completa "🏆 Score (Usuários)" na Tela Inicial
      if (this.scoreboardList) {
        this.scoreboardList.innerHTML = '';
        if (list.length === 0) {
          const emptyRow = document.createElement('div');
          emptyRow.className = 'scoreboard-row';
          emptyRow.textContent = 'Nenhum usuário registrado ainda.';
          this.scoreboardList.appendChild(emptyRow);
          return;
        }

        list.forEach((entry, index) => {
          const isMe = myKey && entry.username === myKey;
          const row = document.createElement('div');
          row.className = `scoreboard-row ${isMe ? 'is-current-user' : ''}`;

          const left = document.createElement('div');
          left.className = 'score-row-left';

          const rank = document.createElement('span');
          rank.className = 'score-rank-badge';
          rank.textContent = index === 0 ? '🥇 1º' : index === 1 ? '🥈 2º' : index === 2 ? '🥉 3º' : `${index + 1}º`;

          const charConfig = this.getCharacterConfig(entry.selectedCharacter || 'personagem01');
          const avatar = document.createElement('img');
          avatar.className = 'score-user-avatar';
          avatar.src = charConfig.idlePath;
          avatar.alt = charConfig.name;

          const nameEl = document.createElement('span');
          nameEl.className = 'score-user-name';
          nameEl.textContent = isMe ? `${entry.displayName} (Você)` : entry.displayName;

          left.appendChild(rank);
          left.appendChild(avatar);
          left.appendChild(nameEl);

          const ptsBadge = document.createElement('span');
          ptsBadge.className = 'score-pts-badge';
          ptsBadge.textContent = `${this.formatScore(entry.score)} PTS`;

          row.appendChild(left);
          row.appendChild(ptsBadge);
          this.scoreboardList.appendChild(row);
        });
      }
    }

    /* ========================================================================
       BANCO DE DADOS DE CONTAS (LOGIN, CRIAÇÃO DE CONTA E SAVE POR USUÁRIO)
       ======================================================================== */
    getCurrentSaveSnapshot() {
      return {
        highScore: this.highScore,
        walletPans: this.walletPans,
        unlockedCharacters: [...this.unlockedCharacters],
        selectedCharacter: this.selectedCharacter,
        unlockedSkins: JSON.parse(JSON.stringify(this.unlockedSkins)),
        selectedSkins: JSON.parse(JSON.stringify(this.selectedSkins)),
        charSkillLevels: JSON.parse(JSON.stringify(this.charSkillLevels))
      };
    }

    saveCurrentAccountProgress() {
      if (!this.currentUser) return;
      this.accountDb.saveAccountData(this.currentUser, this.getCurrentSaveSnapshot());
      this.renderScoreboard();
    }

    applyAccountSaveData(saveData) {
      const data = saveData && typeof saveData === 'object' ? saveData : {};

      this.highScore = Math.max(0, parseInt(data.highScore, 10) || 0);
      this.walletPans = Math.max(0, parseInt(data.walletPans, 10) || 0);

      if (Array.isArray(data.unlockedCharacters) && data.unlockedCharacters.length > 0) {
        this.unlockedCharacters = data.unlockedCharacters.includes('personagem01')
          ? [...data.unlockedCharacters]
          : ['personagem01', ...data.unlockedCharacters];
      } else {
        this.unlockedCharacters = ['personagem01'];
      }

      this.selectedCharacter = (data.selectedCharacter && this.unlockedCharacters.includes(data.selectedCharacter))
        ? data.selectedCharacter
        : 'personagem01';

      const defaultUnlockedSkins = {};
      const defaultSelectedSkins = {};
      const defaultSkillLevels = {};
      CHARACTERS.forEach((c) => {
        defaultUnlockedSkins[c.id] = ['default'];
        defaultSelectedSkins[c.id] = 'default';
        defaultSkillLevels[c.id] = { coracao: 0, duracao: 1, sorte: 0 };
      });

      if (data.unlockedSkins && typeof data.unlockedSkins === 'object') {
        CHARACTERS.forEach((c) => {
          if (Array.isArray(data.unlockedSkins[c.id])) {
            defaultUnlockedSkins[c.id] = data.unlockedSkins[c.id].includes('default')
              ? [...data.unlockedSkins[c.id]]
              : ['default', ...data.unlockedSkins[c.id]];
          }
        });
      }
      this.unlockedSkins = defaultUnlockedSkins;

      if (data.selectedSkins && typeof data.selectedSkins === 'object') {
        CHARACTERS.forEach((c) => {
          if (data.selectedSkins[c.id]) {
            defaultSelectedSkins[c.id] = data.selectedSkins[c.id];
          }
        });
      }
      this.selectedSkins = defaultSelectedSkins;

      if (data.charSkillLevels && typeof data.charSkillLevels === 'object') {
        CHARACTERS.forEach((c) => {
          const sk = data.charSkillLevels[c.id];
          if (sk && typeof sk === 'object') {
            defaultSkillLevels[c.id] = {
              coracao: Math.max(0, Math.min(MAX_SKILL_LEVEL, parseInt(sk.coracao, 10) || 0)),
              duracao: Math.max(1, Math.min(MAX_SKILL_LEVEL, parseInt(sk.duracao, 10) || 1)),
              sorte: Math.max(0, Math.min(MAX_SKILL_LEVEL, parseInt(sk.sorte, 10) || 0))
            };
          }
        });
      }
      this.charSkillLevels = defaultSkillLevels;

      // Sincroniza também as chaves locais padrão
      try {
        localStorage.setItem(STORAGE_KEYS.HIGHSCORE, String(this.highScore));
        localStorage.setItem(STORAGE_KEYS.WALLET_PANS, String(this.walletPans));
        localStorage.setItem(STORAGE_KEYS.UNLOCKED_CHARS, JSON.stringify(this.unlockedCharacters));
        localStorage.setItem(STORAGE_KEYS.SELECTED_CHAR, this.selectedCharacter);
        localStorage.setItem(STORAGE_KEYS.UNLOCKED_SKINS, JSON.stringify(this.unlockedSkins));
        localStorage.setItem(STORAGE_KEYS.SELECTED_SKINS, JSON.stringify(this.selectedSkins));
        localStorage.setItem(STORAGE_KEYS.CHAR_SKILL_LEVELS, JSON.stringify(this.charSkillLevels));
      } catch (e) {}

      if (this.saveManager) {
        this.saveManager.recordParticipation(this.selectedCharacter, this.currentPhase);
        if (this.isMultiplayer && this.player2) {
          this.saveManager.recordParticipation(this.player2.charId, this.currentPhase);
        }
      }
      this.player.setCharacter(this.selectedCharacter);
      this.player.setSkin(this.getSelectedSkinFor(this.selectedCharacter));
      this.updateScoreDisplays();
      this.updateCollectableDisplays();
      this.updateStartRunnerPreview();
      this.renderCharacterShop();
      this.renderSkinShop();
      this.renderSkillsPanel();
    }

    updateAccountUI(displayName) {
      if (this.authCurrentUser) {
        this.authCurrentUser.textContent = displayName || 'Visitante';
      }
    }

    openAuthScreen(mode = 'login') {
      this.switchAuthMode(mode);
      if (this.screenAuth) {
        this.screenAuth.classList.remove('hidden');
        this.screenAuth.setAttribute('aria-hidden', 'false');
      }
    }

    switchAuthMode(mode) {
      this.authMode = mode === 'register' ? 'register' : 'login';
      if (this.btnTabLogin) {
        this.btnTabLogin.classList.toggle('active', this.authMode === 'login');
      }
      if (this.btnTabRegister) {
        this.btnTabRegister.classList.toggle('active', this.authMode === 'register');
      }
      if (this.btnAuthSubmitText) {
        this.btnAuthSubmitText.textContent = this.authMode === 'register'
          ? '✨ CRIAR CONTA E SALVAR'
          : '🚀 ENTRAR NA CONTA';
      }
      if (this.authFeedback) {
        this.authFeedback.textContent = this.authMode === 'register'
          ? 'Crie seu login e senha para guardar todo o seu progresso na conta.'
          : 'Entre com seu login e senha para carregar seu progresso salvo.';
        this.authFeedback.style.color = '#a5f3fc';
      }
    }

    handleAuthSubmit(e) {
      if (e) e.preventDefault();
      this.sounds.init();
      this.sounds.playMenuMusic();

      const username = this.authUsername ? this.authUsername.value.trim() : '';
      const password = this.authPassword ? this.authPassword.value : '';

      if (this.authMode === 'register') {
        // Inicia uma conta nova limpa (ou preserva progresso de visitante se ainda não havia usuário logado)
        const freshSave = {
          highScore: 0,
          walletPans: 0,
          unlockedCharacters: ['personagem01'],
          selectedCharacter: 'personagem01',
          unlockedSkins: {},
          selectedSkins: {},
          charSkillLevels: {}
        };
        const res = this.accountDb.register(username, password, freshSave);
        if (!res.ok) {
          this.sounds.playLifeLost();
          if (this.authFeedback) {
            this.authFeedback.textContent = `❌ ${res.error}`;
            this.authFeedback.style.color = '#f87171';
          }
          return false;
        }
        this.currentUser = res.account.username;
        this.applyAccountSaveData(res.account.saveData);
        this.updateAccountUI(res.account.displayName || res.account.username);
        this.syncScoresWithDatabase(false);
        this.sounds.playExtraLife();
        if (this.screenAuth) {
          this.screenAuth.classList.add('hidden');
          this.screenAuth.setAttribute('aria-hidden', 'true');
        }
        this.showShopFeedback(`🎉 Conta "${res.account.displayName}" criada e conectada com sucesso!`, '#4ade80');
        return true;
      } else {
        const res = this.accountDb.login(username, password);
        if (!res.ok) {
          this.sounds.playLifeLost();
          if (this.authFeedback) {
            this.authFeedback.textContent = `❌ ${res.error}`;
            this.authFeedback.style.color = '#f87171';
          }
          return false;
        }
        this.currentUser = res.account.username;
        this.applyAccountSaveData(res.account.saveData);
        this.updateAccountUI(res.account.displayName || res.account.username);
        this.syncScoresWithDatabase(false);
        this.sounds.playCollect('normal');
        if (this.screenAuth) {
          this.screenAuth.classList.add('hidden');
          this.screenAuth.setAttribute('aria-hidden', 'true');
        }
        this.showShopFeedback(`👋 Bem-vindo(a) de volta, ${res.account.displayName}! Save carregado.`, '#4ade80');
        return true;
      }
    }

    logoutAccount() {
      this.sounds.init();
      this.saveCurrentAccountProgress();
      this.currentUser = '';
      this.accountDb.setCurrentUsername('');
      if (this.authUsername) this.authUsername.value = '';
      if (this.authPassword) this.authPassword.value = '';
      this.openAuthScreen('login');
    }

    /* ========================================================================
       IA DO MODO AUTOMÁTICO PERFEITO (CÓDIGO SECRETO: 19048819)
       ======================================================================== */
    runPerfectAutoPilot() {
      if (!this.autoPilotEnabled || this.state !== GAME_STATES.PLAYING) return;

      const p = this.player;
      const pRight = p.x + p.width;

      // 1. Durante a luta contra o Chefe: esquiva dos lasers vermelhos e pisa na cabeça do Chefe!
      if (this.boss.active) {
        // Verifica se há um laser vermelho próximo na altura da personagem
        let incomingLaser = null;
        for (let i = 0; i < this.boss.lasers.length; i++) {
          const l = this.boss.lasers[i];
          const dist = l.x - pRight;
          if (dist > -20 && dist < 175) {
            incomingLaser = l;
            break;
          }
        }

        if (incomingLaser) {
          // Se o laser for baixo ou médio, pula com estágio Longo para passar por cima com folga!
          if (incomingLaser.y >= GROUND_Y - 60 && p.isGrounded) {
            p.jump('long');
            return;
          }
        }

        // Quando o Chefe se aproxima da personagem, dá um Pulo Longo certeiro para cair pisando no topo dele!
        const bossDist = this.boss.x - pRight;
        if (bossDist > -15 && bossDist < 135 && p.isGrounded) {
          p.jump('long');
          return;
        }

        // Se estiver com a Frigideira Azul durante o Chefe, posiciona-se estrategicamente
        if (p.canWalkHorizontally) {
          const idealX = 110;
          p.moveLeftPressed = (p.x > idealX + 12);
          p.moveRightPressed = (p.x < idealX - 12);
        }
        return;
      }

      p.moveLeftPressed = false;
      p.moveRightPressed = false;

      // 2. Na fase normal: analisa o obstáculo mais próximo à frente
      let nextObs = null;
      let minObsDist = Infinity;

      for (let i = 0; i < this.obstacles.obstacles.length; i++) {
        const obs = this.obstacles.obstacles[i];
        const dist = obs.x - pRight;
        if (dist > -25 && dist < minObsDist) {
          minObsDist = dist;
          nextObs = obs;
        }
      }

      const lookAhead = 105 + this.speed * 11;

      // Se tiver Frigideira Azul e houver um obstáculo à frente, arremessa a Frigideira Azul para destruí-lo!
      if (nextObs && minObsDist > 40 && minObsDist <= 280 && p.bluePanAmmo > 0 && this.thrownBluePans.length === 0) {
        this.throwBluePan();
        return;
      }

      if (nextObs && minObsDist <= lookAhead) {
        // Escolhe o estágio ideal do pulo para transpor o obstáculo com perfeição
        if (p.isGrounded) {
          if (nextObs.config.height >= 75 || nextObs.config.width >= 95 ) {
            p.jump('long');
          } else {
            p.jump('medium');
          }
          return;
        } else if (p.hasDoubleJump && !p.doubleJumpUsed && p.vy > 0 && p.y + p.height > nextObs.y - 8) {
          p.jump('long');
          return;
        }
      }

      // 3. Se não há perigo iminente, salta automaticamente para coletar Letras L-A-N-I-T-A e Frigideiras altas!
      if (p.isGrounded && (!nextObs || minObsDist > lookAhead + 110)) {
        for (let i = 0; i < this.collectables.items.length; i++) {
          const item = this.collectables.items[i];
          const itemDist = item.x - pRight;
          if (itemDist > 10 && itemDist < 135 && item.y < GROUND_Y - 75) {
            if (item.y < GROUND_Y - 160) {
              p.jump('long');
            } else {
              p.jump('medium');
            }
            break;
          }
        }
      }
    }

    /* ========================================================================
       CÓDIGOS SECRETOS DE DESENVOLVEDOR (19048819, 01032018, 14061999, 12539239730, 190402..190410)
       ======================================================================== */
    handleSecretCodeInput(digit) {
      this.secretCodeBuffer = (this.secretCodeBuffer || '') + String(digit);
      if (this.secretCodeBuffer.length > 25) {
        this.secretCodeBuffer = this.secretCodeBuffer.slice(-25);
      }
      this.checkSecretCodeBuffer();
    }

    applySecretCode(codeStr) {
      if (!codeStr) return false;
      this.secretCodeBuffer = String(codeStr).trim();
      return this.checkSecretCodeBuffer();
    }

    checkSecretCodeBuffer() {
      const buf = this.secretCodeBuffer || '';

      // 1. Código 12539239730: Desbloquear Todos os Mapas (Fases 01 a 10)
      if (buf.endsWith(SECRET_UNLOCK_ALL_MAPS_CODE)) {
        if (this.saveManager) {
          this.saveManager.unlockAllPhases();
        }
        if (typeof this.renderPhaseSelectCards === 'function') {
          this.renderPhaseSelectCards();
        }
        this.sounds.init();
        this.sounds.playExtraLife();
        this.showBanner('CÓDIGO ATIVADO!', '🗺️ TODOS OS MAPAS DESBLOQUEADOS (01 a 10)!');
        this.showShopFeedback('🎉 Todos os mapas foram liberados com sucesso!', '#a855f7');
        this.secretCodeBuffer = '';
        return true;
      }

      // 2. Código 19048819: Modo Automático Perfeito (🤖AUTO)
      if (buf.endsWith(SECRET_AUTOPILOT_CODE)) {
        this.autoPilotEnabled = true;
        this.sounds.init();
        this.sounds.playExtraLife();
        if (this.powerAutopilot) {
          this.powerAutopilot.classList.remove('hidden');
        }
        this.updatePowerBadges();
        this.showBanner('CÓDIGO ATIVADO!', '🤖 MODO PILOTO AUTOMÁTICO ATIVADO!');
        this.showShopFeedback('🤖 Modo Automático Perfeito ativado!', '#38bdf8');
        this.secretCodeBuffer = '';
        return true;
      }

      // 3. Código 01032018: +500 Frigideiras / Moedas
      if (buf.endsWith(SECRET_PANS_CODE)) {
        this.walletPans = (this.walletPans || 0) + 500;
        this.saveWalletPans(this.walletPans);
        this.updateCollectableDisplays();
        this.sounds.init();
        this.sounds.playCollect('golden');
        this.showBanner('CÓDIGO ATIVADO!', '💰 +500 MOEDAS ADICIONADAS!');
        this.showShopFeedback('💰 +500 Moedas creditadas na sua carteira!', '#facc15');
        this.secretCodeBuffer = '';
        return true;
      }

      // 4. Código 14061999: Modo Imortalidade (🛡️IMORTAL)
      if (buf.endsWith(SECRET_IMMORTAL_CODE)) {
        this.immortalModeEnabled = true;
        this.sounds.init();
        this.sounds.playExtraLife();
        if (this.powerImmortal) {
          this.powerImmortal.classList.remove('hidden');
        }
        this.updatePowerBadges();
        this.showBanner('CÓDIGO ATIVADO!', '🛡️ MODO IMORTAL ATIVADO!');
        this.showShopFeedback('🛡️ Modo Imortal ativado! Vidas infinitas.', '#4ade80');
        this.secretCodeBuffer = '';
        return true;
      }

      // 5. Códigos 190402 até 190410 (ou 1904203): Selecionar Fase Inicial
      for (let p = 2; p <= TOTAL_PHASES; p++) {
        const code = `1904${String(p).padStart(2, '0')}`;
        const altCode = (p === 3) ? '1904203' : null;
        if (buf.endsWith(code) || (altCode && buf.endsWith(altCode))) {
          this.selectedStartingPhase = p;
          const cityName = getPhaseCityName(p);
          this.sounds.init();
          this.sounds.playCollect('normal');
          this.showBanner('FASE SELECIONADA!', `🏁 FASE ${String(p).padStart(2, '0')} • ${cityName.toUpperCase()}`);
          this.showShopFeedback(`🏁 Partida definida para Fase ${String(p).padStart(2, '0')} (${cityName})!`, '#06b6d4');
          this.secretCodeBuffer = '';
          return true;
        }
      }

      return false;
    }

    /* ========================================================================
       PAUSE / RETOMAR PARTIDA
       ======================================================================== */
    togglePause() {
      if (this.state === GAME_STATES.PLAYING) {
        this.pauseGame();
      } else if (this.state === GAME_STATES.PAUSED) {
        this.resumeGame();
      }
    }

    pauseGame() {
      if (this.state !== GAME_STATES.PLAYING) return;
      this.state = GAME_STATES.PAUSED;
      this.sounds.pauseMusic();
      this.player.endJump();
      this.player.moveLeftPressed = false;
      this.player.moveRightPressed = false;

      if (this.btnPauseToggle) {
        this.btnPauseToggle.textContent = '▶️';
      }
      if (this.screenPause) {
        this.screenPause.classList.remove('hidden');
        this.screenPause.setAttribute('aria-hidden', 'false');
      }
    }

    resumeGame() {
      if (this.state !== GAME_STATES.PAUSED) return;
      this.state = GAME_STATES.PLAYING;
      this.sounds.resumeMusic();
      this.lastTime = performance.now();

      if (this.btnPauseToggle) {
        this.btnPauseToggle.textContent = '⏸️';
      }
      if (this.screenPause) {
        this.screenPause.classList.add('hidden');
        this.screenPause.setAttribute('aria-hidden', 'true');
      }
    }

    /* ========================================================================
       MODO TELA CHEIA (FULLSCREEN API + FALLBACK CSS)
       ======================================================================== */
    toggleFullscreen() {
      const elem = this.container;
      const isDocFullscreen = document.fullscreenElement || document.webkitFullscreenElement;

      if (!isDocFullscreen && !elem.classList.contains('is-fullscreen')) {
        elem.classList.add('is-fullscreen');
        if (elem.requestFullscreen) {
          elem.requestFullscreen().catch(() => {});
        } else if (elem.webkitRequestFullscreen) {
          elem.webkitRequestFullscreen();
        }
      } else {
        elem.classList.remove('is-fullscreen');
        if (document.exitFullscreen && isDocFullscreen) {
          document.exitFullscreen().catch(() => {});
        } else if (document.webkitExitFullscreen && isDocFullscreen) {
          document.webkitExitFullscreen();
        }
      }
      this.updateFullscreenButtonUI();
      this.updateIntroBubblePosition();
    }

    updateFullscreenButtonUI() {
      const isFull = Boolean(
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        (this.container && this.container.classList.contains('is-fullscreen'))
      );
      if (this.btnFullscreenToggle) {
        this.btnFullscreenToggle.textContent = isFull ? '🗗' : '⛶';
      }
      if (this.btnStartFullscreen) {
        this.btnStartFullscreen.innerHTML = isFull ? '<span>🗗 SAIR TELA CHEIA</span>' : '<span>⛶ TELA CHEIA</span>';
      }
    }

    /* ========================================================================
       PERSISTÊNCIA (LOCALSTORAGE + CONTA LOGADA) E LOJA DE PERSONAGENS
       ======================================================================== */
    loadHighScore() {
      try {
        const saved = localStorage.getItem(STORAGE_KEYS.HIGHSCORE);
        return saved ? parseInt(saved, 10) || 0 : 0;
      } catch (e) {
        return 0;
      }
    }

    saveHighScore(val) {
      try {
        localStorage.setItem(STORAGE_KEYS.HIGHSCORE, String(val));
        if (this.saveManager) {
          this.saveManager.updateActiveSave({ record: val });
        }
      } catch (e) {}
      this.saveCurrentAccountProgress();
    }

    loadWalletPans() {
      try {
        const saved = localStorage.getItem(STORAGE_KEYS.WALLET_PANS);
        return saved ? Math.max(0, parseInt(saved, 10) || 0) : 0;
      } catch (e) {
        return 0;
      }
    }

    saveWalletPans(val) {
      this.walletPans = Math.max(0, Math.floor(val));
      try {
        localStorage.setItem(STORAGE_KEYS.WALLET_PANS, String(this.walletPans));
        if (this.saveManager) {
          this.saveManager.updateActiveSave({ coins: this.walletPans });
        }
      } catch (e) {}
      this.saveCurrentAccountProgress();
      this.updateCollectableDisplays();
      this.renderCharacterShop();
      this.renderSkinShop();
      this.renderSkillsPanel();
    }

    loadUnlockedCharacters() {
      try {
        const saved = localStorage.getItem(STORAGE_KEYS.UNLOCKED_CHARS);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            if (!parsed.includes('personagem01')) parsed.unshift('personagem01');
            return parsed;
          }
        }
      } catch (e) {}
      return ['personagem01'];
    }

    saveUnlockedCharacters() {
      try {
        localStorage.setItem(STORAGE_KEYS.UNLOCKED_CHARS, JSON.stringify(this.unlockedCharacters));
      } catch (e) {}
      this.saveCurrentAccountProgress();
    }

    loadSelectedCharacter() {
      try {
        const saved = localStorage.getItem(STORAGE_KEYS.SELECTED_CHAR);
        if (saved && this.unlockedCharacters.includes(saved)) {
          return saved;
        }
      } catch (e) {}
      return 'personagem01';
    }

    saveSelectedCharacter(charId) {
      this.selectedCharacter = charId;
      this.player.setCharacter(charId);
      this.player.setSkin(this.getSelectedSkinFor(charId));
      try {
        localStorage.setItem(STORAGE_KEYS.SELECTED_CHAR, charId);
      } catch (e) {}
      this.saveCurrentAccountProgress();
      this.updateStartRunnerPreview();
      this.renderCharacterShop();
      this.renderSkinShop();
      this.renderSkillsPanel();
    }

    /* ========================================================================
       PERSISTÊNCIA E GERENCIAMENTO DE SKINS (7 SKINS POR PERSONAGEM — 50 🍳)
       ======================================================================== */
    loadUnlockedSkins() {
      const defaults = {};
      CHARACTERS.forEach((c) => {
        defaults[c.id] = ['default'];
      });
      try {
        const saved = localStorage.getItem(STORAGE_KEYS.UNLOCKED_SKINS);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && typeof parsed === 'object') {
            CHARACTERS.forEach((c) => {
              if (Array.isArray(parsed[c.id])) {
                defaults[c.id] = parsed[c.id].includes('default')
                  ? parsed[c.id]
                  : ['default', ...parsed[c.id]];
              }
            });
          }
        }
      } catch (e) {}
      return defaults;
    }

    saveUnlockedSkins() {
      try {
        localStorage.setItem(STORAGE_KEYS.UNLOCKED_SKINS, JSON.stringify(this.unlockedSkins));
      } catch (e) {}
      this.saveCurrentAccountProgress();
    }

    loadSelectedSkins() {
      const defaults = {};
      CHARACTERS.forEach((c) => {
        defaults[c.id] = 'default';
      });
      try {
        const saved = localStorage.getItem(STORAGE_KEYS.SELECTED_SKINS);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && typeof parsed === 'object') {
            CHARACTERS.forEach((c) => {
              if (parsed[c.id]) defaults[c.id] = parsed[c.id];
            });
          }
        }
      } catch (e) {}
      return defaults;
    }

    saveSelectedSkins() {
      try {
        localStorage.setItem(STORAGE_KEYS.SELECTED_SKINS, JSON.stringify(this.selectedSkins));
      } catch (e) {}
      this.saveCurrentAccountProgress();
    }

    getSelectedSkinFor(charId) {
      return (this.selectedSkins && this.selectedSkins[charId]) || 'default';
    }

    isSkinUnlocked(charId, skinId) {
      if (skinId === 'default') return true;
      const list = (this.unlockedSkins && this.unlockedSkins[charId]) || ['default'];
      return list.includes(skinId);
    }

    handleSkinClick(skinId) {
      this.sounds.init();
      const charId = this.selectedCharacter;
      const charConfig = this.getCharacterConfig(charId);
      const skinConfig = CHARACTER_SKINS.find((s) => s.id === skinId) || CHARACTER_SKINS[0];

      if (this.isSkinUnlocked(charId, skinId)) {
        this.selectedSkins[charId] = skinId;
        this.saveSelectedSkins();
        this.player.setSkin(skinId);
        this.sounds.playCollect('normal');
        this.updateStartRunnerPreview();
        this.renderSkinShop();
        this.renderCharacterShop();
        this.showShopFeedback(`🎨 Skin ${skinConfig.name} equipada em ${charConfig.name}!`, '#4ade80');
        return;
      }

      if (this.walletPans >= skinConfig.cost) {
        this.walletPans -= skinConfig.cost;
        if (!this.unlockedSkins[charId]) this.unlockedSkins[charId] = ['default'];
        this.unlockedSkins[charId].push(skinId);
        this.selectedSkins[charId] = skinId;
        this.saveUnlockedSkins();
        this.saveSelectedSkins();
        this.player.setSkin(skinId);
        this.saveWalletPans(this.walletPans);
        this.sounds.playExtraLife();
        this.updateStartRunnerPreview();
        this.showShopFeedback(`🎉 Skin ${skinConfig.name} comprada por ${skinConfig.cost} 🍳 e equipada!`, '#facc15');
      } else {
        const faltam = skinConfig.cost - this.walletPans;
        this.sounds.playLifeLost();
        this.showShopFeedback(`Faltam ${faltam} 🍳 frigideiras para comprar a Skin ${skinConfig.name}!`, '#f87171');
      }
    }

    renderSkinShop() {
      if (!this.skinGrid) return;
      this.skinGrid.innerHTML = '';

      const charId = this.selectedCharacter;
      const charConfig = this.getCharacterConfig(charId);
      const currentSkin = this.getSelectedSkinFor(charId);

      if (this.skinCharTitle) {
        this.skinCharTitle.innerHTML = `Skins de <strong>${charConfig.name}</strong> (Pasta <code>assets/personagens/${charId}/skin/</code> — 50 🍳 cada):`;
      }

      CHARACTER_SKINS.forEach((skin) => {
        const unlocked = this.isSkinUnlocked(charId, skin.id);
        const selected = currentSkin === skin.id;
        const canAfford = !unlocked && this.walletPans >= skin.cost;

        const card = document.createElement('div');
        card.className = `skin-card ${unlocked ? 'unlocked' : 'locked'} ${selected ? 'selected' : ''} ${canAfford ? 'can-afford' : ''}`;
        card.dataset.skinId = skin.id;

        const wrap = document.createElement('div');
        wrap.className = 'skin-thumb-wrap';

        const img = document.createElement('img');
        img.className = 'skin-card-thumb';
        if (skin.id === 'default') {
          img.src = charConfig.idlePath;
        } else {
          img.src = `assets/personagens/${charId}/skin/${skin.id}.png`;
        }
        img.alt = skin.name;

        const dot = document.createElement('span');
        dot.className = 'skin-color-dot';
        dot.style.backgroundColor = skin.color;

        wrap.appendChild(img);
        wrap.appendChild(dot);

        const nameEl = document.createElement('span');
        nameEl.className = 'skin-card-name';
        nameEl.textContent = skin.name;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'char-card-btn';
        if (selected) {
          btn.textContent = '✓ ATIVA';
        } else if (unlocked) {
          btn.textContent = 'USAR';
        } else {
          btn.textContent = `🔒 ${skin.cost} 🍳`;
        }

        card.appendChild(wrap);
        card.appendChild(nameEl);
        card.appendChild(btn);

        card.addEventListener('click', (e) => {
          e.stopPropagation();
          this.handleSkinClick(skin.id);
        });

        this.skinGrid.appendChild(card);
      });
    }

    /* ========================================================================
       SISTEMA DE NÍVEIS E EVOLUÇÃO (5 NÍVEIS POR HABILIDADE: CORAÇÃO, DURAÇÃO 7s/NV, SORTE)
       ======================================================================== */
    loadCharSkillLevels() {
      const defaults = {};
      CHARACTERS.forEach((c) => {
        defaults[c.id] = { coracao: 0, duracao: 1, sorte: 0 };
      });
      try {
        const saved = localStorage.getItem(STORAGE_KEYS.CHAR_SKILL_LEVELS);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && typeof parsed === 'object') {
            CHARACTERS.forEach((c) => {
              if (parsed[c.id] && typeof parsed[c.id] === 'object') {
                defaults[c.id] = {
                  coracao: Math.max(0, Math.min(MAX_SKILL_LEVEL, parseInt(parsed[c.id].coracao, 10) || 0)),
                  duracao: Math.max(1, Math.min(MAX_SKILL_LEVEL, parseInt(parsed[c.id].duracao, 10) || 1)),
                  sorte: Math.max(0, Math.min(MAX_SKILL_LEVEL, parseInt(parsed[c.id].sorte, 10) || 0))
                };
              }
            });
          }
        }
      } catch (e) {}
      return defaults;
    }

    saveCharSkillLevels() {
      try {
        localStorage.setItem(STORAGE_KEYS.CHAR_SKILL_LEVELS, JSON.stringify(this.charSkillLevels));
      } catch (e) {}
      this.saveCurrentAccountProgress();
    }

    getSkillLevel(charId, skillId) {
      const charSkills = (this.charSkillLevels && this.charSkillLevels[charId]) || { coracao: 0, duracao: 1, sorte: 0 };
      return charSkills[skillId] !== undefined ? charSkills[skillId] : 0;
    }

    getSkillUpgradeCost(currentLevel) {
      return (currentLevel + 1) * SKILL_UPGRADE_COST_BASE;
    }

    /**
     * Retorna a duração dos coletáveis em milissegundos para o personagem atual:
     * Cada nível da habilidade 'duracao' concede 7 segundos (7.000 ms) de efeito!
     */
    getCollectableDurationMs(charId = this.selectedCharacter) {
      const lvl = Math.max(1, this.getSkillLevel(charId, 'duracao'));
      return lvl * 7000;
    }

    upgradeCharacterSkill(skillId, charId = this.selectedCharacter) {
      this.sounds.init();
      if (!this.charSkillLevels[charId]) {
        this.charSkillLevels[charId] = { coracao: 0, duracao: 1, sorte: 0 };
      }

      const currentLvl = this.getSkillLevel(charId, skillId);
      if (currentLvl >= MAX_SKILL_LEVEL) {
        this.showShopFeedback('Esta habilidade já está no Nível Máximo (5/5)!', '#4ade80');
        return false;
      }

      const cost = this.getSkillUpgradeCost(currentLvl);
      if (this.walletPans < cost) {
        const faltam = cost - this.walletPans;
        this.sounds.playLifeLost();
        this.showShopFeedback(`Faltam ${faltam} 🍳 frigideiras para evoluir para o Nível ${currentLvl + 1}!`, '#f87171');
        return false;
      }

      this.walletPans -= cost;
      this.charSkillLevels[charId][skillId] = currentLvl + 1;
      this.saveCharSkillLevels();
      this.saveWalletPans(this.walletPans);
      this.sounds.playExtraLife();

      const skillDef = SKILL_DEFINITIONS.find((s) => s.id === skillId);
      this.showShopFeedback(
        `⬆️ ${skillDef ? skillDef.name : skillId} evoluído para o Nível ${currentLvl + 1}/${MAX_SKILL_LEVEL}!`,
        '#4ade80'
      );
      return true;
    }

    renderSkillsPanel() {
      if (!this.skillsGrid) return;
      this.skillsGrid.innerHTML = '';

      const charId = this.selectedCharacter;
      const charConfig = this.getCharacterConfig(charId);

      SKILL_DEFINITIONS.forEach((skill) => {
        const lvl = this.getSkillLevel(charId, skill.id);
        const isMax = lvl >= MAX_SKILL_LEVEL;
        const cost = this.getSkillUpgradeCost(lvl);

        const card = document.createElement('div');
        card.className = 'skill-card';

        const header = document.createElement('div');
        header.className = 'skill-card-header';
        header.textContent = `${skill.name} (Nv. ${lvl}/${MAX_SKILL_LEVEL})`;

        const desc = document.createElement('div');
        desc.className = 'skill-card-desc';
        desc.textContent = `${skill.shortDesc} • Atual: ${skill.getEffectText(lvl)}`;

        const bars = document.createElement('div');
        bars.className = 'skill-bars';
        for (let i = 1; i <= MAX_SKILL_LEVEL; i++) {
          const seg = document.createElement('span');
          seg.className = `skill-bar-seg ${i <= lvl ? 'filled' : ''}`;
          bars.appendChild(seg);
        }

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `skill-upgrade-btn ${isMax ? 'maxed' : ''}`;
        btn.dataset.skillId = skill.id;
        if (isMax) {
          btn.textContent = `✓ NÍVEL MÁXIMO (5/5)`;
        } else {
          btn.textContent = `⬆️ EVOLUIR ${charConfig.name.toUpperCase()} (${cost} 🍳)`;
        }

        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.upgradeCharacterSkill(skill.id, charId);
        });

        card.appendChild(header);
        card.appendChild(desc);
        card.appendChild(bars);
        card.appendChild(btn);

        this.skillsGrid.appendChild(card);
      });
    }

    switchMenuTab(tabId) {
      const tabs = ['tab-chars', 'tab-skins', 'tab-skills', 'tab-score'];
      tabs.forEach((id) => {
        const panel = document.getElementById(id);
        if (panel) {
          if (id === tabId) {
            panel.classList.remove('hidden');
            panel.classList.add('active');
          } else {
            panel.classList.add('hidden');
            panel.classList.remove('active');
          }
        }
      });

      if (this.menuTabsContainer) {
        const btns = this.menuTabsContainer.querySelectorAll('.menu-tab-btn');
        btns.forEach((b) => {
          if (b.dataset.tab === tabId) {
            b.classList.add('active');
          } else {
            b.classList.remove('active');
          }
        });
      }

      if (tabId === 'tab-score') {
        this.renderScoreboard();
      }
    }

    getCharacterConfig(charId) {
      return CHARACTERS.find((c) => c.id === charId) || CHARACTERS[0];
    }

    handleCharacterCardClick(charId) {
      this.sounds.init();
      this.sounds.playMenuMusic();
      const charConfig = this.getCharacterConfig(charId);
      const isUnlocked = this.unlockedCharacters.includes(charId);

      if (isUnlocked) {
        this.saveSelectedCharacter(charId);
        this.sounds.playCollect('normal');
        this.showShopFeedback(`${charConfig.name} selecionado(a)!`, '#4ade80');
        return;
      }

      if (this.walletPans >= charConfig.cost) {
        this.walletPans -= charConfig.cost;
        this.unlockedCharacters.push(charId);
        this.saveUnlockedCharacters();
        this.saveWalletPans(this.walletPans);
        this.saveSelectedCharacter(charId);
        this.sounds.playExtraLife();
        this.showShopFeedback(`🎉 ${charConfig.name} desbloqueado(a) e equipado(a)!`, '#facc15');
      } else {
        const faltam = charConfig.cost - this.walletPans;
        this.sounds.playLifeLost();
        this.showShopFeedback(`Faltam ${faltam} 🍳 frigideiras para liberar ${charConfig.name}!`, '#f87171');
      }
    }

    showShopFeedback(msg, color = '#facc15') {
      if (!this.shopFeedback) return;
      this.shopFeedback.textContent = msg;
      this.shopFeedback.style.color = color;
    }

    getCharacterPreviewSrc(charId, frameNum = 1) {
      const charConfig = this.getCharacterConfig(charId);
      const skinId = this.getSelectedSkinFor(charId);
      if (skinId && skinId !== 'default') {
        return (frameNum > 0 || frameNum === true)
          ? `assets/personagens/${charId}/skin/${skinId}_correndo.png`
          : `assets/personagens/${charId}/skin/${skinId}.png`;
      }
      if (typeof frameNum === 'number' && frameNum >= 1 && frameNum <= 6) {
        return `assets/personagens/${charId}/frames/frame_${frameNum}.png`;
      }
      if (frameNum === true) {
        return `assets/personagens/${charId}/frames/frame_1.png`;
      }
      return charConfig.idlePath;
    }

    renderCharacterShop() {
      if (!this.characterGrid) return;
      this.characterGrid.innerHTML = '';

      CHARACTERS.forEach((char) => {
        const isUnlocked = this.unlockedCharacters.includes(char.id);
        const isSelected = this.selectedCharacter === char.id;
        const canAfford = !isUnlocked && this.walletPans >= char.cost;

        const card = document.createElement('div');
        card.className = `char-card ${isUnlocked ? 'unlocked' : 'locked'} ${isSelected ? 'selected' : ''} ${canAfford ? 'can-afford' : ''}`;
        card.dataset.charId = char.id;

        const img = document.createElement('img');
        img.src = this.getCharacterPreviewSrc(char.id, false);
        img.alt = char.name;
        img.className = 'char-card-thumb';

        const nameSpan = document.createElement('span');
        nameSpan.className = 'char-card-name';
        nameSpan.textContent = char.name;

        const lvlSpan = document.createElement('span');
        lvlSpan.className = 'char-card-lvl';
        const cLvl = this.getSkillLevel(char.id, 'coracao');
        const dLvl = this.getSkillLevel(char.id, 'duracao');
        const sLvl = this.getSkillLevel(char.id, 'sorte');
        lvlSpan.textContent = `❤️${cLvl} ⏱️${dLvl} 🍀${sLvl}`;

        const actionBtn = document.createElement('button');
        actionBtn.type = 'button';
        actionBtn.className = 'char-card-btn';

        if (isSelected) {
          actionBtn.textContent = '✓ USANDO';
        } else if (isUnlocked) {
          actionBtn.textContent = 'SELECIONAR';
        } else {
          actionBtn.textContent = `🔒 ${char.cost} 🍳`;
        }

        card.appendChild(img);
        card.appendChild(nameSpan);
        card.appendChild(lvlSpan);
        card.appendChild(actionBtn);

        card.addEventListener('click', (e) => {
          e.stopPropagation();
          this.handleCharacterCardClick(char.id);
        });

        this.characterGrid.appendChild(card);
      });
    }

    updateStartRunnerPreview() {
      const charConfig = this.getCharacterConfig(this.selectedCharacter);
      if (this.startRunnerName) {
        this.startRunnerName.textContent = charConfig.name;
      }
      if (this.startRunnerImg) {
        const frame = (typeof this.startMenuFrame === 'number' && this.startMenuFrame >= 1 && this.startMenuFrame <= 6)
          ? this.startMenuFrame
          : 1;
        this.startRunnerImg.src = this.getCharacterPreviewSrc(this.selectedCharacter, frame);
      }
      if (this.gameOverCharImg) {
        this.gameOverCharImg.src = this.getCharacterPreviewSrc(this.selectedCharacter, 1);
      }
    }

    
        /* ========================================================================
       SISTEMA DE MODAIS: FASES, MULTIPLAYER, CONTROLES E GERENCIADOR DE SAVES
       ======================================================================== */
    /* ========================================================================
       SISTEMA DE EVENTOS, CLIQUES E CONTROLES (ESTILO MEGA MAN X)
       ======================================================================== */
    bindEvents() {
      // 1. Conexão dos 6 Botões do Menu Principal
      if (this.btnMenuPlay) {
        this.btnMenuPlay.addEventListener('click', (e) => {
          e.stopPropagation();
          this.sounds.init();
          this.sounds.playCollect('normal');
          this.setMultiplayerEnabled(false);
          this.startGame(false);
        });
      }

      if (this.btnMenuPhases) {
        this.btnMenuPhases.addEventListener('click', (e) => {
          e.stopPropagation();
          this.sounds.init();
          this.sounds.playCollect('normal');
          this.openPhaseSelectModal();
        });
      }

      if (this.btnMenuMultiplayer) {
        this.btnMenuMultiplayer.addEventListener('click', (e) => {
          e.stopPropagation();
          this.sounds.init();
          this.sounds.playCollect('normal');
          this.openMultiplayerModal();
        });
      }

      if (this.btnMenuControls) {
        this.btnMenuControls.addEventListener('click', (e) => {
          e.stopPropagation();
          this.sounds.init();
          this.sounds.playCollect('normal');
          this.openControlsModal();
        });
      }

      if (this.btnMenuSaves) {
        this.btnMenuSaves.addEventListener('click', (e) => {
          e.stopPropagation();
          this.sounds.init();
          this.sounds.playCollect('normal');
          this.openSavesModal();
        });
      }

      const btnSavesTop = document.getElementById('btn-open-saves-top');
      if (btnSavesTop) {
        btnSavesTop.addEventListener('click', (e) => {
          e.stopPropagation();
          this.sounds.init();
          this.sounds.playCollect('normal');
          this.openSavesModal();
        });
      }

      if (this.btnStartFullscreen) {
        this.btnStartFullscreen.addEventListener('click', (e) => {
          e.stopPropagation();
          this.toggleFullscreen();
        });
      }

      // 2. Abas do Menu Principal (Hunters, Upgrades, Hall of Fame)
      const tabBtns = document.querySelectorAll('.menu-tab-btn');
      tabBtns.forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.sounds.init();
          this.sounds.playCollect('normal');
          const tabId = btn.dataset.tab;
          if (tabId) {
            this.switchMenuTab(tabId);
          }
        });
      });

      if (this.btnSyncScoreNow) {
        this.btnSyncScoreNow.addEventListener('click', (e) => {
          e.stopPropagation();
          this.sounds.init();
          this.sounds.playCollect('normal');
          this.renderScoreboard();
        });
      }

      // 3. Modais - Fechamento e Ações
      if (this.btnCloseModalPhases) {
        this.btnCloseModalPhases.addEventListener('click', (e) => {
          e.stopPropagation();
          this.closePhaseSelectModal();
        });
      }

      if (this.btnCloseModalChar) {
        this.btnCloseModalChar.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.modalCharSelect) {
            this.modalCharSelect.classList.add('hidden');
            this.modalCharSelect.setAttribute('aria-hidden', 'true');
          }
        });
      }

      if (this.btnConfirmCharStart) {
        this.btnConfirmCharStart.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.modalCharSelect) {
            this.modalCharSelect.classList.add('hidden');
            this.modalCharSelect.setAttribute('aria-hidden', 'true');
          }
          this.startGame();
        });
      }

      if (this.btnCloseModalMp) {
        this.btnCloseModalMp.addEventListener('click', (e) => {
          e.stopPropagation();
          this.closeMultiplayerModal();
        });
      }

      if (this.btnStartMultiplayerMatch) {
        this.btnStartMultiplayerMatch.addEventListener('click', (e) => {
          e.stopPropagation();
          this.startMultiplayerMatch();
        });
      }

      if (this.btnCloseModalControls) {
        this.btnCloseModalControls.addEventListener('click', (e) => {
          e.stopPropagation();
          this.closeControlsModal();
        });
      }

      if (this.btnSaveControls) {
        this.btnSaveControls.addEventListener('click', (e) => {
          e.stopPropagation();
          this.closeControlsModal();
        });
      }

      if (this.btnRestoreDefaultControls) {
        this.btnRestoreDefaultControls.addEventListener('click', (e) => {
          e.stopPropagation();
          this.controlsManager.restoreDefaults();
          this.renderControlsUI();
        });
      }

      if (this.btnCloseModalSaves) {
        this.btnCloseModalSaves.addEventListener('click', (e) => {
          e.stopPropagation();
          this.closeSavesModal();
        });
      }

      if (this.btnCreateNewSave) {
        this.btnCreateNewSave.addEventListener('click', (e) => {
          e.stopPropagation();
          this.handleCreateNewSave();
        });
      }

      if (this.inputNewSaveName) {
        this.inputNewSaveName.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            this.handleCreateNewSave();
          }
        });
      }

      // Clique nos backdrops dos modais para fechar
      document.querySelectorAll('.game-modal').forEach((modal) => {
        modal.addEventListener('click', (e) => {
          if (e.target === modal || e.target.classList.contains('modal-backdrop')) {
            modal.classList.add('hidden');
            modal.setAttribute('aria-hidden', 'true');
          }
        });
      });

      // 3. Telas do Jogo (Pause, Parabéns, Game Over, HUD)
      if (this.btnNextPhase) {
        this.btnNextPhase.addEventListener('click', (e) => {
          e.stopPropagation();
          this.advanceToNextPhase();
        });
      }

      if (this.btnResume) {
        this.btnResume.addEventListener('click', (e) => {
          e.stopPropagation();
          this.resumeGame();
        });
      }

      if (this.btnPauseMenu) {
        this.btnPauseMenu.addEventListener('click', (e) => {
          e.stopPropagation();
          this.goToMainMenu();
        });
      }

      if (this.btnPauseToggle) {
        this.btnPauseToggle.addEventListener('click', (e) => {
          e.stopPropagation();
          this.togglePause();
        });
      }

      if (this.btnSoundToggle) {
        this.btnSoundToggle.addEventListener('click', (e) => {
          e.stopPropagation();
          this.sounds.init();
          const isMuted = this.sounds.toggleMute();
          this.btnSoundToggle.textContent = isMuted ? '🔇' : '🔊';
        });
      }

      if (this.btnFullscreenToggle) {
        this.btnFullscreenToggle.addEventListener('click', (e) => {
          e.stopPropagation();
          this.toggleFullscreen();
        });
      }

      if (this.btnRestart) {
        this.btnRestart.addEventListener('click', (e) => {
          e.stopPropagation();
          this.restartGame();
        });
      }

      if (this.btnContinue) {
        this.btnContinue.addEventListener('click', (e) => {
          e.stopPropagation();
          this.useContinue();
        });
      }

      if (this.btnMenu) {
        this.btnMenu.addEventListener('click', (e) => {
          e.stopPropagation();
          this.goToMainMenu();
        });
      }

      // Diálogos de início e confronto do Chefe
      if (this.introDialogueBox) {
        this.introDialogueBox.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.state === GAME_STATES.INTRO) {
            this.startIntroRunOut();
          } else if (this.bossStandoff) {
            if (this.bossStandoffCooldown > 0) return;
            this.startBossFightFromStandoff();
          }
        });
      }

      if (this.btnIntroGo) {
        this.btnIntroGo.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.state === GAME_STATES.INTRO) {
            this.startIntroRunOut();
          } else if (this.bossStandoff) {
            if (this.bossStandoffCooldown > 0) return;
            this.startBossFightFromStandoff();
          }
        });
      }

      // Controles Touch Mobile
      if (this.btnMoveLeft) {
        this.btnMoveLeft.addEventListener('pointerdown', (e) => {
          e.stopPropagation();
          if (this.bossStandoff && this.bossStandoffCooldown <= 0) {
            this.startBossFightFromStandoff();
          }
          this.player.moveLeftPressed = true;
        });
        this.btnMoveLeft.addEventListener('pointerup', (e) => {
          e.stopPropagation();
          this.player.moveLeftPressed = false;
        });
        this.btnMoveLeft.addEventListener('pointerleave', () => {
          this.player.moveLeftPressed = false;
        });
      }

      if (this.btnMoveRight) {
        this.btnMoveRight.addEventListener('pointerdown', (e) => {
          e.stopPropagation();
          if (this.bossStandoff && this.bossStandoffCooldown <= 0) {
            this.startBossFightFromStandoff();
          }
          this.player.moveRightPressed = true;
        });
        this.btnMoveRight.addEventListener('pointerup', (e) => {
          e.stopPropagation();
          this.player.moveRightPressed = false;
        });
        this.btnMoveRight.addEventListener('pointerleave', () => {
          this.player.moveRightPressed = false;
        });
      }

      if (this.btnThrowBlue) {
        this.btnThrowBlue.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.bossStandoff && this.bossStandoffCooldown <= 0) {
            this.startBossFightFromStandoff();
          }
          this.throwBluePan();
        });
      }

      // Música no menu
      if (this.screenStart) {
        this.screenStart.addEventListener('pointerdown', () => {
          if (this.state === GAME_STATES.START) {
            this.sounds.init();
            this.sounds.playMenuMusic();
          }
        });
      }

      // Clique na tela do Canvas durante o jogo (Pulo ou avançar intro)
      this.container.addEventListener('pointerdown', (e) => {
        if (
          e.target.closest('button') ||
          e.target.closest('.game-modal') ||
          (this.screenStart && !this.screenStart.classList.contains('hidden')) ||
          (this.screenPause && !this.screenPause.classList.contains('hidden')) ||
          (this.screenPhaseClear && !this.screenPhaseClear.classList.contains('hidden')) ||
          (this.screenGameOver && !this.screenGameOver.classList.contains('hidden'))
        ) {
          return;
        }

        this.sounds.init();
        if (this.state === GAME_STATES.INTRO) {
          this.startIntroRunOut();
        } else if (this.state === GAME_STATES.PLAYING) {
          if (this.bossStandoff) {
            if (this.bossStandoffCooldown > 0) return;
            this.startBossFightFromStandoff();
            this.player.startJump();
            return;
          }
          this.player.startJump();
        }
      });

      window.addEventListener('pointerup', () => {
        if (this.state === GAME_STATES.PLAYING) {
          this.player.endJump();
        }
      });

      // 4. Teclado Global: P1, P2, Remapeamento e Atalhos
      window.addEventListener('keydown', (e) => {
        // Remapeamento interativo de teclas no modal de controles
        if (this.activeListeningKey) {
          e.preventDefault();
          e.stopPropagation();
          const { player, action } = this.activeListeningKey;
          this.controlsManager.setKey(player, action, e.code);
          this.activeListeningKey = null;
          this.renderControlsUI();
          return;
        }

        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Spacebar', ' '].includes(e.code) ||
            [' ', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
          if (this.state === GAME_STATES.PLAYING || this.state === GAME_STATES.INTRO) {
            e.preventDefault();
          }
        }

        // Captura códigos secretos de desenvolvedor (0-9 tanto teclado principal quanto numérico)
        const isNumKey = /^[0-9]$/.test(e.key) || (e.code && /^Numpad[0-9]$/.test(e.code));
        const activeTag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
        const isTypingField = ['input', 'textarea'].includes(activeTag);
        if (isNumKey && !isTypingField) {
          const digit = /^[0-9]$/.test(e.key) ? e.key : e.code.replace('Numpad', '');
          this.handleSecretCodeInput(digit);
        }

        // Atalhos de Sistema: P / ESC (Pause), F (Fullscreen)
        if (e.code === 'KeyP' || e.key === 'p' || e.key === 'P' || e.code === 'Escape' || e.key === 'Escape') {
          if (this.state === GAME_STATES.PLAYING || this.state === GAME_STATES.PAUSED) {
            this.togglePause();
            return;
          }
        }

        if (e.code === 'KeyF' || e.key === 'f' || e.key === 'F') {
          this.toggleFullscreen();
          return;
        }

        // Enter para atalhos universais
        if (e.code === 'Enter' || e.key === 'Enter') {
          if (this.state === GAME_STATES.START) {
            this.startGame();
            return;
          } else if (this.state === GAME_STATES.INTRO) {
            this.startIntroRunOut();
            return;
          } else if (this.state === GAME_STATES.PHASE_CLEAR) {
            this.advanceToNextPhase();
            return;
          } else if (this.state === GAME_STATES.GAME_OVER) {
            if (this.continues > 0) this.useContinue();
            else this.restartGame();
            return;
          } else if (this.state === GAME_STATES.PAUSED) {
            this.resumeGame();
            return;
          }
        }

        // Confronto do Chefe: qualquer tecla/botão dá início à luta!
        if (this.bossStandoff) {
          if (e.repeat) return;
          if (this.bossStandoffCooldown > 0) return;
          this.startBossFightFromStandoff();
        }

        // Controles de P1 e P2 via ControlsManager
        const p1 = (this.controlsManager && this.controlsManager.getControls('p1')) || { left: 'ArrowLeft', right: 'ArrowRight', jump: 'Space', throw: 'KeyX' };
        const p2 = (this.controlsManager && this.controlsManager.getControls('p2')) || { left: 'KeyA', right: 'KeyD', jump: 'KeyW', throw: 'KeyF' };

        // Player 1 (ativo se estiver vivo ou em modo solo)
        if (this.lives > 0 || !this.multiplayerEnabled) {
          if (e.code === p1.jump || e.code === 'Space' || e.code === 'ArrowUp') {
            this.sounds.init();
            if (this.state === GAME_STATES.PLAYING) {
              this.player.startJump();
            } else if (this.state === GAME_STATES.INTRO) {
              this.startIntroRunOut();
            }
          }
          if (e.code === p1.left) {
            this.player.moveLeftPressed = true;
          }
          if (e.code === p1.right) {
            this.player.moveRightPressed = true;
          }
          if ((e.code === p1.throw || e.code === 'KeyX' || e.code === 'KeyZ') && !e.repeat) {
            if (this.state === GAME_STATES.PLAYING) {
              this.throwBluePan(this.player);
            }
          }
        }

        // Player 2 (Multiplayer - ativo exclusivamente quando multiplayerEnabled for true e p2Lives > 0)
        if (this.multiplayerEnabled && this.player2 && this.p2Lives > 0) {
          if (e.code === p2.jump) {
            if (this.state === GAME_STATES.PLAYING) {
              this.player2.startJump();
            }
          }
          if (e.code === p2.left) {
            this.player2.moveLeftPressed = true;
          }
          if (e.code === p2.right) {
            this.player2.moveRightPressed = true;
          }
          if (e.code === p2.throw && !e.repeat) {
            if (this.state === GAME_STATES.PLAYING) {
              this.throwBluePan(this.player2);
            }
          }
        }
      });

      window.addEventListener('keyup', (e) => {
        const p1 = (this.controlsManager && this.controlsManager.getControls('p1')) || { left: 'ArrowLeft', right: 'ArrowRight', jump: 'Space', throw: 'KeyX' };
        const p2 = (this.controlsManager && this.controlsManager.getControls('p2')) || { left: 'KeyA', right: 'KeyD', jump: 'KeyW', throw: 'KeyF' };

        if (e.code === p1.jump || e.code === 'Space' || e.code === 'ArrowUp') {
          this.player.endJump();
        }
        if (e.code === p1.left) {
          this.player.moveLeftPressed = false;
        }
        if (e.code === p1.right) {
          this.player.moveRightPressed = false;
        }

        if (this.multiplayerEnabled && this.player2) {
          if (e.code === p2.jump) {
            this.player2.endJump();
          }
          if (e.code === p2.left) {
            this.player2.moveLeftPressed = false;
          }
          if (e.code === p2.right) {
            this.player2.moveRightPressed = false;
          }
        }
      });

      document.addEventListener('fullscreenchange', () => {
        this.updateFullscreenButtonUI();
        this.updateIntroBubblePosition();
      });
      document.addEventListener('webkitfullscreenchange', () => {
        this.updateFullscreenButtonUI();
        this.updateIntroBubblePosition();
      });
    }

        openPhaseSelectModal() {
      if (!this.modalPhaseSelect) return;
      this.renderPhaseSelectCards();
      this.modalPhaseSelect.classList.remove('hidden');
      this.modalPhaseSelect.setAttribute('aria-hidden', 'false');
    }

    closePhaseSelectModal() {
      if (!this.modalPhaseSelect) return;
      this.modalPhaseSelect.classList.add('hidden');
      this.modalPhaseSelect.setAttribute('aria-hidden', 'true');
    }

    renderPhaseSelectCards() {
      if (!this.phaseCardsContainer) return;
      this.phaseCardsContainer.innerHTML = '';

      const activeSave = this.saveManager.getActiveSave();
      const highestPhase = activeSave ? (activeSave.highestUnlockedPhase || 1) : 1;
      const curChar = this.selectedCharacter || 'personagem01';

      for (let p = 1; p <= TOTAL_PHASES; p++) {
        const cityName = getPhaseCityName(p);
        const prefix = 'fase' + String(p).padStart(2, '0');
        const isUnlockedGlobal = p <= highestPhase;
        const canCharEnter = this.saveManager.canCharacterEnterPhase(curChar, p);
        const isCompleted = activeSave && activeSave.completedPhases && activeSave.completedPhases.includes(p);

        const card = document.createElement('div');
        card.className = 'phase-card ' + (canCharEnter ? 'unlocked' : 'locked');

        const thumbUrl = 'assets/fases/' + prefix + '/fundos/camada01.png';
        let badgeHtml = '';
        if (isCompleted) {
          badgeHtml = '<span class="phase-badge completed">COMPLETA</span>';
        } else if (canCharEnter) {
          badgeHtml = '<span class="phase-badge available">DISPONÍVEL</span>';
        } else {
          badgeHtml = '<span class="phase-badge locked">BLOQUEADA</span>';
        }

        let descText = canCharEnter
          ? 'Clique para iniciar nesta fase!'
          : (isUnlockedGlobal
              ? 'Conclua a fase anterior com este personagem!'
              : 'Avance no modo história para desbloquear.');

        card.innerHTML =
          '<div class="phase-thumb-wrap">' +
            '<img src="' + thumbUrl + '" alt="Fase ' + p + '" class="phase-thumb-img" onerror="this.style.display=\'none\'">' +
            badgeHtml +
          '</div>' +
          '<div class="phase-card-info">' +
            '<div class="phase-card-num">FASE ' + String(p).padStart(2, '0') + '</div>' +
            '<div class="phase-card-title">' + cityName + '</div>' +
            '<div class="phase-card-desc">' + descText + '</div>' +
          '</div>';

        if (canCharEnter) {
          card.style.cursor = 'pointer';
          card.addEventListener('click', () => {
            this.selectedStartingPhase = p;
            this.closePhaseSelectModal();
            this.startGame();
          });
        }

        this.phaseCardsContainer.appendChild(card);
      }
    }

    openMultiplayerModal() {
      if (!this.modalMultiplayerPrep) return;
      this.populateMultiplayerSelects();
      this.modalMultiplayerPrep.classList.remove('hidden');
      this.modalMultiplayerPrep.setAttribute('aria-hidden', 'false');
    }

    closeMultiplayerModal() {
      if (!this.modalMultiplayerPrep) return;
      this.modalMultiplayerPrep.classList.add('hidden');
      this.modalMultiplayerPrep.setAttribute('aria-hidden', 'true');
    }

    populateMultiplayerSelects() {
      const p1List = document.getElementById('mp-p1-char-list') || this.mpP1CharList;
      const p2List = document.getElementById('mp-p2-char-list') || this.mpP2CharList;
      const p1Img = document.getElementById('mp-p1-img');
      const p1Name = document.getElementById('mp-p1-name');
      const p2Img = document.getElementById('mp-p2-img');
      const p2Name = document.getElementById('mp-p2-name');

      if (!this.mpP1Char) this.mpP1Char = this.selectedCharacter || 'personagem01';
      if (!this.mpP2Char) this.mpP2Char = 'personagem02';

      const updateP1UI = () => {
        const c = this.getCharacterConfig(this.mpP1Char);
        if (p1Img) p1Img.src = c.idlePath;
        if (p1Name) p1Name.textContent = c.name;
        if (p1List) {
          p1List.querySelectorAll('.mp-char-mini-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.charId === this.mpP1Char);
          });
        }
      };

      const updateP2UI = () => {
        const c = this.getCharacterConfig(this.mpP2Char);
        if (p2Img) p2Img.src = c.idlePath;
        if (p2Name) p2Name.textContent = c.name;
        if (p2List) {
          p2List.querySelectorAll('.mp-char-mini-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.charId === this.mpP2Char);
          });
        }
      };

      if (p1List) {
        p1List.innerHTML = '';
        CHARACTERS.forEach(char => {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'mp-char-mini-btn ' + (char.id === this.mpP1Char ? 'active' : '');
          chip.dataset.charId = char.id;
          chip.textContent = char.name;
          chip.addEventListener('click', (e) => {
            e.stopPropagation();
            this.mpP1Char = char.id;
            updateP1UI();
          });
          p1List.appendChild(chip);
        });
      }

      if (p2List) {
        p2List.innerHTML = '';
        CHARACTERS.forEach(char => {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'mp-char-mini-btn ' + (char.id === this.mpP2Char ? 'active' : '');
          chip.dataset.charId = char.id;
          chip.textContent = char.name;
          chip.addEventListener('click', (e) => {
            e.stopPropagation();
            this.mpP2Char = char.id;
            updateP2UI();
          });
          p2List.appendChild(chip);
        });
      }

      updateP1UI();
      updateP2UI();
    }

    startMultiplayerMatch() {
      const p1Char = this.mpP1Char || (this.selectCharP1 && this.selectCharP1.value) || 'personagem01';
      const p2Char = this.mpP2Char || (this.selectCharP2 && this.selectCharP2.value) || 'personagem02';

      this.selectedCharacter = p1Char;
      this.player1.setCharacter(p1Char);
      this.player1.setSkin('default');
      this.player1.playerId = 'p1';
      this.player1.x = 60;

      this.player2.setCharacter(p2Char);
      this.player2.setSkin('default');
      this.player2.playerId = 'p2';
      this.player2.x = 130;

      // Ativação explícita do modo multiplayer
      this.setMultiplayerEnabled(true);
      this.closeMultiplayerModal();
      this.startGame(true);
    }

    openControlsModal() {
      if (!this.modalControlsConfig) return;
      this.renderControlsUI();
      this.modalControlsConfig.classList.remove('hidden');
      this.modalControlsConfig.setAttribute('aria-hidden', 'false');
    }

    closeControlsModal() {
      if (!this.modalControlsConfig) return;
      this.activeListeningKey = null;
      this.modalControlsConfig.classList.add('hidden');
      this.modalControlsConfig.setAttribute('aria-hidden', 'true');
    }

    renderControlsUI() {
      if (!this.modalControlsConfig) return;
      const bindBtns = this.modalControlsConfig.querySelectorAll('.btn-key-bind');
      const p1Controls = this.controlsManager.getControls('p1');
      const p2Controls = this.controlsManager.getControls('p2');

      bindBtns.forEach((btn) => {
        const player = btn.dataset.player;
        const action = btn.dataset.action;
        const code = (player === 'p1') ? p1Controls[action] : p2Controls[action];
        btn.textContent = this.controlsManager.getKeyLabel(code);
        btn.classList.remove('listening');

        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);

        newBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.listenForKeyBind(player, action, newBtn);
        });
      });
    }

    listenForKeyBind(player, action, btnElement) {
      if (this.activeListeningKey) {
        this.renderControlsUI();
      }
      this.activeListeningKey = { player: player, action: action, element: btnElement };
      btnElement.textContent = 'Pressione uma tecla...';
      btnElement.classList.add('listening');
    }

    openSavesModal() {
      if (!this.modalSaveManager) return;
      this.renderSavesList();
      this.modalSaveManager.classList.remove('hidden');
      this.modalSaveManager.setAttribute('aria-hidden', 'false');
    }

    closeSavesModal() {
      if (!this.modalSaveManager) return;
      this.modalSaveManager.classList.add('hidden');
      this.modalSaveManager.setAttribute('aria-hidden', 'true');
    }

    updateActiveSaveBadge() {
      const active = this.saveManager ? this.saveManager.getActiveSave() : null;
      const badge = document.getElementById('save-current-name') || this.saveCurrentNameBadge;
      if (badge && active) {
        badge.textContent = active.name;
      }
    }

    renderSavesList() {
      if (!this.savesListContainer) {
        this.savesListContainer = document.getElementById('saves-list') || document.getElementById('saves-list-container');
      }
      if (!this.savesListContainer) return;
      this.savesListContainer.innerHTML = '';

      const saves = this.saveManager.getAllSaves();
      const active = this.saveManager.getActiveSave();

      if (saves.length === 0) {
        this.savesListContainer.innerHTML = '<div style="color:#94a3b8;font-size:0.75rem;padding:8px;text-align:center;">Nenhum save encontrado. Crie um acima!</div>';
        return;
      }

      saves.forEach((s) => {
        const isActive = active && (active.id === s.id);
        const card = document.createElement('div');
        card.className = 'save-card ' + (isActive ? 'active-save' : '');

        const formattedDate = new Date(s.updatedAt).toLocaleDateString('pt-BR', {
          day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
        });

        card.innerHTML =
          '<div class="save-card-info">' +
            '<div class="save-card-name">' + s.name + (isActive ? ' <span class="save-badge-active" style="background:#22c55e;color:#0f172a;font-size:0.6rem;padding:1px 5px;border-radius:4px;font-weight:900;margin-left:4px;">ATIVO</span>' : '') + '</div>' +
            '<div class="save-card-meta">' +
              '<span>Fase Máxima: <strong>' + (s.highestUnlockedPhase || 1) + '</strong></span> • ' +
              '<span>Moedas: <strong>' + (s.coins || 0) + '</strong></span> • ' +
              '<span>Data: ' + formattedDate + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="save-card-actions">' +
            (!isActive ? '<button type="button" class="btn-save-action btn-save-load" data-id="' + s.id + '">Carregar</button>' : '') +
            '<button type="button" class="btn-save-action btn-save-delete" data-id="' + s.id + '">Excluir</button>' +
          '</div>';

        const btnLoad = card.querySelector('.btn-save-load');
        if (btnLoad) {
          btnLoad.addEventListener('click', (e) => {
            e.stopPropagation();
            this.handleLoadSave(s.id);
          });
        }

        const btnDelete = card.querySelector('.btn-save-delete');
        if (btnDelete) {
          btnDelete.addEventListener('click', (e) => {
            e.stopPropagation();
            this.handleDeleteSave(s.id);
          });
        }

        this.savesListContainer.appendChild(card);
      });
    }

    handleCreateNewSave() {
      const name = (this.inputNewSaveName && this.inputNewSaveName.value) || '';
      const created = this.saveManager.createSave(name);
      if (this.inputNewSaveName) this.inputNewSaveName.value = '';
      this.controlsManager.loadFromSave();
      this.updateActiveSaveBadge();
      this.renderSavesList();
      this.updateScoreDisplays();
      this.updateCollectableDisplays();
      this.renderCharacterShop();
      this.renderSkinShop();
      this.renderSkillsPanel();
    }

    handleLoadSave(id) {
      const loaded = this.saveManager.loadSave(id);
      if (loaded) {
        this.controlsManager.loadFromSave();
        this.highScore = loaded.record || 0;
        this.walletPans = loaded.coins || 0;
        this.selectedCharacter = loaded.selectedCharacter || 'personagem01';
        this.player.setCharacter(this.selectedCharacter);
        this.updateActiveSaveBadge();
        this.updateScoreDisplays();
        this.updateCollectableDisplays();
        this.renderSavesList();
        this.renderCharacterShop();
        this.renderSkinShop();
        this.renderSkillsPanel();
        this.updateStartRunnerPreview();
      }
    }

    handleDeleteSave(id) {
      if (confirm('Tem certeza de que deseja excluir este Save?')) {
        this.saveManager.deleteSave(id);
        this.controlsManager.loadFromSave();
        this.updateActiveSaveBadge();
        this.renderSavesList();
        this.updateScoreDisplays();
        this.updateCollectableDisplays();
      }
    }

  /* ========================================================================
       FLUXO DE PARTIDA, CENA ESTÁTICA INICIAL (iniciogame), PARABÉNS E GAME OVER
       ======================================================================== */
    startGame(isMultiplayerMode = false) {
      if (this.state === GAME_STATES.PLAYING || this.state === GAME_STATES.INTRO) return;

      this.setMultiplayerEnabled(Boolean(isMultiplayerMode));

      this.sounds.init();
      // Para a música exclusiva do Menu Inicial (musica_menu.mp3) e inicia a trilha da partida
      this.sounds.stopMenuMusic();
      this.sounds.playMusic();

      // Define a fase inicial (se foi escolhida via código secreto 190402..190410)
      const startPhase = (this.selectedStartingPhase && this.selectedStartingPhase >= 1 && this.selectedStartingPhase <= TOTAL_PHASES)
        ? this.selectedStartingPhase
        : 1;

      this.currentPhase = startPhase;
      this.score = (startPhase - 1) * POINTS_PER_PHASE;
      this.nextBossScore = startPhase * POINTS_PER_PHASE;
      this.speed = INITIAL_SPEED + (startPhase - 1) * 0.45;
      this.lastScoreMilestone = Math.floor(this.score / 100);
      this.isNewRecordAchieved = false;

      const coracaoLvl = this.getSkillLevel(this.selectedCharacter, 'coracao');
      const sorteLvl = this.getSkillLevel(this.selectedCharacter, 'sorte');

      this.continues = 0;
      this.collectedPans = 0;
      this.panPoints = 0;
      this.lastLifeThreshold = 0;
      this.lives = 3 + coracaoLvl;
      this.maxLives = 6 + coracaoLvl;
      this.invincible = false;
      this.invincibleTimer = 0;
      this.blinkTimer = 0;

      if (this.multiplayerEnabled && this.player2) {
        const coracaoLvlP2 = this.getSkillLevel(this.player2.charId, 'coracao');
        this.p2Lives = 3 + coracaoLvlP2;
        this.p2Invincible = false;
        this.p2InvincibleTimer = 0;
        this.player2.reset();
        this.player2.x = 130;
        this.player2.currentFrame = 0;
        this.player2.hasDoubleJump = false;
        this.player2.hasRedShield = false;
        this.player2.deactivateBluePan();
        this.updateP2LivesDisplay();
      } else {
        this.p2Lives = 0;
        this.p2Invincible = false;
        this.p2InvincibleTimer = 0;
        if (this.player2) {
          this.player2.reset();
          this.player2.x = -999;
        }
        this.updateP2LivesDisplay();
      }

      if (this.saveManager) {
        this.saveManager.recordParticipation(this.selectedCharacter, this.currentPhase);
        if (this.isMultiplayer && this.player2) {
          this.saveManager.recordParticipation(this.player2.charId, this.currentPhase);
        }
      }
      this.player.setCharacter(this.selectedCharacter);
      this.player.setSkin(this.getSelectedSkinFor(this.selectedCharacter));
      this.player.reset();
      this.player.x = PLAYER_CONFIG.defaultX;
      this.player.currentFrame = 0;
      this.player.hasDoubleJump = false;
      this.player.doubleJumpTimer = 0;
      this.player.hasRedShield = false;
      this.player.redShieldTimer = 0;
      this.player.deactivateBluePan();
      this.thrownBluePans = [];

      this.obstacles.reset(this.currentPhase);
      this.collectables.reset();
      this.collectables.setLuckLevel(sorteLvl);
      this.particles.reset();
      this.background.reset(this.currentPhase);
      this.boss.reset();
      this.background.setPhase(this.currentPhase);
      this.obstacles.setPhase(this.currentPhase);
      this.bossStandoff = false;
      this.bossStandoffCooldown = 0;
      this.autoPilotStandoffTimer = 0;
      this.bossStandoffCooldown = 0;

      if (this.phaseBanner) {
        this.phaseBanner.classList.add('hidden');
      }
      if (this.btnPauseToggle) {
        this.btnPauseToggle.textContent = '⏸️';
      }

      // Inicia a partida diretamente no gameplay ativo, sem congelamento na Fase 1
      this.state = GAME_STATES.PLAYING;
      this.introSubState = 'RUNNING';
      this.introRunTimer = 0;
      if (this.introDialogueBox) {
        this.introDialogueBox.classList.add('hidden');
        this.introDialogueBox.setAttribute('aria-hidden', 'true');
      }
      this.player.reset();
      if (this.multiplayerEnabled && this.player2) {
        this.player.x = 60;
        this.player2.reset();
        this.player2.x = 130;
        this.player.animator.setMoving(true);
        this.player2.animator.setMoving(true);
      } else {
        this.player.x = PLAYER_CONFIG.defaultX;
        this.player.animator.setMoving(true);
        if (this.player2) {
          this.player2.reset();
          this.player2.x = -999;
        }
      }
      this.lastTime = performance.now();
      this.showBanner(
        `FASE ${String(this.currentPhase).padStart(2, '0')} INICIADA!`,
        `🌍 ${getPhaseCityName(this.currentPhase).toUpperCase()}`
      );

      this.screenStart.classList.add('hidden');
      this.screenStart.setAttribute('aria-hidden', 'true');
      if (this.screenPause) {
        this.screenPause.classList.add('hidden');
        this.screenPause.setAttribute('aria-hidden', 'true');
      }
      if (this.screenPhaseClear) {
        this.screenPhaseClear.classList.add('hidden');
        this.screenPhaseClear.setAttribute('aria-hidden', 'true');
      }
      this.screenGameOver.classList.add('hidden');
      this.screenGameOver.setAttribute('aria-hidden', 'true');

      this.updateScoreDisplays();
      this.updateCollectableDisplays();
      this.updateLivesDisplay();
      this.updatePhaseDisplay();
      this.updatePowerBadges();
      this.updateLettersHud();
      this.updateContinuesHud();
      this.updateBossHud();
    }

    /**
     * Posiciona o balão de fala estilo mangá exatamente nivelado a partir do canto direito superior
     * do personagem (tanto em janela normal quanto em Tela Cheia com object-fit: contain).
     */
    updateIntroBubblePosition() {
      if (!this.introDialogueBox || !this.container) return;
      const rect = this.container.getBoundingClientRect();
      const cw = rect.width;
      const ch = rect.height;
      if (cw <= 0 || ch <= 0) return;

      // Calcula a área real renderizada do Canvas 900x400 dentro do .game-container (considerando barras em Tela Cheia)
      const scale = Math.min(cw / CANVAS_WIDTH, ch / CANVAS_HEIGHT);
      const renderedW = CANVAS_WIDTH * scale;
      const renderedH = CANVAS_HEIGHT * scale;
      const offsetX = (cw - renderedW) / 2;
      const offsetY = (ch - renderedH) / 2;

      // Coordenada do canto direito superior do personagem no Canvas (900x400):
      // Na cena de introdução da Fase 01 (Rio de Janeiro), a imagem da personagem tem 3x o tamanho (174x180, topo em y=160)
      const isIntroPhase1 = (this.state === GAME_STATES.INTRO && this.currentPhase === 1);
      const introScale = isIntroPhase1 ? 3 : 1;
      const charDrawW = this.player.width * introScale;
      const charDrawH = this.player.height * introScale;
      const charTopY = GROUND_Y - charDrawH;

      const anchorCanvasX = this.player.x + charDrawW + 10;
      const anchorCanvasY = charTopY + 14;

      const leftPx = offsetX + (anchorCanvasX * scale);
      const bottomPx = ch - (offsetY + (anchorCanvasY * scale));

      this.introDialogueBox.style.left = `${leftPx.toFixed(1)}px`;
      this.introDialogueBox.style.bottom = `${bottomPx.toFixed(1)}px`;
      this.introDialogueBox.style.transformOrigin = 'left bottom';
      this.introDialogueBox.style.transform = `scale(${scale.toFixed(4)})`;
    }

    /**
     * Após o diálogo na tela estática (iniciogame), o personagem dispara correndo
     * e em seguida muda para o cenário da fase e começa o jogo!
     */
    startIntroRunOut() {
      if (this.state !== GAME_STATES.INTRO || this.introSubState === 'RUNNING_OUT') return;
      this.introSubState = 'RUNNING_OUT';
      this.introRunTimer = 0;
      this.sounds.init();
      this.sounds.playJump(1);

      if (this.introDialogueBox) {
        this.introDialogueBox.classList.add('hidden');
        this.introDialogueBox.setAttribute('aria-hidden', 'true');
      }
    }

    finishIntroAndPlay() {
      if (this.introDialogueBox) {
        this.introDialogueBox.classList.add('hidden');
        this.introDialogueBox.setAttribute('aria-hidden', 'true');
      }
      this.player.reset();
      this.player.animator.setMoving(true);
      if (this.multiplayerEnabled && this.player2) {
        this.player.x = 60;
        this.player2.reset();
        this.player2.x = 130;
        this.player2.animator.setMoving(true);
      } else {
        this.player.x = PLAYER_CONFIG.defaultX;
      }
      this.state = GAME_STATES.PLAYING;
      this.speed = INITIAL_SPEED + (this.currentPhase - 1) * 0.45;
      this.lastTime = performance.now();
      this.updatePowerBadges();
      this.showBanner(
        `FASE ${String(this.currentPhase).padStart(2, '0')} INICIADA!`,
        `🌍 ${getPhaseCityName(this.currentPhase).toUpperCase()}`
      );
    }

    restartGame() {
      this.startGame(this.multiplayerEnabled);
    }

    /**
     * Usa 1 Continue (ganho ao completar L-A-N-I-T-A) para continuar exatamente
     * da pontuação e fase onde parou, restaurando os corações do personagem!
     */
    useContinue() {
      if (this.continues <= 0) return;
      this.continues--;
      const coracaoLvl = this.getSkillLevel(this.selectedCharacter, 'coracao');
      this.lives = 3 + coracaoLvl;
      this.invincible = true;
      this.invincibleTimer = this.INVINCIBLE_DURATION;
      this.blinkTimer = 0;
      this.state = GAME_STATES.PLAYING;
      this.sounds.resumeMusic();
      this.lastTime = performance.now();

      this.obstacles.clearAll();
      this.boss.lasers = [];
      this.player.reset();

      this.screenGameOver.classList.add('hidden');
      this.screenGameOver.setAttribute('aria-hidden', 'true');

      this.updateLivesDisplay();
      this.updateContinuesHud();
      this.updatePowerBadges();
    }

    goToMainMenu() {
      this.state = GAME_STATES.START;

      // Desativação total obrigatória do multiplayer ao sair para o menu
      this.setMultiplayerEnabled(false);

      // Para a música da partida e volta a tocar exclusivamente musica_menu.mp3 no Menu Inicial
      this.sounds.stopMusic();
      this.sounds.playMenuMusic();

      this.player.reset();
      this.player.hasDoubleJump = false;
      this.player.doubleJumpTimer = 0;
      this.player.hasRedShield = false;
      this.player.redShieldTimer = 0;
      this.player.deactivateBluePan();
      this.obstacles.reset();
      this.collectables.reset();
      this.background.reset();
      this.boss.reset();
      this.bossStandoff = false;
      this.bossStandoffCooldown = 0;
      this.autoPilotStandoffTimer = 0;

      if (this.introDialogueBox) {
        this.introDialogueBox.classList.add('hidden');
        this.introDialogueBox.setAttribute('aria-hidden', 'true');
      }
      if (this.screenPause) {
        this.screenPause.classList.add('hidden');
        this.screenPause.setAttribute('aria-hidden', 'true');
      }
      if (this.screenPhaseClear) {
        this.screenPhaseClear.classList.add('hidden');
        this.screenPhaseClear.setAttribute('aria-hidden', 'true');
      }
      this.screenGameOver.classList.add('hidden');
      this.screenGameOver.setAttribute('aria-hidden', 'true');
      this.screenStart.classList.remove('hidden');
      this.screenStart.setAttribute('aria-hidden', 'false');

      this.renderCharacterShop();
      this.renderSkinShop();
      this.renderSkillsPanel();
      this.renderScoreboard();
      this.syncScoresWithDatabase(false);
      this.updateStartRunnerPreview();
      this.updateCollectableDisplays();
      this.updateScoreDisplays();
      this.updatePowerBadges();
      this.updateLettersHud();
      this.updateContinuesHud();
      this.updateBossHud();
    }

    triggerBossEncounter() {
      this.score = this.nextBossScore;
      this.obstacles.clearAll();
      this.thrownBluePans = [];

      // Ativa o impasse de confronto: personagem e chefe param na tela
      this.bossStandoff = true;
      this.bossStandoffCooldown = 350; // Proteção de 350ms contra teclas já mantidas pressionadas

      // Para a corrida e o deslocamento da tela
      this.savedFightSpeed = this.speed || (PHASE_BASE_SPEEDS[this.currentPhase] || 6);
      this.speed = 0;

      // Chefe aparece parado no canto direito (sem se mover e sem soltar laser)
      this.boss.active = true;
      this.boss.phase = this.currentPhase;
      this.boss.maxHp = BOSS_MAX_HP;
      this.boss.hp = this.boss.maxHp;
      this.boss.width = 110;
      this.boss.height = 96;
      this.boss.baseY = GROUND_Y - this.boss.height;
      this.boss.x = CANVAS_WIDTH - 180;
      this.boss.y = this.boss.baseY;
      this.boss.vx = 0;
      this.boss.vy = 0;
      this.boss.hurtTimer = 0;
      this.boss.patternTimer = 0;
      this.boss.attackCounter = 0;
      this.boss.lasers = [];
      this.boss.laserTimer = 0;

      // Personagem completamente parada no chão, à esquerda
      this.player.x = PLAYER_CONFIG.defaultX;
      this.player.y = GROUND_Y - this.player.height;
      this.player.prevY = this.player.y;
      this.player.vy = 0;
      this.player.isGrounded = true;
      this.player.currentFrame = 0;
      this.player.isHoldingJump = false;
      this.player.moveLeftPressed = false;
      this.player.moveRightPressed = false;

      this.updateBossHud();
      this.sounds.playPhaseUp();
      this.showBanner(
        `FINAL DE ${getPhaseCityName(this.currentPhase).toUpperCase()}!`,
        '👾 O CHEFE APARECEU! APERTE QUALQUER BOTÃO PARA LUTAR!'
      );

      // Balão de fala estilo mangá com uma das 10 frases aleatórias de confronto
      if (this.introDialogueText) {
        this.introDialogueText.textContent = `"${getRandomQuote(BOSS_STANDOFF_QUOTES)}"`;
      }
      if (this.introDialogueBox) {
        this.introDialogueBox.classList.remove('hidden');
        this.introDialogueBox.setAttribute('aria-hidden', 'false');
        this.updateIntroBubblePosition();
      }
    }

    /**
     * Quando o jogador aperta qualquer botão, tecla ou toca na tela, o confronto termina e a luta começa!
     */
    startBossFightFromStandoff() {
      if (!this.bossStandoff) return;
      this.bossStandoff = false;
      this.bossStandoffCooldown = 0;
      this.autoPilotStandoffTimer = 0;
      this.bossStandoffCooldown = 0;
      this.autoPilotStandoffTimer = 0;

      if (this.introDialogueBox) {
        this.introDialogueBox.classList.add('hidden');
        this.introDialogueBox.setAttribute('aria-hidden', 'true');
      }

      // Restaura a velocidade da corrida
      this.speed = this.savedFightSpeed || (INITIAL_SPEED + (this.currentPhase - 1) * 0.45);

      // Inicia a movimentação e ataques exclusivos do Chefe da fase atual
      this.boss.startBossFight(this.currentPhase);
      this.sounds.playJump(1);
    }

    /**
     * Chamado ao completar os 5.000 pontos da fase (com BOSS_ENABLED = false)
     */
    onPhaseCompleted() {
      this.bossStandoff = false;
      this.bossStandoffCooldown = 0;
      this.autoPilotStandoffTimer = 0;
      if (this.introDialogueBox) {
        this.introDialogueBox.classList.add('hidden');
        this.introDialogueBox.setAttribute('aria-hidden', 'true');
      }

      if (this.saveManager) {
        this.saveManager.completePhase(this.currentPhase);
        if (this.player) this.saveManager.recordParticipation(this.player.charId, this.currentPhase);
        if (this.multiplayerEnabled && this.player2) this.saveManager.recordParticipation(this.player2.charId, this.currentPhase);
      }
      this.state = GAME_STATES.PHASE_CLEAR;
      this.updateBossHud();
      this.sounds.playExtraLife();

      if (this.phaseClearSubtitle) {
        this.phaseClearSubtitle.textContent = `Você completou a fase de ${getPhaseCityName(this.currentPhase)} (Fase ${String(this.currentPhase).padStart(2, '0')}) com sucesso!`;
      }
      if (this.screenPhaseClear) {
        this.screenPhaseClear.classList.remove('hidden');
        this.screenPhaseClear.setAttribute('aria-hidden', 'false');
      }

      if (this.phaseClearAutoAdvanceTimer) {
        clearTimeout(this.phaseClearAutoAdvanceTimer);
      }
      this.phaseClearAutoAdvanceTimer = setTimeout(() => {
        if (this.state === GAME_STATES.PHASE_CLEAR) {
          this.advanceToNextPhase();
        }
      }, 2600);
    }

    /**
     * Ao derrotar o Chefe: exibe a tela entre fases com "Parabéns!!!" e botão "Próxima Fase"
     */
    onBossDefeated() {
      this.bossStandoff = false;
      this.bossStandoffCooldown = 0;
      this.autoPilotStandoffTimer = 0;
      if (this.introDialogueBox) {
        this.introDialogueBox.classList.add('hidden');
        this.introDialogueBox.setAttribute('aria-hidden', 'true');
      }

      if (this.saveManager) {
        this.saveManager.completePhase(this.currentPhase);
        if (this.player) this.saveManager.recordParticipation(this.player.charId, this.currentPhase);
        if (this.multiplayerEnabled && this.player2) this.saveManager.recordParticipation(this.player2.charId, this.currentPhase);
      }
      this.state = GAME_STATES.PHASE_CLEAR;
      this.updateBossHud();
      this.sounds.playExtraLife();

      if (this.phaseClearSubtitle) {
        this.phaseClearSubtitle.textContent = `Você derrotou o Chefe de ${getPhaseCityName(this.currentPhase)} (Fase ${String(this.currentPhase).padStart(2, '0')})!`;
      }
      if (this.screenPhaseClear) {
        this.screenPhaseClear.classList.remove('hidden');
        this.screenPhaseClear.setAttribute('aria-hidden', 'false');
      }

      if (this.phaseClearAutoAdvanceTimer) {
        clearTimeout(this.phaseClearAutoAdvanceTimer);
      }
      this.phaseClearAutoAdvanceTimer = setTimeout(() => {
        if (this.state === GAME_STATES.PHASE_CLEAR) {
          this.advanceToNextPhase();
        }
      }, 2600);
    }

    /**
     * Chamado ao clicar no botão "Próxima Fase" na tela de "Parabéns!!!" ou pelo avanço automático
     */
    advanceToNextPhase() {
      if (this.state !== GAME_STATES.PHASE_CLEAR) return;

      if (this.phaseClearAutoAdvanceTimer) {
        clearTimeout(this.phaseClearAutoAdvanceTimer);
        this.phaseClearAutoAdvanceTimer = null;
      }

      this.nextBossScore += POINTS_PER_PHASE;
      this.score += 1;

      if (this.currentPhase < TOTAL_PHASES) {
        this.currentPhase++;
        this.background.setPhase(this.currentPhase);
        this.obstacles.setPhase(this.currentPhase);
        this.updatePhaseDisplay();
      }

      // Reinicia as letras L-A-N-I-T-A para a nova fase
      this.collectables.resetPhaseLetters();
      this.updateLettersHud();

      this.obstacles.clearAll();
      this.player.reset();
      if (this.multiplayerEnabled && this.player2) {
        this.player2.reset();
        this.player2.x = 40;
      }

      if (this.screenPhaseClear) {
        this.screenPhaseClear.classList.add('hidden');
        this.screenPhaseClear.setAttribute('aria-hidden', 'true');
      }

      this.state = GAME_STATES.PLAYING;
      this.lastTime = performance.now();
      this.showBanner(
        `FASE ${String(this.currentPhase).padStart(2, '0')} INICIADA!`,
        `🌍 ${getPhaseCityName(this.currentPhase).toUpperCase()}`
      );
    }

    updateBossHud() {
      if (!this.bossHud) return;
      if (this.boss.active) {
        this.bossHud.classList.remove('hidden');
        if (this.bossHudTitle) {
          this.bossHudTitle.textContent = `👾 CHEFE DE ${getPhaseCityName(this.boss.phase).toUpperCase()}`;
        }
        if (this.bossHudHpText) {
          this.bossHudHpText.textContent = `${this.boss.hp} / ${this.boss.maxHp} VIDA`;
        }
        if (this.bossHpBarFill) {
          const pct = Math.max(0, Math.min(100, (this.boss.hp / this.boss.maxHp) * 100));
          this.bossHpBarFill.style.width = `${pct}%`;
        }
      } else {
        this.bossHud.classList.add('hidden');
      }
    }

    updateLettersHud() {
      if (!this.hudLettersContainer) return;
      const slots = this.hudLettersContainer.querySelectorAll('.letter-slot');
      slots.forEach((slot, idx) => {
        if (this.collectables.lettersCollectedFlags[idx]) {
          slot.classList.add('collected');
        } else {
          slot.classList.remove('collected');
        }
      });
    }

    updateContinuesHud() {
      if (this.hudContinuesCount) {
        this.hudContinuesCount.textContent = this.continues;
      }
      if (this.gameOverContinues) {
        this.gameOverContinues.textContent = this.continues;
      }
      if (this.btnContinue) {
        if (this.continues > 0) {
          this.btnContinue.classList.remove('hidden');
          if (this.btnContinueText) {
            this.btnContinueText.textContent = `🎟️ USAR CONTINUE (${this.continues})`;
          }
        } else {
          this.btnContinue.classList.add('hidden');
        }
      }
    }

    showBanner(subtitle, title) {
      if (!this.phaseBanner || !this.phaseBannerTitle) return;
      if (this.phaseBannerSub) this.phaseBannerSub.textContent = subtitle;
      this.phaseBannerTitle.textContent = title;
      this.phaseBanner.classList.remove('hidden');
      clearTimeout(this._phaseBannerTimeout);
      this._phaseBannerTimeout = setTimeout(() => {
        this.phaseBanner.classList.add('hidden');
      }, 2400);
    }

    updatePhaseDisplay() {
      const formatted = String(this.currentPhase).padStart(2, '0');
      const cityName = getPhaseCityName(this.currentPhase);
      if (this.hudPhaseNum) {
        this.hudPhaseNum.textContent = `${formatted} • ${cityName}`;
      }
    }

    updatePowerBadges() {
      const hasDj = this.player.hasDoubleJump || (this.multiplayerEnabled && this.player2 && this.player2.hasDoubleJump);
      const djTimer = Math.max(this.player.doubleJumpTimer || 0, (this.multiplayerEnabled && this.player2) ? (this.player2.doubleJumpTimer || 0) : 0);
      if (this.badgeDoubleJump) {
        this.badgeDoubleJump.className = `power-badge ${hasDj ? 'active' : 'inactive'}`;
        if (hasDj && djTimer > 0) {
          this.badgeDoubleJump.textContent = `🥾2x (${Math.ceil(djTimer / 1000)}s)`;
        } else {
          this.badgeDoubleJump.textContent = '🥾2x';
        }
      }
      const hasShield = this.player.hasRedShield || (this.multiplayerEnabled && this.player2 && this.player2.hasRedShield);
      const shieldTimer = Math.max(this.player.redShieldTimer || 0, (this.multiplayerEnabled && this.player2) ? (this.player2.redShieldTimer || 0) : 0);
      if (this.badgeRedPan) {
        this.badgeRedPan.className = `power-badge ${hasShield ? 'active' : 'inactive'}`;
        if (hasShield && shieldTimer > 0) {
          this.badgeRedPan.textContent = `🛡️1x (${Math.ceil(shieldTimer / 1000)}s)`;
        } else {
          this.badgeRedPan.textContent = '🛡️1x';
        }
      }
      const totalBlueAmmo = (this.player.bluePanAmmo || 0) + ((this.multiplayerEnabled && this.player2) ? (this.player2.bluePanAmmo || 0) : 0);
      const blueTimer = Math.max(this.player.bluePanTimer || 0, (this.multiplayerEnabled && this.player2) ? (this.player2.bluePanTimer || 0) : 0);
      if (this.badgeBluePan) {
        this.badgeBluePan.className = `power-badge ${totalBlueAmmo > 0 ? 'active' : 'inactive'}`;
        if (totalBlueAmmo > 0 && blueTimer > 0) {
          this.badgeBluePan.textContent = `🔨${totalBlueAmmo} (${Math.ceil(blueTimer / 1000)}s)`;
        } else {
          this.badgeBluePan.textContent = `🔨${totalBlueAmmo}`;
        }
      }
      if (this.badgeAutopilot) {
        this.badgeAutopilot.className = `power-badge ${this.autoPilotEnabled ? 'active' : 'hidden'}`;
      }
      if (this.badgeImmortal) {
        this.badgeImmortal.className = `power-badge ${this.immortalModeEnabled ? 'active' : 'hidden'}`;
      }
      if (this.mobileMoveControls) {
        if (this.state === GAME_STATES.PLAYING) {
          this.mobileMoveControls.classList.remove('hidden');
        } else {
          this.mobileMoveControls.classList.add('hidden');
        }
      }
      if (this.btnThrowBlue) {
        if (this.state === GAME_STATES.PLAYING && totalBlueAmmo > 0) {
          this.btnThrowBlue.classList.remove('hidden');
          this.btnThrowBlue.textContent = `🔨 (${totalBlueAmmo})`;
        } else {
          this.btnThrowBlue.classList.add('hidden');
        }
      }
    }

    gameOver() {
      this.state = GAME_STATES.GAME_OVER;
      this.sounds.pauseMusic();
      this.sounds.playGameOver();

      if (this.score > this.highScore) {
        this.highScore = Math.floor(this.score);
        this.saveHighScore(this.highScore);
        this.isNewRecordAchieved = true;
      }
      this.syncScoresWithDatabase(false);

      if (this.gameOverCharImg) {
        this.gameOverCharImg.src = this.getCharacterPreviewSrc(this.selectedCharacter, false);
      }

      if (this.gameOverScore) {
        this.gameOverScore.textContent = this.formatScore(Math.floor(this.score));
      }
      if (this.gameOverHigh) {
        this.gameOverHigh.textContent = this.formatScore(this.highScore);
      }
      if (this.gameOverPhase) {
        this.gameOverPhase.textContent = `${String(this.currentPhase).padStart(2, '0')} • ${getPhaseCityName(this.currentPhase)}`;
      }
      if (this.gameOverPans) {
        this.gameOverPans.textContent = this.collectedPans;
      }
      if (this.gameOverWallet) {
        this.gameOverWallet.textContent = this.walletPans;
      }

      if (this.newRecordBadge) {
        if (this.isNewRecordAchieved) {
          this.newRecordBadge.classList.remove('hidden');
        } else {
          this.newRecordBadge.classList.add('hidden');
        }
      }

      this.updateContinuesHud();

      this.screenGameOver.classList.remove('hidden');
      this.screenGameOver.setAttribute('aria-hidden', 'false');

      this.updateScoreDisplays();
      this.updateCollectableDisplays();
      this.updatePowerBadges();
      this.updateBossHud();
    }

    updateCollectableDisplays() {
      if (this.hudPansCount) this.hudPansCount.textContent = this.walletPans;
      if (this.startWalletPans) this.startWalletPans.textContent = this.walletPans;
    }

    setMultiplayerEnabled(enabled) {
      this.multiplayerEnabled = !!enabled;
      this.isMultiplayer = this.multiplayerEnabled;
      if (this.player1) this.player1.isMultiplayerMode = this.multiplayerEnabled;
      if (this.player2) this.player2.isMultiplayerMode = this.multiplayerEnabled;

      if (!this.multiplayerEnabled) {
        if (this.hudP2Lives) {
          this.hudP2Lives.classList.add('hidden');
          this.hudP2Lives.style.setProperty('display', 'none', 'important');
        }
        if (this.player2) {
          this.player2.reset();
          this.player2.x = -999;
        }
        this.p2Lives = 0;
      } else {
        if (this.hudP2Lives) {
          this.hudP2Lives.classList.remove('hidden');
          this.hudP2Lives.style.removeProperty('display');
          this.hudP2Lives.style.display = 'flex';
        }
        this.updateP2LivesDisplay();
      }
    }

    updateP2LivesDisplay() {
      if (!this.multiplayerEnabled) {
        if (this.hudP2Lives) {
          this.hudP2Lives.classList.add('hidden');
          this.hudP2Lives.style.setProperty('display', 'none', 'important');
        }
        return;
      }

      if (this.hudP2Lives) {
        this.hudP2Lives.classList.remove('hidden');
        this.hudP2Lives.style.removeProperty('display');
        this.hudP2Lives.style.display = 'flex';
      }

      if (!this.hudP2LivesDisplay) return;
      let hearts = '';
      for (let i = 0; i < (this.p2Lives || 0); i++) {
        hearts += '💙';
      }
      this.hudP2LivesDisplay.textContent = hearts || '💀';
    }

    loseP2Life() {
      if (!this.multiplayerEnabled) return;
      if (this.immortalModeEnabled) return;

      this.p2Lives--;
      this.sounds.playLifeLost();

      if (this.player2) {
        this.player2.hasDoubleJump = false;
        this.player2.doubleJumpTimer = 0;
        this.player2.doubleJumpUsed = false;
      }

      this.p2Invincible = true;
      this.p2InvincibleTimer = this.INVINCIBLE_DURATION;

      this.updateP2LivesDisplay();

      if (this.p2Lives <= 0) {
        this.p2Lives = 0;
        this.updateP2LivesDisplay();
        if (this.lives <= 0) {
          this.gameOver();
        }
      }
    }

    processCollectable(collected, targetPlayer = this.player) {
      if (!collected || !targetPlayer) return;

      if (collected.isLetter) {
        this.collectables.lettersCollectedFlags[collected.letterIndex] = true;
        this.sounds.playCollect('letter');
        this.updateLettersHud();

        // Se completou todas as 6 letras L-A-N-I-T-A, ganha +1 Continue!
        const completedAll = this.collectables.lettersCollectedFlags.every(Boolean);
        if (completedAll) {
          this.continues++;
          this.updateContinuesHud();
          this.sounds.playExtraLife();
          this.showBanner('L-A-N-I-T-A COMPLETO!', '🎟️ +1 CONTINUE GANHO!');
        } else {
          this.showBanner('LETRA COLETADA!', `LETRA "${collected.letterChar}"`);
        }
      } else {
        if (!this.boss.active) {
          this.score += collected.points;
        }
        this.collectedPans++;
        const coinsEarned = collected.type === 'golden' ? 5 : (collected.type === 'normal' ? 1 : 3);
        this.saveWalletPans(this.walletPans + coinsEarned);

        this.panPoints += collected.points;
        this.sounds.playCollect(collected.type);

        const durationMs = this.getCollectableDurationMs(targetPlayer.charId || this.selectedCharacter);
        const durationSec = Math.round(durationMs / 1000);
        const isP2 = (targetPlayer === this.player2);
        const pLabel = isP2 ? ' (P2)' : '';

        if (collected.type === 'golden') {
          targetPlayer.activateGoldenPan(durationMs);
          this.updatePowerBadges();
          this.showBanner(`BOTA VELOZ!${pLabel}`, `DUPLO PULO ATIVADO (${durationSec}s)! 🥾⚡`);
        } else if (collected.type === 'red') {
          targetPlayer.activateRedPan(durationMs);
          this.updatePowerBadges();
          this.showBanner(`ESCUDO DEFENSIVO!${pLabel}`, `PROTEÇÃO ATIVADA (${durationSec}s)! 🛡️💥`);
        } else if (collected.type === 'blue') {
          targetPlayer.addBluePanAmmo(1, durationMs);
          this.updatePowerBadges();
          const keyHint = isP2 ? '[F]' : '[X]/[Z]';
          this.showBanner(`MARTELO DEMOLIDOR!${pLabel}`, `ARREMESSE COM ${keyHint} (${durationSec}s)! 🔨⚡`);
        }

        const lifeThreshold = Math.floor(this.panPoints / this.panPointsForLife);
        if (lifeThreshold > this.lastLifeThreshold && this.lives < this.maxLives) {
          this.lastLifeThreshold = lifeThreshold;
          this.lives++;
          this.sounds.playExtraLife();
          this.updateLivesDisplay();
        }
      }
    }

    throwBluePan(player = this.player) {
      if (!player || player.bluePanAmmo <= 0) return;
      player.bluePanAmmo--;
      this.sounds.playCollect('blue');
      this.updatePowerBadges();

      const projectile = {
        x: player.x + player.width + 4,
        y: player.y + player.height * 0.45,
        size: 32,
        vx: 14.5,
        vy: 0,
        angle: 0,
        owner: player.playerId || 'p1'
      };
      this.thrownBluePans.push(projectile);
      this.particles.emitExplosion(projectile.x, projectile.y, 'rgba(56, 189, 248,');
    }

    updateLivesDisplay() {
      if (this.hudLivesDisplay) {
        let hearts = '';
        for (let i = 0; i < this.lives; i++) {
          hearts += '❤️';
        }
        this.hudLivesDisplay.textContent = hearts;
      }
      this.updateP2LivesDisplay();
    }

    /**
     * Ao perder um coração (vida):
     * - O Duplo Pulo é perdido ao perder uma vida.
     */
    loseLife() {
      // Se o código secreto de Imortalidade (14061999) estiver ativo, a personagem NUNCA perde vida!
      if (this.immortalModeEnabled) {
        return;
      }

      this.lives--;
      this.sounds.playLifeLost();

      this.player.hasDoubleJump = false;
      this.player.doubleJumpTimer = 0;
      this.player.doubleJumpUsed = false;
      this.updatePowerBadges();

      if (this.lives <= 0) {
        this.lives = 0;
        this.updateLivesDisplay();
        if (!this.multiplayerEnabled || (this.p2Lives <= 0)) {
          this.gameOver();
          return;
        }
      }

      this.invincible = true;
      this.invincibleTimer = this.INVINCIBLE_DURATION;
      this.blinkTimer = 0;
      this.flashRed = true;
      setTimeout(() => {
        this.flashRed = false;
      }, 180);

      this.updateLivesDisplay();
    }

    formatScore(val) {
      return String(Math.floor(val)).padStart(5, '0');
    }

    updateScoreDisplays() {
      const currentFormatted = this.formatScore(this.score);
      const highFormatted = this.formatScore(this.highScore);

      if (this.hudCurrentScore) this.hudCurrentScore.textContent = currentFormatted;
      if (this.hudHighScore) this.hudHighScore.textContent = highFormatted;
      if (this.startHighScore) this.startHighScore.textContent = highFormatted;
    }

    /* ========================================================================
       11. LOOP PRINCIPAL DE ATUALIZAÇÃO E RENDERIZAÇÃO
       ======================================================================== */
    update(dt) {
      if (this.state === GAME_STATES.PAUSED || this.state === GAME_STATES.PHASE_CLEAR) {
        return;
      }

      // CENA DE INTRODUÇÃO: Se acionada, avança imediatamente de forma fluida sem travar o jogo
      if (this.state === GAME_STATES.INTRO) {
        this.finishIntroAndPlay();
        return;
      }

      if (this.state === GAME_STATES.PLAYING) {
        if (this.bossStandoff) {
          if (this.bossStandoffCooldown > 0) {
            this.bossStandoffCooldown -= dt;
          }

          // Mantém personagem e chefe absolutamente parados no chão no Frame 0
          this.speed = 0;
          this.player.x = PLAYER_CONFIG.defaultX;
          this.player.y = GROUND_Y - this.player.height;
          this.player.vy = 0;
          this.player.isGrounded = true;
          this.player.animator.setMoving(false);
          this.player.currentFrame = 0;

          this.boss.x = CANVAS_WIDTH - 180;
          this.boss.y = this.boss.baseY;
          this.boss.vx = 0;
          this.boss.vy = 0;
          this.boss.lasers = [];

          this.updateIntroBubblePosition();
          this.particles.update();
          // Nota: No modo automático (19048819), o balão de confronto do Chefe aguarda o clique/tecla do jogador para iniciar a luta!
          return;
        }

        if (this.speed < MAX_SPEED) {
          this.speed += SPEED_ACCELERATION;
        }

        // Executa o Piloto Automático Perfeito se o código 19048819 foi ativado
        if (this.autoPilotEnabled) {
          this.runPerfectAutoPilot();
        }

        // Quando o Chefe está ativo no final da fase, o contador de pontos PARA!
        if (!this.boss.active && !this.bossStandoff) {
          this.score += (this.speed * 0.05);

          const currentMilestone = Math.floor(this.score / 100);
          if (currentMilestone > this.lastScoreMilestone) {
            this.lastScoreMilestone = currentMilestone;
            this.sounds.playScoreMilestone();
          }

          if (this.score >= this.nextBossScore) {
            if (BOSS_ENABLED) {
              this.triggerBossEncounter();
            } else {
              this.onPhaseCompleted();
            }
            return;
          }
        }

        const isNightNow = (Math.floor(this.score / DAY_NIGHT_INTERVAL) % 2 === 1);
        if (this.hudTimeIcon) {
          this.hudTimeIcon.textContent = isNightNow ? '🌙' : '☀️';
        }

        this.updateScoreDisplays();

        if (this.invincible) {
          this.invincibleTimer -= dt;
          this.blinkTimer += dt;
          if (this.invincibleTimer <= 0) {
            this.invincible = false;
            this.invincibleTimer = 0;
          }
        }

        if (this.multiplayerEnabled && this.p2Invincible) {
          this.p2InvincibleTimer -= dt;
          if (this.p2InvincibleTimer <= 0) {
            this.p2Invincible = false;
            this.p2InvincibleTimer = 0;
          }
        }

        this.background.update(this.speed, this.score);
        if (this.platforms) this.platforms.update(this.speed);

        // Atualiza coletáveis com suporte anti-sobreposição e plataformas
        const activePlats = (this.platforms && this.platforms.platforms) ? this.platforms.platforms : [];
        const activeObs = (this.obstacles && this.obstacles.obstacles) ? this.obstacles.obstacles : [];
        this.collectables.update(this.speed, dt, this.score, true, this.boss.active, activePlats, activeObs);

        if (this.boss.active) {
          this.boss.update(dt);
          if (this.lives > 0 || !this.multiplayerEnabled) {
            this.player.update(this.speed, [], dt, true, true, this.platforms);
          }
          if (this.multiplayerEnabled && this.player2 && this.p2Lives > 0) {
            this.player2.update(this.speed, [], dt, true, true, this.platforms);
          }

          const bossOutcome = this.boss.checkPlayerInteraction(this.player);
          if (bossOutcome === 'STOMP') {
            this.updateBossHud();
          } else if (bossOutcome === 'BOSS_DEFEATED') {
            this.onBossDefeated();
            return;
          } else if (bossOutcome === 'PLAYER_HIT' && !this.invincible) {
            if (this.player.hasRedShield) {
              this.player.hasRedShield = false;
              this.player.redShieldTimer = 0;
              this.sounds.playObstacleDestroy();
              this.updatePowerBadges();
            } else {
              this.loseLife();
            }
          }

          // Interação do P2 com o Boss apenas se multiplayer ativo
          if (this.multiplayerEnabled && this.player2 && this.p2Lives > 0) {
            const p2Outcome = this.boss.checkPlayerInteraction(this.player2);
            if (p2Outcome === 'STOMP') {
              this.updateBossHud();
            } else if (p2Outcome === 'BOSS_DEFEATED') {
              this.onBossDefeated();
              return;
            } else if (p2Outcome === 'PLAYER_HIT' && !this.p2Invincible) {
              if (this.player2.hasRedShield) {
                this.player2.hasRedShield = false;
                this.player2.redShieldTimer = 0;
                this.sounds.playObstacleDestroy();
              } else {
                this.loseP2Life();
              }
            }
          }
        } else {
          this.obstacles.update(this.speed, activePlats, this.collectables ? this.collectables.items : []);
          if (this.lives > 0 || !this.multiplayerEnabled) {
            this.player.update(this.speed, this.obstacles.obstacles, dt, false, true, this.platforms);
            this.player.x = Math.max(10, Math.min(CANVAS_WIDTH - 60, this.player.x));
          }
          if (this.multiplayerEnabled && this.player2 && this.p2Lives > 0) {
            this.player2.update(this.speed, this.obstacles.obstacles, dt, false, true, this.platforms);
            this.player2.x = Math.max(10, Math.min(CANVAS_WIDTH - 60, this.player2.x));
          }
        }

        this.particles.update();

        // Atualiza os contadores de duração dos coletáveis no HUD
        this.updatePowerBadges();

        // Atualização e colisão das Frigideiras Azuis arremessadas contra obstáculos
        for (let pIdx = this.thrownBluePans.length - 1; pIdx >= 0; pIdx--) {
          const proj = this.thrownBluePans[pIdx];
          proj.x += proj.vx;
          proj.angle += 0.28;

          // Guia suavemente na vertical em direção ao obstáculo mais próximo à frente para nunca errar drones ou barreiras
          let nearestAhead = null;
          let minDistX = Infinity;
          for (let oIdx = 0; oIdx < this.obstacles.obstacles.length; oIdx++) {
            const obs = this.obstacles.obstacles[oIdx];
            if (obs.x + obs.width >= proj.x - 10 && obs.x - proj.x < minDistX) {
              minDistX = obs.x - proj.x;
              nearestAhead = obs;
            }
          }
          if (nearestAhead) {
            const targetY = nearestAhead.y + nearestAhead.height / 2 - proj.size / 2;
            proj.y += (targetY - proj.y) * 0.28;
          }

          let hitObsIdx = -1;
          for (let oIdx = 0; oIdx < this.obstacles.obstacles.length; oIdx++) {
            const obs = this.obstacles.obstacles[oIdx];
            const overlaps = (
              proj.x < obs.x + obs.width &&
              proj.x + proj.size > obs.x &&
              proj.y < obs.y + obs.height + 16 &&
              proj.y + proj.size > obs.y - 16
            );
            if (overlaps) {
              hitObsIdx = oIdx;
              break;
            }
          }

          if (hitObsIdx !== -1) {
            const destroyed = this.obstacles.destroyObstacleAt(hitObsIdx);
            this.thrownBluePans.splice(pIdx, 1);
            this.sounds.playObstacleDestroy();
            if (destroyed) {
              this.particles.emitExplosion(
                destroyed.x + destroyed.width / 2,
                destroyed.y + destroyed.height / 2,
                'rgba(59, 130, 246,'
              );
            }
            this.showBanner('MARTELO!', 'OBSTÁCULO DESTRUÍDO! 🔨💥');
            continue;
          }

          if (proj.x > CANVAS_WIDTH + 60) {
            this.thrownBluePans.splice(pIdx, 1);
          }
        }

        // Checagem de colisão com obstáculos para JOGADOR 1 (Plataformas NUNCA causam dano)
        const playerHitbox = this.player.getHitbox();
        if (!this.boss.active && !this.invincible && (this.lives > 0 || !this.multiplayerEnabled)) {
          const hitIndex = this.obstacles.findCollidingObstacleIndex(playerHitbox);
          if (hitIndex !== -1) {
            const hitObs = this.obstacles.obstacles[hitIndex];
            // Se o jogador estiver sobre uma plataforma e o obstáculo estiver no chão abaixo, ignora!
            const isSafeOverPlatform = this.player.isGrounded && this.player.currentPlatform && (hitObs.y >= this.player.currentPlatform.y + 10);
            if (!isSafeOverPlatform) {
              if (this.immortalModeEnabled) {
                // No modo Imortal (14061999), destrói o obstáculo sem perder vida
                const destroyed = this.obstacles.destroyObstacleAt(hitIndex);
                this.sounds.playObstacleDestroy();
                if (destroyed) {
                  this.particles.emitExplosion(
                    destroyed.x + destroyed.width / 2,
                    destroyed.y + destroyed.height / 2,
                    'rgba(6, 182, 212,'
                  );
                }
              } else if (this.player.hasRedShield) {
                // Escudo da Frigideira Vermelha destrói o obstáculo sem perder coração
                const destroyed = this.obstacles.destroyObstacleAt(hitIndex);
                this.player.hasRedShield = false;
                this.player.redShieldTimer = 0;
                this.sounds.playObstacleDestroy();
                this.updatePowerBadges();
                if (destroyed) {
                  this.particles.emitExplosion(
                    destroyed.x + destroyed.width / 2,
                    destroyed.y + destroyed.height / 2,
                    'rgba(239, 68, 68,'
                  );
                }
                this.showBanner('ESCUDO DEFENSIVO!', 'OBSTÁCULO DESTRUÍDO! 🛡️💥');
              } else {
                this.loseLife();
              }
            }
          }
        }

        // Checagem de colisão com obstáculos para JOGADOR 2 (Exclusivo quando multiplayer estiver ativado)
        if (this.multiplayerEnabled && this.player2 && this.p2Lives > 0 && !this.boss.active && !this.p2Invincible) {
          const p2Hitbox = this.player2.getHitbox();
          const hitIndexP2 = this.obstacles.findCollidingObstacleIndex(p2Hitbox);
          if (hitIndexP2 !== -1) {
            const hitObsP2 = this.obstacles.obstacles[hitIndexP2];
            const isSafeOverPlatP2 = this.player2.isGrounded && this.player2.currentPlatform && (hitObsP2.y >= this.player2.currentPlatform.y + 10);
            if (!isSafeOverPlatP2) {
              if (this.immortalModeEnabled) {
                const destroyed = this.obstacles.destroyObstacleAt(hitIndexP2);
                this.sounds.playObstacleDestroy();
              } else if (this.player2.hasRedShield) {
                const destroyed = this.obstacles.destroyObstacleAt(hitIndexP2);
                this.player2.hasRedShield = false;
                this.player2.redShieldTimer = 0;
                this.sounds.playObstacleDestroy();
                if (destroyed) {
                  this.particles.emitExplosion(
                    destroyed.x + destroyed.width / 2,
                    destroyed.y + destroyed.height / 2,
                    'rgba(239, 68, 68,'
                  );
                }
              } else {
                this.loseP2Life();
              }
            }
          }
        }

        // Checagem de coleta de moedas e letras L-A-N-I-T-A para P1
        if (this.lives > 0 || !this.multiplayerEnabled) {
          const collectedP1 = this.collectables.checkCollision(playerHitbox);
          if (collectedP1) {
            this.processCollectable(collectedP1, this.player);
          }
        }

        // Checagem de coleta para P2 no modo Multiplayer
        if (this.multiplayerEnabled && this.player2 && this.p2Lives > 0) {
          const p2Hitbox = this.player2.getHitbox();
          const collectedP2 = this.collectables.checkCollision(p2Hitbox);
          if (collectedP2) {
            this.processCollectable(collectedP2, this.player2);
          }
        }
      } else if (this.state === GAME_STATES.START) {
        this.background.update(1.4, 0);
        this.player.update(INITIAL_SPEED, [], dt, false);
        this.particles.update();

        this.startMenuAnimTimer += dt;
        if (this.startMenuAnimTimer >= 115) {
          this.startMenuAnimTimer = 0;
          this.startMenuFrame = (this.startMenuFrame % 6) + 1;
          this.updateStartRunnerPreview();
        }
      }
    }

    render() {
      this.ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      const isGameOver = (this.state === GAME_STATES.GAME_OVER);
      const isIntro = (this.state === GAME_STATES.INTRO);
      const isActiveScene = (
        this.state === GAME_STATES.PLAYING ||
        this.state === GAME_STATES.PAUSED ||
        this.state === GAME_STATES.PHASE_CLEAR
      );

      // 1. Cenário e Fundo da Fase Atual (usa iniciogame.png da pasta inicio do personagem quando isIntro === true)
      this.background.render(this.ctx, isGameOver, isIntro, this.selectedCharacter);

      // 2. Partículas
      this.particles.render(this.ctx);

      // 3. Obstáculos (ocultos na Intro e quando o Chefe está na tela)
      if (isActiveScene && !this.boss.active) {
        this.obstacles.render(this.ctx);
      }

      // 4. Coletáveis (Frigideiras e Letras L-A-N-I-T-A; frigideiras continuam vindo no Chefe!)
      if (isActiveScene) {
        this.collectables.render(this.ctx);

        // Renderiza os Martelos Demolidores arremessados pela personagem
        this.thrownBluePans.forEach((proj) => {
          this.ctx.save();
          this.ctx.translate(proj.x + proj.size / 2, proj.y + proj.size / 2);
          this.ctx.rotate(proj.angle);
          this.ctx.shadowColor = '#38bdf8';
          this.ctx.shadowBlur = 16;

          const s = proj.size * 1.05;
          const halfS = s / 2;

          // Cabo de madeira resistente do martelo
          this.ctx.fillStyle = '#92400e';
          this.ctx.fillRect(-s * 0.08, -halfS * 0.25, s * 0.16, s * 0.95);

          // Grip / empunhadura enfaixada
          this.ctx.fillStyle = '#f59e0b';
          this.ctx.fillRect(-s * 0.09, halfS * 0.35, s * 0.18, s * 0.25);

          // Cabeça forjada de aço do martelo (marreta pesada de impacto)
          this.ctx.fillStyle = '#1e293b';
          this.ctx.beginPath();
          this.ctx.roundRect(-halfS * 0.9, -halfS * 0.95, s * 0.9, s * 0.5, 4);
          this.ctx.fill();

          // Bordas chanfradas metálicas
          this.ctx.fillStyle = '#475569';
          this.ctx.fillRect(-halfS * 0.85, -halfS * 0.9, s * 0.16, s * 0.4);
          this.ctx.fillRect(halfS * 0.9 - s * 0.21, -halfS * 0.9, s * 0.16, s * 0.4);

          // Núcleo de energia azul ciano reluzente no centro
          this.ctx.fillStyle = '#38bdf8';
          this.ctx.beginPath();
          this.ctx.arc(0, -halfS * 0.7, s * 0.14, 0, Math.PI * 2);
          this.ctx.fill();

          // Faísca elétrica de relâmpago
          this.ctx.strokeStyle = '#ffffff';
          this.ctx.lineWidth = 1.8;
          this.ctx.beginPath();
          this.ctx.moveTo(-s * 0.22, -halfS * 0.7);
          this.ctx.lineTo(s * 0.22, -halfS * 0.7);
          this.ctx.stroke();

          this.ctx.restore();
        });
      }

      // 4.5. Plataformas Suspensas (One-Way)
      if (isActiveScene && this.platforms) {
        this.platforms.render(this.ctx);
      }

      // 5. Chefe e Raios Laser Vermelhos
      if (isActiveScene && this.boss.active) {
        this.boss.render(this.ctx);
      }

      // 6. Personagem (na cena de introdução da Fase 01 - Rio de Janeiro onde há o balão de fala, triplica 3x o tamanho da imagem!)
      const shouldBlink = this.invincible && (Math.floor(this.blinkTimer / 120) % 2 === 0);
      if (!shouldBlink && (this.lives > 0 || !this.multiplayerEnabled)) {
        const charRenderScale = (isIntro && this.currentPhase === 1) ? 3 : 1;
        this.player.render(this.ctx, charRenderScale);
      }

      // Renderiza o Jogador 2 SOMENTE se o multiplayer estiver explicitamente ativado e ele possuir vidas
      if (this.multiplayerEnabled && this.player2 && this.p2Lives > 0) {
        const p2Blinking = this.p2Invincible && Math.floor(this.p2InvincibleTimer / 80) % 2 === 0;
        if (!p2Blinking) {
          this.player2.render(this.ctx, 1);
        }
      }

      // 7. Flash vermelho ao perder vida
      if (this.flashRed) {
        this.ctx.save();
        this.ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
        this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        this.ctx.restore();
      }
    }

    gameLoop(timestamp) {
      const dt = Math.min(50, timestamp - this.lastTime);
      this.lastTime = timestamp;

      this.update(dt);
      this.render();

      this.animationFrameId = requestAnimationFrame(this.gameLoop);
    }
  }

  let gameInstance = null;
  const initGame = () => {
    gameInstance = new Game();
    window.lanitaGame = gameInstance;
    window.lanitaCode = (code) => {
      if (window.lanitaGame) {
        return window.lanitaGame.applySecretCode(code);
      }
      return false;
    };
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGame);
  } else {
    initGame();
  }
})();
