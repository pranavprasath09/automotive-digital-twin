import { useEffect, useRef, useState, useMemo, memo } from 'react';
import { ThrottleSlider } from '../components/ThrottleSlider';
import { Activity, Gauge, Zap, Cpu } from 'lucide-react';
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  YAxis,
} from 'recharts';

// Section header with colored left border
function SectionHeader({ title, icon: Icon, accentColor, accentRgb }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div
        className="w-1 h-6 rounded-full"
        style={{ backgroundColor: accentColor, boxShadow: `0 0 10px ${accentColor}` }}
      />
      <Icon className="w-4 h-4" style={{ color: accentColor, opacity: 0.7 }} />
      <span className="text-xs text-gray-500 uppercase tracking-widest font-light">{title}</span>
    </div>
  );
}

// Static gauge face - renders once, never re-renders
const TachometerFace = memo(function TachometerFace({ redline, accentColor }) {
  // Arc configuration: 7 o'clock to 5 o'clock (270 degrees)
  const startAngle = 135;
  const endAngle = 405;
  const totalAngle = endAngle - startAngle;
  const rpmRange = redline + 500;

  // Convert angle to SVG coordinates
  const polarToCartesian = (angle, radius) => {
    const rad = (angle - 90) * (Math.PI / 180);
    return {
      x: 100 + radius * Math.cos(rad),
      y: 100 + radius * Math.sin(rad),
    };
  };

  // Create arc path
  const createArc = (startAng, endAng, radius) => {
    const start = polarToCartesian(startAng, radius);
    const end = polarToCartesian(endAng, radius);
    const largeArc = endAng - startAng > 180 ? 1 : 0;
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`;
  };

  // Zone angles
  const cyanEndAngle = startAngle + (0.6 * redline / rpmRange) * totalAngle;
  const yellowEndAngle = startAngle + (0.85 * redline / rpmRange) * totalAngle;

  // Generate ticks for 1k intervals (skip 0, show 1-9)
  const ticks = useMemo(() => {
    const result = [];
    for (let i = 1000; i <= rpmRange; i += 1000) {
      const angle = startAngle + (i / rpmRange) * totalAngle;
      const isRedzone = i >= redline;

      const innerPoint = polarToCartesian(angle, 72);
      const outerPoint = polarToCartesian(angle, 84);
      const textPoint = polarToCartesian(angle, 58);

      result.push({
        rpm: i,
        x1: innerPoint.x,
        y1: innerPoint.y,
        x2: outerPoint.x,
        y2: outerPoint.y,
        textX: textPoint.x,
        textY: textPoint.y,
        label: (i / 1000).toString(),
        isRedzone,
      });
    }
    return result;
  }, [redline, rpmRange, startAngle, totalAngle]);

  return (
    <g>
      {/* Background arc track */}
      <path
        d={createArc(startAngle, endAngle, 85)}
        fill="none"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="8"
        strokeLinecap="round"
      />

      {/* Cyan zone (0-60%) */}
      <path
        d={createArc(startAngle, cyanEndAngle, 85)}
        fill="none"
        stroke="#00f5ff"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Yellow zone (60-85%) */}
      <path
        d={createArc(cyanEndAngle, yellowEndAngle, 85)}
        fill="none"
        stroke="#ffcc00"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Red zone (85-100%) */}
      <path
        d={createArc(yellowEndAngle, endAngle, 85)}
        fill="none"
        stroke="#ff3333"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Static tick marks and numbers */}
      {ticks.map((tick) => (
        <g key={tick.rpm}>
          <line
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
            stroke={tick.isRedzone ? '#ff3333' : 'rgba(255,255,255,0.8)'}
            strokeWidth="2"
          />
          <text
            x={tick.textX}
            y={tick.textY}
            fill={tick.isRedzone ? '#ff3333' : 'rgba(255,255,255,0.9)'}
            fontSize="12"
            fontFamily="monospace"
            fontWeight="600"
            textAnchor="middle"
            dominantBaseline="middle"
          >
            {tick.label}
          </text>
        </g>
      ))}

      {/* Center pivot base */}
      <circle cx="100" cy="100" r="10" fill="#1a1a24" />
      <circle cx="100" cy="100" r="6" fill={accentColor} />
    </g>
  );
});

// Animated needle only - updates via requestAnimationFrame
function TachometerNeedle({ rpm, redline, accentColor }) {
  const needleRef = useRef(null);
  const animatedRpmRef = useRef(rpm);
  const animationRef = useRef(null);

  const startAngle = 135;
  const totalAngle = 270;
  const rpmRange = redline + 500;

  useEffect(() => {
    const animate = () => {
      const diff = rpm - animatedRpmRef.current;
      animatedRpmRef.current += diff * 0.1;

      const currentAngle = startAngle + (animatedRpmRef.current / rpmRange) * totalAngle;

      if (needleRef.current) {
        needleRef.current.setAttribute('transform', `rotate(${currentAngle}, 100, 100)`);
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationRef.current);
  }, [rpm, rpmRange]);

  const isRedzone = rpm >= redline * 0.9;
  const needleColor = isRedzone ? '#ff3333' : '#ffffff';

  return (
    <g ref={needleRef} transform={`rotate(${startAngle}, 100, 100)`}>
      {/* Simple clean needle line */}
      <line
        x1="100"
        y1="100"
        x2="100"
        y2="22"
        stroke={needleColor}
        strokeWidth="3"
        strokeLinecap="round"
        style={{ filter: `drop-shadow(0 0 4px ${needleColor})` }}
      />
    </g>
  );
}

// RPM Display - separate component for the digital readout
function TachometerDisplay({ rpm, redline, accentColor }) {
  const [displayRpm, setDisplayRpm] = useState(rpm);
  const animationRef = useRef(null);
  const targetRef = useRef(rpm);

  useEffect(() => {
    targetRef.current = rpm;

    const animate = () => {
      setDisplayRpm(prev => {
        const diff = targetRef.current - prev;
        return prev + diff * 0.1;
      });
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationRef.current);
  }, [rpm]);

  return (
    <g>
      <text
        x="100"
        y="140"
        fill="#ffffff"
        fontSize="24"
        fontFamily="monospace"
        fontWeight="bold"
        textAnchor="middle"
        dominantBaseline="middle"
        style={{ filter: `drop-shadow(0 0 8px ${accentColor})` }}
      >
        {Math.round(displayRpm).toLocaleString()}
      </text>
      <text
        x="100"
        y="156"
        fill="rgba(255,255,255,0.5)"
        fontSize="9"
        fontFamily="system-ui"
        textAnchor="middle"
        dominantBaseline="middle"
      >
        RPM
      </text>
      <text
        x="100"
        y="175"
        fill="#ff3333"
        fontSize="8"
        fontFamily="monospace"
        textAnchor="middle"
        dominantBaseline="middle"
      >
        REDLINE {redline.toLocaleString()}
      </text>
    </g>
  );
}

// Main Tachometer - combines static face, animated needle, and display
function Tachometer({ rpm, redline, idleRpm, accentColor, accentRgb }) {
  return (
    <div className="w-full h-full flex items-center justify-center p-4">
      <div style={{ width: '280px', height: '280px' }}>
        <svg
          viewBox="0 0 200 200"
          width="100%"
          height="100%"
          style={{ display: 'block' }}
        >
          {/* Static gauge face - renders once */}
          <TachometerFace redline={redline} accentColor={accentColor} />

          {/* Animated needle - updates via RAF */}
          <TachometerNeedle rpm={rpm} redline={redline} accentColor={accentColor} />

          {/* Digital RPM display */}
          <TachometerDisplay rpm={rpm} redline={redline} accentColor={accentColor} />
        </svg>
      </div>
    </div>
  );
}

// Circular gauge for torque/power
function CircularGauge({ value, maxValue, label, unit, accentColor, accentRgb, icon: Icon }) {
  const percentage = Math.min(100, (value / maxValue) * 100);
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div
      className="rounded-2xl p-6 border flex flex-col items-center justify-center"
      style={{
        backgroundColor: 'rgba(255,255,255,0.03)',
        borderColor: 'rgba(255,255,255,0.08)',
      }}
    >
      <div className="relative w-32 h-32">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="8"
          />
          {/* Progress circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke={accentColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{
              transition: 'stroke-dashoffset 0.1s ease-out',
              filter: `drop-shadow(0 0 8px ${accentColor})`,
            }}
          />
        </svg>
        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-2xl font-mono font-light"
            style={{
              color: accentColor,
              textShadow: `0 0 20px rgba(${accentRgb}, 0.5)`,
            }}
          >
            {Math.round(value)}
          </span>
          <span className="text-xs text-gray-500 font-light">{unit}</span>
        </div>
      </div>
      <div className="flex items-center gap-2 mt-4">
        <Icon className="w-4 h-4" style={{ color: accentColor, opacity: 0.7 }} />
        <span className="text-sm text-gray-400 font-light">{label}</span>
      </div>
      <span className="text-xs text-gray-600 mt-1">{percentage.toFixed(0)}% of max</span>
    </div>
  );
}

// Gear selector with all gears
function GearSelector({ currentGear, totalGears, accentColor, accentRgb }) {
  return (
    <div
      className="rounded-2xl p-5 border"
      style={{
        backgroundColor: 'rgba(255,255,255,0.03)',
        borderColor: 'rgba(255,255,255,0.08)',
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div
            className="w-1 h-5 rounded-full"
            style={{ backgroundColor: accentColor, boxShadow: `0 0 8px ${accentColor}` }}
          />
          <span className="text-xs text-gray-500 uppercase tracking-widest font-light">Gear</span>
        </div>
        <span
          className="text-4xl font-mono font-light"
          style={{
            color: accentColor,
            textShadow: `0 0 30px rgba(${accentRgb}, 0.5)`,
          }}
        >
          {currentGear}
        </span>
      </div>
      <div className="flex gap-2">
        {Array.from({ length: totalGears }, (_, i) => i + 1).map((gear) => (
          <div
            key={gear}
            className="flex-1 h-12 rounded-xl flex items-center justify-center text-lg font-mono transition-all duration-200"
            style={{
              backgroundColor: gear === currentGear
                ? `rgba(${accentRgb}, 0.2)`
                : 'rgba(255,255,255,0.03)',
              color: gear === currentGear ? accentColor : 'rgba(255,255,255,0.3)',
              border: gear === currentGear
                ? `2px solid ${accentColor}`
                : '1px solid rgba(255,255,255,0.06)',
              boxShadow: gear === currentGear
                ? `0 0 20px rgba(${accentRgb}, 0.3), inset 0 0 20px rgba(${accentRgb}, 0.1)`
                : 'none',
            }}
          >
            {gear}
          </div>
        ))}
      </div>
    </div>
  );
}

// Mini live graph
function MiniGraph({ data, dataKey, color, label }) {
  return (
    <div
      className="rounded-2xl p-4 border h-full"
      style={{
        backgroundColor: 'rgba(255,255,255,0.03)',
        borderColor: 'rgba(255,255,255,0.08)',
      }}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-gray-500 uppercase tracking-widest font-light">{label}</span>
        <span className="text-sm font-mono" style={{ color }}>
          {data.length > 0 ? Math.round(data[data.length - 1]?.[dataKey] || 0) : 0}
        </span>
      </div>
      <div className="h-20">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={`miniGrad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <YAxis domain={['dataMin', 'dataMax']} hide />
            <Area
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              fill={`url(#miniGrad-${dataKey})`}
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

export function DashboardPage({ vehicle, simulation, accentColor, accentRgb }) {
  const { state, setThrottle } = simulation;
  const [history, setHistory] = useState([]);
  const [isVisible, setIsVisible] = useState(false);

  // Entrance animation
  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Track history for mini graphs
  useEffect(() => {
    const interval = setInterval(() => {
      setHistory(prev => {
        const newEntry = {
          torque: state.torque,
          speed: state.speed,
        };
        return [...prev.slice(-30), newEntry];
      });
    }, 100);
    return () => clearInterval(interval);
  }, [state.torque, state.speed]);

  return (
    <div className={`h-full p-6 flex gap-6 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
      {/* Left - Large Tachometer */}
      <div className="w-[420px] flex flex-col gap-4">
        <div
          className="flex-1 rounded-2xl p-4 border flex items-center justify-center"
          style={{
            backgroundColor: 'rgba(255,255,255,0.03)',
            borderColor: 'rgba(255,255,255,0.08)',
          }}
        >
          <Tachometer
            rpm={state.rpm}
            redline={vehicle.engine.redline}
            idleRpm={vehicle.engine.idleRpm}
            accentColor={accentColor}
            accentRgb={accentRgb}
          />
        </div>

        {/* Gear selector */}
        <GearSelector
          currentGear={state.gear}
          totalGears={vehicle.transmission.gears}
          accentColor={accentColor}
          accentRgb={accentRgb}
        />
      </div>

      {/* Center - Speed + Gauges */}
      <div className="flex-1 flex flex-col gap-4">
        {/* Hero speed display */}
        <div
          className="rounded-2xl p-8 border flex-1 flex items-center justify-center"
          style={{
            backgroundColor: 'rgba(255,255,255,0.03)',
            borderColor: `rgba(${accentRgb}, 0.2)`,
          }}
        >
          <div className="text-center">
            <div
              className="text-[10rem] leading-none font-light font-mono tabular-nums tracking-tighter"
              style={{
                color: accentColor,
                textShadow: `0 0 80px rgba(${accentRgb}, 0.5), 0 0 40px rgba(${accentRgb}, 0.3)`,
              }}
            >
              {Math.round(state.speed)}
            </div>
            <div className="text-xl text-gray-500 font-light tracking-[0.5em] uppercase mt-4">
              km/h
            </div>
          </div>
        </div>

        {/* Circular gauges row */}
        <div className="grid grid-cols-2 gap-4">
          <CircularGauge
            value={state.torque}
            maxValue={vehicle.engine.maxTorque}
            label="Torque"
            unit="Nm"
            accentColor={accentColor}
            accentRgb={accentRgb}
            icon={Gauge}
          />
          <CircularGauge
            value={state.horsepower}
            maxValue={vehicle.engine.maxHorsepower}
            label="Power"
            unit="HP"
            accentColor="#ff6b00"
            accentRgb="255, 107, 0"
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

      {/* Right - Telemetry + Graphs */}
      <div className="w-[340px] flex flex-col gap-4">
        {/* Live stats */}
        <div
          className="rounded-2xl p-5 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.03)',
            borderColor: 'rgba(255,255,255,0.08)',
          }}
        >
          <SectionHeader title="Live Telemetry" icon={Activity} accentColor={accentColor} accentRgb={accentRgb} />

          <div className="space-y-3">
            {[
              { label: 'Speed', value: Math.round(state.speed), unit: 'km/h', color: accentColor },
              { label: 'Power', value: Math.round(state.horsepower), unit: 'HP', color: '#ff6b00' },
              { label: 'Torque', value: Math.round(state.torque), unit: 'Nm', color: accentColor },
              { label: 'Traction', value: state.traction.toFixed(1), unit: '%', color: state.traction < 80 ? '#ff3333' : '#22c55e' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <span className="text-sm text-gray-500 font-light">{item.label}</span>
                <span
                  className="text-lg font-mono font-light"
                  style={{
                    color: item.color,
                    textShadow: `0 0 10px ${item.color}40`,
                  }}
                >
                  {item.value} <span className="text-xs text-gray-600">{item.unit}</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Vehicle specs */}
        <div
          className="rounded-2xl p-5 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.03)',
            borderColor: 'rgba(255,255,255,0.08)',
          }}
        >
          <SectionHeader title="Vehicle" icon={Cpu} accentColor={accentColor} accentRgb={accentRgb} />

          <div className="space-y-3">
            {[
              { label: 'Engine', value: vehicle.engine.type },
              { label: 'Max Power', value: `${vehicle.engine.maxHorsepower} HP`, accent: true },
              { label: 'Max Torque', value: `${vehicle.engine.maxTorque} Nm`, accent: true },
              { label: 'Redline', value: `${vehicle.engine.redline.toLocaleString()} RPM`, color: '#ff3333' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <span className="text-sm text-gray-500 font-light">{item.label}</span>
                <span
                  className="text-sm font-mono"
                  style={{
                    color: item.color || (item.accent ? accentColor : 'white'),
                    textShadow: item.accent ? `0 0 10px ${accentColor}40` : 'none',
                  }}
                >
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Mini graphs */}
        <div className="flex-1 grid grid-rows-2 gap-4">
          <MiniGraph
            data={history}
            dataKey="torque"
            color={accentColor}
            label="Torque History"
          />
          <MiniGraph
            data={history}
            dataKey="speed"
            color="#22c55e"
            label="Speed History"
          />
        </div>
      </div>
    </div>
  );
}
