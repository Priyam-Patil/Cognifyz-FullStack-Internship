import { passwordRules, passwordStrength, validateField, validateForm } from './validation.js';
import { createRouter } from './router.js';

// Only fictional, non-sensitive profile values live here. Never persist state.
const state = { profile: {}, terms: false, reviewReady: false, completed: false };
const main = document.querySelector('#main');
const announcer = document.querySelector('#announcer');
// A normal #main fragment would be mistaken for an application route.
document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView({ block: 'start' });
});
const fields = [
  ['fullName', 'Full name', 'text', 'Alex Morgan', 'Use your fictional full name.'],
  ['username', 'Username', 'text', 'alex_morgan', '3–20 letters, numbers or underscores.'],
  ['email', 'Email address', 'email', 'alex@example.com', 'Use an example.com address for this demo.'],
  ['phone', 'Phone number', 'tel', '+1 202 555 0147', '10–15 digits; country code is optional.'],
  ['password', 'Password', 'password', 'Create a strong password', '8–128 characters. Aim for 12 or more.'],
  ['confirmPassword', 'Confirm password', 'password', 'Re-enter your password', 'Must match your password exactly.']
];
const heading = (eyebrow, title, copy) => `<div class="view-heading"><p class="eyebrow">${eyebrow}</p><h1 tabindex="-1">${title}</h1><p>${copy}</p></div>`;
const button = (text, action, secondary = false) => `<button type="button" class="button ${secondary ? 'secondary' : ''}" data-action="${action}">${text}</button>`;

function clearPasswords() {
  main.querySelectorAll('input[type="password"], input[data-sensitive]').forEach(input => { input.value = ''; });
}

