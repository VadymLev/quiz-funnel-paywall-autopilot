# quiz-funnel-paywall-autopilot

A Claude Code skill that walks a web-to-app quiz funnel to its paywall in a mobile-size browser and records the structure, plans, prices and renewal terms.

- `SKILL.md` — the instructions Claude follows (entry point).
- `autopilot.js` — the script injected into the page (v39 adds shot mode for clean Full-audit screenshots).
- `gotchas.md` — fixes for screens the script cannot pass.
- `build.py` + `templates/overview.html` — build the overview page and Markdown report from `data.json`.

Install: clone into `~/.claude/skills/quiz-funnel-paywall-autopilot/`.

Private notes on specific funnels go in `known-funnels.md`, which is git-ignored.
