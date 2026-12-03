# MEGAFORGE -- robots, built to change

**Live:** https://moh4696.github.io/megaforge/

A one-page store concept for converting robot figures. On load, three window toy boxes land in the
bottom-right corner of a red grid. Scroll, and each box takes the stage while its robot transforms
into its vehicle, frame by frame, driven by the scroll. Then come the shelf (with a robot / vehicle
mode toggle), the collector print and a working cart drawer.

![MEGAFORGE hero](docs/preview.jpg)

## Run it locally

No build step and no framework. Any static server works:

```bash
python3 -m http.server 9151
```

Then open http://localhost:9151.

## Files

| Path | What it is |
|---|---|
| `index.html` | Markup: nav, the pinned theatre (hero and three chapters), shelf, collector drop, footer, cart drawer |
| `assets/js/data.js` | Every product fact on the page: names, prices, step counts, colors, clip paths, part tags |
| `assets/js/site.js` | Scroll timeline, CSS 3D boxes, scroll-scrubbed video, sparks, shelf, cart |
| `assets/css/site.css` | Design: red grid, box faces, chapter copy, shelf, responsive rules |
| `assets/img/` | Robot art, vehicle stills, the print, favicon |
| `assets/vid/` | Transformation clips: 864x1536 desktop, 576x1024 (`-m`) phones, no audio, short keyframe intervals for scrubbing |
| `assets/vendor/` | GSAP 3.13 + ScrollTrigger, Lenis |
| `assets/fonts/` | Anton, Chakra Petch, Space Grotesk (Latin subsets, SIL OFL) |

## What is a placeholder

This is a design preview, not a live shop. Prices, sizes, step counts and stock figures are sample
values. Checkout only shows "Checkout opens at launch", the cart lives in `localStorage`, and the
newsletter form only checks the email format: nothing is sent or stored.

## Credits and rights

- MEGAFORGE is a fictional store. The crest is an original mark made for this site.
- Transformers, Optimus Prime, Bumblebee and the Autobot logo are trademarks of Hasbro. This project is
  not affiliated with or endorsed by Hasbro.
- The three robot illustrations and the Series 01 print were supplied as reference art by other artists;
  the print is signed サブジェクトゼロ (Subject Zero). The transformation clips and vehicle stills were
  generated from them.

How it was made: see [PROMPT.md](PROMPT.md).
