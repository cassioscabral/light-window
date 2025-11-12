import { DEFAULT_FILTERS, FILTER_RANGES } from './constants.js';

export class Controls {
  constructor(onFilterChange) {
    this.onFilterChange = onFilterChange;
    this.filters = { ...DEFAULT_FILTERS };
    this.sliders = {};
    this.valueDisplays = {};
  }

  initialize() {
    // Get all slider elements
    Object.keys(DEFAULT_FILTERS).forEach(filterName => {
      const slider = document.getElementById(`${filterName}-slider`);
      const valueDisplay = document.getElementById(`${filterName}-value`);

      if (slider) {
        this.sliders[filterName] = slider;
        this.valueDisplays[filterName] = valueDisplay;

        // Set initial values
        slider.value = DEFAULT_FILTERS[filterName];
        this.updateValueDisplay(filterName, DEFAULT_FILTERS[filterName]);

        // Add event listener
        slider.addEventListener('input', (e) => {
          this.handleSliderChange(filterName, parseFloat(e.target.value));
        });
      }
    });

    // Reset button
    const resetBtn = document.getElementById('reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => this.resetFilters());
    }

    // Preset buttons
    this.initializePresets();
  }

  handleSliderChange(filterName, value) {
    this.filters[filterName] = value;
    this.updateValueDisplay(filterName, value);
    this.onFilterChange(this.filters);
  }

  updateValueDisplay(filterName, value) {
    if (this.valueDisplays[filterName]) {
      let displayValue = value;

      // Format display value based on filter type
      if (filterName === 'warmth') {
        displayValue = `${Math.round(value)}K`;
      } else if (filterName === 'blur') {
        displayValue = `${value}px`;
      } else {
        displayValue = `${Math.round(value)}`;
      }

      this.valueDisplays[filterName].textContent = displayValue;
    }
  }

  resetFilters() {
    Object.keys(DEFAULT_FILTERS).forEach(filterName => {
      const value = DEFAULT_FILTERS[filterName];
      this.filters[filterName] = value;

      if (this.sliders[filterName]) {
        this.sliders[filterName].value = value;
        this.updateValueDisplay(filterName, value);
      }
    });

    this.onFilterChange(this.filters);
  }

  initializePresets() {
    const presets = {
      daylight: {
        brightness: 110,
        contrast: 105,
        warmth: 6500,
        saturation: 110,
        vignette: 0,
        blur: 0,
      },
      office: {
        brightness: 120,
        contrast: 110,
        warmth: 5500,
        saturation: 105,
        vignette: 10,
        blur: 0,
      },
      evening: {
        brightness: 130,
        contrast: 100,
        warmth: 3500,
        saturation: 100,
        vignette: 20,
        blur: 0,
      },
      lowlight: {
        brightness: 150,
        contrast: 120,
        warmth: 4000,
        saturation: 95,
        vignette: 25,
        blur: 0,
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

      switch (e.key) {
        case '1':
          this.applyPreset(presets.daylight);
          break;
        case '2':
          this.applyPreset(presets.office);
          break;
        case '3':
          this.applyPreset(presets.evening);
          break;
        case '4':
          this.applyPreset(presets.lowlight);
          break;
        case 'r':
          this.resetFilters();
          break;
      }
    });
  }

  applyPreset(preset) {
    Object.keys(preset).forEach(filterName => {
      const value = preset[filterName];
      this.filters[filterName] = value;

      if (this.sliders[filterName]) {
        this.sliders[filterName].value = value;
        this.updateValueDisplay(filterName, value);
      }
    });

    this.onFilterChange(this.filters);
  }

  getFilters() {
    return { ...this.filters };
  }
}
