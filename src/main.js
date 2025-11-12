import { Camera } from './camera.js';
import { LightRenderer } from './lightRenderer.js';
import { Controls } from './controls.js';

class App {
  constructor() {
    this.camera = null;
    this.lightRenderer = null;
    this.controls = null;
    this.cameraActive = false;
    this.previewVisible = true;
  }

  async initialize() {
    // Get DOM elements
    const lightSurface = document.getElementById('light-surface');
    const videoElement = document.getElementById('video-source');
    const cameraPreview = document.getElementById('camera-preview');
    const errorElement = document.getElementById('error-message');
    const loadingElement = document.getElementById('loading');
    const startButton = document.getElementById('start-button');
    const togglePreviewBtn = document.getElementById('toggle-preview-btn');

    // Initialize light renderer immediately
    this.lightRenderer = new LightRenderer(lightSurface);
    this.lightRenderer.render();

    // Initialize controls
    this.controls = new Controls((settings) => {
      if (this.lightRenderer) {
        this.lightRenderer.updateSettings(settings);
      }
    });
    this.controls.initialize();

    // Initialize camera
    this.camera = new Camera();

    // Start camera button
    startButton.addEventListener('click', async () => {
      loadingElement.style.display = 'block';
      startButton.disabled = true;
      errorElement.style.display = 'none';

      const result = await this.camera.initialize(videoElement);

      loadingElement.style.display = 'none';

      if (!result.success) {
        errorElement.textContent = result.error;
        errorElement.style.display = 'block';
        startButton.disabled = false;
        return;
      }

      // Camera successfully started
      this.cameraActive = true;
      startButton.style.display = 'none';
      cameraPreview.style.display = 'block';
      togglePreviewBtn.style.display = 'inline-block';
    });

    // Toggle preview visibility
    togglePreviewBtn.addEventListener('click', () => {
      this.previewVisible = !this.previewVisible;
      if (this.previewVisible) {
        cameraPreview.style.display = 'block';
        document.getElementById('preview-toggle-text').textContent = 'Hide Preview';
      } else {
        cameraPreview.style.display = 'none';
        document.getElementById('preview-toggle-text').textContent = 'Show Preview';
      }
    });

    // Keyboard shortcut for toggling preview
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;

      if (e.key.toLowerCase() === 'p' && this.cameraActive) {
        togglePreviewBtn.click();
      }
    });
  }

  cleanup() {
    if (this.camera) {
      this.camera.stop();
    }
  }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.initialize();

  // Cleanup on page unload
  window.addEventListener('beforeunload', () => {
    app.cleanup();
  });
});
