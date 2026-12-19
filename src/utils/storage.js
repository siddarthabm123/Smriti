import { DEFAULT_SETTINGS, SEED_ENTRIES } from '../data/seedEntries';

const KEYS = {
  ENTRIES: 'smriti_entries_v1',
  SETTINGS: 'smriti_settings_v1',
  WEEKLY_DIGEST: 'smriti_weekly_digest_v1',
};

export function loadEntries() {
  try {
    const raw = localStorage.getItem(KEYS.ENTRIES);
    if (!raw) {
      localStorage.setItem(KEYS.ENTRIES, JSON.stringify(SEED_ENTRIES));
      return SEED_ENTRIES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_ENTRIES;
  } catch {
    return SEED_ENTRIES;
  }
}

export function saveEntries(entries) {
  try {
    localStorage.setItem(KEYS.ENTRIES, JSON.stringify(entries));
  } catch (e) {
    console.error('Failed to persist entries:', e);
  }
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) {
      localStorage.setItem(KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
      return DEFAULT_SETTINGS;
    }
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to persist settings:', e);
  }
}

export function loadWeeklyDigest() {
  try {
    const raw = localStorage.getItem(KEYS.WEEKLY_DIGEST);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveWeeklyDigest(digest) {
  try {
    localStorage.setItem(KEYS.WEEKLY_DIGEST, JSON.stringify(digest));
  } catch (e) {
    console.error('Failed to persist weekly digest:', e);
  }
}

export function resetDemoData() {
  try {
    localStorage.setItem(KEYS.ENTRIES, JSON.stringify(SEED_ENTRIES));
    localStorage.removeItem(KEYS.WEEKLY_DIGEST);
    return SEED_ENTRIES;
  } catch {
    return SEED_ENTRIES;
  }
}
