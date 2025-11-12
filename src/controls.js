import { DEFAULT_LIGHT_SETTINGS } from './constants.js';

export class Controls {
  constructor(onSettingsChange) {
    this.onSettingsChange = onSettingsChange;
    this.settings = { ...DEFAULT_LIGHT_SETTINGS };
    this.sliders = {};
    this.valueDisplays = {};
  }

  initialize() {
    // Get all slider elements
    Object.keys(DEFAULT_LIGHT_SETTINGS).forEach(settingName => {
      const slider = document.getElementById(`${settingName}-slider`);
      const valueDisplay = document.getElementById(`${settingName}-value`);

      if (slider) {
        this.sliders[settingName] = slider;
        this.valueDisplays[settingName] = valueDisplay;

        // Set initial values
        slider.value = DEFAULT_LIGHT_SETTINGS[settingName];
        this.updateValueDisplay(settingName, DEFAULT_LIGHT_SETTINGS[settingName]);

        // Add event listener
        slider.addEventListener('input', (e) => {
          this.handleSliderChange(settingName, parseFloat(e.target.value));
        });
      }
    });

    // Reset button
    const resetBtn = document.getElementById('reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => this.resetSettings());
    }

    // Preset buttons
    this.initializePresets();
  }

  handleSliderChange(settingName, value) {
    this.settings[settingName] = value;
    this.updateValueDisplay(settingName, value);
    this.onSettingsChange(this.settings);
  }

  updateValueDisplay(settingName, value) {
    if (this.valueDisplays[settingName]) {
      let displayValue = value;

      // Format display value based on setting type
      if (settingName === 'warmth') {
        displayValue = `${Math.round(value)}K`;
      } else if (settingName === 'diffusion') {
        displayValue = `${Math.round(value)}%`;
      } else {
        displayValue = `${Math.round(value)}%`;
      }

      this.valueDisplays[settingName].textContent = displayValue;
    }
  }

  resetSettings() {
    Object.keys(DEFAULT_LIGHT_SETTINGS).forEach(settingName => {
      const value = DEFAULT_LIGHT_SETTINGS[settingName];
      this.settings[settingName] = value;

      if (this.sliders[settingName]) {
        this.sliders[settingName].value = value;
        this.updateValueDisplay(settingName, value);
      }
    });

    this.onSettingsChange(this.settings);
  }

  initializePresets() {
    const presets = {
      daylight: {
        brightness: 100,
        warmth: 6500, // Neutral white
        vignette: 0,
        diffusion: 0,
      },
      warm: {
        brightness: 90,
        warmth: 3500, // Warm/orange
        vignette: 15,
        diffusion: 10,
      },
      cool: {
        brightness: 95,
        warmth: 8000, // Cool/blue
        vignette: 0,
        diffusion: 5,
      },
      soft: {
        brightness: 70,
        warmth: 4500, // Slightly warm
        vignette: 30,
        diffusion: 25,
      },
    };

    // Add click handlers for preset buttons
    Object.keys(presets).forEach(presetName => {
      const button = document.getElementById(`preset-${presetName}`);
      if (button) {
        button.addEventListener('click', () => {
          this.applyPreset(presets[presetName]);
        });
      }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return; // Ignore if typing in input

      switch (e.key.toLowerCase()) {
        case '1':
          this.applyPreset(presets.daylight);
          break;
        case '2':
          this.applyPreset(presets.warm);
          break;
        case '3':
          this.applyPreset(presets.cool);
          break;
        case '4':
          this.applyPreset(presets.soft);
          break;
        case 'r':
          this.resetSettings();
          break;
      }
    });
  }

  applyPreset(preset) {
    Object.keys(preset).forEach(settingName => {
      const value = preset[settingName];
      this.settings[settingName] = value;

      if (this.sliders[settingName]) {
        this.sliders[settingName].value = value;
        this.updateValueDisplay(settingName, value);
      }
    });

    this.onSettingsChange(this.settings);
  }

  getSettings() {
    return { ...this.settings };
  }
}
