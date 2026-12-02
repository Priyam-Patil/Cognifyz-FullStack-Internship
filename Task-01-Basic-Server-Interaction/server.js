const express = require('express');
const path = require('node:path');

const app = express();
const PORT = process.env.PORT || 3000;
const courses = [
  'Full Stack Development',
  'Web Development',
  'Data Science',
  'Artificial Intelligence',
  'UI/UX Design'
];

app.disable('x-powered-by');
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Parse HTML form submissions and serve the external stylesheet.
app.use(express.urlencoded({ extended: false, limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));
// Submitted personal details should not be cached by the browser.
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.get('/', (req, res) => {
  res.render('register', { title: 'Student registration', courses, student: {}, errors: {} });
});

app.post('/register', (req, res) => {
  // Accept strings only: repeated or malformed fields must not become arrays.
  const getText = (field) => typeof req.body?.[field] === 'string' ? req.body[field].trim() : '';
  const student = {
    fullName: getText('fullName'),
    email: getText('email'),
    phone: getText('phone'),
    course: getText('course')
  };
  const errors = {};

  if (student.fullName.length < 2 || student.fullName.length > 100) {
    errors.fullName = 'Enter your full name using 2–100 characters.';
  }
  if (student.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.email)) {
    errors.email = 'Enter a valid email address, such as alex@example.com.';
  }
  // Allow common international formatting, with 7–15 digits overall.
  const phoneDigits = student.phone.replace(/\D/g, '');
  if (!/^\+?[0-9 ()-]+$/.test(student.phone) || student.phone.length > 30 || phoneDigits.length < 7 || phoneDigits.length > 15) {
    errors.phone = 'Enter a phone number with 7–15 digits. Spaces, +, ( ), and - are allowed.';
  }
  if (!courses.includes(student.course)) {
    errors.course = 'Select a course from the list.';
  }

  if (Object.keys(errors).length) {
    return res.status(422).render('register', { title: 'Check your details', courses, student, errors });
  }

  // EJS renders the submitted details directly; no database or storage is used.
  return res.render('confirmation', { title: 'Registration received', student });
});

app.use((req, res) => {
  res.status(404).render('message', { title: 'Page not found', message: 'This page is not available. Return to the registration form to get started.' });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = error.status === 413 ? 413 : error.status === 400 ? 400 : 500;
  res.status(status).render('message', {
    title: status === 413 ? 'Submission too large' : status === 400 ? 'Invalid submission' : 'Something went wrong',
    message: 'We could not process this request. Please return to the form and try again.'
  });
});

// Exporting the app lets the tests start their own temporary server.
if (require.main === module) {
  app.listen(PORT, () => console.log(`Student Registration System: http://localhost:${PORT}`));
}

module.exports = app;
