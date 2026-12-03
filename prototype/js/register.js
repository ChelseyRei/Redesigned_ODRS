// register.js: the registration form on register.html
// The login pop-up is handled by login.js.

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

const PROGRAMS = ['BS Computer Science', 'BS Information Technology', 'BS Accountancy',
  'BS Business Administration', 'BS Education', 'BS Engineering', 'BA Communication'];

// Add one <option> per value to a <select>
function fillOptions(selector, values) {
  const select = $(selector);
  values.forEach((value) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  });
}

const YEARS = Array.from({ length: 37 }, (_, i) => 2026 - i); // 2026 back to 1990
['#yg', '#ya', '#hy', '#ey'].forEach((id) => fillOptions(id, YEARS));
fillOptions('#yr', Array.from({ length: 50 }, (_, i) => 2012 - i));
fillOptions('#dy', Array.from({ length: 31 }, (_, i) => i + 1));
fillOptions('#mo', MONTHS);
['#pg', '#pa'].forEach((id) => fillOptions(id, PROGRAMS));

// Eye buttons: show or hide the password in the field beside them
$$('#v-register [data-show]').forEach((button) => {
  button.setAttribute('aria-label', 'Show password');
  button.addEventListener('click', () => {
    const input = $('#' + button.dataset.show);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    button.classList.toggle('on', show);
    button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });
});

function toast(message, background = 'var(--green-d)') {
  const el = $('#toast');
  el.textContent = message;
  el.style.background = background;
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; }, 2600);
}

// "I don't have a middle name" turns the middle name field off
$('#nomid').addEventListener('change', (event) => {
  const middle = $('#mn');
  middle.disabled = event.target.checked;
  middle.toggleAttribute('data-req', !event.target.checked);
  if (event.target.checked) {
    middle.value = '';
    middle.classList.remove('bad');
  }
});

// Graduated shows the program and year graduated fields
function syncGraduation() {
  const graduated = $('input[name=ps]:checked').value === 'g';
  $('#gradbox').hidden = !graduated;
  ['#pg', '#yg'].forEach((id) => $(id).toggleAttribute('data-req', graduated));
}
$$('input[name=ps]').forEach((radio) => radio.addEventListener('change', syncGraduation));
syncGraduation();

// Clear the red highlight as the user types
$$('#v-register input, #v-register select, #v-register textarea').forEach((field) => {
  field.addEventListener('input', () => field.classList.remove('bad'));
});

// Create account: check the form, save the account, then open the login pop-up
$('#submit').addEventListener('click', async () => {
  let valid = true;

  // Required fields must not be empty
  $$('#v-register [data-req]').forEach((field) => {
    const empty = !field.value.trim();
    field.classList.toggle('bad', empty);
    if (empty) valid = false;
  });

  const email = $('#email');
  const email2 = $('#email2');
  const pw = $('#pw');
  const pw2 = $('#pw2');

  if (email.value && !/^\S+@\S+\.\S+$/.test(email.value)) { email.classList.add('bad'); valid = false; }
  if (email2.value !== email.value) { email2.classList.add('bad'); valid = false; }
  if (pw.value && pw.value.length < 8) { pw.classList.add('bad'); valid = false; }
  if (pw2.value !== pw.value) { pw2.classList.add('bad'); valid = false; }

  // All three confirmation boxes must be ticked
  const confirmed = ['#c1', '#c2', '#c3'].every((id) => $(id).checked);
  if (!confirmed) {
    valid = false;
    toast('Please tick all three confirmation boxes.', 'var(--red)');
  }

  if (!valid) return;

  // One account per email
  if (findAccount(email.value)) {
    email.classList.add('bad');
    toast('An account with this email already exists. Use Login instead.', 'var(--red)');
    return;
  }

  const passwordHash = await hashPassword(pw.value);
  saveAccount(email.value, passwordHash, {
    firstName: $('#fn').value.trim(),
    lastName: $('#ln').value.trim(),
  });

  toast('Account created!');
  setTimeout(() => { window.location.hash = 'login'; }, 1200);
});