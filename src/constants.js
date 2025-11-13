// Default light settings
export const DEFAULT_LIGHT_SETTINGS = {
  brightness: 100, // 0-100%
  warmth: 6500, // Color temperature in Kelvin (2000-9000)
  vignette: 0, // 0-100% (focus effect)
  diffusion: 0, // 0-100% (soft blur effect)
};

// Light setting ranges
export const LIGHT_RANGES = {
  brightness: { min: 0, max: 100, step: 1 },
  warmth: { min: 2000, max: 9000, step: 100 },
  vignette: { min: 0, max: 100, step: 1 },
  diffusion: { min: 0, max: 100, step: 1 },
};

// Light window size presets
export const LIGHT_SIZES = {
  fullscreen: {
    width: '100vw',
    height: '100vh',
    label: 'Full Screen'
  },
  large: {
    width: '80vw',
    height: '80vh',
    label: 'Large (80%)'
  },
  medium: {
    width: '60vw',
    height: '60vh',
    label: 'Medium (60%)'
  },
  small: {
    width: '40vw',
    height: '40vh',
    label: 'Small (40%)'
  },
  compact: {
    width: '30vw',
    height: '30vh',
    label: 'Compact (30%)'
  }
};

export const DEFAULT_LIGHT_SIZE = 'fullscreen';

// Video constraints for camera preview
// Try to disable auto-exposure and auto-white-balance to get accurate brightness readings
export const VIDEO_CONSTRAINTS = {
  video: {
    width: { ideal: 640 },
    height: { ideal: 480 },
    facingMode: 'user',
    // Advanced constraints to prevent camera from auto-adjusting
    // This helps our brightness measurements reflect actual light changes
    advanced: [
      { exposureMode: 'manual' },
      { whiteBalanceMode: 'manual' }
    ]
  },
  audio: false,
};
