// Porsche 918 Spyder
// Hybrid: V8 + 2 electric motors, 887hp, 7-speed PDK

export const porsche918 = {
  id: 'porsche918',
  name: 'Porsche 918 Spyder',
  shortName: '918 Spyder',
  year: 2015,
  engine: {
    type: 'Hybrid V8 + 2 Electric Motors',
    displacement: 4.6,
    maxHorsepower: 887,
    maxTorque: 944, // Nm
    redline: 9150,
    idleRpm: 950,
    // V8 engine specs
    v8Horsepower: 608,
    v8Torque: 528,
    v8PowerRpm: 8500,
    v8TorqueRpm: 6750,
    // Electric motors
    frontMotorHp: 127,
    rearMotorHp: 154,
    electricTorque: 416, // Combined Nm
  },
  transmission: {
    type: '7-speed PDK',
    gears: 7,
    ratios: [3.91, 2.29, 1.58, 1.19, 0.97, 0.83, 0.67],
    finalDrive: 3.09,
  },
  drivetrain: 'AWD',
  weight: 1675,
  maxSpeed: 345, // km/h (214 mph)
  wheelRadius: 0.34, // meters
  dragCoefficient: 0.31,
  frontalArea: 1.98,
  // Hybrid specific
  batteryCapacity: 6.8, // kWh
  electricRange: 30, // km
  accentColor: '#00f5ff',
};

// Torque curve (RPM -> torque multiplier)
export const porsche918TorqueCurve = [
  { rpm: 1000, torque: 0.45, hp: 0.12 },
  { rpm: 2000, torque: 0.62, hp: 0.22 },
  { rpm: 3000, torque: 0.78, hp: 0.35 },
  { rpm: 4000, torque: 0.88, hp: 0.48 },
  { rpm: 5000, torque: 0.94, hp: 0.62 },
  { rpm: 6000, torque: 0.98, hp: 0.75 },
  { rpm: 6750, torque: 1.00, hp: 0.85 },
  { rpm: 7500, torque: 0.96, hp: 0.92 },
  { rpm: 8500, torque: 0.88, hp: 1.00 },
  { rpm: 9000, torque: 0.78, hp: 0.95 },
  { rpm: 9150, torque: 0.72, hp: 0.88 },
];
