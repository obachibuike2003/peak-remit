# Peak Remit

A demo mobile banking app for Nigeria, built with React Native and Expo.
Front end only: every name, balance and card is made up, and no real money moves.
Never type a real BVN, NIN, PIN or card number.

## Run it

```bash
npm install
npx expo start
```

## Deploy as a static site

- Build command: `npm ci && npm run build`
- Folder to publish: `dist`
- Send every path to `/index.html`. This is already set for Render (`render.yaml`),
  Vercel (`vercel.json`), and Netlify or Cloudflare Pages (`public/_redirects`).

Design notes are in `MOBILE-DESIGN.md`.
