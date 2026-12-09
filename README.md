# Sayuri 日本語教室 — landing page

A single-page, trilingual (繁體中文 / 日本語 / English) marketing site for Sayuri's
online Japanese lessons. Static HTML, CSS and one small JS file — no build step,
no framework, no dependencies.

**Live site:** https://nihongo-sayuri.com

## What it sells

| Where | What | Price |
| --- | --- | --- |
| [italki](https://www.italki.com/ja/teacher/8512356?lv=1) | Trial lesson | USD $18+ |
| [italki](https://www.italki.com/ja/teacher/8512356?lv=1) | Conversation / Grammar / Kanji / JLPT | USD $19+ |
| [Buy Me a Coffee](https://buymeacoffee.com/nihongosayuri/e/527226) | 30-minute Zoom lesson | USD $20 |
| [Buy Me a Coffee](https://buymeacoffee.com/nihongosayuri/e/561932) | JLPT N5 Kanji Practice Book (PDF) | USD $6.99 |

## Files

```
index.html          all page markup; 繁體中文 is the copy that ships in the HTML
assets/styles.css   design tokens at the top, then sections in page order
assets/main.js      the ja / zh / en dictionary and the language switcher
assets/img/         brand art, taken from blog.nihongo-sayuri.com
llms.txt            plain-text summary of the site for AI assistants
sitemap.xml         one URL, with its three language alternates
robots.txt          allows everything, points to the sitemap
```

## Design

The page has one job: get a visitor to book a lesson. Three rules hold it together.

The palette is 和色 (traditional Japanese colours), kept light. The tokens are at
the top of `assets/styles.css`.

1. **生成り kinari and white are the paper, 墨 sumi `#3D3833` is the ink** — a warm
   charcoal, not black or navy.
2. **紅 beni `#CC4059` means "book"** — buttons, the selected lesson, the furigana.
   Nothing decorative is beni, so the next step is always the brightest thing on
   screen. It passes WCAG AA under white text.
3. **抹茶 matcha `#4F7B56` is for small marks that are not buttons** — ticks, step
   numbers, labels. It picks up the green of the hero photo and keeps the page
   from reading as all-pink.
4. **Japanese you will learn is set in Klee One** (the textbook hand); the
   interface is set in DM Sans / Noto Sans.

What pushes toward a booking:

- a booking button in the top bar on desktop, and a fixed bar at the bottom on phones
  (hidden while the hero or closing buttons are on screen)
- the hero photo: Sayuri herself, mid-lesson at her laptop (`assets/img/sayuri-lesson-*`; `sayuri-og.jpg` is the link-preview crop)
- the lesson picker: choose a goal, see one lesson, one price, one button
- the three reassurances under it (pay through the platform, reschedule, beginners OK)
- italki links open in the visitor's language (`ITALKI_LOCALE` in `assets/main.js`)

## Sections that only some audiences see

The kanji workbook section is hidden when the page is in Chinese — a reader who
already reads hanzi does not need an N5 kanji workbook. Any element with
`data-lang-hide="zh"` disappears in that language; the attribute takes a
space-separated list, so `data-lang-hide="zh ja"` would work too.

## Editing the copy

Every translatable string lives in **`assets/main.js`** under `I18N`, keyed by the
`data-i18n` attribute on the matching element in `index.html`. To change a line of
text, edit all three languages for that key — and, if you are changing the Chinese,
edit the same string in `index.html` too, since that is what search engines and
no-JS visitors see.

Prices live in `PRICES` at the top of `assets/main.js`; every element with a
`data-price` attribute shows the matching value. When a price changes, change it
there, in `llms.txt`, and in the JSON-LD block in the `<head>` of `index.html`.
The review counts (311 / 314) appear in `index.html`, `assets/main.js` and `llms.txt`.

## The furigana language switch

The hero headline 「日本語を、楽しく。」 stays in Japanese in every language. What
changes is the ruby line above it:

| Language | 日本語 | 楽 |
| --- | --- | --- |
| 日本語 | にほんご | たの |
| 中文 | 日文 | 開心 |
| English | Japanese | joy |

Those readings live in `data-rt-ja` / `data-rt-zh` / `data-rt-en` attributes on the
`<rt>` elements in `index.html`.

## Language selection

1. `?lang=zh`, `?lang=ja` or `?lang=en` in the URL wins.
2. Otherwise, the visitor's last choice, remembered in `localStorage`.
3. Otherwise, the browser's language, falling back to English.

## Running it locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` straight from the filesystem
works too.

## Deploying

Pushing to `main` publishes to GitHub Pages automatically.

## To do

- Add YouTube / Instagram / Threads links to the footer.
- Give each language its own URL (`/ja/`, `/en/`) so search engines index all three.
