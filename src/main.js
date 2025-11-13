import { Camera } from './camera.js';
import { LightRenderer } from './lightRenderer.js';
import { Controls } from './controls.js';
import { FaceAnalyzer } from './faceAnalyzer.js';
import { AIFaceAnalyzer } from './aiAnalyzer.js';
import { CustomPresetsManager } from './customPresets.js';

class App {
  constructor() {
    this.camera = null;
    this.lightRenderer = null;
    this.controls = null;
    this.faceAnalyzer = null;
    this.aiAnalyzer = null;
    this.customPresets = null;
    this.cameraActive = false;
    this.previewVisible = true;
    this.aiAnalysisActive = false;
    this.autoTuneContinuous = false;
    this.autoTuneInterval = null;
    this.activeIdealToneSlot = null; // Track which preset is being auto-maintained
  }

  async initialize() {
    // Get DOM elements
    const lightSurface = document.getElementById('light-surface');
    const videoElement = document.getElementById('video-source');
    const cameraPreview = document.getElementById('camera-preview');
    const errorElement = document.getElementById('error-message');
    const loadingElement = document.getElementById('loading');
    const startButton = document.getElementById('start-button');
    const togglePreviewBtn = document.getElementById('toggle-preview-btn');

    // Initialize light renderer immediately
    this.lightRenderer = new LightRenderer(lightSurface);
    this.lightRenderer.render();

    // Initialize controls
    this.controls = new Controls((settings) => {
      if (this.lightRenderer) {
        this.lightRenderer.updateSettings(settings);
      }
    });
    this.controls.initialize();

    // Initialize custom presets manager
    this.customPresets = new CustomPresetsManager();
    this.customPresets.onPresetChange = () => {
      this.updateCustomPresetUI();
    };
    this.initializeCustomPresets();

    // Initialize camera
    this.camera = new Camera();

    // Start camera button
    startButton.addEventListener('click', async () => {
      loadingElement.style.display = 'block';
      startButton.disabled = true;
      errorElement.style.display = 'none';

      const result = await this.camera.initialize(videoElement);

      loadingElement.style.display = 'none';

      if (!result.success) {
        errorElement.textContent = result.error;
        errorElement.style.display = 'block';
        startButton.disabled = false;
        return;
      }

      // Camera successfully started
      this.cameraActive = true;
      startButton.style.display = 'none';
      cameraPreview.style.display = 'block';
      togglePreviewBtn.style.display = 'inline-block';

      // Show analysis section in sidebar
      const analysisSection = document.getElementById('analysis-section');
      analysisSection.style.display = 'block';

      // Show custom presets section
      const customPresetsSection = document.getElementById('custom-presets-section');
      customPresetsSection.style.display = 'block';

      // Enable capture tone button now that camera is active
      const captureToneBtn = document.getElementById('capture-tone-btn');
      if (captureToneBtn) {
        captureToneBtn.disabled = false;
      }

      // Start face brightness analysis
      this.startFaceAnalysis(videoElement);

      // Start AI analyzer
      const autoTuneBtn = document.getElementById('auto-tune-btn');
      autoTuneBtn.disabled = true;
      autoTuneBtn.innerHTML = '<span class="ai-btn-icon">🤖</span> Loading AI...';
      this.startAIAnalysis(videoElement, autoTuneBtn);

      // Setup auto-tune continuous checkbox
      this.setupAutoTuneContinuous();
    });

    // Toggle preview visibility
    togglePreviewBtn.addEventListener('click', () => {
      this.previewVisible = !this.previewVisible;
      if (this.previewVisible) {
        cameraPreview.style.display = 'block';
        document.getElementById('preview-toggle-text').textContent = 'Hide Preview';
      } else {
        cameraPreview.style.display = 'none';
        document.getElementById('preview-toggle-text').textContent = 'Show Preview';
      }
    });

  }

  startFaceAnalysis(videoElement) {
    const brightnessEmoji = document.getElementById('brightness-emoji');
    const brightnessLabel = document.getElementById('brightness-label');
    const brightnessValue = document.getElementById('brightness-value');
    const brightnessMessage = document.getElementById('brightness-message');

    this.faceAnalyzer = new FaceAnalyzer(videoElement);
    this.faceAnalyzer.start(({ brightness, status }) => {
      brightnessEmoji.textContent = status.emoji;
      brightnessLabel.textContent = status.label;
      brightnessLabel.style.color = status.color;
      brightnessValue.textContent = `${brightness}%`;
      brightnessValue.style.color = status.color;
      brightnessMessage.textContent = status.message;
    });
  }

