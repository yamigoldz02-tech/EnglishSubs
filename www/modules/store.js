// @ts-check
// @AI-SECTION: APP_STORE
/// <reference path="./types.js" />
// Централизованное хранилище данных (Store)
(function () {
const store = {
  personalDictionary: [],
  currentUser: null,
  
  loadDictionary() {
    try {
      const saved = localStorage.getItem('personal_dictionary') || localStorage.getItem('my_personal_dictionary');
      if (saved) {
        this.personalDictionary = JSON.parse(saved);
      }
    } catch (e) {
      this.personalDictionary = [];
    }
    return this.personalDictionary;
  },

  saveDictionary() {
    const serialized = JSON.stringify(this.personalDictionary);
    localStorage.setItem('personal_dictionary', serialized);
    localStorage.setItem('my_personal_dictionary', serialized);
  },

  syncToWindow() {
    window.personalDictionary = this.personalDictionary;
    window.currentUser = this.currentUser;
  }
};

store.loadDictionary();
store.syncToWindow();
window.AppStore = store;
})();

