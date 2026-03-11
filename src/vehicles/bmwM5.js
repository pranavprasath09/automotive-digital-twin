// BMW F10 M5
// Twin-turbo V8, 560hp, DCT, RWD

export const bmwM5 = {
  id: 'bmwM5',
  name: 'BMW M5 (F10)',
  shortName: 'M5 F10',
  year: 2014,
  engine: {
    type: 'Twin-Turbo V8',
    displacement: 4.4,
    maxHorsepower: 560,
    maxTorque: 680, // Nm
    redline: 7200,
    idleRpm: 750,
    powerRpm: 6000,
    torqueRpm: 1500, // Flat torque from 1500-5750
    maxBoostPsi: 17.4,
  },
  transmission: {
    type: '7-speed DCT',
    gears: 7,
    ratios: [4.78, 3.14, 2.11, 1.60, 1.19, 1.00, 0.84],
    finalDrive: 3.15,
  },
  drivetrain: 'RWD',
  weight: 1870,
  maxSpeed: 305, // km/h (190 mph) - with M Driver's Package
  wheelRadius: 0.33, // meters
  dragCoefficient: 0.33,
  frontalArea: 2.21,
  // Turbo specific
  turboLag: 0.3, // seconds
  maxBoost: 1.2, // bar
  accentColor: '#ff6b00',
};

// Torque curve (RPM -> torque multiplier) - flat torque band typical of turbo
export const bmwM5TorqueCurve = [
  { rpm: 1000, torque: 0.55, hp: 0.10 },
  { rpm: 1500, torque: 0.92, hp: 0.18 },
  { rpm: 2000, torque: 1.00, hp: 0.28 },
  { rpm: 2500, torque: 1.00, hp: 0.38 },
  { rpm: 3000, torque: 1.00, hp: 0.48 },
  { rpm: 3500, torque: 1.00, hp: 0.58 },
  { rpm: 4000, torque: 1.00, hp: 0.68 },
  { rpm: 4500, torque: 0.98, hp: 0.78 },
  { rpm: 5000, torque: 0.95, hp: 0.88 },
  { rpm: 5500, torque: 0.90, hp: 0.95 },
  { rpm: 6000, torque: 0.85, hp: 1.00 },
  { rpm: 6500, torque: 0.78, hp: 0.95 },
  { rpm: 7000, torque: 0.68, hp: 0.85 },
  { rpm: 7200, torque: 0.62, hp: 0.78 },
];
