# Break the Grid Pinball — community maker pilot

**Status — December 29, 2026:** founder-directed, playable AI-assisted evaluation prototype. A bounded browser review independently exercised some mechanics. Full first-playable acceptance, source/export and distribution review, stable release, physical cabinet, venue and formal training pilot are not approved or evidenced. This independent study does not replace the existing two-player Duet prototype priority.

## Placement

Inpatient Corridors owns the pilot's rules, playfield, original assets, contributor credits, and release decision. The [Loptr Lab maker pathway index](https://github.com/Loptr-Lab/training/blob/main/docs/tracks/maker-game-systems.md) may point to this proposed exercise now with explicit status; claims about learner outcomes require actual testing. PIXIE may serve as an optional, consented learning guide; it does not control the project or collect health profiles. A physical cabinet is a separate feasibility phase, not a prerequisite for the digital table.

## Veiled Dominion growth path

The digital table can test a portable Veiled Dominion systems vocabulary: pressure thresholds, choices that redistribute support, changing board states, and a collective ending. Capture each mode as a data sheet (trigger, state change, player feedback, recovery action), then compare playtest results with the chess variant and future Duet scenario. Transfer only validated mechanics and accessibility patterns into Veiled Dominion through its own design review. This does not make the pinball table a canonical Veiled Dominion release or transfer Corridors assets or approvals.

## Related maker reference: Duet LED chessboard

