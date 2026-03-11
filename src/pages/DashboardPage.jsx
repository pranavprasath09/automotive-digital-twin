import { RpmGauge } from '../components/RpmGauge';
import { GearIndicator } from '../components/GearIndicator';
import { ThrottleSlider } from '../components/ThrottleSlider';
import { PowerMeter } from '../components/PowerMeter';
import { TelemetryPanel } from '../components/TelemetryPanel';
import { Gauge, Zap } from 'lucide-react';

export function DashboardPage({ vehicle, simulation, accentColor, accentRgb }) {
  const { state, setThrottle } = simulation;

  return (
    <div className="h-full p-6 flex gap-6">
      {/* Left column */}
      <div className="w-80 flex flex-col gap-4">
        {/* RPM Gauge */}
        <div className="flex-1 bg-[#12121a] rounded-xl p-4 border border-white/5 flex items-center justify-center">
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
      <div className="flex-1 flex flex-col gap-4">
        {/* Speed display */}
        <div
          className="bg-[#12121a] rounded-xl p-6 border border-white/5 flex items-center justify-center"
          style={{ borderColor: `rgba(${accentRgb}, 0.2)` }}
        >
          <div className="text-center">
            <div
              className="text-8xl font-bold tabular-nums"
              style={{
                color: accentColor,
                textShadow: `0 0 40px rgba(${accentRgb}, 0.4)`,
              }}
            >
              {Math.round(state.speed)}
            </div>
            <div className="text-xl text-gray-500 mt-2">km/h</div>
          </div>
        </div>

        {/* Power meters */}
        <div className="grid grid-cols-2 gap-4">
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
      <div className="w-80 flex flex-col gap-4">
        <TelemetryPanel
          state={state}
          vehicle={vehicle}
          accentColor={accentColor}
        />

        {/* Vehicle info */}
        <div className="flex-1 bg-[#12121a] rounded-xl p-4 border border-white/5">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-4">
            Vehicle Info
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Engine</span>
              <span className="text-sm text-white">{vehicle.engine.type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Max Power</span>
              <span className="text-sm font-medium" style={{ color: accentColor }}>
                {vehicle.engine.maxHorsepower} HP
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Max Torque</span>
              <span className="text-sm font-medium" style={{ color: accentColor }}>
                {vehicle.engine.maxTorque} Nm
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Redline</span>
              <span className="text-sm text-red-400">
                {vehicle.engine.redline.toLocaleString()} RPM
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Transmission</span>
              <span className="text-sm text-white">{vehicle.transmission.type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Drivetrain</span>
              <span className="text-sm text-white">{vehicle.drivetrain}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Weight</span>
              <span className="text-sm text-white">{vehicle.weight} kg</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
