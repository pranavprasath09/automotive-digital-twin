import { Gauge, Zap, Activity, TrendingUp } from 'lucide-react';

function TelemetryItem({ icon: Icon, label, value, unit, accentColor, highlight = false }) {
  const accentRgb = accentColor === '#00f5ff' ? '0, 245, 255' : '255, 107, 0';

  return (
    <div
      className="flex items-center justify-between p-3 rounded-lg transition-all"
      style={{
        backgroundColor: highlight ? `rgba(${accentRgb}, 0.1)` : 'rgba(255,255,255,0.02)',
        border: highlight ? `1px solid rgba(${accentRgb}, 0.3)` : '1px solid transparent',
      }}
    >
      <div className="flex items-center gap-3">
        <Icon
          className="w-4 h-4"
          style={{ color: highlight ? accentColor : 'rgba(255,255,255,0.4)' }}
        />
        <span className="text-xs text-gray-400 uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-right">
        <span
          className="text-lg font-bold tabular-nums"
          style={{ color: highlight ? accentColor : '#ffffff' }}
        >
          {value}
        </span>
        <span className="text-xs text-gray-500 ml-1">{unit}</span>
      </div>
    </div>
  );
}

export function TelemetryPanel({ state, vehicle, accentColor = '#00f5ff' }) {
  const accentRgb = accentColor === '#00f5ff' ? '0, 245, 255' : '255, 107, 0';

  return (
    <div className="bg-[#12121a] rounded-xl p-4 border border-white/5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div
            className="p-1.5 rounded-lg"
            style={{ backgroundColor: `rgba(${accentRgb}, 0.15)` }}
          >
            <Activity className="w-4 h-4" style={{ color: accentColor }} />
          </div>
          <span className="text-xs text-gray-400 uppercase tracking-wider">Live Telemetry</span>
        </div>
        <div className="flex items-center gap-1">
          <div
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ backgroundColor: accentColor }}
          />
          <span className="text-xs text-gray-500">LIVE</span>
        </div>
      </div>

      <div className="space-y-2">
        <TelemetryItem
          icon={Gauge}
          label="Speed"
          value={Math.round(state.speed)}
          unit="km/h"
          accentColor={accentColor}
          highlight={state.speed > 100}
        />

        <TelemetryItem
          icon={Zap}
          label="Power Output"
          value={Math.round(state.horsepower)}
          unit="HP"
          accentColor={accentColor}
          highlight={state.horsepower > vehicle.engine.maxHorsepower * 0.8}
        />

        <TelemetryItem
          icon={TrendingUp}
          label="Torque"
          value={Math.round(state.torque)}
          unit="Nm"
          accentColor={accentColor}
          highlight={state.torque > vehicle.engine.maxTorque * 0.8}
        />

        <TelemetryItem
          icon={Activity}
          label="Traction"
          value={state.traction.toFixed(1)}
          unit="%"
          accentColor={accentColor}
          highlight={state.traction < 80}
        />
      </div>

      {/* Visual traction bar */}
      <div className="mt-4 pt-4 border-t border-white/5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-400">Traction Status</span>
          <span
            className="text-xs font-medium"
            style={{ color: state.traction < 75 ? '#ff3333' : state.traction < 90 ? '#ff6b00' : '#22c55e' }}
          >
            {state.traction < 75 ? 'SLIP' : state.traction < 90 ? 'LIMITED' : 'OPTIMAL'}
          </span>
        </div>
        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-150"
            style={{
              width: `${state.traction}%`,
              backgroundColor: state.traction < 75 ? '#ff3333' : state.traction < 90 ? '#ff6b00' : '#22c55e',
            }}
          />
        </div>
      </div>
    </div>
  );
}
