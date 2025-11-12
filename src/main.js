import { Camera } from './camera.js';
import { Renderer } from './renderer.js';
import { Controls } from './controls.js';

class App {
  constructor() {
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.isInitialized = false;
  }

  async initialize() {
    // Get DOM elements
    const videoElement = document.getElementById('video-source');
    const canvas = document.getElementById('preview-canvas');
    const errorElement = document.getElementById('error-message');
    const loadingElement = document.getElementById('loading');
    const startButton = document.getElementById('start-button');

    // Initialize camera
    this.camera = new Camera();

    startButton.addEventListener('click', async () => {
      loadingElement.style.display = 'block';
      startButton.disabled = true;

      const result = await this.camera.initialize(videoElement);

      loadingElement.style.display = 'none';

      if (!result.success) {
        errorElement.textContent = result.error;
        errorElement.style.display = 'block';
        startButton.disabled = false;
        return;
      }

      // Hide start button and error
      startButton.style.display = 'none';
      errorElement.style.display = 'none';

      // Set canvas size to match video
      const { videoWidth, videoHeight } = videoElement;
      canvas.width = videoWidth;
      canvas.height = videoHeight;

      // Initialize renderer
      this.renderer = new Renderer(canvas, videoElement);

      // Initialize controls
      this.controls = new Controls((filters) => {
        if (this.renderer) {
          this.renderer.updateFilters(filters);
        }
      });
      this.controls.initialize();

      // Start rendering
      this.renderer.start();

      // Show main UI
      document.getElementById('controls-panel').style.display = 'block';

      this.isInitialized = true;
    });

    // Handle window resize
    window.addEventListener('resize', () => {
      if (this.isInitialized && videoElement.videoWidth) {
        const { videoWidth, videoHeight } = videoElement;
        canvas.width = videoWidth;
        canvas.height = videoHeight;
      }
    });
  }

  cleanup() {
    if (this.renderer) {
      this.renderer.stop();
    }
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
