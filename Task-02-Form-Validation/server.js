const express = require('express');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { events, validateRegistration } = require('./lib/validation');
const demoParticipants = require('./data/demo-participants');

function createApp() {
  const app = express();
  // Private to this app instance; restarting the process creates an empty array.
  const registrations = [];
  app.disable('x-powered-by');
  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));
  app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Referrer-Policy', 'no-referrer');
    next();
  });
  app.use(express.static(path.join(__dirname, 'public')));
  app.use(express.urlencoded({ extended: false, limit: '10kb', parameterLimit: 20 }));
  app.use((req, res, next) => {
    res.locals.totalRegistrations = registrations.length;
    res.locals.events = events;
    next();
  });
  app.get('/', (req, res) => res.render('register', { activePage: 'register', values: {}, errors: {} }));
  app.post('/register', (req, res) => {
    // This always runs, even when browser JavaScript is disabled or bypassed.
    const { values, errors, isValid } = validateRegistration(req.body);
    if (!isValid) return res.status(422).render('register', { activePage: 'register', values, errors });
    const registration = { ...values, age: Number(values.age), id: randomUUID(), createdAt: new Date().toISOString() };
    registrations.push(registration);
    res.redirect(303, `/success/${registration.id}`);
  });
  app.get('/success/:id', (req, res) => {
    const registration = registrations.find(item => item.id === req.params.id);
    if (!registration) return res.status(404).render('message', { activePage: '', title: 'Confirmation unavailable', message: 'This registration may have expired after a server restart. Return to the form to register again.' });
    res.render('success', { activePage: '', registration, selectedEvent: events.find(event => event.id === registration.event) });
  });
  app.get('/participants', (req, res) => res.render('participants', { activePage: 'participants', participants: demoParticipants }));
  app.use((req, res) => res.status(404).render('message', { activePage: '', title: 'Page not found', message: 'The page you requested does not exist. Let’s get you back to the events.' }));
  app.use((error, req, res, next) => {
    // Parser failures receive a safe response without echoing request data.
    const status = error.status >= 400 && error.status < 500 ? error.status : 500;
    res.status(status).render('message', { activePage: '', totalRegistrations: registrations.length, title: 'We could not process that request', message: status === 413 ? 'The submitted form is too large. Please use the registration form.' : 'Please return to the form and try again.' });
  });
  return app;
}

if (require.main === module) {
  const port = process.env.PORT || 3002;
  const server = createApp().listen(port);
  server.once('listening', () => console.log(`Event registration: http://127.0.0.1:${port}`));
  server.on('error', error => {
    console.error(error.code === 'EADDRINUSE' ? `Port ${port} is already in use. Choose a different PORT.` : 'The server could not start.');
    process.exitCode = 1;
  });
}
module.exports = { createApp };
