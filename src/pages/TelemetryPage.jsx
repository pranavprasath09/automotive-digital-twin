import { useState, useEffect, useRef } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import { ThrottleSlider } from '../components/ThrottleSlider';
import {
  Activity,
  Gauge,
  Zap,
  TrendingUp,
  Thermometer,
  Clock,
  Radio,
} from 'lucide-react';

function LiveGraph({ data, dataKey, color, label, unit, maxValue }) {
  return (
    <div className="bg-[#12121a] rounded-xl p-4 border border-white/5 h-full">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-gray-400 uppercase tracking-wider">{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold" style={{ color }}>
            {data.length > 0 ? data[data.length - 1]?.[dataKey]?.toFixed(0) : 0}
          </span>
          <span className="text-xs text-gray-500">{unit}</span>
        </div>
      </div>
      <div className="h-24">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
            <defs>
              <linearGradient id={`grad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <YAxis domain={[0, maxValue]} hide />
            <Area
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              fill={`url(#grad-${dataKey})`}
              strokeWidth={2}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function DataRow({ icon: Icon, label, value, unit, color }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-white/5">
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4" style={{ color: color || 'rgba(255,255,255,0.4)' }} />
        <span className="text-sm text-gray-400">{label}</span>
      </div>
      <div className="flex items-center gap-1">
        <span className="text-sm font-mono text-white">{value}</span>
        <span className="text-xs text-gray-500">{unit}</span>
      </div>
    </div>
  );
}

export function TelemetryPage({ vehicle, simulation, accentColor, accentRgb }) {
  const { state, setThrottle } = simulation;
  const [history, setHistory] = useState([]);
  const maxHistoryLength = 60;

  // Update history
  useEffect(() => {
    const interval = setInterval(() => {
      setHistory((prev) => {
        const newEntry = {
          time: Date.now(),
          rpm: state.rpm,
          speed: state.speed,
          torque: state.torque,
          hp: state.horsepower,
          throttle: state.throttle,
          traction: state.traction,
        };
        return [...prev.slice(-maxHistoryLength + 1), newEntry];
      });
    }, 100);

    return () => clearInterval(interval);
  }, [state]);

  // Calculate additional metrics
  const powerToWeight = (state.horsepower / vehicle.weight * 1000).toFixed(2);
  const torqueToWeight = (state.torque / vehicle.weight * 1000).toFixed(2);
  const acceleration = ((state.throttle / 100) * 9.81).toFixed(2);

  return (
    <div className="h-full p-6 flex gap-6">
      {/* Left - Live graphs */}
      <div className="flex-1 flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4 flex-1">
          <LiveGraph
            data={history}
            dataKey="rpm"
            color={accentColor}
            label="Engine RPM"
            unit="RPM"
            maxValue={vehicle.engine.redline * 1.1}
          />
          <LiveGraph
            data={history}
            dataKey="speed"
            color="#22c55e"
            label="Vehicle Speed"
            unit="km/h"
            maxValue={350}
          />
          <LiveGraph
            data={history}
            dataKey="torque"
            color="#ff6b00"
            label="Torque Output"
            unit="Nm"
            maxValue={vehicle.engine.maxTorque * 1.1}
          />
          <LiveGraph
            data={history}
            dataKey="hp"
            color="#a855f7"
            label="Power Output"
            unit="HP"
            maxValue={vehicle.engine.maxHorsepower * 1.1}
          />
        </div>

        {/* Combined performance chart */}
        <div className="bg-[#12121a] rounded-xl p-4 border border-white/5 h-48">
          <div className="flex items-center gap-3 mb-4">
            <div
              className="p-2 rounded-lg"
              style={{ backgroundColor: `rgba(${accentRgb}, 0.15)` }}
            >
              <TrendingUp className="w-4 h-4" style={{ color: accentColor }} />
            </div>
            <span className="text-sm font-medium text-white">Performance History</span>
          </div>
          <div className="h-28">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis hide />
                <YAxis yAxisId="rpm" domain={[0, vehicle.engine.redline]} hide />
                <YAxis yAxisId="speed" domain={[0, 350]} hide />
                <Line
                  yAxisId="rpm"
                  type="monotone"
                  dataKey="rpm"
                  stroke={accentColor}
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  yAxisId="speed"
                  type="monotone"
                  dataKey="speed"
                  stroke="#22c55e"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <ThrottleSlider
          value={state.throttle}
          onChange={setThrottle}
          accentColor={accentColor}
        />
      </div>

      {/* Center - Primary metrics */}
      <div className="w-72 flex flex-col gap-4">
        {/* Big numbers */}
        <div className="bg-[#12121a] rounded-xl p-6 border border-white/5">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div
                className="text-4xl font-bold tabular-nums"
                style={{ color: accentColor }}
              >
                {Math.round(state.rpm).toLocaleString()}
              </div>
              <div className="text-xs text-gray-500 mt-1">RPM</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold tabular-nums text-green-400">
                {Math.round(state.speed)}
              </div>
              <div className="text-xs text-gray-500 mt-1">km/h</div>
            </div>
          </div>
        </div>

        {/* Power metrics */}
        <div className="bg-[#12121a] rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-4 h-4" style={{ color: accentColor }} />
            <span className="text-xs text-gray-400 uppercase tracking-wider">
              Power Output
            </span>
          </div>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm text-gray-500">Horsepower</span>
                <span className="text-sm font-mono text-orange-400">
                  {Math.round(state.horsepower)} HP
                </span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-100"
                  style={{
                    width: `${(state.horsepower / vehicle.engine.maxHorsepower) * 100}%`,
                    backgroundColor: '#ff6b00',
                  }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm text-gray-500">Torque</span>
                <span className="text-sm font-mono" style={{ color: accentColor }}>
                  {Math.round(state.torque)} Nm
                </span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-100"
                  style={{
                    width: `${(state.torque / vehicle.engine.maxTorque) * 100}%`,
                    backgroundColor: accentColor,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Gear info */}
        <div className="bg-[#12121a] rounded-xl p-4 border border-white/5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-gray-500 mb-1">Current Gear</div>
              <div className="text-5xl font-bold" style={{ color: accentColor }}>
                {state.gear}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-500 mb-1">Ratio</div>
              <div className="text-2xl font-mono text-white">
                {vehicle.transmission.ratios[state.gear - 1].toFixed(2)}
              </div>
            </div>
          </div>
        </div>

        {/* Traction */}
        <div className="bg-[#12121a] rounded-xl p-4 border border-white/5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-gray-400 uppercase tracking-wider">Traction</span>
            <span
              className="text-sm font-bold"
              style={{
                color:
                  state.traction < 75
                    ? '#ff3333'
                    : state.traction < 90
                    ? '#ff6b00'
                    : '#22c55e',
              }}
            >
              {state.traction.toFixed(1)}%
            </span>
          </div>
          <div className="h-3 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-150"
              style={{
                width: `${state.traction}%`,
                backgroundColor:
                  state.traction < 75
                    ? '#ff3333'
                    : state.traction < 90
                    ? '#ff6b00'
                    : '#22c55e',
              }}
            />
          </div>
        </div>
      </div>

      {/* Right - All data feeds */}
      <div className="w-80 flex flex-col gap-4">
        {/* Engine data */}
        <div className="bg-[#12121a] rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-2 mb-3">
            <Gauge className="w-4 h-4" style={{ color: accentColor }} />
            <span className="text-xs text-gray-400 uppercase tracking-wider">
              Engine Data
            </span>
          </div>
          <div className="space-y-0">
            <DataRow
              icon={Activity}
              label="Engine RPM"
              value={Math.round(state.rpm).toLocaleString()}
              unit="RPM"
              color={accentColor}
            />
            <DataRow
              icon={Zap}
              label="Throttle Position"
              value={state.throttle}
              unit="%"
            />
            <DataRow
              icon={TrendingUp}
              label="Power Output"
              value={Math.round(state.horsepower)}
              unit="HP"
              color="#ff6b00"
            />
            <DataRow
              icon={Gauge}
              label="Torque Output"
              value={Math.round(state.torque)}
              unit="Nm"
              color={accentColor}
            />
          </div>
        </div>

        {/* Vehicle data */}
        <div className="bg-[#12121a] rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-2 mb-3">
            <Radio className="w-4 h-4" style={{ color: accentColor }} />
            <span className="text-xs text-gray-400 uppercase tracking-wider">
              Vehicle Data
            </span>
          </div>
          <div className="space-y-0">
            <DataRow icon={Gauge} label="Speed" value={Math.round(state.speed)} unit="km/h" color="#22c55e" />
            <DataRow icon={Activity} label="Gear" value={state.gear} unit={`of ${vehicle.transmission.gears}`} />
            <DataRow icon={TrendingUp} label="Traction" value={state.traction.toFixed(1)} unit="%" />
            <DataRow icon={Clock} label="Gear Ratio" value={vehicle.transmission.ratios[state.gear - 1].toFixed(2)} unit=":1" />
          </div>
        </div>

        {/* Calculated metrics */}
        <div className="flex-1 bg-[#12121a] rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-2 mb-3">
            <Thermometer className="w-4 h-4" style={{ color: accentColor }} />
            <span className="text-xs text-gray-400 uppercase tracking-wider">
              Performance Metrics
            </span>
          </div>
          <div className="space-y-0">
            <DataRow
              icon={Zap}
              label="Power/Weight"
              value={powerToWeight}
              unit="HP/t"
              color="#a855f7"
            />
            <DataRow
              icon={Gauge}
              label="Torque/Weight"
              value={torqueToWeight}
              unit="Nm/t"
            />
            <DataRow
              icon={TrendingUp}
              label="Est. Acceleration"
              value={acceleration}
              unit="m/s²"
            />
            <DataRow
              icon={Activity}
              label="Engine Load"
              value={((state.rpm / vehicle.engine.redline) * 100).toFixed(0)}
              unit="%"
            />
          </div>

          {/* Vehicle-specific */}
          {vehicle.id === 'porsche918' && (
            <div className="mt-4 pt-4 border-t border-white/5">
              <div className="text-xs text-gray-500 mb-2">Hybrid System</div>
              <DataRow
                icon={Zap}
                label="Battery"
                value={state.batteryCharge.toFixed(0)}
                unit="%"
                color="#00f5ff"
              />
              <DataRow
                icon={Activity}
                label="Electric Power"
                value={Math.round(state.electricPower)}
                unit="kW"
              />
            </div>
          )}

          {vehicle.id === 'bmwM5' && (
            <div className="mt-4 pt-4 border-t border-white/5">
              <div className="text-xs text-gray-500 mb-2">Turbo System</div>
              <DataRow
                icon={Gauge}
                label="Boost Pressure"
                value={state.boostPsi.toFixed(1)}
                unit="PSI"
                color="#ff6b00"
              />
              <DataRow
                icon={TrendingUp}
                label="Boost %"
                value={((state.boostPsi / vehicle.engine.maxBoostPsi) * 100).toFixed(0)}
                unit="%"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
