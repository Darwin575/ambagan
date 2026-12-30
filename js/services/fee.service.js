/* ============================================================
SERVICE: Fee Service
DOES: Transfer/cash-out fee calculation
INPUTS: Wallets + centavos
OUTPUTS: Fee centavos
DOES NOT: UI or split bills
DEPENDENCIES: fees.config.js
============================================================ */

import{FEE_RULES}from'../config/fees.config.js';
export function transferFeeCentavos(from,to){return(!from||!to||from===to)?0:FEE_RULES.instapayFlatCentavos;}
export function cashOutFeeCentavos(wallet,amount){const p=wallet==='maya'?FEE_RULES.mayaCashOutPercent:FEE_RULES.gcashCashOutPercent;return Math.round(amount*p/100);}