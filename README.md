# 🎵 MusViz - Premium Music Visualizer

A real-time music visualizer that creates stunning visual effects synchronized to your audio. Built with vanilla JavaScript and the Web Audio API.

![MusViz Preview](https://via.placeholder.com/800x400/0a0a0f/00f5ff?text=MusViz+Preview)

## ✨ Features

### 🎨 **6 Visualization Modes**
- **Frequency Spectrum** - Enhanced bars with glow effects
- **Radial Waveform** - Multi-ring circular waves  
- **Particle Field** - Physics-based particle system
- **Fractal Growth** - Dynamic branching trees
- **Neural Network** - AI-inspired node connections
- **Liquid Metal** - Metaball fluid simulation

### 🌈 **7 Color Schemes**
- Cyberpunk, Neon Dreams, Aurora Borealis
- Molten Fire, Deep Ocean, Cosmic Galaxy, Synthwave

### 🎛️ **Premium Controls**
- Real-time sensitivity adjustment
- Audio smoothing controls
- Intensity modulation
- Live audio level meters (Bass, Mid, Treble, Overall)

### 🔊 **Audio Integration**
- Spotify Web API integration
- Real-time microphone audio analysis
- Works with any audio source

## 🚀 Live Demo

**[Try MusViz Live](https://satvikbajpai.github.io/musviz/)**

## 🛠️ Quick Start

### 1. **Clone Repository**
```bash
git clone https://github.com/SatvikBajpai/musviz.git
cd musviz
```

### 2. **Set Up Spotify App** (Optional)
1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create a new app
3. Add your domain to Redirect URIs
4. Copy your Client ID
5. Update `premium.html` line 563 with your Client ID

### 3. **Run Locally**
```bash
# Using Node.js
npm start

# Using Python
python -m http.server 3000

# Using any HTTP server
```

### 4. **Start Visualizing!**
1. Open in browser
2. Connect Spotify (optional)
3. Click "Start Visualization"
4. Grant microphone access
5. Play music and enjoy! 🎵

## 🎯 How It Works

MusViz uses the **Web Audio API** to analyze real-time audio from your microphone, extracting:
- Frequency spectrum data
- Bass, midrange, and treble levels
- Beat detection
- Audio features for visualization adaptation

The visualizations are rendered on HTML5 Canvas with hardware acceleration for smooth 60fps performance.

## 🌐 Browser Support

- ✅ Chrome/Chromium (Recommended)
- ✅ Firefox
- ✅ Safari (Limited Web Audio API support)
- ✅ Edge

## 📱 Mobile Support

MusViz includes responsive design for mobile devices, though desktop is recommended for the best experience.

## 🔧 Technical Details

- **Frontend**: Vanilla JavaScript (ES6+)
- **Audio**: Web Audio API with microphone analysis
- **Graphics**: HTML5 Canvas 2D with custom shaders
- **Styling**: Modern CSS with glassmorphism effects
- **Integration**: Spotify Web API & Web Playback SDK

## 🎨 Customization

All color schemes and visualization parameters can be easily customized in the source code:

```javascript
this.colorPalettes = {
    cyberpunk: ['#00f5ff', '#ff006e', '#8338ec'],
    // Add your own color schemes
};
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - feel free to use in your own projects!

## 🙏 Credits

Created by [Satvik Bajpai](https://github.com/SatvikBajpai)

---

**⭐ Star this repo if you love music visualization!**