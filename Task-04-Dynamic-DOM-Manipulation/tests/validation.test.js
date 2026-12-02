import test from 'node:test';
import assert from 'node:assert/strict';
import { validateField, validateForm, passwordStrength } from '../js/validation.js';
import { resolveRoute } from '../js/router.js';

const valid = { fullName: 'Alex Morgan', username: 'alex_morgan', email: 'alex@example.com', phone: '+1 202 555 0147', password: 'DemoPass123!', confirmPassword: 'DemoPass123!', terms: true };
test('complete fictional registration passes', () => assert.ok(Object.values(validateForm(valid)).every(error => !error)));
test('empty submission fails all seven fields', () => assert.equal(Object.values(validateForm({ ...Object.fromEntries(Object.keys(valid).map(key => [key, ''])), terms: false })).filter(Boolean).length, 7));
for (const value of ['alex@example.com', 'alex+demo@sub.example.co.uk']) test(`valid email: ${value}`, () => assert.equal(validateField('email', value), ''));
for (const value of ['alex', 'a@', 'a@x', 'a..b@example.com', '.a@example.com', 'a@-example.com', 'a@exam_ple.com', 'a b@example.com']) test(`reject email: ${value}`, () => assert.ok(validateField('email', value)));
for (const value of ['2025550147', '+91 98765 43210', '202-555-0147', '123456789012345']) test(`valid phone: ${value}`, () => assert.equal(validateField('phone', value), ''));
for (const value of ['123', '1234567890123456', '++12025550147', '+1abc2025550147', '202--555-0147', '+ 12025550147']) test(`reject phone: ${value}`, () => assert.ok(validateField('phone', value)));
for (const value of ['Élodie O’Neill', '李 明', 'Alex', 'Anne-Marie Doe']) test(`valid name: ${value}`, () => assert.equal(validateField('fullName', value), ''));
for (const value of ['A', '<script>', 'Alex123', ' Alex  Morgan ']) test(`reject name: ${value}`, () => assert.ok(validateField('fullName', value)));
test('username boundaries and character rules', () => {
  for (const value of ['alex_1', 'Abc', 'a'.repeat(20)]) assert.equal(validateField('username', value), '');
  for (const value of ['ab', '1alex', 'alex name', 'a'.repeat(21)]) assert.ok(validateField('username', value));
});
test('all four strength levels and empty state', () => {
  for (const [value, label] of [['', 'Not entered'], ['abc', 'Weak'], ['abcdef12', 'Fair'], ['Abcdef1!', 'Strong'], ['DemoPass123!', 'Very Strong']]) {
    assert.equal(passwordStrength(value).label, label);
  }
  assert.equal(passwordStrength('DemoPassword123!').label, 'Very Strong');
});
test('every mandatory password rule is enforced', () => {
  for (const value of ['Ab1!', 'abcdef1!', 'ABCDEF1!', 'Abcdefg!', 'Abcdef12', 'Abcdef1 ', 'A'.repeat(129) + 'a1!']) assert.ok(validateField('password', value));
  assert.equal(validateField('password', 'Abcdef1!'), '');
});
test('confirmation uses exact equality', () => {
  assert.equal(validateField('confirmPassword', valid.password, valid), '');
  assert.ok(validateField('confirmPassword', `${valid.password} `, valid));
  assert.ok(validateField('confirmPassword', '', valid));
});
test('terms require true', () => { assert.ok(validateField('terms', false)); assert.ok(validateField('terms', 'true')); });
test('direct routes and refresh use in-memory guards', () => {
  const fresh = { reviewReady: false, completed: false };
  for (const route of ['review', 'success']) assert.equal(resolveRoute(`#/${route}`, fresh), 'register');
  assert.equal(resolveRoute('#/success', { reviewReady: true }), 'review');
  assert.equal(resolveRoute('#/review', { reviewReady: true }), 'review');
  assert.equal(resolveRoute('#/success', { completed: true }), 'success');
  assert.equal(resolveRoute('#/invalid', fresh), 'not-found');
  assert.equal(resolveRoute('#review', fresh), 'not-found');
  assert.equal(resolveRoute('', fresh), 'welcome');
});

test('overlength password cannot be rated Strong or Very Strong', () => {
  const overlength = 'Aa1!' + 'x'.repeat(125);
  assert.ok(validateField('password', overlength));
  assert.equal(passwordStrength(overlength).label, 'Fair');
});
test('password boundaries of 7, 8, 11, 12 and 128 characters', () => {
  for (const length of [7, 8, 11, 12, 128]) {
    const value = 'Aa1!' + 'x'.repeat(length - 4);
    assert.equal(Boolean(validateField('password', value)), length === 7);
    assert.equal(passwordStrength(value).label, length === 7 ? 'Fair' : length < 12 ? 'Strong' : 'Very Strong');
  }
});
test('email local part respects its 64 character boundary', () => {
  assert.equal(validateField('email', `${'a'.repeat(64)}@example.com`), '');
  assert.ok(validateField('email', `${'a'.repeat(65)}@example.com`));
});
test('email domain labels respect their 63 character boundary', () => {
  assert.equal(validateField('email', `a@${'b'.repeat(63)}.com`), '');
  assert.ok(validateField('email', `a@${'b'.repeat(64)}.com`));
});
test('missing values produce errors rather than exceptions', () => {
  assert.equal(Object.values(validateForm({})).filter(Boolean).length, 7);
});
test('name length boundaries are enforced', () => {
  assert.equal(validateField('fullName', 'A'.repeat(80)), '');
  assert.ok(validateField('fullName', 'A'.repeat(81)));
});
test('editing invalidates both protected milestones', () => {
  const editedState = { reviewReady: false, completed: false };
  assert.equal(resolveRoute('#/review', editedState), 'register');
  assert.equal(resolveRoute('#/success', editedState), 'register');
});
