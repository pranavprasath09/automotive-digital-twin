# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Automotive Digital Twin - Project Context

## Project
High-fidelity automotive digital twin simulation platform for two vehicles.

## Vehicles
- Porsche 918 Spyder (hybrid: V8 + 2 electric motors, 887hp, 7-speed PDK)
- BMW F10 M5 (twin-turbo V8, 560hp, DCT, RWD)

## Tech Stack
- React + Vite
- Canvas/SVG for mechanical animations
- Recharts for telemetry graphs
- Tailwind CSS
- Lucide React for icons

## Development Commands
- `npm run dev` — Start dev server (http://localhost:5173)
- `npm run build` — Production build
- `npm run preview` — Preview production build

## Design Language
- Dark background (#0a0a0f)
- Neon cyan (#00f5ff) and orange (#ff6b00) accents
- Glass panels, smooth transitions
- Looks like a motorsport engineering tool

## Architecture
- /src/physics — simulation engines (torque, RPM, suspension math)
- /src/components — UI components (gauges, dashboards, graphs)
- /src/vehicles — vehicle-specific modules (918 and M5)
- /src/scenarios — driving scenarios (launch control, hard braking etc)

## Simulation Systems
1. Powertrain — torque/HP curves, throttle response, hybrid system (918), turbo spool (M5)
2. Transmission — gear ratios, shift behavior, launch control
3. Suspension — weight transfer, roll/pitch/yaw, spring compression
4. Telemetry — real-time RPM, gear, torque, traction, suspension load
