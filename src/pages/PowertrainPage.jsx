import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Area,
  ComposedChart,
} from 'recharts';
import { HybridDisplay } from '../components/HybridDisplay';
import { TurboDisplay } from '../components/TurboDisplay';
import { ThrottleSlider } from '../components/ThrottleSlider';
import { porsche918TorqueCurve } from '../vehicles/porsche918';
import { bmwM5TorqueCurve } from '../vehicles/bmwM5';
import { Flame, Zap, Gauge, Activity } from 'lucide-react';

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
        <div className="bg-[#1a1a24] border border-white/10 rounded-lg p-3 shadow-xl">
          <p className="text-xs text-gray-400 mb-2">{label?.toLocaleString()} RPM</p>
          <p className="text-sm" style={{ color: accentColor }}>
            Torque: <span className="font-bold">{payload[0]?.value} Nm</span>
          </p>
          <p className="text-sm text-orange-400">
            Power: <span className="font-bold">{payload[1]?.value} HP</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-full p-6 flex gap-6">
      {/* Left - Large torque/power chart */}
      <div className="flex-1 flex flex-col gap-4">
        <div className="flex-1 bg-[#12121a] rounded-xl p-6 border border-white/5">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div
                className="p-2 rounded-lg"
                style={{ backgroundColor: `rgba(${accentRgb}, 0.15)` }}
              >
                <Activity className="w-5 h-5" style={{ color: accentColor }} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Power & Torque Curves</h2>
                <p className="text-xs text-gray-500">{vehicle.engine.type}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: accentColor }} />
                <span className="text-xs text-gray-400">Torque (Nm)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-orange-500" />
                <span className="text-xs text-gray-400">Power (HP)</span>
              </div>
            </div>
          </div>

          <div className="h-[calc(100%-4rem)]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                <defs>
                  <linearGradient id={`torqueGrad-${vehicle.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={accentColor} stopOpacity={0.4} />
                    <stop offset="95%" stopColor={accentColor} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="hpGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff6b00" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#ff6b00" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />

                <XAxis
                  dataKey="rpm"
                  tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }}
                  tickFormatter={(v) => `${v / 1000}k`}
                  axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  label={{ value: 'RPM', position: 'bottom', fill: 'rgba(255,255,255,0.4)', fontSize: 12 }}
                />

                <YAxis
                  yAxisId="torque"
                  tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }}
                  axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  label={{ value: 'Torque (Nm)', angle: -90, position: 'insideLeft', fill: 'rgba(255,255,255,0.4)', fontSize: 12 }}
                  domain={[0, vehicle.engine.maxTorque * 1.1]}
                />

                <YAxis
                  yAxisId="hp"
                  orientation="right"
                  tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }}
                  axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  label={{ value: 'Power (HP)', angle: 90, position: 'insideRight', fill: 'rgba(255,255,255,0.4)', fontSize: 12 }}
                  domain={[0, vehicle.engine.maxHorsepower * 1.1]}
                />

                <Tooltip content={<CustomTooltip />} />

                <ReferenceLine
                  x={vehicle.engine.redline}
                  yAxisId="torque"
                  stroke="#ff3333"
                  strokeDasharray="5 5"
                  label={{ value: 'REDLINE', fill: '#ff3333', fontSize: 10 }}
                />

                <ReferenceLine
                  x={state.rpm}
                  yAxisId="torque"
                  stroke={accentColor}
                  strokeWidth={3}
                />

                <Area
                  yAxisId="torque"
                  type="monotone"
                  dataKey="torque"
                  stroke={accentColor}
                  fill={`url(#torqueGrad-${vehicle.id})`}
                  strokeWidth={3}
                />

                <Line
                  yAxisId="hp"
                  type="monotone"
                  dataKey="hp"
                  stroke="#ff6b00"
                  strokeWidth={3}
                  dot={false}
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
      <div className="w-96 flex flex-col gap-4">
        {/* Current output */}
        <div className="bg-[#12121a] rounded-xl p-4 border border-white/5">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-4">
            Current Output
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 rounded-lg" style={{ backgroundColor: `rgba(${accentRgb}, 0.1)` }}>
              <div className="text-3xl font-bold" style={{ color: accentColor }}>
                {Math.round(state.torque)}
              </div>
              <div className="text-xs text-gray-500 mt-1">Nm Torque</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-orange-500/10">
              <div className="text-3xl font-bold text-orange-400">
                {Math.round(state.horsepower)}
              </div>
              <div className="text-xs text-gray-500 mt-1">Horsepower</div>
            </div>
          </div>
        </div>

        {/* Engine specs */}
        <div className="bg-[#12121a] rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-2 mb-4">
            <Flame className="w-4 h-4" style={{ color: accentColor }} />
            <span className="text-xs text-gray-400 uppercase tracking-wider">
              Engine Specifications
            </span>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Configuration</span>
              <span className="text-sm text-white">{vehicle.engine.type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Displacement</span>
              <span className="text-sm text-white">{vehicle.engine.displacement}L</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Peak Power</span>
              <span className="text-sm font-medium" style={{ color: accentColor }}>
                {vehicle.engine.maxHorsepower} HP
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Peak Torque</span>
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
              <span className="text-sm text-gray-500">Idle RPM</span>
              <span className="text-sm text-white">
                {vehicle.engine.idleRpm.toLocaleString()} RPM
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
