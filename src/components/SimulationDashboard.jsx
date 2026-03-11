import { ArrowLeft, Play, Pause, RotateCcw, Activity } from 'lucide-react';
import { useSimulation } from '../physics/useSimulation';
import { RpmGauge } from './RpmGauge';
import { PowerMeter } from './PowerMeter';
import { GearIndicator } from './GearIndicator';
import { ThrottleSlider } from './ThrottleSlider';
import { TorqueChart } from './TorqueChart';
import { TelemetryPanel } from './TelemetryPanel';
import { HybridDisplay } from './HybridDisplay';
import { TurboDisplay } from './TurboDisplay';
import { porsche918TorqueCurve } from '../vehicles/porsche918';
import { bmwM5TorqueCurve } from '../vehicles/bmwM5';
import { Zap, Gauge } from 'lucide-react';

export function SimulationDashboard({ vehicle, onBack }) {
  const { state, isRunning, setThrottle, toggleRunning, reset } = useSimulation(vehicle);

  const accentColor = vehicle.accentColor || '#00f5ff';
  const accentRgb = accentColor === '#00f5ff' ? '0, 245, 255' : '255, 107, 0';
  const torqueCurve = vehicle.id === 'porsche918' ? porsche918TorqueCurve : bmwM5TorqueCurve;

  return (
    <div className="min-h-screen bg-[#0a0a0f] relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
          }}
        />
        <div
          className="absolute -top-40 -left-40 w-96 h-96 rounded-full blur-3xl opacity-10"
          style={{ backgroundColor: accentColor }}
        />
        <div
          className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full blur-3xl opacity-10"
          style={{ backgroundColor: accentColor }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <header className="py-4 px-6 border-b border-white/5">
          <div className="max-w-screen-2xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={onBack}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-400" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-white">{vehicle.name}</h1>
                <p className="text-xs text-gray-500">{vehicle.engine.type}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={reset}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-gray-400"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="text-sm">Reset</span>
              </button>

              <button
                onClick={toggleRunning}
                className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors"
                style={{
                  backgroundColor: `rgba(${accentRgb}, 0.2)`,
                  color: accentColor,
                }}
              >
                {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span className="text-sm font-medium">{isRunning ? 'Pause' : 'Start'}</span>
              </button>

              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5">
                <Activity className="w-4 h-4" style={{ color: accentColor }} />
                <span className="text-xs text-gray-400">
                  {state.rpm.toFixed(0)} RPM
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard grid */}
        <main className="p-6">
          <div className="max-w-screen-2xl mx-auto">
            <div className="grid grid-cols-12 gap-4">
              {/* Left column - Main gauges */}
              <div className="col-span-4 space-y-4">
                {/* RPM Gauge */}
                <div className="bg-[#12121a] rounded-xl p-4 border border-white/5">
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

                {/* Throttle Slider */}
                <ThrottleSlider
                  value={state.throttle}
                  onChange={setThrottle}
                  accentColor={accentColor}
                />
              </div>

              {/* Center column - Charts and power */}
              <div className="col-span-5 space-y-4">
                {/* Torque Chart */}
                <TorqueChart
                  torqueCurve={torqueCurve}
                  currentRpm={state.rpm}
                  maxTorque={vehicle.engine.maxTorque}
                  maxHp={vehicle.engine.maxHorsepower}
                  redline={vehicle.engine.redline}
                  accentColor={accentColor}
                />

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

                {/* Vehicle-specific display */}
                {vehicle.id === 'porsche918' ? (
                  <HybridDisplay
                    batteryCharge={state.batteryCharge}
                    electricPower={state.electricPower}
                    throttle={state.throttle}
                    accentColor={accentColor}
                  />
                ) : (
                  <TurboDisplay
                    boostPsi={state.boostPsi}
                    maxBoostPsi={vehicle.engine.maxBoostPsi}
                    throttle={state.throttle}
                    accentColor={accentColor}
                  />
                )}
              </div>

              {/* Right column - Telemetry */}
              <div className="col-span-3 space-y-4">
                <TelemetryPanel
                  state={state}
                  vehicle={vehicle}
                  accentColor={accentColor}
                />

                {/* Vehicle specs card */}
                <div className="bg-[#12121a] rounded-xl p-4 border border-white/5">
                  <div className="text-xs text-gray-400 uppercase tracking-wider mb-4">
                    Vehicle Specs
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500">Weight</span>
                      <span className="text-sm text-white font-medium">{vehicle.weight} kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500">Drivetrain</span>
                      <span className="text-sm text-white font-medium">{vehicle.drivetrain}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500">Transmission</span>
                      <span className="text-sm text-white font-medium">{vehicle.transmission.type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500">Redline</span>
                      <span className="text-sm font-medium" style={{ color: '#ff3333' }}>
                        {vehicle.engine.redline.toLocaleString()} RPM
                      </span>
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
                  </div>
                </div>

                {/* Simulation status */}
                <div
                  className="rounded-xl p-4 border"
                  style={{
                    backgroundColor: `rgba(${accentRgb}, 0.05)`,
                    borderColor: `rgba(${accentRgb}, 0.2)`,
                  }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div
                      className={`w-2 h-2 rounded-full ${isRunning ? 'animate-pulse' : ''}`}
                      style={{ backgroundColor: isRunning ? '#22c55e' : '#ff3333' }}
                    />
                    <span className="text-xs text-gray-400 uppercase tracking-wider">
                      Simulation {isRunning ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    {isRunning
                      ? 'Physics simulation running at 60 Hz. Adjust throttle to control the vehicle.'
                      : 'Simulation paused. Click Start to resume.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
