const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../server');
const { validateRegistration } = require('../lib/validation');

const valid = { fullName: 'Alex Morgan', email: 'alex@example.com', phone: '+91 98765 43210', age: '22', event: 'web-workshop', mode: 'in-person', terms: 'accepted' };

async function withServer(run) {
  const server = createApp().listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = data => fetch(`${base}/register`, { method: 'POST', body: new URLSearchParams(data), redirect: 'manual' });
  try { await run({ base, post }); } finally { await new Promise(resolve => server.close(resolve)); }
}

test('valid input is normalized and accepted', () => {
  const result = validateRegistration({ ...valid, fullName: '  Alex Morgan  ' });
  assert.equal(result.isValid, true);
  assert.equal(result.values.fullName, 'Alex Morgan');
});

const invalidCases = [
  ['name', { fullName: 'A' }, 'fullName'],
  ['email', { email: 'alex@' }, 'email'],
  ['email with spaces', { email: 'alex m@example.com' }, 'email'],
  ['short phone', { phone: '12345' }, 'phone'],
  ['phone letters', { phone: 'abcdefghij' }, 'phone'],
  ['phone longer than 15 digits', { phone: '1234567890123456' }, 'phone'],
  ['phone with misplaced plus', { phone: '98765+43210' }, 'phone'],
  ['age below range', { age: '15' }, 'age'],
  ['age above range', { age: '101' }, 'age'],
  ['fractional age', { age: '22.5' }, 'age'],
  ['forged event', { event: 'unknown' }, 'event'],
  ['forged participation mode', { mode: 'other' }, 'mode'],
  ['unchecked terms', { terms: '' }, 'terms'],
  ['forged terms', { terms: 'yes' }, 'terms']
];
for (const [name, override, field] of invalidCases) {
  test(`direct HTTP request rejects ${name} and preserves entered values`, async () => {
    await withServer(async ({ base, post }) => {
      const response = await post({ ...valid, ...override });
      assert.equal(response.status, 422);
      const html = await response.text();
      assert.match(html, new RegExp(`id="${field}-error">[^<]+`));
      assert.match(html, /value="alex@example.com"|value="alex@"|value="alex m@example.com"/);
      assert.match(html, /value="web-workshop" selected|value="in-person" required checked/);
      const participants = await (await fetch(`${base}/participants`)).text();
      assert.match(participants, /<strong>0<\/strong>/);
    });
  });
}

test('missing fields return all seven errors without client JavaScript', async () => {
  await withServer(async ({ post }) => {
    const response = await post({});
    assert.equal(response.status, 422);
    const html = await response.text();
    for (const field of Object.keys(valid)) assert.match(html, new RegExp(`id="${field}-error">[^<]+`));
  });
});

test('valid submission redirects, stores confirmation, increments count and keeps submitted identities off participants page', async () => {
  await withServer(async ({ base, post }) => {
    const response = await post({ ...valid, fullName: 'Unique Demo Guest', email: 'private-demo@example.com' });
    assert.equal(response.status, 303);
    const location = response.headers.get('location');
    assert.match(location, /^\/success\/[a-f0-9-]{36}$/);
    const confirmation = await fetch(base + location);
    assert.equal(confirmation.status, 200);
    const html = await confirmation.text();
    assert.match(html, /Unique Demo Guest/);
    assert.match(html, /Web Development Workshop/);
    assert.doesNotMatch(html, /private-demo@example.com/);
    const participants = await (await fetch(`${base}/participants`)).text();
    assert.match(participants, /<strong>1<\/strong>/);
    assert.match(participants, /Alex Morgan/);
    assert.doesNotMatch(participants, /Unique Demo Guest|private-demo@example.com/);
    await post({ ...valid, mode: 'online' });
    assert.match(await (await fetch(`${base}/`)).text(), /id="registration-count">2</);
    // A fresh application instance models a restarted server with fresh memory.
    await withServer(async ({ base: restartedBase }) => {
      assert.match(await (await fetch(`${restartedBase}/`)).text(), /id="registration-count">0</);
      assert.equal((await fetch(restartedBase + location)).status, 404);
    });
  });
});

test('reflected HTML is escaped and duplicate parameters cannot masquerade as valid values', async () => {
  await withServer(async ({ post }) => {
    const response = await post({ ...valid, fullName: '<script>alert(1)</script>' });
    const html = await response.text();
    assert.equal(response.status, 422);
    assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
    assert.doesNotMatch(html, /<script>alert\(1\)<\/script>/);
    const duplicate = new URLSearchParams(valid);
    duplicate.append('event', 'tech-talk');
    assert.equal((await post(duplicate)).status, 422);
  });
});

test('boundaries and Unicode names are supported', () => {
  for (const age of ['16', '100']) assert.equal(validateRegistration({ ...valid, age }).isValid, true);
  for (const fullName of ['José García', "Anne O'Neil", 'प्रिया शर्मा']) assert.equal(validateRegistration({ ...valid, fullName }).isValid, true);
  assert.equal(validateRegistration({ ...valid, fullName: 'a'.repeat(81) }).isValid, false);
  assert.equal(validateRegistration({ ...valid, email: `${'a'.repeat(250)}@a.com` }).isValid, false);
  assert.equal(validateRegistration({ ...valid, email: { unexpected: true } }).isValid, false);
});

