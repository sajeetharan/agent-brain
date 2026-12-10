export function startSetupNavigation(browser) {
  const views = [...browser.document.querySelectorAll('[data-route]')];
  const titles = {
    home: 'Agent Brain - Choose your setup',
    wizard: 'Agent Brain - Browser setup',
    cli: 'Agent Brain - npx setup',
  };
  let currentRoute;

  function render(focus) {
    const requested = browser.location.hash.slice(1);
    if (requested && !Object.hasOwn(titles, requested) && currentRoute) return;
    const route = Object.hasOwn(titles, requested) ? requested : 'home';
    for (const view of views) {
      view.hidden = view.dataset.route !== route;
      if (!view.hidden && focus) {
        const heading = route === 'wizard'
          ? view.querySelector('.step:not([hidden]) h2')
          : view.querySelector('h1, h2');
        heading.focus();
      }
    }
    browser.document.title = titles[route];
    currentRoute = route;
  }

  browser.addEventListener('hashchange', () => render(true));
  render(Boolean(browser.location.hash));
}
