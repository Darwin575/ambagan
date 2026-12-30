/* ============================================================
SERVICE: Checklist UI
DOES: Progress, share/copy buttons, person cards, QR, download, copy, edit amount, paid checkbox
INPUTS: Split data
OUTPUTS: Checklist HTML
DOES NOT: Calculate split/edit QR payload
DEPENDENCIES: money.service.js
============================================================ */


import { formatPeso } from '../services/money.service.js';

export function checklistHtml(data) {
  const payers = data.people.filter(p => !p.isPayer);
  const paidCount = payers.filter(p => p.paid).length;
  return `<section class="card"><h2>${data.title}</h2>
  <div class="share-row">
    <button class="secondary" data-edit-split>✏️ Edit split</button>
    <button class="secondary" data-new-split>+ New ambagan</button>
  </div>
  <p class="muted">Pay to: <b>${data.receiverName}</b> (${data.receiverWallet})<br>
  Check this name in GCash/Maya before confirming.</p>
  <progress value="${paidCount}" max="${Math.max(payers.length,1)}"></progress>
  <p>${paidCount}/${payers.length} paid</p>
  <div class="share-row">
    <button data-share>📤 Share to GC</button>
    <button class="secondary" data-copy-link>🔗 Copy link</button>
  </div>
  <p class="muted" data-share-status></p>
  ${data.people.map((p,i) => `
  <div class="person ${p.paid && !p.isPayer ? 'paid' : ''}">
    ${p.isPayer
      ? `<b>${p.name} (bill payer)</b><div class="amount">${formatPeso(p.amountCentavos)}</div>
         <div class="muted">Your own share, no QR needed.</div>`
      : `<label class="check"><input type="checkbox" data-paid="${i}" ${p.paid?'checked':''}>
           ${p.name} ${p.paid ? '— Paid' : '— Not yet'}</label>
         <div class="amount">${formatPeso(p.amountCentavos)}</div>
         <div class="muted">${p.feeCentavos
            ? p.wallet + ' will add ' + formatPeso(p.feeCentavos) + ' fee · total deducted ' + formatPeso(p.totalCostCentavos ?? p.amountCentavos + p.feeCentavos)
            : 'No fee'} via ${p.wallet}</div>
         <div class="qr"><canvas data-qr="${i}"></canvas></div>
         <p class="muted">Download QR or screenshot, then in GCash/Maya: Scan → Upload from gallery.</p>
         <button class="secondary" data-download="${i}">⬇ Download QR</button>
         <button class="secondary" data-copy="${p.amountCentavos}">Copy amount</button>
         <div class="row" style="margin-top:10px">
           <input data-edit-input="${i}" type="number" inputmode="decimal" placeholder="New amount ₱">
           <button class="secondary" data-edit="${i}" style="margin-top:0">Edit amount</button>
         </div>`}
  </div>`).join('')}
  <div class="share-row">
    <button data-share>📤 Share to GC</button>
    <button class="secondary" data-copy-link>🔗 Copy link</button>
  </div>
  <p class="muted" data-share-status></p>
  </section>`;
}
