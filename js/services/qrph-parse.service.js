/* ============================================================
SERVICE: QR Ph Parse Service
DOES: Reads TLV fields; detects name/BIC/wallet
INPUTS: Payload text
OUTPUTS: Parsed QR info
DOES NOT: Edit amount/render QR
DEPENDENCIES: qrph-crc.service.js
============================================================ */

import{hasValidCrc}from'./qrph-crc.service.js';
export function parseTlv(text){const fields=[];let i=0;while(i+4<=text.length){const tag=text.slice(i,i+2),len=Number(text.slice(i+2,i+4));
if(!Number.isInteger(len))throw new Error('Invalid QR Ph length');fields.push({tag,value:text.slice(i+4,i+4+len)});i+=4+len;}
if(i!==text.length)throw new Error('Invalid QR Ph payload');return fields;}
export function parseQrPh(payload){if(!hasValidCrc(payload))throw new Error('QR checksum is invalid');
const fields=parseTlv(payload),get=t=>fields.find(f=>f.tag===t)?.value||'';
const template=fields.find(f=>f.tag==='27'||f.tag==='28');if(!template)throw new Error('Not a QR Ph P2P/P2M code');
const bic=parseTlv(template.value).find(f=>f.tag==='01')?.value||'';
const wallet=bic.startsWith('GXCH')?'gcash':bic.startsWith('PAPH')?'maya':'bank';
return{fields,bic,wallet,name:get('59'),city:get('60')};}