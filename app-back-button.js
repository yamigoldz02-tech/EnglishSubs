/**
 * @AI-SECTION: CAPACITOR_BACK_BUTTON_HANDLER
 */

// Mobile back button handler for Capacitor/Cordova

(function() {
  let lastBackTime = 0;

  function handleBackButton() {
    const now = Date.now();
    if (now - lastBackTime < 200) {
      return;
    }
    lastBackTime = now;

    // Try app's unified modal stack closer first (handles notebook, sidebar, and nested modals)
    if (typeof window.closeTopmostModal === 'function' && window.closeTopmostModal()) {
      return;
    }

    const sidebar = document.getElementById('sidebarPanel');
    if (sidebar && sidebar.classList.contains('open')) {
      const closeBtn = document.getElementById('closeBtn');
      if (closeBtn) closeBtn.click();
      else if (typeof window.closeSidebar === 'function') window.closeSidebar();
      return;
    }

    // Fallback DOM scan ignoring closed sidebar & hidden/minimized overlays
    const modals = document.querySelectorAll('.modal-overlay, .modal, .lightbox, [id*="Modal"], [id*="modal"]');
    let activeModal = null;
    for (let i = 0; i < modals.length; i++) {
      const el = modals[i];
      if (el.classList.contains('video-modal-minimized')) continue;
      if (el.id === 'notebookModal' && !el.classList.contains('is-open')) continue;
      const style = window.getComputedStyle(el);
      if (style.display !== 'none' && el.style.display !== 'none' && style.visibility !== 'hidden') {
        if (style.position === 'fixed' || style.position === 'absolute' || el.classList.contains('modal-overlay')) {
          activeModal = el;
        }
      }
    }

    if (activeModal) {
      const closeBtn = activeModal.querySelector('.modal-close-btn, .close-modal, .close-btn, .close-lightbox, [class*="close"], [id*="close"], [id*="Close"]');
      if (closeBtn) {
        closeBtn.click();
        return;
      } else {
        activeModal.classList.remove('active', 'open', 'is-open');
        activeModal.style.display = 'none';

        document.body.style.overflow = '';
        document.body.classList.remove('no-scroll', 'modal-active', 'modal-open');
        document.documentElement.classList.remove('modal-open');

        const scrim = document.getElementById('scrimOverlay');
        if (scrim) {
          scrim.classList.remove('visible', 'active');
          scrim.style.display = 'none';
        }
        return;
      }
    }

    const path = window.location.pathname || '';
    const isHome = (
      path === '/' ||
      path === '' ||
      path.endsWith('/index.html') ||
      path.endsWith('/www/index.html') ||
      path.endsWith('/EnglishSub/')
    );

    if (isHome) {
      if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
        window.Capacitor.Plugins.App.exitApp();
      } else {
        window.close();
      }
    } else if (window.history.length > 1) {
      window.history.back();
    } else if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
      window.Capacitor.Plugins.App.exitApp();
    } else {
      window.close();
    }
  }

  document.addEventListener('backbutton', (e) => {
    e.preventDefault();
    handleBackButton();
  });

  function registerCapacitorListener() {
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
      const App = window.Capacitor.Plugins.App;
      App.addListener('backButton', () => {
        handleBackButton();
      });
    } else if (window.Capacitor) {
      setTimeout(registerCapacitorListener, 100);
    }
  }

  registerCapacitorListener();
})();
