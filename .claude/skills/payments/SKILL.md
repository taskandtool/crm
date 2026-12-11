---
name: payments
description: "Takes money through the owner's own Stripe: Checkout for an order, a deposit or a paid booking, status from the verified webhook, refunds and tax rates. Use when a form or booking takes payment, for the Stripe key or webhook, or a refund. Not for quotes and invoices (invoices) or Task & Tool billing."
---

# Payments

Payments go to the owner's own Stripe account through their connection.
Each payment is a row in `payments` that names what it pays for
(`ref_type`, `ref_id`). Every app reads the same rows.

## The rules

- **Status comes only from the webhook.** A success redirect is a URL
  anyone can open, and it comes before a delayed payment settles. The
  thanks page says the payment is being confirmed. Only `webhook.ts` changes
  `status`, and never backwards.
- **The amount comes from the server** (the form's definition, the booking
  type, the invoice), never from the page. Money is minor units with a
  lowercase currency, through `money.ts`. Never multiply by 100 or add two
  currencies.
- **Moving money needs the owner's go-ahead** in chat for that amount and
  payment: a charge or a refund. A refund asked for in chat:
  `references/recipes.md`.
- **Test rows are not revenue.** `livemode = false` is test mode; reports
  and the CRM leave it out.
- **Changing `webhook.ts` or `checkout.ts`:** keep their guarantees (the
  raw-body signature, each event once, statuses only forward, an
  Idempotency-Key from the row's random key on every POST). `test/` checks
  each one. Adding an event: `references/recipes.md`.

## Submissions, bookings and payments

How every app takes an order, a paid booking or an invoice:

```
submission (what they told us)   forms     submissions
   ^ submission_id
booking (when)                    booking   bookings
   ^ ref_type 'submission' | 'booking', ref_id
payment (money)                   payments  payments
```

- An order is up to three rows, each in the table that owns it. The later
  row links to the earlier one, and each has the person's email. An order
  needs no table of its own. "My orders" is a form's submissions. Each
  skill writes only its own table; showing them together is a read (forms
  `linked.ts`).
- Three ways to ask for money, all rows in `payments`:
  - **Pay now** on our page (an order, a paid booking, a deposit): a form's
    `payment` step (`form-step.tsx`). It opens Checkout with the form's
    lines and tax rate.
  - **Pay later** from an email (an invoice, a deposit when a proposal is
    signed): a Stripe invoice, where the app carries the `invoices` skill.
  - **A standing link** (a bio, a flyer): a one-page form with a `payment`
    step, at `/forms/<key>/start`; each click opens a fresh Checkout.
- **Not Stripe Payment Links:** their payments link to no row here. One the
  owner already made can go on a page; tell them its payments will not
  show beside a form.
- **Every app that takes payments has its own webhook.** The Website and
  the CRM do not know about each other. Each mounts `stripeWebhook` and has
  its own Stripe endpoint and `STRIPE_WEBHOOK_SECRET`. An event both
  receive is applied once (`stripe_events`). An event an app's skills do
  not handle gets a 200 and is left for the app that does.

## The key and the webhook

The owner connects a restricted key (`rk_…`), granted to the app. Task &
Tool adds it to every call in dev and production; the key is never in the
app. Call Stripe with `stripeFrom(envOf(c))` in a route and `stripeFrom(process.env)`
in a script. Making the key, the request command and registering the
webhook: `references/setup.md`.

## Files

| File | What |
|---|---|
| `schema.sql` | `payments`, `stripe_events`, `tax_rates` |
| `stripe.ts` | `stripeFrom(env)`: the caller, through the app's connections; `StripeError`; `stripeConnected(env)`: whether Stripe answers here |
| `checkout.ts` | `startCheckout`: the pending row, then Checkout (one amount, or `lines`) |
| `form-step.tsx` | `paymentStep(getDb, stripeOf, { source })`: a form's payment step |
| `webhook.ts` | `stripeWebhook(getDb, { secret?, path?, more?, afterPaid? })`, `planEvent`, `applyEvent` |
| `tax.ts` | tax rates (never changed once made), `stripeTaxRate` (made in Stripe once per mode) |
| `money.ts` | minor units per currency, typed amounts, formatting |
| `admin.tsx` | `paymentsAdmin(getDb, { base, css, timeZone, Frame?, returnTo?, … })`: the list, a payment, CSV, a refund a team member confirms (back to `returnTo`, where the app shows the payment) |
| `test/` | signatures, encoding, the webhook out of order, checkout, the payment step, admin, the deposit recipe |
| `references/setup.md` | when connecting Stripe or registering the webhook |
| `references/recipes.md` | a deposit on a booking page, payment status in SQL, a refund asked for in chat, adding an event |
