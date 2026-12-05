const ACCOUNTS_KEY = 'odrsAccounts';
const SESSION_KEY = 'odrsSession';

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function readAccounts() {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) || {};
  } catch (error) {
    return {};
  }
}

function writeAccounts(accounts) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function findAccount(email) {
  return readAccounts()[normalizeEmail(email)] || null;
}

function saveAccount(email, passwordHash, profile) {
  const accounts = readAccounts();
  accounts[normalizeEmail(email)] = { passwordHash, profile };
  writeAccounts(accounts);
}

function startSession(email) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({
    email: normalizeEmail(email),
    since: Date.now(),
  }));
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

function getSessionEmail() {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY));
    return session && session.email ? session.email : null;
  } catch (error) {
    return null;
  }
}

function getCurrentProfile() {
  const email = getSessionEmail();
  if (!email) return null;
  const account = findAccount(email);
  return account ? account.profile : null;
}

function updateCurrentProfile(changes) {
  const email = getSessionEmail();
  const accounts = readAccounts();
  if (!email || !accounts[email]) return false;

  accounts[email].profile = { ...accounts[email].profile, ...changes };
  try {
    writeAccounts(accounts);
    return true;
  } catch (error) {
    return false;
  }
}