# Build and Deployment Guide

Complete instructions for building and deploying DocAnalyzer AI.

## Prerequisites

Before building, ensure you have:

- **Node.js**: 18.x or higher
- **Python**: 3.10 or higher
- **npm**: 9.x or higher
- **Git**: Latest version

### Platform-specific Requirements

#### Windows
- Visual Studio Build Tools or Visual Studio 2019+
- Windows 10 SDK

#### macOS
- Xcode Command Line Tools: `xcode-select --install`
- macOS 10.13 or higher

#### Linux
- Build essentials: `sudo apt-get install build-essential`
- Additional dependencies: `sudo apt-get install libgtk-3-dev libnotify-dev libnss3 libxss1 libasound2`

## Initial Setup

### 1. Clone and Install Dependencies

```bash
# Navigate to project directory
cd "Document Analysis"

# Install Node.js dependencies
npm install

# Install Python dependencies
pip install -r src/python/requirements.txt

# Or use virtual environment (recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r src/python/requirements.txt
```

### 2. Configure Environment Variables (Optional)

```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your configuration
# OPTIONAL - Only needed if using IBM Cloud API instead of local models:
IBM_GRANITE_API_KEY=your_api_key_here
IBM_GRANITE_PROJECT_ID=your_project_id_here

# Optional for development:
NODE_ENV=development
LOG_LEVEL=debug
```

**Note**: The application now supports **local models** downloaded from Hugging Face. You can use the app without any API keys by downloading models through the Settings interface.

### 3. Create Application Icons

The application needs icons in `resources/icons/`:
- **icon.ico** (Windows): 256x256 with multiple sizes
- **icon.icns** (macOS): Multiple resolutions
- **icon.png** (Linux): 512x512

