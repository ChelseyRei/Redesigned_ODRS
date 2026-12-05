// settings.js: the Account Settings page (settings.html)
// accounts.js must load before this file. app.js handles the logo and log out.

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

// Text shown for the radio values
const DISPLAY_TEXT = {
  status: { undergraduate: 'Undergrad', graduate: 'Graduate' },
  admittedAs: { freshman: 'New Freshman', transferee: 'Transferee' },
};

// ---------- Show or hide the password ----------
$$('#main [data-show]').forEach((button) => {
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

// Sample program list, the same as on the registration page
const PROGRAMS = ['BS Computer Science', 'BS Information Technology', 'BS Accountancy',
  'BS Business Administration', 'BS Education', 'BS Engineering', 'BA Communication'];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

// Dropdown lists, used by select[data-list]
const LISTS = {
  months: MONTHS,
  days: Array.from({ length: 31 }, (_, i) => String(i + 1)),
  years: Array.from({ length: 67 }, (_, i) => String(2026 - i)), // 2026 back to 1960
  programs: PROGRAMS,
};

document.querySelectorAll('select[data-list]').forEach((select) => {
  const options = LISTS[select.dataset.list].map((item) => `<option>${item}</option>`);
  select.innerHTML = `<option value="">${select.dataset.placeholder}</option>${options.join('')}`;
});

// The course dropdown in the Educational dialog (graduates only)
document.getElementById('ed-course').innerHTML =
  '<option value="">SELECT</option>' + PROGRAMS.map((program) => `<option>${program}</option>`).join('');

// ---------- Graduate fields ----------
// Dialog: course and year graduated show only when Status is Graduate
function syncGraduateFields() {
  const checked = document.querySelector('input[name="status"]:checked');
  const isGraduate = checked !== null && checked.value === 'graduate';
  document.querySelectorAll('[data-graduate-only]').forEach((field) => {
    field.hidden = !isGraduate;
    field.querySelectorAll('select').forEach((select) => {
      select.disabled = !isGraduate; // disabled fields are skipped when saving
    });
  });
}

document.querySelectorAll('input[name="status"]').forEach((input) => {
  input.addEventListener('change', syncGraduateFields);
});

// Page: the Program Graduated and Year Graduated rows show only for graduates
function showGraduateRows(isGraduate) {
  document.querySelectorAll('[data-graduate-row]').forEach((row) => {
    row.hidden = !isGraduate;
  });
}

// ---------- Show saved values on the page ----------
function setText(name, value) {
  document.querySelectorAll(`[data-field="${name}"]`).forEach((element) => {
    element.textContent = value;
  });
}

function showPhoto(src) {
  document.querySelectorAll('[data-photo]').forEach((image) => {
    image.src = src;
    image.hidden = false;
  });
  document.querySelectorAll('[data-photo-default]').forEach((icon) => {
    icon.setAttribute('hidden', '');
  });
}

// Fill the page from a profile. With no profile (nobody logged in), the placeholder text stays.
function renderProfile(profile) {
  if (!profile) return;

  const values = {
    lastName: profile.lastName,
    firstName: profile.firstName,
    middleName: profile.middleName,
    dobMonth: profile.dobMonth,
    dobDay: profile.dobDay,
    dobYear: profile.dobYear,
    address: profile.address,
    email: profile.email,
    mobile: profile.mobile,
    phone: profile.phone,
    studentNumber: profile.studentNumber,
    status: DISPLAY_TEXT.status[profile.status],
    yearAdmitted: profile.yearAdmitted,
    admittedAs: DISPLAY_TEXT.admittedAs[profile.admittedAs],
    courseAdmitted: profile.courseAdmitted,
    highSchool: profile.highSchool,
    hsYear: profile.hsYear,
    elementary: profile.elementary,
    elemYear: profile.elemYear,
    course: profile.course,
    yearGraduated: profile.yearGraduated,
  };

  Object.entries(values).forEach(([name, value]) => {
    if (value !== undefined) setText(name, value || '—'); // an empty saved value shows a dash
  });

  const fullName = [profile.firstName, profile.middleName, profile.lastName].filter(Boolean).join(' ');
  if (fullName) setText('fullName', fullName);

  showGraduateRows(profile.status === 'graduate');
  if (profile.photo) showPhoto(profile.photo);
}

// ---------- Dialogs ----------
// Copy a profile into a dialog's fields. Field names match the profile keys.
function fillDialog(dialog, profile) {
  dialog.querySelectorAll('input[name], select[name], textarea[name]').forEach((field) => {
    if (field.type === 'radio') {
      field.checked = profile ? profile[field.name] === field.value : field.defaultChecked;
    } else {
      field.value = profile && profile[field.name] !== undefined ? profile[field.name] : '';
    }
  });
}

// Save the dialog's values to the logged-in account and show them on the page
function saveDialog(dialog) {
  if (!dialog.querySelector('[name]')) return; // photo and password dialogs have no fields to save here

  const changes = {};
  dialog.querySelectorAll('input[name], select[name], textarea[name]').forEach((field) => {
    if (field.type === 'radio') {
      if (field.checked) changes[field.name] = field.value;
    } else if (!field.disabled) {
      changes[field.name] = field.value.trim();
    }
  });

  renderProfile({ ...(getCurrentProfile() || {}), ...changes });
  updateCurrentProfile(changes); // false when nobody is logged in: the change then shows for this visit only
}

// Open a dialog: fill it with the saved profile first
document.querySelectorAll('[data-open]').forEach((button) => {
  button.addEventListener('click', () => {
    const dialog = document.getElementById(button.dataset.open);
    fillDialog(dialog, getCurrentProfile());
    syncGraduateFields();
    dialog.showModal();
  });
});

// Close buttons (X, Close, Cancel)
document.querySelectorAll('[data-close]').forEach((button) => {
  button.addEventListener('click', () => button.closest('dialog').close(''));
});

// Clicking the dimmed area outside a dialog closes it
document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close('');
  });
});

