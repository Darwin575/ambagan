/* ============================================================
SERVICE: QR Ph CRC Service
DOES: CRC16-CCITT checksum for tag 63
INPUTS: Payload ending 6304
OUTPUTS: 4-char hex checksum
DOES NOT: Parse QR/amounts
DEPENDENCIES: None
============================================================ */

export function crc16Ccitt(text){let crc=0xFFFF;for(let i=0;i<text.length;i++){crc^=text.charCodeAt(i)<<8;
for(let b=0;b<8;b++){crc=(crc&0x8000)?((crc<<1)^0x1021):(crc<<1);crc&=0xFFFF;}}
return crc.toString(16).toUpperCase().padStart(4,'0');}
export const hasValidCrc=p=>p.slice(-4).toUpperCase()===crc16Ccitt(p.slice(0,-4));