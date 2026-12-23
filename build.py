#!/usr/bin/env python3
"""Genera el sitio Puntual en docs/ a partir de src/.

Uso:  python3 build.py
Cada página en src/pages/*.html empieza con un bloque de datos:
<!--META
{ "path": "gratificacion/", "title": "...", "description": "...", "nav": "beneficios", "script": "gratificacion.js",
  "crumbs": [["Beneficios", "beneficios/"]], "faq": [["¿Pregunta?", "<p>Respuesta</p>"]] }
-->
Marcadores disponibles dentro de las páginas: {{BASE}}, {{ICON:nombre}}, {{FAQ}}, {{UPDATED}}, {{UPDATED_ISO}}.
"""
import hashlib
import html
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).parent
SRC = ROOT / "src"
OUT = ROOT / "docs"

SITE = {
    "name": "Puntual",
    "base": "/puntual/",  # con dominio propio: "/"
    "url": "https://jobesoaimitumafocus.github.io/puntual",
    "updated": "23 de diciembre de 2026",
    "updated_iso": "2026-12-23",
    "index": False,  # beta: no aparecer en Google todavía
    "theme": "#0f7a5f",
}

# Iconos de línea (24×24, trazo 2). Dibujados para Puntual.
ICONS = {
    "calendar": '<rect x="3" y="4.5" width="18" height="16" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="M7.5 13.5h2M11 13.5h2M14.5 13.5h2M7.5 17h2M11 17h2"/>',
    "gift": '<rect x="3.5" y="8" width="17" height="4.5" rx="1.2"/><path d="M5 12.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6.5M12 8v12.5"/><path d="M12 8S10.6 3.5 8 3.5a2.25 2.25 0 0 0 0 4.5h4ZM12 8s1.4-4.5 4-4.5a2.25 2.25 0 0 1 0 4.5h-4Z"/>',
    "vault": '<rect x="3" y="4" width="18" height="15" rx="2.5"/><circle cx="12" cy="11.5" r="3.5"/><path d="M12 8v1M12 14v1M15.5 11.5h-1M9.5 11.5h-1M6 19v1.5M18 19v1.5"/>',
    "briefcase": '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8.5 7V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V7M3 12.5h18M11 12.5v2h2v-2"/>',
    "graduation": '<path d="M2.5 9 12 4.5 21.5 9 12 13.5 2.5 9Z"/><path d="M6.5 11v4.5c0 1.4 2.5 3 5.5 3s5.5-1.6 5.5-3V11M21.5 9v5.5"/>',
    "basket": '<path d="M3 10h18l-1.6 8.1a2 2 0 0 1-2 1.6H6.6a2 2 0 0 1-2-1.6L3 10Z"/><path d="m7.5 10 3-6M16.5 10l-3-6M9 14v2.5M12 14v2.5M15 14v2.5"/>',
    "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
    "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    "globe": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z"/>',
    "shield": '<path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6L12 3Z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>',
    "lock": '<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    "book": '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5M8.5 7.5h7"/>',
    "check": '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    "check-circle": '<circle cx="12" cy="12" r="9"/><path d="m8.2 12.3 2.6 2.6 5-5.3"/>',
    "arrow-right": '<path d="M5 12h14M13 6l6 6-6 6"/>',
    "chevron-down": '<path d="m6 9 6 6 6-6"/>',
    "plus": '<path d="M12 5v14M5 12h14"/>',
    "x": '<path d="M6 6l12 12M18 6 6 18"/>',
    "menu": '<path d="M4 7h16M4 12h16M4 17h16"/>',
    "trash": '<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l.8 12.2a1.5 1.5 0 0 0 1.5 1.3h6.4a1.5 1.5 0 0 0 1.5-1.3L17.5 7M10 11v6M14 11v6"/>',
    "copy": '<rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/>',
    "print": '<path d="M7 9V3.5h10V9"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/>',
    "download": '<path d="M12 4v11M7 10.5l5 5 5-5M4.5 20h15"/>',
    "share": '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1"/>',
    "info": '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.2"/>',
    "alert": '<path d="M10.3 4.2 2.7 17.5A2 2 0 0 0 4.4 20.5h15.2a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z"/><path d="M12 9.5v4.5M12 17v.2"/>',
    "bell": '<path d="M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 2H4.5l1.5-2Z"/><path d="M10 21h4"/>',
    "calculator": '<rect x="4.5" y="2.5" width="15" height="19" rx="2.5"/><path d="M8 6.5h8v3H8zM8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01"/>',
    "list": '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    "scale": '<path d="M12 3.5v17M7 20.5h10M5 7.5h14M5 7.5 2.5 13.5a2.8 2.8 0 0 0 5 0L5 7.5ZM19 7.5l-2.5 6a2.8 2.8 0 0 0 5 0L19 7.5Z"/>',
    "refresh": '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4"/>',
    "whatsapp": None,  # relleno, ver abajo
}

