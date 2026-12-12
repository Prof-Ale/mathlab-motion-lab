#!/usr/bin/env python3
"""
Auditoria visual e funcional da demonstração da função quadrática (PR #3).

Requisitos (fora do npm, não fazem parte de package.json): Python 3, playwright (com Chromium) e Pillow.
Uso, a partir da raiz do repositório:

    python3 -m http.server 8765 --bind 127.0.0.1 &
    python3 tests/visual-audit/capture-pr3.py outputs/validacao-visual-pr3-v2

Gera as dez capturas (5 resoluções x 44,9 s e 45 s), audit-results.json e verifica:
  - rótulos medidos com a fonte real do navegador e conferidos nos pixels da captura;
  - nenhuma cor da curva dentro de qualquer retângulo de texto;
  - curva, raízes, vértice e intercepto nas posições matemáticas corretas;
  - controles: reproduzir, pausar, retomar, reiniciar, buscar e reprodução até o final;
  - console, erros de página e requisições.
"""
import json, math, sys, os, subprocess
from playwright.sync_api import sync_playwright
from PIL import Image

URL = "http://127.0.0.1:8765/examples/funcao-quadratica/index.html"
SIZES = [(1920, 1080), (1366, 768), (1024, 768), (768, 1024), (390, 844)]
TIMES = [(44.9, "44_9s"), (45, "45s")]
OUT = sys.argv[1] if len(sys.argv) > 1 else "outputs/validacao-visual-pr3-v2"
BLUE, RED, AMBER, GREEN, TEXT = (23, 105, 170), (196, 77, 54), (209, 138, 36), (33, 134, 91), (38, 53, 72)

LAYOUT_JS = """async () => {
  const L = await import('/examples/funcao-quadratica/layout.js');
  const M = await import('/src/core/labels.js');
  const S = await import('/examples/funcao-quadratica/model.js');
  const canvas = document.querySelector('#film');
  const measure = M.createMeasure(document.createElement('canvas').getContext('2d'));
  const rect = canvas.getBoundingClientRect();
  const l = L.createQuadraticLayout({width: Math.round(rect.width), scenes: S.scenes, measure});
  const ts = l.type, labels = [];
  const add = (kind, text, r) => labels.push({kind, text, x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1});
  l.xTicks.forEach(t => add('xTick', t.text, t.rect)); l.yTicks.forEach(t => add('yTick', t.text, t.rect));
  add('xName', 'x', l.xName.rect); add('yName', 'y', l.yName.rect);
  Object.values(l.pointLabels).forEach(p => add('point', p.text, p.rect));
  l.legend.forEach(i => { const w = measure(i.text, ts.point, 600);
    add('legend', i.text, {x0: i.textX, y0: i.textY - ts.point * 0.5, x1: i.textX + w, y1: i.textY + ts.point * 0.5}); });
  const cw = measure('MathLab Motion Lab', ts.credit, 400);
  add('credit', 'MathLab Motion Lab', {x0: l.credit.x, y0: l.credit.y - ts.credit * 0.5, x1: l.credit.x + cw, y1: l.credit.y + ts.credit * 0.5});
  l.text.closing.title.forEach((line, i) => { const w = measure(line, ts.title, 700), y = l.header.titleTop + i * l.header.titleLH;
    add('title', line, {x0: l.header.titleX, y0: y, x1: l.header.titleX + w, y1: y + l.header.titleLH}); });
  const nTitle = Math.max(...Object.values(l.text).map(t => t.title.length));
  const toScreen = l.viewport.toScreen;
  const curve = []; for (let x = -0.4; x <= 4.4001; x += 0.2) curve.push({x, ...toScreen(x, x*x - 4*x + 3)});
  const controls = document.querySelector('.controls').getBoundingClientRect(), note = document.querySelector('.note').getBoundingClientRect();
  return {
    canvas: {x: rect.x, y: rect.y, w: rect.width, h: rect.height},
    controls: {top: controls.top, bottom: controls.bottom, left: controls.left, right: controls.right},
    note: {bottom: note.bottom},
    page: {scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth, scrollH: document.documentElement.scrollHeight, innerH: innerHeight, innerW: innerWidth},
    labelMode: l.labelMode, diagnostics: l.diagnostics, plot: l.plot, height: l.height,
    type: Object.fromEntries(Object.entries(ts).filter(([k]) => ['title','subtitle','tick','point','axisName','credit','curve'].includes(k)).map(([k, v]) => [k, Math.round(v * 100) / 100])),
    titleBottom: l.header.titleTop + nTitle * l.header.titleLH,
    labels, curve,
    points: {root1: l.points.root1, root3: l.points.root3, vertex: l.points.vertex, intercept: l.points.intercept},
    dotRadius: l.dotRadius, symmetryX: l.symmetry.x, plotTop: l.plot.top,
    legendSwatches: l.legend.map(i => ({key: i.key, x: i.swatchX, y: i.swatchY}))
  };
}"""

