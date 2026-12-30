# HandballPlatform share previews — standing system

Raouf's rule (2026-12-30): **every news story, when shared anywhere
(WhatsApp, Facebook, X…), must preview with the story's own image and
title** — never the generic site logo/title. This applies to all future
stories automatically.

## How it works

WhatsApp/Facebook/X crawlers don't run JavaScript, so `item.html?id=…`
can only carry generic OG tags. Instead, every published `hp_content`
item (news, articles, magazine, about — all five languages) gets a
static page:

```
https://karagumrukhentbol.org/handballplatform/share/<id>.html
```

with `og:title` = story title, `og:image` = story image,
`og:description` = summary, redirecting humans to the story page
(`item.html?id=<id>&lang=<lang>` for news).

Share buttons in `hp-content.js` / `hp-item.js` already point at the
`share/<id>.html` URL, so anything shared from the site previews
correctly. The link to paste manually is the share URL, **not**
`item.html?…`.

## Automation (no manual step per story)

`.github/workflows/generate-news-pages.yml` runs every 5 minutes
(schedule) and includes a "Generate HandballPlatform share previews"
step: it runs `scripts/generate-hp-share-pages.mjs`, commits any
changes under `handballplatform/share/`, and triggers a Pages build.
So: publish the story in `hp_content` → within ~5 minutes its share
page is live. Unpublishing removes the share page on the next run.

## Checklist for publishing any future story

1. Insert all five language rows in `hp_content` (`status=published`)
   with **title, summary, and `image_url`** set. No `image_url` =
   preview falls back to the site logo (the generator prints a WARNING).
2. Upload the story image first (e.g. `handballplatform/assets/…`) so
   `image_url` resolves before anyone shares.
3. Wait ~5 minutes for the workflow, or run manually from the repo:
   `node scripts/generate-hp-share-pages.mjs` then commit
   `handballplatform/share/`.
4. Share the `share/<id>.html` link (per language), never `item.html`.
   WhatsApp caches previews per URL — a fresh share URL previews fresh.

Optional overrides per row: `share_title`, `share_description`.
Image priority: `image_url` first, then `share_image_url`, then the
site OG fallback.
