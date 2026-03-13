import { useState, useEffect, useCallback, useRef } from 'react';
import { porsche918TorqueCurve } from '../vehicles/porsche918';
import { bmwM5TorqueCurve } from '../vehicles/bmwM5';

const SIMULATION_RATE = 60; // Hz

function interpolateCurve(curve, rpm) {
  if (rpm <= curve[0].rpm) return { torque: curve[0].torque, hp: curve[0].hp };
  if (rpm >= curve[curve.length - 1].rpm) return { torque: curve[curve.length - 1].torque, hp: curve[curve.length - 1].hp };

  for (let i = 0; i < curve.length - 1; i++) {
    if (rpm >= curve[i].rpm && rpm <= curve[i + 1].rpm) {
      const t = (rpm - curve[i].rpm) / (curve[i + 1].rpm - curve[i].rpm);
      return {
        torque: curve[i].torque + t * (curve[i + 1].torque - curve[i].torque),
        hp: curve[i].hp + t * (curve[i + 1].hp - curve[i].hp),
      };
    }
  }
  return { torque: 0.5, hp: 0.5 };
}

export function useSimulation(vehicle) {
  const [state, setState] = useState({
    rpm: vehicle?.engine?.idleRpm || 800,
    gear: 1,
    speed: 0, // km/h
    throttle: 0, // 0-100
    torque: 0, // Nm
    horsepower: 0,
    traction: 100,
    // Vehicle-specific
    batteryCharge: 85, // Porsche 918
    electricPower: 0, // kW
    hybridMode: 'hybrid', // 'electric', 'hybrid', 'sport'
    turboBoost: 0, // bar (BMW M5)
    boostPsi: 0,
  });

  const [isRunning, setIsRunning] = useState(true);
  const animationRef = useRef();
  const lastTimeRef = useRef(performance.now());
  const vehicleRef = useRef(vehicle);
  const isRunningRef = useRef(isRunning);
  const smoothTractionRef = useRef(100);

  // Keep refs in sync
  vehicleRef.current = vehicle;
  isRunningRef.current = isRunning;

  // Stable simulate function — no state in deps, reads from setState callback
  const simulate = useCallback(() => {
    // Always schedule next frame first so errors can't kill the loop
    if (isRunningRef.current) {
      animationRef.current = requestAnimationFrame(simulate);
    }

    const v = vehicleRef.current;
    if (!v) return;

    const now = performance.now();
    const elapsed = (now - lastTimeRef.current) / 1000;
    lastTimeRef.current = now;

    // Cap elapsed to avoid huge jumps (e.g. tab was backgrounded)
    const dt = Math.min(elapsed, 0.05);

    setState(prev => {
      const curve = v.id === 'porsche918' ? porsche918TorqueCurve : bmwM5TorqueCurve;
      const { torque: torqueMultiplier, hp: hpMultiplier } = interpolateCurve(curve, prev.rpm);

      // Calculate base engine output
      let baseTorque = v.engine.maxTorque * torqueMultiplier * (prev.throttle / 100);
      let baseHp = v.engine.maxHorsepower * hpMultiplier * (prev.throttle / 100);

      const maxSpeed = v.maxSpeed || 340;

      // Vehicle-specific calculations
      let electricPower = 0;
      let turboBoost = prev.turboBoost;
      let boostPsi = prev.boostPsi;
      let batteryCharge = prev.batteryCharge;

      if (v.id === 'porsche918') {
        const electricContribution = Math.max(0, 1 - (prev.rpm - v.engine.idleRpm) / 4000);
        electricPower = v.engine.electricTorque * electricContribution * (prev.throttle / 100) * 0.7;
        baseTorque += electricPower;

        if (prev.throttle > 0) {
          batteryCharge = Math.max(0, prev.batteryCharge - dt * 0.5 * (prev.throttle / 100));
        } else {
          batteryCharge = Math.min(100, prev.batteryCharge + dt * 0.3);
        }
      } else {
        // Turbo spool depends on RPM — no meaningful boost below 2000 RPM
        const rpmFactor = Math.max(0, Math.min(1, (prev.rpm - 1500) / 2000));
        const targetBoost = (prev.throttle / 100) * v.maxBoost * rpmFactor;
        const boostRate = prev.throttle > 20 && prev.rpm > 1500 ? 3.0 : -2.0;
        turboBoost = Math.max(0, Math.min(v.maxBoost, prev.turboBoost + boostRate * dt * (targetBoost > prev.turboBoost ? 1 : -1)));
        boostPsi = turboBoost * 14.5;

        // Turbo boost is already accounted for in the torque curve — no additional multiplier
        baseTorque += turboBoost * (v.engine.maxTorque * 0.15);
        baseHp += turboBoost * (v.engine.maxHorsepower * 0.15);
      }

      // RPM dynamics — torque-based rise, powerful in every gear
      let newRpm = prev.rpm;
      const ratios = v.transmission.ratios;
      const currentRatio = ratios[prev.gear - 1];

      if (prev.throttle > 0) {
        // Base RPM rise: 3000 RPM/s in 1st gear at full throttle
        // Scale down in higher gears but enforce a strong minimum
        const baseRise = 3000;
        const ratioScale = currentRatio / ratios[0]; // 1.0 in 1st, ~0.17 in 7th
        // Blend: mostly ratio-based but with a strong floor so high gears still feel powerful
        const riseRate = baseRise * Math.max(0.3, ratioScale) * torqueMultiplier;
        // Apply throttle
        const throttleRise = (prev.throttle / 100) * riseRate;
        // Aero/friction drag on RPM — proportional to how close we are to top speed
        const speedRatio = prev.speed / maxSpeed;
        const dragForce = speedRatio * speedRatio * riseRate * 0.8; // quadratic drag
        const netRise = throttleRise - dragForce;
        // Enforce minimum rise at full throttle: 800 RPM/s even in 7th
        const minRise = (prev.throttle / 100) * 800 * (1 - speedRatio * 0.9);
        newRpm = prev.rpm + Math.max(netRise, minRise) * dt;
      } else {
        // Off-throttle: smooth progressive engine braking
        // Lower gears = more engine braking, higher gears = gentle coast
        const gearBraking = currentRatio / ratios[0]; // 1.0 in 1st, ~0.17 in 7th
        const brakingRate = 400 + gearBraking * 500 + (prev.speed / maxSpeed) * 300;
        newRpm = prev.rpm - brakingRate * dt;
      }
      newRpm = Math.max(v.engine.idleRpm, Math.min(v.engine.redline, newRpm));

      // Auto gear shift
      let newGear = prev.gear;
      // Vehicle-specific upshift points
      const upshiftPct = v.id === 'porsche918' ? 0.85 : 0.80;
      const upshiftRpm = v.engine.redline * upshiftPct;
      // Minimum RPM floor after upshift
      const minPostShiftRpm = v.id === 'porsche918' ? 3500 : 2500;

      if (newRpm >= upshiftRpm && prev.gear < v.transmission.gears && prev.throttle > 20) {
        // Upshift — use gear ratio math with a floor
        newGear = prev.gear + 1;
        const ratioDrop = ratios[newGear - 1] / ratios[prev.gear - 1];
        newRpm = Math.max(minPostShiftRpm, newRpm * ratioDrop);
      } else if (newRpm <= v.engine.redline * 0.25 && prev.gear > 1 && prev.throttle < 15) {
        // Coast downshift — only when RPM drops to 25% of redline
        newGear = prev.gear - 1;
        newRpm = Math.min(v.engine.redline * 0.55, newRpm * (ratios[newGear - 1] / ratios[prev.gear - 1]));
      } else if (prev.throttle > 80 && newRpm < v.engine.redline * 0.45 && prev.gear > 1) {
        // Kickdown — aggressive downshift under heavy throttle at low RPM
        newGear = prev.gear - 1;
        newRpm = Math.min(v.engine.redline * 0.85, newRpm * (ratios[newGear - 1] / ratios[prev.gear - 1]));
      }

      // Calculate speed
      const gearRatio = v.transmission.ratios[newGear - 1];
      const finalDrive = v.transmission.finalDrive;
      const wheelRpm = newRpm / (gearRatio * finalDrive);
      const wheelCircumference = 2 * Math.PI * v.wheelRadius;
      const speedMs = (wheelRpm * wheelCircumference) / 60;
      const calculatedSpeed = speedMs * 3.6;
      const newSpeed = Math.min(calculatedSpeed, maxSpeed);

      // Cap HP and torque
      const cappedTorque = Math.min(baseTorque, v.engine.maxTorque * 1.1);
      const cappedHp = Math.min(baseHp, v.engine.maxHorsepower);

      // Smooth traction — physics-based, speed + gear dependent
      const maxTraction = v.drivetrain === 'AWD' ? 100 : 85;
      const torqueRatio = cappedTorque / v.engine.maxTorque;
      const throttleRatio = prev.throttle / 100;
      // Lower gears = more wheel torque = more traction loss
      const gearMultiplier = newGear <= 2 ? 1.5 : newGear <= 4 ? 1.0 : 0.7;
      // Low speed = less grip available
      const speedGrip = Math.min(1, newSpeed / 60);
      const tractionLoss = torqueRatio * throttleRatio * 25 * gearMultiplier * (1.2 - speedGrip * 0.4);
      const targetTraction = Math.max(50, maxTraction - tractionLoss);
      // Smooth lerp toward target traction (no random noise)
      smoothTractionRef.current += (targetTraction - smoothTractionRef.current) * Math.min(1, dt * 5);

      return {
        rpm: newRpm,
        gear: newGear,
        speed: Math.max(0, newSpeed),
        throttle: prev.throttle,
        torque: cappedTorque,
        horsepower: cappedHp,
        traction: smoothTractionRef.current,
        batteryCharge,
        electricPower,
        hybridMode: prev.hybridMode,
        turboBoost,
        boostPsi,
      };
    });
  }, []); // No deps — reads everything from refs or setState callback

  useEffect(() => {
    if (isRunning && vehicle) {
      lastTimeRef.current = performance.now();
      animationRef.current = requestAnimationFrame(simulate);
    }
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isRunning, simulate, vehicle]);

  const setThrottle = useCallback((value) => {
    setState(prev => ({ ...prev, throttle: Math.max(0, Math.min(100, value)) }));
  }, []);

  const toggleRunning = useCallback(() => {
    setIsRunning(prev => !prev);
  }, []);

  const reset = useCallback(() => {
    if (!vehicle) return;
    smoothTractionRef.current = 100;
    setState({
      rpm: vehicle.engine.idleRpm,
      gear: 1,
      speed: 0,
      throttle: 0,
      torque: 0,
      horsepower: 0,
      traction: 100,
      batteryCharge: 85,
      electricPower: 0,
      hybridMode: 'hybrid',
      turboBoost: 0,
      boostPsi: 0,
    });
  }, [vehicle]);

  return {
    state,
    isRunning,
    setThrottle,
    toggleRunning,
    reset,
  };
}
