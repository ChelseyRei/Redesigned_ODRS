(function () {
  var $ = function (s) { return document.querySelector(s); };

  function route() {
    var modal = $('#modal');
    if (!modal) return;
    var open = location.hash === '#login';
    modal.classList.toggle('open', open);
    if (open) setTimeout(function () { var u = $('#lu'); if (u) u.focus(); }, 50);
  }

  function closeModal() {
    history.replaceState(null, '', location.pathname + location.search);
    route();
  }

  function toast(text) {
    var t = document.createElement('div');
    t.className = 'login-toast';
    t.textContent = text;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2600);
  }

  function init() {
    var eye = $('#modal [data-show]');     // eye icon for show & hide password
    eye.onclick = function () {
      var input = $('#' + eye.dataset.show);
      var show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      eye.classList.toggle('on', show);
      eye.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    };

    $('#close').onclick = closeModal;
    $('#modal').onclick = function (e) { if (e.target.id === 'modal') closeModal(); };
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && location.hash === '#login') closeModal();
    });

    $('#dologin').onclick = function () {
      var ok = true;
      ['#lu', '#lp'].forEach(function (id) {
        var f = $(id);
        var bad = !f.value.trim();
        f.classList.toggle('bad', bad);
        if (bad) ok = false;
      });
      if (ok) {
        toast('Login successful (prototype)');
        setTimeout(function () { window.location.href = 'new-request.html'; }, 900);
      }
    };
    ['#lu', '#lp'].forEach(function (id) {
      $(id).addEventListener('input', function () { $(id).classList.remove('bad'); });
    });

    window.addEventListener('hashchange', route);
    route();
  }

  fetch('components/login-modal.html')
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(function (html) {
      var slot = document.createElement('div');
      slot.id = 'modal-slot';
      slot.innerHTML = html;
      document.body.appendChild(slot);
      init();
    })
    .catch(function () { console.warn('Login modal could not load. Open the page with Go Live.'); });
})();