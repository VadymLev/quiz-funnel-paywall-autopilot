---
name: "quiz-funnel-paywall-autopilot"
description: "Audit a web-to-app quiz funnel to its paywall in a mobile-size browser: optimized JS autopilot or full screen-by-screen audit. Fake data, a disclosed email per session, never purchases."
---

# Quiz funnel audit (to the paywall)

Goal: reach the paywall of a public quiz funnel, then record its structure, plans, prices and renewal terms. Use for competitive research on funnels you are allowed to view.

## What it does and how to use it
**What you get:** per funnel URL, the outcome (paywall, account wall, gate, dead), plans with list and charged prices, trial and renewal terms, guarantee, timers, email-gate position, merchant entity and quiz structure. Every run ends with one overview page (one row per funnel, first screen to paywall) built from a template, plus a Markdown report.

**How it works:** it drives a browser at mobile size (375x812) with an injected autopilot (`autopilot.js`) that answers with fake data and a disclosed email address. It never presses buy, pay, checkout or start-trial buttons, and it stops at card forms, payment iframes, camera gates and CAPTCHAs.

**Example prompts:**
- "Walk these 5 funnels to the paywall and give me a price table."
- "Full audit of <url>."
- "Optimized run on these URLs, one row per funnel."
- "Walk <url> as two personas (female 25-34 vs male 45+) and compare the paywalls."
- "Re-run last week's funnels and show what changed in prices."

**You need:** a browser the agent can drive (Claude desktop in-app browser, or the claude.ai browser tool). A shell is optional and only used to build the overview page and keep a local copy.

## Responsible use
Only audit funnels you are entitled to view. Respect each site's terms, run one funnel at a time at human pace, and never bypass blocks, CAPTCHAs or bot detection. Walking a funnel enters fake data into a live product, which adds noise to the owner's analytics and triggers emails to the address used. Many funnels say on the first screen that continuing means accepting their terms; the walk does continue, so record that line in the report. The Full audit report structure is inspired by the community skill `analyze-quiz` (vasylkhmarenko/claude-skills); no text or code is copied.

## Files
All files sit next to this SKILL.md, in the skill's base directory (`<skill dir>` below): the folder shown when the skill loads, which is the plugin root when installed as a plugin and `~/.claude/skills/quiz-funnel-paywall-autopilot/` when cloned. Read the scripts from there with the Read tool.
- `autopilot.js`: the injected script (walk, shot mode, persona, screen types, `__export()`, network capture). Read it once per session.
- `audit-tools.js`: injected once on the paywall: `__paywall()`, `__exitProbe()`, `__netlog()`, `__storage()`. Read it once per session.
- `tests/`: a fixture funnel and a one-call regression run. Run it after any change to the two scripts (see `tests/README.md`).
- `gotchas.md`: generic fixes for screens the script cannot pass. Read it only when a walk stalls or gates.
- `known-funnels.md`: optional, private notes on specific funnels. Read it if it exists; it is not published.
- `templates/overview.html` + `build.py`: build the overview page, the report and a Figma contact sheet from one `data.json`; with `--history` also the changes since the previous run.

## Step 0: one question round
Ask once, with one question tool call holding all questions; skip any the user already answered:
1. **Depth:** Optimized (default) or Full audit.
   - Optimized: autopilot only, screenshots at first screen, email gate and paywall.
   - Full audit: same walk in shot mode (`window.__shots=true`): the script holds on every new screen until the page is still, so each screenshot is clean. Screenshot every new screen type (landing with and without the cookie banner, each question format, info screens, every loader stage, results, email, opt-in, discount, paywall top, plan cards, paywall footer), plus the full screen log from `__rec` (full text per screen in `t`), then the report sections in `data.json`.
2. **Persona and branches** (optional): one persona (default: first option everywhere) or 2–3 personas to compare branches, for example `{pick:['female','25-34','lose weight'],age:30,height:165,weight:72,target:62,name:'Anna'}` and a contrasting one.
3. **Email:** a plus-alias of the user's own address (`name+qf<yyMMddHHmm>@domain`, recommended) or a random `<first>.<last><6 digits>@gmail.com`. Warn that a random Gmail address may belong to a real person, who will then receive the funnel's emails.

