import { useState, useEffect, useRef, memo, useCallback } from 'react';
import {
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  AreaChart,
  Area,
  ComposedChart,
} from 'recharts';
import { ThrottleSlider } from '../components/ThrottleSlider';
import { SectionHeader } from '../components/SectionHeader';
import {
  Activity,
  Gauge,
  Zap,
  TrendingUp,
  Clock,
  Radio,
  Timer,
  Flag,
} from 'lucide-react';

const LiveMiniGraph = memo(function LiveMiniGraph({ data, dataKey, color, label, unit, maxValue, currentValue, id }) {
  const gradientId = `telem-miniGrad-${id || dataKey}`;
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] text-gray-500 uppercase tracking-widest font-light">{label}</span>
        <div className="flex items-center gap-1">
          <span
            className="text-lg font-mono font-light"
            style={{ color, textShadow: `0 0 10px ${color}` }}
          >
            {currentValue?.toFixed(0) || 0}
          </span>
          <span className="text-[10px] text-gray-600">{unit}</span>
        </div>
      </div>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <YAxis domain={[0, maxValue]} hide />
            <Area
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              fill={`url(#${gradientId})`}
              strokeWidth={2}
              isAnimationActive={false}
              style={{ filter: `drop-shadow(0 0 6px ${color})` }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
});

