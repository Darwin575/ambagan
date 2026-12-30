/* ============================================================
SERVICE: Checklist UI
DOES: Progress, share/copy buttons, person cards, QR, download, copy, edit amount, paid checkbox, ref no. proof, receipt share
INPUTS: Split data
OUTPUTS: Checklist HTML
DOES NOT: Calculate split/edit QR payload
DEPENDENCIES: money.service.js
============================================================ */


import { formatPeso } from '../services/money.service.js';

export function checklistHtml(data, { canEdit = true } = {}) {
  const payers = data.people.filter(p => !p.isPayer);
  const paidCount = payers.filter(p => p.paid).length;
  return `<section class="card"><h2>${data.title}</h2>
  <div class="share-row">
    ${canEdit
      ? '<button class="secondary" data-edit-split>✏️ Edit split</button>'
      : '<button class="secondary" data-unlock-edit>✏️ I\'m the bill payer</button>'}
    <button class="secondary" data-new-split>+ New ambagan</button>
  </div>
  <p class="muted">Pay to: <b>${data.receiverName}</b> (${data.receiverWallet})<br>
  Check this name in GCash/Maya before confirming.</p>
  <progress value="${paidCount}" max="${Math.max(payers.length,1)}"></progress>
  <p>${paidCount}/${payers.length} paid</p>
  ${canEdit ? '' : '<p class="muted">Paid already? Tap <b>Send receipt to GC</b> on your card. The bill payer updates this checklist.</p>'}
  <div data-update-banner></div>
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
      : `${canEdit
          ? `<label class="check"><input type="checkbox" data-paid="${i}" ${p.paid?'checked':''}>
             ${p.name} ${p.paid ? '— Paid' : '— Not yet'}</label>`
          : `<b>${p.paid ? '✅' : '⬜'} ${p.name} ${p.paid ? '— Paid' : '— Not yet'}</b>`}
         <div class="amount">${formatPeso(p.amountCentavos)}</div>
         <div class="muted">${p.feeCentavos
            ? p.wallet + ' will add ' + formatPeso(p.feeCentavos) + ' fee · total deducted ' + formatPeso(p.totalCostCentavos ?? p.amountCentavos + p.feeCentavos)
            : 'No fee'} via ${p.wallet}</div>
         ${p.paid ? `<div class="muted">Paid${p.paidAt ? ' · ' + new Date(p.paidAt).toLocaleString('en-PH',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}) : ''}${p.refNo ? ' · Ref <b>' + p.refNo + '</b>' : ''}</div>` : ''}
         ${canEdit ? `<div class="row" style="margin-top:10px">
           <input data-ref-input="${i}" inputmode="numeric" placeholder="Ref no. (optional proof)" value="${p.refNo || ''}">
           <button class="secondary" data-ref-save="${i}" style="margin-top:0">Save ref</button>
         </div>` : ''}
         <label class="secondary" style="display:block;text-align:center;padding:12px;border-radius:10px;margin-top:8px;cursor:pointer">
           🧾 Send receipt to GC
           <input type="file" accept="image/*" data-receipt="${i}" hidden>
         </label>
         <div class="qr"><canvas data-qr="${i}"></canvas></div>
         <p class="muted">Download QR or screenshot, then in GCash/Maya: Scan → Upload from gallery.</p>
         <button class="secondary" data-download="${i}">⬇ Download QR</button>
         <button class="secondary" data-copy="${p.amountCentavos}">Copy amount</button>
         ${canEdit ? `<div class="row" style="margin-top:10px">
           <input data-edit-input="${i}" type="number" inputmode="decimal" placeholder="New amount ₱">
           <button class="secondary" data-edit="${i}" style="margin-top:0">Edit amount</button>
         </div>` : ''}`}
  </div>`).join('')}
  <div class="share-row">
    <button data-share>📤 Share to GC</button>
    <button class="secondary" data-copy-link>🔗 Copy link</button>
  </div>
  <p class="muted" data-share-status></p>
  </section>`;
}
