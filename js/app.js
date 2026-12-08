/* RIDER — navegação, eventos, auto-save e import/export */
(function () {
  'use strict';

  const Rider = window.Rider;
  const ui = window.RiderUI;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  let state = null;
  let saveTimer = null;
  let editingItemId = null;

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    state = Rider.load();
    ui.init();
    window.RiderAvatar.init();
    ui.renderAll(state);

    bindTabs();
    bindCharacter();
    bindAvatar();
    bindInventory();
    bindMap();
    bindJournal();
    bindPersistence();

    window.addEventListener('beforeunload', () => {
      if (saveTimer) Rider.save(state);
    });
  }

  /* ---------- Utilidades ---------- */

  function intOr(value, fallback) {
    const parsed = parseInt(value, 10);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  function clampInt(value, min, max, fallback) {
    return Rider.clamp(intOr(value, fallback), min, max);
  }

  function markDirty() {
    setSaveStatus('saving');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      Rider.save(state);
      saveTimer = null;
      setSaveStatus('saved');
    }, 350);
  }

  function setSaveStatus(mode) {
    const el = $('#save-status');
    if (!el) return;
    el.dataset.mode = mode;
    $('.save-text', el).textContent = mode === 'saving' ? 'Salvando…' : 'Salvo automaticamente';
  }

  /* ---------- Abas ---------- */

  function bindTabs() {
    const tabs = $$('.tab');

    function activate(name) {
      tabs.forEach((tab) => {
        const on = tab.dataset.tab === name;
        tab.classList.toggle('is-active', on);
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
      });
      $$('.panel').forEach((panel) => {
        const on = panel.dataset.panel === name;
        panel.classList.toggle('is-active', on);
        panel.hidden = !on;
      });
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activate(tab.dataset.tab));
      tab.addEventListener('keydown', (event) => {
        const keys = ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
        if (!keys.includes(event.key)) return;
        event.preventDefault();
        let next = index;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = tabs.length - 1;
        activate(tabs[next].dataset.tab);
        tabs[next].focus();
      });
    });

    const initial = window.location.hash.replace('#', '');
    if (initial && tabs.some((tab) => tab.dataset.tab === initial)) {
      activate(initial);
    }
  }

  /* ---------- Personagem ---------- */

  function bindCharacter() {
    const textFields = [
      ['#char-name', 'name']
    ];

    textFields.forEach(([selector, key]) => {
      const el = $(selector);
      el.addEventListener('input', () => {
        state.character[key] = el.value;
        markDirty();
        ui.renderCharacter(state);
      });
      el.addEventListener('blur', () => {
        state.character[key] = el.value.trim() || state.character[key];
        el.value = state.character[key];
        markDirty();
        ui.renderCharacter(state);
      });
    });

    [['#char-class', 'class'], ['#char-race', 'race']].forEach(([selector, key]) => {
      const el = $(selector);
      el.addEventListener('change', () => {
        state.character[key] = el.value;
        markDirty();
        ui.renderCharacter(state);
      });
    });

    const levelEl = $('#char-level');
    levelEl.addEventListener('input', () => {
      const next = intOr(levelEl.value, state.character.level);
      state.character.level = Rider.clamp(next, 1, 20);
      markDirty();
      ui.renderCharacter(state);
    });
    levelEl.addEventListener('blur', () => ui.renderCharacter(state));

    const hpMaxEl = $('#char-hp-max');
    hpMaxEl.addEventListener('input', () => {
      const next = clampInt(hpMaxEl.value, 1, 999, state.character.hpMax);
      state.character.hpMax = next;
      state.character.hp = Math.min(state.character.hp, next);
      markDirty();
      ui.renderCharacter(state);
    });
    hpMaxEl.addEventListener('blur', () => ui.renderCharacter(state));

    $$('[data-hp-step]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        const step = Number(btn.dataset.hpStep) * (event.shiftKey ? 5 : 1);
        state.character.hp = Rider.clamp(state.character.hp + step, 0, state.character.hpMax);
        markDirty();
        ui.renderCharacter(state);
      });
    });

    $('#btn-add-xp').addEventListener('click', (event) => {
      const amount = event.shiftKey ? 100 : 25;
      const wasMax = state.character.level >= 20;
      const levels = Rider.addXp(state, amount);
      markDirty();
      ui.renderCharacter(state);
      if (levels) {
        ui.showToast('Subiu para o nível ' + state.character.level + '! +' + amount + ' XP');
      } else if (wasMax) {
        ui.showToast('Nível máximo alcançado.');
      } else {
        ui.showToast('+' + amount + ' XP');
      }
    });

    $('#stats-grid').addEventListener('click', (event) => {
      const btn = event.target.closest('[data-step]');
      if (!btn) return;
      const stat = btn.closest('.stat');
      const key = stat.dataset.stat;
      Rider.adjustManualAttribute(state.character, key, Number(btn.dataset.step));
      markDirty();
      ui.renderCharacter(state);
    });
  }

  /* ---------- Avatar ---------- */

  function bindAvatar() {
    const openEditor = () => {
      window.RiderAvatar.open(state.character.avatar, (avatar) => {
        state.character.avatar = avatar;
        markDirty();
        ui.renderCharacter(state);
        ui.showToast('Avatar atualizado.');
      });
    };

    $('#btn-edit-avatar').addEventListener('click', openEditor);
    $('#portrait').addEventListener('click', openEditor);
  }

  /* ---------- Inventário ---------- */

  function bindInventory() {
    const coinInput = $('#coin-count');
    coinInput.addEventListener('input', () => {
      state.inventory.coins = clampInt(coinInput.value, 0, 999999, state.inventory.coins);
      markDirty();
    });
    coinInput.addEventListener('blur', () => ui.renderInventory(state));

    $$('[data-coin-step]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        const step = Number(btn.dataset.coinStep) * (event.shiftKey ? 10 : 1);
        state.inventory.coins = Rider.clamp(state.inventory.coins + step, 0, 999999);
        markDirty();
        ui.renderInventory(state);
      });
    });

    $('#btn-add-item').addEventListener('click', () => openItemDialog(null));

    $('#slots').addEventListener('click', (event) => {
      const slot = event.target.closest('.slot[data-item-id]');
      if (!slot) return;
      const item = state.inventory.items.find((entry) => entry.id === slot.dataset.itemId);
      if (item) openItemDialog(item);
    });

    const dialog = $('#item-dialog');
    const form = $('#item-form');

    $$('[data-close]', dialog).forEach((btn) => {
      btn.addEventListener('click', () => dialog.close());
    });
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = $('#item-name').value.trim();
      if (!name) {
        $('#item-name').focus();
        return;
      }
      const data = {
        name: name.slice(0, 40),
        rarity: $('#item-rarity').value,
        icon: $('#item-icon').value,
        qty: clampInt($('#item-qty').value, 1, 99, 1),
        desc: $('#item-desc').value.trim().slice(0, 200)
      };

      if (editingItemId) {
        const item = state.inventory.items.find((entry) => entry.id === editingItemId);
        if (item) Object.assign(item, data);
        ui.showToast('Item atualizado.');
      } else {
        if (state.inventory.items.length >= Rider.MAX_ITEMS) {
          ui.showToast('A mochila está cheia.', 'danger');
          return;
        }
        state.inventory.items.push(Object.assign({ id: Rider.uid() }, data));
        ui.showToast('Item adicionado.');
      }

      dialog.close();
      markDirty();
      ui.renderInventory(state);
    });

    $('#item-remove').addEventListener('click', () => {
      if (!editingItemId) return;
      const index = state.inventory.items.findIndex((entry) => entry.id === editingItemId);
      if (index >= 0) {
        state.inventory.items.splice(index, 1);
        ui.showToast('Item removido.', 'danger');
      }
      dialog.close();
      markDirty();
      ui.renderInventory(state);
    });
  }

  function openItemDialog(item) {
    editingItemId = item ? item.id : null;
    $('#item-dialog-title').textContent = item ? 'Editar item' : 'Novo item';
    $('#item-name').value = item ? item.name : '';
    $('#item-rarity').value = item ? item.rarity : 'comum';
    $('#item-icon').value = item ? item.icon : 'gem';
    $('#item-qty').value = item ? item.qty : 1;
    $('#item-desc').value = item ? item.desc : '';
    $('#item-remove').hidden = !item;
    const dialog = $('#item-dialog');
    dialog.showModal();
    setTimeout(() => $('#item-name').focus(), 40);
  }

  /* ---------- Mapa ---------- */

  function bindMap() {
    $('#map-pins').addEventListener('click', (event) => {
      const pin = event.target.closest('[data-loc-id]');
      if (!pin) return;
      state.map.current = pin.dataset.locId;
      markDirty();
      ui.renderMap(state);
    });

    $('#location-detail').addEventListener('click', (event) => {
      const btn = event.target.closest('[data-lock-toggle]');
      if (!btn) return;
      const loc = state.map.locations.find((entry) => entry.id === btn.dataset.lockToggle);
      if (!loc) return;
      loc.locked = !loc.locked;
      ui.showToast(loc.locked ? loc.name + ' selado.' : loc.name + ' destrancado!');
      markDirty();
      ui.renderMap(state);
    });
  }

  /* ---------- Diário ---------- */

  function bindJournal() {
    $('#quests').addEventListener('click', (event) => {
      const toggle = event.target.closest('[data-quest-toggle]');
      if (toggle) {
        const quest = state.journal.quests.find((entry) => entry.id === toggle.dataset.questToggle);
        if (quest) quest.done = !quest.done;
        markDirty();
        ui.renderJournal(state);
        return;
      }
      const remove = event.target.closest('[data-quest-del]');
      if (remove) {
        state.journal.quests = state.journal.quests.filter((entry) => entry.id !== remove.dataset.questDel);
        markDirty();
        ui.renderJournal(state);
      }
    });

    $('#quest-form').addEventListener('submit', (event) => {
      event.preventDefault();
      const input = $('#quest-input');
      const text = input.value.trim();
      if (!text) return;
      state.journal.quests.push({ id: Rider.uid(), text: text.slice(0, 120), done: false });
      input.value = '';
      markDirty();
      ui.renderJournal(state);
    });

    const notes = $('#journal-notes');
    notes.addEventListener('input', () => {
      state.journal.notes = notes.value;
      markDirty();
    });
  }

  /* ---------- Persistência ---------- */

  function bindPersistence() {
    $('#btn-save').addEventListener('click', () => {
      clearTimeout(saveTimer);
      saveTimer = null;
      const ok = Rider.save(state);
      setSaveStatus('saved');
      ui.showToast(ok ? 'Ficha salva!' : 'Não foi possível salvar.', ok ? 'success' : 'danger');
    });

    $('#btn-export').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'rider-' + Rider.slug(state.character.name) + '.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      ui.showToast('Ficha exportada.');
    });

    $('#btn-import').addEventListener('click', () => $('#file-import').click());

    $('#file-import').addEventListener('change', async (event) => {
      const file = event.target.files && event.target.files[0];
      event.target.value = '';
      if (!file) return;
      try {
        const text = await file.text();
        state = Rider.normalize(JSON.parse(text));
        Rider.save(state);
        ui.renderAll(state);
        setSaveStatus('saved');
        ui.showToast('Ficha importada!');
      } catch (err) {
        console.error(err);
        ui.showToast('Arquivo inválido. Use um .json exportado pelo RIDER.', 'danger');
      }
    });

    $('#btn-new').addEventListener('click', () => {
      if (!window.confirm('Começar uma nova ficha? A ficha atual será substituída.')) return;
      state = Rider.createDefault();
      Rider.save(state);
      ui.renderAll(state);
      setSaveStatus('saved');
      ui.showToast('Nova ficha criada.');
    });
  }
})();
