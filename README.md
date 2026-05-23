# goo — creative studio PWA

A bright, animated, fully customizable creative operating system for fast, affordable Gen-Z product drops. Ideate, write, design, story your SKUs, wireframe, launch and automate — all in one little studio.

It's a **Progressive Web App**: installable to a phone/desktop home screen, works offline, and runs the same across every device.


## ⚠️ Most common reason it "doesn't work"
If you **double-click `index.html`** to open it, the browser uses a `file://` address. In that mode:
- the **service worker won't register** (so no offline / no install prompt), and
- some browsers block the fonts/icons.

**Fix:** always open it through a web address — either the GitHub Pages link, or a local server:

```bash
cd goo
python3 -m http.server 8080
# open http://localhost:8080
```

Once it's on GitHub Pages (https://…), install works automatically on Android/Chrome (an "Install" bar appears), and on **iPhone** you install via **Share → Add to Home Screen** (the app shows that hint for you).


## What's inside
| File | What it does |
|---|---|
| `index.html` | The app markup |
| `styles.css` | All styling, animations, responsive layout |
| `app.js` | Theming, edit mode, the built-in generator, room modals, install + offline logic |
| `manifest.webmanifest` | Makes it installable |
| `sw.js` | Service worker for offline use |
| `icons/` | App icons (the cute "G" mark) |
| `.nojekyll` | Tells GitHub Pages to serve files as-is |

## Features
- **Change the font of the whole app** (Fredoka / Shrikhand / Bagel Fat / Pixel) — top-right.
- **Change the accent color of everything** — the color dots.
- **Edit mode** — hit **Edit** and rewrite the logo, headlines, stickers, marquee, room names, anything. Hit **Done** and it saves on your device.
- **Make it now** — type any product/SKU and get a drop name, headlines, a caption, and a design direction. Runs entirely on-device (no server, no API key).
- **9 rooms** — each opens a detail card explaining the tool.
- Everything you change persists locally (per device/browser).

## Run it locally
Because of the service worker, open it through a tiny local server (not by double-clicking the file):

```bash
# from inside the goo/ folder
python3 -m http.server 8080
# then visit http://localhost:8080
```

## Host it free on GitHub Pages (shareable everywhere)
1. Create a new repo on GitHub, e.g. `goo`.
2. Upload **all** these files (keep the folder structure — `icons/` stays a folder).
3. In the repo: **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **Deploy from a branch**.
5. Pick branch **main** and folder **/ (root)**, then **Save**.
6. Wait ~1 minute. Your live link appears at the top of that page:
   `https://YOUR-USERNAME.github.io/goo/`

Share that link with anyone. On a phone, open it in the browser and choose **Add to Home Screen** (Safari) or **Install app** (Chrome) to use it like a native app — it'll even open offline.

### Using the command line instead
```bash
git init
git add .
git commit -m "goo creative studio PWA"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/goo.git
git push -u origin main
# then enable Pages in Settings as above
```

## Notes
- The generator is intentionally offline/on-device so the hosted site works for everyone with no setup. If you ever want it to call a live AI model, wire `generate()` in `app.js` to your own backend endpoint.
- All fonts and icons load from public CDNs and are cached for offline use after the first visit.
