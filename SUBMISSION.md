# FiberMinute — Hackathon Submission Draft

Fiber Network product hackathon ($20K pool, closes Fri 18 Dec 2026 23:59 UTC)
Official announcement: https://talk.nervos.org/t/show-me-the-use-case-fiber-network-product-hackathon-announcement/11371

## Project summary

**FiberMinute: pay-per-minute doubt solving for students.**

Stuck on one doubt at 11 pm before an exam? Pick a tutor, open a Fiber
payment channel, and pay only for the minutes you use. Micropayments tick to
the tutor every 10 seconds (0.1 minute). Pause or stop anytime — unused
balance stays yours. No ₹499/month subscription for a 7-minute question.

The demo is a hosted single-page app: tutor cards with per-minute CKB rates,
channel-opening flow, live session timer, 10-second micropayment ticks with a
payment log, a channel balance bar shifting student → tutor, pause/end, and a
doubt chat, and a receipt showing billed minutes, total paid, and unused balance returned vs a fixed 1-hour
booking.

## Audience, market, PMF, acquisition

- **Problem:** Coaching subscriptions cost ₹500–₹2,000/month and most students
  use a fraction. A single urgent doubt has no affordable product. Tutors on
  marketplaces face high commissions and payout cycles measured in weeks.
- **Audience:** Indian students in Class 9–12, JEE/NEET aspirants and college
  students; freelance tutors who want instant per-minute earnings.
- **Why now / PMF signal:** Per-minute pricing is already proven in adjacent
  Indian markets (astrology calls, therapy, legal advice) where users happily
  pay by the minute for live expertise. Education is the largest such market
  and still subscription-only, because the payment rail for a ₹2 tick did not
  exist. Fiber channels are that rail.
- **Pricing:** Tutors set per-minute rates (demo: 12–25 CKB/min by subject).
  A 10-minute doubt costs a sixth of a fixed 1-hour booking. Platform margin
  comes from channel settlement/routing, never a subscription.
- **Acquisition:** Free first 2 minutes per student (channels make trials
  nearly free); tutor-shared per-minute links on WhatsApp/YouTube; exam-season
  doubt rooms during board/JEE/NEET weeks; campus ambassador tutors in
  tier-2/3 cities where coaching supply is scarcest.

## Technical breakdown

- **Frontend:** Static HTML/CSS/JS, no build step, deployable to Vercel as-is.
  Mobile-responsive, custom SVG logo/favicon, no personal data, no secrets.
- **Fiber integration:** `fiber-adapter.js` is a real JSON-RPC client for a
  Fiber node (`fnn`, https://www.fiber.world/docs): `node_info`,
  `list_channels`, `open_channel`, `new_invoice`, `send_payment`,
  `shutdown_channel`, with correct CKB → shannon hex conversion. The settings
  panel performs a genuine `node_info` call to a user-supplied RPC URL and
  shows the real response or error. Production wallet flow would use the
  `@ckb-ccc/fiber` JS SDK against a Fiber node RPC.
- **Why Fiber specifically:** one on-chain transaction opens the channel;
  thousands of instant, near-zero-fee 10-second micropayments flow inside it;
  one settlement closes it. Cards/UPI minimums and per-tick on-chain fees
  both make pay-per-10-seconds impossible — Fiber makes it trivial.
- **Simulated vs real (disclosed):** In the hosted demo, tutor catalogue,
  channel opening, ticks, payment ids, balances and receipt are simulated
  locally, labelled in a visible banner ("Demo mode: channel payments
  simulated locally. Connect a Fiber testnet node RPC to settle real testnet
  payments"). There is no shared public Fiber LSP for a hosted page to settle
  against, so real settlement needs a user-run testnet node (free faucet
  funds); the adapter and settings panel implement that real path. The video
  demo shows the full flow and this disclosure.

## Roadmap / GTM

1. **Now (hackathon):** working hosted demo + video + real RPC adapter.
2. **Next:** real testnet sessions — tutor node or LSP, student wallet opens
   a channel via `@ckb-ccc/fiber`, each tick settles as a real invoice.
3. **Then:** built-in video + whiteboard, tutor discovery/ratings, rupee
   on-ramp so students never see crypto plumbing.
4. **Later:** the same per-minute channel engine for language, music, fitness
   and mentorship — every live 1:1 minute.

GTM starts tutor-led (each tutor markets their own per-minute link), with
free-trial minutes and exam-season doubt rooms as the wedge.

## Video demo script (60–90s)

1. Hero line: "Pay a tutor by the minute, not by the month." (5s)
2. Pick the JEE Physics tutor, click **Open channel** — steps animate. (15s)
3. **Start session** — timer runs, micropayments land in the log every 10s
   (use the ⏩ +10s button to compress), balance bar shifts. (25s)
4. **Pause** (payments stop), resume, then **End session**. (10s)
5. Receipt: billed minutes, total paid, unused balance returned. (10s)
6. Scroll: honest demo-mode banner + RPC settings field; market/roadmap. (15s)

## Team & AI allowance

- **Team:** Solo builder.
- **AI allowance:** AI assistance was used to build this project, as allowed
  by the hackathon. Claiming the $20 AI allowance per the hackathon terms.

## Live demo
https://fiber-minute.vercel.app/ (HTTP 200 verified 2026-12-13)
