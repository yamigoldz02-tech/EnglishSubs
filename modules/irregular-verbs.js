// @ts-check
/// <reference path="./types.js" />
/**
 * ============================================================================
 * AI LYRIC-TRAINER - IRREGULAR VERBS MODULE & LEARNING ENGINE
 * Complete Hub for browsing, dictionary integration, and interactive practice
 * of English irregular verb forms (V1 Base, V2 Past Simple, V3 Past Participle).
 * @AI-SECTION: IRREGULAR_VERBS_ENGINE
 * ============================================================================
 */

(function() {
  // Immediate global fallback to prevent any premature call errors
  window.openIrregularVerbsModal = function(tab) {
    if (typeof openModal === 'function') openModal(tab);
  };

  // State variables
  let activeTab = 'catalog'; // 'catalog' or 'trainer'
  let catalogFilter = 'all'; // 'top30', 'top60', 'all', 'in_dict'
  let catalogSearch = '';
  
  // Trainer State & Engine are managed in modules/irregular-verbs-trainer.js

  /**
   * Escape HTML entities to prevent XSS
   * @param {string} str
   * @returns {string}
   */
  
  // ── Keyboard Layout Auto-Correction Maps (Letters Only — Preserves Punctuation) ──
  const CYR_TO_LAT_MAP = {
    'й':'q','ц':'w','у':'e','к':'r','е':'t','н':'y','г':'u','ш':'i','щ':'o','з':'p',
    'ф':'a','ы':'s','в':'d','а':'f','п':'g','р':'h','о':'j','л':'k',
    'д':'l','я':'z','ч':'x','с':'c','м':'v','и':'b','т':'n','ь':'m',
    'Й':'Q','Ц':'W','У':'E','К':'R','Е':'T','Н':'Y','Г':'U','Ш':'I','Щ':'O','З':'P',
    'Ф':'A','Ы':'S','В':'D','А':'F','П':'G','Р':'H','О':'J','Л':'K',
    'Д':'L','Я':'Z','Ч':'X','С':'C','М':'V','И':'B','Т':'N','Ь':'M'
  };

  const LAT_TO_CYR_MAP = {
    'q':'й','w':'ц','e':'у','r':'к','t':'е','y':'н','u':'г','i':'ш','o':'щ','p':'з',
    'a':'ф','s':'ы','d':'в','f':'а','g':'п','h':'р','j':'о','k':'л',
    'l':'д','z':'я','x':'ч','c':'с','v':'м','b':'и','n':'т','m':'ь',
    'Q':'Й','W':'Ц','E':'У','R':'К','T':'Е','Y':'Н','U':'Г','I':'Ш','O':'Щ','P':'З',
    'A':'Ф','S':'Ы','D':'В','F':'А','G':'П','H':'Р','J':'О','K':'Л',
    'L':'Д','Z':'Я','X':'Ч','C':'С','V':'М','B':'И','N':'Т','M':'Ь'
  };

  /**
   * Real-time keyboard layout auto-correction (Cyrillic <-> Latin),
   * safe for mobile IME composition / swipe keyboards and punctuation.
   * @param {HTMLInputElement|null} inputEl
   * @param {'cyrToLat'|'latToCyr'} direction
   * @param {any} [evt]
   */
  function convertLayout(inputEl, direction, evt) {
    if (!inputEl) return;
    if (evt && evt.isComposing) return;
    const map = direction === 'cyrToLat' ? CYR_TO_LAT_MAP : LAT_TO_CYR_MAP;
    const origVal = inputEl.value;
    if (!origVal) return;

    let hasMatch = false;
    for (let i = 0; i < origVal.length; i++) {
      if (map[origVal[i]] !== undefined) {
        hasMatch = true;
        break;
      }
    }
    if (!hasMatch) return;

    const selStart = inputEl.selectionStart;
    const selEnd = inputEl.selectionEnd;
    const newVal = origVal.split('').map(ch => map[ch] !== undefined ? map[ch] : ch).join('');

    if (newVal !== origVal) {
      inputEl.value = newVal;
      try {
        inputEl.setSelectionRange(selStart, selEnd);
      } catch(e) {}
    }
  }

  /**
   * Attach mobile-IME-safe layout conversion listeners to an input
   * @param {HTMLInputElement|null} inputEl
   * @param {'cyrToLat'|'latToCyr'} direction
   */
  function bindLayoutConvert(inputEl, direction) {
    if (!inputEl) return;
    inputEl.addEventListener('input', (e) => convertLayout(inputEl, direction, e));
    inputEl.addEventListener('compositionend', () => convertLayout(inputEl, direction));
  }

  // ── Mastery & Deletion Tombstone Tracking ───────────────────────────────
  // Tracks consecutive correct answers per verb. 3+ correct in a row = "learned".
  const MASTERY_KEY = 'irreg_verb_mastery';
  const DELETED_VERBS_KEY = 'deleted_irregular_verbs';
  const MASTERY_THRESHOLD = 3;

  function loadDeletedVerbsMap() {
    try {
      const raw = localStorage.getItem(DELETED_VERBS_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        /** @type {Record<string, number>} */
        const migrated = {};
        parsed.forEach(v => {
          if (typeof v === 'string' && v.trim()) migrated[v.trim().toLowerCase()] = Date.now();
        });
        return migrated;
      }
      return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch(e) { return {}; }
  }

  function saveDeletedVerbsMap(map) {
    try {
      localStorage.setItem(DELETED_VERBS_KEY, JSON.stringify(map));
    } catch(e) {}
  }

  function markVerbDeleted(v1) {
    if (!v1) return;
    const map = loadDeletedVerbsMap();
    map[v1.trim().toLowerCase()] = Date.now();
    saveDeletedVerbsMap(map);
  }

  function unmarkVerbDeleted(v1) {
    if (!v1) return;
    const map = loadDeletedVerbsMap();
    const key = v1.trim().toLowerCase();
    if (map[key] !== undefined) {
      delete map[key];
      saveDeletedVerbsMap(map);
    }
  }

  function isVerbTombstoned(v1, updatedAt = 0, deletedMap = null) {
    if (!v1) return false;
    const map = deletedMap || loadDeletedVerbsMap();
    const delTs = map[v1.trim().toLowerCase()];
    if (!delTs) return false;
    return (updatedAt || 0) <= delTs;
  }

  function loadMastery() {
    try {
      const saved = localStorage.getItem(MASTERY_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch(e) { return {}; }
  }

  function saveMastery(data) {
    try {
      localStorage.setItem(MASTERY_KEY, JSON.stringify(data));
    } catch(e) {}
  }

  /**
   * Record a correct answer for a verb (increment streak).
   * @param {string} v1
   */
  function recordCorrect(v1) {
    if (!v1) return;
    const m = loadMastery();
    const key = v1.toLowerCase();
    if (!m[key]) m[key] = { streak: 0, lastCorrect: 0 };
    m[key].streak++;
    m[key].lastCorrect = Date.now();
    saveMastery(m);
    updateHeaderStats();
  }

  /**
   * Record an incorrect answer for a verb (reset streak).
   * @param {string} v1
   */
  function recordIncorrect(v1) {
    if (!v1) return;
    const m = loadMastery();
    const key = v1.toLowerCase();
    if (!m[key]) m[key] = { streak: 0, lastCorrect: 0 };
    m[key].streak = 0;
    saveMastery(m);
    updateHeaderStats();
  }

  /**
   * Check if a verb is considered "learned" (streak >= threshold).
   * @param {string} v1
   * @returns {boolean}
   */
  function isVerbLearned(v1) {
    if (!v1) return false;
    const m = loadMastery();
    const entry = m[v1.toLowerCase()];
    return entry ? entry.streak >= MASTERY_THRESHOLD : false;
  }

  /**
   * Get mastery streak count for a verb.
   * @param {string} v1
   * @returns {number}
   */
  function getVerbStreak(v1) {
    if (!v1) return 0;
    const m = loadMastery();
    const entry = m[v1.toLowerCase()];
    return entry ? entry.streak : 0;
  }

  /**
   * Reset mastery for a verb (mark as "not learned").
   * @param {string} v1
   */
  function resetVerbMastery(v1) {
    if (!v1) return;
    const m = loadMastery();
    delete m[v1.toLowerCase()];
    saveMastery(m);
  }

    function escapeHTML(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Check if a verb (by V1) is already in the user's personal dictionary
   * @param {string} v1
   * @returns {any|null}
   */
  function getDictEntry(v1) {
    if (!v1 || typeof window.personalDictionary === 'undefined') return null;
    const q = v1.trim().toLowerCase();
    return window.personalDictionary.find(w => 
      (w.v1 && w.v1.toLowerCase() === q) || 
      (w.word && w.word.toLowerCase() === q)
    ) || null;
  }

  /**
   * Load user-defined custom irregular verbs from localStorage
   */
    let listenersBound = false;
    /** @type {string|null} */
    let editingOriginalV1 = null;

  const IRREGULAR_VERBS_MODAL_HTML = `
<div class="modal-overlay" id="irregularVerbsModal" style="display: none; z-index: 10120;">
    <div class="modal-card" style="width: 700px; max-width: 95%; height: 82vh; display: flex; flex-direction: column;">
      <div class="mobile-drag-handle"></div>

      <div class="modal-header" style="flex-shrink: 0;">
        <h3 class="irreg-modal-title" style="display: flex; align-items: center; gap: 8px; min-width: 0;">
          <svg class="ui-icon" width="18" height="18" style="flex-shrink: 0;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="m10 13-2 2 2 2"/><path d="m14 17 2-2-2-2"/></svg>
          <span class="irreg-modal-title-text">Неправильные глаголы</span>
        </h3>
        <div class="irreg-header-meta" style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
          <span id="irregTotalCountBadge" style="font-size: 0.72rem; color: var(--text-muted); font-weight: 600; white-space: nowrap;"></span>
          <span id="irregInDictCountBadge" style="font-size: 0.72rem; color: var(--accent-spotify); font-weight: 700; white-space: nowrap;"></span>
          <button class="modal-close-btn" id="closeIrregularVerbsBtn" title="Закрыть">✕</button>
        </div>
      </div>

      <!-- Tabs -->
      <div class="dict-tabs">
        <button class="dict-tab active" id="irregTabCatalog">Каталог</button>
        <button class="dict-tab" id="irregTabTrainer">Тренировка</button>
      </div>

      <div class="modal-body" style="display: flex; flex-direction: column; gap: 0.5rem; overflow: hidden; padding: 1rem 1.5rem; flex-grow: 1; min-height: 0; box-sizing: border-box;">

        <!-- ════════════ CATALOG VIEW ════════════ -->
        <div id="irregCatalogView" style="display: flex; flex-direction: column; gap: 0.75rem; flex-grow: 1; min-height: 0; overflow: hidden;">

          <!-- Search & Filter Row -->
          <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap; flex-shrink: 0;">
            <div class="premium-search-box" style="flex-grow: 1; display: flex; align-items: center; gap: 8px; padding: 8px 12px; border-radius: 12px; background: rgba(255,255,255,0.03); border: 1px solid var(--border-glass);">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="opacity: 0.5; color: var(--text-main); flex-shrink: 0;"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <input type="text" id="irregSearchInput" placeholder="Поиск по формам или переводу..." enterkeyhint="search" style="background: transparent; border: none; color: var(--text-main); font-size: 0.85rem; outline: none; width: 100%;">
            </div>
          </div>

          <!-- Filter Pills -->
          <div class="irreg-filter-row" style="display: flex; gap: 6px; flex-wrap: wrap; flex-shrink: 0;">
            <button class="irreg-filter-pill active" data-filter="all">Все глаголы</button>
            <button class="irreg-filter-pill" data-filter="not_learned">Неизученные</button>
            <button class="irreg-filter-pill" data-filter="in_dict">В моём словаре</button>
          </div>

          <!-- Action row -->
          <div class="irreg-action-row" style="display: flex; gap: 8px; flex-shrink: 0; align-items: center; justify-content: space-between; flex-wrap: wrap;">
            <button id="irregAddCustomVerbBtn" class="modal-btn secondary-btn" style="font-size: 0.75rem; margin: 0; padding: 6px 14px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; gap: 5px;">
              <span>+ Добавить свой глагол</span>
            </button>
            <button id="irregLaunchTrainFromCatBtn" class="modal-btn primary-btn" style="font-size: 0.75rem; margin: 0; padding: 6px 16px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center;">
              <span>Начать тренировку</span>
            </button>
          </div>

          <!-- Form to add / edit custom verb (collapsible) -->
          <div id="irregAddCustomForm" style="display: none; flex-direction: column; gap: 10px; padding: 14px; background: rgba(255,255,255,0.03); border: 1px solid var(--border-glass); border-radius: 14px; flex-shrink: 0; animation: fadeIn 0.2s ease;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span id="irregCustomFormTitle" style="font-size: 0.82rem; font-weight: 700; color: var(--text-main);">Новый неправильный глагол</span>
              <button id="irregCloseCustomFormBtn" style="background: none; border: none; color: var(--text-muted); cursor: pointer; font-size: 1rem; line-height: 1; padding: 4px;" aria-label="Закрыть форму">✕</button>
            </div>
            <div class="irreg-custom-forms-grid">
              <input type="text" id="irregCustomV1" class="irreg-text-input" placeholder="V1 (Infinitive), напр: go" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="next">
              <input type="text" id="irregCustomV2" class="irreg-text-input" placeholder="V2 (Past Simple), напр: went" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="next">
              <input type="text" id="irregCustomV3" class="irreg-text-input" placeholder="V3 (Participle), напр: gone" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="next">
            </div>
            <div id="irregAutofillSuggestions" class="irreg-autofill-suggestions" style="display: none;"></div>
            <div class="irreg-custom-meta-grid">
              <input type="text" id="irregCustomTrans" class="irreg-text-input" placeholder="Перевод (русский), напр: идти" autocomplete="off" enterkeyhint="next">
              <input type="text" id="irregCustomExample" class="irreg-text-input" placeholder="Пример предложения (опционально)" autocomplete="off" enterkeyhint="done">
            </div>
            <div class="irreg-custom-actions" style="display: flex; justify-content: flex-end; gap: 8px;">
              <button id="irregCancelCustomBtn" class="modal-btn secondary-btn" style="font-size: 0.75rem; margin: 0; padding: 6px 14px; border-radius: 10px;">Отмена</button>
              <button id="irregSaveCustomBtn" class="modal-btn primary-btn" style="font-size: 0.75rem; margin: 0; padding: 6px 16px; border-radius: 10px;">Сохранить глагол</button>
            </div>
          </div>

          <!-- Verbs List (Scrollable) -->
          <div id="irregCatalogList" style="flex-grow: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; padding-right: 4px; min-height: 0;">
            <!-- Dynamically injected verb cards -->
          </div>
        </div>

        <!-- ════════════ TRAINER VIEW ════════════ -->
        <div id="irregTrainerView" style="display: none; flex-direction: column; gap: 0.75rem; flex-grow: 1; min-height: 0; overflow: hidden;">

          <!-- Trainer Settings Row -->
          <div class="irreg-trainer-settings-row" style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap; flex-shrink: 0;">
            <select id="irregTrainerModeSelect" class="premium-select-filter" style="flex: 1; min-width: 130px;">
              <option value="input">Ввод 3 форм</option>
              <option value="flashcard">Карточки</option>
              <option value="quiz">Тест</option>
            </select>
            <select id="irregTrainerScopeSelect" class="premium-select-filter" style="flex: 1; min-width: 130px;">
              <option value="not_learned">Неизученные</option>
              <option value="all">Все глаголы</option>
              <option value="my_verbs">Из словаря</option>
            </select>
          </div>

          <!-- Progress Bar -->
          <div style="flex-shrink: 0; display: flex; align-items: center; gap: 10px;">
            <div class="irreg-progress-track" style="flex-grow: 1; height: 6px; border-radius: 3px; overflow: hidden;">
              <div id="irregTrainerProgressBar" class="irreg-progress-fill" style="height: 100%; width: 0%; border-radius: 3px; transition: width 0.3s ease;"></div>
            </div>
            <span id="irregTrainerProgressText" style="font-size: 0.75rem; font-weight: 700; color: var(--text-sub); white-space: nowrap;">0 / 0</span>
          </div>

          <!-- Card Container (Active Training) -->
          <div id="irregTrainerCardContainer" style="flex-grow: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column;">
            <!-- Dynamically rendered by JS -->
          </div>

          <!-- Completion View -->
          <div id="irregTrainerCompleteView" style="display: none; flex-direction: column; align-items: center; justify-content: center; gap: 16px; flex-grow: 1; min-height: 0; text-align: center; padding: 20px;">
            <div style="font-size: 1.1rem; font-weight: 800; color: var(--text-main);">Тренировка завершена</div>
            <div id="irregCompleteStatsText" style="font-size: 0.9rem; color: var(--text-sub);"></div>
            <div id="irregCompleteXPReward" style="font-size: 1.1rem; font-weight: 800; color: var(--text-main);"></div>
            <div style="display: flex; gap: 10px; margin-top: 10px;">
              <button id="irregTrainerRestartBtn" class="modal-btn primary-btn" style="font-size: 0.8rem; padding: 7px 18px; border-radius: 10px;">Повторить</button>
              <button id="irregTrainerReturnCatBtn" class="modal-btn secondary-btn" style="font-size: 0.8rem; padding: 7px 18px; border-radius: 10px;">Каталог</button>
            </div>
          </div>
        </div>

      </div>
    </div>
</div>
`;

  /**
   * Ensure irregularVerbsModal is injected in DOM
   * @returns {HTMLElement|null}
   */
  function ensureModalExists() {
    let modal = document.getElementById('irregularVerbsModal');
    if (modal) return modal;

    const container = document.getElementById('modalsContainer') || document.body;
    if (!container) return null;

    const temp = document.createElement('div');
    temp.innerHTML = IRREGULAR_VERBS_MODAL_HTML.trim();
    modal = /** @type {HTMLElement} */ (temp.firstElementChild);
    if (modal) {
      container.appendChild(modal);
    }
    return modal;
  }

  function loadCustomVerbs() {
    try {
      const customsMap = new Map();
      const deletedMap = loadDeletedVerbsMap();
      let needsStorageSave = false;

      // 1. Direct saved 'custom_irregular_verbs'
      const saved = localStorage.getItem('custom_irregular_verbs');
      if (saved !== null) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            parsed.forEach(c => {
              if (c && c.v1) {
                const key = c.v1.trim().toLowerCase();
                const updatedAt = typeof c.updatedAt === 'number' ? c.updatedAt : 0;
                if (isVerbTombstoned(key, updatedAt, deletedMap)) {
                  needsStorageSave = true;
                  return;
                }
                customsMap.set(key, {
                  v1: c.v1.trim(),
                  v2: c.v2 ? c.v2.trim() : '',
                  v3: c.v3 ? c.v3.trim() : '',
                  translation: c.translation ? c.translation.trim() : '',
                  example: c.example ? c.example.trim() : '',
                  group: 'custom',
                  isCustom: true,
                  updatedAt: updatedAt
                });
              }
            });
          }
        } catch(e) {}
      }

      // 2 & 3. Recovery from last sync payload & mastery ONLY if 'custom_irregular_verbs' was never initialized (saved === null)
      if (saved === null) {
        try {
          const lastSyncKey = Object.keys(localStorage).find(k => k.startsWith('last_sync_payload_'));
          if (lastSyncKey) {
            const lastSyncStr = localStorage.getItem(lastSyncKey);
            if (lastSyncStr) {
              const lastSync = JSON.parse(lastSyncStr);
              if (lastSync && lastSync['custom_irregular_verbs']) {
                const prevCustoms = JSON.parse(lastSync['custom_irregular_verbs']);
                if (Array.isArray(prevCustoms)) {
                  prevCustoms.forEach(c => {
                    if (c && c.v1) {
                      const key = c.v1.trim().toLowerCase();
                      const updatedAt = typeof c.updatedAt === 'number' ? c.updatedAt : 0;
                      if (!customsMap.has(key) && !isVerbTombstoned(key, updatedAt, deletedMap)) {
                        customsMap.set(key, {
                          v1: c.v1.trim(),
                          v2: c.v2 ? c.v2.trim() : '',
                          v3: c.v3 ? c.v3.trim() : '',
                          translation: c.translation ? c.translation.trim() : '',
                          example: c.example ? c.example.trim() : '',
                          group: 'custom',
                          isCustom: true,
                          updatedAt: updatedAt
                        });
                        needsStorageSave = true;
                      }
                    }
                  });
                }
              }
            }
          }
        } catch(e) {}

        try {
          const masteryStr = localStorage.getItem('irreg_verb_mastery');
          if (masteryStr) {
            const mastery = JSON.parse(masteryStr);
            if (mastery && typeof mastery === 'object') {
              Object.keys(mastery).forEach(vKey => {
                const clean = vKey.trim().toLowerCase();
                if (clean && !customsMap.has(clean) && !isVerbTombstoned(clean, 0, deletedMap)) {
                  const ref = typeof window.findIrregularVerb === 'function' ? window.findIrregularVerb(clean, true) : null;
                  if (ref) {
                    customsMap.set(clean, {
                      v1: ref.v1,
                      v2: ref.v2,
                      v3: ref.v3,
                      translation: ref.translation,
                      example: ref.example || '',
                      group: 'custom',
                      isCustom: true,
                      updatedAt: 0
                    });
                    needsStorageSave = true;
                  }
                }
              });
            }
          }
        } catch(e) {}
      }

      // 4. SYNC EXPLICIT IRREGULAR VERBS FROM PERSONAL DICTIONARY
      // Only imports entries explicitly marked as irregular verbs or formatted as 3 verb forms,
      // preventing ordinary nouns/adjectives (e.g. "wind", "bit", "saw", "left") from turning into irregular verbs.
      let dict = [];
      if (typeof window.personalDictionary !== 'undefined' && Array.isArray(window.personalDictionary) && window.personalDictionary.length > 0) {
        dict = window.personalDictionary;
      } else {
        const savedDict = localStorage.getItem('personal_dictionary') || localStorage.getItem('my_personal_dictionary');
        if (savedDict) {
          try { dict = JSON.parse(savedDict); } catch(e) {}
        }
      }

      if (Array.isArray(dict) && dict.length > 0) {
        let dictUpdated = false;

        dict.forEach(w => {
          if (!w || w.type === 'phrase') return;
          const rawWord = (w.v1 || w.word || '').trim();
          if (!rawWord) return;

          let v1 = '';
          let v2 = '';
          let v3 = '';
          let translation = (w.translation || '').trim();
          let example = (w.example || '').trim();

          const isExplicitIrreg = !!(
            w.isIrregular ||
            w.category === 'Неправильные глаголы' ||
            (Array.isArray(w.categories) && w.categories.includes('Неправильные глаголы'))
          );

          // Case A: Entry already has explicit v1, v2, v3
          if (w.v1 && w.v2 && w.v3) {
            v1 = w.v1.trim();
            v2 = w.v2.trim();
            v3 = w.v3.trim();
          }

          // Case B: Word string has 3 forms separated by explicit delimiter (e.g. "go, went, gone" or "go - went - gone")
          if (!v1) {
            const hasExplicitSep = /[,/\-–—]/.test(rawWord);
            const parts = rawWord.split(/[\s,/\-–—]+/).map(s => s.trim()).filter(Boolean);
            const looksLikeVerbTriple = parts.length === 3 && parts.every(p => /^[a-z]+$/i.test(p));
            if (looksLikeVerbTriple && hasExplicitSep && (isExplicitIrreg || (typeof window.findIrregularVerb === 'function' && window.findIrregularVerb(parts[0], true)))) {
              v1 = parts[0];
              v2 = parts[1];
              v3 = parts[2];
            }
          }

          // Case C: Explicitly flagged irregular verb or placed in 'Неправильные глаголы' folder
          if (!v1 && isExplicitIrreg) {
            v1 = rawWord;
            if (w.v2) v2 = w.v2.trim();
            if (w.v3) v3 = w.v3.trim();
            if ((!v2 || !v3) && typeof window.findIrregularVerb === 'function') {
              const ref = window.findIrregularVerb(v1, true) || window.findIrregularVerb(v1, false);
              if (ref) {
                v1 = ref.v1;
                v2 = v2 || ref.v2;
                v3 = v3 || ref.v3;
                if (!translation) translation = ref.translation;
                if (!example) example = ref.example || '';
              }
            }
          }

          if (v1) {
            const key = v1.toLowerCase();
            if (isVerbTombstoned(key, w.addedAt || 0, deletedMap)) {
              return;
            }
            if (!customsMap.has(key)) {
              customsMap.set(key, {
                v1: v1,
                v2: v2 || v1,
                v3: v3 || v1,
                translation: translation,
                example: example,
                group: 'custom',
                isCustom: true,
                updatedAt: w.addedAt || 0
              });
              needsStorageSave = true;
            } else {
              const existing = customsMap.get(key);
              if (!existing.v2 && v2) { existing.v2 = v2; needsStorageSave = true; }
              if (!existing.v3 && v3) { existing.v3 = v3; needsStorageSave = true; }
              if (!existing.translation && translation) { existing.translation = translation; needsStorageSave = true; }
            }

            // Sync enriched forms back to personalDictionary entry
            if (!w.isIrregular || !w.v1 || !w.v2 || !w.v3) {
              w.isIrregular = true;
              w.v1 = v1;
              w.v2 = v2 || v1;
              w.v3 = v3 || v1;
              if (!w.translation && translation) w.translation = translation;
              dictUpdated = true;
            }
          }
        });

        if (dictUpdated) {
          if (typeof window.saveDictionaryToStorage === 'function') {
            window.saveDictionaryToStorage();
          } else {
            try {
              localStorage.setItem('personal_dictionary', JSON.stringify(dict));
              localStorage.setItem('my_personal_dictionary', JSON.stringify(dict));
            } catch(e) {}
          }
        }
      }

      const allCustoms = Array.from(customsMap.values());

      if (needsStorageSave && (allCustoms.length > 0 || saved !== null)) {
        try {
          localStorage.setItem('custom_irregular_verbs', JSON.stringify(allCustoms));
        } catch(e) {}
      }

      // Populate window.irregularVerbsData preserving user order (no reverse-unshift loop)
      const builtIns = Array.isArray(window.irregularVerbsData)
        ? window.irregularVerbsData.filter(v => !v.isCustom)
        : [];
      window.irregularVerbsData = [...allCustoms, ...builtIns];

      console.debug(`[IrregularVerbs] Loaded ${allCustoms.length} irregular verbs.`);

      // Update catalog and stats if DOM is ready
      renderCatalog();
      updateHeaderStats();

    } catch(e) {
      console.warn('Failed to load custom irregular verbs:', e);
    }
  }

  /**
   * Delete custom irregular verb cleanly (records tombstone so sync/recovery never resurrects it,
   * resets mastery, and unlinks irregular metadata in personalDictionary without destroying user word/Leitner level)
   * @param {string} v1
   */
  function deleteCustomVerb(v1) {
    if (!v1) return;
    try {
      const cleanKey = v1.trim().toLowerCase();
      markVerbDeleted(cleanKey);
      resetVerbMastery(cleanKey);

      const saved = localStorage.getItem('custom_irregular_verbs');
      let customs = [];
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) customs = parsed;
        } catch(e) {}
      }
      customs = customs.filter(c => c && c.v1 && c.v1.trim().toLowerCase() !== cleanKey);
      localStorage.setItem('custom_irregular_verbs', JSON.stringify(customs));

      if (window.irregularVerbsData) {
        window.irregularVerbsData = window.irregularVerbsData.filter(v => !(v.isCustom && v.v1.toLowerCase() === cleanKey));
      }

      // Unflag irregular metadata in personalDictionary without deleting the user's vocabulary word & Leitner progress
      if (typeof window.personalDictionary !== 'undefined' && Array.isArray(window.personalDictionary)) {
        const inDict = getDictEntry(v1);
        if (inDict) {
          delete inDict.isIrregular;
          delete inDict.v1;
          delete inDict.v2;
          delete inDict.v3;
          if (Array.isArray(inDict.categories)) {
            inDict.categories = inDict.categories.filter(cat => cat !== 'Неправильные глаголы');
            if (inDict.categories.length === 0) inDict.categories = ['Общее'];
          }
          if (inDict.category === 'Неправильные глаголы') {
            inDict.category = (Array.isArray(inDict.categories) && inDict.categories[0]) ? inDict.categories[0] : 'Общее';
          }
          if (typeof window.saveDictionaryToStorage === 'function') window.saveDictionaryToStorage();
          if (typeof window.renderDictWordsList === 'function') window.renderDictWordsList();
        }
      }
      renderCatalog();
      updateHeaderStats();
      if (typeof window.showToast === 'function') {
        window.showToast(`Глагол ${v1} удалён из списка неправильных глаголов.`);
      }
    } catch(e) {
      console.warn('Failed to delete custom verb:', e);
    }
  }

  /**
   * Toggle irregular verb in Personal Dictionary
   * @param {any} verbObj
   * @param {boolean} [silent=false]
   */
  function toggleVerbInDict(verbObj, silent = false) {
    if (!verbObj || !verbObj.v1) return;
    if (typeof window.personalDictionary === 'undefined') window.personalDictionary = [];

    const existing = getDictEntry(verbObj.v1);
    if (existing) {
      // Remove from dictionary
      window.personalDictionary = window.personalDictionary.filter(w => w !== existing);
      if (typeof window.saveDictionaryToStorage === 'function') window.saveDictionaryToStorage();
      if (typeof window.updateSavedWordsCount === 'function') window.updateSavedWordsCount();
      if (typeof window.renderDictWordsList === 'function') window.renderDictWordsList();
      if (!silent && typeof window.showToast === 'function') {
        window.showToast(`Глагол ${verbObj.v1} удалён из словаря`);
      }
    } else {
      // Add to dictionary
      // Ensure 'Неправильные глаголы' folder exists in personalCategories
      if (typeof window.personalCategories !== 'undefined' && Array.isArray(window.personalCategories)) {
        if (!window.personalCategories.includes('Неправильные глаголы')) {
          window.personalCategories.push('Неправильные глаголы');
          try {
            localStorage.setItem('personal_categories', JSON.stringify(window.personalCategories));
          } catch(e) {}
        }
      }

      const newEntry = {
        word: verbObj.v1,
        translation: verbObj.translation,
        category: 'Неправильные глаголы',
        categories: ['Неправильные глаголы', 'Общее'],
        customCategory: 'Глаголы',
        customCategories: ['Глаголы'],
        type: 'word',
        isIrregular: true,
        v1: verbObj.v1,
        v2: verbObj.v2,
        v3: verbObj.v3,
        example: verbObj.example || '',
        interval: 0,
        level: 0,
        nextReview: Date.now(),
        addedAt: Date.now()
      };

      window.personalDictionary.unshift(newEntry);
      if (typeof window.saveDictionaryToStorage === 'function') window.saveDictionaryToStorage();
      if (typeof window.updateSavedWordsCount === 'function') window.updateSavedWordsCount();
      if (typeof window.renderDictWordsList === 'function') window.renderDictWordsList();
      if (window.DailyTracker && typeof window.DailyTracker.recordWordAdded === 'function') {
        window.DailyTracker.recordWordAdded(newEntry);
      }
      if (!silent && typeof window.showToast === 'function') {
        window.showToast(`Глагол ${verbObj.v1} (${verbObj.v2}, ${verbObj.v3}) добавлен в словарь`);
      }
    }

    renderCatalog();
    updateHeaderStats();
  }

  /**
   * Bulk add pack of verbs to dictionary
   * @param {'top30'|'top60'|'all'} pack
   */
  function addVerbPackToDict(pack) {
    const all = window.irregularVerbsData || [];
    let toAdd = [];
    if (pack === 'top30') toAdd = all.filter(v => v.group === 'top30');
    else if (pack === 'top60') toAdd = all.filter(v => v.group === 'top30' || v.group === 'top60');
    else toAdd = all;

    let addedCount = 0;
    toAdd.forEach(verbObj => {
      if (!getDictEntry(verbObj.v1)) {
        window.personalDictionary.push({
          word: verbObj.v1,
          translation: verbObj.translation,
          category: 'Неправильные глаголы',
          categories: ['Неправильные глаголы', 'Общее'],
          customCategory: 'Глаголы',
          customCategories: ['Глаголы'],
          type: 'word',
          isIrregular: true,
          v1: verbObj.v1,
          v2: verbObj.v2,
          v3: verbObj.v3,
          example: verbObj.example || '',
          interval: 0,
          level: 0,
          nextReview: Date.now(),
          addedAt: Date.now()
        });
        addedCount++;
      }
    });

    if (addedCount > 0) {
      if (typeof window.personalCategories !== 'undefined' && Array.isArray(window.personalCategories)) {
        if (!window.personalCategories.includes('Неправильные глаголы')) {
          window.personalCategories.push('Неправильные глаголы');
          try {
            localStorage.setItem('personal_categories', JSON.stringify(window.personalCategories));
          } catch(e) {}
        }
      }
      if (typeof window.saveDictionaryToStorage === 'function') window.saveDictionaryToStorage();
      if (typeof window.renderDictWordsList === 'function') window.renderDictWordsList();
      if (typeof window.showToast === 'function') {
        window.showToast(`Добавлено ${addedCount} неправильных глаголов в ваш словарь!`);
      }
    } else {
      if (typeof window.showToast === 'function') {
        window.showToast('Все глаголы этой группы уже есть в вашем словаре.');
      }
    }

    renderCatalog();
    updateHeaderStats();
  }

  /**
   * Pronounce verb forms in sequence using SpeechSynthesis
   * (supports single V1 when v2/v3 are omitted, and fixes /rɛd/ pronunciation for V2/V3 of "read")
   * @param {string} v1
   * @param {string} [v2]
   * @param {string} [v3]
   * @param {boolean} [notifyUnsupported]
   */
  function speakForms(v1, v2, v3, notifyUnsupported = false) {
    if (!('speechSynthesis' in window)) {
      if (notifyUnsupported && typeof window.showToast === 'function') {
        window.showToast('Озвучивание не поддерживается на этом устройстве.', 'error');
      }
      return;
    }
    window.speechSynthesis.cancel();

    const isReadVerb = v1 && v1.trim().toLowerCase() === 'read';
    const normalizeSpokenForm = (form, isPastForm) => {
      if (!form) return '';
      let cleaned = form.replace(/\([^)]*\)|\[[^\]]*\]/g, '').trim();
      if (isReadVerb && isPastForm) {
        cleaned = cleaned.replace(/\bread\b/gi, 'red');
      }
      return cleaned.replace(/\s*\/\s*/g, ', or ');
    };

    const spokenParts = [
      normalizeSpokenForm(v1, false),
      normalizeSpokenForm(v2 || '', true),
      normalizeSpokenForm(v3 || '', true)
    ].filter(Boolean);
    if (spokenParts.length === 0) return;

    const utterance = new SpeechSynthesisUtterance(spokenParts.join('... '));
    utterance.lang = 'en-US';
    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const enVoice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha')))
      || voices.find(v => v.lang && v.lang.toLowerCase().startsWith('en'));
    if (enVoice) utterance.voice = enVoice;
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  }

  /**
   * Update header badges and counts
   */
  function updateHeaderStats() {
    const all = window.irregularVerbsData || [];
    const totalCountEl = document.getElementById('irregTotalCountBadge');
    const inDictCountEl = document.getElementById('irregInDictCountBadge');
    const navCountEl = document.getElementById('navIrregularCount');
    
    let learnedCount = 0;
    let dictCount = 0;
    all.forEach(v => {
      if (isVerbLearned(v.v1)) learnedCount++;
      if (getDictEntry(v.v1)) dictCount++;
    });

    if (totalCountEl) {
      totalCountEl.textContent = `${all.length} глаголов • ${learnedCount} выучено`;
    }
    if (inDictCountEl) {
      inDictCountEl.textContent = `${dictCount} в словаре`;
    }
    if (navCountEl) {
      navCountEl.textContent = String(all.length);
    }
  }

  /**
   * Open custom verb form for creating a new verb or editing an existing one
   * @param {any|null} [verbToEdit=null]
   */
  function openCustomVerbForm(verbToEdit = null) {
    const customForm = document.getElementById('irregAddCustomForm');
    if (!customForm) return;
    const titleEl = document.getElementById('irregCustomFormTitle');
    const saveBtn = document.getElementById('irregSaveCustomBtn');
    const suggEl = document.getElementById('irregAutofillSuggestions');
    const v1Inp = /** @type {HTMLInputElement|null} */ (document.getElementById('irregCustomV1'));
    const v2Inp = /** @type {HTMLInputElement|null} */ (document.getElementById('irregCustomV2'));
    const v3Inp = /** @type {HTMLInputElement|null} */ (document.getElementById('irregCustomV3'));
    const transInp = /** @type {HTMLInputElement|null} */ (document.getElementById('irregCustomTrans'));
    const exInp = /** @type {HTMLInputElement|null} */ (document.getElementById('irregCustomExample'));

    editingOriginalV1 = (verbToEdit && verbToEdit.v1) ? verbToEdit.v1.trim().toLowerCase() : null;
    if (titleEl) titleEl.textContent = editingOriginalV1 ? `Редактировать глагол «${verbToEdit.v1}»` : 'Новый неправильный глагол';
    if (saveBtn) saveBtn.textContent = editingOriginalV1 ? 'Сохранить изменения' : 'Сохранить глагол';
    if (suggEl) {
      suggEl.style.display = 'none';
      suggEl.innerHTML = '';
    }

    if (v1Inp) v1Inp.value = verbToEdit ? (verbToEdit.v1 || '') : '';
    if (v2Inp) v2Inp.value = verbToEdit ? (verbToEdit.v2 || '') : '';
    if (v3Inp) v3Inp.value = verbToEdit ? (verbToEdit.v3 || '') : '';
    if (transInp) transInp.value = verbToEdit ? (verbToEdit.translation || '') : '';
    if (exInp) exInp.value = verbToEdit ? (verbToEdit.example || '') : '';

    customForm.style.display = 'flex';
    if (v1Inp) v1Inp.focus();
    setTimeout(() => {
      customForm.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, 150);
  }

  function closeCustomVerbForm() {
    editingOriginalV1 = null;
    const customForm = document.getElementById('irregAddCustomForm');
    const suggEl = document.getElementById('irregAutofillSuggestions');
    if (customForm) customForm.style.display = 'none';
    if (suggEl) {
      suggEl.style.display = 'none';
      suggEl.innerHTML = '';
    }
  }

  /**
   * Render verbs catalog list
   */
  function renderCatalog() {
    const listEl = document.getElementById('irregCatalogList');
    if (!listEl) return;

    const all = window.irregularVerbsData || [];
    const query = catalogSearch.trim().toLowerCase();

    // Filter by group / category
    let filtered = all.filter(item => {
      if (catalogFilter === 'not_learned') return !isVerbLearned(item.v1);
      if (catalogFilter === 'in_dict') return !!getDictEntry(item.v1);
      if (catalogFilter === 'custom') return !!item.isCustom;
      return true; // 'all'
    });

    // Filter by search query
    if (query) {
      filtered = filtered.filter(item => {
        return item.v1.toLowerCase().includes(query) ||
               item.v2.toLowerCase().includes(query) ||
               item.v3.toLowerCase().includes(query) ||
               item.translation.toLowerCase().includes(query);
      });
    }

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div style="text-align: center; padding: 40px 20px; color: var(--text-muted); font-size: 0.9rem;">
          <div style="font-size: 0.95rem; font-weight: 700; color: var(--text-main); margin-bottom: 6px;">Список пуст</div>
          <div style="font-size: 0.82rem;">${query ? 'Ничего не найдено по вашему запросу.' : 'У вас пока нет добавленных неправильных глаголов. Нажмите «+ Добавить свой глагол», чтобы добавить слова.'}</div>
        </div>
      `;
      return;
    }

    const fragment = document.createDocumentFragment();

    filtered.forEach(item => {
      const dictEntry = getDictEntry(item.v1);
      const inDict = !!dictEntry;
      const level = inDict ? (dictEntry.level || 0) : null;

      const streak = getVerbStreak(item.v1);
      const learned = streak >= MASTERY_THRESHOLD;

      const card = document.createElement('div');
      card.className = 'irreg-verb-card' + (inDict ? ' in-dict' : '') + (learned ? ' is-learned' : '');

      card.innerHTML = `
        <div class="irreg-card-main">
          <div class="irreg-forms-row">
            <div class="irreg-form-item v1">
              <span class="irreg-form-label">V1</span>
              <span class="irreg-form-val">${escapeHTML(item.v1)}</span>
            </div>
            <div class="irreg-arrow">→</div>
            <div class="irreg-form-item v2">
              <span class="irreg-form-label">V2 (Past)</span>
              <span class="irreg-form-val">${escapeHTML(item.v2)}</span>
            </div>
            <div class="irreg-arrow">→</div>
            <div class="irreg-form-item v3">
              <span class="irreg-form-label">V3 (Participle)</span>
              <span class="irreg-form-val">${escapeHTML(item.v3)}</span>
            </div>
          </div>
          <div class="irreg-trans-row">
            <span class="irreg-trans-text">${escapeHTML(item.translation)}</span>
            ${item.example ? `<span class="irreg-example-text">«${escapeHTML(item.example)}»</span>` : ''}
          </div>
        </div>

        <div class="irreg-card-actions">
          ${item.isCustom ? `
            <button class="irreg-btn-del-custom" title="Удалить глагол" aria-label="Удалить глагол">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
            </button>
            <button class="irreg-btn-edit-custom" title="Редактировать глагол" aria-label="Редактировать глагол">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
          ` : ''}
          <button class="irreg-btn-speak" title="Озвучить 3 формы" aria-label="Озвучить">
            <svg class="ui-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
          </button>
          <button class="irreg-btn-dict ${inDict ? 'active' : ''}" title="${inDict ? 'В вашем словаре' : 'Добавить в личный словарь'}">
            ${inDict ? `В словаре ${level > 0 ? `(Lvl ${level})` : ''}` : '+ В словарь'}
          </button>
          <button class="irreg-btn-mastery ${learned ? 'is-learned' : ''}" title="${learned ? 'Выучено (нажмите, чтобы вернуть в тренировку)' : (streak > 0 ? `Серия: ${streak}/${MASTERY_THRESHOLD} (нажмите, чтобы отметить выученным)` : 'Нажмите, чтобы отметить выученным')}">
            ${learned ? '✓ Выучено' : (streak > 0 ? `✓ ${streak}/${MASTERY_THRESHOLD}` : 'Выучить')}
          </button>
        </div>
      `;

      // Event handlers
      if (item.isCustom) {
        const delBtn = card.querySelector('.irreg-btn-del-custom');
        if (delBtn) {
          delBtn.addEventListener('click', async (e) => {
            e.stopPropagation();
            if (typeof window.showCustomConfirm === 'function') {
              const confirmed = await window.showCustomConfirm(
                'Удалить глагол?',
                `Удалить «${item.v1} (${item.v2}, ${item.v3})» из списка неправильных глаголов?`,
                { isDestructive: true, okText: 'Удалить', cancelText: 'Отмена' }
              );
              if (!confirmed) return;
            }
            deleteCustomVerb(item.v1);
          });
        }
        const editBtn = card.querySelector('.irreg-btn-edit-custom');
        if (editBtn) {
          editBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openCustomVerbForm(item);
          });
        }
      }

      const speakBtn = card.querySelector('.irreg-btn-speak');
      if (speakBtn) {
        speakBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          speakForms(item.v1, item.v2, item.v3, true);
        });
      }

      const dictBtn = card.querySelector('.irreg-btn-dict');
      if (dictBtn) {
        dictBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          toggleVerbInDict(item);
        });
      }

      const masteryBtn = card.querySelector('.irreg-btn-mastery');
      if (masteryBtn) {
        masteryBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (learned) {
            resetVerbMastery(item.v1);
            if (typeof window.showToast === 'function') {
              window.showToast(`Глагол ${item.v1} возвращён в тренировку`);
            }
          } else {
            const m = loadMastery();
            const key = item.v1.toLowerCase();
            m[key] = { streak: MASTERY_THRESHOLD, lastCorrect: Date.now() };
            saveMastery(m);
            if (typeof window.showToast === 'function') {
              window.showToast(`Глагол ${item.v1} отмечен как выученный`);
            }
          }
          renderCatalog();
          updateHeaderStats();
        });
      }

      fragment.appendChild(card);
    });

    listEl.innerHTML = '';
    listEl.appendChild(fragment);
  }

  // ──────────────────────────────────────────────────────────────────────────
  // TRAINER ENGINE LOGIC → moved to modules/irregular-verbs-trainer.js
  // ──────────────────────────────────────────────────────────────────────────

  // ──────────────────────────────────────────────────────────────────────────
  // MODAL NAVIGATION & EVENT ATTACHMENT
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * Open Irregular Verbs Hub Modal
   * @param {'catalog'|'trainer'} [tab]
   */
  let lastModalOpenTime = 0;
  function openModal(tab = 'catalog') {
    const now = Date.now();
    if (now - lastModalOpenTime < 250) {
      switchTab(tab);
      return;
    }
    lastModalOpenTime = now;

    const modal = ensureModalExists();
    if (!modal) {
      console.error('[IrregularVerbs] irregularVerbsModal element not found or created.');
      return;
    }

    loadCustomVerbs();
    initListeners();

    if (typeof window.openModalEl === 'function') {
      window.openModalEl(modal);
    } else {
      modal.classList.remove('modal-animate-out');
      document.documentElement.classList.add('modal-open');
      document.body.classList.add('modal-open');
      modal.classList.add('modal-animate-in');
      modal.style.display = 'flex';
    }
    switchTab(tab);
    updateHeaderStats();
  }

  /**
   * Close Irregular Verbs Hub Modal
   */
  function closeModal() {
    if (typeof window.clearIrregularVerbsTrainerTimer === 'function') {
      window.clearIrregularVerbsTrainerTimer();
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    const modal = document.getElementById('irregularVerbsModal');
    if (!modal) return;
    if (typeof window.closeModalEl === 'function') {
      window.closeModalEl(modal);
    } else {
      modal.style.display = 'none';
    }
  }

  /**
   * Handle mobile hardware/gesture Back navigation inside Irregular Verbs modal.
   * Returns 'substep' if an inner view/form was closed without closing the modal,
   * or 'closed' if the modal itself was closed.
   * @returns {'substep'|'closed'}
   */
  function handleModalBack() {
    const customForm = document.getElementById('irregAddCustomForm');
    if (activeTab === 'catalog' && customForm && customForm.style.display && customForm.style.display !== 'none') {
      closeCustomVerbForm();
      return 'substep';
    }
    if (activeTab === 'trainer') {
      switchTab('catalog');
      return 'substep';
    }
    closeModal();
    return 'closed';
  }

  /**
   * Switch between Catalog and Trainer tabs
   * @param {'catalog'|'trainer'} tab
   */
  function switchTab(tab) {
    activeTab = tab;
    const tabCatBtn = document.getElementById('irregTabCatalog');
    const tabTrainBtn = document.getElementById('irregTabTrainer');
    const viewCatalog = document.getElementById('irregCatalogView');
    const viewTrainer = document.getElementById('irregTrainerView');

    if (tab === 'catalog') {
      if (typeof window.clearIrregularVerbsTrainerTimer === 'function') {
        window.clearIrregularVerbsTrainerTimer();
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (tabCatBtn) tabCatBtn.classList.add('active');
      if (tabTrainBtn) tabTrainBtn.classList.remove('active');
      if (viewCatalog) viewCatalog.style.display = 'flex';
      if (viewTrainer) viewTrainer.style.display = 'none';
      renderCatalog();
      updateHeaderStats();
    } else {
      if (tabTrainBtn) tabTrainBtn.classList.add('active');
      if (tabCatBtn) tabCatBtn.classList.remove('active');
      if (viewTrainer) viewTrainer.style.display = 'flex';
      if (viewCatalog) viewCatalog.style.display = 'none';
      const hasActiveSession = typeof window.isIrregularTrainerActive === 'function' && window.isIrregularTrainerActive();
      if (!hasActiveSession && typeof window.startIrregularVerbsTrainer === 'function') {
        window.startIrregularVerbsTrainer();
      }
    }
  }

  /**
   * Initialize event listeners
   */
  function initListeners() {
    if (listenersBound) return;
    const modal = document.getElementById('irregularVerbsModal');
    if (!modal) return;
    listenersBound = true;

    // Modal Close (backdrop click intentionally disabled)
    const closeBtn = document.getElementById('closeIrregularVerbsBtn');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    // Tab buttons
    const tabCatBtn = document.getElementById('irregTabCatalog');
    const tabTrainBtn = document.getElementById('irregTabTrainer');
    if (tabCatBtn) tabCatBtn.addEventListener('click', () => switchTab('catalog'));
    if (tabTrainBtn) tabTrainBtn.addEventListener('click', () => switchTab('trainer'));

    // Search input
    const searchInput = /** @type {HTMLInputElement} */ (document.getElementById('irregSearchInput'));
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        catalogSearch = searchInput.value;
        renderCatalog();
      });
    }

    // Filter pills
    const filterPills = document.querySelectorAll('.irreg-filter-pill');
    filterPills.forEach(pill => {
      pill.addEventListener('click', (e) => {
        filterPills.forEach(p => p.classList.remove('active'));
        const target = /** @type {HTMLElement} */ (e.currentTarget);
        target.classList.add('active');
        catalogFilter = target.dataset.filter || 'all';
        renderCatalog();
      });
    });

    // Bulk Add Top 30 button
    const bulkAddBtn = document.getElementById('irregBulkAddTop30Btn');
    if (bulkAddBtn) {
      bulkAddBtn.addEventListener('click', () => {
        addVerbPackToDict('top30');
      });
    }

    // Start training button from catalog (respects active catalog filter pill)
    const launchTrainBtn = document.getElementById('irregLaunchTrainFromCatBtn');
    if (launchTrainBtn) {
      launchTrainBtn.addEventListener('click', () => {
        /** @type {any} */
        let targetScope = undefined;
        if (catalogFilter === 'in_dict') {
          targetScope = 'my_verbs';
        } else if (catalogFilter === 'not_learned') {
          targetScope = 'not_learned';
        } else if (catalogFilter === 'all') {
          const allVerbs = window.irregularVerbsData || [];
          const hasUnlearned = allVerbs.some(v => !isVerbLearned(v.v1));
          if (allVerbs.length > 0 && !hasUnlearned) {
            targetScope = 'all';
          }
        }
        switchTab('trainer');
        if (targetScope && typeof window.startIrregularVerbsTrainer === 'function') {
          window.startIrregularVerbsTrainer(targetScope, undefined);
        }
      });
    }

    // Trainer scope & mode selectors
    const modeSelect = /** @type {HTMLSelectElement} */ (document.getElementById('irregTrainerModeSelect'));
    const scopeSelect = /** @type {HTMLSelectElement} */ (document.getElementById('irregTrainerScopeSelect'));

    if (modeSelect) {
      modeSelect.addEventListener('change', () => {
        if (typeof window.startIrregularVerbsTrainer === 'function') {
          window.startIrregularVerbsTrainer(undefined, modeSelect.value);
        }
      });
    }

    if (scopeSelect) {
      scopeSelect.addEventListener('change', () => {
        if (typeof window.startIrregularVerbsTrainer === 'function') {
          window.startIrregularVerbsTrainer(scopeSelect.value, undefined);
        }
      });
    }

    // Restart button in completion screen
    const restartBtn = document.getElementById('irregTrainerRestartBtn');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        if (typeof window.startIrregularVerbsTrainer === 'function') {
          window.startIrregularVerbsTrainer();
        }
      });
    }

    // Custom Verb Form Toggle & Handlers
    const addCustomBtn = document.getElementById('irregAddCustomVerbBtn');
    const customForm = document.getElementById('irregAddCustomForm');
    const closeCustomBtn = document.getElementById('irregCloseCustomFormBtn');
    const cancelCustomBtn = document.getElementById('irregCancelCustomBtn');
    const saveCustomBtn = document.getElementById('irregSaveCustomBtn');

    if (addCustomBtn && customForm) {
      addCustomBtn.addEventListener('click', () => {
        const isHidden = customForm.style.display === 'none' || !customForm.style.display;
        if (isHidden || editingOriginalV1) {
          openCustomVerbForm(null);
        } else {
          closeCustomVerbForm();
        }
      });
    }

    if (closeCustomBtn) closeCustomBtn.addEventListener('click', closeCustomVerbForm);
    if (cancelCustomBtn) cancelCustomBtn.addEventListener('click', closeCustomVerbForm);

    // Real-time layout conversion, smart reference auto-fill & mobile Next/Done flow
    const customV1El = /** @type {HTMLInputElement|null} */ (document.getElementById('irregCustomV1'));
    const customV2El = /** @type {HTMLInputElement|null} */ (document.getElementById('irregCustomV2'));
    const customV3El = /** @type {HTMLInputElement|null} */ (document.getElementById('irregCustomV3'));
    const customTransEl = /** @type {HTMLInputElement|null} */ (document.getElementById('irregCustomTrans'));
    const customExEl = /** @type {HTMLInputElement|null} */ (document.getElementById('irregCustomExample'));
    const autofillBox = document.getElementById('irregAutofillSuggestions');

    bindLayoutConvert(customV1El, 'cyrToLat');
    bindLayoutConvert(customV2El, 'cyrToLat');
    bindLayoutConvert(customV3El, 'cyrToLat');
    bindLayoutConvert(customTransEl, 'latToCyr');

    const applyReferenceVerbToForm = (ref, overwriteExisting = true) => {
      if (!ref) return;
      if (customV1El) customV1El.value = ref.v1;
      if (customV2El && (overwriteExisting || !customV2El.value.trim())) customV2El.value = ref.v2;
      if (customV3El && (overwriteExisting || !customV3El.value.trim())) customV3El.value = ref.v3;
      if (customTransEl && (overwriteExisting || !customTransEl.value.trim())) customTransEl.value = ref.translation;
      if (customExEl && ref.example && (overwriteExisting || !customExEl.value.trim())) customExEl.value = ref.example;
      if (autofillBox) {
        autofillBox.style.display = 'none';
        autofillBox.innerHTML = '';
      }
    };

    const updateAutofillSuggestions = () => {
      if (!autofillBox || !customV1El) return;
      const q = customV1El.value.trim().toLowerCase();
      if (!q || (editingOriginalV1 && q === editingOriginalV1)) {
        autofillBox.style.display = 'none';
        autofillBox.innerHTML = '';
        return;
      }
      const refList = window.REFERENCE_IRREGULAR_VERBS || [];
      const exact = [];
      const prefix = [];
      for (let i = 0; i < refList.length; i++) {
        const r = refList[i];
        if (!r || !r.v1) continue;
        const rv1 = r.v1.toLowerCase();
        if (rv1 === q) exact.push(r);
        else if (rv1.startsWith(q)) prefix.push(r);
      }
      const matches = [...exact, ...prefix].slice(0, 4);
      if (matches.length === 0) {
        autofillBox.style.display = 'none';
        autofillBox.innerHTML = '';
        return;
      }

      autofillBox.innerHTML = '';
      matches.forEach(ref => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'irreg-autofill-chip';
        btn.innerHTML = `<strong>${escapeHTML(ref.v1)}</strong> → ${escapeHTML(ref.v2)} → ${escapeHTML(ref.v3)} <span class="irreg-autofill-trans">${escapeHTML(ref.translation)}</span>`;
        btn.addEventListener('mousedown', (e) => e.preventDefault());
        btn.addEventListener('click', () => {
          applyReferenceVerbToForm(ref, true);
          if (saveCustomBtn) saveCustomBtn.focus();
        });
        autofillBox.appendChild(btn);
      });
      autofillBox.style.display = 'flex';
    };

    if (customV1El) {
      customV1El.addEventListener('input', updateAutofillSuggestions);
      customV1El.addEventListener('blur', () => {
        const q = customV1El.value.trim().toLowerCase();
        if (q && !editingOriginalV1 && customV2El && customV3El && !customV2El.value.trim() && !customV3El.value.trim()) {
          const exactRef = typeof window.findIrregularVerb === 'function' ? window.findIrregularVerb(q, true) : null;
          if (exactRef) {
            applyReferenceVerbToForm(exactRef, false);
          }
        }
        setTimeout(() => {
          if (autofillBox) autofillBox.style.display = 'none';
        }, 160);
      });
    }

    const customOrderedInputs = [customV1El, customV2El, customV3El, customTransEl, customExEl];
    customOrderedInputs.forEach((inp, idx) => {
      if (!inp) return;
      inp.addEventListener('focus', () => {
        if (inp === customV1El) updateAutofillSuggestions();
        setTimeout(() => {
          inp.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }, 220);
      });
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (inp === customV1El && !editingOriginalV1 && customV2El && customV3El && !customV2El.value.trim() && !customV3El.value.trim()) {
            const q = customV1El.value.trim().toLowerCase();
            const exactRef = (q && typeof window.findIrregularVerb === 'function') ? window.findIrregularVerb(q, true) : null;
            if (exactRef) applyReferenceVerbToForm(exactRef, false);
          }
          const nextInp = customOrderedInputs[idx + 1];
          if (nextInp) {
            nextInp.focus();
          } else if (saveCustomBtn) {
            saveCustomBtn.click();
          }
        }
      });
    });

    if (saveCustomBtn) {
      saveCustomBtn.addEventListener('click', () => {
        const v1Inp = /** @type {HTMLInputElement} */ (document.getElementById('irregCustomV1'));
        const v2Inp = /** @type {HTMLInputElement} */ (document.getElementById('irregCustomV2'));
        const v3Inp = /** @type {HTMLInputElement} */ (document.getElementById('irregCustomV3'));
        const transInp = /** @type {HTMLInputElement} */ (document.getElementById('irregCustomTrans'));
        const exInp = /** @type {HTMLInputElement} */ (document.getElementById('irregCustomExample'));

        if (v1Inp) convertLayout(v1Inp, 'cyrToLat');
        if (v2Inp) convertLayout(v2Inp, 'cyrToLat');
        if (v3Inp) convertLayout(v3Inp, 'cyrToLat');
        if (transInp) convertLayout(transInp, 'latToCyr');

        let v1 = v1Inp ? v1Inp.value.trim().toLowerCase() : '';
        let v2 = v2Inp ? v2Inp.value.trim().toLowerCase() : '';
        let v3 = v3Inp ? v3Inp.value.trim().toLowerCase() : '';
        let trans = transInp ? transInp.value.trim() : '';
        let ex = exInp ? exInp.value.trim() : '';

        // Auto-fill missing V2/V3/Translation from reference dataset if V1 matches a known irregular verb
        if (v1 && (!v2 || !v3 || !trans) && typeof window.findIrregularVerb === 'function') {
          const exactRef = window.findIrregularVerb(v1, true);
          if (exactRef) {
            if (!v2) v2 = exactRef.v2.toLowerCase();
            if (!v3) v3 = exactRef.v3.toLowerCase();
            if (!trans) trans = exactRef.translation;
            if (!ex && exactRef.example) ex = exactRef.example;
          }
        }

        if (!v1 || !v2 || !v3 || !trans) {
          if (typeof window.showToast === 'function') {
            window.showToast('Заполните V1, V2, V3 и перевод глагола!', 'error');
          }
          return;
        }

        const wasEditing = !!editingOriginalV1;
        const prevV1 = editingOriginalV1;
        const nowTs = Date.now();

        unmarkVerbDeleted(v1);
        if (wasEditing && prevV1 && prevV1 !== v1) {
          markVerbDeleted(prevV1);
          const m = loadMastery();
          if (m[prevV1]) {
            if (!m[v1]) m[v1] = m[prevV1];
            delete m[prevV1];
            saveMastery(m);
          }
        }

        const newVerb = {
          v1: v1,
          v2: v2,
          v3: v3,
          translation: trans,
          example: ex,
          group: 'custom',
          isCustom: true,
          updatedAt: nowTs
        };

        // Save to localStorage (preserve position when editing)
        try {
          const saved = localStorage.getItem('custom_irregular_verbs');
          let customs = saved ? JSON.parse(saved) : [];
          if (!Array.isArray(customs)) customs = [];
          const editIdx = (wasEditing && prevV1)
            ? customs.findIndex(c => c && c.v1 && c.v1.toLowerCase() === prevV1)
            : -1;
          customs = customs.filter(c => c && c.v1 && c.v1.toLowerCase() !== v1 && (!prevV1 || c.v1.toLowerCase() !== prevV1));
          if (editIdx >= 0 && editIdx <= customs.length) {
            customs.splice(editIdx, 0, newVerb);
          } else {
            customs.unshift(newVerb);
          }
          localStorage.setItem('custom_irregular_verbs', JSON.stringify(customs));
        } catch(e) {}

        // Update active dataset
        if (!window.irregularVerbsData) window.irregularVerbsData = [];
        const dataEditIdx = (wasEditing && prevV1)
          ? window.irregularVerbsData.findIndex(v => v && v.isCustom && v.v1.toLowerCase() === prevV1)
          : -1;
        window.irregularVerbsData = window.irregularVerbsData.filter(v => !(v.isCustom && (v.v1.toLowerCase() === v1 || (prevV1 && v.v1.toLowerCase() === prevV1))));
        if (dataEditIdx >= 0 && dataEditIdx <= window.irregularVerbsData.length) {
          window.irregularVerbsData.splice(dataEditIdx, 0, newVerb);
        } else {
          window.irregularVerbsData.unshift(newVerb);
        }

        // Add to personalDictionary or update existing entry (silent to avoid double toast)
        const existingEntry = getDictEntry(v1) || (wasEditing && prevV1 ? getDictEntry(prevV1) : null);
        if (!existingEntry) {
          if (!wasEditing) {
            toggleVerbInDict(newVerb, true);
          }
        } else {
          existingEntry.word = newVerb.v1;
          existingEntry.isIrregular = true;
          existingEntry.v1 = newVerb.v1;
          existingEntry.v2 = newVerb.v2;
          existingEntry.v3 = newVerb.v3;
          existingEntry.translation = newVerb.translation;
          if (newVerb.example || wasEditing) existingEntry.example = newVerb.example;
          if (!existingEntry.categories) existingEntry.categories = [existingEntry.category || 'Общее'];
          if (!existingEntry.categories.includes('Неправильные глаголы')) {
            existingEntry.categories.push('Неправильные глаголы');
          }
          if (typeof window.saveDictionaryToStorage === 'function') window.saveDictionaryToStorage();
          if (typeof window.renderDictWordsList === 'function') window.renderDictWordsList();
        }

        // Reset inputs & hide form
        if (v1Inp) v1Inp.value = '';
        if (v2Inp) v2Inp.value = '';
        if (v3Inp) v3Inp.value = '';
        if (transInp) transInp.value = '';
        if (exInp) exInp.value = '';
        closeCustomVerbForm();

        if (!wasEditing) {
          // Switch to 'all' filter and highlight 'all'
          catalogFilter = 'all';
          filterPills.forEach(p => {
            if (/** @type {HTMLElement} */ (p).dataset.filter === 'all') {
              p.classList.add('active');
            } else {
              p.classList.remove('active');
            }
          });
        }

        renderCatalog();
        updateHeaderStats();
        if (typeof window.showToast === 'function') {
          window.showToast(wasEditing ? `Глагол ${v1} обновлён` : `Глагол ${v1} успешно добавлен`);
        }
      });
    }

    // Return to catalog from completion screen
    const returnCatBtn = document.getElementById('irregTrainerReturnCatBtn');
    if (returnCatBtn) {
      returnCatBtn.addEventListener('click', () => {
        switchTab('catalog');
      });
    }

    // Nav button in header
    const navBtn = document.getElementById('openIrregularNavBtn');
    if (navBtn) {
      navBtn.addEventListener('click', () => {
        if (typeof window.closeHeaderNav === 'function') window.closeHeaderNav();
        openModal('catalog');
      });
    }

    // Dictionary Tab button
    const dictTabIrreg = document.getElementById('dictTabIrregular');
    if (dictTabIrreg) {
      dictTabIrreg.addEventListener('click', () => {
        openModal('catalog');
      });
    }
  }

  // Global window exposure
  window.openIrregularVerbsModal = openModal;
  window.closeIrregularVerbsModal = closeModal;
  window.handleIrregularVerbsBack = handleModalBack;
  window.speakIrregularForms = speakForms;
  window.toggleIrregularVerbInDict = toggleVerbInDict;
  window.convertKeyboardLayout = convertLayout;
  window.loadCustomVerbs = loadCustomVerbs;
  window.renderIrregularCatalog = renderCatalog;
  window.updateIrregularStats = updateHeaderStats;
  window.isVerbLearned = isVerbLearned;
  window.recordVerbCorrect = recordCorrect;
  window.recordVerbIncorrect = recordIncorrect;
  window.getDictEntry = getDictEntry;
  window.MASTERY_THRESHOLD = MASTERY_THRESHOLD;
  window.switchIrregularTab = switchTab;
  window.openCustomIrregularVerbForm = () => {
    switchTab('catalog');
    openCustomVerbForm(null);
  };

  // Auto-init UI listeners on DOM ready; custom verbs load after initDictionary() (app.js) or on modal open / cloud-sync
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        ensureModalExists();
        initListeners();
      });
    } else {
      ensureModalExists();
      initListeners();
    }
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('cloud-sync-applied', () => loadCustomVerbs());
  }
})();
