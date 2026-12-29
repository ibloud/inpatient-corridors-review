# Prototype Readiness and Shared-Benefit Assessment

## Historical baseline — original readiness assessment

The initial assessment below predates the independent browser prototypes. Read the current checkpoint at the end before interpreting the historical readiness labels.

## Decision

The design contains enough material for an immediate paper playtest and enough system definition to begin a two-player Duet implementation. It is not yet ready for public release or award submission.

## Existing gameplay loop

1. A player chooses an action.
2. Personal Tension and shared System Pressure change.
3. Thresholds transform the board state.
4. Players choose between individual control and cooperation.
5. The game reaches a Control, Continuum, or System Collapse ending.

## What is already specified

- Player count and setup
- Turn actions
- Personal Tension and shared System Pressure
- Pressure tests and Outbursts
- Trauma and Support tokens
- Three escalating board phases
- Six community-care interventions
- Neutral 16-card pressure/support module with two-path choices
- Competitive, cooperative, and collapse endings
- Debrief questions
- Safety and consent boundaries

## Minimum Duet implementation decisions

| Gap | Minimum decision |
| --- | --- |
| Initial format | Implement two players first; evaluate four players later |
| Board mapping | Identify current Duet squares used for the Void and player sectors |
| Piece mapping | Map Prime, Warden, Guide, and Traveler to existing Duet pieces |
| State display | Display Tension, System Pressure, Trauma, Support, and current phase |
| Timing | Add a round counter and deterministic phase transitions |
| Consent | Provide an explicit accept/refuse interaction for Clinical Care |
| Shared funding | Let both players contribute Support to Care cards |
| Balance | Playtest thresholds of 6, 8, and 10 and all card costs; treat them as provisional |
| Evaluation | Collect anonymous program feedback, never mental-health profiles |

The first digital prototype should remain a two-player Duet scenario. Four-player support adds networking, interface, and balance complexity without improving the first test of the central mechanic.

## Chris-driven direction now specified

The repository now contains a documented, reviewable hypothesis grounded in Chris Webby's public discography. The proposed layer adds Own Your Move, Call It Plainly, Crew Check, Receipts, Revision Cycle, and Independent Exit.

These mechanics are original Loptr Lab adaptations. The thematic connection is interpretive until Chris reviews it. No music, lyrics, likeness, voice model, or protected artwork is required to test them.

## Shared goal

> Build and test an accessible game in which players discover that managing individual behavior cannot repair a system that continually manufactures crisis.

## Benefits by participant

| Participant | Legitimate benefit |
| --- | --- |
| Chris Webby | A separate, optional opportunity to review or participate on his own terms, without being presented as a clinician or asked to mediate another relationship |
| Loptr Lab | Evidence that Veiled Dominion can translate cultural narratives into playable systems |
| Duet | A scenario demonstrating dynamic rules, cooperation, accessibility, and facilitated play |
| Players | An experience showing how orderly systems can generate pressure and why escape without support is incomplete |
| Inpatient | A possible cultural extension based on participation and reflection rather than merchandise alone |
| Community partners | A reusable discussion tool shaped with them and credited through verifiable contribution |

## Conditions for mutual benefit

- Usefulness, consent, and measurable impact precede award positioning.
- Interest, silence, or private review never implies affiliation.
- Chris makes an independent participation decision. Ren is not a participant in the continuing project.
- Rights, compensation, approval, withdrawal, and credit are negotiated before any artist participates or protected material is used.
- The prototype is presented as art and facilitated engagement, not therapy or clinical research.
- Award credit follows completed, verifiable work.

## Readiness summary

- Paper playtest: **ready**
- Two-player Duet implementation: **ready to begin**
- Four-player digital implementation: **defer until the core loop is validated**
- Public release: **not ready; requires testing, partners, permissions, and accessibility review**
- Award submission: **not ready; requires completed work and documented impact**

## December 29, 2026 — current readiness

- **Demonstrated:** Cooperative Corridors is a separate same-device two-player browser prototype with deterministic pressure/barrier transitions, explicit consent, six shared care projects, undo/save, Continuum and Collapse. Its source tests exercise a legal complete game and consent decline. [Play](corridors/) · [Original scenario rules](corridors/RULES.md).
- **Demonstrated:** [Yellow Door](interactive/yellow-door/docs/) is a separate browser narrative alpha with choices and endings. It does not transfer game state or establish artist participation.
- **Separate maker evaluation:** [Break the Grid Pinball](PINBALL-MAKER-PILOT.md) is a founder-directed browser study. Independent tests verified a limited pointer/keyboard subset; public trial, full completion, native-device accessibility and stable release remain pending. It is not the two-player board game or a new shared runtime.
- **Independent review next:** [Guided review](review/) captures voluntary local observations for revision; it is not an in-game rule editor or automatically collected impact survey.
- **Still proposed or not evidenced:** three completed facilitated sessions, validated outcomes against the brief, qualified community-care review, legal advocacy as a playable project, individual-control ending, integrated Duet rules, rule-revision receipts, physical iPad/VoiceOver acceptance and award readiness. Keep four-player/networked play and integration of pinball into the board game deferred until the core two-player loop has independent evidence.

The appropriate next step is to play the existing prototype, collect one bounded observation about a rule, care choice or accessibility barrier, and record a proposed revision for consent-led review. Do not add music, participants or a new application to demonstrate progress.
