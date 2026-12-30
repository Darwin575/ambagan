/* ============================================================
SERVICE: Share Service
DOES: Build GC-ready message; native share sheet (Messenger etc.) with copy fallback
INPUTS: Split data + share URL
OUTPUTS: 'shared' | 'copied' | 'cancelled'
DOES NOT: Render UI, calculate split, encode link
DEPENDENCIES: money.service.js, Web Share API, Clipboard API
============================================================ */

import { formatPeso } from './money.service.js';

export function shareMessage(data) {
  const lines = data.people.filter(p => !p.isPayer)
    .map(p => `${p.paid ? '✅' : '⬜'} ${p.name} — ${formatPeso(p.amountCentavos)}`);
  return `Ambagan: ${data.title}\nPay to: ${data.receiverName} (${data.receiverWallet})\n`
    + lines.join('\n')
    + `\n\nOpen the link, download your QR, scan in GCash/Maya. Amount is pre-filled.`;
}

export async function shareSplit(data, url) {
  const text = shareMessage(data);
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Ambagan: ' + data.title, text, url });
      return 'shared';
    } catch (err) {
      if (err.name === 'AbortError') return 'cancelled';
      // fall through to copy
    }
  }
  await navigator.clipboard.writeText(text + '\n' + url);
  return 'copied';
}

export async function copyShareLink(url) {
  await navigator.clipboard.writeText(url);
  return 'copied';
}
