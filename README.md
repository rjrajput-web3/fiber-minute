# FiberMinute — pay per minute for doubt solving

**Stuck on one doubt? Pay a tutor by the minute, not by the month.**

FiberMinute lets a student open a Fiber Network payment channel (Nervos CKB)
with a tutor and pay only for the minutes actually used. Micropayments tick
every 10 seconds (0.1 minute). Pause or stop anytime — unused channel balance
stays with the student, and the tutor earns per minute, instantly.

Built for the Fiber Network product hackathon ("Show me the use case",
$20K pool, closes Fri 18 Dec 2026 23:59 UTC):
https://talk.nervos.org/t/show-me-the-use-case-fiber-network-product-hackathon-announcement/11371

## What it is

- **Audience:** Indian students (Class 9–12, JEE/NEET, college) who cannot
  afford monthly coaching subscriptions, and freelance tutors who wait weeks
  for platform payouts.
- **Product:** pick a tutor → choose 10/20/30 minutes to lock (500 CKB minimum channel) → open a Fiber channel
  → start the session → a micropayment of `rate / 6` CKB ticks to the tutor
  every 10 seconds → pause/end anytime → ask your doubt in chat → receipt shows billed minutes, total
  paid, and savings vs a fixed 1-hour booking.
- **Why Fiber:** a 10-second slice of tutoring is worth a fraction of a rupee.
  Card/UPI gateways have fixed fees and minimums, and settling every tick
  on-chain is too slow and costly. A Fiber channel needs one on-chain
  transaction to open, thousands of instant near-zero-fee micropayments
  inside, and one settlement to close. That is exactly this product.

## How Fiber is used

`fiber-adapter.js` is a real JSON-RPC client for a Fiber node (`fnn`),
following the RPC surface documented at https://www.fiber.world/docs :

| Method | Use in FiberMinute |
|---|---|
| `node_info` | Settings panel "Test node_info" — real probe of the entered RPC URL |
| `open_channel` | Lock student funds into a channel with the tutor's node |
| `new_invoice` | Tutor creates an invoice for each 10-second tick |
| `send_payment` | Student pays the tick invoice inside the channel |
| `list_channels` | Inspect channel state/balances |
| `shutdown_channel` | Cooperatively close and settle the final split on CKB |

Amounts are converted CKB → shannons (1 CKB = 100,000,000 shannons) and
hex-encoded as the fnn RPC expects. The JS SDK route for a production wallet
flow is `@ckb-ccc/fiber`, which connects to a Fiber node RPC.

## Simulated vs real (honest disclosure)

- **Simulated (demo mode, default):** tutor catalogue, channel opening steps,
  the 10-second payment ticks, payment-log ids, balance bar and receipt are
  simulated locally in the browser. The UI says so in a visible banner:
  *"Demo mode: channel payments simulated locally. Connect a Fiber testnet
  node RPC to settle real testnet payments."* No real money moves.
- **Real:** the RPC settings field makes a genuine `node_info` JSON-RPC POST
  to whatever URL you enter and shows the node's actual response or the real
  error. `fiber-adapter.js` contains the real calls for the full flow above.
- **Not yet built:** because there is no shared public Fiber LSP/testnet node
  for a hosted page to settle against, the hosted demo cannot settle real
  payments for arbitrary visitors. Real settlement requires the student/tutor
  to run (or connect to) a Fiber testnet node — see below. The video demo
  shows the full product flow in demo mode plus the RPC connection path.

## Run it

Static site, no build step:

```bash
cd fiber-minute
python3 -m http.server 8000
# open http://localhost:8000
```

Deploy: drop the folder on Vercel (or any static host) as-is —
`index.html`, `fiber-adapter.js`, `favicon.svg`. No environment variables,
no secrets, no personal data.

## Connect a Fiber testnet node

1. Install/run a Fiber node (`fnn`) per https://www.fiber.world/docs and
   configure it for CKB testnet. RPC typically listens on
   `http://127.0.0.1:8227`.
2. Fund the node from the free CKB testnet faucet (linked from the Fiber
   docs / CKB testnet faucet) — testnet CKB has no monetary value.
3. Open FiberMinute, paste the RPC URL into the settings field, and click
   **Test node_info**. A real node returns its pubkey, version and channel
   counts; anything else shows the actual error.
4. Note: a hosted HTTPS page calling `http://127.0.0.1` may be blocked by
   browser mixed-content/CORS rules — run the page locally (above) or expose
   the node RPC over HTTPS with CORS enabled for the demo origin.

## Submission checklist (mapped to hackathon deliverables)

- [x] Hosted interface — static site, deployable to Vercel as-is
- [ ] Video demo — record the flow: pick tutor → open channel → ticks →
      pause → end → receipt → RPC settings (script in `SUBMISSION.md`)
- [x] Functional demo — full session flow works end-to-end in demo mode
- [x] Mocked parts disclosed — banner in UI + "Simulated vs real" above
- [x] Fiber integration — real RPC adapter (`fiber-adapter.js`), testnet path
- [x] Product story — problem, audience, pricing, GTM, roadmap on the page
- [x] `SUBMISSION.md` — summary, market/PMF/acquisition, technical breakdown,
      roadmap/GTM, AI-allowance note, solo team
- [ ] Submit before Fri 18 Dec 2026 23:59 UTC via the official channel

## Files

- `index.html` — the whole app (hero, live demo, market, roadmap)
- `fiber-adapter.js` — Fiber node JSON-RPC client
- `favicon.svg` — custom logo/favicon
- `README.md` — this file
- `SUBMISSION.md` — hackathon submission draft
