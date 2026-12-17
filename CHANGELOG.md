# 0.5.1

- Recover from failed model loads without losing the previous fighter. Distinguish graphics, model and motion errors. Refresh the installed web build on reconnect.

# 0.5.0

- Pick a male or female model per role. Nova can also use its original robot chassis. Dye outfits and hair, swap headwear and preview skills before saving.
- Land two light attacks and finish with K. Each native loadout has a different result. Learn the timing in the fourth lesson.
- Explore Clock City's expanded routes, drive three Strada cars and try the Frostwatch arena. Walking and running use authored Quaternius motion clips.
- Existing browser saves retain story progress and training results. The web and single-file builds include all playable assets.

# 0.4.0 • 2026-12-14

- Combat lock retains manual orbit. Follow-up attacks pursue airborne rivals. Double jump, wall pose and directional crossfades added.
- Ten downloaded fighters. New Mira, Lyra and Nell, character traits, localized dialogue and a second boss phase.
- Clock City, two free roam maps, drivable parked cars, local challenges and a branching investigation.
- Photo mode, desktop and touch regression tests, CI and a new offline build.
- The previous playable version is preserved on stable/0.3.0. See DEVELOPMENT_ROADMAP.md for open work.

## Modular engine development
- Added a bilingual Clock City rooftop trial and a chase-and-slam practice partner.
- Tuned camera defaults by pointer class while retaining the saved distance multiplier. Roof transfers require a supported clear landing.
- Source use this phase. Applied Skybreak's launch, chase and slam sequence as a design reference and BREAK as a framing reference. Reused the Three.js camera and existing Rapier motor. No external game code or assets were imported.
- Rival tactics now respect the selected class and check sight lines before firing. Source use this phase. Reviewed Astral Wake for enemy and boss behavior and kept the existing licensed character rigs while documenting replacement candidates.
- Clock City now connects to Astral Bay and the Foundry Quarter through in-world gates. Transfers prepare the destination before releasing the origin and carry the player's equipment and resources. Traffic uses spaced lanes and the foundry has a turning loop.
- Sources for this phase. City Tour informed lane and district structure. Sunflower Drive was the driving reference. Three.js CatmullRomCurve3 samples the foundry loop. The Rapier compatibility package builds destination foot colliders. Gate, foundry art and traffic behavior are original.
- Applied glTF Transform as a reproducible build-time step. The ten validated GLBs are 1,044,552 bytes smaller in total. Added a reusable before/after profiling script for Bay, Clock City and duels.