WHATSAPP = ('<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12.04 2.5a9.43 9.43 0 0 0-8.1 14.25L2.6 21.5l4.9-1.29A9.43 9.43 0 1 0 12.04 2.5Zm0 17.2a7.8 7.8 0 0 1-3.97-1.09l-.28-.17-2.92.77.78-2.84-.19-.29a7.8 7.8 0 1 1 6.58 3.62Zm4.28-5.84c-.23-.12-1.38-.68-1.6-.76-.21-.08-.37-.12-.53.12-.16.23-.6.76-.74.92-.14.16-.27.18-.5.06a6.4 6.4 0 0 1-1.88-1.16 7.06 7.06 0 0 1-1.3-1.62c-.14-.23-.02-.36.1-.47.1-.1.23-.27.35-.41.12-.14.16-.23.23-.39.08-.16.04-.29-.02-.41-.06-.12-.53-1.27-.72-1.74-.19-.46-.38-.39-.53-.4h-.45a.86.86 0 0 0-.62.29 2.6 2.6 0 0 0-.82 1.94 4.52 4.52 0 0 0 .95 2.4 10.37 10.37 0 0 0 3.97 3.5c.55.24.99.38 1.32.49.56.18 1.06.15 1.46.09.45-.07 1.38-.56 1.57-1.1.2-.55.2-1.02.14-1.11-.06-.1-.21-.16-.45-.27Z"/></svg>')


def icon(name, cls=""):
    if name == "whatsapp":
        return WHATSAPP
    path = ICONS[name]
    c = f' class="{cls}"' if cls else ""
    return (f'<svg{c} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" '
            f'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{path}</svg>')


BRAND_MARK = ('<svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true">'
              '<rect width="32" height="32" rx="9" fill="#0f7a5f"/>'
              '<circle cx="16" cy="16.5" r="8.5" fill="none" stroke="#fff" stroke-width="2.4"/>'
              '<path d="M16 16.5V11.2" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>'
              '<circle cx="16" cy="16.5" r="1.9" fill="#fff"/>'
              '<circle cx="24.6" cy="7.4" r="3" fill="#f2b33d"/></svg>')

# Navegación principal
NAV = [
    ("feriados", "Feriados", "feriados/"),
    ("beneficios", "Gratificación y CTS", "beneficios/"),
    ("mensualidades", "Mensualidades", "mensualidades/"),
    ("canastas", "Canastas", "canastas/"),
]

MENU = [
    ("Feriados", [
        ("Feriados 2027", "feriados/", "7 países"),
        ("Comparar países", "feriados/comparar/", ""),
        ("Feriado trabajado", "feriado-trabajado/", "Perú"),
    ]),
    ("Beneficios laborales", [
        ("Gratificación", "gratificacion/", "Perú"),
        ("CTS", "cts/", "Perú"),
        ("Liquidación", "liquidacion/", "Perú"),
        ("Aguinaldo", "aguinaldo-mexico/", "México"),
        ("Prima de servicios", "prima-colombia/", "Colombia"),
        ("Aguinaldo (SAC)", "aguinaldo-argentina/", "Argentina"),
        ("Décimo tercero y cuarto", "decimos-ecuador/", "Ecuador"),
        ("Aguinaldo", "aguinaldo-bolivia/", "Bolivia"),
    ]),
    ("Familia y negocio", [
        ("Mensualidades universitarias", "mensualidades/", ""),
        ("Cotizador de canastas", "canastas/", ""),
    ]),
]

FOOTER = [
    ("Feriados", [("Feriados 2027", "feriados/"), ("Comparar países", "feriados/comparar/"), ("Feriado trabajado", "feriado-trabajado/")]),
    ("Beneficios", [("Gratificación", "gratificacion/"), ("CTS", "cts/"), ("Liquidación", "liquidacion/"),
                    ("Otros países", "beneficios/")]),
    ("Puntual", [("Cómo calculamos", "metodologia/"), ("Privacidad", "privacidad/"), ("Términos de uso", "terminos/")]),
]


