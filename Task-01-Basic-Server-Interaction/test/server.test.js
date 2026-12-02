const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../server');

let server;
let baseUrl;
before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

const validStudent = {
  fullName: 'Alex Morgan',
  email: 'alex@example.com',
  phone: '+91 98765 43210',
  course: 'Full Stack Development'
};
const submit = (student) => fetch(`${baseUrl}/register`, {
  method: 'POST',
  body: new URLSearchParams(student)
});

test('GET / renders an HTML form and available courses', async () => {
  const response = await fetch(baseUrl);
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  assert.match(html, /action="\/register" method="POST"/);
  for (const field of Object.keys(validStudent)) assert.ok(html.includes(`name="${field}"`));
  assert.match(html, /Full Stack Development/);
});

test('POST /register renders all submitted details and a return link', async () => {
  const response = await submit(validStudent);
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.match(html, /Registration received\./);
  for (const value of Object.values(validStudent)) assert.ok(html.includes(value));
  assert.match(html, /href="\/">Back to registration/);
});

test('invalid fields return 422 with errors and preserve valid input', async () => {
  const response = await submit({ ...validStudent, email: 'bad', phone: 'abc', course: 'Unlisted course' });
  const html = await response.text();
  assert.equal(response.status, 422);
  assert.match(html, /Enter a valid email/);
  assert.match(html, /Enter a phone number/);
  assert.match(html, /Select a course from the list/);
  assert.match(html, /value="Alex Morgan"/);
});

test('empty submissions and repeated fields are rejected without crashing', async () => {
  assert.equal((await submit({})).status, 422);
  const body = new URLSearchParams(validStudent);
  body.append('fullName', 'Second name');
  const response = await fetch(`${baseUrl}/register`, { method: 'POST', body });
  assert.equal(response.status, 422);
});

test('user content is escaped in confirmation and redisplayed inputs', async () => {
  const fullName = '<script>alert("test")</script>';
  for (const email of [validStudent.email, 'invalid']) {
    const response = await submit({ ...validStudent, fullName, email });
    const html = await response.text();
    assert.equal(response.status, email === 'invalid' ? 422 : 200);
    assert.ok(!html.includes(fullName));
    assert.ok(html.includes('&lt;script&gt;'));
  }
});

test('external CSS is served and missing pages return a helpful 404', async () => {
  const css = await fetch(`${baseUrl}/css/styles.css`);
  assert.equal(css.status, 200);
  assert.match(css.headers.get('content-type'), /text\/css/);
  const missing = await fetch(`${baseUrl}/missing`);
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /Back to registration/);
});

test('oversized submissions return 413 with a rendered error page', async () => {
  const response = await submit({ ...validStudent, fullName: 'a'.repeat(11000) });
  assert.equal(response.status, 413);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.match(await response.text(), /Submission too large/);
});

test('unsupported form encoding returns 415 rather than a server error', async () => {
  const response = await fetch(`${baseUrl}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=shift_jis' },
    body: 'fullName=Alex'
  });
  assert.equal(response.status, 415);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.match(await response.text(), /Unsupported form encoding/);
});

test('malformed compressed form bodies return an uncached 400 page', async () => {
  const response = await fetch(`${baseUrl}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Content-Encoding': 'gzip'
    },
    body: 'not a gzip stream'
  });
  assert.equal(response.status, 400);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.match(await response.text(), /Invalid submission/);
});

test('validation preserves all entered fields and the selected course', async () => {
  const response = await submit({ ...validStudent, fullName: 'A' });
  const html = await response.text();
  assert.equal(response.status, 422);
  assert.match(html, /Enter your full name/);
  assert.match(html, /value="A"/);
  assert.match(html, /value="alex@example.com"/);
  assert.match(html, /value="\+91 98765 43210"/);
  assert.match(html, /value="Full Stack Development" selected/);
});

test('surrounding whitespace is trimmed before rendering confirmation', async () => {
  const response = await submit(Object.fromEntries(
    Object.entries(validStudent).map(([key, value]) => [key, `  ${value}  `])
  ));
  assert.equal(response.status, 200);
  assert.match(await response.text(), /<dd>Alex Morgan<\/dd>/);
});

test('GET /register is a 404 and the return link opens a fresh form', async () => {
  assert.equal((await fetch(`${baseUrl}/register`)).status, 404);
  const response = await fetch(baseUrl);
  const html = await response.text();
  assert.match(html, /name="fullName"[^>]*value=""/);
  assert.equal(response.headers.get('x-powered-by'), null);
});

test('registration, confirmation, validation, and error pages share one minimal footer', async () => {
  const responses = await Promise.all([
    fetch(baseUrl),
    submit(validStudent),
    submit({}),
    fetch(`${baseUrl}/missing`),
    submit({ ...validStudent, fullName: 'a'.repeat(11000) })
  ]);
  for (const response of responses) {
    const html = await response.text();
    const footers = html.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/g);
    assert.deepEqual(footers, ['<footer class="page-footer">Student Registration System</footer>']);
  }
});
