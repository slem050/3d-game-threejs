# 3D WebXR Game with Three.js

[![Deploy](https://github.com/slem050/3d-game-threejs/actions/workflows/deploy.yml/badge.svg)](https://github.com/slem050/3d-game-threejs/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A WebXR-enabled 3D game built with React, Three.js, and [@react-three/fiber](https://github.com/pmndrs/react-three-fiber). Playable in VR on Meta Quest 3 or in desktop browsers.

## 🎮 Features

- **WebXR Support**: Full VR mode with Meta Quest 3 compatibility
- **Custom Gun Controllers**: Stylized gun models replace default VR controllers
- **Orb Collection Game**: Collect glowing orbs by proximity or pointing
- **Real-time Score Tracking**: HUD displays score and remaining orbs
- **HTTPS Development**: Secure local dev server for WebXR testing

## 🚀 Live Demo

**[Play on GitHub Pages](https://slem050.github.io/3d-game-threejs/)**

> **Note**: WebXR requires HTTPS. Use the live demo or follow local HTTPS setup below.

## 🛠️ Tech Stack

- **React 19** + **TypeScript**
- **Three.js** (0.169.0)
- **@react-three/fiber** - React renderer for Three.js
- **@react-three/drei** - Helpers and abstractions
- **@react-three/xr** - WebXR integration
- **Vite** - Fast build tool with HMR

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/slem050/3d-game-threejs.git
cd 3d-game-threejs

# Install dependencies
npm install
```

## 🎯 Development

### Desktop (HTTPS)
```bash
npm run dev
```
Open `https://localhost:5173` in your browser.

### Meta Quest 3 (HTTPS Required)

1. **Start HTTPS dev server**:
   ```bash
   npm run dev
   ```

2. **Find your local IP** (displayed in terminal, e.g., `https://10.0.0.3:5173`)

3. **On Quest browser**:
   - Navigate to your IP address
   - Accept the security warning (self-signed certificate)
   - Click the status button (should show "Ready" → "VR Active")

4. **Troubleshooting**:
   - Ensure Quest and PC are on the same Wi-Fi
   - Check firewall allows port 5173
   - Browser console will show "XR Input States: 2" when controllers are detected

## 🎮 How to Play

1. **Enter VR**: Click the button at the bottom of the screen
2. **Collect Orbs**: 
   - Move close to orbs (~0.6m proximity)
   - OR point your controller and click
3. **Track Progress**: Score and remaining orbs shown on floating HUD
4. **Reset Game**: Point at reset text and click

## 📁 Project Structure

```
3d-game-threejs/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Pages deployment
├── src/
│   ├── components/
│   │   ├── GunControllers.tsx  # Custom VR controller visuals
│   │   └── Scene.tsx           # Game scene, orbs, environment
│   ├── App.tsx                 # Main XR canvas setup
│   ├── main.tsx                # React entry point
│   └── vite-env.d.ts           # TypeScript declarations
├── vite.config.js              # Vite config with HTTPS
├── package.json
└── LICENSE
```

## 🚢 Deployment

### Automatic (GitHub Actions)

Push to `main` branch triggers automatic deployment to GitHub Pages.

### Manual

```bash
npm run build
npm run deploy
```

## 🔧 Configuration

### Vite Base Path

For GitHub Pages, the base path is set in `vite.config.js`:
```javascript
base: '/3d-game-threejs/'
```

Change this if deploying elsewhere.

### HTTPS Certificate

The project uses `@vitejs/plugin-basic-ssl` for local HTTPS. The browser will warn about self-signed certificates—this is expected for local development.

## 🎨 Customization

### Gun Controllers

Edit `src/components/GunControllers.tsx` to change:
- Colors (left: red `#ff6b6b`, right: blue `#339af0`)
- Geometry (body, barrel, grip meshes)
- Scale and rotation

### Game Mechanics

Edit `src/components/Scene.tsx` to adjust:
- `TARGET_COUNT`: Number of orbs (default: 5)
- `PLAY_AREA`: Spawn zone dimensions
- Proximity detection threshold (0.6m)

## 📝 License

MIT © 2025 slem050

See [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push and open a Pull Request

## 🐛 Known Issues

- Default Quest controllers may appear alongside custom guns (visual only)
- Some browsers may require user gesture before entering VR
- Performance may vary on lower-end headsets

## 📚 Resources

- [Three.js Documentation](https://threejs.org/docs/)
- [React Three Fiber Docs](https://docs.pmnd.rs/react-three-fiber/)
- [WebXR Device API](https://developer.mozilla.org/en-US/docs/Web/API/WebXR_Device_API)
- [Meta Quest Developer Hub](https://developer.oculus.com/)

---

**Enjoy the game! 🎮✨**