// Save buttons inside the edit dialogs
document.querySelectorAll('dialog form').forEach((form) => {
  form.addEventListener('submit', () => saveDialog(form.closest('dialog')));
});

// ---------- Profile photo ----------
// Shrink the picture to about 300 pixels so it fits in browser storage
function resizeImage(file, maxSize) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const image = new Image();
      image.onerror = reject;
      image.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

document.getElementById('photo-input').addEventListener('change', async (event) => {
  const input = event.target;
  const file = input.files[0];
  input.value = '';
  if (!file || !file.type.startsWith('image/')) return;

  try {
    const photo = await resizeImage(file, 300);
    updateCurrentProfile({ photo });
    showPhoto(photo);
    document.getElementById('photo-requirements').close();
  } catch (error) {
    alert('That picture could not be read. Try another file.');
  }
});

// ---------- Change password ----------
// Checks that the new passwords match, then asks for confirmation
const passwordForm = document.getElementById('password-form');
const confirmDialog = document.getElementById('confirm-password');
const successDialog = document.getElementById('password-success');

passwordForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const pw = $('#oldPassword');
  const pw2 = $('#newPassword');
  const confPas = $('#confirm-password-input');

  let formatWrong = false;

  [pw, pw2, confPas].forEach(input => {
      input.classList.remove('bad');
  });

  if (pw.value.length < 8) {
      pw.classList.add('bad');
      formatWrong = true;
  }

  if (pw2.value.length < 8) {
      pw2.classList.add('bad');
      formatWrong = true;
  }

  if (confPas.value !== pw2.value) {
      confPas.classList.add('bad');
      formatWrong = true;
  }

  const { newPassword, confirmPassword } = passwordForm.elements;
  confirmPassword.setCustomValidity(
    newPassword.value === confirmPassword.value ? '' : 'Passwords do not match.'
  );
  if (passwordForm.reportValidity()) {
    confirmDialog.showModal();
  }
});

confirmDialog.addEventListener('close', () => {
  if (confirmDialog.returnValue === 'confirm') {
    passwordForm.reset();
    successDialog.showModal();
  }
});

// ---------- Start ----------
renderProfile(getCurrentProfile());
syncGraduateFields();