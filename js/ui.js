/* RIDER — renderização das abas */
(function (global) {
  'use strict';

  const Rider = global.Rider;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const PALETTE = {
    o: '#241407',
    w: '#E4EDF2',
    W: '#9FB3C0',
    s: '#C7D2D8',
    g: '#E8B44A',
    G: '#B9852F',
    b: '#8A5A2B',
    B: '#B07B43',
    h: '#FFF1C9',
    r: '#B5453B',
    R: '#E07167',
    p: '#7A4CA8',
    P: '#A87CD0',
    c: '#7E9FA3',
    C: '#B7D2D2',
    n: '#4F8B4A',
    N: '#7FB36A',
    e: '#F2C9A0',
    f: '#F2C9A0',
    E: '#241407',
    m: '#A8322D',
    k: '#1B1108',
    H: '#3A2412',
    K: '#5E3A20',
    q: '#9A6A3D'
  };

  const SPRITES = {
    sword: [
      '.....oo.....',
      '....owWo....',
      '....owWo....',
      '....owWo....',
      '....owWo....',
      '....owWo....',
      '....owWo....',
      '...oowWoo...',
      '..ogggggo...',
      '...ooboo....',
      '....obo.....',
      '....ooo.....'
    ],
    shield: [
      '............',
      '..oooooooo..',
      '.osssssssso.',
      '.osswssssso.',
      '.osswssssso.',
      '.osswssssso.',
      '..osssssso..',
      '..osssssso..',
      '...osssso...',
      '....oso.....',
      '.....o......',
      '............'
    ],
    potion: [
      '............',
      '....oooo....',
      '....o..o....',
      '....o..o....',
      '...oooooo...',
      '..orrrrrro..',
      '.orrhhrrrro.',
      '.orrrrrrrro.',
      '.orrrrrrrro.',
      '..orrrrrro..',
      '...oooooo...',
      '............'
    ],
    bread: [
      '............',
      '............',
      '...oooooo...',
      '..obbbbbbo..',
      '.obbhbbbbbo.',
      '.obbbbbbbbo.',
      '.obbbbbbbbo.',
      '..obbbbbbo..',
      '...oooooo...',
      '............',
      '............',
      '............'
    ],
    ring: [
      '.....oo.....',
      '....oggo....',
      '...oghhgo...',
      '...oghhgo...',
      '....oggo....',
      '.....oo.....',
      '....o..o....',
      '...o....o...',
      '..o......o..',
      '..o......o..',
      '...o....o...',
      '....oooo....'
    ],
    gem: [
      '............',
      '...oooooo...',
      '..oppppppo..',
      '.opphpppppo.',
      '.oppppppppo.',
      '..oppppppo..',
      '...oppppo...',
      '....oppo....',
      '.....oo.....',
      '............',
      '............',
      '............'
    ],
    book: [
      '............',
      '.oooooooooo.',
      '.obbbbbbbbo.',
      '.obhhhhhhbo.',
      '.obbbbbbbbo.',
      '.obhhhhhhbo.',
      '.obbbbbbbbo.',
      '.obhhhhhhbo.',
      '.obbbbbbbbo.',
      '.oooooooooo.',
      '............',
      '............'
    ],
    key: [
      '............',
      '....oooo....',
      '...oggggo...',
      '...ogoogo...',
      '...oggggo...',
      '....oggo....',
      '.....ogo....',
      '.....ogo....',
      '.....ogoo...',
      '.....og.o...',
      '.....ooo....',
      '............'
    ],
    herb: [
      '............',
      '.......oo...',
      '......onno..',
      '.....onnno..',
      '....onnno...',
      '...onnno....',
      '..onnno.....',
      '.onnno......',
      '.onno.......',
      '.oo.........',
      '............',
      '............'
    ],
    coin: [
      '............',
      '....oooo....',
      '..ooggggoo..',
      '.oggghggggo.',
      '.oggghggggo.',
      '.oggggggggo.',
      '.oggggggggo.',
      '..ooggggoo..',
      '....oooo....',
      '............',
      '............',
      '............'
    ],
    scroll: [
      '............',
      '.oooooooooo.',
      '.ohhhhhhhho.',
      '.ohhhhhhhho.',
      '.obbbbbbbbo.',
      '.ohhhhhhhho.',
      '.ohhhhhhhho.',
      '.obbbbbbbbo.',
      '.ohhhhhhhho.',
      '.oooooooooo.',
      '............',
      '............'
    ],
    boots: [
      '............',
      '............',
      '...ooo......',
      '..obbbo.....',
      '..obbbo.....',
      '..obbbo.....',
      '..obbbboo...',
      '..obbbbbbo..',
      '..oooooooo..',
      '............',
      '............',
      '............'
    ],
    flag: [
      '..o.........',
      '..ogggggo...',
      '..oggggggo..',
      '..oggogggo..',
      '..oggggggo..',
      '..ogggggo...',
      '..ogggo.....',
      '..oggo......',
      '..o.........',
      '..o.........',
      '..o.........',
      '..o.........'
    ],
    anvil: [
      '............',
      '............',
      '...oooooo...',
      '..osssssso..',
      '.osssssssso.',
      '.osssssssso.',
      '..osssssso..',
      '...osssso...',
      '...osssso...',
      '..osssssso..',
      '..oooooooo..',
      '............'
    ],
    mug: [
      '............',
      '..oooooo....',
      '..obbbbo....',
      '..obbbbo....',
      '.oooooooooo.',
      '.obbbbbbbbo.',
      '.obbbhbbbbo.',
      '.obbbbbbbbo.',
      '.obbbbbbbbo.',
      '..obbbbbbo..',
      '...oooooo...',
      '............'
    ],
    ruins: [
      '............',
      '..o.....o...',
      '.oso...oso..',
      '.oso...oso..',
      '.oso...oso..',
      '.osoo..oso..',
      '.osssoosso..',
      '.ossssssso..',
      '.ossssssso..',
      'oooooooooooo',
      '............',
      '............'
    ],
    water: [
      '............',
      '............',
      '...oooo.....',
      '..occcco....',
      '.occcccco...',
      '.occhcccco..',
      '..occccco...',
      '...oooo.....',
      '............',
      '............',
      '............',
      '............'
    ],
    tree: [
      '.....oo.....',
      '....onno....',
      '...onnno....',
      '..onnnnno...',
      '.onnnnnnno..',
      '.onnnnnnno..',
      '..onnnnno...',
      '...onnno....',
      '....onno....',
      '.....bb.....',
      '....obbo....',
      '.....oo.....'
    ],
    lock: [
      '............',
      '...oooooo...',
      '..o......o..',
      '..o......o..',
      '.oooooooooo.',
      '.osssssssso.',
      '.osssssssso.',
      '.ossoossso..',
      '.ossoossso..',
      '.osssssssso.',
      '.oooooooooo.',
      '............'
    ],
    helmet: [
      '............',
      '...oooooo...',
      '..oggggggo..',
      '.oggggggggo.',
      '.oggffffggo.',
      '.oggfEEfggo.',
      '.oggffffggo.',
      '.oggggggggo.',
      '..oggggggo..',
      '...oggggo...',
      '....oooo....',
      '............'
    ],
    backpack: [
      '............',
      '....oooo....',
      '...oBBBBo...',
      '..oBBBBBBo..',
      '..oBBBBBBo..',
      '.oBBBBBBBBo.',
      '.oBBBBBBBBo.',
      '.oBboobBBo..',
      '.oBBBBBBBBo.',
      '..oooooooo..',
      '............',
      '............'
    ],
    map: [
      '............',
      '.oooooooooo.',
      '.ohhhhhhhho.',
      '.ohhoohhhho.',
      '.ohhhhhohho.',
      '.ohohhhhhho.',
      '.ohhhhoohho.',
      '.ohhhhhhhho.',
      '.ohhoohhhho.',
      '.oooooooooo.',
      '............',
      '............'
    ],
    treeBrand: [
      '.......oo.......',
      '......onnno.....',
      '.....onnnnno....',
      '...onnnnnnnno...',
      '..onnnnnnnnnno..',
      '..onnnnnnnnnno..',
      '.onnnnnnnnnnnno.',
      '.onnnnnnnnnnnno.',
      '.onnnnnnnnnnnno.',
      '..onnnnnnnnnno..',
      '...onnnnnnnno...',
      '....onnnnnno....',
      '......obbo......',
      '......obbo......',
      '.....oobboo.....',
      '....oooooooo....'
    ]
  };

  const svgCache = new Map();
  const avatarCache = new Map();
  let lastState = null;
  let tooltipEl = null;
  let toastTimer = null;

  function sprite(name, size, className) {
    const def = SPRITES[name];
    if (!def) return '';
    const key = name + ':' + (size || 24) + ':' + (className || '');
    if (svgCache.has(key)) return svgCache.get(key);
    const width = Math.max.apply(null, def.map((row) => row.length));
    const height = def.length;
    let rects = '';
    for (let y = 0; y < height; y += 1) {
      const row = def[y];
      let x = 0;
      while (x < row.length) {
        const ch = row[x];
        if (ch === '.' || !PALETTE[ch]) { x += 1; continue; }
        let run = 1;
        while (x + run < row.length && row[x + run] === ch) run += 1;
        rects += '<rect x="' + x + '" y="' + y + '" width="' + run + '" height="1" fill="' + PALETTE[ch] + '"/>';
        x += run;
      }
    }
    const svg = '<svg class="sprite ' + (className || '') + '" viewBox="0 0 ' + width + ' ' + height + '" width="' + (size || 24) + '" height="' + (size || 24) + '" aria-hidden="true" focusable="false" shape-rendering="crispEdges">' + rects + '</svg>';
    svgCache.set(key, svg);
    return svg;
  }

  function avatarSprite(avatar, size, className) {
    const data = Rider.normalizeAvatar(avatar);
    const key = 'avatar:' + (size || 160) + ':' + (className || '') + ':' + data.pixels.join(',');
    if (avatarCache.has(key)) return avatarCache.get(key);

    const w = data.w;
    const h = data.h;
    let rects = '';
    for (let y = 0; y < h; y += 1) {
      let x = 0;
      while (x < w) {
        const color = data.pixels[y * w + x];
        if (!color) { x += 1; continue; }
        let run = 1;
        while (x + run < w && data.pixels[y * w + x + run] === color) run += 1;
        rects += '<rect x="' + x + '" y="' + y + '" width="' + run + '" height="1" fill="' + color + '"/>';
        x += run;
      }
    }

    const svg = '<svg class="sprite avatar-sprite ' + (className || '') + '" viewBox="0 0 ' + w + ' ' + h + '" ' +
      'width="' + (size || 160) + '" height="' + Math.round((size || 160) * h / w) + '" ' +
      'aria-hidden="true" focusable="false" shape-rendering="crispEdges">' + rects + '</svg>';

    if (avatarCache.size > 120) avatarCache.clear();
    avatarCache.set(key, svg);
    return svg;
  }

  function esc(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function setValue(selector, value) {
    const el = $(selector);
    if (el && document.activeElement !== el) el.value = value;
  }

  function signed(value) {
    return (value > 0 ? '+' : '') + value;
  }

  function breakdownChips(b) {
    const parts = ['<span class="bd bd-base">' + b.base + ' base</span>'];
    if (b.race) {
      parts.push('<span class="bd bd-race' + (b.race < 0 ? ' is-neg' : '') + '">' +
        signed(b.race) + ' raça</span>');
    }
    if (b.classBonus) {
      parts.push('<span class="bd bd-class' + (b.classBonus < 0 ? ' is-neg' : '') + '">' +
        signed(b.classBonus) + ' classe</span>');
    }
    if (b.manual) {
      parts.push('<span class="bd bd-manual' + (b.manual < 0 ? ' is-neg' : '') + '">' +
        signed(b.manual) + ' livre</span>');
    }
    return parts.join('<span class="bd-sep" aria-hidden="true">·</span>');
  }

  function breakdownSentence(character, attr, b) {
    const parts = [b.base + ' base'];
    if (b.race) parts.push(signed(b.race) + ' de raça (' + (character.race || '—') + ')');
    if (b.classBonus) parts.push(signed(b.classBonus) + ' de classe (' + (character.class || '—') + ')');
    if (b.manual) parts.push(signed(b.manual) + ' livre');
    return attr.label + ': ' + parts.join(', ') + ' = ' + b.total;
  }

  function syncSelect(selector, value, list) {
    const el = $(selector);
    if (!el) return;
    $$('option[data-custom]', el).forEach((opt) => opt.remove());
    if (value && !list.includes(value)) {
      const opt = document.createElement('option');
      opt.value = value;
      opt.textContent = value;
      opt.dataset.custom = 'true';
      el.appendChild(opt);
    }
    if (document.activeElement !== el) el.value = value;
  }

  function init() {
    $('#brand-tree').innerHTML = sprite('treeBrand', 52);
    $$('[data-icon]').forEach((el) => {
      el.innerHTML = sprite(el.dataset.icon, 22);
    });

    const raritySelect = $('#item-rarity');
    if (raritySelect) {
      raritySelect.innerHTML = Object.keys(Rider.RARITIES)
        .map((key) => '<option value="' + key + '">' + Rider.RARITIES[key].label + '</option>')
        .join('');
    }

    const rarityLegend = $('#rarity-legend');
    if (rarityLegend) {
      rarityLegend.innerHTML = Object.keys(Rider.RARITIES)
        .map((key) => {
          const rarity = Rider.RARITIES[key];
          return '<span class="rarity-key" style="--rarity:' + rarity.color + ';--rarity-ink:' + rarity.ink + '">' +
            '<span class="rarity-dot" aria-hidden="true"></span>' + esc(rarity.label) + '</span>';
        })
        .join('');
    }
    const iconSelect = $('#item-icon');
    if (iconSelect) {
      iconSelect.innerHTML = Rider.ICONS
        .map((icon) => '<option value="' + icon.id + '">' + icon.label + '</option>')
        .join('');
    }

    const classSelect = $('#char-class');
    if (classSelect) {
      classSelect.innerHTML = Rider.CLASSES
        .map((name) => '<option value="' + esc(name) + '">' + esc(name) + '</option>')
        .join('');
    }
    const raceSelect = $('#char-race');
    if (raceSelect) {
      raceSelect.innerHTML = Rider.RACES
        .map((name) => '<option value="' + esc(name) + '">' + esc(name) + '</option>')
        .join('');
    }

    const dateEl = $('#journal-date');
    if (dateEl) {
      dateEl.textContent = new Date().toLocaleDateString('pt-BR', {
        day: '2-digit', month: 'long', year: 'numeric'
      });
    }

    buildStats();
    bindTooltip();
    window.addEventListener('scroll', hideTooltip, true);
    window.addEventListener('resize', hideTooltip);
  }

  function buildStats() {
    const grid = $('#stats-grid');
    if (!grid || grid.children.length) return;
    grid.innerHTML = Rider.ATTRIBUTES.map((attr) => (
      '<div class="stat" data-stat="' + attr.key + '">' +
        '<span class="stat-abbr">' + attr.abbr + '</span>' +
        '<div class="stat-row">' +
          '<button type="button" class="stat-btn" data-step="-1" aria-label="Diminuir ' + attr.label + '">−</button>' +
          '<strong class="stat-value">10</strong>' +
          '<button type="button" class="stat-btn" data-step="1" aria-label="Aumentar ' + attr.label + '">+</button>' +
        '</div>' +
        '<div class="stat-foot"><span class="stat-name">' + attr.label + '</span><span class="stat-mod">+0</span></div>' +
        '<div class="stat-break" aria-hidden="true"></div>' +
      '</div>'
    )).join('');
  }

  function renderCharacter(state) {
    const c = state.character;
    setValue('#char-name', c.name);
    syncSelect('#char-class', c.class, Rider.CLASSES);
    syncSelect('#char-race', c.race, Rider.RACES);
    setValue('#char-level', c.level);
    setValue('#char-hp-max', c.hpMax);

    $('#level-badge').textContent = 'Nv ' + c.level;
    $('#portrait-tag').textContent = c.race || 'Aventureiro';
    $('#portrait-sprite').innerHTML = avatarSprite(c.avatar, 160, 'portrait-art');
    $('#char-prof').textContent = '+' + (2 + Math.floor((c.level - 1) / 4));

    const hpPct = Math.max(0, Math.min(100, (c.hp / Math.max(1, c.hpMax)) * 100));
    $('#hp-value').textContent = c.hp + ' / ' + c.hpMax;
    $('#hp-fill').style.width = hpPct + '%';
    const hpBar = $('#hp-bar');
    hpBar.setAttribute('aria-valuemax', c.hpMax);
    hpBar.setAttribute('aria-valuenow', c.hp);
    hpBar.classList.toggle('is-low', hpPct <= 25);

    const xpPct = Math.max(0, Math.min(100, (c.xp / Math.max(1, c.xpMax)) * 100));
    $('#xp-value').textContent = c.xp + ' / ' + c.xpMax;
    $('#xp-fill').style.width = xpPct + '%';
    const xpBar = $('#xp-bar');
    xpBar.setAttribute('aria-valuemax', c.xpMax);
    xpBar.setAttribute('aria-valuenow', c.xp);
    $('#xp-hint').textContent = Math.max(0, c.xpMax - c.xp) + ' XP para o próximo nível';

    $$('#stats-grid .stat').forEach((el) => {
      const key = el.dataset.stat;
      const attr = Rider.ATTRIBUTES.find((item) => item.key === key) || { key: key, label: key };
      const breakdown = Rider.attributeBreakdown(c, key);
      const mod = Rider.modifier(breakdown.total);
      $('.stat-value', el).textContent = breakdown.total;
      const modEl = $('.stat-mod', el);
      modEl.textContent = (mod >= 0 ? '+' : '') + mod;
      modEl.classList.toggle('is-neg', mod < 0);

      const breakEl = $('.stat-break', el);
      if (breakEl) breakEl.innerHTML = breakdownChips(breakdown);
      const sentence = breakdownSentence(c, attr, breakdown);
      el.title = sentence;
      el.setAttribute('aria-label', sentence);
    });
  }

  function renderInventory(state) {
    hideTooltip();
    const inv = state.inventory;
    setValue('#coin-count', inv.coins);
    $('#inventory-count').textContent = inv.items.length + '/' + Rider.MAX_ITEMS;

    const slots = inv.items.map((item) => {
      const rarity = Rider.RARITIES[item.rarity] || Rider.RARITIES.comum;
      return '<button type="button" class="slot" data-item-id="' + esc(item.id) + '" ' +
        'style="--rarity:' + rarity.color + ';--rarity-ink:' + rarity.ink + '" ' +
        'aria-label="' + esc(item.name) + (item.qty > 1 ? ' (x' + item.qty + ')' : '') + ', ' + esc(rarity.label) + '">' +
        '<span class="slot-icon">' + sprite(item.icon, 40) + '</span>' +
        (item.qty > 1 ? '<span class="slot-qty">' + item.qty + '</span>' : '') +
        '<span class="slot-rarity" aria-hidden="true"></span>' +
      '</button>';
    });

    for (let i = inv.items.length; i < Rider.MAX_ITEMS; i += 1) {
      slots.push('<div class="slot slot-empty" aria-hidden="true"></div>');
    }
    $('#slots').innerHTML = slots.join('');
  }

  function renderMap(state) {
    const map = state.map;
    $('#map-pins').innerHTML = map.locations.map((loc) => {
      const classes = ['map-pin'];
      if (loc.locked) classes.push('is-locked');
      if (loc.id === map.current) classes.push('is-current');
      return '<button type="button" class="' + classes.join(' ') + '" data-loc-id="' + esc(loc.id) + '" ' +
        'style="left:' + loc.x + '%;top:' + loc.y + '%" aria-pressed="' + (loc.id === map.current) + '" ' +
        'aria-label="' + esc(loc.name) + (loc.locked ? ' (selado)' : '') + '">' +
        '<span class="pin-medal">' + sprite(loc.icon, 26) +
          (loc.locked ? '<span class="pin-lock">' + sprite('lock', 12) + '</span>' : '') +
        '</span>' +
        '<span class="pin-label">' + esc(loc.name) + '</span>' +
      '</button>';
    }).join('');

    renderLocationDetail(state);
  }

  function renderLocationDetail(state) {
    const detail = $('#location-detail');
    const loc = state.map.locations.find((item) => item.id === state.map.current);
    if (!loc) {
      detail.innerHTML = '<p class="empty-note">Selecione um local no mapa.</p>';
      return;
    }
    const isCurrent = loc.id === state.map.current;
    detail.innerHTML =
      '<div class="loc-icon">' + sprite(loc.icon, 28) + '</div>' +
      '<div class="loc-info">' +
        '<div class="loc-title">' +
          '<h4>' + esc(loc.name) + '</h4>' +
          '<span class="pill ' + (loc.locked ? 'pill-locked' : 'pill-open') + '">' + (loc.locked ? 'Selado' : 'Aberto') + '</span>' +
          (isCurrent ? '<span class="pill pill-current">Selecionado</span>' : '') +
        '</div>' +
        '<p>' + esc(loc.desc) + '</p>' +
      '</div>' +
      '<button type="button" class="btn btn-small ' + (loc.locked ? 'btn-copper' : 'btn-ghost') + '" data-lock-toggle="' + esc(loc.id) + '">' +
        (loc.locked ? 'Destrancar' : 'Selar local') +
      '</button>';
  }

  function renderJournal(state) {
    const quests = state.journal.quests;
    const done = quests.filter((quest) => quest.done).length;
    const progress = $('#quest-progress');
    progress.textContent = done + '/' + quests.length + ' missões';
    progress.classList.toggle('is-complete', quests.length > 0 && done === quests.length);

    $('#quests').innerHTML = quests.length
      ? quests.map((quest) => (
        '<div class="quest ' + (quest.done ? 'is-done' : '') + '" data-quest-id="' + esc(quest.id) + '">' +
          '<button type="button" class="quest-check" role="checkbox" aria-checked="' + quest.done + '" ' +
            'data-quest-toggle="' + esc(quest.id) + '" aria-label="' + (quest.done ? 'Reabrir' : 'Concluir') + ': ' + esc(quest.text) + '"></button>' +
          '<span class="quest-text">' + esc(quest.text) + '</span>' +
          '<button type="button" class="quest-del" data-quest-del="' + esc(quest.id) + '" aria-label="Remover missão">×</button>' +
        '</div>'
      )).join('')
      : '<p class="empty-note">Nenhuma missão ainda. Anote o próximo passo da aventura.</p>';

    setValue('#journal-notes', state.journal.notes);
  }

  function renderAll(state) {
    lastState = state;
    buildStats();
    renderCharacter(state);
    renderInventory(state);
    renderMap(state);
    renderJournal(state);
  }

  /* ---------- Tooltip ---------- */

  function ensureTooltip() {
    if (!tooltipEl) tooltipEl = $('#item-tooltip');
    return tooltipEl;
  }

  function bindTooltip() {
    const slots = $('#slots');
    if (!slots) return;

    slots.addEventListener('pointerover', (event) => {
      const slot = event.target.closest('.slot[data-item-id]');
      if (!slot || !lastState) return;
      const item = lastState.inventory.items.find((entry) => entry.id === slot.dataset.itemId);
      if (item) showTooltip(slot, item);
    });
    slots.addEventListener('pointerout', (event) => {
      const slot = event.target.closest('.slot[data-item-id]');
      if (!slot) return;
      if (event.relatedTarget && slot.contains(event.relatedTarget)) return;
      hideTooltip();
    });
    slots.addEventListener('focusin', (event) => {
      const slot = event.target.closest('.slot[data-item-id]');
      if (!slot || !lastState) return;
      const item = lastState.inventory.items.find((entry) => entry.id === slot.dataset.itemId);
      if (item) showTooltip(slot, item);
    });
    slots.addEventListener('focusout', hideTooltip);
  }

  function showTooltip(slot, item) {
    const tip = ensureTooltip();
    const rarity = Rider.RARITIES[item.rarity] || Rider.RARITIES.comum;
    tip.style.setProperty('--rarity', rarity.color);
    tip.style.setProperty('--rarity-ink', rarity.ink);
    tip.innerHTML =
      '<div class="tooltip-top">' + sprite(item.icon, 28) +
        '<span class="tooltip-name">' + esc(item.name) + (item.qty > 1 ? ' ×' + item.qty : '') + '</span>' +
      '</div>' +
      '<span class="tooltip-rarity">' + esc(rarity.label) + '</span>' +
      '<p class="tooltip-desc">' + esc(item.desc || 'Sem descrição.') + '</p>' +
      '<div class="tooltip-foot">Clique para editar</div>';
    tip.classList.add('is-visible');
    tip.setAttribute('aria-hidden', 'false');

    const rect = slot.getBoundingClientRect();
    const width = tip.offsetWidth;
    const height = tip.offsetHeight;
    let left = rect.left + rect.width / 2 - width / 2;
    left = Math.max(8, Math.min(window.innerWidth - width - 8, left));
    let top = rect.top - height - 10;
    if (top < 8) top = rect.bottom + 10;
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
  }

  function hideTooltip() {
    const tip = ensureTooltip();
    if (!tip) return;
    tip.classList.remove('is-visible');
    tip.setAttribute('aria-hidden', 'true');
  }

  function showToast(message, tone) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.dataset.tone = tone || 'success';
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2800);
  }

  global.RiderUI = {
    init: init,
    renderAll: renderAll,
    renderCharacter: renderCharacter,
    renderInventory: renderInventory,
    renderMap: renderMap,
    renderJournal: renderJournal,
    sprite: sprite,
    avatarSprite: avatarSprite,
    showToast: showToast
  };
})(window);
