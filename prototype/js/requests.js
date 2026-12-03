// requests.js: builds the Requests table on requests.html.
// Saved requests (from new-request.html) appear first, then the sample rows.
// requests-store.js must load before this file.

const SAMPLE_REQUESTS = [
  {
    controlNumber: '123456-0164', dateFiled: '17/11/2026', dateVerified: '17/11/2026',
    documents: [{ name: 'Informative Copy of Grades', quantity: 1 }],
    clearance: 'Undergraduate Students', course: 'BACHELOR OF SCIENCE IN COMPUTER SCIENCE',
    purpose: 'Scholarship', status: 'For Receiving', paid: false, releaseDate: 'Not yet scheduled',
  },
  {
    controlNumber: '20260720-0164', dateFiled: '20/07/2026', dateVerified: '21/07/2026',
    documents: [{ name: 'Transcript of Records', quantity: 1 }],
    clearance: 'Undergraduate Students', course: 'BACHELOR OF SCIENCE IN COMPUTER SCIENCE',
    purpose: 'Scholarship', status: 'Ready for Pickup', paid: true, releaseDate: 'November 30, 2026',
  },
  {
    controlNumber: '20250416-0020', dateFiled: '16/04/2025', dateVerified: '21/04/2025',
    documents: [{ name: 'Informative Copy of Grades', quantity: 1 }],
    clearance: 'Undergraduate Students', course: 'BACHELOR OF SCIENCE IN COMPUTER SCIENCE',
    purpose: 'Scholarship', status: 'Released', paid: true, releaseDate: '',
  },
];

// Tag color for each status
const STATUS_TAGS = {
  'For Receiving': 'tag-warn',
  'For Evaluation/Processing': 'tag-info',
  'Ready for Pickup': 'tag-blue',
  'Released': 'tag-green',
};

function renderDocuments(documents) {
  return documents
    .map((doc) => {
      const quantity = doc.quantity > 1 ? ` (x${doc.quantity})` : '';
      return `<div><b>Document:</b> ${escapeText(doc.name)}${quantity}</div>`;
    })
    .join('');
}

function renderRow(request) {
  const statusText = request.status === 'Released' ? '✓ Released' : request.status;
  const statusTag = STATUS_TAGS[request.status] || 'tag-grey';

  const paidTag = request.paid
    ? '<span class="tag tag-green">✓ PAID</span>'
    : '<span class="tag tag-unpaid">UNPAID</span>';

  const actions = request.paid
    ? '<a class="btn-small btn-danger" href="#">Claiming Voucher</a>'
    : '<button class="btn-small btn-pay" type="button" data-open="mod_instructions">Payment Options</button>'
      + '<a class="btn-small btn-danger" href="#">Cancel</a>';

  return `
    <tr>
      <td data-label="Control Number">
        <span class="control-number">${escapeText(request.controlNumber)}</span>
        <div class="dates">
          <div><b>Date Filed:</b> ${escapeText(request.dateFiled)}</div>
          <div><b>Date Verified:</b> ${escapeText(request.dateVerified)}</div>
        </div>
      </td>
      <td data-label="Details">
        ${renderDocuments(request.documents)}
        <div><b>Clearance:</b> ${escapeText(request.clearance)}</div>
        <div><b>Course:</b> ${escapeText(request.course)}</div>
        <div><b>Purpose:</b> ${escapeText(request.purpose)}</div>
      </td>
      <td data-label="Status">
        <span class="tag ${statusTag}">${escapeText(statusText)}</span>
        <button class="help-btn" type="button" data-open="modal_clearanceFlow" title="View status flow" aria-label="View status flow">?</button>
      </td>
      <td data-label="Tentative Release Date">
        <div class="release-date">${escapeText(request.releaseDate)}</div>
        ${paidTag}
      </td>
      <td data-label="Action">
        <div class="actions">
          <button class="btn-small btn-view" type="button" data-open="myModal">View Details</button>
          ${actions}
        </div>
      </td>
    </tr>`;
}

function renderRequests() {
  const tbody = document.getElementById('requestRows');
  const saved = loadRequests().slice().reverse(); // newest first
  tbody.innerHTML = [...saved, ...SAMPLE_REQUESTS].map(renderRow).join('');
}

// Dialogs: any [data-open] button opens a dialog, any [data-close] button closes it.
// Event delegation, so it also works for the rows added above.
document.addEventListener('click', (event) => {
  const opener = event.target.closest('[data-open]');
  if (opener) {
    document.getElementById(opener.dataset.open).showModal();
    return;
  }
  const closer = event.target.closest('[data-close]');
  if (closer) closer.closest('dialog').close();
});

// Clicking the dimmed area outside a dialog closes it
document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
});

renderRequests();