# Side-Monitor Ring-Light

Transform your side monitor into a software-controlled ring light for video calls. This lightweight web application uses your screen as a physical light source to illuminate your face, with an optional camera preview to help you fine-tune the lighting in real-time.

---

## How It Works

Unlike traditional filters that modify your video feed, this app turns your **monitor itself** into a ring light:

1. **Screen = Light Source**: The page displays a bright, color-adjustable surface that physically lights your face
2. **Camera = Monitoring Tool**: An optional small preview window shows you how you look under the current lighting
3. **Controls = Light Settings**: Adjust brightness, color temperature, focus (vignette), and diffusion like you would on a physical ring light

Simply open this page on your side monitor during video calls, and your face will be illuminated by the screen's light.

---

## Features

* **Adjustable brightness**: Control light intensity from 0-100%
* **Color temperature**: Adjust warmth from cool (9000K) to warm (2000K) for different lighting moods
* **Focus (vignette)**: Create a focused center light or edge-to-edge illumination
* **Diffusion**: Add soft blur effect for gentler lighting
* **Presets**: Quick-access presets for common scenarios (Daylight, Warm, Cool, Soft)
* **Camera preview**: Optional webcam window to see how the lighting affects your appearance
* **Keyboard shortcuts**: Fast preset switching (1-4) and controls (R: Reset, P: Toggle preview)
* **Privacy-focused**: Camera preview is entirely local - no data uploaded anywhere

---

## Quick Start

### Development

```bash
# Install dependencies
npm install

# Start development server (opens at http://localhost:3000)
npm run dev
```

**Note:** A dev server is required (not `file://`) because camera access needs a secure context (HTTPS or localhost).

### Usage

1. Open the page on your side monitor (the one you want to use as a light source)
2. Adjust the light settings using the controls on the right
3. (Optional) Click "Start Camera Preview" to see how you look
4. Use presets or manual controls to find your ideal lighting
5. Keep the page open during your video calls

---

## Controls

### Manual Settings

* **Brightness**: 0-100% light intensity
* **Color Temperature**: 2000K (warm/orange) to 9000K (cool/blue)
* **Focus (Vignette)**: 0-100% edge darkening for centered light
* **Diffusion**: 0-100% soft blur effect

### Presets

* **☀️ Daylight (1)**: Neutral white, full brightness, no vignette
* **🔥 Warm (2)**: Warm orange tone with soft diffusion
* **❄️ Cool (3)**: Cool blue-white, minimal diffusion
* **🌙 Soft (4)**: Gentle warm light with heavy diffusion and vignette

### Keyboard Shortcuts

* `1-4`: Apply preset
* `R`: Reset to defaults
* `P`: Toggle camera preview visibility

---

## Tech Stack

* **Vanilla JavaScript (ES6 modules)** - No frameworks needed
* **WebRTC getUserMedia** - For optional camera preview
* **CSS gradients & filters** - For vignette and diffusion effects
* **Vite** - Dev server and build tool

---

## Architecture

```
/
├─ index.html              # Main page structure
├─ src/
│  ├─ main.js             # App orchestrator
│  ├─ camera.js           # WebRTC camera access
│  ├─ lightRenderer.js    # Controls the screen's light output
│  ├─ controls.js         # UI controls and presets
│  └─ constants.js        # Configuration
├─ styles/main.css        # Layout and styling
└─ vite.config.js         # Build configuration
```

### Key Design

* **LightRenderer**: Adjusts the full-screen light surface using CSS background colors, gradients (vignette), and filters (diffusion)
* **Camera**: Optional preview window - completely decoupled from the light source
* **Controls**: Standard sliders that update the light renderer in real-time

---

## Deployment

Deploy to GitHub Pages:

```bash
# Build and deploy
npm run deploy
```

Or use GitHub Actions (see DEPLOYMENT.md for details).

**Live demo**: https://cassioscabral.github.io/light-window/

---

## Browser Compatibility

* **Chrome/Edge**: Recommended (best WebRTC support)
* **Firefox**: Fully supported
* **Safari**: Supported with some limitations

---

## Privacy & Security

* All processing happens in your browser
* Camera preview is local-only (no frames transmitted anywhere)
* No analytics, no tracking, no data collection
* Open source - verify the code yourself

---

## Use Cases

* **Video calls**: Improve your lighting during Zoom/Meet/Teams calls
* **Streaming**: Better lighting for live streams
* **Content creation**: Supplement or replace physical ring lights
* **Photography**: Quick fill light for self-portraits
* **Reading/Working**: Adjustable ambient lighting for your workspace

---

## Future Ideas

* Auto-brightness based on camera feed analysis
* Timed lighting presets (morning/afternoon/evening)
* Integration with smart bulbs (Philips Hue, LIFX)
* WebUSB support for physical RGB lights
* Multiple monitor support with different zones

---

## Contributing

Contributions welcome! Keep the project simple, lightweight, and privacy-focused.

**License**: MIT

---

## Notes

This is an experimental, playful tool - a software ring light for your monitor. The best lighting setup depends on your environment, monitor brightness, and personal preference. Experiment with different settings to find what works for you.

*Made with curiosity and a slightly unconventional approach to lighting.*
