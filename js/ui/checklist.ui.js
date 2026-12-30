/* ============================================================
SERVICE: Checklist UI
DOES: Progress, share/copy buttons, person cards, QR, download, copy, edit amount, paid checkbox, ref no. proof, receipt share
INPUTS: Split data
OUTPUTS: Checklist HTML
DOES NOT: Calculate split/edit QR payload
DEPENDENCIES: money.service.js
============================================================ */


import { formatPeso } from '../services/money.service.js';

export function checklistHtml(data, { canEdit = true, isShortLink = false } = {}) {
  const payers = data.people.filter(p => !p.isPayer);
  const paidCount = payers.filter(p => p.paid).length;
  return `<section class="card"><h2>${data.title}</h2>
  <div class="share-row">
    ${canEdit
      ? '<button class="secondary" data-edit-split>✏️ Edit split</button>'
      : isShortLink
        ? '<button class="secondary" data-creator-help>✏️ I\'m the bill payer</button>'
        : '<button class="secondary" data-unlock-edit>✏️ I\'m the bill payer</button>'}
    <button class="secondary" data-new-split>+ New ambagan</button>
  </div>
  <p class="muted">Pay to: <b>${data.receiverName}</b> (${data.receiverWallet})<br>
  Check this name in GCash/Maya before confirming.</p>
  <progress value="${paidCount}" max="${Math.max(payers.length,1)}"></progress>
  <p>${paidCount}/${payers.length} paid</p>
  ${canEdit ? '' : '<p class="muted">Paid already? Enter your <b>ref no.</b> on your card and tap <b>I paid</b>, and send your receipt to the GC.</p>'}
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
         ${p.paid && !canEdit ? '' : `<div class="row" style="margin-top:10px">
           <input data-ref-input="${i}" inputmode="numeric" placeholder="Ref no. from receipt" value="${p.refNo || ''}">
           <button class="secondary" data-ref-save="${i}" style="margin-top:0">${canEdit ? 'Save ref' : '✅ I paid'}</button>
         </div>`}
         <button class="secondary" type="button" data-copy-paid="${i}">📋 Copy paid message for GC</button>
         <p class="muted">Then attach your receipt screenshot in the GC and paste this as caption.</p>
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
