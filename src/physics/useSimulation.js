import { useState, useEffect, useCallback, useRef } from 'react';
import { porsche918TorqueCurve } from '../vehicles/porsche918';
import { bmwM5TorqueCurve } from '../vehicles/bmwM5';

const SIMULATION_RATE = 60; // Hz
const DT = 1 / SIMULATION_RATE;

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

  const [telemetryHistory, setTelemetryHistory] = useState([]);
  const [isRunning, setIsRunning] = useState(true);
  const animationRef = useRef();
  const lastTimeRef = useRef(performance.now());
  const turboLagRef = useRef(0);

  const getTorqueCurve = useCallback(() => {
    if (!vehicle) return [];
    return vehicle.id === 'porsche918' ? porsche918TorqueCurve : bmwM5TorqueCurve;
  }, [vehicle]);

  const calculateWheelSpeed = useCallback((rpm, gear) => {
    if (!vehicle) return 0;
    const gearRatio = vehicle.transmission.ratios[gear - 1];
    const finalDrive = vehicle.transmission.finalDrive;
    const wheelRpm = rpm / (gearRatio * finalDrive);
    const wheelCircumference = 2 * Math.PI * vehicle.wheelRadius;
    const speedMs = (wheelRpm * wheelCircumference) / 60;
    return speedMs * 3.6; // Convert to km/h
  }, [vehicle]);

  const calculateOptimalGear = useCallback((rpm, throttle) => {
    if (!vehicle) return 1;
    const targetRpm = throttle > 70 ? vehicle.engine.redline * 0.85 : vehicle.engine.redline * 0.6;

    if (rpm > vehicle.engine.redline * 0.95 && state.gear < vehicle.transmission.gears) {
      return state.gear + 1;
    }
    if (rpm < vehicle.engine.idleRpm * 1.5 && state.gear > 1) {
      return state.gear - 1;
    }
    return state.gear;
  }, [vehicle, state.gear]);

  const simulate = useCallback(() => {
    if (!vehicle) return;

    const now = performance.now();
    const elapsed = (now - lastTimeRef.current) / 1000;
    lastTimeRef.current = now;

    setState(prev => {
      const curve = getTorqueCurve();
      const { torque: torqueMultiplier, hp: hpMultiplier } = interpolateCurve(curve, prev.rpm);

      // Calculate base engine output
      let baseTorque = vehicle.engine.maxTorque * torqueMultiplier * (prev.throttle / 100);
      let baseHp = vehicle.engine.maxHorsepower * hpMultiplier * (prev.throttle / 100);

      // Get max speed for this vehicle (based on real specs)
      const maxSpeed = vehicle.maxSpeed || 340; // Default to 340 km/h if not specified

      // Vehicle-specific calculations
      let electricPower = 0;
      let turboBoost = prev.turboBoost;
      let boostPsi = prev.boostPsi;
      let batteryCharge = prev.batteryCharge;

      if (vehicle.id === 'porsche918') {
        // Hybrid system - electric motors add torque at low RPM
        const electricContribution = Math.max(0, 1 - (prev.rpm - vehicle.engine.idleRpm) / 4000);
        electricPower = vehicle.engine.electricTorque * electricContribution * (prev.throttle / 100) * 0.7;
        baseTorque += electricPower;

        // Battery drain/regen
        if (prev.throttle > 0) {
          batteryCharge = Math.max(0, prev.batteryCharge - elapsed * 0.5 * (prev.throttle / 100));
        } else {
          batteryCharge = Math.min(100, prev.batteryCharge + elapsed * 0.3);
        }
      } else {
        // BMW M5 turbo system
        const targetBoost = (prev.throttle / 100) * vehicle.maxBoost;
        const boostRate = prev.throttle > 20 ? 3.0 : -2.0;
        turboBoost = Math.max(0, Math.min(vehicle.maxBoost, prev.turboBoost + boostRate * elapsed * (targetBoost > prev.turboBoost ? 1 : -1)));
        boostPsi = turboBoost * 14.5; // Convert bar to PSI

        // Turbo adds power
        const boostMultiplier = 1 + (turboBoost / vehicle.maxBoost) * 0.3;
        baseTorque *= boostMultiplier;
        baseHp *= boostMultiplier;
      }

      // RPM dynamics
      let newRpm = prev.rpm;
      const throttleForce = prev.throttle > 0 ? (prev.throttle / 100) * 2500 : -800;
      const loadForce = prev.speed * 5;
      const rpmChange = (throttleForce - loadForce) * elapsed;
      newRpm = Math.max(vehicle.engine.idleRpm, Math.min(vehicle.engine.redline, prev.rpm + rpmChange));

      // Auto gear shift
      let newGear = prev.gear;
      if (newRpm >= vehicle.engine.redline * 0.95 && prev.gear < vehicle.transmission.gears) {
        newGear = prev.gear + 1;
        newRpm = newRpm * 0.65; // Drop RPM on upshift
      } else if (newRpm <= vehicle.engine.idleRpm * 1.3 && prev.gear > 1 && prev.throttle < 20) {
        newGear = prev.gear - 1;
        newRpm = newRpm * 1.4; // Raise RPM on downshift
      }

      // Calculate speed (capped at max speed)
      const calculatedSpeed = calculateWheelSpeed(newRpm, newGear);
      const newSpeed = Math.min(calculatedSpeed, maxSpeed);

      // Cap HP and torque to max values (boosted values shouldn't exceed realistic limits)
      const cappedTorque = Math.min(baseTorque, vehicle.engine.maxTorque * 1.1); // Allow 10% over for boost
      const cappedHp = Math.min(baseHp, vehicle.engine.maxHorsepower); // Never exceed max HP

      // Traction calculation
      const maxTraction = vehicle.drivetrain === 'AWD' ? 100 : 85;
      const tractionLoss = (baseTorque / vehicle.engine.maxTorque) * (prev.throttle / 100) * 20;
      const traction = Math.max(60, maxTraction - tractionLoss + Math.random() * 5);

      return {
        rpm: newRpm,
        gear: newGear,
        speed: Math.max(0, newSpeed),
        throttle: prev.throttle,
        torque: cappedTorque,
        horsepower: cappedHp,
        traction,
        batteryCharge,
        electricPower,
        hybridMode: prev.hybridMode,
        turboBoost,
        boostPsi,
      };
    });

    // Update telemetry history
    setTelemetryHistory(prev => {
      const newEntry = {
        time: Date.now(),
        rpm: state.rpm,
        torque: state.torque,
        hp: state.horsepower,
      };
      const history = [...prev, newEntry].slice(-100);
      return history;
    });

    if (isRunning) {
      animationRef.current = requestAnimationFrame(simulate);
    }
  }, [vehicle, isRunning, getTorqueCurve, calculateWheelSpeed, state]);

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
    setTelemetryHistory([]);
  }, [vehicle]);

  return {
    state,
    telemetryHistory,
    isRunning,
    setThrottle,
    toggleRunning,
    reset,
  };
}
