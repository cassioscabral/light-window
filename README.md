# Side-Monitor Ring-Light (gimmick)

A small, experimental *gimmick page* that helps you control the lighting for video calls when you use a side monitor. Think of it as a soft, software-driven ring light for your monitor: a simple UI to manually tweak brightness/temperature/overlay and an optional camera-assisted auto-tune that suggests good settings for your skin tone and environment.

---

## Why this exists

When you use a side monitor for video calls, your face often looks either too bright, too dark, or washed out because the screen and room lighting don't match your camera settings. This little project aims to give you:

* Quick manual controls for brightness, warmth (color temperature), and vignette/overlay intensity.
* A live preview so you can see changes in real time.
* Optional camera-assisted analysis that recommends or auto-applies adjustments based on detected skin-tone balance and scene illumination.

It is intentionally lightweight and designed to be used as a browser page you can keep open on your side monitor.

---

## Features

* Manual controls: brightness, contrast, warmth (color temperature), saturation, vignette, and soft blur.
* Live preview of the camera feed with a simulated monitor ring-light overlay.
* Auto-tune: a camera-based analysis mode that suggests values for the controls to make your face look natural in the current lighting.
* Presets and quick-swap keys for common scenarios (daylight, evening, office, low-light).
* Export / import presets (JSON).
* Privacy-focused: camera feed is processed locally in the browser and not uploaded anywhere (unless you add backend features).

---

## Tech stack (suggested)

This repo is a flexible static web app — you can implement it with any stack, but a minimal recommended stack:

* HTML + modern JavaScript (ES modules)
* A small UI framework or vanilla web components (optional)
* WebRTC `getUserMedia` for camera access
* Canvas / WebGL for fast per-frame processing and preview
* Optional: lightweight bundler (Vite) for dev experience

Example: `index.html`, `src/controls.js`, `src/preview.js`, `src/autoTune.js`.

---

## Quick start (development)

```bash
# clone
git clone <your-repo-url>
cd side-monitor-ring-light

# recommended: use a tiny dev server, e.g. with Vite
npm init vite@latest
# or use any static server
npm run dev
```

Open the page in a browser (Chrome, Edge, Firefox). Grant camera access when prompted.

---

## Usage

1. Open the page on your side monitor.
2. Allow camera access.
3. Choose a preset or use the sliders to adjust brightness, warmth, saturation, and vignette.
4. Toggle **Auto-tune** to let the app analyse your face and lighting and suggest settings.
5. Save presets you like and load them when necessary.

Keyboard hints (optional): `1` = daylight preset, `2` = office preset, `3` = evening preset, `s` = save preset.

---

## How the auto-tune works (high level)

> Implementation details are intentionally simple to keep things local and explainable.

1. Capture a few frames from the camera (face approximately centered) and compute an average skin-tone sample by sampling pixels within a face box (use a simple face detector or assume center area).
2. Compute mean luminance and color bias (R, G, B channels).
3. Decide adjustments:

   * If mean luminance is low → increase brightness and slightly raise contrast.
   * If skin-tone appears too blue or green → apply a warm color temperature shift.
   * If skin-tone is washed (low saturation) → increase saturation slightly.
4. Optionally run a small optimization that tweaks slider values to maximize a color-balanced score.

Notes: this is *not* a medical or colorimeter-grade algorithm. It’s a heuristic that usually improves appearance for webcams.

---

## Privacy & security

* All processing is client-side. No images are uploaded by default.
* If you add any server or analytics, document it and require explicit opt-in.
* The page uses camera permissions — explain this in the UI and allow users to disable auto-tune.

---

## Hardware ideas / integrations (optional)

* Add support for a physical ring light or USB RGB light via WebUSB or HID if your hardware exposes a controllable interface.
* Use a smart-bulb API (Philips Hue, LIFX) to change the room lighting along with the on-screen overlay.
* Support external capture cards / virtual camera to pipe the processed stream into apps (advanced).

---

## Files & structure (suggested)

```
/ (root)
├─ index.html        # single-page UI
├─ src/
│  ├─ controls.js    # slider UI logic + presets
│  ├─ preview.js     # camera capture + canvas compositing
│  ├─ autoTune.js    # analysis and suggestion logic
│  ├─ utils.js       # helpers (color math, luma, tone mapping)
├─ styles/
│  └─ main.css
├─ presets/          # sample JSON presets
└─ README.md         # this file
```

---

## To-do and roadmap

* [ ] Implement simple face-region detection (tinyface or lightweight heuristic)
* [ ] Add WebGL shader for faster color grading and vignette
* [ ] Implement preset sharing via JSON export/import
* [ ] Add optional physical ring-light support (WebUSB/HID)
* [ ] Create instructions to virtualize the processed stream as a virtual webcam (OBS plugin / virtual camera)

---

## Contribution & licensing

Contributions welcome. Keep things simple and privacy-first.

Suggested license: MIT.

---

## Notes & credits

This project is meant as a playful, personal tool — an on-monitor ring-light. If you want, I can:

* scaffold a minimal starter implementation (`index.html` + `src/preview.js` + simple UI)
* provide a working auto-tune algorithm prototype
* suggest shaders for the color correction

Tell me which part you want first and I’ll scaffold it.

---

*Made with curiosity and slightly too much enthusiasm.*
