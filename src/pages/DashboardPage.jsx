import { RpmGauge } from '../components/RpmGauge';
import { GearIndicator } from '../components/GearIndicator';
import { ThrottleSlider } from '../components/ThrottleSlider';
import { PowerMeter } from '../components/PowerMeter';
import { TelemetryPanel } from '../components/TelemetryPanel';
import { Gauge, Zap } from 'lucide-react';

export function DashboardPage({ vehicle, simulation, accentColor, accentRgb }) {
  const { state, setThrottle } = simulation;

  return (
    <div className="h-full p-8 flex gap-8">
      {/* Left column */}
      <div className="w-[340px] flex flex-col gap-6">
        {/* RPM Gauge */}
        <div
          className="flex-1 rounded-2xl p-8 flex items-center justify-center border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <RpmGauge
            rpm={state.rpm}
            redline={vehicle.engine.redline}
            idleRpm={vehicle.engine.idleRpm}
            accentColor={accentColor}
          />
        </div>

        {/* Gear Indicator */}
        <GearIndicator
          currentGear={state.gear}
          totalGears={vehicle.transmission.gears}
          accentColor={accentColor}
        />
      </div>

      {/* Center column */}
      <div className="flex-1 flex flex-col gap-6">
        {/* Speed display */}
        <div
          className="rounded-2xl p-10 flex items-center justify-center border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderColor: `rgba(${accentRgb}, 0.15)`,
          }}
        >
          <div className="text-center">
            <div
              className="text-9xl font-light font-mono tabular-nums tracking-tight"
              style={{
                color: accentColor,
                textShadow: `0 0 60px rgba(${accentRgb}, 0.4)`,
              }}
            >
              {Math.round(state.speed)}
            </div>
            <div className="text-lg text-gray-500 font-light tracking-widest uppercase mt-4">
              km/h
            </div>
          </div>
        </div>

        {/* Power meters */}
        <div className="grid grid-cols-2 gap-6">
          <PowerMeter
            value={state.torque}
            maxValue={vehicle.engine.maxTorque}
            label="Torque"
            unit="Nm"
            accentColor={accentColor}
            icon={Gauge}
          />
          <PowerMeter
            value={state.horsepower}
            maxValue={vehicle.engine.maxHorsepower}
            label="Power"
            unit="HP"
            accentColor={accentColor}
            icon={Zap}
          />
        </div>

        {/* Throttle */}
        <ThrottleSlider
          value={state.throttle}
          onChange={setThrottle}
          accentColor={accentColor}
        />
      </div>

      {/* Right column */}
      <div className="w-[340px] flex flex-col gap-6">
        <TelemetryPanel
          state={state}
          vehicle={vehicle}
          accentColor={accentColor}
        />

        {/* Vehicle info */}
        <div
          className="flex-1 rounded-2xl p-6 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <div className="text-xs text-gray-500 uppercase tracking-widest font-light mb-6">
            Vehicle Specifications
          </div>
          <div className="space-y-5">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500 font-light">Engine</span>
              <span className="text-sm text-white font-light">{vehicle.engine.type}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500 font-light">Max Power</span>
              <span className="text-sm font-mono" style={{ color: accentColor }}>
                {vehicle.engine.maxHorsepower} <span className="text-gray-500 text-xs">HP</span>
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500 font-light">Max Torque</span>
              <span className="text-sm font-mono" style={{ color: accentColor }}>
                {vehicle.engine.maxTorque} <span className="text-gray-500 text-xs">Nm</span>
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500 font-light">Redline</span>
              <span className="text-sm font-mono text-red-400">
                {vehicle.engine.redline.toLocaleString()} <span className="text-gray-500 text-xs">RPM</span>
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500 font-light">Transmission</span>
              <span className="text-sm text-white font-light">{vehicle.transmission.type}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500 font-light">Drivetrain</span>
              <span className="text-sm text-white font-light">{vehicle.drivetrain}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500 font-light">Weight</span>
              <span className="text-sm font-mono text-white">
                {vehicle.weight} <span className="text-gray-500 text-xs">kg</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
