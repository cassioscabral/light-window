// Color temperature to RGB conversion
// Based on Tanner Helland's algorithm
export function kelvinToRGB(kelvin) {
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

  return { r: r / 255, g: g / 255, b: b / 255 };
}

export class FilterProcessor {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { willReadFrequently: true });
    this.filters = {
      brightness: 100,
      contrast: 100,
      warmth: 6500,
      saturation: 100,
      vignette: 0,
      blur: 0,
    };
  }

  updateFilters(newFilters) {
    this.filters = { ...this.filters, ...newFilters };
  }

  applyFilters(sourceVideo) {
    const { width, height } = this.canvas;

    // Draw the video frame
    this.ctx.drawImage(sourceVideo, 0, 0, width, height);

    // Get image data
    const imageData = this.ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    // Apply brightness, contrast, warmth, and saturation
    this.applyColorAdjustments(data, width, height);

    // Put modified image data back
    this.ctx.putImageData(imageData, 0, 0);

    // Apply vignette (uses compositing, so applied after putImageData)
    if (this.filters.vignette > 0) {
      this.applyVignette(width, height);
    }

    // Apply blur (canvas filter)
    // Note: blur is applied on next frame due to canvas filter limitations
  }

  applyColorAdjustments(data, width, height) {
    const brightness = this.filters.brightness / 100;
    const contrast = this.filters.contrast / 100;
    const saturation = this.filters.saturation / 100;
    const warmthRGB = kelvinToRGB(this.filters.warmth);

    const contrastFactor = (259 * (contrast * 255 + 255)) / (255 * (259 - contrast * 255));

    for (let i = 0; i < data.length; i += 4) {
      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];

      // Apply brightness
      r *= brightness;
      g *= brightness;
      b *= brightness;

      // Apply contrast
      r = contrastFactor * (r - 128) + 128;
      g = contrastFactor * (g - 128) + 128;
      b = contrastFactor * (b - 128) + 128;

      // Apply saturation
      const gray = 0.2989 * r + 0.587 * g + 0.114 * b;
      r = gray + saturation * (r - gray);
      g = gray + saturation * (g - gray);
      b = gray + saturation * (b - gray);

      // Apply warmth (color temperature)
      r *= warmthRGB.r * 1.2; // Boost red channel for warmth
      g *= warmthRGB.g;
      b *= warmthRGB.b * 0.9; // Reduce blue for warmth

      // Clamp values
      data[i] = Math.max(0, Math.min(255, r));
      data[i + 1] = Math.max(0, Math.min(255, g));
      data[i + 2] = Math.max(0, Math.min(255, b));
    }
  }

  applyVignette(width, height) {
    const intensity = this.filters.vignette / 100;
    const centerX = width / 2;
    const centerY = height / 2;
    const maxDist = Math.sqrt(centerX * centerX + centerY * centerY);

    const gradient = this.ctx.createRadialGradient(
      centerX, centerY, 0,
      centerX, centerY, maxDist
    );

    gradient.addColorStop(0, `rgba(0, 0, 0, 0)`);
    gradient.addColorStop(0.5, `rgba(0, 0, 0, ${intensity * 0.3})`);
    gradient.addColorStop(1, `rgba(0, 0, 0, ${intensity * 0.8})`);

    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, width, height);
  }

  setCanvasSize(width, height) {
    this.canvas.width = width;
    this.canvas.height = height;
  }
}
