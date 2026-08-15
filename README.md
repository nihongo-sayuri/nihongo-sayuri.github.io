# Sayuri 日本語教室 — landing page

A single-page, trilingual (繁體中文 / 日本語 / English) marketing site for Sayuri's
online Japanese lessons. Static HTML, CSS and one small JS file — no build step,
no framework, no dependencies.

**Live site:** https://nihongo-sayuri.github.io

## Booking links used on the page

| Where | What | Price |
| --- | --- | --- |
| [italki](https://www.italki.com/ja/teacher/8512356?lv=1) | Trial lesson | USD $13+ |
| [italki](https://www.italki.com/ja/teacher/8512356?lv=1) | Conversation / Grammar / Kanji / JLPT | USD $15+ |
| [Buy Me a Coffee](https://buymeacoffee.com/nihongosayuri/e/527226) | 30-minute Zoom lesson | USD $20 |

## Files

```
index.html          all page markup; 繁體中文 is the copy that ships in the HTML
assets/styles.css   design tokens at the top, then sections in page order
assets/main.js      the ja / zh / en dictionary and the language switcher
```

## Editing the copy

Every translatable string lives in **`assets/main.js`** under `I18N`, keyed by the
`data-i18n` attribute on the matching element in `index.html`. To change a line of
text, edit all three languages for that key — and, if you are changing the Chinese,
edit the same string in `index.html` too, since that is what search engines and
no-JS visitors see.

Prices appear in `index.html` only (they are not translated).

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

- Add a photo of Sayuri to the about section (the red seal is a placeholder).
- Add podcast / YouTube / Instagram links to the footer once the URLs are settled.
- Add student testimonials, once there are a few worth quoting.
