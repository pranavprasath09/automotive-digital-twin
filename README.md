# 🏎️ Automotive Digital Twin Simulation Platform

> A high-fidelity automotive digital twin simulation platform modeling real powertrain physics, transmission dynamics, suspension mechanics, and drivetrain behavior for two of the world's most iconic performance vehicles.

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react)
![Three.js](https://img.shields.io/badge/Three.js-r128-black?style=flat&logo=three.js)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat&logo=vite)
![Tailwind](https://img.shields.io/badge/Tailwind-3-38B2AC?style=flat&logo=tailwindcss)

---

## What is a Digital Twin?

A digital twin is a real-time virtual replica of a physical system. This platform models the mechanical behavior of two real high-performance vehicles — simulating how their engines, transmissions, suspensions, and drivetrains actually behave under different driving conditions. Every number you see is calculated from real physics, not faked.

---

## Vehicles

### Porsche 918 Spyder
- 4.6L Naturally Aspirated V8 + 2 Electric Motors
- 887 HP combined | 944 Nm torque
- 7-speed PDK dual-clutch | AWD
- 0-100 km/h: 2.6s | Top speed: 345 km/h
- Plug-in hybrid with 6.8 kWh battery

### BMW M5 F10
- 4.4L Twin-Turbocharged V8 (S63)
- 560 HP | 680 Nm torque
- 7-speed M-DCT dual-clutch | RWD
- 0-100 km/h: 4.2s | Top speed: 305 km/h
- Hand-assembled at BMW M GmbH, Munich

---

## Features

### Simulation Pages
| Page | Description |
|------|-------------|
| **Dashboard** | Live tachometer, speed display, circular torque/power gauges, gear selector, mini telemetry graphs |
| **Powertrain** | Real torque/HP curves with live RPM indicator, hybrid energy flow (918), turbo boost visualization (M5) |
| **Transmission** | Animated mechanical gearbox, gear ratios, real-time torque multiplication, shift indicators |
| **Suspension** | Bird's-eye vehicle diagram, helix coil springs, weight transfer, pitch/roll/yaw dynamics |
| **Telemetry** | Live performance graphs, data feeds, lap timer with best lap tracking |

### Showcase Pages
| Page | Description |
|------|-------------|
| **918 Showcase** | Cinematic 3D model viewer with mouse-tracking rotation, 4 information panels, spec bar |
| **M5 Showcase** | Same cinematic experience with M5-specific data and orange accent theme |

### Simulation Systems
- **60Hz physics loop** — single RAF loop driving all simulation state
- **Powertrain modeling** — torque curves, RPM rise rates, gear-dependent acceleration
- **Hybrid system** — battery state, electric motor assist curves, regenerative braking (918)
- **Turbo simulation** — RPM-dependent boost spool, torque plateau modeling (M5)
- **Suspension physics** — weight transfer, spring compression, pitch/roll/yaw calculation
- **Traction modeling** — weight transfer effects, AWD vs RWD dynamics

---

## Tech Stack

- **Frontend** — React 18 + Vite
- **3D Rendering** — Three.js + React Three Fiber + Drei
- **Styling** — Tailwind CSS
- **Charts** — Recharts
- **Animation** — Canvas 2D API + SVG + RAF loops
- **Physics** — Custom JavaScript simulation engine

---

## Getting Started
```bash
# Clone the repository
git clone https://github.com/pranavprasath09/automotive-digital-twin.git

# Navigate into the project
cd automotive-digital-twin

# Install dependencies
npm install

# Start the development server
npm run dev

# Open in browser
http://localhost:5173
```

> **Note:** The 3D showcase pages require the GLB model files in `/public/models/`. These are not included in the repository due to file size. Download free models from Sketchfab and place them as `porsche918.glb` and `bmwm5.glb`.

---

## Project Structure
```
src/
├── components/          # Shared UI components
├── hooks/               # useSimulation physics engine
├── pages/               # All simulation and showcase pages
├── vehicles/            # Vehicle-specific data (porsche918.js, bmwM5.js)
├── physics/             # Physics calculations
└── App.jsx              # Routing and layout
public/
└── models/              # GLB 3D model files (not included)
```

---

## Built By

**Pranav Prasath** — Age 16
Built as a passion project combining a love of cars with software engineering. Designed, architected, and directed entirely from scratch using Claude Code and Anthropic's Opus 4.6 model.

[GitHub](https://github.com/pranavprasath09)

---

## License

MIT — free to use, modify, and distribute.
