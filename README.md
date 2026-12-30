# Ambagan — GCash / Maya / Bank Split Calculator with QR

Split a bill, generate a personal QR Ph code per person with the amount
already filled in, and track who has paid — all from one shareable link.
No account, no server, no database.

**Live demo:** https://ambagan.pages.dev/

## Why this exists

Group chats in the Philippines run on ambagan, but the usual flow is messy:
someone computes shares in a calculator, sends their GCash QR image, and
everyone manually types the amount (and sometimes types it wrong, or forgets
the ₱10 cross-wallet fee). Then someone has to ask "bayad na ba si Ana?"

Ambagan fixes that:

1. The bill payer uploads their GCash / Maya / bank QR once.
2. They enter the total and the people.
3. The app generates **one QR per person with their exact amount pre-filled**.
4. One link is shared to the group chat. It contains the split and a
   **paid / not yet paid checklist**.
5. Each person downloads their QR, scans it in GCash / Maya / their bank app,
   checks the name, and confirms. No amount typing.

## Features

- **Per-person QR Ph codes** with fixed amount (tag 54 injected, CRC recomputed)
- **Fee-aware**: GCash/Maya senders to another institution are warned about
  the ₱10 InstaPay fee; most bank senders are now free
- **Flexible splitting**
  - Equal split for 1 to many people, add/remove person
  - Include or exclude the bill payer in the division
  - A person can pay a **percentage** (e.g. 20%)
  - A person can pay a **fixed amount**
  - **Addon / downpayment adjustment** per person (+150, -300)
  - Round up to whole peso
  - Edit a person's amount after creating the split
- **Download QR as PNG** or copy the amount
- **Paid checklist** with progress bar, stored inside the link itself
- **Simple calculator** for quick expressions like `2847/3` or `500*20%`
- **Mobile-first**, built and maintained entirely from a phone

## How it works (no backend)

```text
Creator phone                          Group chat
-------------                          ----------
Upload QR image
  -> decode payload text (jsQR)
  -> parse QR Ph TLV fields
  -> detect wallet from BIC (GXCH=GCash, PAPH=Maya, others=bank)
Enter total + people
  -> split service computes shares + fees
  -> split data compressed into URL hash (lz-string)
  -> share link ---------------------> Open link
                                          -> decode split from URL
                                          -> generate each person's QR
                                             (inject amount, recompute CRC)
                                          -> download QR, pay in app
                                          -> tick "paid", copy updated link
```

The URL is the database. Nothing is uploaded to a server. The creator's QR
payload is saved only in their own browser (localStorage).

## Privacy and safety

- Your QR image never leaves your phone; only the payload text is extracted.
- The share link contains your receiving QR data and name, the same as
  sharing your QR image. **Send it only to people you trust.**
- Always check the receiver name on the GCash/Maya/bank confirmation screen
  before confirming payment.
- Never commit a real QR payload, account number, or phone number to this repo.

## Fees (hardcoded, last checked December 2026)

There is no public GCash/Maya API for fees, so fee values live in one file:
`js/config/fees.config.js`. Update that file when fees change.

| Sender | Same app | Other wallet/bank |
| --- | --- | --- |
| GCash | Free | ₱10 InstaPay |
| Maya | Free | ₱10 InstaPay |
| Most banks | Free | Free since July 2026 |

The fee is charged by the sender's app on top of the QR amount, so the QR
amount is the share only. The checklist shows the expected total deduction.

Fee rules can change. The confirmation screen in your payment app is the
final source of truth.

## Project structure

Every file has one job and starts with a header:
`SERVICE / DOES / INPUTS / OUTPUTS / DOES NOT / DEPENDENCIES`.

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

Rule of the codebase: **UI files never calculate. Service files never touch
the screen. `main.js` only connects them.**

Libraries are loaded from CDN, no build step:
[jsQR](https://github.com/cozmo/jsQR) for decoding,
[qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) for
rendering, and [lz-string](https://github.com/pieroxy/lz-string) for link
compression.

## Run / deploy

This is a static site. Any static host works.

### Cloudflare Pages (recommended)

1. Push this repo to GitHub.
2. Cloudflare dashboard -> Workers & Pages -> Create -> Pages ->
   Connect to Git -> select the repo.
3. Framework preset: **None**. Build command: **empty**.
   Build output directory: **/** (root).
4. Deploy. You get a `*.pages.dev` URL. Every commit auto-deploys.

Cloudflare Pages free plan is enough: unlimited static bandwidth/requests,
500 builds/month, private GitHub repo supported, no credit card required.

### GitHub Pages (also works)

Settings -> Pages -> Deploy from a branch -> `main` / root.
Note: on GitHub Free the repo must be public for Pages.

`index.html` must be at the repo root, not inside a subfolder.

## Testing status

- [x] GCash QR upload, name/wallet detection
- [x] Generated QR scanned in GCash: name + amount pre-filled
- [x] Generated QR scanned in BDO Pay: name + amount pre-filled, ₱0 fee
- [ ] Maya scanning generated QR (fee display) — needs a Maya tester
- [ ] Maya QR uploaded as receiver

Test QR changes with ₱1 first.

## Limitations

- Checklist state lives in the link. If two people tick "paid" on different
  copies of the link, the copies diverge. The latest copied link wins.
- "Bank" is treated as one category; a bank that still charges InstaPay
  fees will differ from the estimate.
- Amounts are only as correct as the total and options entered.

## Roadmap

- Per-bank fee selection (BPI, BDO, GoTyme, etc.)
- Cash-in / cash-out fee calculator pages
- GCash-to-Maya and Maya-to-GCash fee pages for search
- Share via Messenger/Viber-friendly preview text

## Disclaimer

Unofficial tool, not affiliated with GCash, Maya, BDO, or BancNet.
QR Ph is the national QR standard supervised by the Bangko Sentral ng
Pilipinas. Always verify the receiver name and amount in your payment app
before confirming.