test('navigation, stylesheet, safe error pages and request-size limit', async () => {
  await withServer(async ({ base, post }) => {
    for (const route of ['/', '/participants', '/css/styles.css']) assert.equal((await fetch(base + route)).status, 200);
    for (const route of ['/missing', '/success/missing']) assert.equal((await fetch(base + route)).status, 404);
    assert.equal((await post({ ...valid, fullName: 'a'.repeat(12000) })).status, 413);
  });
});

test('malformed email local parts and domain labels are rejected without storing data', async () => {
  const invalidEmails = [
    'alex@example..com', 'alex@-example.com', 'alex@example-.com',
    '.alex@example.com', 'alex.@example.com', 'alex..morgan@example.com',
    'alex@exam_ple.com', 'alex@example.com.', 'alex@@example.com',
    `${'a'.repeat(65)}@example.com`, `alex@${'a'.repeat(64)}.com`
  ];
  await withServer(async ({ base, post }) => {
    for (const email of invalidEmails) {
      const response = await post({ ...valid, email });
      assert.equal(response.status, 422, email);
      assert.match(await response.text(), /id="email-error">Enter a valid email address/);
    }
    assert.match(await (await fetch(base)).text(), /id="registration-count">0</);
  });
  for (const email of ['alex+morgan@example.com', 'alex.morgan@events.example.co.in', "o'neil@example.com"]) {
    assert.equal(validateRegistration({ ...valid, email }).isValid, true, email);
  }
});

test('duplicate parameters for every field are rejected even when their values match', async () => {
  await withServer(async ({ base, post }) => {
    for (const field of Object.keys(valid)) {
      const data = new URLSearchParams(valid);
      data.append(field, valid[field]);
      const response = await post(data);
      assert.equal(response.status, 422, field);
      assert.match(await response.text(), new RegExp(`id="${field}-error">[^<]+`));
    }
    assert.match(await (await fetch(base)).text(), /id="registration-count">0</);
  });
});

test('a rejected submission preserves each ordinary input, selected option, radio and checkbox', async () => {
  await withServer(async ({ post }) => {
    const response = await post({ ...valid, email: 'invalid', event: 'design-lab', mode: 'online' });
    assert.equal(response.status, 422);
    const html = await response.text();
    for (const [field, value] of Object.entries({ ...valid, email: 'invalid' })) {
      if (['event', 'mode', 'terms'].includes(field)) continue;
      assert.match(html, new RegExp(`id="${field}"[^>]*value="${value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
    }
    assert.match(html, /value="design-lab" selected/);
    assert.match(html, /value="online" required checked/);
    assert.match(html, /value="accepted" required checked/);
  });
});

test('malformed route encoding, missing assets, unsupported bodies and excess parameters fail safely', async () => {
  await withServer(async ({ base, post }) => {
    const malformed = await fetch(`${base}/success/%E0%A4%A`);
    assert.equal(malformed.status, 400);
    assert.match(await malformed.text(), /Back to registration/);
    for (const route of ['/register', '/css/missing.css']) assert.equal((await fetch(base + route)).status, 404);
    const jsonResponse = await fetch(`${base}/register`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(valid)
    });
    assert.equal(jsonResponse.status, 422);
    const excess = new URLSearchParams(valid);
    for (let index = 0; index < 21; index++) excess.append(`extra${index}`, 'value');
    const response = await post(excess);
    assert.equal(response.status, 413);
    assert.match(await response.text(), /The submitted form is too large/);
    assert.match(await (await fetch(base)).text(), /id="registration-count">0</);
  });
});

test('all rendered page links and static assets resolve and the table is keyboard accessible', async () => {
  await withServer(async ({ base, post }) => {
    const registration = await post(valid);
    const routes = ['/', '/participants', registration.headers.get('location')];
    for (const route of routes) {
      const html = await (await fetch(base + route)).text();
      for (const [, href] of html.matchAll(/href="(\/[^"#]*)"/g)) {
        assert.equal((await fetch(base + href)).status, 200, href);
      }
    }
    const css = await fetch(`${base}/css/styles.css`);
    assert.match(css.headers.get('content-type'), /text\/css/);
    const icon = await fetch(`${base}/favicon.svg`);
    assert.equal(icon.status, 200);
    assert.match(icon.headers.get('content-type'), /image\/svg\+xml/);
    const participants = await (await fetch(`${base}/participants`)).text();
    assert.match(participants, /class="table-scroll"[^>]*role="region"[^>]*tabindex="0"/);
  });
});

test('refreshing confirmations does not create extra registrations or reveal contact details', async () => {
  await withServer(async ({ base, post }) => {
    const response = await post(valid);
    const location = response.headers.get('location');
    for (let index = 0; index < 3; index++) {
      const confirmation = await fetch(base + location);
      assert.equal(confirmation.status, 200);
      const html = await confirmation.text();
      assert.doesNotMatch(html, /alex@example.com|98765 43210/);
      assert.match(html, /<strong>1<\/strong>/);
      assert.equal(confirmation.headers.get('cache-control'), 'no-store');
    }
  });
});
