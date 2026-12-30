/* ============================================================
SERVICE: Split Service
DOES: Equal/custom/percent shares, addon/downpayment adjustment, payer include/exclude, per-person fee
INPUTS: Total, people, receiver wallet, options
OUTPUTS: People with final QR amount + total cost
DOES NOT: UI, QR, links
DEPENDENCIES: fee.service.js
============================================================ */


import { transferFeeCentavos } from './fee.service.js';

// Order of computation:
// 1) custom amount people get exactly that amount
// 2) percent people get percent of TOTAL
// 3) remaining amount split equally among the rest
// 4) adjustment added last: +addon, -downpayment
export function calculateSplit({ totalCentavos, people, receiverWallet, roundUp=false }) {
  let remaining = totalCentavos;
  const result = people.map(p => ({ ...p, shareCentavos: null }));

  result.forEach(p => {
    if (p.customCentavos != null) { p.shareCentavos = p.customCentavos; remaining -= p.shareCentavos; }
  });
  result.forEach(p => {
    if (p.shareCentavos == null && p.percent) {
      p.shareCentavos = Math.round(totalCentavos * p.percent / 100);
      remaining -= p.shareCentavos;
    }
  });
  const equalPeople = result.filter(p => p.shareCentavos == null);
  if (equalPeople.length) {
    const base = Math.floor(remaining / equalPeople.length);
    let rem = remaining - base * equalPeople.length;
    equalPeople.forEach(p => { p.shareCentavos = base + (rem-- > 0 ? 1 : 0); });
  }
  return result.map(p => {
    let share = p.shareCentavos + (p.adjustmentCentavos || 0);
    if (roundUp && share > 0) share = Math.ceil(share / 100) * 100;
    share = Math.max(0, share);
    const fee = p.isPayer ? 0 : transferFeeCentavos(p.wallet, receiverWallet);
    return { ...p, shareCentavos: share, feeCentavos: fee,
      amountCentavos: share,               // QR amount = share only, fee is charged by sender app
      totalCostCentavos: share + fee,
      paid: p.isPayer ? true : !!p.paid };
  });
}
