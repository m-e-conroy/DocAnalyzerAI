# Application Icons

This directory contains the application icons for different platforms.

## Icon Requirements

### Windows (.ico)
- **icon.ico**: 256x256, 128x128, 64x64, 48x48, 32x32, 16x16 pixels
- Format: ICO with multiple sizes embedded

### macOS (.icns)
- **icon.icns**: Multiple sizes from 16x16 to 512x512@2x
- Format: ICNS (Apple Icon Image format)

### Linux (.png)
- **icon.png**: 512x512 pixels
- Format: PNG with transparency

## Creating Icons

You can use the following tools to create icons:

### Online Tools
- [Icon Generator](https://icon.kitchen/) - Generate all formats from a single image
- [ICO Convert](https://icoconvert.com/) - Convert images to ICO format
- [CloudConvert](https://cloudconvert.com/) - Convert to ICNS and other formats

### Command Line Tools
- **ImageMagick**: Convert images to different formats
  ```bash
  # Create PNG icon
  convert source.png -resize 512x512 icon.png
  
  # Create ICO with multiple sizes
  convert source.png -define icon:auto-resize=256,128,64,48,32,16 icon.ico
  ```

- **png2icns** (macOS): Create ICNS files
  ```bash
  png2icns icon.icns icon.png
  ```

### Design Guidelines
- Use a simple, recognizable design
- Ensure the icon works at small sizes (16x16)
- Use transparency for non-rectangular shapes
- Avoid fine details that may not be visible at smaller sizes
- Test the icon on different backgrounds (light/dark)

## Temporary Placeholder

Until you create custom icons, you can:
1. Use a simple square with the app initials "DA" for DocAnalyzer
2. Use a document or AI-related icon from icon libraries
3. Generate icons using AI image generators like DALL-E or Midjourney

## Recommended Design Concept

For DocAnalyzer AI, consider:
- A document icon with AI/neural network elements
- Color scheme: Blue (#1e3a8a) and Teal (#14b8a6) from the app theme
- Simple geometric shapes that scale well
- Modern, professional appearance
