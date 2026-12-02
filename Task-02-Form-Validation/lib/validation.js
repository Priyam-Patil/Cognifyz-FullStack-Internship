const events = [
  { id: 'web-workshop', name: 'Web Development Workshop', category: 'BUILD & LEARN', description: 'Turn ideas into your first interactive website.', date: 'December 19, 2026', time: '10:00 AM IST', venue: 'Innovation Hall, Bengaluru', symbol: '</>' },
  { id: 'tech-talk', name: 'Future of Tech Talk', category: 'IDEAS & INSIGHTS', description: 'Explore the technologies shaping what comes next.', date: 'December 20, 2026', time: '11:00 AM IST', venue: 'Innovation Hall, Bengaluru', symbol: '✦' },
  { id: 'design-lab', name: 'Design Thinking Lab', category: 'CREATE & COLLABORATE', description: 'Solve real problems with a fresh perspective.', date: 'December 21, 2026', time: '10:00 AM IST', venue: 'Innovation Hall, Bengaluru', symbol: '◇' }
];
const modes = ['in-person', 'online'];

// Accept only individual strings. Arrays/objects from crafted requests are invalid.
function validateRegistration(input = {}) {
  const values = {};
  for (const field of ['fullName', 'email', 'phone', 'age', 'event', 'mode', 'terms']) {
    values[field] = typeof input[field] === 'string' ? input[field].trim() : '';
  }
  const errors = {};
  if (values.fullName.length < 2 || values.fullName.length > 80 || !/^[\p{L}\p{M} .'-]+$/u.test(values.fullName) || !/\p{L}/u.test(values.fullName)) {
    errors.fullName = 'Enter a name of 2–80 characters using letters, spaces, apostrophes, periods or hyphens.';
  }
  if (values.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Enter a valid email address, such as alex@example.com.';
  if (!/^\+?[\d ()-]+$/.test(values.phone) || !/^\d{10,15}$/.test(values.phone.replace(/\D/g, '')) || values.phone.length > 30) errors.phone = 'Enter a phone number with 10–15 digits. A leading +, spaces, parentheses and hyphens are allowed.';
  if (!/^\d{1,3}$/.test(values.age) || Number(values.age) < 16 || Number(values.age) > 100) errors.age = 'Enter a whole-number age between 16 and 100.';
  if (!events.some(event => event.id === values.event)) errors.event = 'Choose an event from the list.';
  if (!modes.includes(values.mode)) errors.mode = 'Choose in-person or online participation.';
  if (values.terms !== 'accepted') errors.terms = 'Accept the registration terms to continue.';
  return { values, errors, isValid: Object.keys(errors).length === 0 };
}

module.exports = { events, modes, validateRegistration };
