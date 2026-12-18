// @ts-check
/// <reference path="./types.js" />
/**
 * ============================================================================
 * AI LYRIC-TRAINER - LEITNER INTERVAL & DICTIONARY ENGINE
 * Mathematical algorithms for Spaced Repetition (SM-2 / Leitner intervals),
 * dictionary storage persistence, word formatting, and category filtering.
 * @AI-SECTION: DICTIONARY_LEITNER_ENGINE
 * ============================================================================
 */

(function () {
// ── Level names and interval calculation ──
const LEITNER_LEVEL_NAMES = ['Новое', 'Уровень 1', 'Уровень 2', 'Уровень 3', 'Уровень 4', 'Уровень 5', 'Уровень 6', 'Уровень 7', 'Мастер'];
const LEITNER_LEVEL_COLORS = ['#a78bfa','#60a5fa','#34d399','#fbbf24','#f97316','#ef4444','#ec4899','#8b5cf6','#10b981'];

/**
 * Format Russian word forms for days streak/interval (1 день, 2 дня, 5 дней)
 * @param {number} n
 * @returns {string}
 */
function getStreakWordForm(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 14) return 'дней';
  if (mod10 === 1) return 'день';
  if (mod10 >= 2 && mod10 <= 4) return 'дня';
  return 'дней';
}

/**
 * Calculate next review interval in days based on Leitner level
 * @param {number} level
 * @returns {number} Days until next review
 */
function getLeitnerIntervalDays(level) {
  const intervals = [0, 1, 3, 7, 14, 30, 90, 180, 365];
  const idx = Math.max(0, Math.min(Number(level) || 0, intervals.length - 1));
  return intervals[idx];
}

/**
 * Save active study session progress to localStorage
 */
function saveStudySession() {
  try {
    const queue = window.sessionWordsQueue || [];
    const current = window.sessionProgressCurrent || 0;
    const total = window.sessionTotalCount || 0;
    const sessionData = {
      queue: queue.map(w => w.word),
      current: current,
      total: total,
      timestamp: Date.now()
    };
    localStorage.setItem('my_saved_study_session', JSON.stringify(sessionData));
  } catch (e) {
    console.warn('[Session] Could not save study session', e);
  }
}

/**
 * Clear saved study session from localStorage
 */
function clearStudySession() {
  try {
    localStorage.removeItem('my_saved_study_session');
  } catch (e) {
    console.warn('[Session] Could not clear study session', e);
  }
}

/**
 * Get active words count (excluding hidden categories)
 * @returns {number}
 */
function getActiveWordsCount() {
  const dict = window.personalDictionary || [];
  const hiddenCats = window.personalHiddenCategories || [];
  return dict.filter(w => {
    if (w.categories && w.categories.some(c => hiddenCats.includes(c))) return false;
    return true;
  }).length;
}

/**
 * Format dictionary word safely
 * @param {string} word
 * @returns {string}
 */
function formatDictionaryWord(word) {
  if (!word || typeof word !== 'string') return '';
  return word.trim();
}

/**
 * Save personal dictionary to localStorage
 */
function saveDictionaryToStorage() {
  try {
    const dict = window.personalDictionary || [];
    const serialized = JSON.stringify(dict);
    localStorage.setItem('personal_dictionary', serialized);
    localStorage.setItem('my_personal_dictionary', serialized);
    if (typeof window.updateSavedWordsCount === 'function') {
      window.updateSavedWordsCount();
    }
  } catch (e) {
    console.error('[DictionaryEngine] Failed to save dictionary to storage', e);
  }
}

// Expose globally without clobbering canonical implementations from dict-categories / session-manager / dictionary-trainer
if (typeof window !== 'undefined') {
  window.LEITNER_LEVEL_NAMES = LEITNER_LEVEL_NAMES;
  window.LEITNER_LEVEL_COLORS = LEITNER_LEVEL_COLORS;
  window.getStreakWordForm = getStreakWordForm;
  window.getLeitnerIntervalDays = getLeitnerIntervalDays;
  if (typeof window.saveStudySession !== 'function') window.saveStudySession = saveStudySession;
  if (typeof window.clearStudySession !== 'function') window.clearStudySession = clearStudySession;
  if (typeof window.getActiveWordsCount !== 'function') window.getActiveWordsCount = getActiveWordsCount;
  if (typeof window.formatDictionaryWord !== 'function') window.formatDictionaryWord = formatDictionaryWord;
  if (typeof window.saveDictionaryToStorage !== 'function') window.saveDictionaryToStorage = saveDictionaryToStorage;
}
})();
