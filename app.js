/**
 * Rock Paper Scissors — Match Logic, Persistence & Tabletop UI Controller
 * Preserves original game rules, move probabilities, and scoring while
 * providing calm, responsive touch, mouse, and keyboard play.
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
      return { outcome: 'invalid', message: 'Pick Rock, Paper, or Scissors' };
    }

    const player = playerSelection.toLowerCase();
    const computer = computerChoice.toLowerCase();

    if (
      (player === 'rock' && computer === 'paper') ||
      (player === 'paper' && computer === 'scissors') ||
      (player === 'scissors' && computer === 'rock')
    ) {
      return { outcome: 'lose', message: 'Computer wins' };
    } else if (
      (player === 'paper' && computer === 'rock') ||
      (player === 'scissors' && computer === 'paper') ||
      (player === 'rock' && computer === 'scissors')
    ) {
      return { outcome: 'win', message: 'You win' };
    } else {
      return { outcome: 'draw', message: 'Draw' };
    }
  }

  function describeMatchup(player, computer, outcome) {
    if (outcome === 'draw') {
      return `Both threw ${MOVE_LABELS[player]}`;
    }
    const winner = outcome === 'win' ? player : computer;
    const loser = outcome === 'win' ? computer : player;
    const phrases = {
      'rock:scissors': 'Rock crushes Scissors',
      'paper:rock': 'Paper covers Rock',
      'scissors:paper': 'Scissors cuts Paper',
    };
    return `${phrases[`${winner}:${loser}`]} · ${MOVE_LABELS[player]} vs ${MOVE_LABELS[computer]}`;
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
    lastMessage: 'Pick a hand to begin',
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
      // Ignore storage quota or private-mode restrictions
    }
  }

  /* ------------------------------------------------------------------------
   * 3. Optional Tactile Haptics & Synthesized Audio
   * ------------------------------------------------------------------------ */
  let audioCtx = null;

  function triggerHaptics(outcome, enabled) {
    if (!enabled || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
      return;
    }
    try {
      if (outcome === 'win') {
        navigator.vibrate([12, 24, 16]);
      } else if (outcome === 'lose') {
        navigator.vibrate(18);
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
        osc.frequency.setValueAtTime(493.88, now);
        osc.frequency.setValueAtTime(659.25, now + 0.065);
      } else if (outcome === 'lose') {
        osc.frequency.setValueAtTime(329.63, now);
        osc.frequency.setValueAtTime(246.94, now + 0.075);
      } else {
        osc.frequency.setValueAtTime(415.3, now);
      }

      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    } catch {
      // Ignore audio restrictions
    }
  }

  /* ------------------------------------------------------------------------
   * 4. Cached DOM References & View Updates
   * ------------------------------------------------------------------------ */
  const state = loadState();
  let popoverCloseTimer = null;

  const dom = {
    root: document.documentElement,
    playerScore: document.getElementById('playerScore'),
    computerScore: document.getElementById('computerScore'),
    streakScore: document.getElementById('streakScore'),
    bestStreak: document.getElementById('bestStreak'),
    roundCount: document.getElementById('roundCount'),
    drawScore: document.getElementById('drawScore'),
    resultPanel: document.getElementById('resultPanel'),
    duelCopy: document.querySelector('.duel-copy'),
    resultTitle: document.getElementById('resultTitle'),
    resultDetail: document.getElementById('resultDetail'),
    playerSlot: document.getElementById('playerSlot'),
    computerSlot: document.getElementById('computerSlot'),
    playerDisc: document.getElementById('playerDisc'),
    computerDisc: document.getElementById('computerDisc'),
    playerGlyph: document.getElementById('playerGlyph'),
    computerGlyph: document.getElementById('computerGlyph'),
    liveAnnouncer: document.getElementById('liveAnnouncer'),
    choiceButtons: Array.from(document.querySelectorAll('[data-move]')),
    resetBtn: document.getElementById('resetBtn'),
    prefsBtn: document.getElementById('prefsBtn'),
    prefsPopover: document.getElementById('prefsPopover'),
    segmented: document.querySelector('.segmented'),
    themeButtons: Array.from(document.querySelectorAll('[data-theme-choice]')),
    soundToggle: document.getElementById('soundToggle'),
    hapticsToggle: document.getElementById('hapticsToggle'),
    themeMetas: Array.from(document.querySelectorAll('meta[name="theme-color"]')),
  };

  function restartClassAnimation(el, className) {
    if (!el) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
  }

  function applyTheme(animateKnob = false) {
    if (state.theme === 'light' || state.theme === 'dark') {
      dom.root.setAttribute('data-theme', state.theme);
    } else {
      dom.root.removeAttribute('data-theme');
    }

    const prefersDark =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const effectiveDark =
      state.theme === 'dark' || (state.theme === 'auto' && prefersDark);

    for (const meta of dom.themeMetas) {
      if (state.theme === 'auto') {
        const isDarkMeta = (meta.getAttribute('media') || '').includes('dark');
        meta.setAttribute('content', isDarkMeta ? '#161513' : '#f7f4ee');
      } else {
        meta.setAttribute('content', effectiveDark ? '#161513' : '#f7f4ee');
      }
    }

    if (dom.segmented) {
      dom.segmented.dataset.active = state.theme;
      if (animateKnob) {
        restartClassAnimation(dom.segmented, 'is-moving');
      }
    }

    for (const btn of dom.themeButtons) {
      const active = btn.dataset.themeChoice === state.theme;
      btn.setAttribute('aria-pressed', String(active));
    }
  }

  function renderPreferences(changedToggle = null) {
    if (dom.soundToggle) {
      dom.soundToggle.setAttribute('aria-pressed', String(state.sound));
      if (changedToggle === 'sound') {
        restartClassAnimation(dom.soundToggle, 'is-moving');
      }
    }

    if (dom.hapticsToggle) {
      const supportsVibrate =
        typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
      dom.hapticsToggle.hidden = !supportsVibrate;
      if (supportsVibrate) {
        dom.hapticsToggle.setAttribute('aria-pressed', String(state.haptics));
        if (changedToggle === 'haptics') {
          restartClassAnimation(dom.hapticsToggle, 'is-moving');
        }
      }
    }
  }

  function renderScoreboard(scoredSide = null) {
    dom.playerScore.textContent = String(state.playerPoint);
    dom.computerScore.textContent = String(state.computerPoint);
    dom.streakScore.textContent = String(state.streak);
    dom.bestStreak.textContent = String(state.bestStreak);
    dom.roundCount.textContent = String(state.rounds);
    dom.drawScore.textContent = String(state.draws);

    if (scoredSide === 'player') {
      restartClassAnimation(dom.playerScore, 'is-pulsing');
    } else if (scoredSide === 'computer') {
      restartClassAnimation(dom.computerScore, 'is-pulsing');
    }
  }

  function renderStage(animate = false) {
    const outcome = state.lastOutcome || 'idle';
    dom.resultPanel.dataset.outcome = outcome;

    const pMove = state.lastPlayerMove || 'rock';
    const cMove = state.lastComputerMove || 'scissors';
    dom.playerGlyph.setAttribute('href', `#glyph-${pMove}`);
    dom.computerGlyph.setAttribute('href', `#glyph-${cMove}`);

    if (outcome === 'win') {
      dom.playerSlot.dataset.state = 'winner';
      dom.computerSlot.dataset.state = 'dimmed';
    } else if (outcome === 'lose') {
      dom.playerSlot.dataset.state = 'dimmed';
      dom.computerSlot.dataset.state = 'winner';
    } else if (outcome === 'draw') {
      dom.playerSlot.dataset.state = 'even';
      dom.computerSlot.dataset.state = 'even';
    } else {
      dom.playerSlot.dataset.state = 'idle';
      dom.computerSlot.dataset.state = 'idle';
    }

    if (state.lastPlayerMove && state.lastComputerMove) {
      dom.resultTitle.textContent = state.lastMessage;
      dom.resultDetail.textContent = describeMatchup(
        state.lastPlayerMove,
        state.lastComputerMove,
        outcome
      );
    } else if (state.rounds > 0) {
      dom.resultTitle.textContent = 'Match in progress';
      dom.resultDetail.textContent = 'Pick a hand for the next round';
    } else {
      dom.resultTitle.textContent = state.lastMessage;
      dom.resultDetail.textContent = 'First throw starts the tally';
    }

    for (const btn of dom.choiceButtons) {
      const isSelected = btn.dataset.move === state.lastPlayerMove;
      btn.classList.toggle('is-selected', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    }

    if (animate) {
      restartClassAnimation(dom.playerDisc, 'throw-left');
      restartClassAnimation(dom.computerDisc, 'throw-right');
      restartClassAnimation(dom.duelCopy, 'is-settling');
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
   * 5. Trigger-Originating Popover Controller (190ms in / 152ms out)
   * ------------------------------------------------------------------------ */
  function isPopoverOpen() {
    return dom.prefsPopover && !dom.prefsPopover.hidden && dom.prefsPopover.dataset.state === 'open';
  }

  function openPopover() {
    if (!dom.prefsPopover || !dom.prefsBtn) return;
    if (popoverCloseTimer) {
      window.clearTimeout(popoverCloseTimer);
      popoverCloseTimer = null;
    }
    dom.prefsPopover.hidden = false;
    dom.prefsBtn.setAttribute('aria-expanded', 'true');
    window.requestAnimationFrame(() => {
      dom.prefsPopover.dataset.state = 'open';
    });
  }

  function closePopover(restoreFocus = false) {
    if (!dom.prefsPopover || !dom.prefsBtn || dom.prefsPopover.hidden) return;
    dom.prefsPopover.dataset.state = 'closing';
    dom.prefsBtn.setAttribute('aria-expanded', 'false');

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delay = prefersReduced ? 0 : 155;

    if (popoverCloseTimer) window.clearTimeout(popoverCloseTimer);
    popoverCloseTimer = window.setTimeout(() => {
      dom.prefsPopover.hidden = true;
      popoverCloseTimer = null;
    }, delay);

    if (restoreFocus) {
      dom.prefsBtn.focus();
    }
  }

  function togglePopover() {
    if (isPopoverOpen()) {
      closePopover(false);
    } else {
      openPopover();
    }
  }

  /* ------------------------------------------------------------------------
   * 6. Gameplay Actions & Delegated Input Listeners
   * ------------------------------------------------------------------------ */
  function handleMove(move) {
    if (!MOVES.includes(move)) return;
    if (isPopoverOpen()) closePopover(false);

    const computerChoice = getComputerChoice();
    const { outcome, message } = playRound(move, computerChoice);

    state.rounds += 1;
    state.lastPlayerMove = move;
    state.lastComputerMove = computerChoice;
    state.lastOutcome = outcome;
    state.lastMessage = message;

    let scoredSide = null;
    if (outcome === 'win') {
      state.playerPoint += 1;
      state.streak += 1;
      scoredSide = 'player';
      if (state.streak > state.bestStreak) {
        state.bestStreak = state.streak;
      }
    } else if (outcome === 'lose') {
      state.computerPoint += 1;
      state.streak = 0;
      scoredSide = 'computer';
    } else {
      state.draws += 1;
      state.streak = 0;
    }

    saveState(state);
    renderScoreboard(scoredSide);
    renderStage(true);
    triggerHaptics(outcome, state.haptics);
    triggerSound(outcome, state.sound);

    const summary = describeMatchup(move, computerChoice, outcome);
    announce(
      `Round ${state.rounds}: You threw ${MOVE_LABELS[move]}, Computer threw ${MOVE_LABELS[computerChoice]}. ${message}. ${summary}. Score: You ${state.playerPoint}, Computer ${state.computerPoint}.`
    );
  }

  function handleReset() {
    if (isPopoverOpen()) closePopover(false);

    state.playerPoint = 0;
    state.computerPoint = 0;
    state.draws = 0;
    state.rounds = 0;
    state.streak = 0;
    state.lastPlayerMove = null;
    state.lastComputerMove = null;
    state.lastOutcome = 'idle';
    state.lastMessage = 'Fresh match';

    saveState(state);
    renderScoreboard();
    renderStage(false);
    restartClassAnimation(dom.duelCopy, 'is-settling');
    triggerHaptics('draw', state.haptics);
    triggerSound('draw', state.sound);
    announce('New game started. Scores reset to zero.');
  }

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

    if (target.closest('#prefsBtn')) {
      togglePopover();
      return;
    }

    const themeBtn = target.closest('[data-theme-choice]');
    if (themeBtn) {
      const nextTheme = themeBtn.getAttribute('data-theme-choice');
      if (nextTheme && nextTheme !== state.theme) {
        state.theme = nextTheme;
        saveState(state);
        applyTheme(true);
        announce(`Theme set to ${nextTheme}.`);
      }
      return;
    }

    if (target.closest('#soundToggle')) {
      state.sound = !state.sound;
      saveState(state);
      renderPreferences('sound');
      if (state.sound) triggerSound('win', true);
      announce(`Sound ${state.sound ? 'on' : 'off'}.`);
      return;
    }

    if (target.closest('#hapticsToggle')) {
      state.haptics = !state.haptics;
      saveState(state);
      renderPreferences('haptics');
      if (state.haptics) triggerHaptics('draw', true);
      announce(`Vibration ${state.haptics ? 'on' : 'off'}.`);
      return;
    }

    if (isPopoverOpen() && !target.closest('#prefsPopover')) {
      closePopover(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.repeat) {
      return;
    }

    if (event.key === 'Escape' && isPopoverOpen()) {
      event.preventDefault();
      closePopover(true);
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
      mq.addEventListener('change', () => applyTheme(false));
    }
  }

  /* ------------------------------------------------------------------------
   * 7. Boot & Offline Service Worker Registration
   * ------------------------------------------------------------------------ */
  applyTheme(false);
  renderPreferences();
  renderScoreboard();
  renderStage(false);

  if ('serviceWorker' in navigator && window.isSecureContext) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Silent fallback when service workers are blocked
      });
    });
  }
})();
