export const routeNames = ['welcome', 'register', 'review', 'success'];

// Guard in-memory milestones on every navigation, including back/forward.
export function resolveRoute(hash, state) {
  const route = hash === '' ? 'welcome' : hash.replace(/^#\//, '');
  if (!routeNames.includes(route)) return 'not-found';
  if (route === 'review' && !state.reviewReady) return 'register';
  if (route === 'success' && !state.completed) return state.reviewReady ? 'review' : 'register';
  return route;
}

export function createRouter(state, render) {
  function update() {
    const route = resolveRoute(location.hash, state);
    if (route !== 'not-found' && location.hash !== `#/${route}`) {
      // Replace rejected routes rather than polluting browser history.
      history.replaceState(null, '', `#/${route}`);
    }
    render(route);
    document.title = `${({ welcome: 'Welcome', register: 'Create account', review: 'Review details', success: 'All set', 'not-found': 'Page not found' })[route]} | SecureFlow`;
    document.querySelector('main h1').focus();
  }
  window.addEventListener('hashchange', update);
  update();
  return route => {
    if (location.hash === `#/${route}`) update();
    else location.hash = `/${route}`;
  };
}
