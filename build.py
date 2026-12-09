#!/usr/bin/env python3
"""Build the site: one page per language, plus sitemap.xml and llms.txt.

    python3 build.py

Reads   src/template.html      the page, written once
        src/i18n/<lang>.json   the words, one file per language
        src/site.json          prices and italki numbers
        src/llms.txt           the llms.txt text, with {placeholders}
Writes  index.html             English, served at /
        <lang>/index.html      every other language, served at /<lang>/
        sitemap.xml, llms.txt

The generated files are committed, because GitHub Pages serves the repository
as it is. Never edit them by hand: the next build overwrites them.
Needs only Python 3, no packages.
"""

import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
SITE = "https://nihongo-sayuri.com"

# The language served at / (and used when a browser asks for one we lack).
DEFAULT = "en"

# code      folder name and key of src/i18n/<code>.json
# hreflang  what search engines are told; also the <html lang> value
# name      the language's own name, shown in the menu
# italki    italki's own locale for the booking links ("en" where italki has none)
# og        Open Graph locale
# cjk       extra Google font for the script, or None
# book      show the N5 kanji workbook (Chinese readers already read kanji)
LANGS = [
    dict(code="en",    hreflang="en",      name="English",          italki="en",    og="en_US", cjk=None,             book=True),
    dict(code="ja",    hreflang="ja",      name="日本語",            italki="ja",    og="ja_JP", cjk=None,             book=True),
    dict(code="zh-tw", hreflang="zh-Hant", name="繁體中文",          italki="zh-tw", og="zh_TW", cjk="Noto Sans TC",   book=False),
    dict(code="zh-cn", hreflang="zh-Hans", name="简体中文",          italki="zh-cn", og="zh_CN", cjk="Noto Sans SC",   book=False),
    dict(code="ko",    hreflang="ko",      name="한국어",            italki="ko",    og="ko_KR", cjk="Noto Sans KR",   book=True),
    dict(code="es",    hreflang="es",      name="Español",          italki="es",    og="es_ES", cjk=None,             book=True),
    dict(code="pt",    hreflang="pt",      name="Português",        italki="pt",    og="pt_BR", cjk=None,             book=True),
    dict(code="vi",    hreflang="vi",      name="Tiếng Việt",       italki="vi",    og="vi_VN", cjk=None,             book=True),
    dict(code="id",    hreflang="id",      name="Bahasa Indonesia", italki="en",    og="id_ID", cjk=None,             book=True),
    dict(code="th",    hreflang="th",      name="ไทย",              italki="th",    og="th_TH", cjk="Noto Sans Thai", book=True),
    dict(code="ru",    hreflang="ru",      name="Русский",          italki="ru",    og="ru_RU", cjk=None,             book=True),
    dict(code="ms",    hreflang="ms",      name="Bahasa Melayu",    italki="en",    og="ms_MY", cjk=None,             book=True),
]

# DM Sans has no Vietnamese or Cyrillic letters, so these two use Noto Sans.
NEEDS_NOTO_LATIN = {"vi", "ru"}

GLOBE = ('<svg class="langmenu__icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/>'
         '<path d="M3 12h18M12 3c2.7 2.6 4 5.6 4 9s-1.3 6.4-4 9c-2.7-2.6-4-5.6-4-9s1.3-6.4 4-9z"/></svg>')


def url(lang):
    """Public address of a language's page."""
    return f"{SITE}/" if lang["code"] == DEFAULT else f"{SITE}/{lang['code']}/"


def href(from_lang, to_lang):
    """Relative link from one language's page to another's, so the site also
    works when opened straight from the folder."""
    up = "" if from_lang["code"] == DEFAULT else "../"
    if to_lang["code"] == DEFAULT:
        return up or "./"
    return f"{up}{to_lang['code']}/"


def phrases(text):
    """'¦' marks where a line may break. Languages written without spaces use
    it so a phrase is never split across two lines."""
    text = html.escape(text, quote=False)
    if "¦" not in text:
        return text
    return "".join(f'<span class="phrase">{part}</span>' for part in text.split("¦"))


