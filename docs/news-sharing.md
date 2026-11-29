# News sharing

## GitHub Pages

The existing generator now produces `/news/<uuid>.tr.html` and
`/news/<uuid>.en.html`, with independent Open Graph tags in the HTTP HTML.
The original Turkish slug URLs remain available and refresh with the article.
Sharing uses only `https://karagumrukhentbol.org`. A content revision in shared
URLs reduces stale social previews after edits. Missing translations fall back
to the existing language; the generator does not invent translations.

`news/index.json` maps current articles to their previews and revisions. Browser
share buttons use a generated page only when its revision matches the article.
Until generation finishes, they use the working `news.html?id=...&lang=...`
URL. That fallback still needs the Cloudflare route for server-rendered previews.

The existing ten-minute GitHub Actions schedule is retained (GitHub can delay
scheduled runs). The workflow tests, generates, commits, and explicitly requests
a build using the existing branch-based Pages configuration. No hosting migration
or new persistent credentials are required.

## Images

The generator downloads published images with read-only public access and makes
separate JPEGs under `news/previews/`: 1200×630, at most 300 KiB. Images are fitted
without cropping, EXIF orientation is respected, metadata is stripped, and
transparent space is flattened on dark padding. Content-hashed filenames prevent
an old cached image from replacing a new preview. Original storage files and
database image URLs are never overwritten.

New uploads through `admin.html` additionally attempt to create
`<original-storage-path>.preview.jpg` with the existing authenticated storage
session. If the browser cannot create/upload the extra image, the original news
upload still works and the scheduled generator creates its preview later. No
database schema, storage bucket permissions, or authentication policies change.

## Cloudflare stage — not deployed by the GitHub workflow

`cloudflare-news-share-worker.js` extends the existing Worker source. Before
deploying, export the actual live Worker code, routes, DNS records and SSL
settings, then compare this source with the live Worker. GitHub commits do not
update that live Worker.

After verifying GitHub origin TLS and an active Cloudflare certificate, the
existing Worker needs routes for `karagumrukhentbol.org/share/news*` and
`karagumrukhentbol.org/news.html*` on a proxied hostname. Inspect the current
routes and SSL mode before changing anything. Never alter MX/TXT/Tunnel records.
The prepared Worker passes unrelated paths through, preserves the original
news-page markup, returns metadata for GET/HEAD, filters `published=true`, and
uses an existing compressed preview where available.

## Validation and rollback

Run `npm ci`, `npm test`, `npm run generate:news`, then
`node scripts/verify-news.mjs`. After Pages succeeds, run
`node scripts/verify-news.mjs --live` to fetch every current TR/EN page and JPG
with a Facebook crawler User-Agent. This validates HTTP metadata, not the final
WhatsApp/Facebook app cache. Those app previews need separate verification.

The pre-change source is preserved on branch
`backup/news-share-before-fix-20261128` at
`bce75ef992cab81adf523f2f3556181d3ddd9a81` (an earlier backup is also retained).
Revert the news-sharing implementation commit through a new commit to restore
the previous pipeline and UI. Avoid force-resetting main or removing unrelated
later commits. The change does not mutate Supabase records or Cloudflare settings.
