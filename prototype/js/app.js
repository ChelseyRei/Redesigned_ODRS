// app.js: shared behavior for every page.
// accounts.js must load before this file.

// The logo goes to new-request.html when someone is logged in.
// Otherwise it goes to the page's data-guest value (default: index.html).
document.querySelectorAll('.app-brand').forEach((logo) => {
  logo.href = getSessionEmail() ? 'new-request.html' : (logo.dataset.guest || 'index.html');
});

// Log out: clear the saved login. The button's own link then opens index.html.
document.querySelectorAll('.btn-logout').forEach((button) => {
  button.addEventListener('click', () => clearSession());
});