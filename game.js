const SUITS = ['hearts', 'diamonds', 'spades', 'clubs'];
const RANKS = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];

const SUIT_SYMBOLS = { hearts: '♥', diamonds: '♦', spades: '♠', clubs: '♣' };
const SUIT_COLORS  = { hearts: '#AA1068', diamonds: '#4E1A81', spades: '#1A6B3A', clubs: '#169A80' };

const state = {
  deck: [],
  drawn: [],
  rules: {},
  kingsDrawn: 0,
  active: false,
  mateRank: null,
  questionMaster: false,
};

function buildDeck() {
  const deck = [];
  for (const suit of SUITS)
    for (const rank of RANKS)
      deck.push({ rank, suit });
  return shuffle(deck);
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function initGame() {
  state.deck = buildDeck();
  state.drawn = [];
  state.rules = JSON.parse(JSON.stringify(DEFAULT_RULES));
  state.kingsDrawn = 0;
  state.active = true;
  state.mateRank = null;
  state.questionMaster = false;

  renderCardBack();
  clearRulePanel();
  renderHistory();
  renderRulesGrid();
}

function drawCard() {
  if (state.deck.length === 0) return;

  const card = state.deck.pop();
  state.drawn.push(card);

  if (card.rank === 'K') {
    state.kingsDrawn++;
    if (state.kingsDrawn === 4) {
      // render card first, then show modal after animation
      animateCardFlip(card, () => {
        renderRule(card);
            addToHistory(card);
            setTimeout(() => showKingsCupModal(), 200);
      });
      return;
    }
  }

  animateCardFlip(card, () => {
    renderRule(card);
    addToHistory(card);
    if (state.deck.length === 0) {
      setTimeout(() => showDeckEmptyMessage(), 100);
    }
  });
}

function animateCardFlip(card, callback) {
  const cardEl = document.getElementById('card-display');
  cardEl.classList.remove('card-flip');
  void cardEl.offsetWidth; // reflow
  cardEl.classList.add('card-flip');

  setTimeout(() => {
    renderCardFace(card);
  }, 140);

  setTimeout(() => {
    cardEl.classList.remove('card-flip');
    if (callback) callback();
  }, 280);
}

function renderCardBack() {
  const el = document.getElementById('card-display');
  el.className = 'card card-back';
  el.innerHTML = `
    <div class="card-back-inner">
      <div class="card-back-border">
        <div class="jester-motif">
          <svg viewBox="0 0 80 80" width="70" height="70" xmlns="http://www.w3.org/2000/svg">
            <!-- Jester hat with harlequin diamonds -->
            <g fill="none" stroke="#D9A431" stroke-width="1.2">
              <!-- Hat base arc -->
              <path d="M15 55 Q40 35 65 55" stroke="#D9A431" stroke-width="1.5" fill="none"/>
              <!-- Left prong -->
              <path d="M15 55 Q5 30 18 15" stroke="#D9A431" stroke-width="1.5" fill="none"/>
              <!-- Right prong -->
              <path d="M65 55 Q75 30 62 15" stroke="#D9A431" stroke-width="1.5" fill="none"/>
              <!-- Centre prong -->
              <path d="M40 42 Q40 20 40 8" stroke="#D9A431" stroke-width="1.5" fill="none"/>
              <!-- Left hat fill diamonds -->
              <polygon points="15,55 5,40 18,35 15,55" fill="#D9A431" opacity="0.15"/>
              <polygon points="18,15 5,30 18,35 18,15" fill="#D9A431" opacity="0.3"/>
              <!-- Right hat fill diamonds -->
              <polygon points="65,55 75,40 62,35 65,55" fill="#D9A431" opacity="0.15"/>
              <polygon points="62,15 75,30 62,35 62,15" fill="#D9A431" opacity="0.3"/>
              <!-- Centre fill -->
              <polygon points="40,8 33,25 40,42 47,25 40,8" fill="#D9A431" opacity="0.2"/>
            </g>
            <!-- Bells -->
            <circle cx="18" cy="14" r="4" fill="#D9A431" opacity="0.9"/>
            <circle cx="18" cy="14" r="4" fill="none" stroke="#A67A1A" stroke-width="0.8"/>
            <line x1="18" y1="18" x2="18" y2="21" stroke="#A67A1A" stroke-width="1"/>
            <circle cx="18" cy="22" r="1.5" fill="#A67A1A"/>

            <circle cx="62" cy="14" r="4" fill="#D9A431" opacity="0.9"/>
            <circle cx="62" cy="14" r="4" fill="none" stroke="#A67A1A" stroke-width="0.8"/>
            <line x1="62" y1="18" x2="62" y2="21" stroke="#A67A1A" stroke-width="1"/>
            <circle cx="62" cy="22" r="1.5" fill="#A67A1A"/>

            <circle cx="40" cy="7" r="4" fill="#D9A431" opacity="0.9"/>
            <circle cx="40" cy="7" r="4" fill="none" stroke="#A67A1A" stroke-width="0.8"/>
            <line x1="40" y1="11" x2="40" y2="14" stroke="#A67A1A" stroke-width="1"/>
            <circle cx="40" cy="15" r="1.5" fill="#A67A1A"/>

            <!-- Diamond collar pattern -->
            <rect x="10" y="55" width="60" height="12" fill="none" stroke="#D9A431" stroke-width="0.8"/>
            <polygon points="10,55 22,61 10,67" fill="#D9A431" opacity="0.4"/>
            <polygon points="22,55 34,61 22,67" fill="#0D0D0D" stroke="#D9A431" stroke-width="0.5"/>
            <polygon points="34,55 46,61 34,67" fill="#D9A431" opacity="0.4"/>
            <polygon points="46,55 58,61 46,67" fill="#0D0D0D" stroke="#D9A431" stroke-width="0.5"/>
            <polygon points="58,55 70,61 58,67" fill="#D9A431" opacity="0.4"/>
          </svg>
        </div>
        <div class="card-back-label">♛</div>
      </div>
    </div>
  `;
}

function renderCardFace(card) {
  const el = document.getElementById('card-display');
  const suitClass = `suit-${card.suit}`;
  const suitSymbol = SUIT_SYMBOLS[card.suit];
  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';

  el.className = `card card-face ${suitClass}`;
  el.innerHTML = `
    <div class="corner top">${card.rank}<span class="suit-sym">${suitSymbol}</span></div>
    <div class="card-center">
      <div class="rank-large">${card.rank}</div>
      <div class="suit-large">${suitSymbol}</div>
    </div>
    <div class="corner bottom">${card.rank}<span class="suit-sym">${suitSymbol}</span></div>
  `;
}

function renderRule(card) {
  const rule = state.rules[card.rank];
  const panel = document.getElementById('rule-panel');
  const suitColor = SUIT_COLORS[card.suit];

  panel.innerHTML = `
    <img class="rule-scroll-img" src="assets/background-removed.png" alt="">
    <div class="rule-scroll-text">
      <div class="rule-card-label">
        <span style="color:${suitColor}">${card.rank}</span>
        <span class="rule-name">${rule.name}</span>
      </div>
      <div class="rule-text">${rule.text}</div>
    </div>
  `;
  panel.classList.add('rule-reveal');
  setTimeout(() => panel.classList.remove('rule-reveal'), 400);
  requestAnimationFrame(() => fitRuleText(panel));
}

function clearRulePanel() {
  const panel = document.getElementById('rule-panel');
  panel.innerHTML = `
    <img class="rule-scroll-img" src="assets/background-removed.png" alt="">
    <div class="rule-scroll-text">
      <div class="rule-placeholder">Draw a card to reveal thy fate.</div>
    </div>
  `;
}

function fitRuleText(panel) {
  const container = panel.querySelector('.rule-scroll-text');
  const textEl = panel.querySelector('.rule-text');
  if (!container || !textEl) return;

  let size = 11;
  textEl.style.fontSize = size + 'px';
  while (container.scrollHeight > container.clientHeight && size > 6) {
    size -= 0.25;
    textEl.style.fontSize = size + 'px';
  }
}


function addToHistory(card) {
  const rule = state.rules[card.rank];
  const suitSymbol = SUIT_SYMBOLS[card.suit];
  const suitColor = SUIT_COLORS[card.suit];

  const list = document.getElementById('history-list');
  const empty = list.querySelector('.history-empty');
  if (empty) empty.remove();

  const item = document.createElement('div');
  item.className = 'history-item';
  item.innerHTML = `
    <span class="history-card" style="color:${suitColor}">${card.rank}<span>${suitSymbol}</span></span>
    <div class="history-rule">
      <span class="history-rule-name">${rule.name}</span>
      <span class="history-rule-text">${rule.text}</span>
    </div>
  `;
  list.insertBefore(item, list.firstChild);
}

function renderHistory() {
  const list = document.getElementById('history-list');
  list.innerHTML = `<div class="history-empty">No cards drawn yet. The deck awaits.</div>`;
}


function showDeckEmptyMessage() {
  const panel = document.getElementById('rule-panel');
  panel.innerHTML = `
    <div class="rule-name">The deck is spent!</div>
    <div class="rule-text">All 52 cards have been drawn. The court has survived — or has it? Start a new game to play again.</div>
  `;
}

function showKingsCupModal() {
  document.getElementById('kings-cup-modal').classList.add('visible');
}

function hideKingsCupModal() {
  document.getElementById('kings-cup-modal').classList.remove('visible');
  if (state.deck.length === 0) {
    showDeckEmptyMessage();
  }
}

// ─── Rules Tab ────────────────────────────────────────────────────────────────

function renderRulesGrid() {
  const grid = document.getElementById('rules-grid');
  grid.innerHTML = '';

  for (const rank of RANKS) {
    const rule = state.rules[rank];
    const card = document.createElement('div');
    card.className = 'rule-card';
    card.dataset.rank = rank;
    card.innerHTML = `
      <div class="rule-card-header">
        <span class="rule-rank-badge">${rank}</span>
        <span class="rule-card-name">${rule.name}</span>
        <button class="edit-btn" aria-label="Edit rule for ${rank}" onclick="openRuleEdit('${rank}')">✎</button>
      </div>
      <div class="rule-card-text">${rule.text}</div>
    `;
    grid.appendChild(card);
  }
}

function openRuleEdit(rank) {
  closeAllRuleEdits();

  const rule = state.rules[rank];
  const card = document.querySelector(`.rule-card[data-rank="${rank}"]`);
  if (!card) return;

  const form = document.createElement('div');
  form.className = 'rule-edit-form';
  form.id = `edit-${rank}`;
  form.innerHTML = `
    <label>Rule Name</label>
    <input type="text" id="edit-name-${rank}" value="${escHtml(rule.name)}" maxlength="40"/>
    <label>Rule Text</label>
    <textarea id="edit-text-${rank}" rows="3" maxlength="300">${escHtml(rule.text)}</textarea>
    <div class="rule-edit-actions">
      <button class="btn-save" onclick="saveRuleEdit('${rank}')">Save</button>
      <button class="btn-cancel" onclick="closeAllRuleEdits()">Cancel</button>
    </div>
  `;
  card.after(form);
  document.getElementById(`edit-name-${rank}`).focus();
}

function saveRuleEdit(rank) {
  const name = document.getElementById(`edit-name-${rank}`).value.trim();
  const text = document.getElementById(`edit-text-${rank}`).value.trim();
  if (!name || !text) return;

  state.rules[rank] = { name, text };
  closeAllRuleEdits();
  renderRulesGrid();
}

function closeAllRuleEdits() {
  document.querySelectorAll('.rule-edit-form').forEach(el => el.remove());
}

// ─── Tabs ─────────────────────────────────────────────────────────────────────

function switchTab(tabName) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
  document.getElementById(`tab-${tabName}`).classList.add('active');
  document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
}

