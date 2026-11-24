import { pages, type Issue } from '../diagnostics/inspect.js';

export type Language = 'auto' | 'zh' | 'en';
export type Outcome = 'helped' | 'unresolved';
type Entry = { issue: Issue; at: number; outcome?: Outcome };
type State = { language: Language; enabled: boolean; entries: Entry[] };
const issues: readonly string[] = [...pages, 'cookies', 'offline'];
const limit = 50;
let connection: Promise<IDBDatabase> | undefined;

function db(): Promise<IDBDatabase> {
  if (!connection) connection = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('authlens', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('settings');
    request.onsuccess = () => {
      const database = request.result;
      database.onversionchange = () => { database.close(); connection = undefined; };
      resolve(database);
    };
    request.onerror = () => { connection = undefined; reject(request.error); };
  });
  return connection;
}

function validIssue(value: unknown): value is Issue {
  return typeof value === 'string' && issues.includes(value);
}

function clean(input?: Partial<State>): State {
  const language = input?.language === 'en' || input?.language === 'zh' ? input.language : 'auto';
  const enabled = input?.enabled === true;
  const entries: Entry[] = [];
  if (enabled && Array.isArray(input?.entries)) {
    for (const e of input.entries.slice(-limit)) {
      if (!e || !validIssue(e.issue) || !Number.isSafeInteger(e.at) || e.at < 0 || e.at > 8.64e15) continue;
      const entry: Entry = { issue: e.issue, at: e.at };
      if (e.outcome === 'helped' || e.outcome === 'unresolved') entry.outcome = e.outcome;
      entries.push(entry);
    }
  }
  return { language, enabled, entries };
}

// One read/write transaction per action keeps changes from concurrent popups ordered.
async function state(change?: (value: State) => void): Promise<State> {
  const database = await db();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction('settings', change ? 'readwrite' : 'readonly');
    const store = transaction.objectStore('settings');
    const request = store.get('preferences');
    let value: State;
    request.onsuccess = () => {
      value = clean(request.result);
      if (change) {
        change(value);
        value = clean(value);
        store.put(value, 'preferences');
      }
    };
    transaction.oncomplete = () => resolve(value);
    transaction.onabort = () => reject(transaction.error ?? new Error('storage'));
  });
}

export const readState = () => state();
export const setLanguage = (language: Language) => state(s => { s.language = language; });
export const setRecording = (enabled: boolean) => state(s => { s.enabled = enabled; });
export const clearHistory = () => state(s => { s.entries = []; });
export const record = (issue: Issue, outcome?: Outcome) => state(s => {
  if (s.enabled && validIssue(issue)) s.entries.push({ issue, at: Date.now(), outcome });
});
