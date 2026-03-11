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

// Large dramatic tachometer
function Tachometer({ rpm, redline, idleRpm, accentColor, accentRgb }) {
  const canvasRef = useRef(null);
  const animatedRpm = useRef(idleRpm);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2 + 30;
    const radius = Math.min(width, height) / 2 - 20;

    const targetRpm = rpm;
    const diff = targetRpm - animatedRpm.current;
    animatedRpm.current += diff * 0.12;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const startAngle = Math.PI * 0.75;
      const endAngle = Math.PI * 2.25;
      const rpmRange = redline + 500;

      // Background arc
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.lineWidth = 35;
      ctx.stroke();

      // Colored zone arcs - Green (0-60%), Yellow (60-85%), Red (85%+)
      const greenEnd = startAngle + (0.6 * (endAngle - startAngle));
      const yellowEnd = startAngle + (0.85 * (endAngle - startAngle));

      // Green zone
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, startAngle, greenEnd);
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.15)';
      ctx.lineWidth = 35;
      ctx.stroke();

      // Yellow zone
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, greenEnd, yellowEnd);
      ctx.strokeStyle = 'rgba(255, 193, 7, 0.15)';
      ctx.lineWidth = 35;
      ctx.stroke();

      // Red zone
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, yellowEnd, endAngle);
      ctx.strokeStyle = 'rgba(255, 51, 51, 0.2)';
      ctx.lineWidth = 35;
      ctx.stroke();

      // Draw tick marks
      for (let i = 0; i <= rpmRange; i += 500) {
        const angle = startAngle + (i / rpmRange) * (endAngle - startAngle);
        const isRedzone = i >= redline;
        const isMajor = i % 1000 === 0;
        const isSuper = i % 2000 === 0;

        const innerRadius = radius - 17 - (isSuper ? 20 : isMajor ? 12 : 5);
        const outerRadius = radius - 17;

        const x1 = centerX + Math.cos(angle) * innerRadius;
        const y1 = centerY + Math.sin(angle) * innerRadius;
        const x2 = centerX + Math.cos(angle) * outerRadius;
        const y2 = centerY + Math.sin(angle) * outerRadius;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = isRedzone ? '#ff3333' : 'rgba(255,255,255,0.5)';
        ctx.lineWidth = isSuper ? 3 : isMajor ? 2 : 1;
        ctx.stroke();

        // Numbers for major ticks
        if (isSuper && i > 0) {
          const textRadius = radius - 55;
          const textX = centerX + Math.cos(angle) * textRadius;
          const textY = centerY + Math.sin(angle) * textRadius;
          ctx.font = 'bold 16px monospace';
          ctx.fillStyle = isRedzone ? '#ff3333' : 'rgba(255,255,255,0.8)';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText((i / 1000).toString(), textX, textY);
        }
      }

      // Active arc (current RPM)
      const currentAngle = startAngle + (animatedRpm.current / rpmRange) * (endAngle - startAngle);

      // Create gradient
      const gradient = ctx.createLinearGradient(
        centerX - radius, centerY,
        centerX + radius, centerY
      );

      const rpmPercent = animatedRpm.current / redline;
      if (rpmPercent < 0.6) {
        gradient.addColorStop(0, '#22c55e');
        gradient.addColorStop(1, accentColor);
      } else if (rpmPercent < 0.85) {
        gradient.addColorStop(0, accentColor);
        gradient.addColorStop(1, '#ffc107');
      } else {
        gradient.addColorStop(0, '#ff6b00');
        gradient.addColorStop(1, '#ff3333');
      }

      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, startAngle, currentAngle);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Glow effect
      ctx.shadowColor = rpmPercent > 0.85 ? '#ff3333' : accentColor;
      ctx.shadowBlur = 25;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, currentAngle - 0.1, currentAngle);
      ctx.strokeStyle = rpmPercent > 0.85 ? '#ff3333' : accentColor;
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Needle
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(currentAngle + Math.PI / 2);

      // Needle shadow/glow
      ctx.shadowColor = rpmPercent > 0.9 ? '#ff3333' : accentColor;
      ctx.shadowBlur = 20;

      // Needle shape
      ctx.beginPath();
      ctx.moveTo(0, -radius + 50);
      ctx.lineTo(-8, 20);
      ctx.lineTo(8, 20);
      ctx.closePath();
      ctx.fillStyle = rpmPercent > 0.9 ? '#ff3333' : '#ffffff';
      ctx.fill();

      // Needle center cap
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fillStyle = '#1a1a24';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fillStyle = rpmPercent > 0.9 ? '#ff3333' : accentColor;
      ctx.fill();

      ctx.restore();

      // Digital readout in center
      ctx.font = 'bold 52px monospace';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.shadowColor = accentColor;
      ctx.shadowBlur = 15;
      ctx.fillText(Math.round(animatedRpm.current).toLocaleString(), centerX, centerY + 80);
      ctx.shadowBlur = 0;

      ctx.font = '16px system-ui';
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillText('RPM', centerX, centerY + 105);

      // Redline indicator text
      ctx.font = '12px monospace';
      ctx.fillStyle = '#ff3333';
      ctx.textAlign = 'right';
      ctx.fillText(`REDLINE ${redline.toLocaleString()}`, centerX + radius - 20, centerY + 130);
    };

    draw();
  }, [rpm, redline, idleRpm, accentColor, accentRgb]);

  return (
    <canvas
      ref={canvasRef}
      width={400}
      height={400}
      className="w-full h-full"
    />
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
