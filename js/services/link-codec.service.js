/* ============================================================
SERVICE: Link Codec Service
DOES: Compress split into URL hash and restore it. Replaces database.
INPUTS: Split object / hash
OUTPUTS: Encoded text / split object
DOES NOT: Calculate/render
DEPENDENCIES: CDN LZString
============================================================ */

export const encodeSplit=d=>window.LZString.compressToEncodedURIComponent(JSON.stringify(d));
export function decodeSplit(s){try{const d=JSON.parse(window.LZString.decompressFromEncodedURIComponent(s));return d&&d.v===1?d:null;}catch{return null;}}
export const splitUrl=d=>location.origin+location.pathname+'#s='+encodeSplit(d);
export function readSplitFromUrl(){const m=location.hash.match(/#s=([^&]+)/);return m?decodeSplit(m[1]):null;}