def dist(a, b): return math.sqrt(sum((x - y) ** 2 for x, y in zip(a, b)))

def near(img, x, y, color, radius=2, tol=45):
    best = 1e9
    for dx in range(-radius, radius + 1):
        for dy in range(-radius, radius + 1):
            px, py = int(round(x + dx)), int(round(y + dy))
            if 0 <= px < img.width and 0 <= py < img.height:
                best = min(best, dist(img.getpixel((px, py))[:3], color))
    return best <= tol

def count(img, box, color, tol):
    x0, y0, x1, y1 = [int(round(v)) for v in box]
    x0, y0 = max(0, x0), max(0, y0); x1, y1 = min(img.width, x1), min(img.height, y1)
    n = 0
    for x in range(x0, x1):
        for y in range(y0, y1):
            if dist(img.getpixel((x, y))[:3], color) <= tol: n += 1
    return n

def analyse(png, info):
    img = Image.open(png).convert("RGB"); cx, cy = info["canvas"]["x"], info["canvas"]["y"]
    res = {"image_size": [img.width, img.height], "labels_checked": 0, "failures": []}
    for lab in info["labels"]:
        box = (cx + lab["x0"] - 1, cy + lab["y0"] - 1, cx + lab["x1"] + 1, cy + lab["y1"] + 1)
        res["labels_checked"] += 1
        if lab["x0"] < 0 or lab["y0"] < 0 or lab["x1"] > info["canvas"]["w"] or lab["y1"] > info["canvas"]["h"]:
            res["failures"].append(f"{lab['kind']} '{lab['text']}' fora do canvas")
        if box[0] < 0 or box[1] < 0 or box[2] > info["page"]["innerW"] or box[3] > info["page"]["innerH"]:
            res["failures"].append(f"{lab['kind']} '{lab['text']}' fora da janela")
        if count(img, box, BLUE, 30) > 0:
            res["failures"].append(f"cor da curva dentro do retângulo de {lab['kind']} '{lab['text']}'")
        if count(img, box, TEXT, 70) + count(img, box, (83, 98, 115), 40) + count(img, box, (23, 43, 77), 40) == 0:
            res["failures"].append(f"texto não desenhado em {lab['kind']} '{lab['text']}'")
    # Amostras sob um ponto colorido (x = 0, 1, 2, 3) são ignoradas: ali o ponto cobre a linha de propósito.
    def under_dot(c):
        return any(math.hypot(c["x"] - p["x"], c["y"] - p["y"]) <= info["dotRadius"][k] + 1 for k, p in info["points"].items())
    samples = [c for c in info["curve"] if not under_dot(c)]
    bad = [c for c in samples if not near(img, cx + c["x"], cy + c["y"], BLUE, 2, 60)]
    res["curve_samples"] = len(samples); res["curve_samples_off_curve"] = len(bad)
    if bad: res["failures"].append(f"{len(bad)} amostras de f(x) sem pixel da curva")
    for key, color in (("root1", RED), ("root3", RED), ("vertex", AMBER), ("intercept", GREEN)):
        p = info["points"][key]
        if not near(img, cx + p["x"], cy + p["y"], color, 2, 40): res["failures"].append(f"ponto {key} ausente ou fora do lugar")
    # eixo de simetria: coluna x=2 contém pixels âmbar acima do eixo x
    column = count(img, (cx + info["symmetryX"] - 2, cy + info["plot"]["top"], cx + info["symmetryX"] + 2, cy + info["points"]["root1"]["y"] - 4), AMBER, 40)
    res["symmetry_axis_pixels"] = column
    if column == 0: res["failures"].append("eixo de simetria não encontrado em x=2")
    gap = info["plotTop"] - info["titleBottom"]
    res["gap_title_to_plot_css_px"] = round(gap, 1)
    if gap < info["type"]["axisName"] * 1.5: res["failures"].append("folga título-gráfico insuficiente")
    credit = next(l for l in info["labels"] if l["kind"] == "credit")
    res["credit_clearance_below_plot_css_px"] = round(credit["y0"] - info["plot"]["bottom"], 1)
    legend_bottom = max([l["y1"] for l in info["labels"] if l["kind"] == "legend"] + [info["plot"]["bottom"]])
    if credit["y0"] < legend_bottom + 4: res["failures"].append("crédito encostado na legenda ou no gráfico")
    res["pass"] = not res["failures"]
    return res