def b(path=""):
    return SITE["base"] + path


def asset_version():
    h = hashlib.sha1()
    for p in sorted((SRC / "assets").rglob("*")):
        if p.is_file():
            h.update(p.read_bytes())
    return h.hexdigest()[:8]


def render_faq(faq):
    if not faq:
        return ""
    items = []
    for q, a in faq:
        items.append(
            f'<details><summary>{q}<span class="pm">{icon("plus")}</span></summary>'
            f'<div class="a">{a}</div></details>')
    return '<div class="faq">' + "".join(items) + "</div>"


def strip_tags(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s)).strip()


def jsonld(meta, url):
    blocks = []
    if meta["path"] == "":
        blocks.append({
            "@context": "https://schema.org", "@type": "WebSite", "name": SITE["name"], "url": SITE["url"] + "/",
            "inLanguage": "es-419",
            "description": meta["description"],
        })
    crumbs = meta.get("crumbs")
    if crumbs is not None and meta["path"]:
        items = [{"@type": "ListItem", "position": 1, "name": "Inicio", "item": SITE["url"] + "/"}]
        for i, (name, path) in enumerate(crumbs, start=2):
            items.append({"@type": "ListItem", "position": i, "name": name, "item": SITE["url"] + "/" + path})
        items.append({"@type": "ListItem", "position": len(items) + 1, "name": meta.get("short", meta["h1"] if "h1" in meta else meta["title"]), "item": url})
        blocks.append({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": items})
    if meta.get("app"):
        blocks.append({
            "@context": "https://schema.org", "@type": "WebApplication", "name": meta["title"], "url": url,
            "applicationCategory": "FinanceApplication", "operatingSystem": "Web", "inLanguage": "es-419",
            "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
        })
    if meta.get("faq"):
        blocks.append({
            "@context": "https://schema.org", "@type": "FAQPage",
            "mainEntity": [{"@type": "Question", "name": strip_tags(q),
                            "acceptedAnswer": {"@type": "Answer", "text": strip_tags(a)}} for q, a in meta["faq"]],
        })
    return "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in blocks)


def render_crumbs(meta):
    crumbs = meta.get("crumbs")
    if crumbs is None or meta["path"] == "":
        return ""
    parts = [f'<li><a href="{b()}">Inicio</a></li>']
    for name, path in crumbs:
        parts.append(f'<li><a href="{b(path)}">{name}</a></li>')
    parts.append(f'<li aria-current="page">{meta.get("short", meta["title"])}</li>')
    return '<ol class="crumbs">' + "".join(parts) + "</ol>"


RESULT = """<div class="result" id="result" aria-live="polite">
  <div class="result-top">
    <div class="result-label" data-r="label">Tu resultado</div>
    <div class="result-amount" data-r="amount">—</div>
    <div class="result-note" data-r="note">Completa los datos para ver el cálculo.</div>
    <div class="result-due hide" data-r="due">{cal}<span></span></div>
  </div>
  <div class="result-body"><ul class="rows" data-r="rows"></ul></div>
  <div class="result-actions no-print">
    <button class="btn btn-whatsapp" type="button" data-act="wa">{wa} Compartir por WhatsApp</button>
    <button class="btn btn-sm" type="button" data-act="copy">{copy} Copiar</button>
    <button class="btn btn-sm" type="button" data-print>{print} Imprimir</button>
  </div>
</div>"""

STEPS = """<div class="panel" id="steps">
  <h2 class="panel-title">Cómo lo calculamos</h2>
  <p class="panel-sub">Paso a paso, con tus números.</p>
  <ol class="calc-steps" data-r="steps"></ol>
</div>"""


COUNTRIES_PICK = [("PE", "Perú", "Soles · S/"), ("MX", "México", "Pesos · $"), ("CO", "Colombia", "Pesos · $"), ("CL", "Chile", "Pesos · $"),
                  ("AR", "Argentina", "Pesos · $"), ("EC", "Ecuador", "Dólares · US$"), ("BO", "Bolivia", "Bolivianos · Bs")]


def header(active):
    links = "".join(
        f'<a href="{b(p)}" data-nav="{k}"{" aria-current=\"page\"" if k == active else ""}>{label}</a>' for k, label, p in NAV)
    pick = "".join(f'<button type="button" data-pick="{c}" aria-current="false"><span class="cc">{c}</span><span class="n">{n}<small>{cur}</small></span>{icon("check")}</button>' for c, n, cur in COUNTRIES_PICK)
    groups = ""
    for title, items in MENU:
        rows = "".join(f'<a href="{b(p)}">{label}{f"<span>{note}</span>" if note else ""}</a>' for label, p, note in items)
        attr = ' data-menu-benefits' if title.startswith("Beneficios") else ""
        groups += f'<div class="sheet-group"{attr}><p class="sheet-label">{title}</p>{rows}</div>'
    return f'''<a class="skip" href="#main">Saltar al contenido</a>
<header class="site-header" id="top">
  <div class="wrap">
    <a class="brand" href="{b()}" aria-label="Puntual, inicio">{BRAND_MARK}<span>Puntual</span><span class="beta">Beta</span></a>
    <nav class="nav" aria-label="Principal">{links}</nav>
    <div class="header-end">
      <button class="country-btn" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="picker" data-picker-open aria-label="Cambiar de país">{icon("globe")}<span data-cc-name>Perú</span>{icon("chevron-down")}</button>
      <button class="menu-btn" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="menu" data-menu-open>{icon("menu")}</button>
    </div>
  </div>
</header>
<div class="picker" id="picker" role="dialog" aria-modal="true" aria-labelledby="picker-t" hidden>
  <div class="picker-backdrop" data-picker-close></div>
  <div class="picker-panel">
    <div class="picker-head"><p class="picker-title" id="picker-t">Elige tu país</p><button class="menu-btn" type="button" aria-label="Cerrar" data-picker-close>{icon("x")}</button></div>
    <p class="picker-sub">Adaptamos los feriados, los beneficios y la moneda.</p>
    <div class="picker-list">{pick}</div>
  </div>
</div>
<div class="country-banner hide" id="cc-banner" role="status"></div>
<div class="sheet" id="menu" role="dialog" aria-modal="true" aria-label="Menú">
  <div class="sheet-backdrop" data-menu-close></div>
  <div class="sheet-panel">
    <div class="sheet-head"><a class="brand" href="{b()}">{BRAND_MARK}<span>Puntual</span></a>
      <button class="menu-btn" type="button" aria-label="Cerrar menú" data-menu-close>{icon("x")}</button></div>
    {groups}
  </div>
</div>'''


def footer():
    cols = ""
    for title, items in FOOTER:
        lis = "".join(f'<li><a href="{b(p)}">{label}</a></li>' for label, p in items)
        cols += f'<div class="foot-col"><h4>{title}</h4><ul>{lis}</ul></div>'
    return f'''<footer class="site-footer">
  <div class="wrap">
    <div class="foot-grid">
      <div class="foot-brand"><a class="brand" href="{b()}">{BRAND_MARK}<span>Puntual</span></a>
        <p>Herramientas gratuitas para tus fechas y tus pagos. Sin registro, sin publicidad y con tus datos solo en tu teléfono.</p></div>
      {cols}
    </div>
    <div class="foot-legal">
      <p>Los resultados son referenciales y no reemplazan la liquidación de tu empleador ni la asesoría de un profesional. Datos revisados el {SITE["updated"]}.</p>
      <p>© 2026 Puntual · Versión beta</p>
    </div>
  </div>
</footer>
<div class="toast" role="status" aria-live="polite" id="toast"></div>'''


def page(meta, body, ver):
    path = meta["path"]
    url = SITE["url"] + "/" + path
    title = meta["title"] if path == "" else f'{meta["title"]} · Puntual'
    robots = "" if SITE["index"] else '<meta name="robots" content="noindex, nofollow">'
    script = ""
    if meta.get("script"):
        script = f'<script type="module" src="{b("assets/js/" + meta["script"])}?v={ver}"></script>'
    og = SITE["url"] + "/assets/img/og.png"
    return f'''<!DOCTYPE html>
<html lang="es-419">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{html.escape(meta["description"])}">
{robots}
<link rel="canonical" href="{url}">
<meta name="theme-color" content="{SITE["theme"]}" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0c1016" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_PE">
<meta property="og:site_name" content="Puntual">
<meta property="og:title" content="{html.escape(meta.get("og_title", meta["title"]))}">
<meta property="og:description" content="{html.escape(meta["description"])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{b("favicon.svg")}" type="image/svg+xml">
<link rel="icon" href="{b("favicon.png")}" type="image/png" sizes="64x64">
<link rel="apple-touch-icon" href="{b("apple-touch-icon.png")}">
<link rel="manifest" href="{b("site.webmanifest")}">
<link rel="preload" href="{b("assets/fonts/Inter-latin.woff2")}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{b("assets/css/site.css")}?v={ver}">
{jsonld(meta, url)}
</head>
<body data-base="{SITE["base"]}" data-page="{meta.get("nav", "")}"{f' data-cc-page="{meta["country"]}"' if meta.get("country") else ""}>
{header(meta.get("nav"))}
<noscript><div class="old-browser">Para usar las calculadoras, activa JavaScript en tu navegador.</div></noscript>
<script nomodule>document.body.insertAdjacentHTML("afterbegin", '<div class="old-browser">Tu navegador es muy antiguo y algunas herramientas no funcionarán. Actualízalo o usa Chrome, Safari, Edge o Firefox.</div>');</script>
<main id="main">
{body}
</main>
{footer()}
<script type="module" src="{b("assets/js/core.js")}?v={ver}"></script>
{script}
</body>
</html>
'''


META_RE = re.compile(r"^<!--META\s*(\{.*?\})\s*-->\s*", re.S)


def build():
    if OUT.exists():
        for p in OUT.iterdir():
            if p.name in ("CNAME",):
                continue
            shutil.rmtree(p) if p.is_dir() else p.unlink()
    OUT.mkdir(exist_ok=True)
    shutil.copytree(SRC / "assets", OUT / "assets", dirs_exist_ok=True)
    for f in (SRC / "static").iterdir():
        shutil.copy(f, OUT / f.name)
    ver = asset_version()
    # Las importaciones entre módulos llevan la misma versión que las etiquetas <script>:
    # así cada módulo se carga UNA sola vez (core.js?v=… y core.js serían dos copias distintas)
    for js in (OUT / "assets" / "js").glob("*.js"):
        code = js.read_text(encoding="utf-8")
        code = re.sub(r'(from\s+"\./[\w-]+\.js)(")', rf'\1?v={ver}\2', code)
        js.write_text(code, encoding="utf-8")

    urls = []
    for src in sorted((SRC / "pages").glob("*.html")):
        text = src.read_text(encoding="utf-8")
        m = META_RE.match(text)
        if not m:
            raise SystemExit(f"{src.name}: falta el bloque META")
        meta = json.loads(m.group(1))
        body = text[m.end():]
        body = body.replace("{{CRUMBS}}", render_crumbs(meta))
        body = body.replace("{{FAQ}}", render_faq(meta.get("faq")))
        body = body.replace("{{RESULT}}", RESULT.format(cal=icon("calendar"), wa=icon("whatsapp"), copy=icon("copy"), print=icon("print")))
        body = body.replace("{{STEPS}}", STEPS)
        body = body.replace("{{UPDATED}}", SITE["updated"]).replace("{{UPDATED_ISO}}", SITE["updated_iso"])
        body = re.sub(r"\{\{ICON:([a-z\-]+)\}\}", lambda mm: icon(mm.group(1)), body)
        body = body.replace("{{BASE}}", SITE["base"])
        out_html = page(meta, body, ver)
        if "{{" in out_html:
            raise SystemExit(f"{src.name}: marcador sin reemplazar: " + re.search(r"\{\{[^}]*\}\}", out_html).group(0))
        if meta["path"] == "404":
            (OUT / "404.html").write_text(out_html, encoding="utf-8")
            continue
        dest = OUT / meta["path"] / "index.html"
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(out_html, encoding="utf-8")
        urls.append(SITE["url"] + "/" + meta["path"])

    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u in urls:
        sm.append(f"  <url><loc>{u}</loc><lastmod>{SITE['updated_iso']}</lastmod></url>")
    sm.append("</urlset>")
    (OUT / "sitemap.xml").write_text("\n".join(sm) + "\n", encoding="utf-8")
    robots = ("User-agent: *\nAllow: /\nSitemap: " + SITE["url"] + "/sitemap.xml\n") if SITE["index"] else "User-agent: *\nDisallow: /\n"
    (OUT / "robots.txt").write_text(robots, encoding="utf-8")
    (OUT / ".nojekyll").write_text("", encoding="utf-8")
    print(f"OK · {len(urls)} páginas · assets v{ver}")


if __name__ == "__main__":
    build()
