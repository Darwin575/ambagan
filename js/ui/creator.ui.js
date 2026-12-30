/* ============================================================
SERVICE: Creator UI
DOES: Form for QR upload, title, total, people. Collects input only.
INPUTS: Saved receiver
OUTPUTS: Form HTML + values
DOES NOT: Calculate fees/split/QR
DEPENDENCIES: None; main connects services
============================================================ */

export function creatorHtml(receiver){return `<section class="card"><h2>1. Your receiving QR</h2>
<p class="muted">${receiver?'Detected: <b>'+receiver.name+'</b> ('+receiver.wallet+')':'Upload QR downloaded from GCash/Maya. It never leaves your phone.'}</p>
<input id="qrFile" type="file" accept="image/*"></section>
<section class="card"><h2>2. Split details</h2><label>Title</label><input id="title" value="Ambagan">
<label>Total amount (PHP)</label><input id="total" type="number" inputmode="decimal" placeholder="2847">
<label>People</label><div id="people"></div><button id="addPerson" class="secondary" type="button">+ Add person</button>
<label><input id="roundUp" type="checkbox" style="width:auto"> Round up to whole peso</label>
<button id="create" type="button">Create share link</button><p id="message" class="muted"></p></section><section id="result"></section>`;}
export function addPersonRow(box,name='',wallet='gcash'){const row=document.createElement('div');row.className='row';
row.innerHTML=`<input class="person-name" placeholder="Name" value="${name}"><select class="person-wallet">
<option value="gcash">GCash</option><option value="maya">Maya</option><option value="bank">Bank</option></select>`;
row.querySelector('select').value=wallet;box.appendChild(row);}
export function readCreatorForm(){const people=[...document.querySelectorAll('#people .row')].map(r=>({
name:r.querySelector('.person-name').value.trim(),wallet:r.querySelector('.person-wallet').value})).filter(p=>p.name);
return{title:document.querySelector('#title').value.trim()||'Ambagan',totalPesos:document.querySelector('#total').value,
roundUp:document.querySelector('#roundUp').checked,people};}