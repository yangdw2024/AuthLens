export const pages = ['unavailable', 'other', 'insecure', 'accounts', 'qr', 'challenge', 'consent', 'console', 'callback', 'denied', 'mismatch', 'oauthError'] as const;
export type Page = typeof pages[number];
export type Issue = Page | 'offline' | 'cookies';
export interface Report {
  page: Page;
  https: boolean | null;
  online: boolean;
  cookies: boolean;
  issue: Issue;
}

function classify(url: URL): Page {
  const path = url.pathname;
  const google = url.origin === 'https://accounts.google.com';
  const callback = /\/(?:callback|oauth2callback|oauth[-_]callback|signin-oidc)\/?$/i.test(path);
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.protocol === 'http:' && !(loopback && callback)) return 'insecure';
  if (google || callback) {
    const error = url.searchParams.get('error');
    if (error === 'access_denied') return 'denied';
    if (error === 'redirect_uri_mismatch') return 'mismatch';
    if (error) return 'oauthError';
  }
  if (google) {
    if (/\/challenge\/iap\/qrcode\/?$/i.test(path)) return 'qr';
    if (/\/challenge(?:\/|$)/i.test(path)) return 'challenge';
    if (/^\/(?:o\/oauth2|signin\/oauth)(?:\/|$)/i.test(path)) return 'consent';
    return 'accounts';
  }
  if (url.origin === 'https://console.cloud.google.com') return 'console';
  return callback ? 'callback' : 'other';
}

export function inspect(raw: string | undefined, online: boolean, cookies: boolean): Report {
  let page: Page = 'unavailable';
  let https: boolean | null = null;
  try {
    const url = new URL(raw ?? '');
    if (['https:', 'http:'].includes(url.protocol)) {
      https = url.protocol === 'https:';
      page = classify(url);
    }
  } catch { /* A restricted tab may have no readable URL. */ }
  const issue = !online ? 'offline' : !cookies ? 'cookies' : page;
  return { page, https, online, cookies, issue };
}
