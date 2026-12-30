/* ============================================================
SERVICE: Main Orchestrator
DOES: Connects UI to services; creator vs shared view; download/edit/calculator wiring
INPUTS: User actions + URL hash
OUTPUTS: Working app flow
DOES NOT: Fee formulas, CRC, TLV, CSS
DEPENDENCIES: All services/UI
============================================================ */


import { toCentavos } from './services/money.service.js';
import { calculateSplit } from './services/split.service.js';
import { decodeQrImage, renderQr, downloadQr } from './services/qr-image.service.js';
import { parseQrPh } from './services/qrph-parse.service.js';
import { withAmount } from './services/qrph-amount.service.js';
import { readSplitFromUrl, splitUrl } from './services/link-codec.service.js';
import { loadReceiver, saveReceiver } from './services/storage.service.js';
import { creatorHtml, addPersonRow, readCreatorForm } from './ui/creator.ui.js';
import { checklistHtml } from './ui/checklist.ui.js';
import { shareSplit, copyShareLink, shareReceipt } from './services/share.service.js';
import { newEditToken, createSplitApi, loadSplitApi, updateSplitApi, shortUrl, creatorUrl, paySplitApi } from './services/api.service.js';

const app = document.querySelector('#app');
let receiver = loadReceiver();

const editTokenFor = id => localStorage.getItem('ambagan.edit.' + id);
const shareUrlFor = data => data.id ? shortUrl(data.id) : splitUrl(data);

function saveToUrl(data, push = false) {
  if (data.id) {
    const token = editTokenFor(data.id);
    if (token) updateSplitApi(data.id, data, token).catch(() => {});
    if (push) history.pushState(null, '', '?s=' + data.id);
    return;
  }
  const url = '#s=' + splitUrl(data).split('#s=')[1];
  push ? history.pushState(null, '', url) : history.replaceState(null, '', url);
}

function splitFingerprint(data) {
  const s = data.qrPayload + '|' + data.title + '|' + data.people.map(p => p.name).join(',');
  let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return 'ambagan.editor.' + h.toString(36);
}
function canEditChecklist(data) {
  return data.id ? !!editTokenFor(data.id)
    : receiver?.qrPayload === data.qrPayload
      || localStorage.getItem(splitFingerprint(data)) === '1';
}

