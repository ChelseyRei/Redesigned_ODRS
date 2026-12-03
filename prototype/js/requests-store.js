// reminder TO_DO:
// requests-store.js: saves requests submitted on new-request.html so requests.html can show them.
// Loaded before new-request.js and requests.js. Saved in this browser only.

const REQUESTS_KEY = 'odrsRequests';

function loadRequests() {
  try {
    return JSON.parse(localStorage.getItem(REQUESTS_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function saveRequest(request) {
  const requests = loadRequests();
  requests.push(request);
  localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));
}

function escapeText(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;',
  })[character]);
}

function formatDate(date) {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${date.getFullYear()}`;
}

function makeControlNumber(date) {
  const yyyymmdd = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
  const serial = String(Math.floor(1000 + Math.random() * 9000));
  return `${yyyymmdd}-${serial}`;
}