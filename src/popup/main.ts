import { inspect, type Report } from '../diagnostics/inspect.js';
import { clearHistory, readState, record, setLanguage, setRecording, type Language, type Outcome } from '../logging/store.js';
import { guides, links, strings } from './strings.js';

const el = (id: string) => document.getElementById(id)!;
const select = el('language') as HTMLSelectElement;
const checkbox = el('recording') as HTMLInputElement;
const link = el('guide') as HTMLAnchorElement;
type View = 'diagnostics' | 'history' | 'settings';
let view: View = 'diagnostics';
let prefs: Awaited<ReturnType<typeof readState>> = {language:'auto', enabled:false, entries:[]};
let report: Report | undefined;
let busy = false;
let failedStorage = false;
let feedbackSaved = false;

function language() {
  return prefs.language === 'auto' ? (/^zh\b/i.test(navigator.language) ? 'zh' : 'en') : prefs.language;
}

function render() {
  const lang = language();
  const t = strings[lang];
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  for (const node of document.querySelectorAll<HTMLElement>('[data-text]')) {
    node.textContent = t[node.dataset.text as keyof typeof t];
  }
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-view]')) {
    const target = button.dataset.view!;
    button.setAttribute('aria-current', target === view ? 'page' : 'false');
    el(target).hidden = target !== view;
  }
  select.value = prefs.language;
  checkbox.checked = prefs.enabled;
  select.disabled = checkbox.disabled = busy || failedStorage;
  el('storage-error').hidden = !failedStorage;
  (el('rescan') as HTMLButtonElement).disabled = busy;
  el('feedback').hidden = !report || !prefs.enabled || failedStorage;
  for (const id of ['helped', 'unresolved']) (el(id) as HTMLButtonElement).disabled = busy || feedbackSaved;
  el('saved').textContent = feedbackSaved ? t.saved : '';
  if (report) {
    const previous = prefs.entries.filter(entry => entry.issue === report?.issue && entry.outcome);
    const helped = previous.filter(entry => entry.outcome === 'helped').length;
    el('past-feedback').textContent = previous.length
      ? t.pastFeedback + ' · ' + t.helped + ' ' + helped + ' / ' + t.unresolved + ' ' + (previous.length - helped)
      : '';
    const guide = guides[lang][report.issue];
    el('title').textContent = guide.title;
    el('advice').textContent = guide.advice;
    el('page').textContent = guides[lang][report.page].title;
    el('scheme').textContent = report.https === null ? t.unknown : report.https ? 'HTTPS' : 'HTTP';
    el('network').textContent = report.online ? t.online : t.offlineValue;
    el('cookie').textContent = report.cookies ? t.on : t.off;
    const url = links[report.issue];
    link.hidden = !url;
    if (url) link.href = url;
    else link.removeAttribute('href');
  } else {
    el('title').textContent = t.checking;
  }
  el('history-state').textContent = prefs.enabled ? (prefs.entries.length ? '' : t.empty) : t.disabled;
  const list = el('entries');
  list.replaceChildren();
  for (const entry of [...prefs.entries].reverse()) {
    const li = document.createElement('li');
    const time = document.createElement('time');
    const date = new Date(entry.at);
    time.dateTime = date.toISOString();
    time.textContent = date.toLocaleString(lang);
    li.append(guides[lang][entry.issue].title + ' · ' + t[entry.outcome ?? 'scan'], time);
    list.append(li);
  }
  const clear = el('clear') as HTMLButtonElement;
  clear.hidden = prefs.entries.length === 0;
  clear.disabled = busy || failedStorage;
}

async function apply(operation: () => ReturnType<typeof readState>) {
  try {
    prefs = await operation();
    failedStorage = false;
  } catch {
    failedStorage = true;
    prefs.entries = [];
  }
}

async function scan() {
  feedbackSaved = false;
  let address: string | undefined;
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    address = tab?.url;
  } catch { /* The current tab may have disappeared or access may be restricted. */ }
  report = inspect(address, navigator.onLine, navigator.cookieEnabled);
  if (prefs.enabled && !failedStorage) {
    const { issue } = report;
    await apply(() => record(issue));
  }
}

async function run(action: () => Promise<void>) {
  if (busy) return;
  busy = true;
  render();
  try { await action(); }
  finally { busy = false; render(); }
}

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-view]')) {
  button.onclick = () => { view = button.dataset.view as View; render(); };
}
el('rescan').onclick = () => run(scan);
el('clear').onclick = () => run(() => apply(clearHistory));
select.onchange = () => {
  const value = select.value as Language;
  void run(() => apply(() => setLanguage(value)));
};
checkbox.onchange = () => {
  const enabled = checkbox.checked;
  void run(async () => {
    feedbackSaved = false;
    await apply(() => setRecording(enabled));
  });
};
for (const outcome of ['helped', 'unresolved'] as const satisfies readonly Outcome[]) {
  el(outcome).onclick = () => run(async () => {
    if (!report || feedbackSaved) return;
    const { issue } = report;
    await apply(() => record(issue, outcome));
    feedbackSaved = prefs.enabled && !failedStorage;
  });
}
void run(async () => { await apply(readState); await scan(); });
