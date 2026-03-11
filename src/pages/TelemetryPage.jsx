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
    <div
      className="rounded-2xl p-5 border h-full"
      style={{
        backgroundColor: 'rgba(255,255,255,0.02)',
        borderColor: 'rgba(255,255,255,0.06)',
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs text-gray-500 uppercase tracking-widest font-light">{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-lg font-mono font-light" style={{ color }}>
            {data.length > 0 ? data[data.length - 1]?.[dataKey]?.toFixed(0) : 0}
          </span>
          <span className="text-xs text-gray-500 font-light">{unit}</span>
        </div>
      </div>
      <div className="h-28">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
            <defs>
              <linearGradient id={`grad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.25} />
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
              style={{ filter: `drop-shadow(0 0 4px ${color})` }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function DataRow({ icon: Icon, label, value, unit, color }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-white/[0.04]">
      <div className="flex items-center gap-3">
        <Icon className="w-4 h-4" style={{ color: color || 'rgba(255,255,255,0.3)' }} />
        <span className="text-sm text-gray-500 font-light">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm font-mono font-light text-white">{value}</span>
        <span className="text-xs text-gray-600 font-light">{unit}</span>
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
    <div className="h-full p-8 flex gap-8">
      {/* Left - Live graphs */}
      <div className="flex-1 flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-5 flex-1">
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
        <div
          className="rounded-2xl p-6 border h-52"
          style={{
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <div className="flex items-center gap-4 mb-5">
            <div
              className="p-2.5 rounded-xl border"
              style={{
                backgroundColor: `rgba(${accentRgb}, 0.1)`,
                borderColor: `rgba(${accentRgb}, 0.2)`,
              }}
            >
              <TrendingUp className="w-4 h-4" style={{ color: accentColor }} />
            </div>
            <span className="text-sm font-light text-white tracking-wide">Performance History</span>
          </div>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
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
                  style={{ filter: `drop-shadow(0 0 4px ${accentColor})` }}
                />
                <Line
                  yAxisId="speed"
                  type="monotone"
                  dataKey="speed"
                  stroke="#22c55e"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                  style={{ filter: 'drop-shadow(0 0 4px #22c55e)' }}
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
      <div className="w-80 flex flex-col gap-6">
        {/* Big numbers */}
        <div
          className="rounded-2xl p-8 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <div className="grid grid-cols-2 gap-6">
            <div className="text-center">
              <div
                className="text-4xl font-mono font-light tabular-nums"
                style={{ color: accentColor, textShadow: `0 0 20px rgba(${accentRgb}, 0.4)` }}
              >
                {Math.round(state.rpm).toLocaleString()}
              </div>
              <div className="text-xs text-gray-500 font-light mt-2 tracking-wide">RPM</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-mono font-light tabular-nums text-green-400" style={{ textShadow: '0 0 20px rgba(34,197,94,0.4)' }}>
                {Math.round(state.speed)}
              </div>
              <div className="text-xs text-gray-500 font-light mt-2 tracking-wide">km/h</div>
            </div>
          </div>
        </div>

        {/* Power metrics */}
        <div
          className="rounded-2xl p-6 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <div className="flex items-center gap-3 mb-5">
            <Zap className="w-4 h-4" style={{ color: accentColor, opacity: 0.7 }} />
            <span className="text-xs text-gray-500 uppercase tracking-widest font-light">
              Power Output
            </span>
          </div>
          <div className="space-y-5">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-500 font-light">Horsepower</span>
                <span className="text-sm font-mono font-light text-orange-400">
                  {Math.round(state.horsepower)} HP
                </span>
              </div>
              <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-100"
                  style={{
                    width: `${(state.horsepower / vehicle.engine.maxHorsepower) * 100}%`,
                    backgroundColor: '#ff6b00',
                    boxShadow: '0 0 10px #ff6b00',
                  }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-500 font-light">Torque</span>
                <span className="text-sm font-mono font-light" style={{ color: accentColor }}>
                  {Math.round(state.torque)} Nm
                </span>
              </div>
              <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-100"
                  style={{
                    width: `${(state.torque / vehicle.engine.maxTorque) * 100}%`,
                    backgroundColor: accentColor,
                    boxShadow: `0 0 10px ${accentColor}`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Gear info */}
        <div
          className="rounded-2xl p-6 border"
          style={{
            backgroundColor: `rgba(${accentRgb}, 0.06)`,
            borderColor: `rgba(${accentRgb}, 0.15)`,
          }}
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-gray-500 font-light mb-2 tracking-wide">Current Gear</div>
              <div
                className="text-6xl font-mono font-light"
                style={{ color: accentColor, textShadow: `0 0 25px rgba(${accentRgb}, 0.4)` }}
              >
                {state.gear}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-500 font-light mb-2 tracking-wide">Ratio</div>
              <div className="text-3xl font-mono font-light text-white">
                {vehicle.transmission.ratios[state.gear - 1].toFixed(2)}
              </div>
            </div>
          </div>
        </div>

        {/* Traction */}
        <div
          className="rounded-2xl p-6 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs text-gray-500 uppercase tracking-widest font-light">Traction</span>
            <span
              className="text-sm font-mono font-light"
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
          <div className="h-2.5 bg-white/[0.06] rounded-full overflow-hidden">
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
                boxShadow: `0 0 10px ${state.traction < 75 ? '#ff3333' : state.traction < 90 ? '#ff6b00' : '#22c55e'}`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Right - All data feeds */}
      <div className="w-[340px] flex flex-col gap-6">
        {/* Engine data */}
        <div
          className="rounded-2xl p-6 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            <Gauge className="w-4 h-4" style={{ color: accentColor, opacity: 0.7 }} />
            <span className="text-xs text-gray-500 uppercase tracking-widest font-light">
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
        <div
          className="rounded-2xl p-6 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            <Radio className="w-4 h-4" style={{ color: accentColor, opacity: 0.7 }} />
            <span className="text-xs text-gray-500 uppercase tracking-widest font-light">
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
        <div
          className="flex-1 rounded-2xl p-6 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            <Thermometer className="w-4 h-4" style={{ color: accentColor, opacity: 0.7 }} />
            <span className="text-xs text-gray-500 uppercase tracking-widest font-light">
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
            <div className="mt-5 pt-5 border-t border-white/[0.06]">
              <div className="text-xs text-gray-500 font-light tracking-wide mb-3">Hybrid System</div>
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
            <div className="mt-5 pt-5 border-t border-white/[0.06]">
              <div className="text-xs text-gray-500 font-light tracking-wide mb-3">Turbo System</div>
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
