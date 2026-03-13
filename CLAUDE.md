# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Automotive Digital Twin - v1.0

## What Was Built
A high-fidelity automotive digital twin simulation platform featuring real-time physics simulation, animated mechanical visualizations, and 3D model showcases for two vehicles:

- **Porsche 918 Spyder** — Hybrid V8 + 2 electric motors, 887 HP, 7-speed PDK, AWD
- **BMW F10 M5** — Twin-turbo V8, 560 HP, 7-speed DCT, RWD

### Pages
1. **Landing** — Full-bleed vehicle selection cards with mouse-following gradients, animated entrance
2. **Dashboard** — SVG tachometer with colored arc zones, circular torque/power gauges, gear selector, mini live graphs
3. **Powertrain** — Static torque/HP curves with live RPM indicator, hybrid energy flow canvas (918), twin turbo visualization (M5)
4. **Transmission** — Canvas animated gearbox with rotating mechanical gears, gear ratio bar chart, live torque multiplication
5. **Suspension** — Canvas bird's-eye car diagram with helix coil springs, weight transfer, pitch/roll/yaw dials
6. **Telemetry** — Hero metrics, 4 mini live graphs, performance history chart, data feeds, lap timer
7. **3D Showcase (918)** — GLB model with cinematic lighting, mouse tracking, info panels, spec bar
8. **3D Showcase (M5)** — Same treatment for BMW M5

## Tech Stack
- React 19 + Vite 7
- Canvas 2D for mechanical animations (gearbox, suspension, hybrid energy flow)
- SVG for tachometer gauge
- React Three Fiber + drei for 3D model rendering
- Recharts for data visualization
- Tailwind CSS v4
- Lucide React for icons

## Development Commands
- `npm run dev` — Start dev server (http://localhost:5173)
- `npm run build` — Production build
- `npm run preview` — Preview production build

## Design Language
- Dark background (#0a0a0f)
- Neon cyan (#00f5ff) for Porsche 918, orange (#ff6b00) for BMW M5
- Glassmorphism panels (backdrop-blur, semi-transparent backgrounds)
- Neon glow effects on active elements
- Font-light typography, monospace for data, system-ui for labels

## File Structure

```
src/
  App.jsx                          — Root: landing page + routing
  main.jsx                         — Entry point
  index.css                        — Global styles, keyframes

  physics/
    useSimulation.js               — Master physics RAF loop (60fps), RPM/torque/gear/speed/traction

  vehicles/
    porsche918.js                  — 918 specs + torque curve
    bmwM5.js                       — M5 specs + torque curve

  components/
    SimulationLayout.jsx           — Sidebar nav + header + page router
    VehicleCard.jsx                — Landing page vehicle cards
    ThrottleSlider.jsx             — Shared throttle input
    SectionHeader.jsx              — Shared panel header
    ShowcaseScene.jsx              — R3F 3D scene (model, lighting, controls)
    ShowcaseLayout.jsx             — Showcase page chrome (header, panels, spec bar)

  pages/
    DashboardPage.jsx              — Tachometer, gauges, gear selector, mini graphs
    PowertrainPage.jsx             — Torque/HP curves, hybrid flow, turbo viz
    TransmissionPage.jsx           — Animated gearbox, ratios, torque multiplication
    SuspensionPage.jsx             — Car diagram, springs, dynamics dials
    TelemetryPage.jsx              — Live graphs, data feeds, lap timer
    Porsche918ShowcasePage.jsx     — 918 3D showcase config
    BMWM5ShowcasePage.jsx          — M5 3D showcase config

public/
  models/
    porsche918.glb                 — 918 3D model
    bmwm5.glb                      — M5 3D model
```

## Simulation Architecture
- Single RAF loop in `useSimulation.js` runs at 60fps with one `setState` call per frame
- All canvas animations (gearbox, suspension, hybrid flow) use their own RAF loops with a propsRef pattern (empty deps, read latest values via refs)
- All components wrapped in `React.memo` for render optimization
- Recharts has `isAnimationActive={false}` everywhere
- History arrays use efficient slice+push circular buffer pattern

## Vehicle-Specific Behavior
- **918**: Hybrid energy flow canvas with animated dots (battery -> engine -> wheels), electric motor contribution, regen braking, upshift at 85% redline
- **M5**: Twin turbo spool visualization with spinning turbine SVGs, RPM-dependent boost, turbo lag, upshift at 80% redline

## Known Limitations
- Chunk size warning from Three.js (~1.7 MB bundle) — could be addressed with dynamic imports
- Suspension lateral G uses synthetic sine wave (no actual steering input)
- No actual steering/braking controls — throttle only
- 3D models are static (no wheel spin, no suspension travel in 3D view)
- Lap timer is time-based only (no track/distance concept)
