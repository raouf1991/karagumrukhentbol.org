# Product link previews

The store uses `product-share.js` to link every active product to its own TR/EN page on the official club domain. WhatsApp, Facebook and Copy Link actions use these URLs. Static product pages retain the existing store template and order form; the browser refreshes price, stock and options from Supabase before adding to the existing cart.

`scripts/generate-product-pages.mjs` reads public active products without changing records, creates 1200×630 JPEG previews (maximum 300 KiB), and stages all pages before updating output. Original product images are retained. Missing descriptions use the product name and price; missing English content falls back to Turkish. Populate the existing English fields in admin for translated product content. The checkout UI remains the existing Turkish checkout.

The existing ten-minute scheduled GitHub workflow now generates both news and products. GitHub may delay scheduled jobs. Before a new or edited product snapshot is published, its sharing buttons are withheld and a preparation status is shown. Product navigation and purchases remain available. The open store checks the published index every 30 seconds until previews are ready, updating only sharing controls and preserving selected sizes and colors. Sharing after publication uses the versioned static URL; generic store URLs are never emitted by sharing controls. Removed/hidden products receive a noindex unavailable page; their old preview files are retained, and social networks may retain cached previews.

Validation: `npm test`, `node scripts/verify-products.mjs`, and after deployment `node scripts/verify-products.mjs --live`. Browser verification covers store/product navigation and cart selection without submitting an order. This does not send messages or exercise native WhatsApp/Facebook preview caches.

Backup: `backup/store-sharing-20261130`, commit `5c22778c15e22dfe8277f0e0699aabfa99a24d3a`. To roll back this feature, revert its commit and rebuild existing GitHub Pages. No DNS, Worker, database schema, mail, Tunnel or streaming configuration is changed.

Product cards use a square responsive image area with object-fit: contain on all screen sizes. Cart thumbnails also use contain, preserving the entire source image.