def read_time(page): return float(page.inner_text("#time").replace(",", ".").split()[0])

def set_time(page, t):
    page.evaluate("t=>{const s=document.querySelector('#seek');s.value=String(t);s.dispatchEvent(new Event('input',{bubbles:true}));}", t)
    page.wait_for_timeout(120)

def functional(page):
    r, ok = {}, True
    def rec(name, passed, detail):
        nonlocal ok; ok = ok and passed; r[name] = {"pass": passed, "detail": detail}
    page.click("#restart"); rec("restart_inicial", read_time(page) == 0.0, page.inner_text("#time"))
    page.click("#play"); page.wait_for_timeout(1200); t_play = read_time(page)
    rec("play", 0.8 <= t_play <= 1.6, f"0 -> {t_play:.2f} s em ~1,2 s")
    page.click("#pause"); t1 = read_time(page); page.wait_for_timeout(500); t2 = read_time(page)
    rec("pause", t1 == t2 and t1 > 0, f"pausou em {t1:.2f} s e permaneceu em {t2:.2f} s")
    page.click("#play"); page.wait_for_timeout(600); t3 = read_time(page)
    rec("resume", t3 > t1 + 0.3 and t3 - t1 < 1.2, f"retomou de {t1:.2f} s e chegou a {t3:.2f} s (não voltou a 0)")
    page.click("#restart"); page.wait_for_timeout(300); t4 = read_time(page)
    rec("restart", t4 == 0.0, f"{t4:.2f} s e permaneceu parado")
    set_time(page, 28); rec("seek_28", page.inner_text("#time") == "28,00 s", page.inner_text("#time"))
    page.click("#play"); page.wait_for_timeout(300); set_time(page, 12.5); t5 = read_time(page); page.wait_for_timeout(300)
    rec("seek_durante_reproducao_pausa", read_time(page) == t5 == 12.5, f"{t5:.2f} s e sem avanço")
    set_time(page, 44.4); page.click("#play"); page.wait_for_timeout(900)
    t6 = read_time(page); rec("reproducao_ate_o_final", t6 == 45.0, f"readout {page.inner_text('#time')}")
    page.wait_for_timeout(300); rec("final_permanece_parado", read_time(page) == 45.0, page.inner_text("#time"))
    page.click("#play"); page.wait_for_timeout(400); t7 = read_time(page)
    rec("play_no_final_reinicia", 0 < t7 < 1.0, f"após reproduzir no final: {t7:.2f} s")
    page.click("#pause"); set_time(page, 45); rec("seek_45", page.inner_text("#time") == "45,00 s", page.inner_text("#time"))
    return r, ok

