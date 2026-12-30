/* ============================================================
SERVICE: QR Image Service
DOES: Decode uploaded QR image; render new QR as SVG
INPUTS: Image file / payload + canvas element
OUTPUTS: Payload text / drawn QR, or visible error box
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
  if (!r) throw new Error('Could not read QR. Use downloaded QR from 【entity-GCash¦canonical_name=GCash】/Maya, not blurry screenshot.');
  return r.data;
}

export function renderQr(canvas, payload) {
  try {
    if (typeof window.qrcode !== 'function') {
      throw new Error('QR library not loaded. Check the qrcode-generator script tag in index.html, and that you committed it.');
    }
    if (!payload || payload.length < 50) {
      throw new Error('Payload missing or too short: ' + payload);
    }
    const qr = window.qrcode(0, 'M');
    qr.addData(payload);
    qr.make();
    const svg = qr.createSvgTag({ cellSize: 6, margin: 12, scalable: true });
    canvas.outerHTML = '<div style="width:260px;max-width:80vw">' + svg + '</div>';
  } catch (err) {
    canvas.outerHTML =
      '<div style="background:#ffe5e5;color:#900;padding:12px;border-radius:10px;font-size:14px;word-break:break-all">' +
      '<b>QR ERROR:</b> ' + err.message +
      '<br><br>Payload length: ' + (payload ? payload.length : 0) +
      '<br>Payload start: ' + (payload ? payload.slice(0, 30) : 'none') +
      '</div>';
  }
}