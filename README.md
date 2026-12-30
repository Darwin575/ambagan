# Ambagan — GCash / Maya / Bank Split Calculator with QR

**Live demo: https://ambagan.pages.dev**

Split a bill, generate a personal QR Ph code per person with the amount
already filled in, and track who has paid — all from one shareable link.
No account, no install, no server, no database.

<!-- Add screenshots here: create split screen, checklist with QR -->
<!-- ![Create split](docs/screenshot-create.png) -->
<!-- ![Checklist](docs/screenshot-checklist.png) -->

## The problem

Group chats in the Philippines run on ambagan, but the flow is messy:
someone computes shares in a calculator, sends their GCash QR image, and
everyone manually types the amount. Amounts get typed wrong, the ₱10
cross-wallet fee gets forgotten, and someone always has to ask
"bayad na ba si Ana?"

## The solution

1. The bill payer uploads their GCash / Maya / bank QR once.
2. They enter the total and the people.
3. The app generates **one QR per person with their exact amount pre-filled**.
4. One link is shared to the group chat, containing the split and a
   **paid / not yet paid checklist**.
5. Each person downloads their QR, scans it in their payment app,
   checks the name, and confirms. No amount typing.

## Features

- Per-person QR Ph codes with fixed amount
- Fee-aware: warns GCash/Maya senders about the ₱10 InstaPay fee;
  most bank senders are now free
- Flexible splitting: equal, percentage (e.g. 20%), fixed amount,
  addon/downpayment adjustment, include/exclude the bill payer,
  round up, edit amount after creating
- Download QR as PNG, copy amount, paid checklist with progress
- Simple calculator for expressions like `2847/3` or `500*20%`
- Mobile-first UI

## Tech stack

- Vanilla JavaScript (ES modules), HTML, CSS — no framework, no build step
- [jsQR](https://github.com/cozmo/jsQR) — decode uploaded QR images
- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) — render QR codes
- [lz-string](https://github.com/pieroxy/lz-string) — compress split data into the URL
- GitHub for version control, Cloudflare Pages for hosting

## Engineering highlights

- **URL as database.** The entire split state (people, amounts, paid
  status) is compressed into the link hash. Zero backend cost, works
  in any group chat, nothing to maintain or secure server-side.
- **QR Ph payload engineering.** Parses EMVCo TLV fields, detects the
  wallet from the issuer BIC (GCash/Maya/bank), injects a fixed amount
  (tag 54), switches to dynamic QR (tag 01), and recomputes the
  CRC16-CCITT checksum (tag 63).
- **Money handled in centavos** everywhere to avoid floating-point errors.
- **Single-responsibility modules.** UI files never calculate, service
  files never touch the DOM, `main.js` only orchestrates. Every file
  documents its service, inputs, outputs, and non-responsibilities.
- **Privacy by design.** The QR image is decoded on-device and never
  uploaded; only the payload text is kept, in the creator's own browser.
- **Built and deployed entirely from a mobile phone** — editing via
  github.dev, testing in GCash and BDO Pay, hosting on Cloudflare Pages.

## Project structure

```text
index.html                        App shell, loads CSS/JS/libraries
css/app.css                       Mobile layout and design
js/main.js                        Orchestrator: connects UI to services
js/config/fees.config.js          All fee numbers in one place
js/services/money.service.js      Pesos <-> centavos, formatting
js/services/fee.service.js        Transfer/cash-out fee calculation
js/services/split.service.js      Equal/%/fixed/adjustment split math
js/services/qrph-crc.service.js   QR Ph CRC16 checksum
js/services/qrph-parse.service.js Parse QR Ph TLV, detect wallet/name
js/services/qrph-amount.service.js Inject fixed amount into QR payload
js/services/qr-image.service.js   Decode QR image, render/download QR
js/services/link-codec.service.js Compress split into URL and back
js/services/storage.service.js    Save creator QR in localStorage
js/ui/creator.ui.js               Create-split form and calculator
js/ui/checklist.ui.js             Person cards, QR, paid checklist
```

## Fees

There is no public GCash/Maya fee API, so fee values are maintained in
`js/config/fees.config.js` (last checked December 2026): GCash/Maya
senders pay ₱10 InstaPay to other institutions; most banks are now
free. The fee is charged by the sender's app on top of the QR amount,
so the QR amount is the share only and the checklist shows the
expected total deduction.

## Testing status

- [x] GCash QR upload, name/wallet detection
- [x] Generated QR scanned in GCash: name + amount pre-filled
- [x] Generated QR scanned in BDO Pay: name + amount pre-filled, ₱0 fee
- [ ] Maya scanning generated QR — needs a Maya tester
- [ ] Maya QR uploaded as receiver

## Deployment

Static site, no build step. Deployed on Cloudflare Pages from this
repo; every commit to `main` auto-deploys to https://ambagan.pages.dev
<!-- Pages creation is hidden in the dashboard; direct link:
https://dash.cloudflare.com/?to=/:account/pages/new/provider/github -->

## Limitations and roadmap

- Checklist state lives in the link; the latest copied link wins.
- Roadmap: per-bank fee selection, cash-in/cash-out fee calculator
  pages, GCash-to-Maya fee page.

## Safety

The share link contains the receiver's QR data and name, the same as
sharing a QR image. Send it only to people you trust, and always check
the receiver name in your payment app before confirming.

Unofficial tool, not affiliated with GCash, Maya, BDO, or BancNet.
QR Ph is the national QR standard supervised by the Bangko Sentral ng
Pilipinas.

## Author

Built by Darwin — https://github.com/Darwin575