// ─── Utils ────────────────────────────────────────────────────────────────────

function escHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ─── Loading Screen ───────────────────────────────────────────────────────────

function initLoadingScreen() {
  const screen = document.getElementById('loading-screen');
  if (!screen) return;

  const tiles = Array.from(screen.querySelectorAll('.letter-tile'));
  const pointerTiles = new Map();
  let dismissing = false;

  const randomBetween = (min, max) => min + Math.random() * (max - min);
  const clearPointer = event => pointerTiles.delete(event.pointerId);
  const bounceTile = event => {
    if (dismissing) return;

    const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('.letter-slot');
    if (!slot) {
      clearPointer(event);
      return;
    }

    const tile = slot.firstElementChild;
    if (pointerTiles.get(event.pointerId) === tile) return;

    pointerTiles.set(event.pointerId, tile);
    if (tile.classList.contains('bouncing')) {
      tile.classList.remove('bouncing');
      void tile.offsetWidth;
    }
    const rotation = randomBetween(3, 8) * (Math.random() < 0.5 ? -1 : 1);
    tile.style.setProperty('--bounce-origin', `${randomBetween(25, 75)}% ${randomBetween(25, 75)}%`);
    tile.style.setProperty('--bounce-x', `${randomBetween(-6, 6)}px`);
    tile.style.setProperty('--bounce-y', `${randomBetween(-18, -9)}px`);
    tile.style.setProperty('--bounce-rot', `${rotation}deg`);
    tile.style.setProperty('--bounce-duration', `${randomBetween(400, 520)}ms`);
    tile.classList.add('bouncing');
  };

  screen.addEventListener('pointerdown', bounceTile);
  screen.addEventListener('pointermove', bounceTile);
  screen.addEventListener('pointerup', event => {
    if (event.pointerType === 'touch') clearPointer(event);
  });
  screen.addEventListener('pointercancel', clearPointer);
  screen.addEventListener('pointerleave', clearPointer);
  screen.addEventListener('animationend', event => {
    if (event.animationName === 'letterBounce') event.target.classList.remove('bouncing');
  });

  screen.addEventListener('click', () => {
    dismissing = true;
    const footer = screen.querySelector('.loading-footer');
    if (footer) footer.style.visibility = 'hidden';

    const shuffled = tiles.slice().sort(() => Math.random() - 0.5);
    shuffled.forEach((tile, i) => {
      tile.classList.remove('bouncing');
      const tilt = (Math.random() < 0.5 ? -1 : 1) * (25 + Math.random() * 35);
      tile.style.setProperty('--fall-tilt', `${tilt}deg`);
      setTimeout(() => tile.classList.add('falling'), i * 60);
    });

    setTimeout(() => {
      screen.classList.add('hidden');
      setTimeout(() => screen.remove(), 400);
    }, tiles.length * 60 + 400);
  }, { once: true });
}

// ─── Init ─────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  initGame();
  initLoadingScreen();

  document.getElementById('card-display').addEventListener('click', () => {
    if (state.deck.length > 0) drawCard();
  });
  document.getElementById('new-game-btn').addEventListener('click', initGame);
  document.getElementById('kings-cup-dismiss').addEventListener('click', hideKingsCupModal);

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
});