Use tools like [Icon Kitchen](https://icon.kitchen/) to generate from a single image.

## Development

### Run in Development Mode

```bash
# Start development server with hot reload
npm run dev

# This runs both Vite dev server and Electron concurrently
```

### Run Tests

```bash
# Run all tests
npm test

# Run unit tests only
npm run test:unit

# Run tests with coverage
npm run test:unit -- --coverage

# Run E2E tests
npm run test:e2e

# Watch mode for development
npm run test:unit -- --watch
```

### Linting and Formatting

```bash
# Run ESLint
npm run lint

# Fix linting issues
npm run lint:fix

# Format code (if configured)
npm run format
```

## Building for Production

### Development Build

```bash
# Build renderer (Vue3 app)
npm run build:renderer

# Build for Electron (no package)
npm run build
```

### Production Builds

#### Build for Current Platform

```bash
# Build for your current OS
npm run build:dist
```

This creates distributable packages in the `dist/` directory.

#### Build for Specific Platforms

```bash
# Build for Windows
npm run build:win

# Build for macOS
npm run build:mac

# Build for Linux
npm run build:linux

# Build for all platforms (requires cross-platform build tools)
npm run build:all
```

### Build Output

After building, you'll find:

**Windows:**
- `dist/DocAnalyzer-AI-Setup-1.0.0.exe` - Installer
- `dist/DocAnalyzer-AI-1.0.0.exe` - Portable executable

**macOS:**
- `dist/DocAnalyzer-AI-1.0.0.dmg` - DMG installer
- `dist/DocAnalyzer-AI-1.0.0-mac.zip` - ZIP archive

**Linux:**
- `dist/DocAnalyzer-AI-1.0.0.AppImage` - AppImage
- `dist/DocAnalyzer-AI-1.0.0.deb` - Debian package
- `dist/DocAnalyzer-AI-1.0.0.rpm` - RPM package

## Code Signing

### Windows Code Signing

```bash
# Set environment variables
set CSC_LINK=path\to\certificate.pfx
set CSC_KEY_PASSWORD=your_password

# Build with signing
npm run build:win
```

### macOS Code Signing

```bash
# Set environment variables
export APPLE_ID=your@email.com
export APPLE_ID_PASSWORD=app-specific-password
export CSC_LINK=/path/to/certificate.p12
export CSC_KEY_PASSWORD=your_password

# Build with signing and notarization
npm run build:mac
```

## Auto-Updates Configuration

### Setup Update Server

1. Host built files on a server
2. Create `latest.yml` (Windows/Linux) and `latest-mac.yml` (macOS)
3. Update `electron-builder.json`:

```json
{
  "publish": {
    "provider": "generic",
    "url": "https://your-update-server.com/releases"
  }
}
```

### Supported Update Providers

- **GitHub Releases**: Automatic from GitHub
- **S3**: Amazon S3 bucket
- **Generic**: Custom HTTP server
- **Spaces**: DigitalOcean Spaces

## Optimization

### Reduce Build Size

1. **Minimize dependencies**: Remove unused packages
2. **Use production mode**: Set `NODE_ENV=production`
3. **Enable compression**: Already configured in Vite
4. **Exclude dev dependencies**: Ensure proper `dependencies` vs `devDependencies`

### Improve Performance

1. **Lazy load routes**: Already implemented in Vue Router
2. **Code splitting**: Vite handles automatically
3. **Optimize images**: Compress resources in `resources/`
4. **Enable caching**: Configure in `vite.config.js`

## Distribution

### Windows Distribution

**Microsoft Store:**
1. Build with APPX format: Add `"appx"` to `electron-builder.json` targets
2. Create Microsoft Partner Center account
3. Submit APPX package for review

**Direct Distribution:**
1. Host installer on your website
2. Provide checksum for verification
3. Consider using GitHub Releases

### macOS Distribution

**Mac App Store:**
1. Build with MAS target: `npm run build:mas`
2. Enroll in Apple Developer Program
3. Submit via App Store Connect

**Direct Distribution:**
1. Sign and notarize the app
2. Host DMG on your website
3. Use Sparkle for auto-updates

### Linux Distribution

**Package Repositories:**
- Submit to Snap Store
- Submit to Flathub
- Publish to AUR (Arch User Repository)

**Direct Distribution:**
- Host AppImage on your website
- Provide DEB/RPM packages
- Use GitHub Releases

## Continuous Integration

### GitHub Actions Example

Create `.github/workflows/build.yml`:

```yaml
name: Build and Release

on:
  push:
    tags:
      - 'v*'

jobs:
  build:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [macos-latest, ubuntu-latest, windows-latest]
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Setup Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.10'
      
      - name: Install dependencies
        run: |
          npm ci
          pip install -r src/python/requirements.txt
      
      - name: Run tests
        run: npm test
      
      - name: Build
        run: npm run build:dist
        env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
      
      - name: Upload artifacts
        uses: actions/upload-artifact@v3
        with:
          name: ${{ matrix.os }}-build
          path: dist/*
```

## Troubleshooting

### Common Build Issues

**Error: Cannot find module**
```bash
rm -rf node_modules package-lock.json
npm install
```

**Python dependencies not found**
```bash
pip install --upgrade -r src/python/requirements.txt
```

**Icon conversion fails**
- Ensure icons are in correct format and size
- Use proper conversion tools
- Check electron-builder logs

**Code signing fails**
- Verify certificate is valid
- Check environment variables
- Ensure passwords are correct

### Build Performance

**Slow builds:**
- Use `--parallel` flag if supported
- Enable build cache
- Exclude unnecessary files in `files` config
- Use faster storage (SSD)

**Large build size:**
- Review included dependencies
- Use `webpack-bundle-analyzer`
- Enable compression
- Remove source maps in production

## Release Checklist

- [ ] Update version in `package.json`
- [ ] Update CHANGELOG.md
- [ ] Run all tests: `npm test`
- [ ] Build for all platforms: `npm run build:all`
- [ ] Test installers on each platform
- [ ] Verify auto-update mechanism
- [ ] Create GitHub release
- [ ] Update documentation
- [ ] Notify users of new release

## Version Management

### Semantic Versioning

Follow [SemVer](https://semver.org/):
- **Major** (1.0.0): Breaking changes
- **Minor** (0.1.0): New features, backward compatible
- **Patch** (0.0.1): Bug fixes

### Update Version

```bash
# Update version automatically
npm version patch  # 1.0.0 -> 1.0.1
npm version minor  # 1.0.0 -> 1.1.0
npm version major  # 1.0.0 -> 2.0.0

# This updates package.json and creates a git tag
```

## Post-Release

1. Monitor error reports
2. Check download statistics
3. Gather user feedback
4. Plan next release
5. Update documentation
6. Address critical bugs

## Support and Resources

- **Electron Builder**: https://www.electron.build/
- **Electron Documentation**: https://www.electronjs.org/docs
- **Vue.js Documentation**: https://vuejs.org/
- **Node.js Best Practices**: https://github.com/goldbergyoni/nodebestpractices

## Additional Configuration

### Custom Installer Options

Edit `electron-builder.json` for customization:

```json
{
  "nsis": {
    "oneClick": false,
    "allowToChangeInstallationDirectory": true,
    "createDesktopShortcut": true,
    "createStartMenuShortcut": true,
    "shortcutName": "DocAnalyzer AI"
  },
  "mac": {
    "category": "public.app-category.productivity",
    "darkModeSupport": true
  },
  "linux": {
    "category": "Office",
    "desktop": {
      "Name": "DocAnalyzer AI",
      "Comment": "AI-powered document analysis"
    }
  }
}
```

### Environment-Specific Builds

```bash
# Development build with debugging
NODE_ENV=development npm run build

# Production build optimized
NODE_ENV=production npm run build

# Staging build
NODE_ENV=staging npm run build
```

## Security Considerations

1. **Never commit secrets**: Use environment variables
2. **Validate user input**: Sanitize all user data
3. **Keep dependencies updated**: Run `npm audit` regularly
4. **Enable Content Security Policy**: Already configured
5. **Use context isolation**: Already enabled
6. **Sign your builds**: Implement code signing
7. **HTTPS only**: For update servers and APIs

---

For questions or issues, please refer to the main README.md or open an issue on GitHub.
