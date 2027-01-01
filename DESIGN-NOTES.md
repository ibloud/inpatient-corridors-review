# Interface continuity

- Preserve the dark project palette and existing source material.
- Distinguish the Inpatient Corridors paper-playtest rules from the separate Yellow Door browser-story alpha. Never imply the full board game is implemented in the browser.
- Put the three usable starting routes before historical artist references. Background remains available in an expandable section.
- Keep project records on the site with home navigation and PIXIE. Markdown remains authoritative: regenerate the ten document pages with `node scripts/build-docs.cjs` after editing their sources. CI checks for drift.
- PIXIE is a project navigation guide. Its native modal dialog provides keyboard containment and Escape behavior; restore the launcher's focus on close. Do not claim an AI backend or send review data automatically.
- Review responses are unsaved and copied only on request. Public GitHub issues must not invite health details or private contact data.
- Use 48px primary touch controls, visible keyboard focus, narrow-screen stacking, safe-area spacing, and reduced-motion preferences. Real iPad and VoiceOver testing still requires device review.

## Shared interface and publication

- Maintain `assets/interface.css` as the sole stylesheet; its route selectors preserve the distinct case-study, board, story, catalog, and print treatments. Do not reintroduce inline styles, injected PIXIE styles, or per-route stylesheets. Use the existing `--story-scale` player preference and keep game counters and board cells distinct from reading text.
- Normal reading text uses 1.25rem / 1.7; use relative type, wrap controls, and retain 48px primary targets. Provide one consistent project navigation and a working skip link, while preserving page-specific shortcuts. The four shared destinations are the project home, Corridors, Yellow Door and guided review.
- Canonical metadata and the sitemap identify `https://ceo.loptrlab.com/inpatient-corridors-review/`, the observed redirect destination from the old GitHub Pages project URL. Keep existing GitHub Pages workflow and relative links; do not add hosting or DNS changes. Generated records and the shop refresh must agree with the canonical host.
- Before release run `npm test` and `node scripts/build-docs.cjs --check`; verify real rendered widths, enlarged text and keyboard focus separately. Physical iPad/Safari/VoiceOver acceptance is still tester work.

## December 29 navigation and brief alignment

Audit all 26 authored HTML pages. Keep the four consistent top-level destinations (home, Corridors, Yellow Door, guided review). Use a descriptive page H1, short context, and only labelled page-local shortcuts; remove visible breadcrumb trails and duplicate peer or self links. Maintain semantic BreadcrumbList data for indexed child routes; metadata paths are not a visible menu. Non-indexed technical references stay non-indexed. The [Material 3 navigation guidelines](https://m3.material.io/components/navigation-bar/guidelines) support a small main destination set and [accessible structure](https://m3.material.io/foundations/designing/structure) supports labelled navigation and meaningful reading order; these are hierarchy references, not a mandate to import Material components. Keep project palette and shared stylesheet; no site framework change.

## January 1 arcade-first release world

The independent arcade is the first visual focus; the neutral schematic is shown at original aspect ratio beside live copy, then stacks when the available layout is narrow. Keep the existing four project navigation destinations, two playable secondary routes, and guided review. The target rehearsal is untimed and separate from physics; use text-labelled state and 48px controls, visible keyboard focus, no purchase or account, and no private artist kit. The two-column release ladder collapses naturally at enlarged text. Preserve the single versioned stylesheet and test the actual home and release map at 320/390/820/1180/1363 CSS px and 100%/200% root text before production.

## Social preview release gate
Every indexed page must declare a crawlable absolute HTTPS Open Graph and Twitter image, image dimensions, meaningful alt text and a large-image card. Reuse the original project preview by default; use a relevant approved original image when available. Generated document pages inherit this from the generator. The site continuity test rejects missing or conflicting tags, missing local files, and incorrect PNG dimensions. Verify the deployed page and crawler-facing image URL before sharing; social platform caches are separate from our deployment. Do not republish artist likenesses or private review artwork.
