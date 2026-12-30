/* ============================================================
SERVICE: QR Ph Amount Service
DOES: Copy payload with tag01=12, insert tag54 amount, recompute tag63
INPUTS: Payload + amountCentavos
OUTPUTS: New payload
DOES NOT: Decode/render images
DEPENDENCIES: parse, crc, money services
============================================================ */

import{parseTlv}from'./qrph-parse.service.js';import{crc16Ccitt}from'./qrph-crc.service.js';
import{centavosToAmountText}from'./money.service.js';
const enc=(t,v)=>t+String(v.length).padStart(2,'0')+v;
export function withAmount(payload,amountCentavos){
let fields=parseTlv(payload).filter(f=>f.tag!=='54'&&f.tag!=='63').map(f=>f.tag==='01'?{...f,value:'12'}:f);
if(!fields.some(f=>f.tag==='01'))fields.splice(1,0,{tag:'01',value:'12'});
fields.push({tag:'54',value:centavosToAmountText(amountCentavos)});fields.sort((a,b)=>a.tag.localeCompare(b.tag));
const body=fields.map(f=>enc(f.tag,f.value)).join('')+'6304';return body+crc16Ccitt(body);}