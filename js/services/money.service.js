/* ============================================================
SERVICE: Money Service
DOES: Pesos <-> centavos and formatting; prevents decimal errors
INPUTS: Pesos or centavos
OUTPUTS: Centavos or PHP text
DOES NOT: Know wallets/splits/QR
DEPENDENCIES: None
============================================================ */

export const toCentavos=p=>Math.round(Number(p||0)*100);
export const formatPeso=c=>'₱'+(c/100).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
export const centavosToAmountText=c=>(c/100).toFixed(2);