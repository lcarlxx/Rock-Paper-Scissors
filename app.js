/**
 * Rock Paper Scissors — Game Logic, Persistence & Accessible UI Controller
 * Preserves original game rules, probabilities, and scoring while adding
 * responsive touch/mouse/keyboard controls, localStorage state, and feedback.
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'luke_rps_state_v1';
  const MOVES = Object.freeze(['rock', 'paper', 'scissors']);
  const MOVE_LABELS = Object.freeze({
    rock: 'Rock',
    paper: 'Paper',
    scissors: 'Scissors',
  });
  const MOVE_ICONS = Object.freeze({
    rock: '🪨',
    paper: '📄',
    scissors: '✂️',
  });

  /* ------------------------------------------------------------------------
   * 1. Pure Game Logic (identical rules, probabilities & scoring to original)
   * ------------------------------------------------------------------------ */
  function getComputerChoice() {
    const computerChoice = Math.random();

    if (computerChoice < 0.33) {
      return 'rock';
    } else if (computerChoice < 0.66) {
      return 'paper';
    } else {
      return 'scissors';
    }
  }

  function playRound(playerSelection, computerChoice) {
    if (typeof playerSelection !== 'string' || typeof computerChoice !== 'string') {
      return { outcome: 'invalid', message: 'Choose Rock, Paper, or Scissors.' };
    }

    const player = playerSelection.toLowerCase();
    const computer = computerChoice.toLowerCase();

    if (
      (player === 'rock' && computer === 'paper') ||
      (player === 'paper' && computer === 'scissors') ||
      (player === 'scissors' && computer === 'rock')
    ) {
      return { outcome: 'lose', message: 'Computer wins :(' };
    } else if (
      (player === 'paper' && computer === 'rock') ||
      (player === 'scissors' && computer === 'paper') ||
      (player === 'rock' && computer === 'scissors')
    ) {
      return { outcome: 'win', message: 'You win!' };
    } else {
      return { outcome: 'draw', message: "It's a draw!" };
    }
  }

  function describeRule(player, computer, outcome) {
    if (outcome === 'draw') {
      return `Both chose ${MOVE_LABELS[player]}. No points awarded.`;
    }
    const winner = outcome === 'win' ? player : computer;
    const loser = outcome === 'win' ? computer : player;
    const verbs = {
      'rock:scissors': 'Rock crushes Scissors',
      'paper:rock': 'Paper covers Rock',
      'scissors:paper': 'Scissors cuts Paper',
    };
    return `${verbs[`${winner}:${loser}`]}.`;
  }

  /* ------------------------------------------------------------------------
   * 2. Safe Persistence (localStorage wrapped in try/catch)
   * ------------------------------------------------------------------------ */
  const defaultState = () => ({
    playerPoint: 0,
    computerPoint: 0,
    draws: 0,
    rounds: 0,
    streak: 0,
    bestStreak: 0,
    lastPlayerMove: null,
    lastComputerMove: null,
    lastOutcome: 'idle',
    lastMessage: 'Pick a move to start playing!',
    theme: 'auto', // 'auto' | 'light' | 'dark'
    sound: false,
    haptics: true,
  });

  function loadState() {
    const base = defaultState();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;

      return {
        ...base,
        playerPoint: Number.isInteger(parsed.playerPoint) && parsed.playerPoint >= 0 ? parsed.playerPoint : 0,
        computerPoint: Number.isInteger(parsed.computerPoint) && parsed.computerPoint >= 0 ? parsed.computerPoint : 0,
        draws: Number.isInteger(parsed.draws) && parsed.draws >= 0 ? parsed.draws : 0,
        rounds: Number.isInteger(parsed.rounds) && parsed.rounds >= 0 ? parsed.rounds : 0,
        streak: Number.isInteger(parsed.streak) && parsed.streak >= 0 ? parsed.streak : 0,
        bestStreak: Number.isInteger(parsed.bestStreak) && parsed.bestStreak >= 0 ? parsed.bestStreak : 0,
        theme: ['auto', 'light', 'dark'].includes(parsed.theme) ? parsed.theme : 'auto',
        sound: Boolean(parsed.sound),
        haptics: typeof parsed.haptics === 'boolean' ? parsed.haptics : true,
      };
    } catch {
      return base;
    }
  }

  function saveState(current) {
    try {
      const payload = {
        playerPoint: current.playerPoint,
        computerPoint: current.computerPoint,
        draws: current.draws,
        rounds: current.rounds,
        streak: current.streak,
        bestStreak: current.bestStreak,
        theme: current.theme,
        sound: current.sound,
        haptics: current.haptics,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota / private browsing restrictions safely
    }
  }

  /* ------------------------------------------------------------------------
   * 3. Optional Haptics & Lightweight Synthesized Audio Feedback
   * ------------------------------------------------------------------------ */
  let audioCtx = null;

  function triggerHaptics(outcome, enabled) {
    if (!enabled || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
      return;
    }
    try {
      if (outcome === 'win') {
        navigator.vibrate([14, 28, 18]);
      } else if (outcome === 'lose') {
        navigator.vibrate(20);
      } else {
        navigator.vibrate(10);
      }
    } catch {
      // Ignore blocked vibration calls
    }
  }

  function triggerSound(outcome, enabled) {
    if (!enabled) return;
    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCtor) return;

    try {
      if (!audioCtx) {
        audioCtx = new AudioContextCtor();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';

      if (outcome === 'win') {
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.07);
      } else if (outcome === 'lose') {
        osc.frequency.setValueAtTime(329.63, now);
        osc.frequency.setValueAtTime(246.94, now + 0.08);
      } else {
        osc.frequency.setValueAtTime(440, now);
      }

      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    } catch {
      // Audio playback blocked or unsupported
    }
  }

  /* ------------------------------------------------------------------------
   * 4. Cached DOM References & Rendering
   * ------------------------------------------------------------------------ */
  const state = loadState();

  const dom = {
    root: document.documentElement,
    app: document.querySelector('.app-shell'),
    playerScore: document.getElementById('playerScore'),
    computerScore: document.getElementById('computerScore'),
    streakScore: document.getElementById('streakScore'),
    bestStreak: document.getElementById('bestStreak'),
    roundCount: document.getElementById('roundCount'),
    drawScore: document.getElementById('drawScore'),
    resultPanel: document.getElementById('resultPanel'),
    outcomeBadge: document.getElementById('outcomeBadge'),
    resultTitle: document.getElementById('resultTitle'),
    resultDetail: document.getElementById('resultDetail'),
    liveAnnouncer: document.getElementById('liveAnnouncer'),
    choiceButtons: Array.from(document.querySelectorAll('[data-move]')),
    resetBtn: document.getElementById('resetBtn'),
    themeToggle: document.getElementById('themeToggle'),
    soundToggle: document.getElementById('soundToggle'),
    hapticsToggle: document.getElementById('hapticsToggle'),
    themeMetas: Array.from(document.querySelectorAll('meta[name="theme-color"]')),
  };

  const BADGE_META = Object.freeze({
    idle: { text: 'Ready', icon: '★' },
    win: { text: 'Win', icon: '✓' },
    lose: { text: 'Loss', icon: '✕' },
    draw: { text: 'Draw', icon: '＝' },
  });

  function applyTheme() {
    if (state.theme === 'light' || state.theme === 'dark') {
      dom.root.setAttribute('data-theme', state.theme);
    } else {
      dom.root.removeAttribute('data-theme');
    }

    const prefersDark =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const effectiveDark =
      state.theme === 'dark' || (state.theme === 'auto' && prefersDark);

    // Sync browser chrome theme-color when manual theme is chosen
    if (dom.themeMetas.length > 0) {
      for (const meta of dom.themeMetas) {
        if (state.theme === 'auto') {
          const isDarkMeta = (meta.getAttribute('media') || '').includes('dark');
          meta.setAttribute('content', isDarkMeta ? '#090d16' : '#eef2f7');
        } else {
          meta.setAttribute('content', effectiveDark ? '#090d16' : '#eef2f7');
        }
      }
    }

    if (dom.themeToggle) {
      const labelMap = {
        auto: 'Theme: System (activate for Light)',
        light: 'Theme: Light (activate for Dark)',
        dark: 'Theme: Dark (activate for System)',
      };
      dom.themeToggle.setAttribute('aria-label', labelMap[state.theme]);
      dom.themeToggle.setAttribute('title', labelMap[state.theme]);
      dom.themeToggle.dataset.themeState = state.theme;
    }
  }

  function renderToggles() {
    if (dom.soundToggle) {
      dom.soundToggle.setAttribute('aria-pressed', String(state.sound));
      const label = state.sound ? 'Sound effects: On' : 'Sound effects: Off';
      dom.soundToggle.setAttribute('aria-label', label);
      dom.soundToggle.setAttribute('title', label);
    }

    if (dom.hapticsToggle) {
      const supportsVibrate =
        typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
      if (!supportsVibrate) {
        dom.hapticsToggle.hidden = true;
      } else {
        dom.hapticsToggle.hidden = false;
        dom.hapticsToggle.setAttribute('aria-pressed', String(state.haptics));
        const label = state.haptics ? 'Haptic vibration: On' : 'Haptic vibration: Off';
        dom.hapticsToggle.setAttribute('aria-label', label);
        dom.hapticsToggle.setAttribute('title', label);
      }
    }
  }

  function renderScoreboard() {
    dom.playerScore.textContent = String(state.playerPoint);
    dom.computerScore.textContent = String(state.computerPoint);
    dom.streakScore.textContent = String(state.streak);
    dom.bestStreak.textContent = `Best: ${state.bestStreak}`;
    dom.roundCount.textContent = String(state.rounds);
    dom.drawScore.textContent = String(state.draws);
  }

  function renderResult(animate = false) {
    const outcome = state.lastOutcome || 'idle';
    dom.resultPanel.dataset.outcome = outcome;

    const badge = BADGE_META[outcome] || BADGE_META.idle;
    dom.outcomeBadge.textContent = `${badge.icon} ${badge.text}`;
    dom.resultTitle.textContent = state.lastMessage;

    if (state.lastPlayerMove && state.lastComputerMove) {
      const ruleText = describeRule(
        state.lastPlayerMove,
        state.lastComputerMove,
        outcome
      );
      dom.resultDetail.innerHTML = '';

      const matchup = document.createElement('span');
      matchup.className = 'matchup-row';

      const pIcon = document.createElement('span');
      pIcon.setAttribute('role', 'img');
      pIcon.setAttribute('aria-label', MOVE_LABELS[state.lastPlayerMove]);
      pIcon.textContent = MOVE_ICONS[state.lastPlayerMove];

      const pText = document.createTextNode(
        ` You (${MOVE_LABELS[state.lastPlayerMove]}) vs CPU (${MOVE_LABELS[state.lastComputerMove]}) `
      );

      const cIcon = document.createElement('span');
      cIcon.setAttribute('role', 'img');
      cIcon.setAttribute('aria-label', MOVE_LABELS[state.lastComputerMove]);
      cIcon.textContent = MOVE_ICONS[state.lastComputerMove];

      matchup.append(pIcon, pText, cIcon);

      const ruleSpan = document.createElement('span');
      ruleSpan.textContent = ` · ${ruleText}`;

      dom.resultDetail.append(matchup, ruleSpan);
    } else {
      dom.resultDetail.textContent =
        state.rounds > 0
          ? 'Saved score restored. Choose Rock, Paper, or Scissors to continue.'
          : 'Choose Rock, Paper, or Scissors below to play a round.';
    }

    for (const btn of dom.choiceButtons) {
      const isSelected = btn.dataset.move === state.lastPlayerMove;
      btn.classList.toggle('is-selected', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    }

    if (animate) {
      dom.resultPanel.classList.remove('result-pop');
      // Force composited animation restart without layout thrashing
      void dom.resultPanel.offsetWidth;
      dom.resultPanel.classList.add('result-pop');
    }
  }

  function announce(text) {
    if (!dom.liveAnnouncer) return;
    dom.liveAnnouncer.textContent = '';
    window.requestAnimationFrame(() => {
      dom.liveAnnouncer.textContent = text;
    });
  }

  /* ------------------------------------------------------------------------
   * 5. User Actions & Event Listeners (Delegated Click + Keyboard Play)
   * ------------------------------------------------------------------------ */
  function handleMove(move) {
    if (!MOVES.includes(move)) return;

    const computerChoice = getComputerChoice();
    const { outcome, message } = playRound(move, computerChoice);

    state.rounds += 1;
    state.lastPlayerMove = move;
    state.lastComputerMove = computerChoice;
    state.lastOutcome = outcome;
    state.lastMessage = message;

    if (outcome === 'win') {
      state.playerPoint += 1;
      state.streak += 1;
      if (state.streak > state.bestStreak) {
        state.bestStreak = state.streak;
      }
    } else if (outcome === 'lose') {
      state.computerPoint += 1;
      state.streak = 0;
    } else {
      state.draws += 1;
      state.streak = 0;
    }

    saveState(state);
    renderScoreboard();
    renderResult(true);
    triggerHaptics(outcome, state.haptics);
    triggerSound(outcome, state.sound);

    const ruleSummary = describeRule(move, computerChoice, outcome);
    announce(
      `Round ${state.rounds}: You chose ${MOVE_LABELS[move]}, Computer chose ${MOVE_LABELS[computerChoice]}. ${message} ${ruleSummary} Score: You ${state.playerPoint}, Computer ${state.computerPoint}.`
    );
  }

  function handleReset() {
    state.playerPoint = 0;
    state.computerPoint = 0;
    state.draws = 0;
    state.rounds = 0;
    state.streak = 0;
    state.lastPlayerMove = null;
    state.lastComputerMove = null;
    state.lastOutcome = 'idle';
    state.lastMessage = 'New game started — make your move!';

    saveState(state);
    renderScoreboard();
    renderResult(true);
    triggerHaptics('draw', state.haptics);
    triggerSound('draw', state.sound);
    announce('Scores reset to zero. New game started.');
  }

  function cycleTheme() {
    const order = ['auto', 'light', 'dark'];
    const nextIdx = (order.indexOf(state.theme) + 1) % order.length;
    state.theme = order[nextIdx];
    saveState(state);
    applyTheme();
    announce(`Theme set to ${state.theme}.`);
  }

  // Event delegation for all interactive buttons
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const moveBtn = target.closest('[data-move]');
    if (moveBtn) {
      handleMove(moveBtn.getAttribute('data-move'));
      return;
    }

    if (target.closest('#resetBtn')) {
      handleReset();
      return;
    }

    if (target.closest('#themeToggle')) {
      cycleTheme();
      return;
    }

    if (target.closest('#soundToggle')) {
      state.sound = !state.sound;
      saveState(state);
      renderToggles();
      if (state.sound) triggerSound('win', true);
      announce(`Sound effects ${state.sound ? 'enabled' : 'muted'}.`);
      return;
    }

    if (target.closest('#hapticsToggle')) {
      state.haptics = !state.haptics;
      saveState(state);
      renderToggles();
      if (state.haptics) triggerHaptics('draw', true);
      announce(`Haptic feedback ${state.haptics ? 'enabled' : 'disabled'}.`);
    }
  });

  // Keyboard shortcuts: R = Rock, P = Paper, S = Scissors, N = New Game / Reset
  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.repeat) {
      return;
    }
    const active = document.activeElement;
    if (
      active &&
      (active.tagName === 'INPUT' ||
        active.tagName === 'TEXTAREA' ||
        active.tagName === 'SELECT' ||
        active.isContentEditable)
    ) {
      return;
    }

    const key = event.key.toLowerCase();
    if (key === 'r') {
      event.preventDefault();
      handleMove('rock');
    } else if (key === 'p') {
      event.preventDefault();
      handleMove('paper');
    } else if (key === 's') {
      event.preventDefault();
      handleMove('scissors');
    } else if (key === 'n') {
      event.preventDefault();
      handleReset();
    }
  });

  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', applyTheme);
    }
  }

  /* ------------------------------------------------------------------------
   * 6. Initial Render & Feature-Detected Service Worker Registration
   * ------------------------------------------------------------------------ */
  applyTheme();
  renderToggles();
  renderScoreboard();
  renderResult(false);

  if ('serviceWorker' in navigator && window.isSecureContext) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Silent fallback if service workers are restricted by browser settings
      });
    });
  }
})();
