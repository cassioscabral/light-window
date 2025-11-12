import { FRAME_INTERVAL } from './constants.js';
import { FilterProcessor } from './filters.js';

export class Renderer {
  constructor(canvas, videoElement) {
    this.canvas = canvas;
    this.videoElement = videoElement;
    this.filterProcessor = new FilterProcessor(canvas);
    this.isRendering = false;
    this.lastFrameTime = 0;
    this.animationFrameId = null;
    this.fps = 0;
    this.frameCount = 0;
    this.fpsUpdateTime = 0;
  }

  start() {
    if (this.isRendering) return;

    this.isRendering = true;
    this.lastFrameTime = performance.now();
    this.fpsUpdateTime = this.lastFrameTime;
    this.render();
  }

  stop() {
    this.isRendering = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  render = () => {
    if (!this.isRendering) return;

    const currentTime = performance.now();
    const elapsed = currentTime - this.lastFrameTime;

    // Throttle to target FPS
    if (elapsed >= FRAME_INTERVAL) {
      this.lastFrameTime = currentTime;

      // Apply filters and render
      if (this.videoElement.readyState === this.videoElement.HAVE_ENOUGH_DATA) {
        this.filterProcessor.applyFilters(this.videoElement);
      }

      // Update FPS counter
      this.frameCount++;
      const fpsElapsed = currentTime - this.fpsUpdateTime;
      if (fpsElapsed >= 1000) {
        this.fps = Math.round((this.frameCount * 1000) / fpsElapsed);
        this.frameCount = 0;
        this.fpsUpdateTime = currentTime;
        this.updateFPSDisplay();
      }
    }

    this.animationFrameId = requestAnimationFrame(this.render);
  };

  updateFPSDisplay() {
    const fpsElement = document.getElementById('fps-counter');
    if (fpsElement) {
      fpsElement.textContent = `${this.fps} FPS`;
    }
  }

  updateFilters(filters) {
    this.filterProcessor.updateFilters(filters);
  }

  resizeCanvas(width, height) {
    this.filterProcessor.setCanvasSize(width, height);
  }

  getFPS() {
    return this.fps;
  }
}
