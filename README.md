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

### Light Controls
* **Adjustable brightness**: Control light intensity from 0-100%
* **Color temperature**: Adjust warmth from cool (9000K) to warm (2000K) for different lighting moods
* **Focus (vignette)**: Create a focused center light or edge-to-edge illumination
* **Diffusion**: Add soft blur effect for gentler lighting
* **Presets**: Quick-access presets for common scenarios (Daylight, Warm, Cool, Soft)

### Light Window Sizing
* **Adjustable window size**: Use full screen or resize to portion of screen (Large 80%, Medium 60%, Small 40%, Compact 30%)
* **Perfect for any setup**: Works with small laptops, large monitors, or just a portion of your screen
* **Rounded corners**: Non-fullscreen modes display with elegant rounded edges

### Smart Feedback
* **Face brightness analysis**: Real-time analysis of your face lighting levels
* **Visual feedback meter**: Shows if you're too dark 🔴, optimal 🟢, or too bright ⚪
* **Intelligent recommendations**: Suggests adjustments to achieve optimal lighting (40-70% brightness range)
* **Camera preview**: Optional webcam window to see how the lighting affects your appearance

### AI-Powered Analysis 🤖
* **MediaPipe Face Mesh**: Professional-grade face detection running entirely in your browser
* **Naturalness scoring**: AI analyzes your lighting quality (0-100 score) based on:
  - Contrast ratio between facial features
  - Skin tone uniformity across face
  - Shadow softness (harsh vs natural)
  - Feature visibility and definition
  - Overall exposure quality
* **Auto-Tune button**: One-click AI optimization that automatically adjusts all settings for professional results
* **Real-time recommendations**: AI suggests specific improvements (e.g., "Add diffusion to soften harsh shadows")
* **Privacy-first**: AI model runs 100% in browser - no data sent to servers

### Convenience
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

1. Open the page on your side monitor (or any screen/portion you want to use as a light source)
2. Choose your light window size (Full Screen, Large, Medium, Small, or Compact)
3. Adjust the light settings using the controls on the right
4. (Optional) Click "Start Camera Preview" to:
   - See how you look under the current lighting
   - Get real-time brightness feedback with recommendations
   - Enable AI-powered naturalness analysis
5. (Optional) Click "🤖 Auto-Tune with AI" to let AI automatically find the best settings for you
6. Use presets or manual controls to fine-tune your ideal lighting
7. Keep the page open during your video calls

---

## Controls

### Light Window Size

* **Full Screen**: Uses entire screen (100%)
* **Large**: 80% of screen
* **Medium**: 60% of screen
* **Small**: 40% of screen
* **Compact**: 30% of screen

Choose based on your monitor size and how much light you need. Smaller laptops may need Full Screen, while larger monitors can use Medium or Small.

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

### Brightness Feedback (with Camera Preview)

When camera preview is active, you'll see a real-time brightness meter showing:
* 🔴 **Too Dark** (< 30%): Increase screen brightness
* 🟠 **Slightly Dark** (30-40%): Could use more light
* 🟢 **Optimal** (40-70%): Perfect lighting!
* 🟡 **Slightly Bright** (70-80%): Consider reducing slightly
* ⚪ **Too Bright** (> 80%): Reduce brightness to avoid washout

### AI Naturalness Score (with Camera Preview)

The AI analysis panel shows a comprehensive quality assessment:
* 🌟 **Excellent** (85-100): Professional studio-quality lighting
* 🟢 **Good** (70-84): Natural and well-lit appearance
* 🟡 **Fair** (55-69): Decent but room for improvement
* 🟠 **Needs Work** (40-54): Significant adjustments recommended
* 🔴 **Poor** (0-39): Lighting quality is very poor

**AI analyzes:**
- **Contrast**: Balance between light and shadow (not too flat, not too harsh)
- **Uniformity**: Even illumination across your face
- **Visibility**: Clear definition of facial features
- **Shadow Softness**: Natural vs harsh shadow transitions
* **Exposure**: Proper brightness without over/underexposure

### Keyboard Shortcuts

* `1-4`: Apply preset
* `R`: Reset to defaults
* `P`: Toggle camera preview visibility

---

## Tech Stack

* **Vanilla JavaScript (ES6 modules)** - No frameworks needed
* **WebRTC getUserMedia** - For optional camera preview
* **MediaPipe Face Mesh** - Google's ML model for face landmark detection (~2MB)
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
│  ├─ faceAnalyzer.js     # Basic face brightness analysis
│  ├─ aiAnalyzer.js       # AI-powered naturalness analysis (MediaPipe)
│  ├─ controls.js         # UI controls and presets
│  └─ constants.js        # Configuration
├─ styles/main.css        # Layout and styling
└─ vite.config.js         # Build configuration
```

### Key Design

* **LightRenderer**: Adjusts the light surface size and appearance using CSS (background colors, gradients for vignette, blur filters for diffusion)
* **FaceAnalyzer**: Processes camera frames every 500ms to calculate average face brightness and provide feedback
* **AIFaceAnalyzer**: Uses MediaPipe Face Mesh to detect 468 facial landmarks, analyze lighting quality across different face regions, calculate naturalness score, and suggest optimal settings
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

* ✅ ~~Face brightness analysis~~ (Implemented!)
* ✅ ~~Adjustable light window size~~ (Implemented!)
* ✅ ~~AI-powered naturalness analysis~~ (Implemented!)
* ✅ ~~Auto-tune with AI~~ (Implemented!)
* Continuous auto-adjust (real-time adjustments as you move)
* Timed lighting presets (morning/afternoon/evening with smooth transitions)
* Integration with smart bulbs (Philips Hue, LIFX)
* WebUSB support for physical RGB lights
* Multiple monitor support with different zones
* Save/load custom presets to localStorage
* Export AI analysis data for professional use

---

## Contributing

Contributions welcome! Keep the project simple, lightweight, and privacy-focused.

---

## Author

Created by **Cassio Scabral**

- GitHub: [@cassioscabral](https://github.com/cassioscabral)
- LinkedIn: [Cassio Scabral](https://www.linkedin.com/in/cassioscabral)

---

## Support This Project

If you find this tool useful and want to support its development:

- 💰 [Support me on Ko-fi](https://ko-fi.com/cassioscabral)

Your support helps maintain and improve this project!

---

## License

**MIT License** - see [LICENSE](LICENSE) file for details.

Copyright (c) 2025 Cassio Scabral

---

## Notes

This is an experimental, playful tool - a software ring light for your monitor. The best lighting setup depends on your environment, monitor brightness, and personal preference. Experiment with different settings to find what works for you.

*Made with curiosity and a slightly unconventional approach to lighting.*