function render(route) {
  // Clear sensitive inputs before replacing the previous view.
  clearPasswords();
  document.querySelectorAll('[data-step]').forEach((step, index) => {
    const current = ['welcome', 'register', 'review', 'success'].indexOf(route);
    step.classList.toggle('active', index === current);
    step.classList.toggle('complete', index < current);
    if (index === current) step.setAttribute('aria-current', 'step');
    else step.removeAttribute('aria-current');
  });
  main.className = `view view-${route}`;
  if (route === 'welcome') {
    main.innerHTML = `<section class="welcome">${heading('WELCOME TO SECUREFLOW', 'Good things start<br>with a great beginning.', 'Your account, your details, your control. Experience a simpler way to get started.')}
      <div class="welcome-art" aria-hidden="true"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="mini-tag">✓ &nbsp; Designed with care</div><div class="identity-card"><div class="card-top"><span class="tiny-brand">S</span><span>YOUR NEXT CHAPTER</span><span>✦</span></div><div class="avatar">AM</div><strong>Alex Morgan</strong><span>alex_morgan</span><div class="card-divider"></div><div class="card-bottom"><span><i></i> Ready to begin</span><span>✓</span></div></div><div class="floating-check">✓</div></div>
      <div class="welcome-features"><div><span>01</span><strong>Make it yours</strong><p>Add your account details.</p></div><div><span>02</span><strong>Keep it strong</strong><p>Build a better password.</p></div><div><span>03</span><strong>Check and finish</strong><p>Review before you confirm.</p></div></div>
      <div class="welcome-cta">${button('Get started', 'register')}<span>Just a few steps. All in your browser.</span></div><p class="demo-note">A frontend registration demonstration. Use fictional information only.</p></section>`;
  } else if (route === 'register') {
    state.reviewReady = false;
    state.completed = false;
    main.innerHTML = `${heading('STEP 02 / YOUR ACCOUNT', 'Let’s make it yours.', 'A few details are all you need. Use fictional information for this demo.')}
      <section class="form-card"><div class="card-heading"><h2>Account details</h2><span>All fields required</span></div>
      <div class="completion"><span id="progress-label">0 of 7 fields complete</span><progress aria-labelledby="progress-label" id="form-progress" max="7" value="0">0 of 7</progress></div>
      <form id="registration-form" novalidate><div id="form-summary" class="form-summary" role="alert" hidden></div><div class="field-grid">${fields.map(([name, label, type, placeholder, hint]) => `<div class="field ${name === 'password' ? 'password-field' : ''}"><label for="${name}">${label}</label><div class="input-wrap"><input id="${name}" name="${name}" type="${type}" placeholder="${placeholder}" required maxlength="${name.includes('assword') ? '128' : name === 'fullName' ? '80' : name === 'username' ? '20' : '254'}" autocomplete="off" ${type === 'password' ? 'data-sensitive' : ''} ${name === 'phone' ? 'inputmode="tel"' : ''} aria-describedby="${name}-hint ${name}-error" aria-invalid="false">${type === 'password' ? `<button type="button" class="password-toggle" data-toggle="${name}" aria-controls="${name}" aria-pressed="false" aria-label="Show ${label.toLowerCase()}">Show</button>` : '<span class="input-status" aria-hidden="true"></span>'}</div><p class="hint" id="${name}-hint">${hint}</p><p class="field-error" id="${name}-error" aria-live="polite" hidden></p>${name === 'password' ? '<div class="password-feedback"><div class="strength-caption"><span>Password strength</span><strong id="strength-label" aria-live="polite" aria-atomic="true">Not entered</strong></div><div id="strength-meter" class="strength-meter" data-level="0"><i></i><i></i><i></i><i></i></div><ul class="requirements">' + passwordRules.map(rule => `<li data-rule="${rule.key}"><span aria-hidden="true">○</span>${rule.label}</li>`).join('') + '</ul></div>' : ''}</div>`).join('')}</div>
      <div class="terms-field"><div class="terms-row"><input id="terms" type="checkbox" name="terms" required aria-describedby="terms-error"><label for="terms">I accept the demonstration terms.</label><button type="button" class="text-button" data-action="terms">Read terms</button></div><p id="terms-error" class="field-error" aria-live="polite" hidden></p></div>
      <div class="form-actions">${button('Back', 'welcome', true)}<button class="button" type="submit">Review my details</button></div></form></section>
      <p class="demo-note">◇ &nbsp; Stays in this tab. No data is transmitted or saved.</p>
      <dialog id="terms-dialog" aria-labelledby="terms-title"><h2 id="terms-title">Demonstration terms</h2><p>SecureFlow is a frontend learning project, not a real authentication service. Use fictional details and a password you do not use elsewhere.</p><p>Information stays in temporary page memory. Refreshing or resetting clears it. No account is created and no information is sent to a server.</p>${button('Understood', 'close-terms')}</dialog>`;
    bindForm();
  } else if (route === 'review') {
    main.innerHTML = `${heading('STEP 03 / REVIEW DETAILS', 'Looking good, one last look.', 'Check your fictional profile before completing the demonstration.')}<section class="form-card review-card"><div class="profile-header"><div class="avatar" id="review-avatar"></div><div><h2 id="review-name"></h2><p id="review-username"></p></div><span class="verified-badge">✓ Validated</span></div><dl id="profile-details"></dl><div class="review-notice"><strong>Your password stays private.</strong><p>Password fields have been cleared. Editing requires you to enter a password again.</p></div><div class="form-actions">${button('Edit details', 'register', true)}${button('Confirm registration', 'confirm')}</div></section><p class="demo-note">This completes a local demonstration. It does not create a real account.</p>`;
    // User-controlled content is always inserted as text, never HTML.
    main.querySelector('#review-name').textContent = state.profile.fullName;
    main.querySelector('#review-username').textContent = `@${state.profile.username}`;
    main.querySelector('#review-avatar').textContent = state.profile.fullName.split(/\s+/).map(word => [...word][0]).slice(0, 2).join('').toUpperCase();
    const list = main.querySelector('#profile-details');
    for (const [label, value] of [['Full name', state.profile.fullName], ['Username', state.profile.username], ['Email address', state.profile.email], ['Phone number', state.profile.phone], ['Demonstration terms', 'Accepted']]) {
      const row = document.createElement('div');
      const term = document.createElement('dt');
      const description = document.createElement('dd');
      term.textContent = label; description.textContent = value;
      row.append(term, description); list.append(row);
    }
  } else if (route === 'success') {
    main.innerHTML = `<section class="result-view"><div class="success-symbol" aria-hidden="true">✓</div>${heading('STEP 04 / ALL SET', 'You’re all set.', 'Your registration demonstration is complete. Nicely done.')}<div class="success-receipt"><span class="receipt-label">DEMO PROFILE</span><h2 id="success-name"></h2><p id="success-email"></p><span class="verified-badge">✓ Demonstration complete</span></div><p>No real account was created. Your password has been cleared, and your profile exists only in this tab’s memory.</p>${button('Start a new registration', 'reset')}<p class="demo-note">Reset clears all details and returns you to the beginning.</p></section>`;
    main.querySelector('#success-name').textContent = state.profile.fullName;
    main.querySelector('#success-email').textContent = state.profile.email;
    announcer.textContent = 'Registration demonstration completed successfully.';
  } else {
    main.innerHTML = `<section class="result-view"><div class="error-code">404</div>${heading('A SMALL DETOUR', 'This page took a wrong turn.', 'The link doesn’t match a SecureFlow page. Let’s get you back on track.')}${button('Back to welcome', 'welcome')}${button('Reset demonstration', 'reset', true)}</section>`;
  }
}

