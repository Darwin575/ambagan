/* ============================================================
SERVICE: Fee Service
DOES: Transfer fee based on SENDER. GCash/Maya charge 10 to
      other institutions; most banks now free (since Jul 2026)
INPUTS: Sender wallet, receiver wallet
OUTPUTS: Fee in centavos
DOES NOT: UI or split bills
DEPENDENCIES: fees.config.js
============================================================ */
import { FEE_RULES } from '../config/fees.config.js';

export function transferFeeCentavos(fromWallet, toWallet) {
  if (!fromWallet || !toWallet || fromWallet === toWallet) return 0;
  if (fromWallet === 'bank') return FEE_RULES.bankInstapayCentavos ?? 0;
  return FEE_RULES.instapayFlatCentavos; // 【entity-gcash¦canonical_name=GCash】 / maya sender
}

export function cashOutFeeCentavos(wallet, amountCentavos) {
  const percent = wallet === 'maya'
    ? FEE_RULES.mayaCashOutPercent
    : FEE_RULES.gcashCashOutPercent;
  return Math.round(amountCentavos * percent / 100);
}