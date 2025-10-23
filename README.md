
# Lesson Feedback – v11 (Dark mode fix + black/orange theme)

**What’s new here:**
- Dark mode toggle fixed and simplified (`html.dark` selector). Theme now uses **black / grey / white / orange (#e25e26)**.
- Everything from previous builds retained: multi‑campus, per‑campus email accounts, duplicate guard, undo send, autosave drafts, sticky mobile action bar, back‑to‑top, central sent log webhook, CSV auto‑load, pronoun tokens, etc.

## Dark mode
- The button toggles a `dark` class on the `<html>` element and persists the choice in `localStorage` (`theme` = `dark` or `light`).
- CSS variables switch under `html.dark` to a deep black palette.

## Env vars (unchanged from v9)
See `.env.example` for the full list.

## Deploy
```bash
npm install
npm run build
npm start
```
Or push to Vercel and set env vars in the dashboard.
