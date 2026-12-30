/* ============================================================
SERVICE: QR Image Service
DOES: Decode uploaded QR image; render new QR as SVG
INPUTS: Image file / payload + canvas element
OUTPUTS: Payload text / drawn QR
DOES NOT: Fees/splits/business rules
DEPENDENCIES: CDN jsQR, qrcode-generator
============================================================ */

export async function decodeQrImage(file) {
  const bmp = await createImageBitmap(file);
  const c = document.createElement('canvas');
  c.width = bmp.width;
  c.height = bmp.height;
  const ctx = c.getContext('2d');
  ctx.drawImage(bmp, 0, 0);
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const r = window.jsQR(img.data, img.width, img.height);
  if (!r) throw new Error('Could not read QR. Use downloaded QR from GCash/Maya, not blurry screenshot.');
  return r.data;
}

export function renderQr(canvas, payload) {
  const qr = window.qrcode(0, 'M'); // 0 = auto size, M = medium error correction
  qr.addData(payload);
  qr.make();
  const svg = qr.createSvgTag({ cellSize: 6, margin: 12, scalable: true });
  canvas.outerHTML = '<div style="width:260px;max-width:80vw">' + svg + '</div>';
}