function bindForm() {
  const form = main.querySelector('form');
  const dialog = main.querySelector('dialog');
  // This dialog has one action. Keep Tab and Shift+Tab on that action.
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Tab') {
      event.preventDefault();
      dialog.querySelector('button').focus();
    }
  });
  let submitted = false;
  const touched = new Set();
  const values = () => Object.fromEntries([...fields.map(([name]) => [name, form.elements[name].value]), ['terms', form.elements.terms.checked]]);
  for (const [name] of fields.slice(0, 4)) form.elements[name].value = state.profile[name] || '';
  form.elements.terms.checked = state.terms;

  function showValidation(name, data) {
    const error = validateField(name, data[name], data);
    const input = form.elements[name];
    const message = main.querySelector(`#${name}-error`);
    input.setAttribute('aria-invalid', String(Boolean(error)));
    input.classList.toggle('valid', !error);
    input.classList.toggle('invalid', Boolean(error));
    message.textContent = error; message.hidden = !error;
    const status = input.parentElement.querySelector('.input-status');
    if (status) status.textContent = error ? '!' : '✓';
    return error;
  }

  function updateFeedback() {
    const data = values();
    for (const [name] of fields.slice(0, 4)) state.profile[name] = data[name].trim();
    state.terms = data.terms;
    const strength = passwordStrength(data.password);
    main.querySelector('#strength-label').textContent = strength.label;
    main.querySelector('#strength-meter').dataset.level = strength.level;
    main.querySelector('.password-feedback').dataset.level = strength.level;
    passwordRules.forEach(rule => {
      const item = main.querySelector(`[data-rule="${rule.key}"]`);
      const met = rule.test(data.password);
      item.classList.toggle('met', met);
      item.querySelector('span').textContent = met ? '✓' : '○';
      item.setAttribute('aria-label', `${rule.label}: ${met ? 'satisfied' : 'not satisfied'}`);
    });
    const errors = validateForm(data);
    const count = Object.values(errors).filter(error => !error).length;
    main.querySelector('#form-progress').value = count;
    main.querySelector('#progress-label').textContent = `${count} of 7 fields complete`;
    return data;
  }

  form.addEventListener('input', event => {
    const name = event.target.name;
    if (!name) return;
    const data = updateFeedback();
    touched.add(name);
    showValidation(name, data);
    if (name === 'password' && (touched.has('confirmPassword') || data.confirmPassword)) showValidation('confirmPassword', data);
    if (submitted) updateSummary(data);
  });
  form.addEventListener('focusout', event => {
    if (!event.target.name) return;
    touched.add(event.target.name);
    showValidation(event.target.name, values());
  });
  function updateSummary(data) {
    const count = Object.values(validateForm(data)).filter(Boolean).length;
    const summary = main.querySelector('#form-summary');
    summary.hidden = !count;
    summary.textContent = count ? `Please check ${count} ${count === 1 ? 'field' : 'fields'} before continuing.` : '';
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    submitted = true;
    const data = updateFeedback();
    const errors = Object.keys(validateForm(data)).filter(name => showValidation(name, data));
    updateSummary(data);
    if (errors.length) { form.elements[errors[0]].focus(); return; }
    // Passwords exist only as transient local variables and input values.
    clearPasswords();
    data.password = ''; data.confirmPassword = '';
    state.reviewReady = true;
    announcer.textContent = 'Details validated. Review your profile.';
    navigate('review');
  });
  updateFeedback();
}

main.addEventListener('click', event => {
  const toggle = event.target.closest('[data-toggle]');
  if (toggle) {
    const input = main.querySelector(`#${toggle.dataset.toggle}`);
    const visible = input.type === 'password';
    input.type = visible ? 'text' : 'password';
    toggle.textContent = visible ? 'Hide' : 'Show';
    toggle.setAttribute('aria-pressed', String(visible));
    toggle.setAttribute('aria-label', `${visible ? 'Hide' : 'Show'} ${toggle.dataset.toggle === 'password' ? 'password' : 'confirm password'}`);
  }
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (!action) return;
  if (action === 'terms') main.querySelector('dialog').showModal();
  else if (action === 'close-terms') main.querySelector('dialog').close();
  else if (action === 'confirm') {
    if (state.reviewReady) { state.completed = true; navigate('success'); }
  } else if (action === 'reset') {
    clearPasswords(); state.profile = {}; state.terms = false; state.reviewReady = false; state.completed = false;
    announcer.textContent = 'All demonstration details cleared.';
    navigate('welcome');
  } else navigate(action);
});

// bfcache must not restore password values after leaving this document.
window.addEventListener('pagehide', clearPasswords);
const navigate = createRouter(state, render);
