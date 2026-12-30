/* ============================================================
SERVICE: Split Service
DOES: Equal split, centavo remainder, rounding, per-person fee
INPUTS: Total, people, receiver wallet, options
OUTPUTS: People with final amounts
DOES NOT: UI, QR, links
DEPENDENCIES: fee.service.js
============================================================ */

import{transferFeeCentavos}from'./fee.service.js';
export function calculateSplit({totalCentavos,people,receiverWallet,roundUp=false,feeCoveredBy='sender'}){
 const base=Math.floor(totalCentavos/people.length);let rem=totalCentavos-base*people.length;
 return people.map(person=>{let share=base+(rem-->0?1:0);if(roundUp)share=Math.ceil(share/100)*100;
 const fee=transferFeeCentavos(person.wallet,receiverWallet);
 return{...person,shareCentavos:share,feeCentavos:fee,amountCentavos:feeCoveredBy==='sender'?share+fee:share,paid:!!person.paid};});}