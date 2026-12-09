"""Build overview.html and report.md from <out>/data.json.

Usage: python3 build.py <out>

data.json schema (all strings unless noted; optional keys may be omitted):
{
  "date": "YYYY-MM-DD", "mode": "optimized" | "full", "email": "address used",
  "funnels": [{
    "name": "", "url": "", "outcome": "paywall|partial|account wall|UI gate|dead|refused",
    "pattern": "A|B|C", "geo": "country / currency",
    "summary": "one paragraph",
    "plans": [{"name": "", "list": "", "charged": "", "per_day": "", "badge": "", "renews": "", "default": false}],
    "facts": [["label", "value"]],
    "findings": [""], "not_passed": [""],
    "screens": [{"file": "screens/01.jpg", "caption": ""}],   # paths relative to <out>/<funnel name>/ or <out>
    "steps": [{"n": "", "type": "", "content": "", "input": ""}],          # full audit; paste __export() output
    "persona": "",                       # optional: persona or branch label (__persona) for branch comparison
    "network": [{"url": "", "note": ""}],  # optional: config/price calls from __netlog()
    "exit_probe": [""],                  # optional: what __exitProbe() and the back-button test showed
    "report": {"summary": [""], "personalization": [""], "tactics": [["tactic", "what the page does"]],
               "strengths": [""], "weaknesses": [""], "takeaways": [""]}  # full audit
  }]
}
"""
import argparse, base64, datetime, html, json, pathlib, re, struct, sys

E = lambda s: html.escape(str(s or ""))
MAX = 15 * 1024 * 1024


def img(base, f, name):
    for p in (base / name / f, base / f):
        if p.is_file():
            mime = "image/png" if p.suffix.lower() == ".png" else "image/jpeg"
            return f"data:{mime};base64," + base64.b64encode(p.read_bytes()).decode()
    print(f"warning: screenshot not found: {f}", file=sys.stderr)
    return ""


def ul(items):
    return "<ul>" + "".join(f"<li>{E(i)}</li>" for i in items) + "</ul>" if items else ""


def funnel_html(base, f):
    out = [f'<section class="funnel"><h2>{E(f.get("name"))}</h2>']
    pills = [f'Outcome: {f.get("outcome", "")}', f'Pattern {f.get("pattern", "?")}', f.get("geo", "")]
    out.append('<div class="pills">' + "".join(f'<span class="pill">{E(p)}</span>' for p in pills if p.strip())
               + '<span class="pill warn">Nothing purchased</span></div>')
    if f.get("url"):
        out.append(f'<p class="sub" style="overflow-wrap:anywhere">{E(f["url"])}</p>')
    if f.get("summary"):
        out.append(f"<p>{E(f['summary'])}</p>")
    if f.get("plans"):
        rows = "".join(
            f'<tr><td>{E(p.get("name"))}{" (default)" if p.get("default") else ""}</td>'
            f'<td class="n"><s>{E(p.get("list"))}</s></td><td class="n">{E(p.get("charged"))}</td>'
            f'<td class="n">{E(p.get("per_day"))}</td><td>{E(p.get("badge"))}</td><td>{E(p.get("renews"))}</td></tr>'
            for p in f["plans"])
        out.append('<div class="scroll"><table><thead><tr><th>Plan</th><th>List</th><th>Charged</th>'
                   f'<th>Per day</th><th>Badge</th><th>Renews at</th></tr></thead><tbody>{rows}</tbody></table></div>')
    if f.get("screens"):
        figs = "".join(
            f'<figure><img src="{img(base, s["file"], f.get("name", ""))}" alt="{E(s.get("caption"))}" width="200" height="433">'
            f'<figcaption><b>{i:02d}</b> {E(s.get("caption"))}</figcaption></figure>'
            for i, s in enumerate(f["screens"], 1))
        out.append(f'<div class="strip" tabindex="0" aria-label="Screens, scroll sideways">{figs}</div>')
    if f.get("facts"):
        out.append("<dl>" + "".join(f"<div><dt>{E(k)}</dt><dd>{E(v)}</dd></div>" for k, v in f["facts"]) + "</dl>")
    if f.get("changes"):
        out.append(f'<h3>Changes since {E(f.get("changes_since"))}</h3>' + ul(f["changes"]))
    if f.get("findings"):
        out.append("<h3>Findings</h3>" + ul(f["findings"]))
    if f.get("exit_probe"):
        out.append("<h3>Retention probe (exit intent, back button, timers)</h3>" + ul(f["exit_probe"]))
    if f.get("network"):
        out.append("<h3>Config and price calls seen</h3>" + ul(f"{n.get('url', '')} — {n.get('note', '')}" for n in f["network"]))
    if f.get("steps"):
        rows = "".join(f'<tr><td class="n">{E(s.get("n"))}</td><td>{E(s.get("type"))}</td><td>{E(s.get("content"))}</td>'
                       f'<td>{E(s.get("input"))}</td></tr>' for s in f["steps"])
        out.append('<h3>Screen by screen</h3><div class="scroll"><table><thead><tr><th>#</th><th>Type</th>'
                   f'<th>Content</th><th>Options or input</th></tr></thead><tbody>{rows}</tbody></table></div>')
    r = f.get("report") or {}
    if r:
        for key, title in (("summary", "Executive summary"), ("personalization", "Personalization")):
            if r.get(key):
                out.append(f"<h3>{title}</h3>" + "".join(f"<p>{E(p)}</p>" for p in r[key]))
        if r.get("tactics"):
            rows = "".join(f"<tr><td>{E(a)}</td><td>{E(b)}</td></tr>" for a, b in r["tactics"])
            out.append('<h3>Psychological tactics</h3><div class="scroll"><table><thead><tr><th>Tactic</th>'
                       f"<th>What the page does</th></tr></thead><tbody>{rows}</tbody></table></div>")
        out.append('<div class="two"><div><h3>Strengths</h3>' + ul(r.get("strengths", []))
                   + '</div><div><h3>Weaknesses and opportunities</h3>' + ul(r.get("weaknesses", [])) + "</div></div>")
        if r.get("takeaways"):
            out.append("<h3>Key takeaways</h3>" + ul(r["takeaways"]))
    if f.get("not_passed"):
        out.append("<h3>What the script could not pass</h3>" + ul(f["not_passed"]))
    out.append("</section>")
    return "\n".join(out)