No answer or user away: Optimized and a random address, and say so. State the address in one visible line before walking (not only in your reasoning) and again in the final report. Use the same address for every funnel in the session.

## Rules
- Fake data only. The script refuses to start until `window.__email` is set.
- Never remove the buy, payment-form, camera or CAPTCHA guards. When `g` is set, stop and report it.
- Do not create accounts (Google, Apple or email sign-up walls): stop and report the wall and the screens reached.
- Cookie banners: the script rejects or opens cookie settings and rejects; it never accepts.
- Consent: `window.__consent=false` by default; set it to true only if the user approves for this run. Known limit: a label such as "I agree to the processing of my health data" can still be tapped as an answer option, so check the screen log for consent screens and report them.
- A refused or blocked navigation: report it, do not work around it.

## Tool map
| Action | Claude desktop in-app browser | claude.ai `browser_repl` |
|---|---|---|
| Open URL | `navigate` (opens the pane) | `tab.page.goto(url)` |
| Mobile size | `resize_window` 375x812, after navigate | `tab.page.setViewportSize({width:375,height:812})` |
| Inject / poll | `javascript_tool` (top-level `await` works) | `tab.page.evaluate(...)` |
| Screenshot | `computer` screenshot, `scale: 0.5` | `tab.screenshot()` |
| Fill a stubborn input | `find` + `form_input` | `locator.fill()` |
| Real drag (scratch card) | `computer` `left_click_drag` | `tab.page.mouse` down, move, up |
| Restore | `resize_window` preset `desktop` | `setViewportSize(null)` |

The claude.ai column comes from runs of an earlier version and is not retested with v40. There, `window` is not defined in the repl sandbox itself (it is inside `evaluate`), `const` cannot be redeclared across calls (use `var`), and `waitForFunction` gives up after about 3s, so poll with `await tab.page.evaluate('__poll(25000)')`.

`resize_window` fails until a tab is open, so navigate first. A hidden pane slows timers: keep it visible. Screenshot results print a source file path; keep those paths in screen order for the build step.

## Steps
1. Navigate to the funnel URL, keeping UTM and click-id params. Resize to 375x812. A cross-domain redirect wipes the script: re-inject after it. If a homepage button opens the quiz in a new tab, the in-app browser blocks it: read the URL by overriding `window.open` (`window.open=u=>{window.__u=String(u)}`), click the button, then navigate to `window.__u`.
2. Clear stored state, one call, on every funnel (an earlier visit can leave expired discount timers or resume straight at the paywall):
   `(async()=>{localStorage.clear();sessionStorage.clear();document.cookie.split(';').forEach(c=>{const n=c.split('=')[0].trim();if(n)['',location.hostname,'.'+location.hostname.split('.').slice(-2).join('.')].forEach(d=>document.cookie=n+'=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/'+(d?';domain='+d:''))});try{(await indexedDB.databases()).forEach(d=>indexedDB.deleteDatabase(d.name))}catch(e){}return 'cleared'})()`
   Then navigate to the original URL again.
