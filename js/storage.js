// storage.js — localStorage manager with type safety
const PREFIX = 'e03_';

export const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw !== null ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  },

  set(key, value) {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); }
    catch (e) { console.warn('localStorage write failed:', e); }
  },

  remove(key) {
    localStorage.removeItem(PREFIX + key);
  },

  // Exercise progress: 'todo' | 'progress' | 'ready'
  getProgress(exerciseId) {
    const all = this.get('progress', {});
    return all[exerciseId] || 'todo';
  },

  setProgress(exerciseId, status) {
    const all = this.get('progress', {});
    all[exerciseId] = status;
    this.set('progress', all);
  },

  getAllProgress() {
    return this.get('progress', {});
  },

  // Checklist states
  getChecklist(checklistId) {
    return this.get('checklist_' + checklistId, {});
  },

  setChecklistItem(checklistId, itemIndex, checked) {
    const cl = this.getChecklist(checklistId);
    cl[itemIndex] = checked;
    this.set('checklist_' + checklistId, cl);
  },

  // Notes
  getNote(key) {
    return this.get('note_' + key, '');
  },

  setNote(key, text) {
    this.set('note_' + key, text);
  },

  // Timer state
  getTimer() {
    return this.get('timer', { running: false, remaining: 0, mode: 45 });
  },

  setTimer(state) {
    this.set('timer', state);
  }
};
