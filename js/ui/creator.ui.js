/* ============================================================
SERVICE: Creator UI
DOES: Form: QR upload, total, people with remove/percent/custom/adjustment, payer toggle, calculator
INPUTS: Saved receiver
OUTPUTS: Form HTML + values
DOES NOT: Calculate split/fees/QR
DEPENDENCIES: None; main connects services
============================================================ */


export function creatorHtml(receiver, prefill = {}) {
  return `<section class="card"><h2>1. Your receiving QR</h2>
  <p class="muted">${receiver ? '✅ QR saved on this phone: <b>'+receiver.name+'</b> ('+receiver.wallet+'). Upload again only to change it.' : 'Upload QR downloaded from GCash/Maya. It never leaves your phone.'}</p>
  <input id="qrFile" type="file" accept="image/*"></section>

  <section class="card"><h2>Calculator</h2>
  <p class="muted">Examples: 2847/3 &nbsp; 500*20% &nbsp; 1200+150-300</p>
  <input id="calcInput" inputmode="text" placeholder="Type expression">
  <button id="calcBtn" class="secondary" type="button">Compute</button>
  <p id="calcResult" class="amount"></p></section>

  <section class="card"><h2>2. Split details</h2>
  <label>Title</label><input id="title" value="${prefill.title || 'Ambagan'}">
  <label>Total amount (PHP)</label><input id="total" type="number" inputmode="decimal" placeholder="2847" value="${prefill.totalPesos ?? '' }">
  <label>Your name (bill payer)</label><input id="payerName" value="${prefill.payerName || 'Me'}">
  <label><input id="includePayer" type="checkbox" ${prefill.includePayer === false ? '' : 'checked'} style="width:auto"> Include me in the division</label>
  <label>People</label><div id="people"></div>
  <button id="addPerson" class="secondary" type="button">+ Add person</button>
  <label><input id="roundUp" type="checkbox" style="width:auto"> Round up to whole peso</label>
  <button id="create" type="button">Create share link</button>
  <p id="message" class="muted">${prefill.note || ''}</p></section><section id="result"></section>`;
}

export function addPersonRow(container, name='', wallet='gcash', extra = {}) {
  const row = document.createElement('div');
  row.className = 'person-row';
  row.innerHTML = `
    <div class="row">
      <input class="person-name" placeholder="Name" value="${name}">
      <select class="person-wallet">
        <option value="gcash">GCash</option><option value="maya">Maya</option><option value="bank">Bank</option>
      </select>
    </div>
    <div class="row3">
      <input class="person-percent" type="number" inputmode="decimal" placeholder="% (optional)" value="${extra.percent ?? '' }">
      <input class="person-custom" type="number" inputmode="decimal" placeholder="Fixed ₱ (optional)" value="${extra.customPesos ?? '' }">
      <input class="person-adjust" type="number" inputmode="decimal" placeholder="+addon / -down" value="${extra.adjustmentPesos ?? '' }">
    </div>
    <button class="remove-person secondary" type="button">✕ Remove</button>`;
  row.querySelector('select').value = wallet;
  row.querySelector('.remove-person').onclick = () => {
    if (container.querySelectorAll('.person-row').length <= 1) {
      alert('At least 1 person needed.'); return;
    }
    row.remove();
  };
  container.appendChild(row);
}

const numOrNull = v => v === '' || v == null ? null : Number(v);

export function readCreatorForm() {
  const people = [...document.querySelectorAll('#people .person-row')].map(row => ({
    name: row.querySelector('.person-name').value.trim(),
    wallet: row.querySelector('.person-wallet').value,
    percent: numOrNull(row.querySelector('.person-percent').value),
    customPesos: numOrNull(row.querySelector('.person-custom').value),
    adjustmentPesos: Number(row.querySelector('.person-adjust').value || 0)
  })).filter(p => p.name);
  return {
    title: document.querySelector('#title').value.trim() || 'Ambagan',
    totalPesos: document.querySelector('#total').value,
    payerName: document.querySelector('#payerName').value.trim() || 'Me',
    includePayer: document.querySelector('#includePayer').checked,
    roundUp: document.querySelector('#roundUp').checked,
    people
  };
}
