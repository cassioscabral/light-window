# Deployment Guide

This guide will help you deploy the Side-Monitor Ring-Light application to GitHub Pages.

## Prerequisites

- A GitHub account
- Git installed locally
- Node.js and npm installed

## Method 1: Automatic Deployment with GitHub Actions (Recommended)

The project is already configured with GitHub Actions for automatic deployment. Follow these steps:

### 1. Enable GitHub Pages

1. Go to your repository on GitHub: `https://github.com/cassioscabral/light-window`
2. Click on **Settings** (top menu)
3. Scroll down to **Pages** (left sidebar)
4. Under **Source**, select:
   - Source: `GitHub Actions`
5. Click **Save**

### 2. Push Your Code

```bash
git add .
git commit -m "Initial commit: Side-Monitor Ring-Light application"
git push origin main
```

### 3. Wait for Deployment

- Go to the **Actions** tab in your GitHub repository
- You should see a workflow running called "Deploy to GitHub Pages"
- Wait for it to complete (usually takes 1-2 minutes)
- Once complete, your site will be available at: `https://cassioscabral.github.io/light-window/`

### 4. Troubleshooting

If the deployment fails:
- Check that GitHub Pages is enabled with **Source: GitHub Actions**
- Ensure the workflow has permissions (Settings → Actions → General → Workflow permissions → Read and write permissions)
- Check the Actions logs for any error messages

## Method 2: Manual Deployment

If you prefer to deploy manually:

```bash
# Build the project
npm run build

# Deploy using gh-pages
npm run deploy
```

This will build the project and push the `dist` folder to the `gh-pages` branch.

Then, in GitHub Settings → Pages:
- Source: Deploy from a branch
- Branch: `gh-pages` / `root`

## Local Development

To test the application locally before deploying:

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will open at `http://localhost:3000`

**Important:** You need to use a development server (not just opening the HTML file) because the camera API requires a secure context (HTTPS or localhost).

## Camera Permissions

When you first open the application:
1. Click the "Start Camera" button
2. Your browser will ask for camera permissions
3. Click "Allow" to grant access
4. The camera feed should appear with the controls panel

## Features to Test

1. **Manual Controls**: Adjust sliders to see real-time changes
2. **Presets**: Click preset buttons or use keyboard shortcuts (1-4)
3. **Reset**: Click reset button or press 'R' to restore defaults
4. **Performance**: Check the FPS counter in the top-right corner

## Browser Compatibility

The application works best on:
- Chrome/Edge (recommended)
- Firefox
- Safari (may have limited support for some features)

## Privacy & Security

- All video processing happens locally in your browser
- No data is sent to any server
- Camera permissions can be revoked at any time in browser settings

## Next Steps

After deployment, you can:
- Share the URL with others
- Bookmark it for easy access during video calls
- Customize the presets to match your lighting needs
- Add more advanced features (see README.md To-do section)

## Support

If you encounter issues:
1. Check browser console for errors (F12 → Console)
2. Ensure you're using HTTPS or localhost
3. Verify camera permissions are granted
4. Try a different browser

---

Enjoy your virtual ring light! 💡
