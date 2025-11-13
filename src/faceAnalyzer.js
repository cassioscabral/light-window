export class FaceAnalyzer {
  constructor(videoElement) {
    this.videoElement = videoElement;
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
    this.isAnalyzing = false;
    this.animationFrameId = null;
    this.onBrightnessUpdate = null;
  }

  start(callback) {
    this.onBrightnessUpdate = callback;
    this.isAnalyzing = true;
    this.analyze();
  }

  stop() {
    this.isAnalyzing = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  analyze = () => {
    if (!this.isAnalyzing) return;

    if (this.videoElement.readyState === this.videoElement.HAVE_ENOUGH_DATA) {
      const brightness = this.calculateFaceBrightness();
      const status = this.getBrightnessStatus(brightness);

      if (this.onBrightnessUpdate) {
        this.onBrightnessUpdate({ brightness, status });
      }
    }

    // Analyze every 500ms (not every frame for performance)
    setTimeout(() => {
      this.animationFrameId = requestAnimationFrame(this.analyze);
    }, 500);
  };

  calculateFaceBrightness() {
    const video = this.videoElement;

    // Set canvas size to match video
    this.canvas.width = video.videoWidth;
    this.canvas.height = video.videoHeight;

    // Draw current frame
    this.ctx.drawImage(video, 0, 0, this.canvas.width, this.canvas.height);

    // Get center region (approximate face location)
    // Face is typically in center 40% of frame
    const centerWidth = this.canvas.width * 0.4;
    const centerHeight = this.canvas.height * 0.4;
    const centerX = (this.canvas.width - centerWidth) / 2;
    const centerY = (this.canvas.height - centerHeight) / 2;

    const imageData = this.ctx.getImageData(
      centerX,
      centerY,
      centerWidth,
      centerHeight
    );

    // Calculate average brightness
    let totalBrightness = 0;
    const data = imageData.data;
    const pixelCount = data.length / 4;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      // Use luminance formula (weighted average)
      const brightness = (0.299 * r + 0.587 * g + 0.114 * b);
      totalBrightness += brightness;
    }

    const avgBrightness = totalBrightness / pixelCount;

    // Normalize to 0-100 scale
    return Math.round((avgBrightness / 255) * 100);
  }

  getBrightnessStatus(brightness) {
    // Optimal face brightness for video calls is typically 40-70%
    // (in the 0-100 scale where 0=black, 100=white)

    if (brightness < 30) {
      return {
        level: 'too-dark',
        label: 'Too Dark',
        emoji: '🔴',
        message: 'Increase screen brightness for better lighting',
        color: '#ff5252'
      };
    } else if (brightness < 40) {
      return {
        level: 'slightly-dark',
        label: 'Slightly Dark',
        emoji: '🟠',
        message: 'Could use a bit more light',
        color: '#ff9800'
      };
    } else if (brightness <= 70) {
      return {
        level: 'optimal',
        label: 'Optimal',
        emoji: '🟢',
        message: 'Great lighting!',
        color: '#51cf66'
      };
    } else if (brightness <= 80) {
      return {
        level: 'slightly-bright',
        label: 'Slightly Bright',
        emoji: '🟡',
        message: 'Could reduce brightness slightly',
        color: '#ffd43b'
      };
    } else {
      return {
        level: 'too-bright',
        label: 'Too Bright',
        emoji: '⚪',
        message: 'Reduce screen brightness to avoid washout',
        color: '#e0e0e0'
      };
    }
  }
}