const LapTimer = memo(function LapTimer({ isRunning, accentColor, accentRgb }) {
  const [time, setTime] = useState(0);
  const [laps, setLaps] = useState([]);
  const [bestLap, setBestLap] = useState(null);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setTime((prev) => prev + 100);
    }, 100);

    return () => clearInterval(interval);
  }, [isRunning]);

  const formatTime = (ms) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const milliseconds = Math.floor((ms % 1000) / 10);
    return `${minutes}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
  };

  const handleLap = () => {
    const lapTime = time;
    setLaps((prev) => [...prev.slice(-4), lapTime]);
    if (!bestLap || lapTime < bestLap) {
      setBestLap(lapTime);
    }
    setTime(0);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Timer className="w-4 h-4" style={{ color: accentColor, opacity: 0.7 }} />
          <span className="text-xs text-gray-500 uppercase tracking-widest font-light">Lap Timer</span>
        </div>
        <button
          onClick={handleLap}
          className="px-3 py-1 rounded-lg text-xs font-light transition-all"
          style={{
            backgroundColor: `rgba(${accentRgb}, 0.15)`,
            color: accentColor,
            border: `1px solid rgba(${accentRgb}, 0.3)`,
          }}
        >
          LAP
        </button>
      </div>

      <div
        className="text-4xl font-mono font-light text-center py-3"
        style={{ color: accentColor, textShadow: `0 0 30px rgba(${accentRgb}, 0.5)` }}
      >
        {formatTime(time)}
      </div>

      {bestLap && (
        <div className="flex items-center justify-center gap-2 py-2 mb-2">
          <Flag className="w-3 h-3 text-green-400" />
          <span className="text-xs text-gray-500">Best:</span>
          <span className="text-sm font-mono text-green-400">{formatTime(bestLap)}</span>
        </div>
      )}

      <div className="flex-1 overflow-auto space-y-1">
        {laps.slice().reverse().map((lap, i) => (
          <div
            key={i}
            className="flex items-center justify-between px-2 py-1 rounded-lg"
            style={{ backgroundColor: 'rgba(255,255,255,0.02)' }}
          >
            <span className="text-xs text-gray-600">Lap {laps.length - i}</span>
            <span
              className="text-sm font-mono"
              style={{ color: lap === bestLap ? '#22c55e' : 'rgba(255,255,255,0.6)' }}
            >
              {formatTime(lap)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
});

const DataFeed = memo(function DataFeed({ icon: Icon, label, value, unit, color, large = false }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-white/[0.04] last:border-0">
      <div className="flex items-center gap-2">
        <Icon className="w-3.5 h-3.5" style={{ color: color || 'rgba(255,255,255,0.3)' }} />
        <span className="text-xs text-gray-500 font-light">{label}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <span
          className={`font-mono font-light ${large ? 'text-lg' : 'text-sm'}`}
          style={{ color: color || 'white', textShadow: color ? `0 0 8px ${color}` : 'none' }}
        >
          {value}
        </span>
        <span className="text-[10px] text-gray-600">{unit}</span>
      </div>
    </div>
  );
});

export const TelemetryPage = memo(function TelemetryPage({ vehicle, simulation, accentColor, accentRgb }) {
  const { state, setThrottle } = simulation;
  const [history, setHistory] = useState([]);
  const [isVisible, setIsVisible] = useState(false);
  const stateRef = useRef(state);
  const maxHistoryLength = 80;

  // Keep ref in sync — no stale closures (#25)
  stateRef.current = state;

  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Single stable interval — reads from ref, never recreated (#25)
  useEffect(() => {
    const interval = setInterval(() => {
      const s = stateRef.current;
      setHistory((prev) => {
        const newEntry = {
          time: Date.now(),
          rpm: s.rpm,
          speed: s.speed,
          torque: s.torque,
          hp: s.horsepower,
          throttle: s.throttle,
          traction: s.traction,
          // Normalized to percentage of max for visual comparison (#24)
          rpmPct: (s.rpm / vehicle.engine.redline) * 100,
          speedPct: (s.speed / vehicle.maxSpeed) * 100,
          torquePct: (s.torque / vehicle.engine.maxTorque) * 100,
        };
        if (prev.length >= maxHistoryLength) {
          const next = prev.slice(1);
          next.push(newEntry);
          return next;
        }
        return [...prev, newEntry];
      });
    }, 80);

    return () => clearInterval(interval);
  }, [vehicle.engine.redline, vehicle.maxSpeed, vehicle.engine.maxTorque]);

  const powerToWeight = (state.horsepower / vehicle.weight * 1000).toFixed(1);
  const engineLoad = ((state.rpm / vehicle.engine.redline) * 100).toFixed(0);

  return (
    <div className="h-full overflow-hidden flex flex-col p-6 gap-4">
      {/* Top row - Hero metrics and mini graphs */}
      <div className="flex gap-4 h-[220px]">
        <div
          className={`flex-[3] rounded-2xl border p-6 flex items-center justify-center transition-all duration-700 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
          style={{
            backgroundColor: `rgba(${accentRgb}, 0.04)`,
            borderColor: `rgba(${accentRgb}, 0.15)`,
            transitionDelay: '0ms',
          }}
        >
          <div className="flex items-center gap-16">
            <div className="text-center">
              <div
                className="text-7xl font-mono font-light tabular-nums leading-none"
                style={{ color: accentColor, textShadow: `0 0 40px rgba(${accentRgb}, 0.5)` }}
              >
                {Math.round(state.rpm).toLocaleString()}
              </div>
              <div className="text-xs text-gray-500 font-light mt-3 tracking-widest uppercase">RPM</div>
            </div>

            <div className="w-px h-24" style={{ backgroundColor: `rgba(${accentRgb}, 0.2)` }} />

            <div className="text-center">
              <div
                className="text-7xl font-mono font-light tabular-nums leading-none text-green-400"
                style={{ textShadow: '0 0 40px rgba(34,197,94,0.5)' }}
              >
                {Math.round(state.speed)}
              </div>
              <div className="text-xs text-gray-500 font-light mt-3 tracking-widest uppercase">km/h</div>
            </div>

            <div className="w-px h-24" style={{ backgroundColor: `rgba(${accentRgb}, 0.2)` }} />

            <div className="text-center">
              <div
                className="text-7xl font-mono font-light leading-none"
                style={{ color: '#ff6b00', textShadow: '0 0 40px rgba(255,107,0,0.5)' }}
              >
                {state.gear}
              </div>
              <div className="text-xs text-gray-500 font-light mt-3 tracking-widest uppercase">Gear</div>
            </div>
          </div>
        </div>

        <div
          className={`flex-[2] grid grid-cols-2 gap-3 transition-all duration-700 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
          style={{ transitionDelay: '100ms' }}
        >
          {[
            { key: 'torque', id: 'telem-torque', color: '#ff3366', label: 'Torque', unit: 'Nm', max: vehicle.engine.maxTorque * 1.1, val: state.torque },
            { key: 'hp', id: 'telem-hp', color: '#a855f7', label: 'Power', unit: 'HP', max: vehicle.engine.maxHorsepower * 1.1, val: state.horsepower },
            { key: 'throttle', id: 'telem-throttle', color: '#22c55e', label: 'Throttle', unit: '%', max: 100, val: state.throttle },
            { key: 'traction', id: 'telem-traction', color: state.traction < 85 ? '#ff6b00' : accentColor, label: 'Traction', unit: '%', max: 100, val: state.traction },
          ].map(item => (
            <div
              key={item.key}
              className="rounded-xl border p-3"
              style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.08)' }}
            >
              <LiveMiniGraph
                data={history}
                dataKey={item.key}
                color={item.color}
                label={item.label}
                unit={item.unit}
                maxValue={item.max}
                currentValue={item.val}
                id={item.id}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Performance History — normalized to % of max (#24) */}
      <div
        className={`h-[200px] rounded-2xl border p-5 transition-all duration-700 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
        style={{
          backgroundColor: 'rgba(255,255,255,0.03)',
          borderColor: 'rgba(255,255,255,0.08)',
          transitionDelay: '200ms',
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <SectionHeader title="Performance History" icon={TrendingUp} accentColor={accentColor} />
          <div className="flex items-center gap-6 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-0.5 rounded-full" style={{ backgroundColor: accentColor }} />
              <span className="text-gray-500">RPM %</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-0.5 rounded-full bg-green-400" />
              <span className="text-gray-500">Speed %</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-0.5 rounded-full" style={{ backgroundColor: '#ff3366' }} />
              <span className="text-gray-500">Torque %</span>
            </div>
          </div>
        </div>
        <div className="h-[calc(100%-40px)]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={history} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
              <defs>
                <linearGradient id={`telem-rpmHistGrad-${vehicle.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={accentColor} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={accentColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis hide />
              {/* Single shared 0-100% axis (#24) */}
              <YAxis domain={[0, 100]} hide />
              <Area
                type="monotone"
                dataKey="rpmPct"
                stroke={accentColor}
                fill={`url(#telem-rpmHistGrad-${vehicle.id})`}
                strokeWidth={2}
                isAnimationActive={false}
                style={{ filter: `drop-shadow(0 0 4px ${accentColor})` }}
              />
              <Line
                type="monotone"
                dataKey="speedPct"
                stroke="#22c55e"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
                style={{ filter: 'drop-shadow(0 0 4px #22c55e)' }}
              />
              <Line
                type="monotone"
                dataKey="torquePct"
                stroke="#ff3366"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
                style={{ filter: 'drop-shadow(0 0 4px #ff3366)' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom row - Data feeds and lap timer */}
      <div className="flex-1 flex gap-4">
        <div
          className={`flex-1 rounded-2xl border p-5 transition-all duration-700 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
          style={{
            backgroundColor: 'rgba(255,255,255,0.03)',
            borderColor: 'rgba(255,255,255,0.08)',
            transitionDelay: '300ms',
          }}
        >
          <SectionHeader title="Engine Data" icon={Gauge} accentColor={accentColor} />
          <div className="space-y-0">
            <DataFeed icon={Activity} label="Engine RPM" value={Math.round(state.rpm).toLocaleString()} unit="RPM" color={accentColor} large />
            <DataFeed icon={Zap} label="Power Output" value={Math.round(state.horsepower)} unit="HP" color="#ff6b00" />
            <DataFeed icon={Gauge} label="Torque Output" value={Math.round(state.torque)} unit="Nm" color={accentColor} />
            <DataFeed icon={TrendingUp} label="Engine Load" value={engineLoad} unit="%" />
            <DataFeed icon={Radio} label="Throttle Position" value={state.throttle} unit="%" color="#22c55e" />
          </div>
        </div>

        <div
          className={`flex-1 rounded-2xl border p-5 transition-all duration-700 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
          style={{
            backgroundColor: 'rgba(255,255,255,0.03)',
            borderColor: 'rgba(255,255,255,0.08)',
            transitionDelay: '350ms',
          }}
        >
          <SectionHeader title="Vehicle Data" icon={Radio} accentColor={accentColor} />
          <div className="space-y-0">
            <DataFeed icon={Gauge} label="Speed" value={Math.round(state.speed)} unit="km/h" color="#22c55e" large />
            <DataFeed icon={Activity} label="Current Gear" value={state.gear} unit={`/ ${vehicle.transmission.gears}`} />
            <DataFeed icon={Clock} label="Gear Ratio" value={vehicle.transmission.ratios[state.gear - 1].toFixed(2)} unit=":1" />
            <DataFeed icon={TrendingUp} label="Traction" value={state.traction.toFixed(1)} unit="%" color={state.traction < 85 ? '#ff6b00' : '#22c55e'} />
            <DataFeed icon={Zap} label="Power/Weight" value={powerToWeight} unit="HP/t" color="#a855f7" />
          </div>
        </div>

        <div
          className={`flex-1 rounded-2xl border p-5 transition-all duration-700 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
          style={{
            backgroundColor: 'rgba(255,255,255,0.03)',
            borderColor: 'rgba(255,255,255,0.08)',
            transitionDelay: '400ms',
          }}
        >
          {vehicle.id === 'porsche918' ? (
            <>
              <SectionHeader title="Hybrid System" icon={Zap} accentColor={accentColor} />
              <div className="space-y-0">
                <DataFeed icon={Zap} label="Battery Charge" value={state.batteryCharge.toFixed(0)} unit="%" color="#00f5ff" large />
                <DataFeed icon={Activity} label="Electric Power" value={Math.round(state.electricPower)} unit="kW" color="#00f5ff" />
                <DataFeed icon={TrendingUp} label="Regen Active" value={state.throttle < 10 ? 'Yes' : 'No'} unit="" color={state.throttle < 10 ? '#22c55e' : '#666'} />
                <DataFeed icon={Gauge} label="Total System Power" value={Math.round(state.horsepower + state.electricPower * 1.34)} unit="HP" />
                <DataFeed icon={Radio} label="Drive Mode" value={state.hybridMode === 'hybrid' ? 'Hybrid' : state.hybridMode === 'electric' ? 'E-Power' : 'Sport'} unit="" />
              </div>
            </>
          ) : (
            <>
              <SectionHeader title="Turbo System" icon={Gauge} accentColor={accentColor} />
              <div className="space-y-0">
                <DataFeed icon={Gauge} label="Boost Pressure" value={state.boostPsi.toFixed(1)} unit="PSI" color="#ff6b00" large />
                <DataFeed icon={TrendingUp} label="Boost %" value={((state.boostPsi / vehicle.engine.maxBoostPsi) * 100).toFixed(0)} unit="%" color="#ff6b00" />
                <DataFeed icon={Activity} label="Turbo Spool" value={state.rpm > 2500 ? 'Full' : 'Building'} unit="" color={state.rpm > 2500 ? '#22c55e' : '#ff6b00'} />
                <DataFeed icon={Zap} label="Wastegate" value={state.boostPsi > 15 ? 'Open' : 'Closed'} unit="" />
                <DataFeed icon={Radio} label="Max Boost" value={vehicle.engine.maxBoostPsi} unit="PSI" />
              </div>
            </>
          )}
        </div>

        <div
          className={`w-[200px] rounded-2xl border p-5 transition-all duration-700 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
          style={{
            backgroundColor: `rgba(${accentRgb}, 0.04)`,
            borderColor: `rgba(${accentRgb}, 0.15)`,
            transitionDelay: '450ms',
          }}
        >
          <LapTimer
            isRunning={state.speed > 1}
            accentColor={accentColor}
            accentRgb={accentRgb}
          />
        </div>
      </div>

      <div
        className={`transition-all duration-700 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
        style={{ transitionDelay: '500ms' }}
      >
        <ThrottleSlider
          value={state.throttle}
          onChange={setThrottle}
          accentColor={accentColor}
        />
      </div>
    </div>
  );
});
