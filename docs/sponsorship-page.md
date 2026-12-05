# Sponsorship and support page

Published entry points: `/sponsorship.html` (Turkish) and `/sponsorship-en.html` (English).
Homepage navigation, partner section and footer link to the correct language.

Content source: `scripts/generate-sponsorship-pages.mjs`. Run `node scripts/generate-sponsorship-pages.mjs` after copy edits. Generated HTML includes server-rendered metadata and language alternatives. The news sitemap generator includes both URLs so scheduled refreshes preserve them.

Enquiries use the existing `contact_messages` inbox, with `source=sponsorship` and an explicit sponsorship heading. The existing Admin > İletişim Mesajları screen displays organisation, phone, support type, language, contact consent and message. This change does not create a payment flow, send emails or change database schema or policies. Donation links retain the existing homepage donation form. No unconfirmed pricing, reach statistics or tax promises are advertised.

The submit button enables only when the handler is ready. Success requires a successful backend response; pending submissions cannot be repeated and errors preserve input. Both language versions have direct email/telephone alternatives.

Validation: five behavioural tests cover both languages, payloads, duplicate submission, network/server failure, consent/invalid input and support/language links. Browser checks cover desktop, mobile-width rendering, support preselection and language switching. An anonymous-role insert was accepted in a database transaction and explicitly rolled back, leaving no test enquiry or external notification. No real sponsor enquiry was sent in browser testing.

Backup: `backup/sponsorship-page-20261205` contains the pre-publication head. Roll back the sponsorship commit only, keeping newer unrelated commits and any genuine contact enquiries. Original backup from preparation is `backup/sponsorship-page-20261204`.
