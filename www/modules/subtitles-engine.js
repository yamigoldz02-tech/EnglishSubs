// @ts-check
// @AI-SECTION: SUBTITLES_ENGINE
/// <reference path="./types.js" />
/**
 * ============================================================================
 * AI LYRIC-TRAINER - SUBTITLES ENGINE
 * Handles rendering, DOM manipulation, and highlighting of lyrics.
 * ============================================================================
 */

(function() {

function escapeHTML(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Highlight words/phrases matching personalDictionary items in lyrics
function highlightWordsFromDictionary(text) {
  if (!text) return "";
  if (!personalDictionary || personalDictionary.length === 0) {
    return escapeHTML(text);
  }

  // Sort dictionary items by length of the target word/phrase in descending order
  // to prioritize matching longer phrases first and avoid partial substring overlap bugs
  const sortedDict = [...personalDictionary]
    .filter(item => {
      if (!item || !item.word || item.word.trim().length === 0) return false;
      if (item.categories && item.categories.some(c => window.personalHiddenCategories && window.personalHiddenCategories.includes(c))) {
        return false;
      }
      return true;
    })
    .sort((a, b) => b.word.trim().length - a.word.trim().length);

  if (sortedDict.length === 0) {
    return escapeHTML(text);
  }

  const wordMap = {};
  const regexPatterns = [];

  // Helper to escape regex special characters
  const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  sortedDict.forEach(item => {
    const cleanWord = item.word.trim();
    const lowerWord = cleanWord.toLowerCase();
    if (!wordMap[lowerWord]) {
      wordMap[lowerWord] = item;
      regexPatterns.push(escapeRegex(cleanWord));
    }
  });

  if (regexPatterns.length === 0) {
    return escapeHTML(text);
  }

  // Compile words/phrases into case-insensitive regex pattern with word boundaries
  const patternString = `\\b(${regexPatterns.join('|')})\\b`;
  const regex = new RegExp(patternString, 'gi');

  // Split text around regex matches and escape both plain and matched parts safely
  let result = '';
  let lastIdx = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    const matched = match[0];
    if (match.index > lastIdx) {
      result += escapeHTML(text.slice(lastIdx, match.index));
    }
    const item = wordMap[matched.toLowerCase()];
    if (item) {
      result += `<span class="dict-highlighted-word" data-word="${escapeHTML(item.word)}">${escapeHTML(matched)}</span>`;
    } else {
      result += escapeHTML(matched);
    }
    lastIdx = regex.lastIndex;
    if (matched.length === 0) regex.lastIndex++;
  }
  if (lastIdx < text.length) {
    result += escapeHTML(text.slice(lastIdx));
  }
  return result;
}

// Render dynamic lyrics to viewport
function renderSong(songKey) {
  const song = songsData[songKey];
  if (!song) return;

  const isSameSong = (songKey === lastRenderedSongKey);
  lastRenderedSongKey = songKey;

  const songHeaderCard = document.getElementById('songHeaderCard');
  if (songHeaderCard) {
    songHeaderCard.style.display = 'flex';
  }

  // Render header values
  albumArt.textContent = song.art;
  songBadge.textContent = song.genre;
  songTitle.textContent = song.title;
  songTitle.title = "Click to translate the title and discover the song's meaning with AI!";
  songTitle.onclick = () => triggerSongMeaningAnalysis(songKey);
  artistName.textContent = song.artist;

  // Update favorite toggle button status in header
  const favoriteToggleBtn = document.getElementById('favoriteToggleBtn');
  if (favoriteToggleBtn) {
    if (isSongFavorite(songKey)) {
      favoriteToggleBtn.classList.add('active');
      favoriteToggleBtn.title = 'Удалить из избранного';
      favoriteToggleBtn.setAttribute('aria-label', 'Удалить из избранного');
    } else {
      favoriteToggleBtn.classList.remove('active');
      favoriteToggleBtn.title = 'Добавить в избранное';
      favoriteToggleBtn.setAttribute('aria-label', 'Добавить в избранное');
    }
  }

  // Save active line index before clearing to prevent losing selection
  const activeRow = lyricsBoard.querySelector('.lyrics-row-wrapper.active');
  const activeIndex = activeRow ? parseInt(activeRow.dataset.index) : null;

  // Clear existing lyrics
  lyricsBoard.innerHTML = '';

  // Inject premium empty state placeholder into the sidebar
  const sidebarContent = sidebarPanel.querySelector('.sidebar-content');
  if (sidebarContent && (!isSameSong || activeIndex === null)) {
    sidebarContent.innerHTML = `
      <div class="analysis-card" style="text-align: center; padding: 3rem 2rem; background: transparent; border: none; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1rem;">
        <div style="font-size: 3rem; animation: pulse 2s infinite ease-in-out;">✨</div>
        <div style="font-size: 1.1rem; font-weight: 600; color: var(--text-main);">AI Stanza Breakdown</div>
        <p style="font-size: 0.85rem; color: var(--text-sub); line-height: 1.5; margin: 0; max-width: 280px;">
          Click on any line of the lyrics to get an instant grammar and vocabulary breakdown powered by AI.
        </p>
      </div>
    `;
  }

  // Render line list
  song.lines.forEach((line, index) => {
    const formattedNum = String(index + 1).padStart(2, '0');
    
    // Create rows with modular DOM elements
    const rowWrapper = document.createElement('div');
    rowWrapper.className = 'lyrics-row-wrapper';
    if (activeIndex !== null && index === activeIndex) {
      rowWrapper.classList.add('active');
    }
    rowWrapper.dataset.lineId = line.id;
    rowWrapper.dataset.index = index;

    rowWrapper.innerHTML = `
      <div class="lyric-line">
        <span class="line-number">${formattedNum}</span>
        <span class="line-text">${highlightWordsFromDictionary(line.text)}</span>
      </div>
    `;

    lyricsBoard.appendChild(rowWrapper);
  });

  // Re-bind actions on newly rendered items
  bindLyricClicks();

  // Initialize background pre-fetching UI and queue
  if (typeof window.updatePrefetchUI === 'function') window.updatePrefetchUI(songKey);
  const toggleBtn = document.getElementById('togglePrefetchBtn');
  if (toggleBtn) {
    toggleBtn.onclick = () => {
      window.prefetchPaused = !window.prefetchPaused;
      if (window.prefetchPaused) {
        if (typeof window.clearPrefetchQueue === 'function') window.clearPrefetchQueue();
      } else {
        if (typeof window.startPrefetchingQueue === 'function') window.startPrefetchingQueue(songKey);
      }
      if (typeof window.updatePrefetchUI === 'function') window.updatePrefetchUI(songKey);
    };
  }

  if (!window.prefetchPaused && typeof window.startPrefetchingQueue === 'function') {
    window.startPrefetchingQueue(songKey);
  }

  // Initialize a random phrase builder game for the entire selected song on the main panel
  if (!isSameSong) {
    generateRandomPhraseGame(songKey);
  }
}

// Bind click event handlers to all lyric lines
function bindLyricClicks() {
  const rows = document.querySelectorAll('.lyrics-row-wrapper');
  
  rows.forEach(row => {
    row.addEventListener('click', () => {
      // Remove active class from all rows
      rows.forEach(r => r.classList.remove('active'));
      
      // Add active state to clicked row
      row.classList.add('active');
      
      // Get data index and update sidebar
      const index = row.dataset.index;
      const activeLine = songsData[currentSongKey]?.lines?.[index];
      if (!activeLine) return;
      
      triggerSidebarAnalysis(activeLine);
    });
  });
}

  if (typeof document !== 'undefined') {
    document.addEventListener('click', (e) => {
      const target = e.target instanceof Element ? e.target : null;
      const wordSpan = target ? target.closest('.dict-highlighted-word[data-word]') : null;
      if (!wordSpan) return;
      e.stopPropagation();
      const word = wordSpan.getAttribute('data-word');
      if (word && typeof window.showWordCard === 'function') {
        window.showWordCard(e, word);
      }
    });
  }

  // Bind to window for global access
  window.highlightWordsFromDictionary = highlightWordsFromDictionary;
  window.renderSong = renderSong;
  window.bindLyricClicks = bindLyricClicks;

})();