async function showChecklist(data, target = app, notice = '') {
  const canEdit = canEditChecklist(data);
  target.innerHTML = checklistHtml(data, { canEdit, isShortLink: !!data.id });
  target.querySelector('[data-creator-help]')?.addEventListener('click', () => {
    alert('To update this checklist, open your private creator link (the one with #key=) that was shown when you created the split. That unlocks editing on this phone.\n\nLost it? Create a new split, or ask payers to send receipts and track manually.');
  });
  target.querySelector('[data-unlock-edit]')?.addEventListener('click', () => {
    localStorage.setItem(splitFingerprint(data), '1');
    showChecklist(data, target, 'You can now update the checklist. Share the updated link after changes.');
  });
  if (notice) {
    const banner = target.querySelector('[data-update-banner]');
    if (banner) banner.innerHTML =
      '<div style="background:#fff3cd;border:1px solid #ffe08a;border-radius:10px;padding:12px;margin:10px 0">'
      + data.id
        ? '<b>' + notice + '</b><br><span class="muted">Saved. The same short link now shows the update, no need to reshare.</span></div>'
        : '<b>' + notice + '</b><br><span class="muted">This change only exists in the updated link. '
          + 'Tap Share to GC below and send it, otherwise the GC still has the old link.</span></div>';
  }
  for (const [i,p] of data.people.entries()) {
    if (p.isPayer) continue;
    renderQr(target.querySelector(`[data-qr="${i}"]`), withAmount(data.qrPayload, p.amountCentavos));
  }
  target.querySelectorAll('[data-paid]').forEach(box => box.onchange = () => {
    const p = data.people[Number(box.dataset.paid)];
    p.paid = box.checked;
    p.paidAt = box.checked ? Date.now() : null;
    saveToUrl(data); showChecklist(data, target, 'Checklist updated.');
  });
  target.querySelectorAll('[data-ref-save]').forEach(b => b.onclick = async () => {
    const i = Number(b.dataset.refSave);
    const p = data.people[i];
    const refNo = target.querySelector(`[data-ref-input="${i}"]`).value.trim();
    if (!canEdit && !refNo) { alert('Enter your ref no. first. It is on your GCash/Maya receipt.'); return; }
    if (!canEdit && data.id) {
      try {
        const updated = await paySplitApi(data.id, i, refNo);
        updated.id = data.id;
        return showChecklist(updated, target, 'Marked paid. Send your receipt to the GC too.');
      } catch (err) { alert(err.message); return; }
    }
    p.refNo = refNo;
    if (p.refNo && !p.paid) { p.paid = true; p.paidAt = Date.now(); }
    saveToUrl(data);
    showChecklist(data, target, p.refNo ? 'Ref saved for ' + p.name + '.' : 'Ref cleared.');
    target.querySelector('[data-update-banner]')?.scrollIntoView({ behavior: 'smooth' });
  });
  target.querySelectorAll('[data-copy-paid]').forEach(b => b.onclick = async () => {
    const i = Number(b.dataset.copyPaid);
    const p = data.people[i];
    const ref = p.refNo || target.querySelector(`[data-ref-input="${i}"]`)?.value.trim();
    const msg = '✅ ' + p.name + ' paid ₱' + (p.amountCentavos / 100).toFixed(2)
      + (ref ? ' · Ref ' + ref : '')
      + '\n' + data.title + ' checklist: ' + shareUrlFor(data);
    try {
      await navigator.clipboard.writeText(msg);
      b.textContent = 'Copied! Paste it in the GC with your receipt';
    } catch {
      prompt('Copy this message:', msg);
    }
  });
  target.querySelectorAll('[data-copy]').forEach(b => b.onclick = () =>
    navigator.clipboard.writeText((Number(b.dataset.copy)/100).toFixed(2)));
  target.querySelectorAll('[data-download]').forEach(b => b.onclick = () => {
    const p = data.people[Number(b.dataset.download)];
    downloadQr(withAmount(data.qrPayload, p.amountCentavos),
      'ambagan-' + p.name.replace(/\s+/g,'-').toLowerCase() + '.png');
  });
  target.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => {
    const i = Number(b.dataset.edit);
    const input = target.querySelector(`[data-edit-input="${i}"]`);
    const pesos = Number(input.value);
    if (!pesos || pesos <= 0) { alert('Enter a valid amount.'); return; }
    const p = data.people[i];
    p.amountCentavos = toCentavos(pesos);
    p.shareCentavos = p.amountCentavos;
    p.totalCostCentavos = p.amountCentavos + (p.feeCentavos || 0);
    data.updatedAt = Date.now(); saveToUrl(data); showChecklist(data, target);
  });
  target.querySelector('[data-new-split]').onclick = () => {
    history.pushState(null, '', location.pathname);
    showCreator(); window.scrollTo({ top: 0 });
  };
  target.querySelector('[data-edit-split]')?.addEventListener('click', () => {
    receiver = { qrPayload: data.qrPayload, name: data.receiverName, wallet: data.receiverWallet };
    saveReceiver(receiver);
    const payer = data.people.find(p => p.isPayer);
    history.pushState(null, '', location.pathname);
    showCreator({
      title: data.title,
      totalPesos: data.people.reduce((s,p) => s + p.amountCentavos, 0) / 100,
      payerName: payer?.name || 'Me',
      includePayer: !!payer,
      people: data.people.filter(p => !p.isPayer).map(p => ({
        name: p.name, wallet: p.wallet, customPesos: p.amountCentavos / 100
      })),
      note: 'Editing: amounts are pre-filled as Fixed ₱ so nothing changes. Clear a Fixed box to let that person share the remaining total equally.'
    });
    window.scrollTo({ top: 0 });
  });
  const setShareStatus = text =>
    target.querySelectorAll('[data-share-status]').forEach(el => el.textContent = text);
  target.querySelectorAll('[data-share]').forEach(b => b.onclick = async () => {
    const result = await shareSplit(data, shareUrlFor(data));
    if (result === 'copied') setShareStatus('Share not available here, message + link copied. Paste it in your GC.');
    if (result === 'shared') setShareStatus('Shared. Send the updated link again after someone pays.');
  });
  target.querySelectorAll('[data-copy-link]').forEach(b => b.onclick = async () => {
    await copyShareLink(shareUrlFor(data));
    setShareStatus('Link copied. Paste it in your Messenger GC.');
  });
}

