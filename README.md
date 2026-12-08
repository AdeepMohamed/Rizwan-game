<div align="center">

# 🎮 Love Failure: The Great Escape
### *3D Browser Endless-Runner Arcade Game Built with Three.js & Procedural Systems*

<p>
  <img src="https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite_6-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 6" />
  <img src="https://img.shields.io/badge/Three.js_0.176-000000?style=for-the-badge&logo=threedotjs&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
</p>

**Fast-paced 3D browser endless-runner featuring procedural Three.js vehicles & textures, chained swipe/haptic mobile controls, power-ups, speed lines, particle effects, and dynamic meme overlays.**

</div>

---

## 🕹️ Modular 3D Game Engine (`src/game/`)

```mermaid
flowchart TD
    GM[GameManager.js · Core Loop & State] --> PC[PlayerController.js · Chained Swipes, Haptics & Thumb Pads]
    GM --> OS[ObstacleSpawner.js & VehicleBuilder.js]
    GM --> PT[ProceduralTextures.js]
    GM --> FX[ParticleSystem.js & SpeedLines3D.js]
    GM --> PU[PowerUpSystem.js & MemeSystem.js]
    GM --> SC[ScoreManager.js & StorageManager.js]
```

---

## ✨ Engine Highlights

| Module | Responsibility |
| :--- | :--- |
| `GameManager.js` | Orchestrates the Three.js render loop, collision checks, difficulty scaling, and game states |
| `PlayerController.js` | Handles lane switching, jumping, chained swipe gestures, touch thumb pads, and device haptics |
| `VehicleBuilder.js` & `ObstacleSpawner.js` | Procedurally constructs 3D vehicles and spawns dynamic lane obstacles |
| `ProceduralTextures.js` | Generates canvas/procedural materials at runtime without heavy external texture packs |
| `PowerUpSystem.js`, `ParticleSystem.js`, `SpeedLines3D.js`, `MemeSystem.js` | Arcade power-ups, particle bursts, velocity speed lines, and reactive meme triggers |
| `ScoreManager.js` & `StorageManager.js` | High-score persistence and run telemetry |

---

## 🚀 Local Setup

```bash
git clone https://github.com/AdeepMohamed/Rizwan-game.git
cd Rizwan-game
npm install
npm run dev
```

---

<div align="center">
  <sub>Built by <a href="https://github.com/AdeepMohamed">Adeep Mohamed P</a></sub>
</div>
