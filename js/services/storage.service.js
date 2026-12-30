/* ============================================================
SERVICE: Storage Service
DOES: Save creator QR on this phone only
INPUTS: Receiver object
OUTPUTS: Saved receiver
DOES NOT: Send data to server
DEPENDENCIES: localStorage
============================================================ */

const KEY='ambagan.receiver.v1';
export const saveReceiver=r=>localStorage.setItem(KEY,JSON.stringify(r));
export const loadReceiver=()=>{try{return JSON.parse(localStorage.getItem(KEY));}catch{return null;}};