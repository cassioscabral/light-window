import { FaceMesh } from '@mediapipe/face_mesh';
import { Camera } from '@mediapipe/camera_utils';

export class AIFaceAnalyzer {
  constructor(videoElement) {
    this.videoElement = videoElement;
    this.faceMesh = null;
    this.camera = null;
    this.isRunning = false;
    this.lastResults = null;
    this.onAnalysisUpdate = null;
    this.analysisInterval = null;
  }

  async initialize() {
    // Initialize MediaPipe Face Mesh
    this.faceMesh = new FaceMesh({
      locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
      }
    });

    this.faceMesh.setOptions({
      maxNumFaces: 1,
      refineLandmarks: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5
    });

    this.faceMesh.onResults((results) => {
      this.lastResults = results;
    });

    // Initialize camera
    this.camera = new Camera(this.videoElement, {
      onFrame: async () => {
        if (this.faceMesh && this.videoElement) {
          await this.faceMesh.send({ image: this.videoElement });
        }
      },
      width: 640,
      height: 480
    });
  }

  async start(callback) {
    if (!this.faceMesh) {
      await this.initialize();
    }

    this.onAnalysisUpdate = callback;
    this.isRunning = true;

    // Start camera processing
    await this.camera.start();

    // Analyze every 2 seconds
    this.analysisInterval = setInterval(() => {
      if (this.lastResults && this.lastResults.multiFaceLandmarks && this.lastResults.multiFaceLandmarks.length > 0) {
        const analysis = this.analyzeNaturalness();
        if (this.onAnalysisUpdate) {
          this.onAnalysisUpdate(analysis);
        }
      }
    }, 2000);
  }

  stop() {
    this.isRunning = false;
    if (this.analysisInterval) {
      clearInterval(this.analysisInterval);
      this.analysisInterval = null;
    }
    if (this.camera) {
      this.camera.stop();
    }
  }

  analyzeNaturalness() {
    if (!this.lastResults || !this.lastResults.multiFaceLandmarks || this.lastResults.multiFaceLandmarks.length === 0) {
      return null;
    }

    const landmarks = this.lastResults.multiFaceLandmarks[0];
    const image = this.lastResults.image;

    // Extract face region data
    const faceData = this.extractFaceRegions(landmarks, image);

    // Debug: Log actual face brightness values
    const avgBrightness = Object.values(faceData).reduce((a, b) => a + b, 0) / Object.values(faceData).length;
    if (this.debugLogging) {
      console.log('📸 Face brightness by region:', {
        forehead: faceData.forehead.toFixed(1),
        leftCheek: faceData.leftCheek.toFixed(1),
        rightCheek: faceData.rightCheek.toFixed(1),
        nose: faceData.nose.toFixed(1),
        chin: faceData.chin.toFixed(1)
      });
      console.log('📊 Average face brightness (0-255):', avgBrightness.toFixed(1));
      console.log('💯 Normalized brightness (0-100%):', ((avgBrightness / 255) * 100).toFixed(1) + '%');
    }

    // Calculate individual scores
    const contrastScore = this.analyzeContrast(faceData);
    const uniformityScore = this.analyzeSkinUniformity(faceData);
    const featureVisibilityScore = this.analyzeFeatureVisibility(landmarks);
    const shadowSoftnessScore = this.analyzeShadowSoftness(faceData);
    const exposureScore = this.analyzeExposure(faceData);

    // Log individual scores if debugging
    if (this.debugLogging) {
      console.log('📈 Individual Scores:');
      console.log('  Exposure (30%):', exposureScore.toFixed(1));
      console.log('  Contrast (20%):', contrastScore.toFixed(1));
      console.log('  Uniformity (20%):', uniformityScore.toFixed(1));
      console.log('  Shadows (15%):', shadowSoftnessScore.toFixed(1));
      console.log('  Visibility (15%):', featureVisibilityScore.toFixed(1));
    }

    // Weighted overall naturalness score
    // Exposure is most important (30%), followed by uniformity and contrast
    const naturalness = Math.round(
      contrastScore * 0.20 +
      uniformityScore * 0.20 +
      featureVisibilityScore * 0.15 +
      shadowSoftnessScore * 0.15 +
      exposureScore * 0.30  // Exposure is critical - most weight
    );

    if (this.debugLogging) {
      console.log('🎯 Final Naturalness Score:', naturalness);
      console.log('---');
    }

    // Generate recommendations
    const recommendations = this.generateRecommendations({
      contrast: contrastScore,
      uniformity: uniformityScore,
      visibility: featureVisibilityScore,
      shadows: shadowSoftnessScore,
      exposure: exposureScore
    });

    // Suggest optimal settings
    const optimalSettings = this.suggestOptimalSettings(faceData, {
      contrast: contrastScore,
      uniformity: uniformityScore,
      exposure: exposureScore
    });

    return {
      naturalness,
      status: this.getNaturalnessStatus(naturalness),
      scores: {
        contrast: Math.round(contrastScore),
        uniformity: Math.round(uniformityScore),
        visibility: Math.round(featureVisibilityScore),
        shadows: Math.round(shadowSoftnessScore),
        exposure: Math.round(exposureScore),
        naturalness: naturalness // Include naturalness in scores for easy access
      },
      recommendations,
      optimalSettings,
      faceData // Include face data for prediction
    };
  }

  extractFaceRegions(landmarks, image) {
    // Use the video element directly instead of the image from results
    // This ensures we're reading the actual current frame
    const videoSource = this.videoElement || image;

    // Key face regions for analysis
    const regions = {
      forehead: this.getRegionBrightness(landmarks, videoSource, [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288]),
      leftCheek: this.getRegionBrightness(landmarks, videoSource, [205, 50, 117, 187, 207, 216, 192]),
      rightCheek: this.getRegionBrightness(landmarks, videoSource, [425, 280, 346, 411, 427, 436, 416]),
      nose: this.getRegionBrightness(landmarks, videoSource, [1, 4, 5, 195, 197]),
      chin: this.getRegionBrightness(landmarks, videoSource, [152, 377, 400, 378, 379, 365, 397, 288, 361])
    };

    return regions;
  }

  getRegionBrightness(landmarks, imageSource, indices) {
    // Calculate average brightness for a region defined by landmark indices
    // by actually reading the pixel data from the video

    if (!this.tempCanvas) {
      this.tempCanvas = document.createElement('canvas');
      this.tempCtx = this.tempCanvas.getContext('2d', { willReadFrequently: true });
    }

    // Get the dimensions from the image source (could be video element or image)
    const width = imageSource.videoWidth || imageSource.width || 640;
    const height = imageSource.videoHeight || imageSource.height || 480;

    // Set canvas size to match source
    if (this.tempCanvas.width !== width || this.tempCanvas.height !== height) {
      this.tempCanvas.width = width;
      this.tempCanvas.height = height;
    }

    try {
      // Draw the current video frame to canvas
      this.tempCtx.drawImage(imageSource, 0, 0, width, height);
    } catch (e) {
      console.error('Failed to draw image to canvas:', e);
      return 128; // Return default middle brightness
    }

    let totalBrightness = 0;
    let count = 0;

    // Sample multiple pixels around each landmark point for better accuracy
    indices.forEach(idx => {
      if (landmarks[idx]) {
        const centerX = Math.floor(landmarks[idx].x * width);
        const centerY = Math.floor(landmarks[idx].y * height);

        // Sample a 3x3 grid around each landmark for more stable readings
        for (let dx = -1; dx <= 1; dx++) {
          for (let dy = -1; dy <= 1; dy++) {
            const x = centerX + dx;
            const y = centerY + dy;

            // Check bounds
            if (x >= 0 && x < width && y >= 0 && y < height) {
              try {
                const imageData = this.tempCtx.getImageData(x, y, 1, 1);
                const r = imageData.data[0];
                const g = imageData.data[1];
                const b = imageData.data[2];

                // Calculate luminance (perceived brightness)
                const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
                totalBrightness += brightness;
                count++;
              } catch (e) {
                // Skip if pixel read fails
              }
            }
          }
        }
      }
    });

    const avgBrightness = count > 0 ? totalBrightness / count : 128;

    // Add some debug info if logging is enabled
    if (this.debugLogging && count === 0) {
      console.warn('No pixels sampled for region - using default brightness');
    }

    return avgBrightness;
  }

  analyzeContrast(faceData) {
    // Good contrast: face regions have distinguishable brightness but not too extreme
    const brightnesses = Object.values(faceData);
    const max = Math.max(...brightnesses);
    const min = Math.min(...brightnesses);
    const range = max - min;

    // Use smooth curves instead of hard thresholds
    // Ideal range: 20-45 units (natural contrast)
    if (range < 10) {
      // Too flat - scale from 40 to 65
      return 40 + (range / 10) * 25;
    } else if (range >= 10 && range < 20) {
      // Getting better - scale from 65 to 85
      return 65 + ((range - 10) / 10) * 20;
    } else if (range >= 20 && range <= 45) {
      // Perfect zone - scale from 85 to 100
      return 85 + ((range - 20) / 25) * 15;
    } else if (range > 45 && range <= 60) {
      // Getting harsh - scale from 100 down to 70
      return 100 - ((range - 45) / 15) * 30;
    } else {
      // Too harsh - scale from 70 down to 35
      const excess = Math.min(range - 60, 40);
      return 70 - (excess / 40) * 35;
    }
  }

  analyzeSkinUniformity(faceData) {
    // Check if cheeks and forehead are evenly lit
    const foreheadBrightness = faceData.forehead;
    const avgCheekBrightness = (faceData.leftCheek + faceData.rightCheek) / 2;
    const difference = Math.abs(foreheadBrightness - avgCheekBrightness);

    // Smooth gradient scoring - lower difference = more uniform = better
    if (difference < 8) {
      // Excellent - scale from 95 to 100
      return 95 + (8 - difference) / 8 * 5;
    } else if (difference < 20) {
      // Good - scale from 80 to 95
      return 80 + (20 - difference) / 12 * 15;
    } else if (difference < 35) {
      // Acceptable - scale from 60 to 80
      return 60 + (35 - difference) / 15 * 20;
    } else if (difference < 55) {
      // Poor - scale from 40 to 60
      return 40 + (55 - difference) / 20 * 20;
    } else {
      // Very poor - scale from 25 to 40
      const capped = Math.min(difference, 80);
      return 40 - ((capped - 55) / 25) * 15;
    }
  }

  analyzeFeatureVisibility(landmarks) {
    // Check if key facial features are clearly visible
    // Based on landmark confidence and spacing
    const eyeSpacing = this.calculateDistance(landmarks[33], landmarks[263]);
    const noseHeight = this.calculateDistance(landmarks[1], landmarks[4]);
    const mouthWidth = this.calculateDistance(landmarks[61], landmarks[291]);

    // If features are well-defined, they should have good relative proportions
    // This is a simplified heuristic
    const proportionScore = (eyeSpacing + noseHeight + mouthWidth) / 3;

    // Normalize to 0-100
    return Math.min(100, proportionScore * 500);
  }

  analyzeShadowSoftness(faceData) {
    // Soft shadows = gradual transitions between regions
    // Calculate gradient between adjacent regions
    const transitions = [
      Math.abs(faceData.forehead - faceData.nose),
      Math.abs(faceData.leftCheek - faceData.nose),
      Math.abs(faceData.rightCheek - faceData.nose),
      Math.abs(faceData.chin - faceData.nose)
    ];

    const avgTransition = transitions.reduce((a, b) => a + b, 0) / transitions.length;

    // Smooth gradient - optimal range is 8-30 units
    if (avgTransition < 5) {
      // Too flat - scale from 65 to 75
      return 65 + (avgTransition / 5) * 10;
    } else if (avgTransition >= 5 && avgTransition < 8) {
      // Getting better - scale from 75 to 90
      return 75 + ((avgTransition - 5) / 3) * 15;
    } else if (avgTransition >= 8 && avgTransition <= 30) {
      // Perfect zone - scale from 90 to 100
      return 90 + ((avgTransition - 8) / 22) * 10;
    } else if (avgTransition > 30 && avgTransition <= 45) {
      // Getting harsh - scale from 100 down to 70
      return 100 - ((avgTransition - 30) / 15) * 30;
    } else {
      // Too harsh - scale from 70 down to 40
      const excess = Math.min(avgTransition - 45, 30);
      return 70 - (excess / 30) * 30;
    }
  }

  analyzeExposure(faceData) {
    // Check if face is properly exposed (not blown out or too dark)
    const avgBrightness = Object.values(faceData).reduce((a, b) => a + b, 0) / Object.values(faceData).length;

    // Smooth gradient scoring - ideal range 100-150 (out of 255)
    if (avgBrightness < 40) {
      // Way too dark - scale from 20 to 40
      return 20 + (avgBrightness / 40) * 20;
    } else if (avgBrightness >= 40 && avgBrightness < 70) {
      // Too dark - scale from 40 to 60
      return 40 + ((avgBrightness - 40) / 30) * 20;
    } else if (avgBrightness >= 70 && avgBrightness < 100) {
      // Getting better - scale from 60 to 80
      return 60 + ((avgBrightness - 70) / 30) * 20;
    } else if (avgBrightness >= 100 && avgBrightness <= 150) {
      // Perfect zone - scale from 80 to 100
      return 80 + ((avgBrightness - 100) / 50) * 20;
    } else if (avgBrightness > 150 && avgBrightness <= 170) {
      // Getting bright - scale from 100 down to 80
      return 100 - ((avgBrightness - 150) / 20) * 20;
    } else if (avgBrightness > 170 && avgBrightness <= 190) {
      // Too bright - scale from 80 down to 55
      return 80 - ((avgBrightness - 170) / 20) * 25;
    } else if (avgBrightness > 190 && avgBrightness <= 210) {
      // Way too bright - scale from 55 down to 35
      return 55 - ((avgBrightness - 190) / 20) * 20;
    } else {
      // Blown out - scale from 35 down to 15
      const excess = Math.min(avgBrightness - 210, 45);
      return 35 - (excess / 45) * 20;
    }
  }

  calculateDistance(point1, point2) {
    const dx = point1.x - point2.x;
    const dy = point1.y - point2.y;
    const dz = (point1.z || 0) - (point2.z || 0);
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  getNaturalnessStatus(score) {
    if (score >= 85) {
      return {
        level: 'excellent',
        label: 'Excellent',
        emoji: '🌟',
        message: 'Professional-quality lighting!',
        color: '#51cf66'
      };
    } else if (score >= 70) {
      return {
        level: 'good',
        label: 'Good',
        emoji: '🟢',
        message: 'Natural and well-lit',
        color: '#51cf66'
      };
    } else if (score >= 55) {
      return {
        level: 'fair',
        label: 'Fair',
        emoji: '🟡',
        message: 'Decent but could be better',
        color: '#ffd43b'
      };
    } else if (score >= 40) {
      return {
        level: 'poor',
        label: 'Needs Work',
        emoji: '🟠',
        message: 'Adjust lighting for better results',
        color: '#ff9800'
      };
    } else {
      return {
        level: 'very-poor',
        label: 'Poor',
        emoji: '🔴',
        message: 'Lighting needs significant improvement',
        color: '#ff5252'
      };
    }
  }

  generateRecommendations(scores) {
    const recommendations = [];

    if (scores.contrast < 60) {
      recommendations.push('Increase contrast between light and shadow areas');
    }
    if (scores.uniformity < 60) {
      recommendations.push('Adjust vignette to even out facial illumination');
    }
    if (scores.visibility < 60) {
      recommendations.push('Increase overall brightness for better feature definition');
    }
    if (scores.shadows < 60) {
      recommendations.push('Add diffusion to soften harsh shadows');
    }
    if (scores.exposure < 60) {
      recommendations.push('Adjust brightness to avoid over/under exposure');
    }

    if (recommendations.length === 0) {
      recommendations.push('Lighting looks great! No changes needed.');
    }

    return recommendations;
  }

  suggestOptimalSettings(faceData, scores) {
    // Calculate average face brightness (0-255)
    const avgBrightness = Object.values(faceData).reduce((a, b) => a + b, 0) / Object.values(faceData).length;

    console.log('🎯 Auto-tune starting...');
    console.log('Current avg brightness (0-255):', avgBrightness.toFixed(1));
    console.log('Current scores:', scores);

    // GOAL: Achieve naturalness score of 85+
    // We'll calculate settings that push each score toward 85+

    // 1. BRIGHTNESS - Target the optimal exposure range (90-160 on 0-255 scale)
    let targetBrightness;
    const optimalBrightnessTarget = 120; // Middle of 90-160 range
    const brightnessRatio = optimalBrightnessTarget / avgBrightness;

    // Convert ratio to percentage adjustment
    // Current brightness on screen affects face brightness we measure
    if (avgBrightness < 90) {
      // Too dark - need to increase screen brightness
      targetBrightness = Math.min(100, 50 + (90 - avgBrightness) / 2);
    } else if (avgBrightness > 160) {
      // Too bright - need to decrease screen brightness significantly
      const reduction = (avgBrightness - 120) / 2.5;
      targetBrightness = Math.max(20, 50 - reduction);
    } else {
      // In optimal range - fine tune toward 120
      if (avgBrightness < 120) {
        targetBrightness = 48 + (120 - avgBrightness) / 10;
      } else {
        targetBrightness = 48 - (avgBrightness - 120) / 10;
      }
    }

    // 2. WARMTH - Optimize for natural, flattering light
    let targetWarmth;
    if (scores.exposure < 60) {
      // Poor exposure - use warmer light to compensate
      targetWarmth = 4500;
    } else if (scores.contrast < 70) {
      // Low contrast - slightly warmer helps
      targetWarmth = 4800;
    } else {
      // Good scores - pleasantly warm
      targetWarmth = 5200;
    }

    // 3. VIGNETTE - Optimize for uniformity
    let targetVignette;
    if (scores.uniformity < 60) {
      // Poor uniformity - vignette can help center focus
      targetVignette = 25;
    } else if (scores.uniformity < 75) {
      targetVignette = 18;
    } else if (scores.uniformity < 85) {
      targetVignette = 12;
    } else {
      // Already great uniformity
      targetVignette = 8;
    }

    // 4. DIFFUSION - Optimize for shadow softness
    let targetDiffusion;
    if (scores.shadows < 60) {
      // Hard shadows - need significant diffusion
      targetDiffusion = 35;
    } else if (scores.shadows < 75) {
      targetDiffusion = 25;
    } else if (scores.shadows < 85) {
      targetDiffusion = 18;
    } else {
      // Already soft shadows
      targetDiffusion = 12;
    }

    // 5. SPECIAL ADJUSTMENTS based on overall naturalness score
    const currentNaturalness = scores.naturalness || 0;

    if (currentNaturalness < 60) {
      // Score is quite poor - be more aggressive with adjustments
      console.log('⚠️ Low naturalness score - applying aggressive corrections');

      // If overexposed (bright but low score)
      if (avgBrightness > 160) {
        targetBrightness = Math.max(25, targetBrightness - 10);
        targetDiffusion = Math.min(45, targetDiffusion + 10);
        targetWarmth = Math.min(4200, targetWarmth - 200);
      }

      // Add more diffusion to soften everything
      targetDiffusion = Math.min(40, targetDiffusion + 8);

      // Add vignette to improve focus
      targetVignette = Math.min(30, targetVignette + 5);
    }

    // Overexposure special case (very bright face)
    if (avgBrightness > 200) {
      console.log('🔴 Severe overexposure detected');
      targetBrightness = 22;
      targetDiffusion = 35;
      targetVignette = 25;
      targetWarmth = 4000;
    }

    // Underexposure special case (very dark face)
    if (avgBrightness < 70) {
      console.log('🔴 Severe underexposure detected');
      targetBrightness = 75;
      targetDiffusion = 20;
      targetVignette = 10;
      targetWarmth = 5500;
    }

    const settings = {
      brightness: Math.round(Math.max(20, Math.min(100, targetBrightness))),
      warmth: targetWarmth,
      vignette: Math.round(targetVignette),
      diffusion: Math.round(targetDiffusion)
    };

    console.log('✨ Optimal settings calculated:', settings);
    console.log('Expected improvements:');
    if (Math.abs(avgBrightness - optimalBrightnessTarget) > 20) {
      console.log('  - Exposure score should improve significantly');
    }
    if (scores.shadows < 70) {
      console.log('  - Shadow softness should improve with diffusion:', settings.diffusion + '%');
    }
    if (scores.uniformity < 70) {
      console.log('  - Uniformity should improve with vignette:', settings.vignette + '%');
    }

    return settings;
  }

  // Simulate what the score would be with given settings
  // This is a predictive model - doesn't change the actual light
  predictScoreWithSettings(faceData, settings) {
    if (!faceData || typeof faceData !== 'object') {
      console.warn('No face data available for prediction');
      return {
        predictedNaturalness: 75,
        predictedExposure: 75,
        predictedShadows: 75,
        predictedUniformity: 75
      };
    }

    // This is a rough prediction - actual results depend on camera capture
    const avgBrightness = Object.values(faceData).reduce((a, b) => a + b, 0) / Object.values(faceData).length;

    // Estimate how the new brightness setting would affect face brightness
    const brightnessMultiplier = settings.brightness / 100;
    const estimatedNewBrightness = avgBrightness * brightnessMultiplier;

    // Predict exposure score with new brightness
    let predictedExposure;
    if (estimatedNewBrightness >= 90 && estimatedNewBrightness <= 160) {
      predictedExposure = 95;
    } else if (estimatedNewBrightness > 160 && estimatedNewBrightness <= 180) {
      predictedExposure = 65;
    } else if (estimatedNewBrightness > 180) {
      predictedExposure = 45;
    } else {
      predictedExposure = 55;
    }

    // Predict shadow score with diffusion
    const predictedShadows = Math.min(95, 60 + settings.diffusion);

    // Predict uniformity with vignette
    const predictedUniformity = Math.min(95, 65 + settings.vignette);

    // Weighted prediction
    const predictedNaturalness = Math.round(
      predictedExposure * 0.30 +
      70 * 0.20 + // Contrast (harder to predict)
      predictedUniformity * 0.20 +
      predictedShadows * 0.15 +
      75 * 0.15  // Visibility (harder to predict)
    );

    return {
      predictedNaturalness,
      predictedExposure,
      predictedShadows,
      predictedUniformity
    };
  }
}
