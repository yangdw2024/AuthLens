import test from 'node:test';
import assert from 'node:assert/strict';
import { inspect, pages } from '../dist/diagnostics/inspect.js';
import { guides, links } from '../dist/popup/strings.js';

const fixtures = [
  [undefined, 'unavailable'], ['not an address', 'unavailable'], ['chrome://settings', 'unavailable'],
  ['file:///E:/sample', 'unavailable'], ['https://accounts.google.com/', 'accounts'],
  ['https://accounts.google.com:444/', 'other'], ['https://accounts.google.com.evil.invalid/', 'other'],
  ['https://accounts.google.com@example.invalid/', 'other'],
  ['https://accounts.google.com/v3/signin/challenge/example', 'challenge'],
  ['https://accounts.google.com/v3/signin/challenge/iap/qrcode', 'qr'],
  ['https://example.invalid/v3/signin/challenge/iap/qrcode', 'other'],
  ['https://accounts.google.com/o/oauth2/v2/auth', 'consent'],
  ['https://accounts.google.com/signin/oauth/consent', 'consent'],
  ['https://console.cloud.google.com/', 'console'], ['http://example.invalid/', 'insecure'],
  ['http://localhost:8000/callback?code=fiction', 'callback'],
  ['http://[::1]/oauth2callback?error=access_denied', 'denied'],
  ['https://example.invalid/oauth/callback?error=redirect_uri_mismatch', 'mismatch'],
  ['https://app.invalid/callback?error=unrecognized-example', 'oauthError'],
  ['https://news.invalid/story?error=access_denied', 'other'],
  ['https://example.invalid/path#code=fiction', 'other'],
];
for (const [address, expected] of fixtures) {
  test('classifies ' + String(address), () => {
    const result = inspect(address, true, true);
    assert.equal(result.page, expected);
    assert.equal(result.issue, expected);
  });
}
test('environment hints preserve the independent page result', () => {
  const url = 'https://accounts.google.com/?login_hint=fiction';
  assert.deepEqual(inspect(url, false, false), {page:'accounts', https:true, online:false, cookies:false, issue:'offline'});
  assert.equal(inspect(url, true, false).issue, 'cookies');
  assert.equal(inspect(undefined, true, true).https, null);
  assert.equal(inspect('http://localhost/callback', true, true).https, false);
});
test('all possible results have both languages and guide links are fixed official URLs', () => {
  for (const lang of ['en', 'zh']) {
    for (const key of [...pages, 'cookies', 'offline']) {
      assert.ok(guides[lang][key].advice);
      assert.ok(guides[lang][key].title);
    }
  }
  for (const href of Object.values(links)) {
    assert.match(href, /^https:\/\/(support|developers)\.google\.com\//);
    assert.equal(new URL(href).search, '');
  }
});