3. Screenshot the first screen. Note A/B hints in the URL or storage (variant, ab, flow, split, experiment).
4. Inject in one call: `window.__email='<address>';window.__consent=false;` (Full audit: also `window.__shots=true;`; persona: also `window.__persona={...};`) followed by the contents of `autopilot.js`. It returns `ap v40`, plus `(shot mode)` and `(persona)` when set. Persona keys: `pick` (regex strings tried in order against option text, first match wins), `index` (`'first'` default, `'last'`, `'middle'` or a number) for screens no `pick` matches, and `name`, `age`, `height`, `weight`, `target`, `dob` for inputs. Injecting early also starts the network capture; calls made before injection are only seen through `__netlog(true)`.
5. Optimized: poll with one call: `await __poll(25000)`. It returns early when the walk finishes or gates, with `d` done, `g` gate, `s` stall ticks, `t` taps, `u` path and `new` (new screens, 90 characters each). Screenshot the email gate when it appears in `new`; in Full audit also each new screen type. Loaders take 10s to 8 min.
   Full audit (shot mode): the script is already holding on the first screen. Loop: screenshot, then `await __step()`, which releases the hold, lets the script answer, waits until the next screen has no running animations, no loading images, a fully opaque heading and 600 ms without change, scrolls to the top and returns `{hold, settled, d, g, t, u, frames, text}`. Screenshot after each call. `frames` > 1 means the screen is taller than the viewport: scroll by one viewport height and screenshot each frame (summary, results, paywall). `await __step(60000,false)` waits without releasing (for example after acting by hand). Repeated screens of a type already captured may be skipped: call `__step()` without a screenshot. A loader counting up is one screen; each loader stage or embedded question is a new one. Call `await __poll(1000)` now and then to read `new`.
6. If `g` is set, or `s` reaches 6, read `gotchas.md` (and `known-funnels.md` if present), act by hand, then re-inject (the screen log and tap count survive re-injection).
7. When `d` is true: inject the contents of `audit-tools.js` (returns `tools v40`), then in one call `await __paywall()`. It selects each plan card in turn (never a buy, pay, trial or claim button, and it stops if a click navigates or opens a payment form), puts the default back, and returns plans (name, prices, strike-through prices, per-day price, badge, renewal sentences, default), all renewal disclaimers, timers (and whether they count down), payment marks, merchant lines, guarantee, trial, CTAs, social proof and A/B keys. Check `notes` and `cards_found`: if the cards were not found (custom widgets), click them by hand as before. Take the paywall screenshots (top, plan cards, footer; `frames` from the last `__step()` says how many).
8. Retention probe: `await __exitProbe()` fires exit-intent and blur events and re-checks the timers; screenshot any popup it reports (never press its CTA; close it). Then test the back button by hand: browser `navigate` back, screenshot and read the text, `navigate` forward; re-inject both scripts if the page reloaded. Record downsells, extra discounts and whether the timer is real.
9. Data: `__export()` returns the step table (`n`, `type`, `content` with options, `input` with the answers given), already merged across transition frames; paste it into `steps`. `__storage()` returns storage and cookies with parsed values, saved quiz answers and A/B keys. `await __netlog(true)` lists JSON calls that look like config, plans, prices or experiments with their price-like fields (`true` re-requests same-origin GETs that ran before injection; it skips tracking URLs). Summarize the useful ones in `network`, including plans or discounts that exist in config but not on screen.
10. Branches: for each further persona, clear state (step 2), reload, inject with that persona and walk again. Use one funnel entry per persona in `data.json` with the same `name` and a `persona` label; the overview then shows a comparison table.
11. Restore the desktop viewport.

## Record per funnel
- Outcome: paywall, partial (order page or app download), account wall, UI gate, dead, refused.
- Pattern: A (web, then in-app paywall), B (web quiz, web payment, app install), C (web capture, SMS or link, in-app activation).
- Quiz length, real questions versus informational screens, input types, progress style, time.
- Data collected and where personalization is reused on results and offer pages.
- Email-gate position; plan reveal before paywall; loader length and content.
- Plans: names, durations, list and charged price, per-day price, default plan. Check per-day prices against the stated period and the renewal wording.
- Anchoring, urgency (timers and whether they are real), trial or intro price and renewal price, guarantee text.
- Social proof near the CTA, CTA copy, payment marks, checkout type if seen, upsells, merchant entity, terms-by-continuing line.
- Discounts vary per run: always give list price, charged price and the run date.
Treat published benchmarks (for example 6 to 12 questions) as a rubric, not facts.