def md_list(items):
    return "".join(f"- {i}\n" for i in items)


def funnel_md(f):
    m = [f"## {f.get('name')}\n", f"Outcome: {f.get('outcome')} · Pattern {f.get('pattern', '?')} · {f.get('geo', '')}\n"]
    if f.get("url"):
        m.append(f"URL: `{f['url']}`\n")
    if f.get("summary"):
        m.append(f"{f['summary']}\n")
    if f.get("plans"):
        m.append("| Plan | List | Charged | Per day | Badge | Renews at |\n|---|---|---|---|---|---|")
        for p in f["plans"]:
            m.append(f"| {p.get('name')}{' (default)' if p.get('default') else ''} | ~~{p.get('list', '')}~~ | "
                     f"{p.get('charged', '')} | {p.get('per_day', '')} | {p.get('badge', '')} | {p.get('renews', '')} |")
        m.append("")
    for k, v in f.get("facts", []):
        m.append(f"- **{k}:** {v}")
    m.append("")
    if f.get("changes"):
        m.append(f"### Changes since {f.get('changes_since')}\n" + md_list(f["changes"]))
    if f.get("findings"):
        m.append("### Findings\n" + md_list(f["findings"]))
    if f.get("exit_probe"):
        m.append("### Retention probe\n" + md_list(f["exit_probe"]))
    if f.get("network"):
        m.append("### Config and price calls seen\n" + md_list(f"`{n.get('url', '')}` — {n.get('note', '')}" for n in f["network"]))
    if f.get("steps"):
        m.append("### Screen by screen\n| # | Type | Content | Options or input |\n|---|---|---|---|")
        m += [f"| {s.get('n')} | {s.get('type')} | {s.get('content')} | {s.get('input')} |" for s in f["steps"]]
        m.append("")
    r = f.get("report") or {}
    for key, title in (("summary", "Executive summary"), ("personalization", "Personalization")):
        if r.get(key):
            m.append(f"### {title}\n" + "\n\n".join(r[key]) + "\n")
    if r.get("tactics"):
        m.append("### Psychological tactics\n| Tactic | What the page does |\n|---|---|")
        m += [f"| {a} | {b} |" for a, b in r["tactics"]]
        m.append("")
    for key, title in (("strengths", "Strengths"), ("weaknesses", "Weaknesses and opportunities"), ("takeaways", "Key takeaways")):
        if r.get(key):
            m.append(f"### {title}\n" + md_list(r[key]))
    if f.get("not_passed"):
        m.append("### What the script could not pass\n" + md_list(f["not_passed"]))
    return "\n".join(m)


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", str(s or "funnel").lower()).strip("-") or "funnel"


def jpeg_size(b):
    """Width and height of a JPEG or PNG from its header (no Pillow needed)."""
    if b[:8] == b"\x89PNG\r\n\x1a\n":
        return struct.unpack(">II", b[16:24])
    i = 2
    while i < len(b) - 9:
        if b[i] != 0xFF:
            i += 1
            continue
        m = b[i + 1]
        if m in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
            h, w = struct.unpack(">HH", b[i + 5:i + 9])
            return w, h
        i += 2 + struct.unpack(">H", b[i + 2:i + 4])[0]
    return 375, 812


