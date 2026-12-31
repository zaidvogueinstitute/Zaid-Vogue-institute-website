# ZAID VOGUE INSTITUTE landing page

A responsive landing page starter with four course options and a server-side Paystack checkout flow.

## Run locally
1. Install Node.js 18 or newer.
2. In this folder, run `npm install`.
3. Copy `.env.example` to `.env`.
4. Add your Paystack **test secret key** to `PAYSTACK_SECRET_KEY`.
5. Set `BASE_URL=http://localhost:3000`.
6. Run `npm start` and open http://localhost:3000.

## Before accepting real payments
- Complete Paystack business activation and use the correct live secret key only in your hosting provider's server-side environment variables.
- Deploy this Node app to a host that supports server-side Node.js (not static-only hosting).
- Set `BASE_URL` to the deployed HTTPS website URL.
- Test each course and verify amounts in the Paystack dashboard.
- Add a persistent enrolment/order database and server-side webhook signature validation before relying on this for production admissions.
- Do not expose the Paystack secret key in browser code, screenshots, chat, or a public repository.

The current course fees and details are taken from the supplied flyers. Intake dates are shown as February/March or "to be communicated" as stated on those flyers; update them when the institute confirms exact dates.