## Paywall detection
Needs 3+ taps, then either 3+ prices with a paywall-like path (pay, checkout, paywall, subscri, purchase, /plan, offer) or plan terms (per day/week/month, billed, trial, cancel anytime, money-back, auto-renew); or 1+ price on a pay/checkout path with plan terms. Prices count with the currency before or after the number (USD, EUR, GBP, AED, د.إ, ر.س, PLN, zł, CHF, R$, ₹ and others). "Get my plan" style buttons are blocked once the page shows 2+ prices, a pay path or plan terms. A currency the pattern does not know disarms both checks: if `new` shows plan cards and `d` stays false, stop the script (`clearInterval(__ap)`) and add the symbol to `CS`. It can fire one step early; confirm with a text read.

## Deliverable (every run)
1. Copy the screenshots in screen order to `<out>/<funnel>/screens/NN.jpg`, first screen first, paywall last. `<out>` is the scratchpad if there is one, otherwise a temp folder.
2. Write `<out>/data.json` following the schema at the top of `build.py`. Fill the `report` block only in Full audit.
3. Run `python3 <skill dir>/build.py <out> --history ~/Documents/funnel-audits/history`. It writes `overview.html` (screenshots embedded, page contract already applied), `report.md` and `<funnel>/contact-sheet.svg` (every screen with number and caption; drag it into Figma, where images and editable captions arrive as separate layers). `--history` keeps each run per funnel (and persona) and adds a "Changes since <date>" section: plans added or removed, list, charged, per-day and renewal prices, default plan, outcome, screen count and facts. Publish `overview.html` as a private artifact and give the link.
4. If a shell is available, copy `<out>` to `~/Downloads/<funnel>-funnel-audit/`. Without a shell, write the page by hand from the template and say the local copy was skipped.
Price monitoring: re-run the same funnels on a schedule (a scheduled task with this skill, or by hand) with the same `--history` folder; the changes section is the monitor.
In the final message: the address used, the link, the folder, the contact sheet, changes since the last run if any, and real prices (struck list price versus charged price). Report results in a table; do not narrate each screen.

## Screenshot quality (why v39 added shot mode)
Blank or faded screenshots usually are not failed image loads. Check `performance.getEntriesByType('resource').filter(e=>e.responseStatus>=400)` before blaming images (403s are often an error-tracking endpoint such as Sentry). Seen causes:
- Bottom-anchored answer options hidden under a cookie banner or cookie-preferences panel: the screen looks empty. Shoot the landing twice, with the banner and after it is closed.
- A screenshot taken during a fade or slide transition: the whole screen looks washed out. Shot mode waits for `document.getAnimations()` to finish and for the heading to be fully opaque.
- The page left scrolled by the script's `scrollIntoView` before a tap: header and progress bar cut off. `__step()` scrolls the window and scrollable containers to the top.
- Emoji used as option icons are text, not images; they render with the system font.

## Known limits
- Button words cover English, Spanish and Portuguese, plus some back and buy words in other languages. Other languages stall: act by hand.
- Not handled: sliders and rulers, `<select>` dropdowns, quizzes inside iframes (Typeform-style embeds), shadow DOM options, canvas or slide-stack options, timed video gates, account walls.
- Shot mode holds forever on a screen whose text changes without digits (rotating testimonials, typing effects): `__step()` returns with `settled` false after its timeout; screenshot and call `__step()` again.
- Countdown text at the top of a screen hides stalls (`s` stays 0). Two-field screens (current and target weight) fill only the first field. Both need a hand fill.
- Without `__persona` it picks the first option on every screen, so the persona can be inconsistent. `pick` only matches visible option text.
- `__paywall()` finds plan cards by price plus duration text; cards that show the duration only as an icon, or plans inside a carousel, need a hand read.
- Prices follow your IP's country.

## Cost
v36, one Full audit of one funnel: 94 tool calls, about 65k output tokens, about 120k tokens of added context. v37, Full audit of two funnels (2026-11-22): about 36 browser calls in total; tokens not measured. v38, Full audit of one funnel with hand-made pauses (2026-12-08): about 60 browser calls. Shot mode costs about two calls per screen (step + screenshot); skip repeated screen types to keep it near 40. v40 replaces the hand-written step table and plan reads with `__export()` and `__paywall()`: about 5 calls instead of 15 at the paywall, and `data.json` needs only the summary, findings and report text.
