/* RIDER — editor de avatar pixel art */
(function (global) {
  'use strict';

  const Rider = global.Rider;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const WIDTH = Rider.AVATAR_WIDTH;
  const HEIGHT = Rider.AVATAR_HEIGHT;
  const CELLS = WIDTH * HEIGHT;
  const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

  const PALETTE_GROUPS = [
    {
      label: 'Pele',
      colors: ['#F2C9A0', '#D9A87C', '#B47B52', '#8A5636', '#5C3620', '#F7DCC0']
    },
    {
      label: 'Cabelo',
      colors: ['#3A2412', '#5E3A20', '#8A5A2B', '#C9A05C', '#E8D6A8', '#6B6B6B', '#241407']
    },
    {
      label: 'Roupa',
      colors: ['#33705A', '#4E8B72', '#1F4D3A', '#2F6B8A', '#4A6FA5', '#7A4BA8', '#A63A30', '#D9A441', '#F2E4C4']
    },
    {
      label: 'Couro & metal',
      colors: ['#6E4A2A', '#4A4034', '#8A8A8A', '#C9C2B4', '#D9A441', '#AE5C2A', '#FFFAEF']
    }
  ];

  const TOOL_HINTS = {
    pencil: 'Clique ou arraste para pintar.',
    eraser: 'Clique ou arraste para apagar.',
    fill: 'Clique para preencher a área conectada.',
    picker: 'Clique em um pixel para copiar a cor.'
  };

  let modal = null;
  let board = null;
  let grid = null;
  let guide = null;
  let cursorEl = null;
  let positionEl = null;
  let hintEl = null;
  let colorInput = null;
  let hexInput = null;
  let previewEl = null;
  let paletteEl = null;
  let recentEl = null;
  let guideToggle = null;

  let cells = [];
  let guideCells = [];
  let toolButtons = [];
  let undoBtn = null;
  let redoBtn = null;

  let currentColor = '#33705A';
  let currentTool = 'pencil';
  let recentColors = [];

  let draft = null;
  let initialPixels = null;
  let snapshots = [];
  let snapIndex = 0;
  let cursorIndex = 0;
  let painting = false;
  let strokeDirty = false;
  let lastPaintIndex = -1;
  let saved = false;
  let onSaveCb = null;
  let bound = false;
  let previewFrame = 0;

  /* ---------- Inicialização ---------- */

  function init() {
    if (bound) return;
    modal = $('#avatar-dialog');
    if (!modal) return;
    bound = true;

    board = $('#avatar-board');
    grid = $('#avatar-grid');
    guide = $('#avatar-guide');
    cursorEl = $('#avatar-cursor');
    positionEl = $('#avatar-position');
    hintEl = $('#avatar-hint');
    colorInput = $('#avatar-color');
    hexInput = $('#avatar-hex');
    previewEl = $('#avatar-preview');
    paletteEl = $('#avatar-palette');
    recentEl = $('#avatar-recent');
    guideToggle = $('#avatar-guide-toggle');
    undoBtn = $('#avatar-undo');
    redoBtn = $('#avatar-redo');
    toolButtons = $$('[data-avatar-tool]', modal);

    buildBoard();
    buildPalette();
    renderRecents();
    bind();
    selectColor(currentColor);
    setTool('pencil');
  }

  function buildBoard() {
    cells = [];
    guideCells = [];
    grid.innerHTML = '';
    guide.innerHTML = '';

    for (let i = 0; i < CELLS; i += 1) {
      const cell = document.createElement('div');
      cell.className = 'avatar-cell';
      cell.dataset.index = String(i);
      grid.appendChild(cell);
      cells.push(cell);

      const ghost = document.createElement('div');
      ghost.className = 'avatar-guide-cell';
      const templateColor = Rider.AVATAR_TEMPLATE[i];
      if (templateColor) ghost.style.backgroundColor = templateColor;
      guide.appendChild(ghost);
      guideCells.push(ghost);
    }
  }

  function buildPalette() {
    paletteEl.innerHTML = PALETTE_GROUPS.map((group) => (
      '<div class="palette-group">' +
        '<span class="palette-label">' + group.label + '</span>' +
        '<div class="palette-swatches">' +
          group.colors.map((color) => (
            '<button type="button" class="swatch" data-color="' + color + '" ' +
              'style="--swatch:' + color + '" title="' + color + '" ' +
              'aria-label="Cor ' + color + '"></button>'
          )).join('') +
        '</div>' +
      '</div>'
    )).join('');
  }

  function renderRecents() {
    if (!recentEl) return;
    if (!recentColors.length) {
      recentEl.innerHTML = '<span class="recent-empty">As últimas cores usadas aparecem aqui.</span>';
      return;
    }
    recentEl.innerHTML = recentColors.map((color) => (
      '<button type="button" class="swatch" data-color="' + color + '" ' +
        'style="--swatch:' + color + '" title="' + color + '" ' +
        'aria-label="Cor recente ' + color + '"></button>'
    )).join('');
    syncSelectedSwatch();
  }

  function bind() {
    $$('[data-avatar-close]', modal).forEach((btn) => {
      btn.addEventListener('click', requestClose);
    });

    modal.addEventListener('cancel', (event) => {
      event.preventDefault();
      requestClose();
    });

    modal.addEventListener('click', (event) => {
      if (event.target === modal) requestClose();
    });

    modal.addEventListener('close', resetAfterClose);
    $('#avatar-form').addEventListener('submit', saveAvatar);

    grid.addEventListener('pointerdown', onPointerDown);
    grid.addEventListener('pointermove', onPointerMove);
    grid.addEventListener('pointerup', onPointerUp);
    grid.addEventListener('pointercancel', onPointerUp);
    grid.addEventListener('lostpointercapture', onPointerUp);

    board.addEventListener('keydown', onKeyDown);
    board.addEventListener('focus', () => cursorEl.classList.add('is-visible'));
    board.addEventListener('blur', () => {
      if (!painting) cursorEl.classList.remove('is-visible');
    });

    paletteEl.addEventListener('click', onPaletteClick);
    recentEl.addEventListener('click', onPaletteClick);

    colorInput.addEventListener('input', () => {
      selectColor(colorInput.value);
    });
    hexInput.addEventListener('change', commitHex);
    hexInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        commitHex();
      }
    });

    toolButtons.forEach((btn) => {
      btn.addEventListener('click', () => setTool(btn.dataset.avatarTool));
    });

    undoBtn.addEventListener('click', undo);
    redoBtn.addEventListener('click', redo);
    $('#avatar-clear').addEventListener('click', clearAll);
    $('#avatar-reset').addEventListener('click', resetTemplate);

    guideToggle.addEventListener('change', () => {
      guide.classList.toggle('is-hidden', !guideToggle.checked);
    });
  }

  /* ---------- Abertura / fechamento ---------- */

  function open(avatar, onSave) {
    if (!bound) init();
    if (!modal || modal.open) return;

    const data = Rider.normalizeAvatar(avatar);
    draft = { w: WIDTH, h: HEIGHT, pixels: data.pixels.slice() };
    initialPixels = draft.pixels.slice();
    onSaveCb = typeof onSave === 'function' ? onSave : null;
    saved = false;
    painting = false;
    strokeDirty = false;
    lastPaintIndex = -1;

    applyAll(draft.pixels);
    resetHistory();
    selectColor(currentColor);
    setTool(currentTool);

    guideToggle.checked = true;
    guide.classList.remove('is-hidden');
    cursorIndex = Math.floor(HEIGHT / 2) * WIDTH + Math.floor(WIDTH / 2);
    setCursor(cursorIndex);
    renderPreview();

    modal.showModal();
    global.requestAnimationFrame(() => board.focus({ preventScroll: true }));
  }

  function requestClose() {
    if (!draft) {
      modal.close();
      return;
    }
    if (!saved && hasChanges()) {
      if (!global.confirm('Descartar as alterações do avatar?')) return;
    }
    modal.close();
  }

  function resetAfterClose() {
    painting = false;
    draft = null;
    initialPixels = null;
    onSaveCb = null;
    saved = false;
  }

  function saveAvatar(event) {
    event.preventDefault();
    if (!draft) return;
    const avatar = { w: WIDTH, h: HEIGHT, pixels: draft.pixels.slice() };
    const cb = onSaveCb;
    saved = true;
    modal.close();
    if (cb) cb(avatar);
  }

  function hasChanges() {
    if (!draft || !initialPixels) return false;
    for (let i = 0; i < CELLS; i += 1) {
      if (draft.pixels[i] !== initialPixels[i]) return true;
    }
    return false;
  }

  /* ---------- Pintura ---------- */

  function indexFromEvent(event) {
    const rect = board.getBoundingClientRect();
    if (!rect.width || !rect.height) return -1;
    if (event.clientX < rect.left || event.clientX >= rect.right ||
        event.clientY < rect.top || event.clientY >= rect.bottom) {
      return -1;
    }
    const x = Math.floor(((event.clientX - rect.left) / rect.width) * WIDTH);
    const y = Math.floor(((event.clientY - rect.top) / rect.height) * HEIGHT);
    return clampIndex(y * WIDTH + x);
  }

  function clampIndex(index) {
    return Rider.clamp(Math.round(index), 0, CELLS - 1);
  }

  function onPointerDown(event) {
    if (event.button !== undefined && event.button !== 0) return;
    const index = indexFromEvent(event);
    if (index < 0) return;

    event.preventDefault();
    board.focus({ preventScroll: true });
    setCursor(index);
    lastPaintIndex = -1;

    if (currentTool === 'picker') {
      pick(index);
      return;
    }

    painting = true;
    strokeDirty = false;
    grid.setPointerCapture(event.pointerId);
    useToolAt(index);
  }

  function onPointerMove(event) {
    const index = indexFromEvent(event);
    if (index >= 0) setCursor(index);
    if (!painting) return;
    if (currentTool !== 'pencil' && currentTool !== 'eraser') return;
    if (index < 0 || index === lastPaintIndex) return;
    event.preventDefault();
    paintLine(lastPaintIndex, index);
  }

  function paintLine(from, to) {
    if (from < 0) {
      useToolAt(to);
      return;
    }
    let x0 = from % WIDTH;
    let y0 = Math.floor(from / WIDTH);
    const x1 = to % WIDTH;
    const y1 = Math.floor(to / WIDTH);
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;

    while (true) {
      useToolAt(y0 * WIDTH + x0);
      if (x0 === x1 && y0 === y1) break;
      const doubled = 2 * err;
      if (doubled >= dy) { err += dy; x0 += sx; }
      if (doubled <= dx) { err += dx; y0 += sy; }
    }
  }

  function onPointerUp() {
    if (!painting) return;
    painting = false;
    commitStroke();
  }

  function useToolAt(index) {
    if (!draft) return;
    if (currentTool === 'pencil') {
      if (setPixel(index, currentColor)) {
        strokeDirty = true;
        addRecent(currentColor);
      }
    } else if (currentTool === 'eraser') {
      if (setPixel(index, null)) strokeDirty = true;
    } else if (currentTool === 'fill') {
      floodFill(index);
    } else if (currentTool === 'picker') {
      pick(index);
    }
    lastPaintIndex = index;
  }

  function setPixel(index, color) {
    if (!draft || draft.pixels[index] === color) return false;
    draft.pixels[index] = color;
    const cell = cells[index];
    if (cell) cell.style.backgroundColor = color || '';
    schedulePreview();
    return true;
  }

  function floodFill(start) {
    const target = draft.pixels[start];
    if (target === currentColor) return;

    const seen = new Uint8Array(CELLS);
    const stack = [start];
    seen[start] = 1;
    let changed = false;

    while (stack.length) {
      const index = stack.pop();
      if (draft.pixels[index] !== target) continue;
      if (setPixel(index, currentColor)) changed = true;

      const x = index % WIDTH;
      const y = Math.floor(index / WIDTH);
      if (x > 0 && !seen[index - 1]) { seen[index - 1] = 1; stack.push(index - 1); }
      if (x < WIDTH - 1 && !seen[index + 1]) { seen[index + 1] = 1; stack.push(index + 1); }
      if (y > 0 && !seen[index - WIDTH]) { seen[index - WIDTH] = 1; stack.push(index - WIDTH); }
      if (y < HEIGHT - 1 && !seen[index + WIDTH]) { seen[index + WIDTH] = 1; stack.push(index + WIDTH); }
    }

    if (changed) {
      strokeDirty = true;
      addRecent(currentColor);
    }
  }

  function pick(index) {
    const color = draft.pixels[index];
    if (!color) {
      hintEl.textContent = 'Esse pixel está transparente.';
      return;
    }
    selectColor(color);
    setTool('pencil');
    hintEl.textContent = 'Cor copiada: ' + color.toUpperCase() + '.';
  }

  function commitStroke() {
    if (!strokeDirty) return;
    pushSnapshot();
    strokeDirty = false;
    lastPaintIndex = -1;
  }

  function applyAll(pixels) {
    draft.pixels = pixels.slice();
    for (let i = 0; i < CELLS; i += 1) {
      const color = draft.pixels[i];
      cells[i].style.backgroundColor = color || '';
    }
    schedulePreview();
  }

  function schedulePreview() {
    if (previewFrame) return;
    previewFrame = global.requestAnimationFrame(() => {
      previewFrame = 0;
      renderPreview();
    });
  }

  function renderPreview() {
    if (!previewEl || !draft) return;
    previewEl.innerHTML = global.RiderUI.avatarSprite(draft, 108, 'avatar-preview-art');
  }

  /* ---------- Histórico ---------- */

  function resetHistory() {
    snapshots = [draft.pixels.slice()];
    snapIndex = 0;
    updateHistoryButtons();
  }

  function pushSnapshot() {
    if (snapIndex < snapshots.length - 1) snapshots = snapshots.slice(0, snapIndex + 1);
    snapshots.push(draft.pixels.slice());
    if (snapshots.length > 60) snapshots.shift();
    snapIndex = snapshots.length - 1;
    updateHistoryButtons();
  }

  function undo() {
    if (snapIndex <= 0) return;
    snapIndex -= 1;
    applyAll(snapshots[snapIndex]);
    updateHistoryButtons();
  }

  function redo() {
    if (snapIndex >= snapshots.length - 1) return;
    snapIndex += 1;
    applyAll(snapshots[snapIndex]);
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    undoBtn.disabled = snapIndex <= 0;
    redoBtn.disabled = snapIndex >= snapshots.length - 1;
  }

  function clearAll() {
    if (!draft || !draft.pixels.some(Boolean)) return;
    draft.pixels.fill(null);
    applyAll(draft.pixels);
    pushSnapshot();
  }

  function resetTemplate() {
    if (!draft) return;
    applyAll(Rider.AVATAR_TEMPLATE.slice());
    pushSnapshot();
  }

  /* ---------- Cor / ferramenta ---------- */

  function selectColor(color) {
    if (typeof color !== 'string' || !HEX_COLOR.test(color)) return;
    currentColor = color.toLowerCase();
    if (document.activeElement !== colorInput) colorInput.value = currentColor;
    if (document.activeElement !== hexInput) hexInput.value = currentColor.toUpperCase();
    syncSelectedSwatch();
  }

  function syncSelectedSwatch() {
    if (!modal) return;
    $$('.swatch', modal).forEach((swatch) => {
      swatch.classList.toggle('is-selected',
        String(swatch.dataset.color).toLowerCase() === currentColor);
    });
  }

  function addRecent(color) {
    if (!HEX_COLOR.test(color)) return;
    const normalized = color.toLowerCase();
    if (recentColors[0] === normalized) return;
    recentColors = [normalized].concat(recentColors.filter((item) => item !== normalized)).slice(0, 8);
    renderRecents();
  }

  function commitHex() {
    let value = hexInput.value.trim();
    if (value && value.charAt(0) !== '#') value = '#' + value;
    if (HEX_COLOR.test(value)) {
      selectColor(value);
      addRecent(value);
    } else {
      hexInput.value = currentColor.toUpperCase();
    }
  }

  function onPaletteClick(event) {
    const swatch = event.target.closest('[data-color]');
    if (!swatch) return;
    selectColor(swatch.dataset.color);
    setTool('pencil');
  }

  function setTool(tool) {
    if (!TOOL_HINTS[tool]) return;
    currentTool = tool;
    toolButtons.forEach((btn) => {
      const on = btn.dataset.avatarTool === tool;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    board.dataset.tool = tool;
    if (hintEl) hintEl.textContent = TOOL_HINTS[tool];
  }

  /* ---------- Cursor e teclado ---------- */

  function setCursor(index) {
    cursorIndex = clampIndex(index);
    const x = cursorIndex % WIDTH;
    const y = Math.floor(cursorIndex / WIDTH);
    cursorEl.style.left = ((x / WIDTH) * 100) + '%';
    cursorEl.style.top = ((y / HEIGHT) * 100) + '%';
    cursorEl.classList.add('is-visible');
    if (positionEl) positionEl.textContent = 'Linha ' + (y + 1) + ', coluna ' + (x + 1);
  }

  function onKeyDown(event) {
    if (!draft) return;
    const ctrl = event.ctrlKey || event.metaKey;

    if (ctrl && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      if (event.shiftKey) redo(); else undo();
      return;
    }
    if (ctrl && event.key.toLowerCase() === 'y') {
      event.preventDefault();
      redo();
      return;
    }

    const x = cursorIndex % WIDTH;
    const y = Math.floor(cursorIndex / WIDTH);
    let next = null;
    if (event.key === 'ArrowLeft') next = y * WIDTH + Math.max(0, x - 1);
    if (event.key === 'ArrowRight') next = y * WIDTH + Math.min(WIDTH - 1, x + 1);
    if (event.key === 'ArrowUp') next = Math.max(0, y - 1) * WIDTH + x;
    if (event.key === 'ArrowDown') next = Math.min(HEIGHT - 1, y + 1) * WIDTH + x;
    if (next !== null) {
      event.preventDefault();
      setCursor(next);
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (currentTool === 'picker') {
        pick(cursorIndex);
      } else {
        lastPaintIndex = -1;
        useToolAt(cursorIndex);
        commitStroke();
      }
      return;
    }

    if (ctrl || event.altKey) return;
    const shortcuts = { p: 'pencil', e: 'eraser', g: 'fill', i: 'picker' };
    const tool = shortcuts[event.key.toLowerCase()];
    if (tool) {
      event.preventDefault();
      setTool(tool);
    }
  }

  global.RiderAvatar = {
    init: init,
    open: open
  };
})(window);
