/* ============================================================
SERVICE: Fee Configuration
DOES: All fee numbers in ONE place. Edit only this when fees change.
INPUTS: None
OUTPUTS: FEE_RULES
DOES NOT: Calculate anything
DEPENDENCIES: None
============================================================ */

export const FEE_RULES={
                        version:'2026-12',
                        instapayFlatCentavos:1000,
                        gcashCashOutPercent:2,
                        mayaCashOutPercent:1.5,
                        cashInFreeMonthlyCentavos:800000,
                        cashInPercentOver:2, 
                        bankInstapayCentavos: 0
                       };
// most banks free since Jul 2026