  async startAIAnalysis(videoElement, autoTuneBtn) {
    const naturalnessEmoji = document.getElementById('naturalness-emoji');
    const naturalnessLabel = document.getElementById('naturalness-label');
    const naturalnessScore = document.getElementById('naturalness-score');
    const aiRecommendations = document.getElementById('ai-recommendations');

    try {
      this.aiAnalyzer = new AIFaceAnalyzer(videoElement);
      await this.aiAnalyzer.start((analysis) => {
        if (!analysis) return;

        this.aiAnalysisActive = true;

        // Enable auto-tune button once AI is working
        if (autoTuneBtn.disabled) {
          autoTuneBtn.disabled = false;
          autoTuneBtn.innerHTML = '<span class="ai-btn-icon">🤖</span> Auto-Tune with AI';
        }

        // Update UI
        naturalnessEmoji.textContent = analysis.status.emoji;
        naturalnessLabel.textContent = analysis.status.label;
        naturalnessLabel.style.color = analysis.status.color;
        naturalnessScore.textContent = analysis.naturalness;
        naturalnessScore.style.color = analysis.status.color;

        // Update recommendations
        aiRecommendations.innerHTML = analysis.recommendations
          .map(rec => `<p>${rec}</p>`)
          .join('');
      });

      // Auto-tune button handler
      autoTuneBtn.addEventListener('click', async () => {
        try {
          if (!this.aiAnalyzer || !this.aiAnalyzer.lastResults) {
            console.warn('AI analyzer not ready');
            return;
          }

          console.log('\n🚀 ===== AUTO-TUNE STARTED ===== 🚀\n');

          // Enable debug logging to see brightness changes
          this.aiAnalyzer.debugLogging = true;

          // Get current analysis and optimal settings
          const analysis = this.aiAnalyzer.analyzeNaturalness();
          if (!analysis || !analysis.optimalSettings) {
            console.error('Failed to get analysis');
            return;
          }

          const currentScore = analysis.naturalness || 0;

          // Predict what the score will be with new settings
          const prediction = this.aiAnalyzer.predictScoreWithSettings(
            analysis.faceData,
            analysis.optimalSettings
          );

          console.log('📊 BEFORE Auto-Tune:');
          console.log('  Naturalness Score:', currentScore);
          console.log('  Individual Scores:', analysis.scores);

          console.log('\n🔮 PREDICTED After Auto-Tune:');
          console.log('  Predicted Naturalness:', prediction.predictedNaturalness);
          console.log('  Expected Exposure:', prediction.predictedExposure);
          console.log('  Expected Shadows:', prediction.predictedShadows);
          console.log('  Expected Uniformity:', prediction.predictedUniformity);

          console.log('\n⚙️ Applying Settings:', analysis.optimalSettings);

          // Disable button during adjustment
          autoTuneBtn.disabled = true;
          autoTuneBtn.innerHTML = '<span class="ai-btn-icon">⏳</span> Adjusting...';

          // Apply the settings
          this.applyOptimalSettings(analysis.optimalSettings, currentScore, prediction.predictedNaturalness);

          // Wait for the light to render and camera to capture new frames
          // Need more time for camera to adjust to new lighting
          await new Promise(resolve => setTimeout(resolve, 1500));

          // Re-analyze with new lighting
          if (this.aiAnalyzer && this.aiAnalyzer.lastResults) {
            const newAnalysis = this.aiAnalyzer.analyzeNaturalness();
            if (newAnalysis) {
              const newScore = newAnalysis.naturalness || 0;
              const improvement = newScore - currentScore;

              console.log('\n✅ ACTUAL Results After Auto-Tune:');
              console.log('  New Naturalness Score:', newScore);
              console.log('  Improvement:', improvement > 0 ? '+' + improvement : improvement);
              console.log('  New Individual Scores:', newAnalysis.scores);

              if (improvement > 0) {
                console.log('✨ Success! Score improved by', improvement, 'points');
              } else if (improvement === 0) {
                console.log('⚠️ Score unchanged - already optimized or needs manual adjustment');
              } else {
                console.log('⚠️ Score decreased - may need different lighting approach');
              }
            }
          }

          console.log('\n🏁 ===== AUTO-TUNE COMPLETE ===== 🏁\n');

          // Disable debug logging
          this.aiAnalyzer.debugLogging = false;

        } catch (error) {
          console.error('Auto-tune error:', error);
          if (this.aiAnalyzer) {
            this.aiAnalyzer.debugLogging = false;
          }
        } finally {
          // Always re-enable button
          autoTuneBtn.disabled = false;
          autoTuneBtn.innerHTML = '<span class="ai-btn-icon">🤖</span> Auto-Tune with AI';
        }
      });

    } catch (error) {
      console.error('AI Analysis error:', error);
      autoTuneBtn.disabled = true;
      autoTuneBtn.textContent = '🤖 AI Unavailable';

      const aiPanel = document.getElementById('ai-naturalness-panel');
      aiPanel.innerHTML = `
        <div class="meter-header">⚠️ AI Not Available</div>
        <p style="font-size: 0.8rem; color: #666; margin-top: 0.5rem;">AI analysis could not be loaded. You can still use manual controls.</p>
      `;
    }
  }

