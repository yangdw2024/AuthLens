import assert from 'node:assert/strict';
import { mkdir, mkdtemp, realpath, rm } from 'node:fs/promises';
import { resolve, join, dirname, basename } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright-core';

const executablePath = process.argv[2];
if (!executablePath) throw Error('Pass the full path to Chrome or Edge as the first argument.');
const temp = resolve('.work/tmp');
await mkdir(temp, {recursive:true});
const root = await mkdtemp(join(temp, 'smoke-'));
const env = {...process.env};
for (const variable of ['LOCALAPPDATA', 'APPDATA', 'TEMP', 'TMP']) {
  env[variable] = join(root, variable.toLowerCase());
  await mkdir(env[variable], {recursive:true});
}

async function until(check, label) {
  const end = Date.now() + 10000;
  while (Date.now() < end) {
    const value = await check();
    if (value) return value;
    await delay(80);
  }
  throw Error('Timed out: ' + label);
}

const context = await chromium.launchPersistentContext(join(root, 'profile'), {
  executablePath, headless:true, locale:'en-US', env, ignoreDefaultArgs:['--disable-extensions'],
  args:['--headless=new', '--enable-unsafe-extension-debugging', '--disable-breakpad', '--disable-background-networking'],
});
try {
  const rootSession = await context.browser().newBrowserCDPSession();
  const product = (await rootSession.send('Browser.getVersion')).product;
  const {id} = await rootSession.send('Extensions.loadUnpacked', {path:resolve('dist')});
  const qr = process.argv[3] === 'qr';
  const fixture = qr ? 'https://accounts.google.com/v3/signin/challenge/iap/qrcode'
    : 'https://fixture.invalid/oauth/callback?error=access_denied&code=fake-smoke-marker';
  const titles = qr ? ['Google QR verification page', 'Google 二维码验证页面']
    : ['Authorization returned access_denied', '授权返回 access_denied'];
  await context.route(/^https?:\/\//, route => route.request().url() === fixture
    ? route.fulfill({body:'<title>Offline fixture</title>',contentType:'text/html'})
    : route.abort());
  const page = context.pages()[0];
  await page.goto(fixture, {waitUntil:'domcontentloaded'});
  const {targetInfos} = await rootSession.send('Target.getTargets', {filter:[{type:'tab'}]});
  const tab = targetInfos.find(t => t.url === fixture);
  assert.ok(tab, 'synthetic callback tab');
  await rootSession.send('Extensions.triggerAction', {id, targetId:tab.targetId});
  const popupUrl = 'chrome-extension://' + id + '/popup/index.html';
  const target = await until(async () => (await rootSession.send('Target.getTargets')).targetInfos.find(t => t.url === popupUrl), 'toolbar popup');
  const {sessionId} = await rootSession.send('Target.attachToTarget', {targetId:target.targetId, flatten:false});
  let commandId = 0;
  async function evaluate(expression) {
    const requestId = ++commandId;
    const eventName = 'Target.receivedMessageFromTarget';
    const event = new Promise((resolveReply, reject) => {
      const listener = e => {
        if (e.sessionId !== sessionId || JSON.parse(e.message).id !== requestId) return;
        clearTimeout(timeout);
        rootSession.off(eventName, listener);
        resolveReply(e);
      };
      const timeout = setTimeout(() => {
        rootSession.off(eventName, listener);
        reject(Error('Popup did not reply'));
      }, 10000);
      rootSession.on(eventName, listener);
    });
    await rootSession.send('Target.sendMessageToTarget', {sessionId, message:JSON.stringify({
      id:requestId, method:'Runtime.evaluate', params:{expression, returnByValue:true, awaitPromise:true}
    })});
    const reply = JSON.parse((await event).message);
    assert.ok(!reply.error && !reply.result.exceptionDetails, JSON.stringify(reply));
    return reply.result.result.value;
  }
  const click = selector => evaluate('document.querySelector(' + JSON.stringify(selector) + ').click()');
  const value = selector => evaluate('document.querySelector(' + JSON.stringify(selector) + ')?.textContent');
  const ready = () => until(() => evaluate('!document.querySelector("#rescan").disabled'), 'operation completion');
  try {
    await until(async () => titles.includes(await value('#title')), 'activeTab diagnosis');
  } catch (error) {
    console.error(await evaluate('({state:document.readyState, url:location.pathname, title:document.title, body:document.body?.innerText})'));
    throw error;
  }
  assert.equal(await evaluate('document.querySelector("#feedback").hidden'), true);
  assert.equal(await evaluate('document.querySelector("#guide").href'), qr
    ? 'https://support.google.com/accounts/answer/9283368'
    : 'https://developers.google.com/identity/protocols/oauth2/web-server');
  await click('[data-view=settings]');
  await click('#recording');
  await ready();
  const chooseLanguage = lang => evaluate('(() => {const sel=document.querySelector("#language"); sel.value=' + JSON.stringify(lang) + '; sel.dispatchEvent(new Event("change"));})()');
  await chooseLanguage('en');
  await ready();
  assert.equal(await value('#title'), titles[0]);
  await chooseLanguage('zh');
  await ready();
  assert.equal(await evaluate('document.documentElement.lang'), 'zh-CN');
  await click('[data-view=diagnostics]');
  await click('#rescan');
  await ready();
  await click('#helped');
  await ready();
  assert.ok((await value('#past-feedback')).includes('有帮助 1'));
  await click('[data-view=history]');
  assert.equal(await evaluate('document.querySelectorAll("#entries li").length'), 2);
  assert.ok((await value('#entries')).includes('有帮助'));
  assert.ok(!(await value('#entries')).includes('fake-smoke-marker'));
  await click('#clear');
  await ready();
  assert.equal(await evaluate('document.querySelectorAll("#entries li").length'), 0);
  await click('[data-view=settings]');
  await click('#recording');
  await ready();
  assert.equal(await evaluate('document.querySelector("#recording").checked'), false);
  console.log(product + ' PASS: ' + titles[0] + ', toolbar action, activeTab, official guide, languages, opt-in, feedback, erase and opt-out.');
} finally {
  await context.close();
  const profile = await realpath(root);
  if (dirname(profile) === await realpath(temp) && /^smoke-[\w-]+$/.test(basename(profile))) {
    await rm(profile, {recursive:true, force:true, maxRetries:3, retryDelay:250});
  }
}