def fonts(lang):
    families = ["Klee+One:wght@400;600", "Noto+Sans+JP:wght@400;500;700"]
    stack = []
    if lang["code"] in NEEDS_NOTO_LATIN:
        families.insert(0, "Noto+Sans:wght@400;500;700")
        stack.append('"Noto Sans"')
    else:
        families.insert(0, "DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700")
        stack.append('"DM Sans"')
    if lang["cjk"]:
        families.append(lang["cjk"].replace(" ", "+") + ":wght@400;500;700")
        stack.append(f'"{lang["cjk"]}"')
    stack += ['"Noto Sans JP"', '"Noto Sans CJK JP"', "-apple-system", "BlinkMacSystemFont", '"Segoe UI"', "sans-serif"]
    link = "https://fonts.googleapis.com/css2?family=" + "&amp;family=".join(families) + "&amp;display=swap"
    return link, ", ".join(stack)


def langmenu(current, strings):
    items = []
    for lang in LANGS:
        here = ' aria-current="page"' if lang is current else ""
        items.append(
            f'          <li><a href="{href(current, lang)}" hreflang="{lang["hreflang"]}" lang="{lang["hreflang"]}" '
            f'data-lang="{lang["code"]}"{here}>{lang["name"]}</a></li>'
        )
    return (
        '    <details class="langmenu">\n'
        f'      <summary aria-label="{html.escape(strings["lang.menu"])}">{GLOBE}'
        f'<span class="langmenu__now">{current["name"]}</span></summary>\n'
        '      <ul class="langmenu__list">\n' + "\n".join(items) + "\n      </ul>\n"
        "    </details>"
    )


def root_script():
    """On / only: send a first-time visitor to their browser's language.
    A language picked from the menu is remembered and always wins. Old
    ?lang=zh|ja|en links keep working."""
    codes = [l["code"] for l in LANGS]
    return (
        "<script>\n"
        "(function () {\n"
        f"  var have = {json.dumps(codes)};\n"
        "  var old = { zh: 'zh-tw', ja: 'ja', en: 'en' };\n"
        "  function match(tag) {\n"
        "    tag = String(tag || '').toLowerCase();\n"
        "    if (tag.indexOf('zh') === 0) {\n"
        "      return /hant|tw|hk|mo/.test(tag) ? 'zh-tw' : 'zh-cn';\n"
        "    }\n"
        "    var base = tag.split('-')[0];\n"
        "    if (base === 'in') base = 'id';\n"
        "    return have.indexOf(base) > -1 ? base : null;\n"
        "  }\n"
        "  try {\n"
        "    var asked = old[new URLSearchParams(location.search).get('lang')];\n"
        "    var saved = localStorage.getItem('sayuri-lang');\n"
        "    saved = old[saved] || saved;\n"
        "    var target = asked || (have.indexOf(saved) > -1 ? saved : null);\n"
        "    if (!target) {\n"
        "      var prefs = navigator.languages || [navigator.language];\n"
        "      for (var i = 0; i < prefs.length && !target; i++) target = match(prefs[i]);\n"
        "    }\n"
        f"    if (target && target !== '{DEFAULT}') location.replace(target + '/' + location.hash);\n"
        "  } catch (e) { /* stay on this page */ }\n"
        "})();\n"
        "</script>"
    )


