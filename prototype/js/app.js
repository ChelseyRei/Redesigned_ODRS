document.querySelectorAll('.app-brand').forEach((logo) => {
  logo.href = getSessionEmail() ? 'new-request.html' : (logo.dataset.guest || 'index.html');
});

// Log out
document.querySelectorAll('.btn-logout').forEach((button) => {
  button.addEventListener('click', () => clearSession());
});
