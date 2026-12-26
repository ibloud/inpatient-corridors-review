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