  applyOptimalSettings(settings, currentScore, predictedScore) {
    // Apply settings through controls
    if (this.controls) {
      this.controls.applyPreset(settings);
    }

    // Show notification with prediction
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: linear-gradient(135deg, rgba(102, 126, 234, 0.95) 0%, rgba(118, 75, 162, 0.95) 100%);
      color: white;
      padding: 1.5rem 2rem;
      border-radius: 12px;
      font-weight: 600;
      z-index: 9999;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
      text-align: center;
      min-width: 280px;
    `;

    let message = '🤖 AI Auto-Tune Applied!';
    if (currentScore && predictedScore) {
      const improvement = predictedScore - currentScore;
      if (improvement > 0) {
        message += `<div style="font-size: 0.85rem; margin-top: 0.5rem; opacity: 0.9;">Targeting score: ${predictedScore} (+${improvement})</div>`;
      }
    }

    notification.innerHTML = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.remove();
    }, 2500);
  }

  initializeCustomPresets() {
    // Initial UI update
    this.updateCustomPresetUI();
    this.selectedPresetId = null; // Track currently viewed preset in modal

    // Capture tone button
    const captureToneBtn = document.getElementById('capture-tone-btn');
    captureToneBtn.addEventListener('click', () => this.handleCaptureTone());

    // Collapsible toggle
    const toggleBtn = document.getElementById('toggle-saved-tones');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => this.toggleSavedTones());
    }

    // Modal handlers
    const modal = document.getElementById('tone-modal');
    const modalClose = document.getElementById('modal-close');
    const modalApply = document.getElementById('modal-apply-btn');
    const modalDelete = document.getElementById('modal-delete-btn');

    modalClose.addEventListener('click', () => this.closeModal());
    modalApply.addEventListener('click', () => this.applyModalPreset());
    modalDelete.addEventListener('click', () => this.deleteModalPreset());

    // Close modal on backdrop click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.closeModal();
      }
    });
  }

  updateCustomPresetUI() {
    const presets = this.customPresets.getAllPresets();
    const list = document.getElementById('saved-tones-list');
    const header = document.getElementById('saved-tones-header');
    const count = document.getElementById('tone-count');

    // Update count
    count.textContent = presets.length;

    // Show/hide header
    if (presets.length > 0) {
      header.style.display = 'block';
    } else {
      header.style.display = 'none';
      list.style.display = 'none';
    }

    // Clear and rebuild list
    list.innerHTML = '';

    presets.forEach(preset => {
      const item = document.createElement('div');
      item.className = 'tone-item';
      if (this.activeIdealToneSlot === preset.id) {
        item.classList.add('active');
      }

      const thumbnail = document.createElement('img');
      thumbnail.className = 'tone-thumbnail';
      thumbnail.src = preset.idealTone?.screenshot || '';
      thumbnail.alt = preset.name;

      const info = document.createElement('div');
      info.className = 'tone-item-info';

      const name = document.createElement('div');
      name.className = 'tone-item-name';
      name.textContent = preset.name;

      const date = document.createElement('div');
      date.className = 'tone-item-date';
      const presetDate = new Date(preset.createdAt);
      date.textContent = presetDate.toLocaleDateString();

      info.appendChild(name);
      info.appendChild(date);

      const icon = document.createElement('div');
      icon.className = 'tone-item-icon';
      icon.textContent = '✨';

      item.appendChild(thumbnail);
      item.appendChild(info);
      item.appendChild(icon);

      item.addEventListener('click', () => this.showModal(preset.id));

      list.appendChild(item);
    });
  }

  toggleSavedTones() {
    const list = document.getElementById('saved-tones-list');
    const icon = document.querySelector('.toggle-icon');

    if (list.style.display === 'none' || !list.style.display) {
      list.style.display = 'flex';
      icon.classList.remove('rotated');
    } else {
      list.style.display = 'none';
      icon.classList.add('rotated');
    }
  }

  async handleCaptureTone() {
    if (!this.aiAnalyzer || !this.aiAnalyzer.lastResults) {
      this.showNotification('⚠️ AI analyzer not ready. Wait a moment and try again.', 'warning');
      return;
    }

    const analysis = this.aiAnalyzer.analyzeNaturalness();
    if (!analysis || !analysis.faceData) {
      this.showNotification('⚠️ Unable to analyze face. Make sure you\'re visible in the camera.', 'warning');
      return;
    }

    const nameInput = document.getElementById('new-tone-name');
    const name = nameInput.value.trim() || `My Setup ${this.customPresets.getAllPresets().length + 1}`;
    const currentSettings = this.controls.getSettings();

    // Capture screenshot from video
    const screenshot = await this.captureVideoScreenshot();
    if (!screenshot) {
      this.showNotification('⚠️ Failed to capture screenshot', 'warning');
      return;
    }

    // Create the preset
    await this.customPresets.createPreset(name, currentSettings, analysis.faceData, screenshot);

    // Clear the input
    nameInput.value = '';

    this.showNotification(`📸 "${name}" saved!\n\nAI will maintain this look`, 'success');
  }

  async captureVideoScreenshot() {
    const video = document.getElementById('video-source');
    if (!video || video.readyState < 2) {
      return null;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);

    return canvas.toDataURL('image/jpeg', 0.8);
  }

  showModal(presetId) {
    this.selectedPresetId = presetId;
    const preset = this.customPresets.getPreset(presetId);
    if (!preset) return;

    const modal = document.getElementById('tone-modal');
    const modalName = document.getElementById('modal-tone-name');
    const modalPreview = document.getElementById('modal-tone-preview');
    const modalSettings = document.getElementById('modal-tone-settings');
    const modalInfo = document.getElementById('modal-tone-info');

    // Update modal content
    modalName.textContent = preset.name;

    // Screenshot
    if (preset.idealTone?.screenshot) {
      modalPreview.innerHTML = `<img src="${preset.idealTone.screenshot}" alt="${preset.name}" />`;
    } else {
      modalPreview.innerHTML = '<p style="text-align: center; color: #999;">No preview available</p>';
    }

    // Settings
    const settings = preset.lightSettings;
    modalSettings.innerHTML = `
      <h4>Light Settings</h4>
      <div class="setting-row">
        <span class="setting-label">Brightness</span>
        <span class="setting-value">${settings.brightness}%</span>
      </div>
      <div class="setting-row">
        <span class="setting-label">Warmth</span>
        <span class="setting-value">${settings.warmth}K</span>
      </div>
      <div class="setting-row">
        <span class="setting-label">Vignette</span>
        <span class="setting-value">${settings.vignette}%</span>
      </div>
      <div class="setting-row">
        <span class="setting-label">Diffusion</span>
        <span class="setting-value">${settings.diffusion}%</span>
      </div>
    `;

    // Info
    const date = new Date(preset.createdAt);
    modalInfo.textContent = `Created on ${date.toLocaleString()}`;

    // Show modal
    modal.style.display = 'flex';
  }

  closeModal() {
    const modal = document.getElementById('tone-modal');
    modal.style.display = 'none';
    this.selectedPresetId = null;
  }

  applyModalPreset() {
    if (!this.selectedPresetId) return;

    const preset = this.customPresets.getPreset(this.selectedPresetId);
    if (!preset) return;

    // Apply the preset settings
    this.controls.applyPreset(preset.lightSettings);

    // If auto-tune is active, set this as the target
    if (this.autoTuneContinuous) {
      this.activeIdealToneSlot = this.selectedPresetId;
      this.showNotification(`✨ ${preset.name} applied\n\n🤖 AI will maintain this look automatically`);
    } else {
      this.activeIdealToneSlot = null;
      this.showNotification(`✨ ${preset.name} applied`);
    }

    this.updateCustomPresetUI();
    this.closeModal();
  }

  deleteModalPreset() {
    if (!this.selectedPresetId) return;

    const preset = this.customPresets.getPreset(this.selectedPresetId);
    if (!preset) return;

    if (confirm(`Are you sure you want to delete "${preset.name}"?`)) {
      this.customPresets.deletePreset(this.selectedPresetId);

      // If this was the active preset, clear it
      if (this.activeIdealToneSlot === this.selectedPresetId) {
        this.activeIdealToneSlot = null;
      }

      this.showNotification(`🗑️ "${preset.name}" deleted`);
      this.closeModal();
    }
  }

  setupAutoTuneContinuous() {
    const checkbox = document.getElementById('auto-tune-continuous');

    checkbox.addEventListener('change', (e) => {
      this.autoTuneContinuous = e.target.checked;

      if (this.autoTuneContinuous) {
        this.startContinuousAutoTune();
        this.showNotification('🔄 Continuous auto-tune enabled\n\nAI will continuously optimize lighting', 'success');
      } else {
        this.stopContinuousAutoTune();
        this.activeIdealToneSlot = null;
        this.showNotification('⏸️ Continuous auto-tune disabled');
      }
    });
  }

  startContinuousAutoTune() {
    // Clear any existing interval
    this.stopContinuousAutoTune();

    // Run auto-tune every 5 seconds
    this.autoTuneInterval = setInterval(() => {
      if (!this.aiAnalyzer || !this.aiAnalyzer.lastResults) {
        return;
      }

      const analysis = this.aiAnalyzer.analyzeNaturalness();
      if (!analysis) return;

      // If we have an active ideal tone slot, adjust toward that
      if (this.activeIdealToneSlot) {
        this.adjustTowardIdealTone(this.activeIdealToneSlot, analysis);
      } else {
        // Otherwise, just optimize for general quality
        this.autoOptimize(analysis);
      }
    }, 5000); // Every 5 seconds
  }

  stopContinuousAutoTune() {
    if (this.autoTuneInterval) {
      clearInterval(this.autoTuneInterval);
      this.autoTuneInterval = null;
    }
  }

  adjustTowardIdealTone(slotNumber, currentAnalysis) {
    const currentSettings = this.controls.getSettings();
    const adjustment = this.customPresets.calculateAdjustmentForIdealTone(
      slotNumber,
      currentAnalysis.faceData,
      currentSettings
    );

    if (!adjustment) return;

    // Only adjust if there's a significant difference
    if (Math.abs(adjustment.brightnessDiff) > 15) {
      console.log(`🎯 Auto-adjusting toward ideal tone (diff: ${adjustment.brightnessDiff})`);

      // Apply the adjusted settings smoothly
      this.controls.applyPreset(adjustment);
    }
  }

  autoOptimize(analysis) {
    // Only optimize if score is below 75 (could be better)
    if (analysis.naturalness >= 75) {
      return; // Already good
    }

    // Use the AI's suggested optimal settings
    if (analysis.optimalSettings) {
      console.log(`🤖 Auto-optimizing (current score: ${analysis.naturalness})`);
      this.controls.applyPreset(analysis.optimalSettings);
    }
  }

  showNotification(message, type = 'info') {
    const notification = document.createElement('div');

    let bgColor;
    if (type === 'success') {
      bgColor = 'linear-gradient(135deg, rgba(81, 207, 102, 0.95) 0%, rgba(76, 175, 80, 0.95) 100%)';
    } else if (type === 'warning') {
      bgColor = 'linear-gradient(135deg, rgba(255, 152, 0, 0.95) 0%, rgba(255, 193, 7, 0.95) 100%)';
    } else {
      bgColor = 'linear-gradient(135deg, rgba(102, 126, 234, 0.95) 0%, rgba(118, 75, 162, 0.95) 100%)';
    }

    notification.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: ${bgColor};
      color: white;
      padding: 1.5rem 2rem;
      border-radius: 12px;
      font-weight: 600;
      z-index: 9999;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
      text-align: center;
      min-width: 280px;
      max-width: 400px;
      white-space: pre-line;
      line-height: 1.5;
    `;

    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.remove();
    }, 3000);
  }

  cleanup() {
    this.stopContinuousAutoTune();

    if (this.aiAnalyzer) {
      this.aiAnalyzer.stop();
    }
    if (this.faceAnalyzer) {
      this.faceAnalyzer.stop();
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

  // Expose app to window for debugging
  window.app = app;

  // Debug helper - enable continuous logging
  window.enableDebugLogging = () => {
    if (app.aiAnalyzer) {
      app.aiAnalyzer.debugLogging = true;
      console.log('✅ Debug logging enabled - you will see face brightness values update every 2 seconds');
    } else {
      console.log('⚠️ Start camera first, then run: enableDebugLogging()');
    }
  };

  window.disableDebugLogging = () => {
    if (app.aiAnalyzer) {
      app.aiAnalyzer.debugLogging = false;
      console.log('✅ Debug logging disabled');
    }
  };

  console.log('💡 Debug commands available:');
  console.log('  - enableDebugLogging() - See face brightness values update in real-time');
  console.log('  - disableDebugLogging() - Stop debug output');

  // Cleanup on page unload
  window.addEventListener('beforeunload', () => {
    app.cleanup();
  });
});
