// login.js: the login pop-up on home.html and register.html
// accounts.js must load before this file.
(function () {
  var $ = function (selector) { return document.querySelector(selector); };
  var $$ = function (selector) { return Array.prototype.slice.call(document.querySelectorAll(selector)); };

  function isOpen() {
    return location.hash === '#login';
  }

  function route() {
    var modal = $('#modal');
    if (!modal) return;
    modal.classList.toggle('open', isOpen());
    if (isOpen()) {
      setTimeout(function () { var email = $('#lu'); if (email) email.focus(); }, 50);
    }
  }

  function closeModal() {
    history.replaceState(null, '', location.pathname + location.search);
    route();
  }

  function showToast(message, isError) {
    var el = document.createElement('div');
    el.className = 'login-toast';
    if (isError) el.style.background = '#c9302c';
    el.textContent = message;
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 2800);
  }

  async function doLogin(event) {
    if (event) event.preventDefault();

    var emailField = $('#lu');
    var passwordField = $('#lp');
    var email = emailField.value.trim();
    var password = passwordField.value;

    emailField.classList.remove('bad');
    passwordField.classList.remove('bad');

    if (!email || !password) {
      if (!email) emailField.classList.add('bad');
      if (!password) passwordField.classList.add('bad');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      emailField.classList.add('bad');
      showToast('Enter a valid email address.', true);
      return;
    }

    var account = findAccount(email);
    var passwordHash = await hashPassword(password);

    // One message for both cases, so the form doesn't reveal which emails are registered
    if (!account || account.passwordHash !== passwordHash) {
      passwordField.classList.add('bad');
      showToast('Wrong email or password, or no account yet. Please register first.', true);
      return;
    }

    startSession(email);
    showToast('Login successful');
    setTimeout(function () { window.location.href = 'new-request.html'; }, 900);
  }

  function init() {
    // Eye icon: show or hide the password
    $$('#modal [data-show]').forEach(function (eye) {
      eye.setAttribute('aria-label', 'Show password');
      eye.addEventListener('click', function () {
        var input = document.getElementById(eye.dataset.show);
        var show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        eye.classList.toggle('on', show);
        eye.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      });
    });

    $('#close').addEventListener('click', closeModal);

    $('#modal').addEventListener('click', function (event) {
      if (event.target.id === 'modal') closeModal();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isOpen()) closeModal();
    });

    $('#dologin').addEventListener('click', doLogin);

    ['#lu', '#lp'].forEach(function (id) {
      $(id).addEventListener('input', function () { $(id).classList.remove('bad'); });
    });

    window.addEventListener('hashchange', route);
    route();
  }

  fetch('components/login-modal.html')
    .then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.text();
    })
    .then(function (html) {
      var slot = document.createElement('div');
      slot.id = 'modal-slot';
      slot.innerHTML = html;
      document.body.appendChild(slot);
      init();
    })
    .catch(function (error) {
      console.warn('Login modal could not load:', error);
    });
})();