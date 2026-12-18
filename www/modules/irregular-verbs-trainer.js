// @ts-check
/// <reference path="./types.js" />
/**
 * ============================================================================
 * AI LYRIC-TRAINER - IRREGULAR VERBS INTERACTIVE TRAINER MODULE
 * Handles interactive training modes: Input typing, 3D Flashcards, and Quiz tests,
 * including keyboard layout auto-conversion, feedback, and XP scoring.
 * @AI-SECTION: IRREGULAR_VERBS_TRAINER
 * ============================================================================
 */

(function() {
  // Helper to escape HTML characters
  function escapeHTML(str) {
    if (typeof str !== 'string') return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Bridging helpers from irregular-verbs.js
  const isVerbLearned = (v1) => typeof window.isVerbLearned === 'function' ? window.isVerbLearned(v1) : false;
  const getDictEntry = (v1) => typeof window.getDictEntry === 'function' ? window.getDictEntry(v1) : null;
  const recordCorrect = (v1) => typeof window.recordVerbCorrect === 'function' && window.recordVerbCorrect(v1);
  const recordIncorrect = (v1) => typeof window.recordVerbIncorrect === 'function' && window.recordVerbIncorrect(v1);
  const speakForms = (v1, v2, v3, notify) => typeof window.speakIrregularForms === 'function' && window.speakIrregularForms(v1, v2, v3, notify);
  const convertLayout = (el, dir, evt) => typeof window.convertKeyboardLayout === 'function' && window.convertKeyboardLayout(el, dir, evt);
  const MASTERY_THRESHOLD = window.MASTERY_THRESHOLD || 3;
  const isMobileTouch = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;

  /**
   * Resolve safe non-empty prompt text for a verb (falls back to reference translation or V1)
   * @param {any} verb
   * @returns {{ label: string, text: string, isFallbackV1: boolean }}
   */
  function getVerbPromptInfo(verb) {
    const rawTrans = (verb && typeof verb.translation === 'string') ? verb.translation.trim() : '';
    if (rawTrans) {
      return { label: 'Перевод глагола:', text: rawTrans, isFallbackV1: false };
    }
    const ref = (verb && verb.v1 && typeof window.findIrregularVerb === 'function')
      ? window.findIrregularVerb(verb.v1, true)
      : null;
    if (ref && ref.translation) {
      return { label: 'Перевод глагола:', text: ref.translation, isFallbackV1: false };
    }
    return { label: 'Базовая форма (V1):', text: (verb && verb.v1) ? verb.v1 : '—', isFallbackV1: true };
  }

  /**
   * Update Leitner SRS level & nextReview in personalDictionary consistently across trainer modes
   * @param {string} v1
   * @param {'again'|'hard'|'good'|'easy'} quality
   */
  function syncDictLeitner(v1, quality) {
    const entry = getDictEntry(v1);
    if (!entry) return;
    const curLevel = typeof entry.level === 'number' ? entry.level : 0;
    const curInterval = typeof entry.interval === 'number' ? entry.interval : 0;
    const DAY_MS = 24 * 60 * 60 * 1000;

    if (quality === 'again') {
      entry.level = Math.max(0, curLevel - 1);
      entry.interval = 1;
    } else if (quality === 'hard') {
      entry.level = curLevel;
      entry.interval = 1;
    } else if (quality === 'good') {
      entry.level = Math.min(8, curLevel + 1);
      entry.interval = Math.max(1, curInterval * 2 || 1);
    } else if (quality === 'easy') {
      entry.level = Math.min(8, curLevel + 2);
      entry.interval = Math.max(3, Math.round((curInterval || 1) * 3));
    }
    entry.nextReview = Date.now() + entry.interval * DAY_MS;
    if (typeof window.saveDictionaryToStorage === 'function') {
      window.saveDictionaryToStorage();
    }
    if (typeof window.renderDictWordsList === 'function') {
      window.renderDictWordsList();
    }
  }

  /**
   * Log verb practice in DailyTracker (daily goals / Sparks) and 7-day / 28-day dictionary heatmap
   * @param {any} verb
   * @param {'again'|'hard'|'good'|'easy'} quality
   */
  function logVerbStudyActivity(verb, quality) {
    if (!verb || !verb.v1) return;
    if (typeof window.recordActivity === 'function') {
      window.recordActivity(1);
    }
    if (window.DailyTracker && typeof window.DailyTracker.recordFlashcardReview === 'function') {
      const dictEntry = getDictEntry(verb.v1);
      const resultMap = { again: 'forgot', hard: 'hard', good: 'correct', easy: 'easy' };
      const wordRecord = dictEntry || {
        word: `${verb.v1} (${verb.v2}, ${verb.v3})`,
        translation: verb.translation || '',
        level: isVerbLearned(verb.v1) ? 5 : 1,
        interval: isVerbLearned(verb.v1) ? 7 : 1
      };
      window.DailyTracker.recordFlashcardReview(wordRecord, /** @type {any} */ (resultMap[quality] || 'correct'), quality === 'again' ? 0 : 2);
    }
  }

  const TRAINER_PREFS_KEY = 'irreg_trainer_prefs';
  const MAX_REQUEUES_PER_VERB = 2;

  function loadTrainerPrefs() {
    try {
      const raw = localStorage.getItem(TRAINER_PREFS_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function saveTrainerPrefs(mode, scope) {
    try {
      localStorage.setItem(TRAINER_PREFS_KEY, JSON.stringify({ mode, scope }));
    } catch (e) {}
  }

  function updateProgressUI() {
    const progressText = document.getElementById('irregTrainerProgressText');
    const progressBar = document.getElementById('irregTrainerProgressBar');
    const totalNum = trainerQueue.length;
    if (totalNum === 0) {
      if (progressText) progressText.textContent = '0 / 0';
      if (progressBar) progressBar.style.width = '0%';
      return;
    }
    const currNum = Math.min(trainerCurrentIndex + 1, totalNum);
    const pct = trainerCurrentIndex >= totalNum ? 100 : Math.round((trainerCurrentIndex / totalNum) * 100);
    if (progressText) progressText.textContent = `${currNum} / ${totalNum}`;
    if (progressBar) progressBar.style.width = `${pct}%`;
  }

  // Trainer State (restored from user preferences if available)
  const savedPrefs = loadTrainerPrefs();
  let trainerMode = (savedPrefs && ['input', 'flashcard', 'quiz'].includes(savedPrefs.mode)) ? savedPrefs.mode : 'input';
  let trainerScope = (savedPrefs && ['not_learned', 'all', 'my_verbs'].includes(savedPrefs.scope)) ? savedPrefs.scope : 'not_learned';
  let trainerQueue = [];
  let trainerCurrentIndex = 0;
  let trainerScore = { correct: 0, total: 0 };
  let isCardFlipped = false;
  let hasUsedHint = false;
  let shouldAutoFocusNextInput = false;
  let sessionXPAwarded = false;
  /** @type {Record<string, number>} */
  let sessionRequeueCounts = Object.create(null);
  /** @type {Set<string>} */
  let sessionUniqueCorrect = new Set();
  /** @type {Set<string>} */
  let sessionNewlyLearned = new Set();
  /** @type {any} */
  let trainerAutoAdvanceTimer = null;
  /** @type {((e: KeyboardEvent) => void)|null} */
  let activeWindowKeyHandler = null;

  function detachStepKeyHandler() {
    if (activeWindowKeyHandler && typeof window !== 'undefined') {
      window.removeEventListener('keydown', activeWindowKeyHandler);
      activeWindowKeyHandler = null;
    }
  }

  /**
   * Bind keyboard shortcuts (Space/Enter/1-4) safely only while Irregular Trainer view is visible
   * @param {(e: KeyboardEvent) => void} handler
   */
  function attachStepKeyHandler(handler) {
    detachStepKeyHandler();
    if (typeof window === 'undefined') return;
    activeWindowKeyHandler = (e) => {
      const modal = document.getElementById('irregularVerbsModal');
      const trainerView = document.getElementById('irregTrainerView');
      if (!modal || modal.style.display === 'none' || !trainerView || trainerView.style.display === 'none') return;
      const dialog = document.getElementById('customDialogModal');
      if (dialog && dialog.style.display && dialog.style.display !== 'none') return;
      const tag = e.target && /** @type {HTMLElement} */ (e.target).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      handler(e);
    };
    window.addEventListener('keydown', activeWindowKeyHandler);
  }

  function clearTrainerTimer() {
    detachStepKeyHandler();
    if (trainerAutoAdvanceTimer) {
      clearTimeout(trainerAutoAdvanceTimer);
      trainerAutoAdvanceTimer = null;
    }
  }

  /**
   * Re-queue a missed/hinted verb up to MAX_REQUEUES_PER_VERB times per session to prevent infinite loops
   * @param {any} verb
   */
  function requeueVerbBounded(verb) {
    if (!verb || !verb.v1) return;
    const key = verb.v1.trim().toLowerCase();
    const count = sessionRequeueCounts[key] || 0;
    if (count >= MAX_REQUEUES_PER_VERB) return;
    sessionRequeueCounts[key] = count + 1;
    trainerQueue.push(verb);
    trainerScore.total = trainerQueue.length;
  }

  /**
   * Record an unassisted correct answer and track newly mastered verbs in this session
   * @param {any} verb
   */
  function markVerbCorrectInSession(verb) {
    if (!verb || !verb.v1) return;
    const key = verb.v1.trim().toLowerCase();
    const wasLearned = isVerbLearned(verb.v1);
    sessionUniqueCorrect.add(key);
    recordCorrect(verb.v1);
    if (!wasLearned && isVerbLearned(verb.v1)) {
      sessionNewlyLearned.add(key);
    }
  }

  function advanceToNextTrainerStep(keepInputFocus = false) {
    clearTrainerTimer();
    shouldAutoFocusNextInput = keepInputFocus;
    trainerCurrentIndex++;
    renderTrainerStep();
  }

  function isTrainerSessionActive() {
    return trainerQueue.length > 0 && trainerCurrentIndex < trainerQueue.length;
  }

  // TRAINER ENGINE LOGIC
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * Start or restart training session
   * @param {'top30'|'top60'|'all'|'my_verbs'} [scope]
   * @param {'input'|'flashcard'|'quiz'} [mode]
   */
  function startTrainer(scope, mode) {
    clearTrainerTimer();
    if (scope) trainerScope = scope;
    if (mode) trainerMode = mode;
    saveTrainerPrefs(trainerMode, trainerScope);

    const modeSelect = /** @type {HTMLSelectElement|null} */ (document.getElementById('irregTrainerModeSelect'));
    if (modeSelect && modeSelect.value !== trainerMode) {
      modeSelect.value = trainerMode;
    }
    const scopeSelect = /** @type {HTMLSelectElement|null} */ (document.getElementById('irregTrainerScopeSelect'));
    if (scopeSelect && scopeSelect.value !== trainerScope) {
      scopeSelect.value = trainerScope;
    }

    const all = window.irregularVerbsData || [];
    let pool = [];

    if (trainerScope === 'not_learned') {
      pool = all.filter(v => !isVerbLearned(v.v1));
      if (pool.length === 0 && all.length > 0) {
        // All verbs are learned! Show congratulatory message with 1-tap repeat button.
        trainerQueue = [];
        trainerCurrentIndex = 0;
        trainerScore = { correct: 0, total: 0 };
        const cardEl = document.getElementById('irregTrainerCardContainer');
        const completeView = document.getElementById('irregTrainerCompleteView');
        const progressText = document.getElementById('irregTrainerProgressText');
        const progressBar = document.getElementById('irregTrainerProgressBar');
        if (progressText) progressText.textContent = '0 / 0';
        if (progressBar) progressBar.style.width = '100%';
        if (completeView) completeView.style.display = 'none';
        if (cardEl) {
          cardEl.style.display = 'block';
          cardEl.innerHTML = `
            <div style="text-align: center; padding: 36px 20px; color: var(--text-muted); font-size: 0.9rem; display: flex; flex-direction: column; align-items: center; gap: 10px;">
              <div class="irreg-all-learned-title" style="font-size: 1.2rem; font-weight: 800; color: #22c55e;">Все глаголы выучены!</div>
              <div style="font-size: 0.85rem; color: var(--text-main);">Вы правильно ответили минимум ${MASTERY_THRESHOLD} раза подряд на каждый глагол.</div>
              <div style="display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; margin-top: 6px;">
                <button type="button" id="irregEmptyRepeatAllBtn" class="irreg-btn-primary">Повторить все глаголы</button>
                <button type="button" id="irregEmptyGoCatalogBtn" class="irreg-btn-secondary">Открыть каталог</button>
              </div>
            </div>
          `;
          const repBtn = document.getElementById('irregEmptyRepeatAllBtn');
          if (repBtn) repBtn.addEventListener('click', () => startTrainer('all'));
          const catBtn = document.getElementById('irregEmptyGoCatalogBtn');
          if (catBtn) catBtn.addEventListener('click', () => {
            if (typeof window.switchIrregularTab === 'function') window.switchIrregularTab('catalog');
          });
        }
        return;
      }
    } else if (trainerScope === 'my_verbs') {
      pool = all.filter(v => !!getDictEntry(v.v1));
      if (pool.length === 0 && all.length > 0) {
        trainerQueue = [];
        trainerCurrentIndex = 0;
        trainerScore = { correct: 0, total: 0 };
        const cardEl = document.getElementById('irregTrainerCardContainer');
        const completeView = document.getElementById('irregTrainerCompleteView');
        updateProgressUI();
        if (completeView) completeView.style.display = 'none';
        if (cardEl) {
          cardEl.style.display = 'block';
          cardEl.innerHTML = `
            <div style="text-align: center; padding: 36px 20px; color: var(--text-muted); font-size: 0.9rem; display: flex; flex-direction: column; align-items: center; gap: 10px;">
              <div style="font-size: 0.95rem; font-weight: 700; color: var(--text-main);">В словаре нет неправильных глаголов</div>
              <div style="font-size: 0.82rem;">Отметьте нужные глаголы кнопкой «+ В словарь» во вкладке «Каталог» или запустите тренировку по всем глаголам.</div>
              <div style="display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; margin-top: 6px;">
                <button type="button" id="irregEmptyTrainAllBtn" class="irreg-btn-primary">Тренировать все</button>
                <button type="button" id="irregEmptyDictGoCatBtn" class="irreg-btn-secondary">Открыть каталог</button>
              </div>
            </div>
          `;
          const trainAllBtn = document.getElementById('irregEmptyTrainAllBtn');
          if (trainAllBtn) trainAllBtn.addEventListener('click', () => startTrainer('all'));
          const goCatBtn = document.getElementById('irregEmptyDictGoCatBtn');
          if (goCatBtn) goCatBtn.addEventListener('click', () => {
            if (typeof window.switchIrregularTab === 'function') window.switchIrregularTab('catalog');
          });
        }
        return;
      }
    } else {
      pool = [...all];
    }

    // Shuffle pool (Fisher-Yates)
    const shuffled = [...pool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    if (shuffled.length === 0) {
      trainerQueue = [];
      trainerCurrentIndex = 0;
      trainerScore = { correct: 0, total: 0 };
      const cardEl = document.getElementById('irregTrainerCardContainer');
      const completeView = document.getElementById('irregTrainerCompleteView');
      const progressText = document.getElementById('irregTrainerProgressText');
      const progressBar = document.getElementById('irregTrainerProgressBar');
      if (progressText) progressText.textContent = '0 / 0';
      if (progressBar) progressBar.style.width = '0%';
      if (completeView) completeView.style.display = 'none';
      if (cardEl) {
        cardEl.style.display = 'block';
        cardEl.innerHTML = `
          <div style="text-align: center; padding: 36px 20px; color: var(--text-muted); font-size: 0.9rem; display: flex; flex-direction: column; align-items: center; gap: 10px;">
            <div style="font-size: 0.95rem; font-weight: 700; color: var(--text-main);">Нет глаголов для тренировки</div>
            <div style="font-size: 0.82rem;">Добавьте свои неправильные глаголы в каталог — формы подставятся автоматически.</div>
            <button type="button" id="irregEmptyAddVerbBtn" class="irreg-btn-primary" style="margin-top: 6px;">+ Добавить свой глагол</button>
          </div>
        `;
        const addBtn = document.getElementById('irregEmptyAddVerbBtn');
        if (addBtn) addBtn.addEventListener('click', () => {
          if (typeof window.openCustomIrregularVerbForm === 'function') {
            window.openCustomIrregularVerbForm();
          } else if (typeof window.switchIrregularTab === 'function') {
            window.switchIrregularTab('catalog');
          }
        });
      }
      return;
    }

    trainerQueue = shuffled.slice(0, Math.min(25, shuffled.length));
    trainerCurrentIndex = 0;
    trainerScore = { correct: 0, total: trainerQueue.length };
    isCardFlipped = false;
    hasUsedHint = false;
    sessionXPAwarded = false;
    sessionRequeueCounts = Object.create(null);
    sessionUniqueCorrect = new Set();
    sessionNewlyLearned = new Set();
    shouldAutoFocusNextInput = !isMobileTouch();

    renderTrainerStep();
  }

  /**
   * Render the current step in the trainer view
   */
  function renderTrainerStep() {
    clearTrainerTimer();
    const cardEl = document.getElementById('irregTrainerCardContainer');
    const completeView = document.getElementById('irregTrainerCompleteView');
    const progressText = document.getElementById('irregTrainerProgressText');
    const progressBar = document.getElementById('irregTrainerProgressBar');

    if (!cardEl) return;
    cardEl.onkeydown = null;

    // Check if session finished
    if (trainerCurrentIndex >= trainerQueue.length) {
      updateProgressUI();
      cardEl.style.display = 'none';
      if (completeView) {
        completeView.style.display = 'flex';
        renderCompleteStats();
      }
      return;
    }

    if (completeView) completeView.style.display = 'none';
    cardEl.style.display = 'block';

    const currentVerb = trainerQueue[trainerCurrentIndex];
    isCardFlipped = false;
    hasUsedHint = false;

    // Update Progress UI
    updateProgressUI();

    if (trainerMode === 'input') {
      renderInputTrainerCard(currentVerb);
    } else if (trainerMode === 'flashcard') {
      renderFlashcardTrainerCard(currentVerb);
    } else if (trainerMode === 'quiz') {
      renderQuizTrainerCard(currentVerb);
    }
  }

  /**
   * Render Mode 1: Interactive Input (Fill in all 3 forms V1, V2, V3 given translation)
   * @param {any} verb
   */
  function renderInputTrainerCard(verb) {
    const cardEl = document.getElementById('irregTrainerCardContainer');
    if (!cardEl) return;
    cardEl.onkeydown = null;

    let isChecked = false;
    let canAdvance = false;
    const promptInfo = getVerbPromptInfo(verb);

    cardEl.innerHTML = `
      <div class="irreg-exercise-box">
        <div class="irreg-ex-header">
          <span class="irreg-ex-type-badge">Напишите все 3 формы</span>
          <button type="button" id="irregInputSpeakBtn" class="irreg-ex-speak-v1" style="display: none;" title="Озвучить 3 формы">🔊 Озвучить</button>
        </div>

        <div class="irreg-ex-prompt" style="text-align: center; margin: 12px 0;">
          <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; font-weight: 700; margin-bottom: 6px;">${escapeHTML(promptInfo.label)}</div>
          <div class="irreg-ex-translation" style="font-size: 1.45rem; font-weight: 800; color: var(--text-main);">«${escapeHTML(promptInfo.text)}»</div>
          ${verb.example ? `<div style="font-size: 0.75rem; color: var(--text-muted); font-style: italic; margin-top: 6px;">Контекст: «${escapeHTML(verb.example)}»</div>` : ''}
        </div>

        <div class="irreg-ex-inputs-grid">
          <div class="irreg-input-group">
            <label for="irregInputV1" class="irreg-input-label">V1 (Infinitive):</label>
            <input type="text" id="irregInputV1" class="irreg-text-input" placeholder="Форма V1..." autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="next">
          </div>
          <div class="irreg-input-group">
            <label for="irregInputV2" class="irreg-input-label">V2 (Past Simple):</label>
            <input type="text" id="irregInputV2" class="irreg-text-input" placeholder="Форма V2..." autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="next">
          </div>
          <div class="irreg-input-group">
            <label for="irregInputV3" class="irreg-input-label">V3 (Past Participle):</label>
            <input type="text" id="irregInputV3" class="irreg-text-input" placeholder="Форма V3..." autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done">
          </div>
        </div>

        <div id="irregFeedbackMsg" class="irreg-feedback-msg" style="display: none;"></div>

        <div class="irreg-ex-controls">
          <button id="irregHintBtn" class="irreg-btn-secondary">
            Подсказка
          </button>
          <button id="irregSkipBtn" class="irreg-btn-secondary">
            Показать ответ
          </button>
          <button id="irregCheckBtn" class="irreg-btn-primary">
            Проверить <span class="irreg-desktop-hint">(Enter)</span>
          </button>
        </div>
      </div>
    `;

    const inputV1 = /** @type {HTMLInputElement} */ (document.getElementById('irregInputV1'));
    const inputV2 = /** @type {HTMLInputElement} */ (document.getElementById('irregInputV2'));
    const inputV3 = /** @type {HTMLInputElement} */ (document.getElementById('irregInputV3'));
    const checkBtn = document.getElementById('irregCheckBtn');
    const hintBtn = document.getElementById('irregHintBtn');
    const skipBtn = document.getElementById('irregSkipBtn');
    const speakReplayBtn = document.getElementById('irregInputSpeakBtn');

    if (speakReplayBtn) {
      speakReplayBtn.addEventListener('click', () => {
        speakForms(verb.v1, verb.v2, verb.v3, true);
      });
    }

    if (shouldAutoFocusNextInput && inputV1) {
      if (isMobileTouch()) {
        inputV1.focus();
      } else {
        setTimeout(() => {
          if (inputV1) inputV1.focus();
        }, 80);
      }
    }
    shouldAutoFocusNextInput = false;

    // Real-time layout auto-correction (Cyrillic -> Latin for English forms, IME-safe)
    [inputV1, inputV2, inputV3].forEach(inp => {
      if (!inp) return;
      inp.addEventListener('input', (e) => convertLayout(inp, 'cyrToLat', e));
      inp.addEventListener('compositionend', () => convertLayout(inp, 'cyrToLat'));
    });

    const handleAdvance = (keepFocus = true) => {
      if (!canAdvance) return;
      advanceToNextTrainerStep(keepFocus);
    };

    // Enter navigation between inputs
    if (inputV1 && inputV2 && inputV3) {
      inputV1.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (isChecked) {
            handleAdvance();
          } else if (inputV1.value.trim().length > 0) {
            inputV2.focus();
          }
        }
      });

      inputV2.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (isChecked) {
            handleAdvance();
          } else if (inputV2.value.trim().length > 0) {
            inputV3.focus();
          }
        }
      });

      inputV3.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (isChecked) {
            handleAdvance();
          } else {
            doCheck();
          }
        }
      });
    }

    if (checkBtn) {
      checkBtn.onclick = () => {
        if (isChecked) {
          handleAdvance();
        } else {
          doCheck();
        }
      };
    }

    // Card-level Enter key handler when checked (so user can press Enter from anywhere on card)
    cardEl.onkeydown = (e) => {
      if (e.key === 'Enter' && isChecked) {
        e.preventDefault();
        handleAdvance();
      }
    };

    function doCheck() {
      if (isChecked) return;

      if (!inputV1 || !inputV2 || !inputV3) return;
      convertLayout(inputV1, 'cyrToLat');
      convertLayout(inputV2, 'cyrToLat');
      convertLayout(inputV3, 'cyrToLat');

      const userV1 = inputV1.value.trim().toLowerCase();
      const userV2 = inputV2.value.trim().toLowerCase();
      const userV3 = inputV3.value.trim().toLowerCase();

      if (!userV1 && !userV2 && !userV3) {
        inputV1.focus();
        return;
      }

      const feedback = document.getElementById('irregFeedbackMsg');
      if (!feedback) return;

      const acceptedV1 = parseAcceptedVariants(verb.v1);
      const acceptedV2 = parseAcceptedVariants(verb.v2);
      const acceptedV3 = parseAcceptedVariants(verb.v3);

      const isV1Correct = acceptedV1.includes(userV1);
      const isV2Correct = acceptedV2.includes(userV2);
      const isV3Correct = acceptedV3.includes(userV3);

      isChecked = true;
      if (speakReplayBtn) speakReplayBtn.style.display = 'inline-flex';

      if (isV1Correct && isV2Correct && isV3Correct) {
        // Correct!
        inputV1.classList.remove('is-error');
        inputV2.classList.remove('is-error');
        inputV3.classList.remove('is-error');
        inputV1.classList.add('is-correct');
        inputV2.classList.add('is-correct');
        inputV3.classList.add('is-correct');

        feedback.className = 'irreg-feedback-msg is-success';
        feedback.style.display = 'block';

        if (!hasUsedHint) {
          feedback.innerHTML = `Верно! <strong>${escapeHTML(verb.v1)}</strong> → <strong>${escapeHTML(verb.v2)}</strong> → <strong>${escapeHTML(verb.v3)}</strong>`;
          trainerScore.correct++;
          markVerbCorrectInSession(verb);
          syncDictLeitner(verb.v1, 'good');
          logVerbStudyActivity(verb, 'good');
        } else {
          feedback.innerHTML = `Верно (с подсказкой — закрепим ещё раз в конце)!<br><strong>${escapeHTML(verb.v1)}</strong> → <strong>${escapeHTML(verb.v2)}</strong> → <strong>${escapeHTML(verb.v3)}</strong>`;
          requeueVerbBounded(verb);
          logVerbStudyActivity(verb, 'hard');
          updateProgressUI();
        }

        // Pronounce
        speakForms(verb.v1, verb.v2, verb.v3);

        if (checkBtn) {
          checkBtn.innerHTML = 'Следующий <span class="irreg-desktop-hint">(Enter)</span>';
        }

        // NO auto-advance timer! User advances strictly on Enter or click.
        clearTrainerTimer();

        // Enable advance after current Enter keydown event has completely finished
        setTimeout(() => {
          canAdvance = true;
          if (!isMobileTouch()) {
            if (checkBtn) checkBtn.focus();
          } else if (checkBtn) {
            checkBtn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          }
        }, 120);

      } else {
        // Incorrect
        if (!isV1Correct) { inputV1.classList.add('is-error'); inputV1.classList.remove('is-correct'); } else { inputV1.classList.add('is-correct'); inputV1.classList.remove('is-error'); }
        if (!isV2Correct) { inputV2.classList.add('is-error'); inputV2.classList.remove('is-correct'); } else { inputV2.classList.add('is-correct'); inputV2.classList.remove('is-error'); }
        if (!isV3Correct) { inputV3.classList.add('is-error'); inputV3.classList.remove('is-correct'); } else { inputV3.classList.add('is-correct'); inputV3.classList.remove('is-error'); }

        feedback.className = 'irreg-feedback-msg is-error';
        feedback.style.display = 'block';
        feedback.innerHTML = `
          Неверно.<br>
          Правильно: <strong>${escapeHTML(verb.v1)}</strong> → <strong>${escapeHTML(verb.v2)}</strong> → <strong>${escapeHTML(verb.v3)}</strong>
        `;

        // Reset mastery streak on error
        recordIncorrect(verb.v1);
        syncDictLeitner(verb.v1, 'again');
        logVerbStudyActivity(verb, 'again');

        // Pronounce correct forms so the user hears how they sound
        speakForms(verb.v1, verb.v2, verb.v3);

        // Re-queue the verb for reinforcement at end of session
        requeueVerbBounded(verb);
        updateProgressUI();

        clearTrainerTimer();
        if (checkBtn) {
          checkBtn.innerHTML = 'Далее <span class="irreg-desktop-hint">(Enter)</span>';
        }

        setTimeout(() => {
          canAdvance = true;
          if (!isMobileTouch()) {
            if (checkBtn) checkBtn.focus();
          } else if (checkBtn) {
            checkBtn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          }
        }, 120);
      }
    }

    if (hintBtn) {
      hintBtn.addEventListener('click', () => {
        if (isChecked) return;
        hasUsedHint = true;

        /** @type {Array<[HTMLInputElement|null, string, Array<string>]>} */
        const fields = [
          [inputV1, verb.v1, parseAcceptedVariants(verb.v1)],
          [inputV2, verb.v2, parseAcceptedVariants(verb.v2)],
          [inputV3, verb.v3, parseAcceptedVariants(verb.v3)]
        ];
        /** @type {HTMLInputElement|null} */
        let firstIncompleteInput = null;

        fields.forEach(([inp, targetRaw, accepted]) => {
          if (!inp || !targetRaw) return;
          convertLayout(inp, 'cyrToLat');
          const curVal = inp.value.trim().toLowerCase();
          // Preserve forms the user already entered correctly!
          if (curVal && accepted.includes(curVal)) return;

          if (!firstIncompleteInput) firstIncompleteInput = inp;
          const primary = targetRaw.replace(/\([^)]*\)|\[[^\]]*\]/g, '').split(/\s*[\/,]\s*/)[0].trim();
          if (!primary) return;

          const baseHintLen = primary.length <= 3 ? 1 : 2;
          const maxHintLen = Math.max(1, primary.length - 1);
          let nextLen = baseHintLen;
          if (curVal && primary.toLowerCase().startsWith(curVal) && curVal.length >= baseHintLen) {
            nextLen = Math.min(maxHintLen, curVal.length + 1);
          } else {
            nextLen = Math.min(maxHintLen, baseHintLen);
          }
          inp.value = primary.slice(0, nextLen);
        });

        if (firstIncompleteInput) {
          firstIncompleteInput.focus();
          try {
            const len = firstIncompleteInput.value.length;
            firstIncompleteInput.setSelectionRange(len, len);
          } catch(e) {}
        }
      });
    }

    if (skipBtn) {
      skipBtn.addEventListener('click', () => {
        if (isChecked) return;
        isChecked = true;
        if (speakReplayBtn) speakReplayBtn.style.display = 'inline-flex';

        if (inputV1) inputV1.value = verb.v1;
        if (inputV2) inputV2.value = verb.v2;
        if (inputV3) inputV3.value = verb.v3;

        const feedback = document.getElementById('irregFeedbackMsg');
        if (feedback) {
          feedback.className = 'irreg-feedback-msg is-info';
          feedback.style.display = 'block';
          feedback.innerHTML = `Ответ: <strong>${escapeHTML(verb.v1)}</strong> → <strong>${escapeHTML(verb.v2)}</strong> → <strong>${escapeHTML(verb.v3)}</strong>`;
        }

        speakForms(verb.v1, verb.v2, verb.v3);

        // Reset mastery on skip
        recordIncorrect(verb.v1);
        syncDictLeitner(verb.v1, 'again');
        logVerbStudyActivity(verb, 'again');

        // Re-queue for reinforcement
        requeueVerbBounded(verb);
        updateProgressUI();

        clearTrainerTimer();
        if (checkBtn) {
          checkBtn.innerHTML = 'Далее <span class="irreg-desktop-hint">(Enter)</span>';
        }

        setTimeout(() => {
          canAdvance = true;
          if (!isMobileTouch()) {
            if (checkBtn) checkBtn.focus();
          } else if (checkBtn) {
            checkBtn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          }
        }, 120);
      });
    }
  }

  /**
   * Normalize verb form string to compare with user inputs (accepts both single form and combined variants)
   * @param {string} val
   * @returns {Array<string>}
   */
  function parseAcceptedVariants(val) {
    if (!val) return [];
    const raw = val.toLowerCase().trim();
    const stripped = raw.replace(/\([^)]*\)|\[[^\]]*\]/g, '').trim();
    const parts = stripped.split(/\s*[\/,;]\s*/).map(s => s.trim()).filter(Boolean);
    const set = new Set(parts);
    set.add(raw);
    if (stripped) set.add(stripped);
    if (parts.length > 0) {
      set.add(parts.join(' / '));
      set.add(parts.join('/'));
      set.add(parts.join(', '));
      set.add(parts.join(' '));
    }
    return Array.from(set);
  }

  function renderFlashcardTrainerCard(verb) {
    const cardEl = document.getElementById('irregTrainerCardContainer');
    if (!cardEl) return;
    cardEl.onkeydown = null;
    const promptInfo = getVerbPromptInfo(verb);

    cardEl.innerHTML = `
      <div class="irreg-flashcard-wrapper">
        <div class="irreg-flashcard" id="irregFlashcard">
          <!-- FRONT -->
          <div class="irreg-card-face irreg-card-front">
            <span class="irreg-card-badge">${promptInfo.isFallbackV1 ? 'Глагол (V1)' : 'Перевод'}</span>
            <div class="irreg-front-word">${escapeHTML(promptInfo.text)}</div>
            <div class="irreg-card-hint">Вспомните все 3 формы (V1, V2, V3)</div>
          </div>
          <!-- BACK -->
          <div class="irreg-card-face irreg-card-back">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span class="irreg-card-badge">3 Формы глагола</span>
              <button type="button" id="irregFlashcardSpeakBtn" class="irreg-ex-speak-v1" title="Озвучить 3 формы">🔊</button>
            </div>
            <div class="irreg-back-forms">
              <div><strong>V1:</strong> <span>${escapeHTML(verb.v1)}</span></div>
              <div><strong>V2:</strong> <span>${escapeHTML(verb.v2)}</span></div>
              <div><strong>V3:</strong> <span>${escapeHTML(verb.v3)}</span></div>
            </div>
            ${!promptInfo.isFallbackV1 ? `<div class="irreg-back-translation">${escapeHTML(promptInfo.text)}</div>` : ''}
            ${verb.example ? `<div class="irreg-back-example">«${escapeHTML(verb.example)}»</div>` : ''}
          </div>
        </div>

        <!-- Rating controls (shown when flipped) -->
        <div class="irreg-rating-bar" id="irregRatingBar" style="display: none;">
          <button class="irreg-rate-btn rate-again" id="irregRateAgain">Снова</button>
          <button class="irreg-rate-btn rate-hard" id="irregRateHard">Трудно</button>
          <button class="irreg-rate-btn rate-good" id="irregRateGood">Хорошо</button>
          <button class="irreg-rate-btn rate-easy" id="irregRateEasy">Легко</button>
        </div>

        <div class="irreg-flip-trigger-row" id="irregFlipTriggerRow">
          <button class="irreg-btn-primary" id="irregFlipBtn" style="width: 100%; justify-content: center;">
            Показать формы (V1, V2, V3)
          </button>
        </div>
      </div>
    `;

    const card = document.getElementById('irregFlashcard');
    const flipBtn = document.getElementById('irregFlipBtn');
    const ratingBar = document.getElementById('irregRatingBar');
    const triggerRow = document.getElementById('irregFlipTriggerRow');
    const cardSpeakBtn = document.getElementById('irregFlashcardSpeakBtn');

    if (cardSpeakBtn) {
      cardSpeakBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        speakForms(verb.v1, verb.v2, verb.v3, true);
      });
    }

    const flip = () => {
      if (isCardFlipped) return;
      isCardFlipped = true;
      if (card) card.classList.add('flipped');
      if (ratingBar) ratingBar.style.display = 'flex';
      if (triggerRow) triggerRow.style.display = 'none';
      speakForms(verb.v1, verb.v2, verb.v3);
    };

    if (card) card.addEventListener('click', flip);
    if (flipBtn) flipBtn.addEventListener('click', flip);

    // Rating buttons with distinct SRS & mastery behavior
    const btnAgain = document.getElementById('irregRateAgain');
    const btnHard = document.getElementById('irregRateHard');
    const btnGood = document.getElementById('irregRateGood');
    const btnEasy = document.getElementById('irregRateEasy');

    /** @param {'again'|'hard'|'good'|'easy'} rating */
    const advanceWithRating = (rating) => {
      if (rating === 'again') {
        recordIncorrect(verb.v1);
        syncDictLeitner(verb.v1, 'again');
        logVerbStudyActivity(verb, 'again');
        requeueVerbBounded(verb);
      } else if (rating === 'hard') {
        // Recalled with effort: count towards session accuracy & keep current streak without advancing mastery
        trainerScore.correct++;
        sessionUniqueCorrect.add(verb.v1.trim().toLowerCase());
        syncDictLeitner(verb.v1, 'hard');
        logVerbStudyActivity(verb, 'hard');
      } else if (rating === 'good') {
        trainerScore.correct++;
        markVerbCorrectInSession(verb);
        syncDictLeitner(verb.v1, 'good');
        logVerbStudyActivity(verb, 'good');
      } else if (rating === 'easy') {
        trainerScore.correct++;
        markVerbCorrectInSession(verb);
        syncDictLeitner(verb.v1, 'easy');
        logVerbStudyActivity(verb, 'easy');
      }
      trainerCurrentIndex++;
      renderTrainerStep();
    };

    if (btnAgain) btnAgain.addEventListener('click', () => advanceWithRating('again'));
    if (btnHard) btnHard.addEventListener('click', () => advanceWithRating('hard'));
    if (btnGood) btnGood.addEventListener('click', () => advanceWithRating('good'));
    if (btnEasy) btnEasy.addEventListener('click', () => advanceWithRating('easy'));

    // Keyboard shortcuts: Space/Enter to flip, 1-4 to rate
    attachStepKeyHandler((e) => {
      if (!isCardFlipped) {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          flip();
        }
      } else {
        if (e.key === '1') { e.preventDefault(); advanceWithRating('again'); }
        else if (e.key === '2') { e.preventDefault(); advanceWithRating('hard'); }
        else if (e.key === '3' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); advanceWithRating('good'); }
        else if (e.key === '4') { e.preventDefault(); advanceWithRating('easy'); }
      }
    });
  }

  /**
   * Render Mode 3: Multiple Choice Quiz (tests both V2 -> V3 forms together)
   * @param {any} verb
   */
  function renderQuizTrainerCard(verb) {
    const cardEl = document.getElementById('irregTrainerCardContainer');
    if (!cardEl) return;
    cardEl.onkeydown = null;
    let quizAnswered = false;

    const formatPair = (v2Str, v3Str) => `${v2Str} → ${v3Str}`;
    const correctAnswer = formatPair(verb.v2, verb.v3);
    const targetV2Variants = new Set(parseAcceptedVariants(verb.v2));
    const targetV3Variants = new Set(parseAcceptedVariants(verb.v3));

    const isSamePairAsCorrect = (candV2, candV3) => {
      const c2 = parseAcceptedVariants(candV2);
      const c3 = parseAcceptedVariants(candV3);
      const v2Overlap = c2.some(x => targetV2Variants.has(x));
      const v3Overlap = c3.some(x => targetV3Variants.has(x));
      return v2Overlap && v3Overlap;
    };

    const distractors = [];
    // Smart pedagogical distractor: swapped V3 -> V2 when V2 and V3 differ (e.g. "gone -> went")
    if (!isSamePairAsCorrect(verb.v3, verb.v2)) {
      distractors.push(formatPair(verb.v3, verb.v2));
    }

    // Pick remaining distractors from other irregular verbs (falling back to reference list if current dataset is small)
    const all = window.irregularVerbsData || [];
    const refAll = window.REFERENCE_IRREGULAR_VERBS || [];
    const combinedPool = all.length >= 6 ? all : [...all, ...refAll];
    const others = combinedPool.filter(v => v && v.v1 && v.v1.toLowerCase() !== verb.v1.toLowerCase());
    const shuffledOthers = [...others].sort(() => 0.5 - Math.random());

    for (let i = 0; i < shuffledOthers.length && distractors.length < 3; i++) {
      const cand = shuffledOthers[i];
      if (!cand.v2 || !cand.v3) continue;
      const pairLabel = formatPair(cand.v2, cand.v3);
      if (!isSamePairAsCorrect(cand.v2, cand.v3) && !distractors.includes(pairLabel)) {
        distractors.push(pairLabel);
      }
    }

    // Assemble and shuffle options
    const options = [correctAnswer, ...distractors].sort(() => 0.5 - Math.random());
    const promptInfo = getVerbPromptInfo(verb);

    cardEl.innerHTML = `
      <div class="irreg-exercise-box">
        <div class="irreg-ex-header">
          <span class="irreg-ex-type-badge">Тест (V2 → V3)</span>
          <button type="button" id="irregQuizSpeakBtn" class="irreg-ex-speak-v1" title="Озвучить">🔊 Озвучить</button>
        </div>

        <div class="irreg-ex-prompt">
          <div class="irreg-quiz-question">Выберите правильные формы <strong>V2 → V3</strong> для глагола:</div>
          <div class="irreg-quiz-target-word">${escapeHTML(verb.v1)}</div>
          ${!promptInfo.isFallbackV1 ? `<div class="irreg-ex-translation">(${escapeHTML(promptInfo.text)})</div>` : ''}
        </div>

        <div class="irreg-quiz-grid" id="irregQuizOptionsGrid">
          ${options.map(opt => `
            <button class="irreg-quiz-btn" data-val="${escapeHTML(opt)}">
              ${escapeHTML(opt)}
            </button>
          `).join('')}
        </div>

        <div id="irregQuizFeedback" class="irreg-feedback-msg" style="display: none;"></div>
      </div>
    `;

    const optionBtns = cardEl.querySelectorAll('.irreg-quiz-btn');
    const feedback = document.getElementById('irregQuizFeedback');
    const quizSpeakBtn = document.getElementById('irregQuizSpeakBtn');

    if (quizSpeakBtn) {
      quizSpeakBtn.addEventListener('click', () => {
        if (quizAnswered) {
          speakForms(verb.v1, verb.v2, verb.v3, true);
        } else {
          speakForms(verb.v1, '', '', true);
        }
      });
    }

    if (feedback) {
      feedback.style.cursor = 'pointer';
      feedback.title = 'Нажмите, чтобы перейти к следующему глаголу';
      feedback.addEventListener('click', () => {
        if (quizAnswered) {
          advanceToNextTrainerStep(false);
        }
      });
    }

    optionBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        if (quizAnswered) return;
        quizAnswered = true;
        const targetBtn = /** @type {HTMLButtonElement} */ (e.currentTarget);
        const selected = targetBtn.dataset.val;

        // Disable all buttons
        optionBtns.forEach(b => /** @type {HTMLButtonElement} */ (b).disabled = true);

        const isCorrect = selected === correctAnswer;
        if (isCorrect) {
          targetBtn.classList.add('is-correct');
          trainerScore.correct++;
          markVerbCorrectInSession(verb);
          syncDictLeitner(verb.v1, 'good');
          logVerbStudyActivity(verb, 'good');
          if (feedback) {
            feedback.className = 'irreg-feedback-msg is-success';
            feedback.style.display = 'block';
            feedback.innerHTML = `Верно! <strong>${escapeHTML(verb.v1)}</strong> → <strong>${escapeHTML(verb.v2)}</strong> → <strong>${escapeHTML(verb.v3)}</strong> <span style="opacity:0.7; font-size:0.78rem; margin-left:6px;">Далее →</span>`;
          }
          speakForms(verb.v1, verb.v2, verb.v3);
        } else {
          targetBtn.classList.add('is-error');
          // Highlight the correct one
          optionBtns.forEach(b => {
            if (/** @type {HTMLButtonElement} */ (b).dataset.val === correctAnswer) {
              b.classList.add('is-correct');
            }
          });
          if (feedback) {
            feedback.className = 'irreg-feedback-msg is-error';
            feedback.style.display = 'block';
            feedback.innerHTML = `Неверно. Правильно: <strong>${escapeHTML(verb.v1)}</strong> → <strong>${escapeHTML(verb.v2)}</strong> → <strong>${escapeHTML(verb.v3)}</strong> <span style="opacity:0.75; font-size:0.78rem; margin-left:6px;">Далее →</span>`;
          }
          speakForms(verb.v1, verb.v2, verb.v3);
          requeueVerbBounded(verb);
          recordIncorrect(verb.v1);
          syncDictLeitner(verb.v1, 'again');
          logVerbStudyActivity(verb, 'again');
          updateProgressUI();
        }

        if (trainerAutoAdvanceTimer) clearTimeout(trainerAutoAdvanceTimer);
        trainerAutoAdvanceTimer = setTimeout(() => {
          trainerAutoAdvanceTimer = null;
          advanceToNextTrainerStep(false);
        }, isCorrect ? 1300 : 2400);
      });
    });

    // Keyboard shortcuts: 1-4 to pick option, Space/Enter after answer to advance immediately
    attachStepKeyHandler((e) => {
      if (!quizAnswered) {
        const idx = ['1', '2', '3', '4'].indexOf(e.key);
        if (idx >= 0 && optionBtns[idx]) {
          e.preventDefault();
          /** @type {HTMLButtonElement} */ (optionBtns[idx]).click();
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        advanceToNextTrainerStep(false);
      }
    });
  }

  /**
   * Render completion view stats
   */
  function renderCompleteStats() {
    if (typeof window.updateIrregularStats === 'function') {
      window.updateIrregularStats();
    }
    const statsEl = document.getElementById('irregCompleteStatsText');
    const xpRewardEl = document.getElementById('irregCompleteXPReward');

    const accuracy = trainerScore.total > 0 
      ? Math.round((trainerScore.correct / trainerScore.total) * 100) 
      : 0;

    const uniqueSolved = sessionUniqueCorrect.size;
    const earnedXP = uniqueSolved > 0 ? uniqueSolved * 10 + (accuracy >= 80 ? 25 : 10) : 0;
    const newlyLearnedCount = sessionNewlyLearned.size;

    if (statsEl) {
      statsEl.innerHTML = `
        <div style="font-size: 1.1rem; color: var(--text-main); margin-bottom: 6px;">
          Правильно: <strong>${trainerScore.correct}</strong> из <strong>${trainerScore.total}</strong> (${accuracy}%)
        </div>
        ${newlyLearnedCount > 0 ? `<div style="font-size: 0.86rem; font-weight: 700; color: #22c55e; margin-bottom: 6px;">✓ Выучено за тренировку: ${newlyLearnedCount}</div>` : ''}
        <div style="font-size: 0.85rem; color: var(--text-muted);">
          ${earnedXP === 0 ? 'Попробуйте ещё раз — после верных ответов начисляется опыт!' : (accuracy >= 80 ? 'Отличный результат! Формы закреплены.' : 'Хорошая практика! Повторите ещё раз для автоматизма.')}
        </div>
      `;
    }

    if (xpRewardEl) {
      xpRewardEl.textContent = earnedXP > 0 ? `+${earnedXP} XP` : '0 XP';
    }

    // Award XP once per completed session in Gamification module if available
    if (earnedXP > 0 && !sessionXPAwarded) {
      sessionXPAwarded = true;
      if (typeof window.awardXP === 'function') {
        window.awardXP(earnedXP, 'irregular_verbs_trainer', xpRewardEl);
      } else if (typeof window.Gamification !== 'undefined' && typeof window.Gamification.addXP === 'function') {
        window.Gamification.addXP(earnedXP, 'Тренировка неправильных глаголов');
      }
    }
  }

  // ──────────────────────────────────────────────────────────────────────────

  // Expose on window
  window.IrregularVerbsTrainer = {
    startTrainer,
    clearTrainerTimer,
    renderTrainerStep,
    isTrainerSessionActive,
    setMode: (m) => { trainerMode = m; },
    setScope: (s) => { trainerScope = s; }
  };
  window.startIrregularVerbsTrainer = startTrainer;
  window.clearIrregularVerbsTrainerTimer = clearTrainerTimer;
  window.isIrregularTrainerActive = isTrainerSessionActive;
})();
