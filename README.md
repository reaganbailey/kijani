# Kijani Crumb Bakery (Next.js)

Fictional bakery site built with Next.js (App Router). The centerpiece is an interactive "build your morning box" order flow:

- Steppers fill a live box visual and running total
- A pick-up time slider that tells you which items will still be warm
- A three-step form with inline validation, a server-side API route (`app/api/order/route.js`) that re-prices the order, and a confetti order ticket
- A hero spotlight that follows the pointer, and an oven board that highlights the current batch in Nairobi time

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy on Vercel

1. Push this folder to a GitHub repo.
2. Go to vercel.com > Add New > Project > import the repo.
3. Keep the defaults (Framework: Next.js) and click Deploy.

Every push to `main` redeploys automatically.

## Where orders go

Orders are logged with `console.log` in the API route, so you can see them in Vercel > project > Logs. To make it real, send an email (Resend) or save to a database from `app/api/order/route.js`.

## Editing with an AI coding tool

Open the folder in Claude Code or Cursor and try:

- "Add a Cheese scone to lib/menu.js, baked at 9:30am, KES 200."
- "Change the accent color from sesame gold to a deep green."
