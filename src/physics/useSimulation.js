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
        const targetBoost = (prev.throttle / 100) * v.maxBoost;
        const boostRate = prev.throttle > 20 ? 3.0 : -2.0;
        turboBoost = Math.max(0, Math.min(v.maxBoost, prev.turboBoost + boostRate * dt * (targetBoost > prev.turboBoost ? 1 : -1)));
        boostPsi = turboBoost * 14.5;

        const boostMultiplier = 1 + (turboBoost / v.maxBoost) * 0.3;
        baseTorque *= boostMultiplier;
        baseHp *= boostMultiplier;
      }

      // RPM dynamics
      let newRpm = prev.rpm;
      const throttleForce = prev.throttle > 0 ? (prev.throttle / 100) * 2500 : -800;
      const loadForce = prev.speed * 5;
      const rpmChange = (throttleForce - loadForce) * dt;
      newRpm = Math.max(v.engine.idleRpm, Math.min(v.engine.redline, prev.rpm + rpmChange));

      // Auto gear shift
      let newGear = prev.gear;
      if (newRpm >= v.engine.redline * 0.95 && prev.gear < v.transmission.gears) {
        newGear = prev.gear + 1;
        newRpm = newRpm * 0.65;
      } else if (newRpm <= v.engine.idleRpm * 1.3 && prev.gear > 1 && prev.throttle < 20) {
        newGear = prev.gear - 1;
        newRpm = newRpm * 1.4;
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

      // Smooth traction — physics-based, no random jitter
      const maxTraction = v.drivetrain === 'AWD' ? 100 : 85;
      const torqueRatio = cappedTorque / v.engine.maxTorque;
      const throttleRatio = prev.throttle / 100;
      const tractionLoss = torqueRatio * throttleRatio * 20;
      const targetTraction = Math.max(60, maxTraction - tractionLoss);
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
