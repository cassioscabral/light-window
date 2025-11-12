// Default filter values
export const DEFAULT_FILTERS = {
  brightness: 100,
  contrast: 100,
  warmth: 6500, // Color temperature in Kelvin
  saturation: 100,
  vignette: 0,
  blur: 0,
};

// Filter ranges
export const FILTER_RANGES = {
  brightness: { min: 0, max: 200, step: 1 },
  contrast: { min: 50, max: 150, step: 1 },
  warmth: { min: 2000, max: 9000, step: 100 },
  saturation: { min: 0, max: 200, step: 1 },
  vignette: { min: 0, max: 100, step: 1 },
  blur: { min: 0, max: 10, step: 1 },
};

// Video constraints
export const VIDEO_CONSTRAINTS = {
  video: {
    width: { ideal: 1280 },
    height: { ideal: 720 },
    facingMode: 'user',
  },
  audio: false,
};

// Canvas settings
export const TARGET_FPS = 30;
export const FRAME_INTERVAL = 1000 / TARGET_FPS;
