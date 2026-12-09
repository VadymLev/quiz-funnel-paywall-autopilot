# quiz-funnel-paywall-autopilot

A Claude Code skill that walks a web-to-app quiz funnel to its paywall in a mobile-size browser and records the structure, plans, prices and renewal terms. For competitive research on funnels you are allowed to view.

## Files
- `SKILL.md` — the instructions Claude follows (entry point).
- `autopilot.js` — the script injected into the page: walk, shot mode for clean screenshots, persona and branch answers, screen types, `__export()` step table, network capture.
- `audit-tools.js` — injected on the paywall: `__paywall()` (plans, renewal terms, timers, payment marks, merchant), `__exitProbe()` (exit-intent and downsell check), `__netlog()` (config and price calls), `__storage()` (saved answers, A/B keys).
- `gotchas.md` — fixes for screens the script cannot pass.
- `build.py` + `templates/overview.html` — build the overview page, the Markdown report, a contact sheet for Figma (`contact-sheet.svg`) and, with `--history`, price changes since the previous run.
- `tests/` — fixture funnel and one-call regression run; see `tests/README.md`.

## Install
**As a Claude Code plugin (recommended).** In Claude Code (2.1.275 or later) type:
```
/plugin install quiz-funnel-paywall-autopilot --marketplace VadymLev/quiz-funnel-paywall-autopilot
```
On older versions, two steps:
```
/plugin marketplace add VadymLev/quiz-funnel-paywall-autopilot
/plugin install quiz-funnel-paywall-autopilot@vadymlev-plugins
```
Updates: `/plugin marketplace update vadymlev-plugins`.

**As a plain skill.** Clone into your skills folder:
```bash
git clone https://github.com/VadymLev/quiz-funnel-paywall-autopilot ~/.claude/skills/quiz-funnel-paywall-autopilot
```
Use one route, not both, or the skill loads twice.

**Then** start a new session and ask something like "Full audit of <funnel url>". You need a browser Claude can drive (the Claude desktop app's built-in browser or Claude in Chrome) and `python3` for the report.

## Responsible use
- Only audit funnels you are entitled to view, and respect each site's terms.
- The script enters fake answers and a disclosed email address into a live product. That adds noise to the owner's analytics and triggers emails to the address you use: prefer a plus-alias of your own address over a made-up one, which may belong to a real person.
- It never presses buy, pay, checkout or start-trial buttons, and stops at card forms, payment iframes, camera gates and CAPTCHAs.
- It does not bypass blocks, CAPTCHAs or bot detection, never accepts cookie banners, and asks before ticking consent checkboxes.
- Run one funnel at a time at human pace.

## Keep private notes out of the repo
Notes on specific funnels go in `known-funnels.md`, which is git-ignored. Keep audit outputs (reports, screenshots, `data.json`) outside this folder.

## Credits
The Full-audit report outline (executive summary, personalization, psychological tactics, strengths and weaknesses, takeaways) was inspired by the `analyze-quiz` skill in [vasylkhmarenko/claude-skills](https://github.com/vasylkhmarenko/claude-skills/tree/main/analyze-quiz). No code or text was copied; everything here is original.

## License
MIT, see [LICENSE](LICENSE).
