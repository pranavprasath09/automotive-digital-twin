# Design Standards for Automotive Digital Twin

## Non-negotiables
- Never produce generic or basic UI
- Every component should look like it belongs in a Ferrari or Porsche
  engineering center
- Dark background always: #0a0a0f
- Neon cyan #00f5ff for primary accents
- Neon orange #ff6b00 for warnings and highlights
- Glass morphism panels: background rgba(255,255,255,0.03),
  border rgba(255,255,255,0.08)
- All animations must be smooth, 60fps, purposeful
- Typography: monospace for data/numbers, clean sans-serif for labels
- Every gauge, graph, and meter should look mechanical and premium
- Gradients should be subtle and dark, never bright or colorful
- Hover states must always exist and feel satisfying
- Loading states should look like system boot sequences

## Component Style Rules
- Gauges: circular SVG with tick marks, glowing needle, dark face
- Graphs: dark background, glowing neon lines, minimal grid
- Cards: glass panels with subtle border glow on hover
- Buttons: outlined style with neon glow on hover, never solid flat color
- Numbers: large, monospace, with unit labels smaller beside them
- Status indicators: pulsing dot animations for live data

## Layout Rules
- Always full screen, no scrolling
- Data density like a real engineering tool
- Information hierarchy: biggest numbers = most important data
- Consistent spacing using 4px/8px grid system
- Sidebar navigation for multi-page apps
