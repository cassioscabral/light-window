/**
 * CustomPresetsManager
 * Handles saving, loading, and managing user's custom presets with ideal tone targets
 */
export class CustomPresetsManager {
  constructor() {
    this.presets = this.loadFromStorage(); // Array of presets
    this.onPresetChange = null;
    this.nextId = this.getNextId();
  }

  /**
   * Load presets from localStorage
   */
  loadFromStorage() {
    try {
      const stored = localStorage.getItem('lightWindowCustomPresets');
      if (stored) {
        const parsed = JSON.parse(stored);
        // Ensure it's an array
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch (error) {
      console.error('Failed to load presets:', error);
    }

    // Default empty array
    return [];
  }

  getNextId() {
    if (this.presets.length === 0) return 1;
    const maxId = Math.max(...this.presets.map(p => p.id || 0));
    return maxId + 1;
  }

  /**
   * Save presets to localStorage
   */
  saveToStorage() {
    try {
      localStorage.setItem('lightWindowCustomPresets', JSON.stringify(this.presets));
    } catch (error) {
      console.error('Failed to save presets:', error);
    }
  }

  /**
   * Create a new preset with screenshot
   */
  async createPreset(name, lightSettings, faceData, screenshotDataUrl) {
    const preset = {
      id: this.nextId++,
      name: name || `My Setup ${this.presets.length + 1}`,
      lightSettings: { ...lightSettings },
      idealTone: {
        faceData: { ...faceData },
        lightSettings: { ...lightSettings },
        screenshot: screenshotDataUrl,
        capturedAt: new Date().toISOString()
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.presets.push(preset);
    this.saveToStorage();

    if (this.onPresetChange) {
      this.onPresetChange();
    }

    return preset;
  }

  /**
   * Get a preset by ID
   */
  getPreset(id) {
    return this.presets.find(p => p.id === id) || null;
  }

  /**
   * Get all presets
   */
  getAllPresets() {
    return [...this.presets];
  }

  /**
   * Check if a preset has an ideal tone captured
   */
  hasIdealTone(id) {
    const preset = this.getPreset(id);
    return preset && preset.idealTone !== null;
  }

  /**
   * Apply a preset (returns the light settings to apply)
   */
  applyPreset(id) {
    const preset = this.getPreset(id);
    if (!preset) {
      throw new Error('Preset not found.');
    }

    return preset.lightSettings;
  }

  /**
   * Delete a preset
   */
  deletePreset(id) {
    const index = this.presets.findIndex(p => p.id === id);
    if (index !== -1) {
      this.presets.splice(index, 1);
      this.saveToStorage();

      if (this.onPresetChange) {
        this.onPresetChange();
      }
    }
  }

  /**
   * Calculate adjustment needed to match ideal tone
   * Returns settings adjustments to move current face data toward ideal
   */
  calculateAdjustmentForIdealTone(id, currentFaceData, currentLightSettings) {
    const preset = this.getPreset(id);
    if (!preset || !preset.idealTone) {
      return null;
    }

    const idealFaceData = preset.idealTone.faceData;
    const idealLightSettings = preset.idealTone.lightSettings;

    // Calculate average brightness difference
    const currentAvgBrightness = this.getAverageBrightness(currentFaceData);
    const idealAvgBrightness = this.getAverageBrightness(idealFaceData);
    const brightnessDiff = idealAvgBrightness - currentAvgBrightness;

    // Calculate the ratio between ideal and current
    const brightnessRatio = idealAvgBrightness / (currentAvgBrightness || 1);

    // Calculate new settings to move toward ideal
    // We'll adjust screen brightness proportionally
    let targetBrightness = currentLightSettings.brightness;

    // If face is too dark compared to ideal, increase screen brightness
    // If face is too bright compared to ideal, decrease screen brightness
    if (Math.abs(brightnessDiff) > 10) { // Significant difference
      if (brightnessDiff > 0) {
        // Need to brighten face
        const adjustment = Math.min(30, brightnessDiff / 3);
        targetBrightness = Math.min(100, currentLightSettings.brightness + adjustment);
      } else {
        // Need to darken face
        const adjustment = Math.min(30, Math.abs(brightnessDiff) / 3);
        targetBrightness = Math.max(20, currentLightSettings.brightness - adjustment);
      }
    }

    // Also move other settings toward ideal gradually (blend by 30%)
    const blendFactor = 0.3;
    const targetWarmth = Math.round(
      currentLightSettings.warmth + (idealLightSettings.warmth - currentLightSettings.warmth) * blendFactor
    );
    const targetVignette = Math.round(
      currentLightSettings.vignette + (idealLightSettings.vignette - currentLightSettings.vignette) * blendFactor
    );
    const targetDiffusion = Math.round(
      currentLightSettings.diffusion + (idealLightSettings.diffusion - currentLightSettings.diffusion) * blendFactor
    );

    return {
      brightness: Math.round(targetBrightness),
      warmth: targetWarmth,
      vignette: targetVignette,
      diffusion: targetDiffusion,
      brightnessRatio,
      brightnessDiff: Math.round(brightnessDiff)
    };
  }

  /**
   * Helper to calculate average face brightness
   */
  getAverageBrightness(faceData) {
    if (!faceData || typeof faceData !== 'object') return 128;

    const values = Object.values(faceData);
    if (values.length === 0) return 128;

    return values.reduce((a, b) => a + b, 0) / values.length;
  }

}