function computeExpression(text) {
  const clean = text.replace(/%/g, '/100').replace(/[^0-9+\-*/(). ]/g, '');
  if (!clean.trim()) throw new Error('Empty');
  const value = Function('"use strict"; return (' + clean + ')')();
  if (!Number.isFinite(value)) throw new Error('Invalid');
  return value;
}

function showCreator(prefill = null) {
  app.innerHTML = creatorHtml(receiver, prefill || {});
  const box = document.querySelector('#people');
  if (prefill?.people?.length) {
    prefill.people.forEach(p => addPersonRow(box, p.name, p.wallet, p));
  } else {
    addPersonRow(box, 'Ana'); addPersonRow(box, 'Ben');
  }
  document.querySelector('#addPerson').onclick = () => addPersonRow(box);
  document.querySelector('#calcBtn').onclick = () => {
    const out = document.querySelector('#calcResult');
    try {
      const v = computeExpression(document.querySelector('#calcInput').value);
      out.textContent = '= ₱' + v.toLocaleString('en-PH', {maximumFractionDigits:2});
    } catch { out.textContent = 'Invalid expression'; }
  };
  document.querySelector('#qrFile').onchange = async e => {
    try {
      const payload = await decodeQrImage(e.target.files[0]);
      const parsed = parseQrPh(payload);
      receiver = { qrPayload: payload, name: parsed.name, wallet: parsed.wallet };
      saveReceiver(receiver); showCreator();
    } catch (err) { document.querySelector('#message').textContent = err.message; }
  };
  document.querySelector('#create').onclick = async () => {
    const form = readCreatorForm(), msg = document.querySelector('#message');
    if (!receiver) return msg.textContent = 'Upload your GCash/Maya QR first.';
    if (!form.people.length || !Number(form.totalPesos))
      return msg.textContent = 'Enter total and at least one person.';
    const percentSum = form.people.reduce((s,p) => s + (p.percent || 0), 0);
    if (percentSum > 100) return msg.textContent = 'Percent total is over 100%.';

    let peopleInput = form.people.map(p => ({
      name: p.name, wallet: p.wallet, percent: p.percent,
      customCentavos: p.customPesos == null ? null : toCentavos(p.customPesos),
      adjustmentCentavos: toCentavos(p.adjustmentPesos)
    }));
    if (form.includePayer) {
      peopleInput = [{ name: form.payerName, wallet: receiver.wallet,
        percent: null, customCentavos: null, adjustmentCentavos: 0, isPayer: true },
        ...peopleInput];
    }
    const people = calculateSplit({
      totalCentavos: toCentavos(form.totalPesos),
      people: peopleInput, receiverWallet: receiver.wallet, roundUp: form.roundUp
    });
    const data = { v:1, title: form.title, receiverName: receiver.name,
      receiverWallet: receiver.wallet, qrPayload: receiver.qrPayload,
      people, updatedAt: Date.now() };
    let creatorLink = '';
    try {
      const token = newEditToken();
      data.id = await createSplitApi(data, token);
      localStorage.setItem('ambagan.edit.' + data.id, token);
      creatorLink = creatorUrl(data.id, token);
    } catch { delete data.id; } // API down / limit hit: fall back to long link
    saveToUrl(data, true);
    await showChecklist(data, document.querySelector('#result'));
    await navigator.clipboard.writeText(shareUrlFor(data));
    msg.innerHTML = data.id
      ? 'Created. Short link copied, share it to your GC.<br>'
        + 'Bookmark your private creator link (do not share):<br>'
        + '<a href="' + creatorLink + '">' + creatorLink + '</a>'
      : 'Created in long-link mode. Tap Share to GC below.';
    document.querySelector('#result').scrollIntoView({ behavior: 'smooth' });
  };
}

async function route() {
  const id = new URLSearchParams(location.search).get('s');
  if (id) {
    const key = location.hash.match(/#key=([a-f0-9]+)/)?.[1];
    if (key) {
      localStorage.setItem('ambagan.edit.' + id, key);
      history.replaceState(null, '', '?s=' + id);
    }
    try {
      const data = await loadSplitApi(id);
      data.id = id;
      return showChecklist(data);
    } catch {
      app.innerHTML = '<section class="card"><h2>Link not found</h2>'
        + '<p class="muted">This ambagan may have expired (30 days) or the link is wrong.</p>'
        + '<button onclick="location.href=location.pathname">+ New ambagan</button></section>';
      return;
    }
  }
  const shared = readSplitFromUrl();
  shared ? showChecklist(shared) : showCreator();
}
window.addEventListener('popstate', route);
route();
