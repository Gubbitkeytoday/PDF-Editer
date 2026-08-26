# Deployment & Production Build Runbook

Web PDF Editor compiles into static client assets (HTML/CSS/JS) deployable to any edge CDN.

---

## ⚡ 1. Build Static Bundle

```bash
# Install dependencies
npm install

# Typecheck and compile
npm run build
```
Production assets are generated in the `dist/` directory.

---

## 🌐 2. Cloudflare Pages / Vercel / Netlify Deployment

Because Web PDF Editor operates completely client-side without backend dependencies:

- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Node Version:** `>= 18`