The [Duet LED chessboard design study](https://github.com/Loptr-Lab/duet-solo-hackathon/blob/main/docs/design/LED-CHESSBOARD-DESIGN-STUDY.md) is a parallel, unbuilt software-to-hardware learning reference sourced from founder-supplied Patreon text. It is not a physical pinball plan; Duet owns its rules, accessibility requirements, hardware decisions, and provenance. Keep the chessboard components out of the pinball bill of materials: a cabinet needs its own playfield, flipper and coil safety design, switches, controller, power plan, and maintenance plan.

## Learning question

Can players understand a system that rewards individual survival but makes collective support the way to change its rules? Test the question through pinball, where feedback and consequences are visible in motion.

## First playable specification

- One original digital playfield with two flippers, plunger, three balls, drain, restart, score, and a short rules card.
- Three named modes: Closed Grid, Creeping Web, and Shattered Boundary. A mode change alters a target or scoring rule and is announced in readable text.
- Three Support targets light a Break the Grid opportunity; completing it changes the table state and starts a short multiball. Scores and thresholds are provisional until playtested.
- A practice mode offers unlimited restarts, no leaderboard, no timer, and an optional ball-speed adjustment. Controls are remappable; status has text equivalents; flashing and sound can be reduced or disabled. Keep game completion possible without audio cues.
- No third-party music, lyrics, voice, artwork, likeness, or venue marks. The title and thematic mapping require rights/provenance review before public release.

The [original planning schematic](assets/break-the-grid-slice-schematic.png) is a neutral Loptr Lab design fixture, not an Aura screenshot or physical cabinet. It preserves the provisional layout and mechanic sequence with no external art, music, likeness or vendor media. The original 1200 × 760 PNG is reproduced unchanged for this teaching record (SHA-256 `0bf5a895842f35375027d2189d39bf87022d653f4e274fa636618941721f5966`).

## December 29 — from brief to playable evaluation

The founder directed a disposable digital prototype using the original mechanics and neutral geometric artwork. The evaluator inspected the actual desktop browser experience with ordinary pointer and keyboard interactions (no forced target collision or test hooks). The test is a dated subset, not proof of a released game, a licensed derivative product or user accessibility.

- **Independently observed:** starting state Closed Grid, 3 balls, 0 score, 0/3 Support, +25 bumper text. Pointer hold/release Launch and Pause/Resume worked. Support 3 registered 1/3, score 150 and Creeping Web with +50 bumper text. Left/right controls were pressed but individual flipper impact was not isolated; drain showed score 250, Ball 2 ready and 2 balls left.
- **Independently observed:** enabling Practice began a fresh untimed run with unlimited balls. Keyboard Space launched, Support 2 registered 1/3 at score 150 and Creeping Web +50, then drain showed Ball 2 ready with unlimited practice balls. Keyboard R cleared score and Support, restored Closed Grid while preserving Practice. Switching Practice off restored three balls. Keyboard pause and independent keyboard flipper effects were not established.
- **Settings observed, not acceptance:** named controls and layout instructions, selectable ball speeds (55%, 75%, 100%, 120%), sound off, reduced flash on, arrows/Space or A/D/Enter keyboard layouts. The desktop score card wrapped “Unlimited” awkwardly across two lines, a minor reflow observation for the next revision.
- **Founder-supplied implementation report, not independently repeated:** 32 checks with touch emulation and 32 with keyboard (64 total reported checks). Controlled normal collision feeds exercised distinct Support hits and the Break the Grid opportunity; ordinary launch and drain were also reported. The reported bumper scores were 25/50/100, short multiball three balls to one, fifth ball in practice, 320 CSS px at 200% text, and three corrected defects. Such controlled feeds do not establish ordinary completion of all targets in one human play session, native hardware compatibility, balance or sustained performance.
- **Outstanding:** independently finish all three Support targets and multiball in one ordinary run; check remapping, pausing via keyboard, no-audio/reduced-flash play, zoom/reflow and real device performance. Arrange consented physical iPad/Safari, native VoiceOver and actual controller testing; preserve documented limitations. No external source/export, engine integration or release package is established.

The evaluation build, screenshots and tool-specific performance information remain in the owner's review record pending distribution and rights clarification. No third-party material or venue arrangement is needed for this lesson. [Return to project home](https://ceo.loptrlab.com/inpatient-corridors-review/#pinball) or [practice the existing maker training pathway](https://loptrlab.com/training/tracks/maker-game-systems.html).

## January 1 — arcade-first release-world review
A public-facing untimed, local-only target rehearsal makes the three distinct Support targets and mode transitions readable before attempting the physical-motion evaluation. It has no ball physics, scores, sound, timers, purchases, data capture or artist imagery. It does not validate the separate Aura table. Preserve the full original table mechanics when revising its private build: test the ordinary three-target completion, multiball, remapping and pause/resume without test hooks. A neutral charcoal, teal, coral and amber reskin may support readability; use labels and shape, never color alone. Do not share the private Slice as a released product without the distribution decision.

The planned island layout puts an arrival hub next to arcade, story, strategy and learning routes; only the existing independently documented browser prototypes are offered today. [Release architecture](next-phase/) and [Rhapsody island blueprint](https://ceo.loptrlab.com/ren-rhapsody/journey.html#island) show the scaling direction. A genuine UEFN version requires supported asset import, its own device/Verse logic and validation. Reuse owned GLB assets where available; no unverified automatic export, shared progress, music or character permission.

## Training stages and evidence

| Stage | Learner exercise | Exit evidence |
| --- | --- | --- |
| 0. Observe | With venue permission where needed, study real tables and interview willing players without collecting sensitive information | Annotated playfield sketch, accessibility and consent notes |
| 1. Paper | Map shots, modes, scoring, and failure/recovery on a one-page rules sheet | A newcomer can explain the goal after a five-minute walkthrough |
| 2. Digital | Create an original table with Visual Pinball X; version source, assets, and attribution | Reproducible install and ten completed play sessions |
| 3. Playtest | Test with new and experienced players, including an accessibility review; record anonymous usability observations | Issue log, revisions, and a release checklist |
| 4. Release | Publish a tagged version, controls, license, credits, known limitations, and rollback instructions | An outside tester can install and finish a game |
| 5. Hardware study | Seek an experienced machine builder for electrical safety, cabinet design, service, transport, and cost | Separate feasibility brief and supervised build plan; no cabinet commitment |

The stage counts above are project gates proposed for this pilot, not existing results. A paper demonstration could accompany a local arcade learning crawl; it must not be advertised as an official concert or venue activation without agreement.

## References and possible mentors

- [Visual Pinball X](https://github.com/vpinball/vpinball) is an open-source table editor and simulator. Start here for a pinball-specific digital exercise; confirm a supported learner installation and licenses for any example assets.
- [Visual Pinball documentation](https://github.com/vpinball/vpinball/blob/master/docs/README.md) supports table authoring and setup.
- [Mission Pinball Framework](https://missionpinball.org/) documents software that runs physical pinball machines; its [hardware overview](https://missionpinball.org/latest/hardware/) explains compatible controllers. Use it only when a hardware mentor has scoped a safe build.
- [LITT Pinball Bar events](https://littpinballbar.com/events) list leagues and tournaments that may be useful for meeting local players. No partnership or permission is implied. Ask before recruiting or running a session there.

## Roles and boundaries

The minimum team is a rules designer, digital table author, accessibility/playtest lead, and documentation steward. A physical build also needs a qualified electrical/mechanical mentor, venue agreement if installed publicly, maintenance owner, budget, and insurance review. Participation is optional and credited only for verifiable work under agreed terms. Do not imply Chris Webby, Ren, PIXIE, LITT, or the Cabooze approved or sponsor the pilot.

## Next decision

Next decision: retain the small prototype as a reviewable maker exercise and seek the distribution-rights clarification, independent completion tests and reviewer acceptance before approving any public trial or formal program. The existing training index may link to this documented exercise; learner outcome claims await actual learner testing. Keep the original Visual Pinball X handoff and hardware feasibility as separate gates; create a dedicated repository only when a maintainable digital release or funded hardware team exists.
