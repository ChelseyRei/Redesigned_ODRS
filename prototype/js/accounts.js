// accounts.js: prototype accounts, saved in this browser only.
// Passwords are stored as SHA-256 hashes, never as plain text.
// Real system keeps accounts on a server; this is for the prototype onlyyy.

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

function findAccount(email) {
  return readAccounts()[normalizeEmail(email)] || null;
}

function saveAccount(email, passwordHash, profile) {
  const accounts = readAccounts();
  accounts[normalizeEmail(email)] = { passwordHash, profile };
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function startSession(email) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({
    email: normalizeEmail(email),
    since: Date.now(),
  }));
}