import { useEffect, useRef, useState } from 'react';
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

// Premium SVG Tachometer - perfect circle, never distorts
function Tachometer({ rpm, redline, idleRpm, accentColor, accentRgb }) {
  const [animatedRpm, setAnimatedRpm] = useState(idleRpm);
  const animationRef = useRef(null);
  const targetRpmRef = useRef(rpm);

  // Smooth animation loop
  useEffect(() => {
    targetRpmRef.current = rpm;

    const animate = () => {
      setAnimatedRpm(prev => {
        const diff = targetRpmRef.current - prev;
        return prev + diff * 0.12;
      });
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationRef.current);
  }, [rpm]);

  // Arc configuration: 7 o'clock to 5 o'clock (270 degrees)
  const startAngle = 135; // 7 o'clock position
  const endAngle = 405;   // 5 o'clock position (135 + 270)
  const totalAngle = endAngle - startAngle;

  const rpmRange = redline + 500;
  const rpmPercent = animatedRpm / redline;
  const currentRpmAngle = startAngle + (animatedRpm / rpmRange) * totalAngle;

  // Zone boundaries (as percentages of redline)
  const cyanEndPercent = 0.6;
  const yellowEndPercent = 0.85;

  // Convert angle to SVG arc coordinates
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

  // Calculate zone angles
  const cyanEndAngle = startAngle + (cyanEndPercent * redline / rpmRange) * totalAngle;
  const yellowEndAngle = startAngle + (yellowEndPercent * redline / rpmRange) * totalAngle;
  const redStartAngle = yellowEndAngle;

  // Generate tick marks
  const ticks = [];
  for (let i = 0; i <= rpmRange; i += 1000) {
    const angle = startAngle + (i / rpmRange) * totalAngle;
    const isRedzone = i >= redline;
    const isMajor = true; // All 1k marks are major now

    const innerRadius = 72;
    const outerRadius = 82;
    const textRadius = 62;

    const innerPoint = polarToCartesian(angle, innerRadius);
    const outerPoint = polarToCartesian(angle, outerRadius);
    const textPoint = polarToCartesian(angle, textRadius);

    ticks.push({
      key: i,
      x1: innerPoint.x,
      y1: innerPoint.y,
      x2: outerPoint.x,
      y2: outerPoint.y,
      textX: textPoint.x,
      textY: textPoint.y,
      label: (i / 1000).toString(),
      isRedzone,
      isMajor,
    });
  }

  // Determine current zone color for glow
  let zoneColor = '#00f5ff'; // cyan
  if (rpmPercent >= 0.85) {
    zoneColor = '#ff3333'; // red
  } else if (rpmPercent >= 0.6) {
    zoneColor = '#ffcc00'; // yellow
  }

  // Needle path (triangle pointing up, will be rotated)
  const needleLength = 70;

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Fixed aspect ratio container */}
      <div className="relative" style={{ width: '100%', maxWidth: '320px', aspectRatio: '1' }}>
        <svg
          viewBox="0 0 200 200"
          className="w-full h-full"
          style={{ overflow: 'visible' }}
        >
          <defs>
            {/* Glow filters */}
            <filter id="needleGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="arcGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="textGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Radial gradient for background glow */}
            <radialGradient id="bgGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={zoneColor} stopOpacity="0.08" />
              <stop offset="70%" stopColor={zoneColor} stopOpacity="0.02" />
              <stop offset="100%" stopColor={zoneColor} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Background glow circle */}
          <circle cx="100" cy="100" r="95" fill="url(#bgGlow)" />

          {/* Background arc track */}
          <path
            d={createArc(startAngle, endAngle, 85)}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="6"
            strokeLinecap="round"
          />

          {/* Cyan zone (0-60%) */}
          <path
            d={createArc(startAngle, cyanEndAngle, 85)}
            fill="none"
            stroke="#00f5ff"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.9"
            filter="url(#arcGlow)"
          />

          {/* Yellow zone (60-85%) */}
          <path
            d={createArc(cyanEndAngle, yellowEndAngle, 85)}
            fill="none"
            stroke="#ffcc00"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.9"
            filter="url(#arcGlow)"
          />

          {/* Red zone (85-100%) */}
          <path
            d={createArc(redStartAngle, endAngle, 85)}
            fill="none"
            stroke="#ff3333"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.9"
            filter="url(#arcGlow)"
          />

          {/* Tick marks */}
          {ticks.map((tick) => (
            <g key={tick.key}>
              <line
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
                stroke={tick.isRedzone ? '#ff3333' : 'rgba(255,255,255,0.7)'}
                strokeWidth={tick.isMajor ? 2 : 1}
                strokeLinecap="round"
              />
              {tick.isMajor && (
                <text
                  x={tick.textX}
                  y={tick.textY}
                  fill={tick.isRedzone ? '#ff3333' : 'rgba(255,255,255,0.8)'}
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight="bold"
                  textAnchor="middle"
                  dominantBaseline="middle"
                >
                  {tick.label}
                </text>
              )}
            </g>
          ))}

          {/* Needle with glow */}
          <g
            transform={`rotate(${currentRpmAngle - 90}, 100, 100)`}
            filter="url(#needleGlow)"
          >
            {/* Needle glow trail */}
            <line
              x1="100"
              y1="100"
              x2="100"
              y2={100 - needleLength + 5}
              stroke={rpmPercent > 0.9 ? '#ff3333' : '#ffffff'}
              strokeWidth="4"
              strokeLinecap="round"
              opacity="0.3"
            />
            {/* Main needle */}
            <polygon
              points={`100,${100 - needleLength} 96,115 100,120 104,115`}
              fill={rpmPercent > 0.9 ? '#ff3333' : '#ffffff'}
              style={{
                filter: `drop-shadow(0 0 6px ${rpmPercent > 0.9 ? '#ff3333' : '#ffffff'})`,
              }}
            />
          </g>

          {/* Center hub */}
          <circle cx="100" cy="100" r="12" fill="#1a1a24" />
          <circle
            cx="100"
            cy="100"
            r="8"
            fill={rpmPercent > 0.9 ? '#ff3333' : accentColor}
            style={{
              filter: `drop-shadow(0 0 8px ${rpmPercent > 0.9 ? '#ff3333' : accentColor})`,
            }}
          />

          {/* Center RPM display */}
          <text
            x="100"
            y="145"
            fill="#ffffff"
            fontSize="28"
            fontFamily="monospace"
            fontWeight="bold"
            textAnchor="middle"
            dominantBaseline="middle"
            filter="url(#textGlow)"
            style={{ filter: `drop-shadow(0 0 10px ${accentColor})` }}
          >
            {Math.round(animatedRpm).toLocaleString()}
          </text>
          <text
            x="100"
            y="162"
            fill="rgba(255,255,255,0.5)"
            fontSize="10"
            fontFamily="system-ui"
            textAnchor="middle"
            dominantBaseline="middle"
          >
            RPM
          </text>

          {/* Redline indicator */}
          <text
            x="100"
            y="182"
            fill="#ff3333"
            fontSize="8"
            fontFamily="monospace"
            textAnchor="middle"
            dominantBaseline="middle"
            style={{ filter: 'drop-shadow(0 0 4px #ff3333)' }}
          >
            REDLINE {redline.toLocaleString()}
          </text>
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
