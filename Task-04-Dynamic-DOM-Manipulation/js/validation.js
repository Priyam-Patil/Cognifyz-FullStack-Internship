// Pure functions are shared by the interface and the automated tests.
export const passwordRules = [
  { key: 'length', label: '8–128 characters', test: value => value.length >= 8 && value.length <= 128 },
  { key: 'upper', label: 'An uppercase letter', test: value => /[A-Z]/.test(value) },
  { key: 'lower', label: 'A lowercase letter', test: value => /[a-z]/.test(value) },
  { key: 'number', label: 'A number', test: value => /[0-9]/.test(value) },
  { key: 'special', label: 'A special character', test: value => /[^A-Za-z0-9\s]/u.test(value) }
];

export function passwordStrength(value) {
  const count = passwordRules.filter(rule => rule.test(value)).length;
  if (!value) return { level: 0, label: 'Not entered' };
  if (count <= 2) return { level: 1, label: 'Weak' };
  if (count < 5) return { level: 2, label: 'Fair' };
  if (value.length < 12) return { level: 3, label: 'Strong' };
  return { level: 4, label: 'Very Strong' };
}

function isValidEmail(value) {
  if (value.length > 254) return false;
  const parts = value.split('@');
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  const localIsValid = local.length <= 64 && /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local)
    && !local.includes('..') && !local.startsWith('.') && !local.endsWith('.');
  const labels = domain.split('.');
  const domainIsValid = labels.length >= 2 && labels.every(label =>
    label.length <= 63 && /^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/.test(label));
  return localIsValid && domainIsValid;
}

export function validateField(name, value = '', values = {}) {
  const trimmed = typeof value === 'string' ? value.trim() : value;
  switch (name) {
    case 'fullName':
      if (!trimmed) return 'Enter your full name.';
      if (trimmed.length < 2 || trimmed.length > 80 || !/^[\p{L}\p{M}]+(?:[ '\u2019-][\p{L}\p{M}]+)*$/u.test(trimmed)) return 'Use 2–80 characters: letters, spaces, apostrophes or hyphens.';
      return '';
    case 'username':
      return /^[A-Za-z][A-Za-z0-9_]{2,19}$/.test(trimmed) ? '' : 'Use 3–20 characters. Start with a letter; use letters, numbers or underscores.';
    case 'email':
      return isValidEmail(trimmed) ? '' : 'Enter a valid email, such as alex@example.com.';
    case 'phone': {
      const digits = trimmed.replace(/\D/g, '');
      return /^\+?[0-9]+(?:[ -][0-9]+)*$/.test(trimmed) && digits.length >= 10 && digits.length <= 15 ? '' : 'Use 10–15 digits, with an optional leading +, spaces or hyphens.';
    }
    case 'password':
      return passwordRules.every(rule => rule.test(value)) && value.length <= 128 ? '' : 'Use 8–128 characters including uppercase, lowercase, a number and a special character.';
    case 'confirmPassword':
      return value && value === values.password ? '' : 'Enter the same password in both fields.';
    case 'terms':
      return value === true ? '' : 'Accept the demonstration terms to continue.';
    default: return '';
  }
}

export function validateForm(values) {
  return Object.fromEntries(['fullName', 'username', 'email', 'phone', 'password', 'confirmPassword', 'terms'].map(name => [name, validateField(name, values[name], values)]));
}
