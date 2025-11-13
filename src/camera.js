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

      // Log camera capabilities and settings
      const videoTrack = this.stream.getVideoTracks()[0];
      if (videoTrack) {
        const capabilities = videoTrack.getCapabilities ? videoTrack.getCapabilities() : {};
        const settings = videoTrack.getSettings ? videoTrack.getSettings() : {};

        console.log('📹 Camera Capabilities:', capabilities);
        console.log('📹 Camera Settings:', settings);

        // Check if manual exposure is supported and working
        if (capabilities.exposureMode) {
          console.log('✅ Exposure modes supported:', capabilities.exposureMode);
          if (settings.exposureMode === 'manual') {
            console.log('✅ Manual exposure mode is ACTIVE');
          } else {
            console.warn('⚠️ Manual exposure requested but camera is using:', settings.exposureMode);
            console.warn('⚠️ Auto-exposure may interfere with brightness measurements!');
          }
        } else {
          console.warn('⚠️ Camera does not support exposure mode controls');
          console.warn('⚠️ Auto-exposure WILL interfere with brightness measurements!');
        }

        // Check white balance
        if (settings.whiteBalanceMode) {
          console.log('📸 White balance mode:', settings.whiteBalanceMode);
        }
      }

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
