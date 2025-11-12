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

// Video constraints for camera preview
export const VIDEO_CONSTRAINTS = {
  video: {
    width: { ideal: 640 },
    height: { ideal: 480 },
    facingMode: 'user',
  },
  audio: false,
};