def main():
    os.makedirs(OUT, exist_ok=True)
    captures, results, all_ok = [], [], True
    env = {}
    with sync_playwright() as p:
        browser = p.chromium.launch(); env["chromium"] = browser.version
        for (w, h) in SIZES:
            page = browser.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
            console, errors, failed, responses = [], [], [], []
            page.on("console", lambda m, c=console: c.append(f"{m.type}: {m.text}"))
            page.on("pageerror", lambda e, x=errors: x.append(str(e)))
            page.on("requestfailed", lambda rq, f=failed: f.append(rq.url))
            page.on("response", lambda rs, a=responses: a.append((rs.url, rs.status)))
            page.goto(URL); page.wait_for_timeout(400)
            for (t, tag) in TIMES:
                set_time(page, t)
                png = f"{OUT}/{w}x{h}-{tag}.png"; page.screenshot(path=png)
                info = page.evaluate(LAYOUT_JS); a = analyse(png, info)
                a.update({"resolution": f"{w}x{h}", "requested_time_s": t, "file": os.path.basename(png), "ui_time_readout": page.inner_text("#time"),
                          "canvas_rect_css_px": {k: round(v, 2) for k, v in info["canvas"].items()}, "label_mode": info["labelMode"],
                          "layout_diagnostics": info["diagnostics"], "type_sizes_css_px": info["type"],
                          "horizontal_overflow": info["page"]["scrollW"] > info["page"]["clientW"],
                          "controls_visible_without_scroll": info["controls"]["bottom"] <= h, "note_visible_without_scroll": info["note"]["bottom"] <= h,
                          "page_scroll_height": info["page"]["scrollH"], "plot_css_px": {"w": round(info["plot"]["width"], 1), "h": round(info["plot"]["height"], 1)}})
                if a["horizontal_overflow"]: a["failures"].append("overflow horizontal"); a["pass"] = False
                if not a["controls_visible_without_scroll"]: a["failures"].append("controles abaixo da dobra"); a["pass"] = False
                captures.append(a); all_ok = all_ok and a["pass"]
            fr, fok = functional(page)
            results.append({"resolution": f"{w}x{h}", "functional": fr, "functional_pass": fok,
                            "console_messages": console, "page_errors": errors, "failed_requests": failed,
                            "http_responses": len(responses), "http_non_200": [r for r in responses if r[1] != 200]})
            all_ok = all_ok and fok and not console and not errors and not failed and not [r for r in responses if r[1] >= 400]
            page.close()
        # evidência extra: tela com densidade 2x (celulares reais) e rotação/redimensionamento
        page = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2); page.goto(URL); page.wait_for_timeout(300); set_time(page, 45)
        page.screenshot(path=f"{OUT}/extra-390x844-45s-dpr2.png"); page.close()
        page = browser.new_page(viewport={"width": 1366, "height": 768}); errs = []
        page.on("pageerror", lambda e: errs.append(str(e))); page.on("console", lambda m: errs.append(m.text) if m.type in ("error", "warning") else None)
        page.goto(URL); set_time(page, 45); sizes = []
        for (w, h) in [(1024, 768), (390, 844), (768, 1024), (1366, 768)]:
            page.set_viewport_size({"width": w, "height": h}); page.wait_for_timeout(250)
            i = page.evaluate(LAYOUT_JS); sizes.append({"viewport": f"{w}x{h}", "canvas": [round(i["canvas"]["w"]), round(i["canvas"]["h"])], "label_mode": i["labelMode"], "controls_visible": i["controls"]["bottom"] <= h})
        resize = {"steps": sizes, "errors": errs}; page.close(); browser.close()
    commit = subprocess.run(["git", "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip()
    status = subprocess.run(["git", "status", "--porcelain", "--", "src", "examples", "tests"], capture_output=True, text=True).stdout.strip()
    audit = {"schema": "2", "repository": "Prof-Ale/mathlab-motion-lab", "branch": "fix/final-scene-rendering-qa", "pull_request": 3,
             "head_commit_validated": commit, "code_tree_clean_during_validation": status == "",
             "environment": {**env, "node": subprocess.run(["node", "--version"], capture_output=True, text=True).stdout.strip(), "url": URL, "device_scale_factor": 1,
                             "screenshot": "viewport (full_page=False); instante definido pelo controle #seek"},
             "automatic_checks_all_pass": all_ok, "captures": captures, "browser_runs": results, "viewport_changes_without_reload": resize}
    json.dump(audit, open(f"{OUT}/audit-results.json", "w"), ensure_ascii=False, indent=2)
    print(json.dumps({"all_ok": all_ok, "captures": [(c["resolution"], c["requested_time_s"], c["pass"], c["label_mode"], c["failures"]) for c in captures],
                      "functional": [(r["resolution"], r["functional_pass"]) for r in results],
                      "console/errors/failed": [(r["resolution"], len(r["console_messages"]), len(r["page_errors"]), len(r["failed_requests"]), r["http_non_200"]) for r in results],
                      "resize": resize}, ensure_ascii=False, indent=1))
    return 0 if all_ok else 1

if __name__ == "__main__": sys.exit(main())
