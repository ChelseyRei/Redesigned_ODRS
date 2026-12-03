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

const STATUS_CLASSES = {
  'For Receiving': 'label-warning',
  'Ready for Pickup': 'label-primary',
  'Released': 'label-success',
};

function renderRow(request) {
  const documentLines = request.documents
    .map((doc) => {
      const quantity = doc.quantity > 1 ? ` (x${doc.quantity})` : '';
      return `<b>Document:</b> ${escapeText(doc.name)}${quantity}`;
    })
    .join('<br>');

  const statusLabel = request.status === 'Released'
    ? '<span class="glyphicon glyphicon-ok"></span>&nbsp;Released'
    : escapeText(request.status);

  const paidLabel = request.paid
    ? '<span class="label label-success paid-label"><span class="glyphicon glyphicon-ok"></span>&nbsp;PAID</span>'
    : '<span class="label label-warning paid-label">UNPAID</span>';

  const extraActions = request.paid
    ? '<a href="#" class="btn btn-danger btn-sm voucher-btn">Claiming Voucher</a>'
    : '<button type="button" class="btn btn-warning btn-sm pay-btn" data-toggle="modal" data-target="#mod_instructions">Payment Options</button>' +
      '<a href="#" class="btn btn-danger cancel-btn">Cancel</a>';

  return `
    <tr align="center">
      <td class="text-left" data-label="Control Number">
        ${escapeText(request.controlNumber)}<hr style="margin: 0px; border-color: gray;">
        <b>Date Filed:</b><br>${escapeText(request.dateFiled)}<br>
        <b>Date Verified:</b><br>${escapeText(request.dateVerified)}
      </td>
      <td class="text-left" data-label="Details">
        ${documentLines}<br>
        <b>Clearance:</b> ${escapeText(request.clearance)}<br>
        <b>Course:</b> ${escapeText(request.course)}<br>
        <b>Purpose:</b> ${escapeText(request.purpose)}
      </td>
      <td class="text-center status" data-label="Status">
        <span class="label ${STATUS_CLASSES[request.status] || 'label-default'}">${statusLabel}</span>
        <button type="button" class="btn btn-default btn-xs help-btn" data-toggle="modal" data-target="#modal_clearanceFlow" title="View status flow">?</button>
      </td>
      <td class="text-center status" data-label="Tentative Release Date">
        <div class="release-date"><p>${escapeText(request.releaseDate)}</p></div>
        ${paidLabel}
      </td>
      <td class="text-center action" data-label="Action">
        <div class="action-btns">
          <button type="button" class="btn btn-primary btn-sm view-details" data-toggle="modal" data-target="#myModal">
            <span class="glyphicon glyphicon-th"></span> View Details
          </button>
          ${extraActions}
        </div>
      </td>
    </tr>`;
}

function renderRequests() {
  const tbody = document.getElementById('requestRows');
  if (!tbody) return;

  const saved = loadRequests().slice().reverse(); // newest first
  const rows = [...saved, ...SAMPLE_REQUESTS].map(renderRow).join('');
  tbody.insertAdjacentHTML('beforeend', rows);
}

renderRequests();