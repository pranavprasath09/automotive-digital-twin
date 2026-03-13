import React from 'react';
import { ShowcaseLayout } from '../components/ShowcaseLayout';
import { ShowcaseScene } from '../components/ShowcaseScene';

const ACCENT = '#ff6b00';
const ACCENT_RGB = '255, 107, 0';

const PANELS = {
  topLeft: {
    title: 'History & Heritage',
    items: [
      'M5 lineage started 1984 with E28 — hand-built by M division',
      'F10 generation revealed at 2011 Frankfurt Motor Show',
      'First M5 to use a turbocharged engine — broke M division tradition',
      'Engine developed in partnership with BMW Motorsport',
      'S63 engine hand-assembled at Munich, each signed by its builder',
      'Named one of the top 10 performance sedans of the decade by multiple outlets',
      'Used by European police forces as a pursuit vehicle',
    ],
  },
  topRight: {
    title: 'Performance & Benchmarks',
    items: [
      '0–100 km/h: 4.2 s (limited), 3.9 s (M Driver\'s Package)',
      '0–200 km/h: 13.1 seconds',
      'Top speed: 250 km/h limited, 305 km/h unlimited',
      'Nürburgring: 7:55 (stock)',
      'Power to weight: 299 hp/tonne',
      'Torque available from: 1,500 RPM (turbo advantage)',
      'Skidpad: 0.99 G',
      'Quarter mile: 11.8 s @ 196 km/h',
    ],
  },
  bottomLeft: {
    title: 'Design & Engineering',
    items: [
      'Chief Engineer: Albert Biermann (later led Hyundai N division, retired 2022)',
      'Design: Hofmeister kink preserved, subtle M-specific flares',
      'Engine block: aluminum alloy, forged steel crankshaft',
      'Twin scroll turbos reduce lag by 40% vs single scroll',
      '7-speed M-DCT: shifts in 65 milliseconds',
      'Carbon fiber driveshaft reduces rotational inertia',
      'Active M Differential: 100% lock capability',
      'Adaptive suspension: 3 modes, adjusts 100× per second',
    ],
  },
  bottomRight: {
    title: 'Engineering Innovation',
    items: [
      'Launch control: holds RPM at 5,000, floods torque instantly',
      'MDM mode: allows controlled oversteer with a safety net',
      'Head-Up Display first offered on M car in F10 generation',
      'Night Vision with pedestrian detection (optional)',
      'Bang & Olufsen 1,200 W 16-speaker system (optional)',
      'iDrive controller with M-specific performance displays',
      'Variable sport steering: ratio changes with speed',
      'Considered last "analog feel" M5 before heavy electrification',
    ],
  },
};

const SPECS = [
  { label: 'Engine', value: 'Twin-Turbo V8' },
  { label: 'Power', value: '560 HP' },
  { label: 'Torque', value: '680 Nm' },
  { label: 'Top Speed', value: '305 km/h' },
  { label: 'Weight', value: '1,870 kg' },
  { label: 'Year', value: '2014' },
];

export const BMWM5ShowcasePage = React.memo(function BMWM5ShowcasePage() {
  return (
    <ShowcaseLayout
      brand="BMW"
      model="M5 F10"
      accentColor={ACCENT}
      accentRgb={ACCENT_RGB}
      panels={PANELS}
      specs={SPECS}
    >
      <ShowcaseScene modelPath="/models/bmwm5.glb" accentColor={ACCENT} />
    </ShowcaseLayout>
  );
});
