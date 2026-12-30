/* ============================================================
SERVICE: Link Codec Service
DOES: Compress split into SHORT URL hash and restore it. Replaces database.
INPUTS: Split object / hash
OUTPUTS: Encoded text / split object (v2 compact, v1 links still readable)
DOES NOT: Calculate/render
DEPENDENCIES: CDN LZString, fee.service.js, qrph-parse.service.js
============================================================ */

import { transferFeeCentavos } from './fee.service.js';
import { parseQrPh } from './qrph-parse.service.js';

// v2 stores only what cannot be derived:
// [2, title, qrPayload, [[name, amountCentavos, walletCode, flags], ...]]
// walletCode: g=gcash m=maya b=bank | flags: 1=paid 2=bill payer
// Receiver name/wallet are re-parsed from the QR payload.
// Fee/total are recomputed. No timestamps, no repeated JSON keys.
const WALLET_CODE = { gcash: 'g', maya: 'm', bank: 'b' };
const CODE_WALLET = { g: 'gcash', m: 'maya', b: 'bank' };

function compact(d) {
  return [2, d.title || 'Ambagan', d.qrPayload, d.people.map(p => [
    p.name,
    p.amountCentavos,
    WALLET_CODE[p.wallet] || 'b',
    (p.paid ? 1 : 0) | (p.isPayer ? 2 : 0)
  ])];
}

function expand(a) {
  const [, title, qrPayload, people] = a;
  const receiver = parseQrPh(qrPayload);
  return {
    v: 2, title, qrPayload,
    receiverName: receiver.name, receiverWallet: receiver.wallet,
    people: people.map(([name, amountCentavos, code, flags]) => {
      const wallet = CODE_WALLET[code] || 'bank';
      const isPayer = !!(flags & 2);
      const feeCentavos = isPayer ? 0 : transferFeeCentavos(wallet, receiver.wallet);
      return { name, wallet, isPayer, paid: !!(flags & 1),
        amountCentavos, shareCentavos: amountCentavos,
        feeCentavos, totalCostCentavos: amountCentavos + feeCentavos };
    })
  };
}

export const encodeSplit = d =>
  window.LZString.compressToEncodedURIComponent(JSON.stringify(compact(d)));

export function decodeSplit(s) {
  try {
    const d = JSON.parse(window.LZString.decompressFromEncodedURIComponent(s));
    if (Array.isArray(d) && d[0] === 2) return expand(d);
    return d && d.v === 1 ? d : null; // old long links still work
  } catch { return null; }
}

export const splitUrl = d => location.origin + location.pathname + '#s=' + encodeSplit(d);
export function readSplitFromUrl() {
  const m = location.hash.match(/#s=([^&]+)/);
  return m ? decodeSplit(m[1]) : null;
}
