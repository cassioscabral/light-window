import { VIDEO_CONSTRAINTS } from './constants.js';

export class Camera {
  constructor() {
    this.stream = null;
    this.videoElement = null;
    this.isActive = false;
  }

  async initialize(videoElement) {
    this.videoElement = videoElement;

    try {
      this.stream = await navigator.mediaDevices.getUserMedia(VIDEO_CONSTRAINTS);
      this.videoElement.srcObject = this.stream;

      // Wait for video to be ready
      await new Promise((resolve) => {
        this.videoElement.onloadedmetadata = () => {
          this.videoElement.play();
          resolve();
        };
      });

      this.isActive = true;
      return { success: true };
    } catch (error) {
      console.error('Camera access error:', error);
      return {
        success: false,
        error: this.getErrorMessage(error)
      };
    }
  }

  getErrorMessage(error) {
    if (error.name === 'NotAllowedError') {
      return 'Camera access denied. Please allow camera permissions and reload.';
    } else if (error.name === 'NotFoundError') {
      return 'No camera found. Please connect a camera and reload.';
    } else if (error.name === 'NotReadableError') {
      return 'Camera is already in use by another application.';
    } else {
      return `Camera error: ${error.message}`;
    }
  }

  stop() {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
      this.isActive = false;
    }
  }

  getVideoElement() {
    return this.videoElement;
  }
}
