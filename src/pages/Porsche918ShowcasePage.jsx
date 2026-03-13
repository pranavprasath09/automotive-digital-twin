import React from 'react';
import { ShowcaseLayout } from '../components/ShowcaseLayout';
import { ShowcaseScene } from '../components/ShowcaseScene';

const ACCENT = '#00f5ff';
const ACCENT_RGB = '0, 245, 255';

const PANELS = {
  topLeft: {
    title: 'History & Heritage',
    items: [
      'Born from Le Mans — developed from the 918 RSR race concept',
      'Unveiled at 2010 Geneva Motor Show as a concept',
      'Full production approval 2011, deliveries began 2013',
      'Only 918 units ever built — number matches the name',
      'Final price: $845,000 USD base',
      'Porsche\'s halo car that proved hybrid could be faster than pure ICE',
      'Set Nürburgring record of 6:57 in 2013 — first production car under 7 min',
    ],
  },
  topRight: {
    title: 'Performance & Benchmarks',
    items: [
      '0–100 km/h: 2.6 seconds — beats McLaren P1 and LaFerrari',
      '0–200 km/h: 7.2 seconds',
      'Top speed: 345 km/h',
      'Nürburgring: 6:57.000 — production car record at time',
      'Fuel consumption: 3.1 L/100 km (hybrid efficiency)',
      'Braking 100–0: 30.2 meters',
      'Lateral G force: 1.3 G',
      'Power to weight: 529 hp/tonne',
    ],
  },
  bottomLeft: {
    title: 'Design & Engineering',
    items: [
      'Chief Engineer: Frank Walliser',
      'Design lead: Michael Mauer (VP Style Porsche)',
      'Monocoque chassis: carbon fiber reinforced polymer',
      'Active aerodynamics: rear wing deploys at speed automatically',
      'Weissach Package removes 35 kg with magnesium wheels',
      'Brake system: carbon ceramic, 410 mm front rotors',
      'Cooling: 3 separate radiator circuits for engine, battery, motors',
      'Tires: Michelin Pilot Sport Cup 2, custom compound',
    ],
  },
  bottomRight: {
    title: 'Engineering Innovation',
    items: [
      'World\'s first: plug-in hybrid to lap the Nürburgring under 7 minutes',
      'Plug-in hybrid system: 6.8 kWh lithium-ion battery',
      'Four modes: E-Power, Hybrid, Race Hybrid, Hot Lap',
      'Torque vectoring: individual motor control per axle',
      'Energy recovery under braking feeds back to battery',
      'PDK gearbox modified to handle combined ICE + electric torque',
      'Exhaust exits through top of engine lid (like a race car)',
      'The car that proved hybrid hypercars are real',
    ],
  },
};

const SPECS = [
  { label: 'Engine', value: 'Hybrid V8 + 2 Motors' },
  { label: 'Power', value: '887 HP' },
  { label: 'Torque', value: '944 Nm' },
  { label: 'Top Speed', value: '345 km/h' },
  { label: 'Weight', value: '1,675 kg' },
  { label: 'Year', value: '2015' },
];

export const Porsche918ShowcasePage = React.memo(function Porsche918ShowcasePage() {
  return (
    <ShowcaseLayout
      brand="Porsche"
      model="918 Spyder"
      accentColor={ACCENT}
      accentRgb={ACCENT_RGB}
      panels={PANELS}
      specs={SPECS}
    >
      <ShowcaseScene modelPath="/models/porsche918.glb" accentColor={ACCENT} />
    </ShowcaseLayout>
  );
});
