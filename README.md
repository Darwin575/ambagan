# Ambagan — GCash / Maya / Bank Split Calculator with QR

**Live demo: https://ambagan.pages.dev**

Split a bill, generate a personal QR Ph code per person with the amount
already filled in, and track who has paid — all from one shareable link.
No account, no install. Short links, payer self-reporting, and a live checklist (v2).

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

## What's new in v2

V1 stored the whole split inside a long URL. That worked, but every
paid update created a new link that had to be reshared to the group
chat. V2 fixes the workflow:

- **Short links.** Splits are saved to Cloudflare D1 (SQLite) through
  Pages Functions, so the shared link is short: `?s=abc123`.
- **Live checklist.** Everyone opens the same link and sees the
  latest paid status. No resharing updated links.
- **Payer self-reporting.** It is the payer's obligation to enter
  their reference number and tap **I paid**, then send their receipt
  to the group chat. The bill payer only verifies.
- **Copy paid message.** One tap copies a ready-to-paste GC message
  with name, amount, ref no., and the checklist link, to send as the
  caption of the receipt screenshot.
- **Private creator link.** The bill payer gets a separate link with
  a secret key (`#key=...`) for editing amounts, unchecking, or
  fixing mistakes. Opening it once unlocks editing on that phone.
- **Limited payer endpoint.** `POST /api/splits/:id/pay` lets a payer
  change only their own paid status and ref no. Amounts, names, and
  other people cannot be touched without the creator key.
- **Auto-expiry.** Splits are deleted after 30 days.
- **Graceful fallback.** If the API is unreachable, the app falls
  back to the v1 long-link mode, so a split can always be created.

### V2 flow

```text
Bill payer: create split -> share short link to GC -> keep creator link
Payer:      scan QR -> pay -> enter ref no. -> tap I paid
            -> copy paid message -> send receipt + caption to GC
Bill payer: glance at receipts; checklist is already updated
```

## Tech stack

- Vanilla JavaScript (ES modules), HTML, CSS — no framework, no build step
- [jsQR](https://github.com/cozmo/jsQR) — decode uploaded QR images
- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) — render QR codes
- [lz-string](https://github.com/pieroxy/lz-string) — compress split data into the URL
- Cloudflare Pages + Pages Functions (API) + D1 (SQLite, Asia Pacific)
- GitHub for version control; every commit to `main` auto-deploys

## Engineering highlights

- **URL as database (v1), D1 as database (v2).** V1 compressed the
  entire split into the link hash. V2 stores it in D1 for short links
  and live updates, and keeps the URL mode as an offline fallback.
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
js/services/api.service.js        Talk to the short-link API
functions/api/splits.js           Create split, returns id + creator key
functions/api/splits/[id].js      Read split; update with creator key
functions/api/splits/[id]/pay.js  Payer marks self paid with ref no.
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
- [ ] Payer flow in Messenger browser: ref entry, I paid, copy message

## Deployment

Static site, no build step. Deployed on Cloudflare Pages from this
repo; every commit to `main` auto-deploys to https://ambagan.pages.dev
<!-- Pages creation is hidden in the dashboard; direct link:
https://dash.cloudflare.com/?to=/:account/pages/new/provider/github -->

## Limitations and roadmap

- Anyone with the short link can view the split and mark a person
  paid with a ref no.; receipts in the GC are the real proof, and
  only the creator link can undo or edit.
- Splits expire after 30 days.
- Roadmap: receipt upload with thumbnail on the card (Cloudflare R2),
  per-bank fee selection, cash-in/cash-out fee calculator pages.

## Safety

The share link contains the receiver's QR data and name, the same as
sharing a QR image. Send it only to people you trust, and always check
the receiver name in your payment app before confirming.

Unofficial tool, not affiliated with GCash, Maya, BDO, or BancNet.
QR Ph is the national QR standard supervised by the Bangko Sentral ng
Pilipinas.

## Author

Built by Darwin — https://github.com/Darwin575
