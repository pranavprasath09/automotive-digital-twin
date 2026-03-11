import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Area,
  ComposedChart,
  Line,
} from 'recharts';
import { HybridDisplay } from '../components/HybridDisplay';
import { TurboDisplay } from '../components/TurboDisplay';
import { ThrottleSlider } from '../components/ThrottleSlider';
import { porsche918TorqueCurve } from '../vehicles/porsche918';
import { bmwM5TorqueCurve } from '../vehicles/bmwM5';
import { Flame, Activity } from 'lucide-react';

export function PowertrainPage({ vehicle, simulation, accentColor, accentRgb }) {
  const { state, setThrottle } = simulation;
  const torqueCurve = vehicle.id === 'porsche918' ? porsche918TorqueCurve : bmwM5TorqueCurve;

  const chartData = torqueCurve.map((point) => ({
    rpm: point.rpm,
    torque: Math.round(point.torque * vehicle.engine.maxTorque),
    hp: Math.round(point.hp * vehicle.engine.maxHorsepower),
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div
          className="rounded-xl p-4 border"
          style={{
            backgroundColor: 'rgba(15,15,20,0.95)',
            borderColor: 'rgba(255,255,255,0.1)',
            boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
          }}
        >
          <p className="text-sm text-gray-400 font-light mb-3">{label?.toLocaleString()} RPM</p>
          <p className="text-base font-mono" style={{ color: accentColor }}>
            {payload[0]?.value} <span className="text-xs text-gray-500">Nm</span>
          </p>
          <p className="text-base font-mono text-orange-400">
            {payload[1]?.value} <span className="text-xs text-gray-500">HP</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-full p-8 flex gap-8">
      {/* Left - Large torque/power chart */}
      <div className="flex-1 flex flex-col gap-6">
        <div
          className="flex-1 rounded-2xl p-8 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div
                className="p-3 rounded-xl border"
                style={{
                  backgroundColor: `rgba(${accentRgb}, 0.1)`,
                  borderColor: `rgba(${accentRgb}, 0.2)`,
                }}
              >
                <Activity className="w-5 h-5" style={{ color: accentColor }} />
              </div>
              <div>
                <h2 className="text-xl font-light text-white tracking-wide">Power & Torque Curves</h2>
                <p className="text-sm text-gray-500 font-light mt-1">{vehicle.engine.type}</p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: accentColor, boxShadow: `0 0 10px ${accentColor}` }}
                />
                <span className="text-sm text-gray-400 font-light">Torque (Nm)</span>
              </div>
              <div className="flex items-center gap-3">
                <div
                  className="w-3 h-3 rounded-full bg-orange-500"
                  style={{ boxShadow: '0 0 10px #ff6b00' }}
                />
                <span className="text-sm text-gray-400 font-light">Power (HP)</span>
              </div>
            </div>
          </div>

          <div className="h-[calc(100%-5rem)]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 20, right: 40, left: 20, bottom: 30 }}>
                <defs>
                  <linearGradient id={`torqueGrad-${vehicle.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={accentColor} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={accentColor} stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />

                <XAxis
                  dataKey="rpm"
                  tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11, fontFamily: 'monospace' }}
                  tickFormatter={(v) => `${v / 1000}k`}
                  axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
                  tickLine={{ stroke: 'rgba(255,255,255,0.08)' }}
                />

                <YAxis
                  yAxisId="torque"
                  tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11, fontFamily: 'monospace' }}
                  axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
                  tickLine={{ stroke: 'rgba(255,255,255,0.08)' }}
                  domain={[0, vehicle.engine.maxTorque * 1.1]}
                />

                <YAxis
                  yAxisId="hp"
                  orientation="right"
                  tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11, fontFamily: 'monospace' }}
                  axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
                  tickLine={{ stroke: 'rgba(255,255,255,0.08)' }}
                  domain={[0, vehicle.engine.maxHorsepower * 1.1]}
                />

                <Tooltip content={<CustomTooltip />} />

                <ReferenceLine
                  x={vehicle.engine.redline}
                  yAxisId="torque"
                  stroke="#ff3333"
                  strokeDasharray="5 5"
                  strokeWidth={1}
                />

                <ReferenceLine
                  x={state.rpm}
                  yAxisId="torque"
                  stroke={accentColor}
                  strokeWidth={2}
                  style={{ filter: `drop-shadow(0 0 8px ${accentColor})` }}
                />

                <Area
                  yAxisId="torque"
                  type="monotone"
                  dataKey="torque"
                  stroke={accentColor}
                  fill={`url(#torqueGrad-${vehicle.id})`}
                  strokeWidth={2}
                  style={{ filter: `drop-shadow(0 0 4px ${accentColor})` }}
                />

                <Line
                  yAxisId="hp"
                  type="monotone"
                  dataKey="hp"
                  stroke="#ff6b00"
                  strokeWidth={2}
                  dot={false}
                  style={{ filter: 'drop-shadow(0 0 4px #ff6b00)' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Throttle control */}
        <ThrottleSlider
          value={state.throttle}
          onChange={setThrottle}
          accentColor={accentColor}
        />
      </div>

      {/* Right - Engine details and vehicle-specific */}
      <div className="w-[400px] flex flex-col gap-6">
        {/* Current output */}
        <div
          className="rounded-2xl p-6 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <div className="text-xs text-gray-500 uppercase tracking-widest font-light mb-6">
            Current Output
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div
              className="text-center p-6 rounded-xl border"
              style={{
                backgroundColor: `rgba(${accentRgb}, 0.08)`,
                borderColor: `rgba(${accentRgb}, 0.15)`,
              }}
            >
              <div
                className="text-4xl font-mono font-light"
                style={{ color: accentColor, textShadow: `0 0 20px rgba(${accentRgb}, 0.4)` }}
              >
                {Math.round(state.torque)}
              </div>
              <div className="text-sm text-gray-500 font-light mt-2 tracking-wide">Nm Torque</div>
            </div>
            <div
              className="text-center p-6 rounded-xl border"
              style={{
                backgroundColor: 'rgba(255,107,0,0.08)',
                borderColor: 'rgba(255,107,0,0.15)',
              }}
            >
              <div
                className="text-4xl font-mono font-light text-orange-400"
                style={{ textShadow: '0 0 20px rgba(255,107,0,0.4)' }}
              >
                {Math.round(state.horsepower)}
              </div>
              <div className="text-sm text-gray-500 font-light mt-2 tracking-wide">Horsepower</div>
            </div>
          </div>
        </div>

        {/* Engine specs */}
        <div
          className="rounded-2xl p-6 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <div className="flex items-center gap-3 mb-6">
            <Flame className="w-4 h-4" style={{ color: accentColor, opacity: 0.7 }} />
            <span className="text-xs text-gray-500 uppercase tracking-widest font-light">
              Engine Specifications
            </span>
          </div>
          <div className="space-y-5">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500 font-light">Configuration</span>
              <span className="text-sm text-white font-light">{vehicle.engine.type}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500 font-light">Displacement</span>
              <span className="text-sm font-mono text-white">{vehicle.engine.displacement}L</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500 font-light">Peak Power</span>
              <span className="text-sm font-mono" style={{ color: accentColor }}>
                {vehicle.engine.maxHorsepower} <span className="text-xs text-gray-500">HP</span>
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500 font-light">Peak Torque</span>
              <span className="text-sm font-mono" style={{ color: accentColor }}>
                {vehicle.engine.maxTorque} <span className="text-xs text-gray-500">Nm</span>
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500 font-light">Redline</span>
              <span className="text-sm font-mono text-red-400">
                {vehicle.engine.redline.toLocaleString()} <span className="text-xs text-gray-500">RPM</span>
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500 font-light">Idle RPM</span>
              <span className="text-sm font-mono text-white">
                {vehicle.engine.idleRpm.toLocaleString()} <span className="text-xs text-gray-500">RPM</span>
              </span>
            </div>
          </div>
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
    </div>
  );
}