def wrap(t, n):
    words, lines, cur = str(t or "").split(), [], ""
    for w in words:
        if len(cur) + len(w) + 1 > n:
            lines.append(cur)
            cur = w
        else:
            cur = (cur + " " + w).strip()
    return lines + ([cur] if cur else [])


def contact_sheet(base, f, cols=6, w=300):
    """One SVG per funnel: every screen in order with its number and caption. Drag it into Figma: images and
    captions arrive as separate layers (captions stay editable text)."""
    shots = []
    for s in f.get("screens", []):
        for p in (base / f.get("name", "") / s["file"], base / s["file"]):
            if p.is_file():
                b = p.read_bytes()
                shots.append((b, jpeg_size(b), s.get("caption", ""), p.suffix.lower()))
                break
    if not shots:
        return None
    gap, cap_h, head = 32, 96, 90
    cell_h = max(int(w * h / wd) for _, (wd, h), _, _ in shots)
    rows = (len(shots) + cols - 1) // cols
    W = gap + cols * (w + gap)
    H = head + rows * (cell_h + cap_h + gap) + gap
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{W}" height="{H}" viewBox="0 0 {W} {H}">',
         f'<rect width="{W}" height="{H}" fill="#f2f5f5"/>',
         f'<text x="{gap}" y="52" font-family="Inter, Helvetica, Arial, sans-serif" font-size="30" font-weight="700" fill="#14201f">{E(f.get("name"))} funnel · {len(shots)} screens</text>']
    for i, (b, (wd, h), cap, ext) in enumerate(shots):
        x = gap + (i % cols) * (w + gap)
        y = head + (i // cols) * (cell_h + cap_h + gap)
        ih = int(w * h / wd)
        mime = "image/png" if ext == ".png" else "image/jpeg"
        o.append(f'<g id="screen-{i + 1:02d}"><rect x="{x - 1}" y="{y - 1}" width="{w + 2}" height="{ih + 2}" rx="14" fill="#d6dfdf"/>'
                 f'<image x="{x}" y="{y}" width="{w}" height="{ih}" href="data:{mime};base64,{base64.b64encode(b).decode()}"/>')
        ty = y + ih + 26
        o.append(f'<text x="{x}" y="{ty}" font-family="Inter, Helvetica, Arial, sans-serif" font-size="15" fill="#14201f">'
                 f'<tspan font-weight="700">{i + 1:02d} </tspan>')
        for j, line in enumerate(wrap(cap, 38)[:4]):
            o.append(f'<tspan>{E(line)}</tspan>' if j == 0 else f'<tspan x="{x}" dy="19">{E(line)}</tspan>')
        o.append("</text></g>")
    o.append("</svg>")
    out = base / f.get("name", "") / "contact-sheet.svg" if (base / f.get("name", "")).is_dir() else base / f"{slug(f.get('name'))}-contact-sheet.svg"
    out.write_text("\n".join(o), encoding="utf-8")
    return out


PRICE_FIELDS = ("list", "charged", "per_day", "renews", "badge")
IGNORE_FACTS = {"run date", "email used", "time to paywall"}


def diff_runs(prev, cur):
    ch = []
    if prev.get("outcome") != cur.get("outcome"):
        ch.append(f"Outcome: {prev.get('outcome')} → {cur.get('outcome')}")
    pp = {p.get("name"): p for p in prev.get("plans", [])}
    cp = {p.get("name"): p for p in cur.get("plans", [])}
    for n in cp.keys() - pp.keys():
        ch.append(f"New plan: {n} ({cp[n].get('charged')}, renews {cp[n].get('renews')})")
    for n in pp.keys() - cp.keys():
        ch.append(f"Plan removed: {n} (was {pp[n].get('charged')})")
    for n in cp.keys() & pp.keys():
        for k in PRICE_FIELDS:
            if (pp[n].get(k) or "") != (cp[n].get(k) or ""):
                ch.append(f"{n} {k}: {pp[n].get(k) or '—'} → {cp[n].get(k) or '—'}")
        if bool(pp[n].get("default")) != bool(cp[n].get("default")):
            ch.append(f"{n} default: {bool(pp[n].get('default'))} → {bool(cp[n].get('default'))}")
    a, b = len(prev.get("steps", [])), len(cur.get("steps", []))
    if a and b and a != b:
        ch.append(f"Screens logged: {a} → {b}")
    pf, cf = dict(map(tuple, prev.get("facts", []))), dict(map(tuple, cur.get("facts", [])))
    for k in cf:
        if k.lower() not in IGNORE_FACTS and k in pf and pf[k] != cf[k]:
            ch.append(f"{k}: {pf[k]} → {cf[k]}")
    return ch


def history(root, data):
    """Save each funnel's data under <root>/<funnel>/<date>.json and attach changes against the previous run."""
    root = pathlib.Path(root).expanduser()
    date = data.get("date") or datetime.date.today().isoformat()
    for f in data.get("funnels", []):
        d = root / slug(f.get("name") + ("-" + f["persona"] if f.get("persona") else ""))
        d.mkdir(parents=True, exist_ok=True)
        prev = sorted(p for p in d.glob("*.json") if p.stem < date)
        slim = {k: v for k, v in f.items() if k not in ("screens", "changes", "changes_since")}
        (d / f"{date}.json").write_text(json.dumps(slim, ensure_ascii=False, indent=1), encoding="utf-8")
        if prev:
            f["changes_since"] = prev[-1].stem
            f["changes"] = diff_runs(json.loads(prev[-1].read_text(encoding="utf-8")), f) or ["No changes in plans, prices, outcome or facts."]
        print(f"history: {d / (date + '.json')}" + (f" (compared with {prev[-1].stem})" if prev else " (first run)"))


def comparison(funnels):
    if len(funnels) < 2:
        return "", ""
    def plans(f):
        return "; ".join(f"{p.get('name')}{'*' if p.get('default') else ''} {p.get('charged')}→{p.get('renews') or '?'}" for p in f.get("plans", []))
    rows = [(f.get("name"), f.get("persona", ""), f.get("outcome"), str(len(f.get("steps", [])) or ""), plans(f)) for f in funnels]
    h = ('<section class="funnel"><h2>Comparison</h2><p class="sub">One row per funnel or branch. * marks the default plan.</p>'
         '<div class="scroll"><table><thead><tr><th>Funnel</th><th>Persona / branch</th><th>Outcome</th><th>Screens</th>'
         '<th>Plans (charged → renews)</th></tr></thead><tbody>'
         + "".join("<tr>" + "".join(f"<td>{E(c)}</td>" for c in r) + "</tr>" for r in rows) + "</tbody></table></div></section>")
    m = ("## Comparison\n\n| Funnel | Persona / branch | Outcome | Screens | Plans (charged → renews) |\n|---|---|---|---|---|\n"
         + "\n".join("| " + " | ".join(str(c) for c in r) + " |" for r in rows) + "\n")
    return h, m


def main():
    ap = argparse.ArgumentParser(description="Build overview.html, report.md and contact sheets from <out>/data.json")
    ap.add_argument("out")
    ap.add_argument("--history", help="folder that keeps every run per funnel; adds 'Changes since' sections")
    ap.add_argument("--no-sheet", action="store_true", help="skip the contact-sheet SVG")
    a = ap.parse_args()
    base = pathlib.Path(a.out).resolve()
    data = json.loads((base / "data.json").read_text(encoding="utf-8"))
    funnels = data.get("funnels", [])
    if a.history:
        history(a.history, data)
    cmp_html, cmp_md = comparison(funnels)
    tpl = (pathlib.Path(__file__).parent / "templates" / "overview.html").read_text(encoding="utf-8")
    title = "Funnel Audit Overview" if len(funnels) != 1 else f"{funnels[0].get('name', 'Funnel')} Funnel Audit"
    eyebrow = f"{data.get('mode', 'optimized')} audit · {data.get('date', '')} · {len(funnels)} funnel(s)"
    sub = f"Mobile viewport 375x812. Fake data; email used: {data.get('email', 'not recorded')}. Never purchased."
    page = (tpl.replace("{{TITLE}}", E(title)).replace("{{EYEBROW}}", E(eyebrow)).replace("{{SUBTITLE}}", E(sub))
            .replace("{{CONTENT}}", cmp_html + "\n".join(funnel_html(base, f) for f in funnels)))
    (base / "overview.html").write_text(page, encoding="utf-8")
    md = f"# {title}\n\n{eyebrow}\n\n{sub}\n\n" + cmp_md + "\n\n".join(funnel_md(f) for f in funnels)
    (base / "report.md").write_text(md, encoding="utf-8")
    size = len(page.encode())
    print(f"overview.html {size:,} bytes, report.md {len(md.encode()):,} bytes")
    if not a.no_sheet:
        for f in funnels:
            p = contact_sheet(base, f)
            if p:
                print(f"contact sheet: {p} ({p.stat().st_size:,} bytes)")
    if size > MAX:
        print("warning: page over 15 MB; drop screenshots or lower their scale", file=sys.stderr)


if __name__ == "__main__":
    main()
