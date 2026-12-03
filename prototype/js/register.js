const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

// ---------- 1. Fill the dropdowns ----------
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

// Sample list. Replace with the full program list when it is ready.
const PROGRAMS = ['BS Computer Science', 'BS Information Technology', 'BS Accountancy',
  'BS Business Administration', 'BS Education', 'BS Engineering', 'BA Communication'];

function fillOptions(selector, values) {
  const select = $(selector);
  if (!select) return;
  values.forEach((value) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  });
}

const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1));
const YEARS_1990_2026 = Array.from({ length: 37 }, (_, i) => String(2026 - i));
const BIRTH_YEARS = Array.from({ length: 51 }, (_, i) => String(2012 - i));

fillOptions('#mo', MONTHS);
fillOptions('#dy', DAYS);
fillOptions('#yr', BIRTH_YEARS);
fillOptions('#yg', YEARS_1990_2026);
fillOptions('#ya', YEARS_1990_2026);
fillOptions('#hy', YEARS_1990_2026);
fillOptions('#ey', YEARS_1990_2026);
fillOptions('#pg', PROGRAMS);
fillOptions('#pa', PROGRAMS);

// ---------- 2. Show or hide the password (eye icons) ----------
$$('#v-register [data-show]').forEach((button) => {
  button.setAttribute('aria-label', 'Show password');
  button.addEventListener('click', () => {
    const input = document.getElementById(button.dataset.show);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    button.classList.toggle('on', show);
    button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });
});

// ---------- 3. Messages and field highlights ----------
function toast(message, background = 'var(--green-d)') {
  const el = $('#toast');
  el.textContent = message;
  el.style.background = background;
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; }, 2600);
}

// Remove the red highlight as the user fixes a field
$$('#v-register input, #v-register select, #v-register textarea').forEach((field) => {
  field.addEventListener('input', () => field.classList.remove('bad'));
  field.addEventListener('change', () => field.classList.remove('bad'));
});

// ---------- 4. "I don't have a middle name" ----------
$('#nomid').addEventListener('change', (event) => {
  const middle = $('#mn');
  middle.disabled = event.target.checked;
  middle.toggleAttribute('data-req', !event.target.checked);
  if (event.target.checked) {
    middle.value = '';
    middle.classList.remove('bad');
  }
});

// ---------- 5. Graduated or Not Graduate ----------
function syncGraduation() {
  const graduated = $('input[name=ps]:checked').value === 'g';
  $('#gradbox').hidden = !graduated;
  ['#pg', '#yg'].forEach((id) => $(id).toggleAttribute('data-req', graduated));
}
$$('input[name=ps]').forEach((radio) => radio.addEventListener('change', syncGraduation));
syncGraduation();

// ---------- 6. Create account ----------
$('#submit').addEventListener('click', async () => {
  // Required fields must not be empty
  let missing = false;
  $$('#v-register [data-req]').forEach((field) => {
    const empty = !field.value.trim();
    field.classList.toggle('bad', empty);
    if (empty) missing = true;
  });

  // Email and password checks
  const email = $('#email');
  const email2 = $('#email2');
  const pw = $('#pw');
  const pw2 = $('#pw2');
  let formatWrong = false;

  if (email.value && !/^\S+@\S+\.\S+$/.test(email.value)) { email.classList.add('bad'); formatWrong = true; }
  if (email2.value !== email.value) { email2.classList.add('bad'); formatWrong = true; }
  if (pw.value && pw.value.length < 8) { pw.classList.add('bad'); formatWrong = true; }
  if (pw2.value !== pw.value) { pw2.classList.add('bad'); formatWrong = true; }

  // All three confirmation boxes must be ticked
  const confirmed = ['#c1', '#c2', '#c3'].every((id) => $(id).checked);

  if (missing) {
    toast('Please fill in the highlighted fields.', 'var(--red)');
    return;
  }
  if (formatWrong) {
    toast('Check the highlighted email and password fields.', 'var(--red)');
    return;
  }
  if (!confirmed) {
    toast('Please tick all three confirmation boxes.', 'var(--red)');
    return;
  }

  // One account per email (findAccount and saveAccount come from accounts.js)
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