def render(template, lang, strings, site):
    stats, prices = site["stats"], site["prices"]
    fill = {"reviews": stats["reviews"], "students": stats["students"], "lessons": stats["lessons"], **prices}

    def text(key):
        return strings[key].format(**fill)

    page = template

    # Sections that only some languages get.
    def conditional(match):
        return match.group(2) if lang[match.group(1)] else ""
    page = re.sub(r"<!--IF:(\w+)-->\n(.*?)<!--ENDIF:\1-->\n", conditional, page, flags=re.S)

    # Words: every element carrying data-i18n gets that key's text.
    def words(match):
        opening, key, closing = match.group(1), match.group(3), match.group(5)
        opening = re.sub(r'\s+data-i18n="[^"]+"', "", opening)
        return opening + phrases(text(key)) + closing
    page = re.sub(r'(<(\w+)\b[^>]*\sdata-i18n="([^"]+)"[^>]*>)(.*?)(</\2>)', words, page, flags=re.S)

    page = re.sub(
        r'\salt="[^"]*"(\s[^>]*?)?\sdata-i18n-alt="([^"]+)"',
        lambda m: f' alt="{html.escape(text(m.group(2)))}"{m.group(1) or ""}',
        page,
    )

    # Prices.
    page = re.sub(
        r'(<span\b[^>]*?)\sdata-price="(\w+)"([^>]*>)[^<]*(</span>)',
        lambda m: m.group(1) + m.group(3) + prices[m.group(2)] + m.group(4),
        page,
    )
    page = page.replace(' data-italki', '')

    # The hero's furigana: a reading for Japanese, a one-word gloss elsewhere.
    def rt(key):
        value = html.escape(text(key))
        return value if lang["code"] == "ja" else f'<span class="rt-gloss">{value}</span>'

    fonts_href, sans = fonts(lang)
    hreflang = "\n".join(
        f'<link rel="alternate" hreflang="{l["hreflang"]}" href="{url(l)}">' for l in LANGS
    ) + f'\n<link rel="alternate" hreflang="x-default" href="{SITE}/">'

    def number(price):
        return re.sub(r"[^0-9.]", "", price)

    tokens = {
        "generated_note": "<!-- GENERATED by build.py — do not edit. Edit src/template.html and\n"
                          "     src/i18n/*.json, then run:  python3 build.py -->\n",
        "html_lang": lang["hreflang"],
        "title": html.escape(text("meta.title")),
        "description": html.escape(text("meta.description")),
        "canonical": url(lang),
        "hreflang": hreflang,
        "og_locale": lang["og"],
        "fonts_href": fonts_href,
        "sans": sans,
        "root": "" if lang["code"] == DEFAULT else "../",
        "root_script": root_script() if lang["code"] == DEFAULT else "",
        "langmenu": langmenu(lang, strings),
        "rt1": rt("hero.rt1"),
        "rt2": rt("hero.rt2"),
        "italki": f'https://www.italki.com/{lang["italki"]}/teacher/8512356?lv=1',
        "reviews": stats["reviews"],
        "students": stats["students"],
        "lessons": stats["lessons"],
        "n_trial": number(prices["trial"]),
        "n_regular": number(prices["regular"]),
        "n_zoom": number(prices["zoom"]),
        "n_book": number(prices["book"]),
    }
    page = re.sub(r"\{\{(\w+)\}\}", lambda m: tokens[m.group(1)], page)

    left = re.findall(r'data-i18n|data-price|\{\{', page)
    assert not left, (lang["code"], left[:5])
    return page


def sitemap(today):
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
           '        xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for lang in LANGS:
        out += ["  <url>", f"    <loc>{url(lang)}</loc>", f"    <lastmod>{today}</lastmod>"]
        for alt in LANGS:
            out.append(f'    <xhtml:link rel="alternate" hreflang="{alt["hreflang"]}" href="{url(alt)}"/>')
        out.append(f'    <xhtml:link rel="alternate" hreflang="x-default" href="{SITE}/"/>')
        out.append("  </url>")
    out.append("</urlset>")
    return "\n".join(out) + "\n"


def main():
    import datetime

    template = (SRC / "template.html").read_text(encoding="utf-8")
    site = json.loads((SRC / "site.json").read_text(encoding="utf-8"))
    reference = json.loads((SRC / "i18n" / f"{DEFAULT}.json").read_text(encoding="utf-8"))

    for lang in LANGS:
        strings = json.loads((SRC / "i18n" / f"{lang['code']}.json").read_text(encoding="utf-8"))
        missing = sorted(set(reference) - set(strings))
        if missing:
            raise SystemExit(f"{lang['code']}.json is missing: {', '.join(missing)}")
        page = render(template, lang, strings, site)
        target = ROOT / "index.html" if lang["code"] == DEFAULT else ROOT / lang["code"] / "index.html"
        target.parent.mkdir(exist_ok=True)
        target.write_text(page, encoding="utf-8")
        print("wrote", target.relative_to(ROOT))

    (ROOT / "sitemap.xml").write_text(sitemap(datetime.date.today().isoformat()), encoding="utf-8")
    print("wrote sitemap.xml")

    languages = "\n".join(f"- [{l['name']}]({url(l)})" for l in LANGS)
    llms = (SRC / "llms.txt").read_text(encoding="utf-8").format(
        languages=languages, **site["stats"], **site["prices"]
    )
    (ROOT / "llms.txt").write_text(llms, encoding="utf-8")
    print("wrote llms.txt")


if __name__ == "__main__":
    main()
