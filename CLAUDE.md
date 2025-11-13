# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Side-Monitor Ring-Light is a browser-based application that transforms your monitor into a software-controlled ring light for video calls. Unlike video filter apps, this uses the **screen itself as a physical light source** to illuminate your face. The optional camera preview is merely a monitoring tool to see how you look under the current lighting.

**Key concept**: The page displays a full-screen colored surface (adjustable brightness and color temperature) that physically lights your face. Think of it as a digital ring light controlled by CSS, not a video filter.

## Development Commands

```bash
# Install dependencies
npm install

# Start development server (opens at http://localhost:3000)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Deploy to GitHub Pages
npm run deploy
```

**Important:** The application must run on a development server (not file://), as the WebRTC getUserMedia API requires a secure context (HTTPS or localhost).

## Architecture

### Core Module Responsibilities

The application uses a simple ES6 class-based architecture focused on **screen illumination**, not video processing:

- **main.js (App)**: Application orchestrator
  - Initializes LightRenderer, Camera (optional), and Controls
  - Handles camera preview toggle functionality
  - Manages lifecycle (cleanup on beforeunload)
  - **Key difference from typical video apps**: Light renderer starts immediately on page load (no "Start" button needed for lighting)

- **lightRenderer.js (LightRenderer)**: Controls the screen's light output
  - Manipulates the `light-surface` div using CSS
  - Supports adjustable window sizes (fullscreen, large 80%, medium 60%, small 40%, compact 30%)
  - Converts color temperature (Kelvin) to RGB using Tanner Helland's algorithm
  - Applies brightness by scaling RGB values
  - Uses CSS radial gradients for vignette effect
  - Uses CSS blur filter for diffusion effect
  - **This is the core of the app** - it makes the screen glow

- **faceAnalyzer.js (FaceAnalyzer)**: Analyzes face brightness for feedback
  - Uses canvas to process video frames every 500ms
  - Samples center 40% of frame (typical face location)
  - Calculates luminance using weighted average (0.299*R + 0.587*G + 0.114*B)
  - Returns brightness (0-100%) and status (too-dark, optimal, too-bright)
  - Provides recommendations for optimal lighting (40-70% range)

- **camera.js (Camera)**: Optional camera preview (monitoring tool only)
  - Requests getUserMedia with VIDEO_CONSTRAINTS (640x480 ideal)
  - Displays in a small floating window (top-left)
  - Completely decoupled from lighting - serves only as a preview
  - Can be toggled on/off or hidden entirely

- **controls.js (Controls)**: UI interaction layer
  - Manages sliders for brightness, warmth, vignette, diffusion
  - Handles preset buttons (Daylight, Warm, Cool, Soft)
  - Keyboard shortcuts: 1-4 for presets, R for reset, P for preview toggle
  - Notifies LightRenderer via callback when settings change

- **constants.js**: Configuration
  - DEFAULT_LIGHT_SETTINGS (brightness, warmth, vignette, diffusion)
  - LIGHT_RANGES (min/max/step for each setting)
  - LIGHT_SIZES (fullscreen, large, medium, small, compact dimensions)
  - VIDEO_CONSTRAINTS (for optional camera preview)

### Data Flow

1. **On page load**: LightRenderer creates a full-screen white surface
2. **User adjusts window size**: Size button click → LightRenderer.updateSize() → CSS width/height changes
3. **User adjusts sliders**: Controls → LightRenderer.updateSettings() → CSS changes on light-surface div
4. **User clicks presets**: Controls applies preset values → LightRenderer updates
5. **Optional camera preview**: User clicks "Start Camera Preview" → Camera.initialize() → Small video window appears
6. **Face analysis starts**: FaceAnalyzer samples frames → calculates brightness → updates UI with feedback

### Key Implementation Details

- **Light rendering**: Pure CSS approach using `background`, `background: radial-gradient()`, and `filter: blur()`
- **Window sizing**: Light surface positioned with `transform: translate(-50%, -50%)` for centering, with smooth CSS transitions
- **Color temperature**: Kelvin-to-RGB conversion produces warm (orange) to cool (blue) tones
- **Vignette**: CSS radial gradient from bright center to darker edges
- **Diffusion**: CSS blur filter for soft lighting effect
- **Face analysis**: Canvas-based sampling every 500ms (not every frame) for performance
- **Brightness calculation**: Uses luminance formula (weighted RGB average) on center 40% of frame
- **No canvas for light**: Light rendering is pure CSS; canvas only used for face analysis
- **Camera is optional**: The app works without camera access; it's purely for user feedback

## File Structure

```
/
├─ index.html                # Page structure (light-surface + controls)
├─ src/
│  ├─ main.js               # App orchestrator
│  ├─ lightRenderer.js      # Screen light controller (CSS manipulation)
│  ├─ faceAnalyzer.js       # Face brightness analysis
│  ├─ camera.js             # Optional WebRTC camera preview
│  ├─ controls.js           # UI controls and presets
│  └─ constants.js          # Configuration
├─ styles/main.css          # Styling (including light-surface layout)
├─ vite.config.js           # Vite build config (base: '/light-window/')
└─ package.json
```

### Old files (no longer used)
- `renderer.js` - Removed (was for canvas video processing)
- `filters.js` - Removed (was for pixel manipulation)

## Vite Configuration

- **Base path**: `/light-window/` (for GitHub Pages deployment)
- **Dev server**: Port 3005, auto-opens browser
- **Build output**: `dist/` directory

## Deployment

The project is configured for GitHub Pages deployment:
- Repository: `https://github.com/cassioscabral/light-window`
- Deployed URL: `https://cassioscabral.github.io/light-window/`
- See DEPLOYMENT.md for GitHub Actions setup instructions

## Browser Compatibility

- **Recommended**: Chrome/Edge (best WebRTC support for camera preview)
- **Supported**: Firefox
- **Limited**: Safari (some WebRTC limitations, but light functionality works fine)

## Privacy & Security

All processing happens client-side:
- Light rendering is pure CSS (no data involved)
- Camera preview is optional and local-only (no frames transmitted)
- No analytics, no tracking, no server communication

## Common Development Tasks

### Adding a new preset

Edit `src/controls.js` in the `initializePresets()` method:

```javascript
const presets = {
  myPreset: {
    brightness: 85,
    warmth: 4000,
    vignette: 20,
    diffusion: 15,
  },
  // ... existing presets
};
```

Then add a button in `index.html`:

```html
<button id="preset-myPreset" class="preset-btn">🎨 My Preset (5)</button>
```

And add keyboard shortcut in controls.js keyboard handler.

### Adjusting color temperature algorithm

Modify `kelvinToRGB()` function in `src/lightRenderer.js`. This uses Tanner Helland's algorithm to convert Kelvin values to RGB.

### Changing default light settings

Edit `DEFAULT_LIGHT_SETTINGS` in `src/constants.js`.

## Testing

Open the page and test:

1. **Light window sizing**: Click size buttons to resize the light surface (Full Screen → Medium → Compact)
2. **Light controls**: Sliders adjust screen brightness/color in real-time
3. **Presets**: Buttons change lighting instantly (try Daylight vs Warm vs Soft)
4. **Camera preview** (optional):
   - Click "Start Camera Preview"
   - Brightness meter appears at bottom of preview
   - Adjust light settings and watch the meter respond
   - Should show 🟢 "Optimal" when face is properly lit (40-70% brightness)

**Important**:
- Camera preview is NOT required to test the main functionality. The screen light works independently.
- Face brightness analysis only activates when camera preview is running
- Test on different screen sizes to verify responsive behavior
