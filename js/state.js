/* RIDER — estado, persistência e regras da ficha */
(function (global) {
  'use strict';

  const SAVE_KEY = 'rider.save.v1';
  const STATE_VERSION = 3;
  const MAX_ITEMS = 24;

  const BASE_ATTRIBUTE = 10;
  const MANUAL_MIN = -30;
  const MANUAL_MAX = 30;
  const ATTRIBUTE_MIN = 1;
  const ATTRIBUTE_MAX = 30;

  const AVATAR_WIDTH = 16;
  const AVATAR_HEIGHT = 24;
  const AVATAR_CELLS = AVATAR_WIDTH * AVATAR_HEIGHT;
  const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

  /* Template do avatar: 16 colunas x 24 linhas.
     o=contorno, h/H=cabelo, s/S=pele, e=olho, m=boca,
     t/T=d=detalhes da túnica, g=latão, b=couro, p=calça. */
  const AVATAR_TEMPLATE_ROWS = [
    '................',
    '.....oooooo.....',
    '....ohhhhhho....',
    '...ohhhhhhhho...',
    '..ohhhhhhhhhho..',
    '..ohHHHHHHHHho..',
    '..ohssssssssho..',
    '..ohsessssesho..',
    '..ohssssssssho..',
    '..ohsssmmsssho..',
    '...ohssssssho...',
    '......osso......',
    '....otttttto....',
    '...otttttttto...',
    '..otttttttttto..',
    '..otttttttttto..',
    '..otttttttttto..',
    '..osttttttttso..',
    '..obggggggggbo..',
    '...oppppppppo...',
    '...oppp..pppo...',
    '...oppp..pppo...',
    '...obbo..obbo...',
    '...oooo..oooo...'
  ];

  const AVATAR_TEMPLATE_COLORS = {
    o: '#241407',
    h: '#3A2412',
    H: '#5E3A20',
    s: '#F2C9A0',
    S: '#D9A87C',
    e: '#241407',
    m: '#A8322D',
    t: '#33705A',
    T: '#4E8B72',
    d: '#1F4D3A',
    g: '#D9A441',
    b: '#6E4A2A',
    p: '#4A4034',
    k: '#332C24',
    w: '#FFFAEF'
  };

  function buildAvatarPixels(rows, colors) {
    const pixels = new Array(AVATAR_CELLS).fill(null);
    for (let y = 0; y < AVATAR_HEIGHT; y += 1) {
      const row = rows[y] || '';
      for (let x = 0; x < AVATAR_WIDTH; x += 1) {
        const key = row.charAt(x);
        const color = key && colors[key];
        if (color) pixels[y * AVATAR_WIDTH + x] = color;
      }
    }
    return pixels;
  }

  const AVATAR_TEMPLATE = buildAvatarPixels(AVATAR_TEMPLATE_ROWS, AVATAR_TEMPLATE_COLORS);

  const DEFAULT_AVATAR = {
    w: AVATAR_WIDTH,
    h: AVATAR_HEIGHT,
    pixels: AVATAR_TEMPLATE.slice()
  };

  /* Ordem do mais fraco para o mais forte — cores padrão de RPG. */
  const RARITIES = {
    sucata:   { label: 'Sucata',   color: '#8A8A8A', ink: '#2A1A0E' },
    comum:    { label: 'Comum',    color: '#EDE9DD', ink: '#2A1A0E' },
    incomum:  { label: 'Incomum',  color: '#3F7A2C', ink: '#FFF8E7' },
    raro:     { label: 'Raro',     color: '#2F72B5', ink: '#FFF8E7' },
    epico:    { label: 'Épico',    color: '#7A4BA8', ink: '#FFF8E7' },
    lendario: { label: 'Lendário', color: '#D98A24', ink: '#2A1A0E' }
  };

  const ATTRIBUTES = [
    { key: 'for', abbr: 'FOR', label: 'Força' },
    { key: 'des', abbr: 'DES', label: 'Destreza' },
    { key: 'con', abbr: 'CON', label: 'Constituição' },
    { key: 'int', abbr: 'INT', label: 'Inteligência' },
    { key: 'sab', abbr: 'SAB', label: 'Sabedoria' },
    { key: 'car', abbr: 'CAR', label: 'Carisma' }
  ];

  const RACES = [
    'Humano', 'Elfo', 'Meio-elfo', 'Anão', 'Halfling', 'Gnomo',
    'Orc', 'Meio-orc', 'Tiefling', 'Draconato', 'Aasimar', 'Goliath',
    'Firbolg', 'Tabaxi', 'Kenku', 'Aarakocra', 'Genasi', 'Tritão',
    'Githyanki', 'Githzerai', 'Bugbear', 'Goblin', 'Hobgoblin', 'Kobold',
    'Yuan-ti', 'Minotauro', 'Centauro', 'Fada', 'Eladrin', 'Shadar-kai',
    'Duergar', 'Svirfneblin'
  ];

  const CLASSES = [
    'Guerreiro', 'Mago', 'Ladino', 'Clérigo', 'Bárbaro', 'Bardo',
    'Druida', 'Monge', 'Paladino', 'Patrulheiro', 'Feiticeiro', 'Bruxo',
    'Artífice', 'Cavaleiro', 'Caçador de Monstros', 'Necromante', 'Ilusionista', 'Alquimista',
    'Xamã', 'Inquisidor', 'Assassino', 'Guardião', 'Domador', 'Menestrel',
    'Pirata', 'Samurai', 'Ninja', 'Pistoleiro', 'Escudeiro', 'Mago de Batalha',
    'Runista', 'Vidente', 'Batedor', 'Arqueiro', 'Lanceiro'
  ];

  /* Bônus raciais: +2 no atributo principal, +1 no secundário e −1 de
     desvantagem. Os valores principais seguem o D&D 5e (2014); a
     desvantagem é um ajuste de mesa para dar identidade e criar trocas.
     Humano é a exceção versátil: +1 em todos, sem penalidade. */
  const RACE_BONUSES = {
    'humano':       { for: 1, des: 1, con: 1, int: 1, sab: 1, car: 1 },
    'elfo':         { des: 2, int: 1, con: -1 },
    'meio elfo':    { car: 2, des: 1, for: -1 },
    'anao':         { con: 2, for: 1, car: -1 },
    'halfling':     { des: 2, car: 1, for: -1 },
    'gnomo':        { int: 2, con: 1, for: -1 },
    'orc':          { for: 2, con: 1, int: -1 },
    'meio orc':     { for: 2, con: 1, car: -1 },
    'tiefling':     { car: 2, int: 1, sab: -1 },
    'draconato':    { for: 2, car: 1, des: -1 },
    'aasimar':      { car: 2, sab: 1, con: -1 },
    'goliath':      { for: 2, con: 1, int: -1 },
    'firbolg':      { sab: 2, for: 1, des: -1 },
    'tabaxi':       { des: 2, car: 1, sab: -1 },
    'kenku':        { des: 2, sab: 1, for: -1 },
    'aarakocra':    { des: 2, sab: 1, con: -1 },
    'genasi':       { con: 2, int: 1, sab: -1 },
    'tritao':       { con: 2, car: 1, des: -1 },
    'githyanki':    { for: 2, int: 1, sab: -1 },
    'githzerai':    { sab: 2, int: 1, car: -1 },
    'bugbear':      { for: 2, des: 1, int: -1 },
    'goblin':       { des: 2, con: 1, for: -1 },
    'hobgoblin':    { con: 2, int: 1, car: -1 },
    'kobold':       { des: 2, sab: 1, for: -1 },
    'yuan ti':      { car: 2, int: 1, con: -1 },
    'minotauro':    { for: 2, con: 1, int: -1 },
    'centauro':     { for: 2, sab: 1, des: -1 },
    'fada':         { car: 2, des: 1, for: -1 },
    'eladrin':      { des: 2, car: 1, con: -1 },
    'shadar kai':   { des: 2, con: 1, car: -1 },
    'duergar':      { con: 2, for: 1, car: -1 },
    'svirfneblin':  { int: 2, des: 1, car: -1 }
  };

  /* Bônus de classe: +2 no atributo principal, +1 no secundário e −1 de
     desvantagem. Cada classe tem saldo +2 e uma fraqueza temática. */
  const CLASS_BONUSES = {
    'guerreiro':              { for: 2, con: 1, int: -1 },
    'mago':                   { int: 2, sab: 1, for: -1 },
    'ladino':                 { des: 2, car: 1, for: -1 },
    'clerigo':                { sab: 2, con: 1, des: -1 },
    'barbaro':                { for: 2, con: 1, int: -1 },
    'bardo':                  { car: 2, des: 1, for: -1 },
    'druida':                 { sab: 2, con: 1, car: -1 },
    'monge':                  { des: 2, sab: 1, car: -1 },
    'paladino':               { for: 2, car: 1, des: -1 },
    'patrulheiro':            { des: 2, sab: 1, car: -1 },
    'feiticeiro':             { car: 2, con: 1, int: -1 },
    'bruxo':                  { car: 2, int: 1, sab: -1 },
    'artifice':               { int: 2, des: 1, for: -1 },
    'cavaleiro':              { for: 2, car: 1, des: -1 },
    'cacador de monstros':    { des: 2, int: 1, car: -1 },
    'necromante':             { int: 2, con: 1, car: -1 },
    'ilusionista':            { int: 2, des: 1, for: -1 },
    'alquimista':             { int: 2, con: 1, for: -1 },
    'xama':                   { sab: 2, con: 1, int: -1 },
    'inquisidor':             { sab: 2, for: 1, car: -1 },
    'assassino':              { des: 2, int: 1, car: -1 },
    'guardiao':               { con: 2, for: 1, des: -1 },
    'domador':                { sab: 2, car: 1, int: -1 },
    'menestrel':              { car: 2, des: 1, for: -1 },
    'pirata':                 { des: 2, for: 1, int: -1 },
    'samurai':                { for: 2, con: 1, int: -1 },
    'ninja':                  { des: 2, sab: 1, con: -1 },
    'pistoleiro':             { des: 2, car: 1, for: -1 },
    'escudeiro':              { con: 2, for: 1, int: -1 },
    'mago de batalha':        { int: 2, for: 1, car: -1 },
    'runista':                { int: 2, con: 1, des: -1 },
    'vidente':                { sab: 2, car: 1, for: -1 },
    'batedor':                { des: 2, sab: 1, for: -1 },
    'arqueiro':               { des: 2, sab: 1, con: -1 },
    'lanceiro':               { for: 2, des: 1, int: -1 }
  };

  /* Variantes de nome (principalmente femininas) que não caem na troca
     automática de vogal final. As chaves já vêm sem acento e em minúsculas. */
  const CHOICE_ALIASES = {
    'ana': 'anao',
    'trita': 'tritao',
    'orca': 'orc',
    'meio orca': 'meio orc',
    'guardia': 'guardiao',
    'monja': 'monge',
    'inquisidora': 'inquisidor',
    'domadora': 'domador',
    'batedora': 'batedor',
    'cacadora de monstros': 'cacador de monstros',
    'maga de batalha': 'mago de batalha'
  };

  const ICONS = [
    { id: 'sword',  label: 'Espada' },
    { id: 'shield', label: 'Escudo' },
    { id: 'potion', label: 'Poção' },
    { id: 'bread',  label: 'Pão' },
    { id: 'ring',   label: 'Anel' },
    { id: 'gem',    label: 'Gema' },
    { id: 'book',   label: 'Livro' },
    { id: 'key',    label: 'Chave' },
    { id: 'herb',   label: 'Erva' },
    { id: 'coin',   label: 'Moeda' },
    { id: 'scroll', label: 'Pergaminho' },
    { id: 'boots',  label: 'Botas' },
    { id: 'flag',   label: 'Bandeira' },
    { id: 'anvil',  label: 'Bigorna' },
    { id: 'mug',    label: 'Caneca' },
    { id: 'ruins',  label: 'Ruínas' },
    { id: 'water',  label: 'Água' },
    { id: 'tree',   label: 'Árvore' }
  ];

  const DEFAULT_STATE = {
    version: STATE_VERSION,
    character: {
      name: 'Aria',
      class: 'Patrulheira',
      race: 'Meio-elfa',
      level: 3,
      hp: 24,
      hpMax: 30,
      xp: 340,
      xpMax: 600,
      attributes: { for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0 },
      avatar: DEFAULT_AVATAR
    },
    inventory: {
      coins: 47,
      items: [
        { id: 'it-1', name: 'Espada Curta', icon: 'sword', rarity: 'comum', qty: 1, desc: 'Herança do seu velho mestre. Ainda tem um fio decente.' },
        { id: 'it-2', name: 'Escudo de Carvalho', icon: 'shield', rarity: 'incomum', qty: 1, desc: 'Pesado, mas já salvou mais ossos do que qualquer poção.' },
        { id: 'it-3', name: 'Poção de Cura', icon: 'potion', rarity: 'comum', qty: 3, desc: 'Recupera 2d4+2 de vida. Gosto de morango, infelizmente.' },
        { id: 'it-4', name: 'Pão de Mel', icon: 'bread', rarity: 'comum', qty: 2, desc: 'Feito pela vovó do mercado. Cura 1d4 de fome e 2d6 de saudade.' },
        { id: 'it-5', name: 'Anel de Prata', icon: 'ring', rarity: 'raro', qty: 1, desc: '+1 em Carisma ao negociar com moradores da vila.' },
        { id: 'it-6', name: 'Mapa Rasgado', icon: 'scroll', rarity: 'incomum', qty: 1, desc: 'Um trecho da Floresta Sombria. Falta a parte do "volte vivo".' },
        { id: 'it-7', name: 'Erva-Lunar', icon: 'herb', rarity: 'incomum', qty: 4, desc: 'Brilha fraco no escuro. Ingrediente de poções e chás suspeitos.' },
        { id: 'it-8', name: 'Chave de Bronze', icon: 'key', rarity: 'epico', qty: 1, desc: 'Combina com o portão das Ruínas de Pedra. Ninguém sabe de quem era.' }
      ]
    },
    map: {
      current: 'praca',
      locations: [
        { id: 'praca',   name: 'Praça da Vila',    x: 50, y: 52, icon: 'flag',   locked: false, desc: 'O coração de Ribeirão Claro. O poço central murmura histórias e o edital de missões fica pregado no carvalho.' },
        { id: 'ferraria', name: 'Ferraria',        x: 23, y: 30, icon: 'anvil',  locked: false, desc: 'Tomas trabalha até tarde. Dizem que ele conserta mais que ferraduras — conserta reputações.' },
        { id: 'mercado',  name: 'Mercado',         x: 76, y: 34, icon: 'coin',   locked: false, desc: 'Barracas de pano, cheiro de especiarias e o melhor pão de mel da região.' },
        { id: 'taverna',  name: 'Taverna do Javali', x: 31, y: 72, icon: 'mug',  locked: false, desc: 'O Javali Dourado serve sopa, rum e boatos em partes iguais.' },
        { id: 'lago',     name: 'Lago Quieto',     x: 14, y: 56, icon: 'water',  locked: false, desc: 'Água parada como vidro. À noite, dizem que se ouve um sino sob a superfície.' },
        { id: 'floresta', name: 'Floresta Sombria', x: 82, y: 72, icon: 'tree',  locked: true,  desc: 'As árvores crescem tortas e os caminhos mudam de lugar. Não entre sem uma boa fonte de luz.' },
        { id: 'ruinas',   name: 'Ruínas de Pedra', x: 55, y: 17, icon: 'ruins',  locked: true,  desc: 'Pedras antigas com símbolos que ninguém da vila sabe ler. A chave de bronze combina com o portão.' }
      ]
    },
    journal: {
      notes: 'Sessão 1 — Chegamos a Ribeirão Claro ao anoitecer. O sino do lago tocou três vezes, mas ninguém mais parece ter ouvido.',
      quests: [
        { id: 'q-1', text: 'Encontrar o ferreiro Tomas', done: true },
        { id: 'q-2', text: 'Colher 5 ervas-lunares', done: false },
        { id: 'q-3', text: 'Investigar as Ruínas de Pedra', done: false },
        { id: 'q-4', text: 'Pagar a dívida da Taverna (20 moedas)', done: true },
        { id: 'q-5', text: 'Descobrir quem deixou a chave de bronze', done: false }
      ]
    }
  };

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function uid() {
    return 'r-' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  }

  function slug(text) {
    return String(text || 'ficha')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'ficha';
  }

  function modifier(value) {
    return Math.floor((Number(value) - 10) / 2);
  }

  /* Normaliza o nome para comparar raça/classe sem acento e sem caixa. */
  function choiceKey(text) {
    return String(text || '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .replace(/\s+/g, ' ');
  }

  /* Procura o bônus pelo nome exato, por apelido ou pela troca de vogal
     final (Meio-elfa → meio elfo, Patrulheira → patrulheiro). */
  function resolveChoice(name, table) {
    const key = choiceKey(name);
    if (!key) return '';
    if (table[key]) return key;
    if (CHOICE_ALIASES[key] && table[CHOICE_ALIASES[key]]) return CHOICE_ALIASES[key];

    const words = key.split(' ');
    const last = words[words.length - 1];
    if (last.endsWith('a')) {
      words[words.length - 1] = last.slice(0, -1) + 'o';
      const candidate = words.join(' ');
      if (table[candidate]) return candidate;
      if (CHOICE_ALIASES[candidate] && table[CHOICE_ALIASES[candidate]]) {
        return CHOICE_ALIASES[candidate];
      }
    }
    return '';
  }

  function bonusSources(character) {
    const raceKey = resolveChoice(character && character.race, RACE_BONUSES);
    const classKey = resolveChoice(character && character.class, CLASS_BONUSES);
    return {
      raceKey: raceKey,
      classKey: classKey,
      race: raceKey ? RACE_BONUSES[raceKey] : null,
      class: classKey ? CLASS_BONUSES[classKey] : null
    };
  }

  /* Composição do atributo: base 10 + ajuste livre + raça + classe.
     O ajuste livre é o que os botões −/+ alteram (itens, poções etc.). */
  function attributeBreakdown(character, key) {
    const manual = character && character.attributes
      ? (Number(character.attributes[key]) || 0)
      : 0;
    const sources = bonusSources(character);
    const race = sources.race ? (sources.race[key] || 0) : 0;
    const classBonus = sources.class ? (sources.class[key] || 0) : 0;
    const rawTotal = BASE_ATTRIBUTE + manual + race + classBonus;
    return {
      base: BASE_ATTRIBUTE,
      manual: manual,
      race: race,
      classBonus: classBonus,
      total: clamp(rawTotal, ATTRIBUTE_MIN, ATTRIBUTE_MAX)
    };
  }

  function effectiveAttributes(character) {
    const result = {};
    ATTRIBUTES.forEach((attr) => {
      result[attr.key] = attributeBreakdown(character, attr.key).total;
    });
    return result;
  }

  /* Altera só o ajuste livre, mantendo o total entre 1 e 30. */
  function adjustManualAttribute(character, key, delta) {
    const current = attributeBreakdown(character, key);
    const min = ATTRIBUTE_MIN - BASE_ATTRIBUTE - current.race - current.classBonus;
    const max = ATTRIBUTE_MAX - BASE_ATTRIBUTE - current.race - current.classBonus;
    character.attributes[key] = clamp(current.manual + Number(delta || 0), min, max);
    return character.attributes[key];
  }

  function createDefault() {
    return clone(DEFAULT_STATE);
  }

  function normalizeItem(item, index) {
    if (!item || typeof item !== 'object') return null;
    const knownIcon = ICONS.some((i) => i.id === item.icon);
    return {
      id: typeof item.id === 'string' && item.id ? item.id : uid(),
      name: String(item.name || 'Item ' + (index + 1)).trim().slice(0, 40),
      icon: knownIcon ? item.icon : 'gem',
      rarity: RARITIES[item.rarity] ? item.rarity : 'comum',
      qty: clamp(Math.round(Number(item.qty) || 1), 1, 99),
      desc: String(item.desc || '').slice(0, 200)
    };
  }

  function normalizeLocation(loc, index) {
    if (!loc || typeof loc !== 'object') return null;
    const knownIcon = ICONS.some((i) => i.id === loc.icon);
    return {
      id: String(loc.id || 'loc-' + index),
      name: String(loc.name || 'Local ' + (index + 1)).trim().slice(0, 40),
      x: clamp(Number(loc.x) || 50, 6, 94),
      y: clamp(Number(loc.y) || 50, 10, 90),
      icon: knownIcon ? loc.icon : 'flag',
      locked: Boolean(loc.locked),
      desc: String(loc.desc || '').slice(0, 240)
    };
  }

  function fallbackAvatar() {
    return { w: AVATAR_WIDTH, h: AVATAR_HEIGHT, pixels: AVATAR_TEMPLATE.slice() };
  }

  function normalizeAvatar(raw) {
    if (!raw || typeof raw !== 'object') return fallbackAvatar();
    const w = Math.round(Number(raw.w));
    const h = Math.round(Number(raw.h));
    if (w !== AVATAR_WIDTH || h !== AVATAR_HEIGHT ||
        !Array.isArray(raw.pixels) || raw.pixels.length !== AVATAR_CELLS) {
      return fallbackAvatar();
    }
    const pixels = new Array(AVATAR_CELLS);
    let validColors = 0;
    let invalidCells = 0;
    for (let i = 0; i < AVATAR_CELLS; i += 1) {
      const value = raw.pixels[i];
      if (typeof value === 'string' && HEX_COLOR.test(value)) {
        pixels[i] = value.toLowerCase();
        validColors += 1;
      } else {
        pixels[i] = null;
        if (value !== null && value !== undefined) invalidCells += 1;
      }
    }
    if (!validColors && invalidCells) return fallbackAvatar();
    return { w: AVATAR_WIDTH, h: AVATAR_HEIGHT, pixels: pixels };
  }

  function normalizeQuest(quest) {
    if (typeof quest === 'string') {
      return { id: uid(), text: quest.trim().slice(0, 120), done: false };
    }
    if (!quest || typeof quest !== 'object') return null;
    const text = String(quest.text || '').trim().slice(0, 120);
    if (!text) return null;
    return {
      id: typeof quest.id === 'string' && quest.id ? quest.id : uid(),
      text: text,
      done: Boolean(quest.done)
    };
  }

  function normalize(raw) {
    const base = createDefault();
    if (!raw || typeof raw !== 'object') return base;

    const char = raw.character && typeof raw.character === 'object' ? raw.character : {};
    const inv = raw.inventory && typeof raw.inventory === 'object' ? raw.inventory : {};
    const map = raw.map && typeof raw.map === 'object' ? raw.map : {};
    const journal = raw.journal && typeof raw.journal === 'object' ? raw.journal : {};

    const state = {
      version: STATE_VERSION,
      character: {
        name: String(char.name || base.character.name).slice(0, 32),
        class: String(char.class || base.character.class).slice(0, 24),
        race: String(char.race || base.character.race).slice(0, 24),
        level: clamp(Math.round(Number(char.level) || 1), 1, 20),
        hpMax: clamp(Math.round(Number(char.hpMax) || 30), 1, 999),
        hp: 0,
        xp: clamp(Math.round(Number(char.xp) || 0), 0, 999999),
        xpMax: clamp(Math.round(Number(char.xpMax) || 100), 10, 999999),
        attributes: {},
        avatar: normalizeAvatar(char.avatar)
      },
      inventory: {
        coins: clamp(Math.round(Number(inv.coins) || 0), 0, 999999),
        items: []
      },
      map: {
        current: '',
        locations: []
      },
      journal: {
        notes: String(journal.notes || '').slice(0, 4000),
        quests: []
      }
    };

    const attrs = char.attributes && typeof char.attributes === 'object' ? char.attributes : {};
    const legacyAbsolute = (Number(raw.version) || 1) < 3;
    const sources = bonusSources(state.character);
    ATTRIBUTES.forEach((attr) => {
      const parsed = Number(attrs[attr.key]);
      let manual;
      if (legacyAbsolute) {
        /* v1/v2 guardavam o valor final. Converte para um ajuste que
           preserva o total antigo e soma os bônus novos por cima. */
        const oldTotal = Number.isFinite(parsed)
          ? clamp(Math.round(parsed), ATTRIBUTE_MIN, ATTRIBUTE_MAX)
          : BASE_ATTRIBUTE;
        const race = sources.race ? (sources.race[attr.key] || 0) : 0;
        const classBonus = sources.class ? (sources.class[attr.key] || 0) : 0;
        manual = oldTotal - BASE_ATTRIBUTE - race - classBonus;
      } else {
        manual = Number.isFinite(parsed) ? Math.round(parsed) : 0;
      }
      state.character.attributes[attr.key] = clamp(manual, MANUAL_MIN, MANUAL_MAX);
    });
    state.character.hp = clamp(Math.round(Number(char.hp) || 0), 0, state.character.hpMax);

    if (Array.isArray(inv.items)) {
      state.inventory.items = inv.items.map(normalizeItem).filter(Boolean).slice(0, MAX_ITEMS);
    } else {
      state.inventory.items = base.inventory.items;
    }

    if (Array.isArray(map.locations) && map.locations.length) {
      state.map.locations = map.locations.map(normalizeLocation).filter(Boolean);
    } else {
      state.map.locations = base.map.locations;
    }
    const currentExists = state.map.locations.some((loc) => loc.id === map.current);
    state.map.current = currentExists
      ? map.current
      : (state.map.locations[0] ? state.map.locations[0].id : '');

    if (Array.isArray(journal.quests)) {
      state.journal.quests = journal.quests.map(normalizeQuest).filter(Boolean);
    } else {
      state.journal.quests = base.journal.quests;
    }

    return state;
  }

  function load() {
    try {
      const raw = global.localStorage.getItem(SAVE_KEY);
      if (!raw) return createDefault();
      return normalize(JSON.parse(raw));
    } catch (err) {
      console.warn('[RIDER] Não foi possível carregar a ficha:', err);
      return createDefault();
    }
  }

  function save(state) {
    try {
      global.localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      return true;
    } catch (err) {
      console.warn('[RIDER] Não foi possível salvar a ficha:', err);
      return false;
    }
  }

  function addXp(state, amount) {
    let levels = 0;
    if (state.character.level >= 20) {
      state.character.xp = Math.min(state.character.xpMax, state.character.xp + amount);
      return 0;
    }
    state.character.xp += amount;
    while (state.character.xp >= state.character.xpMax && state.character.level < 20) {
      state.character.xp -= state.character.xpMax;
      state.character.level = Math.min(20, state.character.level + 1);
      state.character.xpMax = Math.round((state.character.xpMax * 1.35) / 10) * 10;
      state.character.hpMax += 4;
      state.character.hp = state.character.hpMax;
      levels += 1;
      if (state.character.level >= 20) {
        state.character.xp = 0;
        break;
      }
    }
    return levels;
  }

  global.Rider = {
    SAVE_KEY: SAVE_KEY,
    STATE_VERSION: STATE_VERSION,
    BASE_ATTRIBUTE: BASE_ATTRIBUTE,
    ATTRIBUTE_MIN: ATTRIBUTE_MIN,
    ATTRIBUTE_MAX: ATTRIBUTE_MAX,
    MAX_ITEMS: MAX_ITEMS,
    AVATAR_WIDTH: AVATAR_WIDTH,
    AVATAR_HEIGHT: AVATAR_HEIGHT,
    AVATAR_TEMPLATE: AVATAR_TEMPLATE,
    DEFAULT_AVATAR: DEFAULT_AVATAR,
    normalizeAvatar: normalizeAvatar,
    RARITIES: RARITIES,
    ATTRIBUTES: ATTRIBUTES,
    ICONS: ICONS,
    RACES: RACES,
    CLASSES: CLASSES,
    RACE_BONUSES: RACE_BONUSES,
    CLASS_BONUSES: CLASS_BONUSES,
    createDefault: createDefault,
    normalize: normalize,
    load: load,
    save: save,
    addXp: addXp,
    modifier: modifier,
    choiceKey: choiceKey,
    resolveChoice: resolveChoice,
    bonusSources: bonusSources,
    attributeBreakdown: attributeBreakdown,
    effectiveAttributes: effectiveAttributes,
    adjustManualAttribute: adjustManualAttribute,
    clamp: clamp,
    uid: uid,
    slug: slug
  };
})(window);
