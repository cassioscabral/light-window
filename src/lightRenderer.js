// Color temperature to RGB conversion
// Based on Tanner Helland's algorithm
function kelvinToRGB(kelvin) {
  const temp = kelvin / 100;
  let r, g, b;

  // Calculate Red
  if (temp <= 66) {
    r = 255;
  } else {
    r = temp - 60;
    r = 329.698727446 * Math.pow(r, -0.1332047592);
    r = Math.max(0, Math.min(255, r));
  }

  // Calculate Green
  if (temp <= 66) {
    g = temp;
    g = 99.4708025861 * Math.log(g) - 161.1195681661;
  } else {
    g = temp - 60;
    g = 288.1221695283 * Math.pow(g, -0.0755148492);
  }
  g = Math.max(0, Math.min(255, g));

  // Calculate Blue
  if (temp >= 66) {
    b = 255;
  } else if (temp <= 19) {
    b = 0;
  } else {
    b = temp - 10;
    b = 138.5177312231 * Math.log(b) - 305.0447927307;
    b = Math.max(0, Math.min(255, b));
  }

  return { r: Math.round(r), g: Math.round(g), b: Math.round(b) };
}

export class LightRenderer {
  constructor(lightSurface) {
    this.lightSurface = lightSurface;
    this.settings = {
      brightness: 100,
      warmth: 6500,
      vignette: 0,
      diffusion: 0,
    };
    this.currentSize = 'fullscreen';
  }

  updateSettings(newSettings) {
    this.settings = { ...this.settings, ...newSettings };
    this.render();
  }

  updateSize(size, sizeConfig) {
    this.currentSize = size;
    this.lightSurface.style.width = sizeConfig.width;
    this.lightSurface.style.height = sizeConfig.height;

    // Add border radius for non-fullscreen sizes
    if (size === 'fullscreen') {
      this.lightSurface.style.borderRadius = '0';
    } else {
      this.lightSurface.style.borderRadius = '24px';
    }
  }

  render() {
    const { brightness, warmth, vignette, diffusion } = this.settings;

    // Calculate color from temperature
    const rgb = kelvinToRGB(warmth);
    const brightnessMultiplier = brightness / 100;

    // Apply brightness to RGB
    const r = Math.round(rgb.r * brightnessMultiplier);
    const g = Math.round(rgb.g * brightnessMultiplier);
    const b = Math.round(rgb.b * brightnessMultiplier);

    // Apply vignette effect if needed
    if (vignette > 0) {
      const vignetteIntensity = vignette / 100;
      // Create radial gradient that darkens edges
      this.lightSurface.style.background = `
        radial-gradient(
          ellipse at center,
          rgb(${r}, ${g}, ${b}) 0%,
          rgb(${Math.round(r * (1 - vignetteIntensity * 0.5))}, ${Math.round(g * (1 - vignetteIntensity * 0.5))}, ${Math.round(b * (1 - vignetteIntensity * 0.5))}) 50%,
          rgb(${Math.round(r * (1 - vignetteIntensity))}, ${Math.round(g * (1 - vignetteIntensity))}, ${Math.round(b * (1 - vignetteIntensity))}) 100%
        )
      `;
    } else {
      // No vignette - use solid color
      this.lightSurface.style.background = `rgb(${r}, ${g}, ${b})`;
    }

    // Apply diffusion (blur) effect
    if (diffusion > 0) {
      const blurAmount = (diffusion / 100) * 50; // Max 50px blur
      this.lightSurface.style.filter = `blur(${blurAmount}px)`;
    } else {
      this.lightSurface.style.filter = 'none';
    }
  }

  // Get current RGB values for display
  getCurrentColor() {
    const rgb = kelvinToRGB(this.settings.warmth);
    const brightnessMultiplier = this.settings.brightness / 100;
    return {
      r: Math.round(rgb.r * brightnessMultiplier),
      g: Math.round(rgb.g * brightnessMultiplier),
      b: Math.round(rgb.b * brightnessMultiplier),
    };
  }
}
