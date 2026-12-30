/* ============================================================
SERVICE: Checklist UI
DOES: Progress, person cards, amounts, paid checkbox, QR placeholder, copy button
INPUTS: Split data
OUTPUTS: Checklist HTML
DOES NOT: Calculate/edit QR
DEPENDENCIES: money.service.js
============================================================ */

import{formatPeso}from'../services/money.service.js';
export function checklistHtml(data){const paid=data.people.filter(p=>p.paid).length;
return `<section class="card"><h2>${data.title}</h2>
<p class="muted">Pay to: <b>${data.receiverName}</b> (${data.receiverWallet})<br>Check this name in GCash/Maya before confirming.</p>
<progress value="${paid}" max="${data.people.length}"></progress><p>${paid}/${data.people.length} paid</p>
${data.people.map((p,i)=>`<div class="person ${p.paid?'paid':''}">
<label class="check"><input type="checkbox" data-paid="${i}" ${p.paid?'checked':''}> ${p.name} ${p.paid?'— Paid':'— Not yet'}</label>
<div class="amount">${formatPeso(p.amountCentavos)}</div>
<div class="muted">Share ${formatPeso(p.shareCentavos)}${p.feeCentavos?' + fee '+formatPeso(p.feeCentavos):''} via ${p.wallet}</div>
<div class="qr"><canvas data-qr="${i}"></canvas></div>
<p class="muted">Screenshot QR, then in GCash/Maya: Scan → Upload from gallery.</p>
<button class="secondary" data-copy="${p.amountCentavos}">Copy amount</button></div>`).join('')}
<button id="copyLink">Copy updated share link</button></section>`;}