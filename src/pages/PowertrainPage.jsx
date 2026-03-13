import { useEffect, useState, useRef, memo, useMemo, useCallback } from 'react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceLine,
  Area,
  ComposedChart,
  Line,
  Tooltip,
} from 'recharts';
import { ThrottleSlider } from '../components/ThrottleSlider';
import { SectionHeader } from '../components/SectionHeader';
import { porsche918TorqueCurve } from '../vehicles/porsche918';
import { bmwM5TorqueCurve } from '../vehicles/bmwM5';
import { Activity, Zap, Battery, Gauge, Cpu } from 'lucide-react';

// Memoized tooltip to prevent re-mount flicker (#9)
const CustomTooltip = memo(function CustomTooltip({ active, payload, label, accentColor, hpColor }) {
  if (active && payload && payload.length) {
    return (
      <div
        className="rounded-xl p-4 border"
        style={{
          backgroundColor: 'rgba(10,10,15,0.95)',
          borderColor: 'rgba(255,255,255,0.1)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
        }}
      >
        <p className="text-sm text-gray-400 font-light mb-2">{label?.toLocaleString()} RPM</p>
        <p className="text-lg font-mono" style={{ color: accentColor }}>
          {payload[0]?.value} <span className="text-xs text-gray-500">Nm</span>
        </p>
        <p className="text-lg font-mono" style={{ color: hpColor || '#ff6b00' }}>
          {payload[1]?.value} <span className="text-xs text-gray-500">HP</span>
        </p>
      </div>
    );
  }
  return null;
});

// Horizontal energy flow: [BATTERY] → [V8 ENGINE] → [WHEELS] with electric motors
// Guaranteed RAF loop — reads latest props via refs, never stops until unmount
const HybridEnergyFlow = memo(function HybridEnergyFlow({ batteryCharge, electricPower, throttle, rpm, accentColor, accentRgb }) {
  const canvasRef = useRef(null);
  const sizeRef = useRef({ width: 0, height: 0 });
  const animRef = useRef(null);

  // Refs for latest props — RAF reads these, not state
  const propsRef = useRef({ batteryCharge, electricPower, throttle, rpm, accentColor, accentRgb });
  propsRef.current = { batteryCharge, electricPower, throttle, rpm, accentColor, accentRgb };

  // One-time setup: DPI + resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    const setupCanvas = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { width: w, height: h };
    };

    setupCanvas();
    const ro = new ResizeObserver(() => setupCanvas());
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  // Continuous RAF loop — empty deps, runs forever
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const draw = () => {
      animRef.current = requestAnimationFrame(draw);

      const { width, height } = sizeRef.current;
      if (!width || !height) return;

      const p = propsRef.current;
      ctx.clearRect(0, 0, width, height);

      const pad = 20;
      const boxH = 50;
      const boxW = Math.min(100, (width - pad * 6) / 3);
      const centerY = height / 2;

      const batteryX = pad;
      const engineX = width / 2 - boxW / 2;
      const wheelsX = width - pad - boxW;
      const motorY = centerY - boxH - 20;

      const isCharging = p.throttle === 0 && p.rpm > 1000;
      const isDischarging = p.throttle > 20 && p.batteryCharge > 10;
      const v8Active = p.throttle > 10;
      const electricActive = isDischarging && p.electricPower > 50;

      const now = performance.now();

      const drawFlowLine = (x1, y1, x2, y2, active, color, reverse) => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = active ? color : 'rgba(255,255,255,0.08)';
        ctx.lineWidth = active ? 3 : 1;
        if (active) { ctx.shadowColor = color; ctx.shadowBlur = 10; }
        ctx.stroke();
        ctx.shadowBlur = 0;

        if (active) {
          const speed = 1200;
          for (let i = 0; i < 3; i++) {
            let t = ((now + i * (speed / 3)) % speed) / speed;
            if (reverse) t = 1 - t;
            const px = x1 + (x2 - x1) * t;
            const py = y1 + (y2 - y1) * t;
            ctx.beginPath();
            ctx.arc(px, py, 3, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = 8;
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        }
      };

      const drawBox = (x, y, w, h, label, sublabel, color, active) => {
        ctx.beginPath();
        ctx.roundRect(x, y - h / 2, w, h, 8);
        ctx.fillStyle = active ? `${color}20` : 'rgba(255,255,255,0.03)';
        ctx.strokeStyle = active ? color : 'rgba(255,255,255,0.15)';
        ctx.lineWidth = active ? 2 : 1;
        if (active) { ctx.shadowColor = color; ctx.shadowBlur = 15; }
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.font = 'bold 11px system-ui';
        ctx.fillStyle = active ? color : 'rgba(255,255,255,0.5)';
        ctx.textAlign = 'center';
        ctx.fillText(label, x + w / 2, y - 2);
        if (sublabel) {
          ctx.font = '10px monospace';
          ctx.fillStyle = active ? color : 'rgba(255,255,255,0.3)';
          ctx.fillText(sublabel, x + w / 2, y + 14);
        }
      };

      // Main flow: Battery → Engine (reverse on regen)
      drawFlowLine(batteryX + boxW, centerY, engineX, centerY,
        isDischarging || isCharging, isCharging ? '#22c55e' : p.accentColor, isCharging);
      // Engine → Wheels
      drawFlowLine(engineX + boxW, centerY, wheelsX, centerY, v8Active, '#ff6b00', false);

      // Electric motor paths
      if (electricActive) {
        const motorBoxW = boxW * 0.7;
        const motor1X = (batteryX + boxW + engineX) / 2 - motorBoxW / 2;
        const motor2X = (engineX + boxW + wheelsX) / 2 - motorBoxW / 2;

        drawFlowLine(batteryX + boxW / 2, centerY - boxH / 2, motor1X + motorBoxW / 2, motorY + boxH * 0.35 / 2, true, p.accentColor, false);
        drawFlowLine(motor1X + motorBoxW / 2, motorY + boxH * 0.35 / 2, wheelsX + boxW / 2, centerY - boxH / 2, true, '#22c55e', false);
        drawFlowLine(engineX + boxW / 2, centerY - boxH / 2, motor2X + motorBoxW / 2, motorY + boxH * 0.35 / 2, true, p.accentColor, false);
        drawFlowLine(motor2X + motorBoxW / 2, motorY + boxH * 0.35 / 2, wheelsX + boxW / 2, centerY - boxH / 2, true, '#22c55e', false);

        drawBox(motor1X, motorY, motorBoxW, boxH * 0.7, 'FRONT', 'MOTOR', '#22c55e', true);
        drawBox(motor2X, motorY, motorBoxW, boxH * 0.7, 'REAR', 'MOTOR', '#22c55e', true);
      }

      drawBox(batteryX, centerY, boxW, boxH, 'BATTERY', `${Math.round(p.batteryCharge)}%`, p.accentColor, p.batteryCharge > 20);
      drawBox(engineX, centerY, boxW, boxH, 'V8 ENGINE', `${Math.round(p.rpm)} RPM`, '#ff6b00', v8Active);
      drawBox(wheelsX, centerY, boxW, boxH, 'WHEELS', p.throttle > 0 ? 'DRIVE' : 'IDLE', '#22c55e', p.throttle > 0);

      if (isCharging) {
        ctx.font = '9px system-ui';
        ctx.fillStyle = '#22c55e';
        ctx.textAlign = 'center';
        ctx.fillText('REGEN', (batteryX + boxW + engineX) / 2, centerY - 12);
      }
    };

    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  return (
    <canvas ref={canvasRef} className="w-full h-full" style={{ minHeight: '120px' }} />
  );
});

// Turbo boost visualization — live updating with spool animation
const TurboVisualization = memo(function TurboVisualization({ boostPsi, maxBoostPsi, throttle, accentColor, accentRgb }) {
  const percentage = Math.min(100, (boostPsi / maxBoostPsi) * 100);
  // Spin as soon as there's any boost; faster spin = more boost
  const spinSpeed = boostPsi > 0.5 ? Math.max(0.08, 1.2 - (boostPsi / maxBoostPsi) * 1.1) : 0;
  const isSpooling = boostPsi > 0.5;

  return (
    <div className="h-full flex flex-col items-center justify-center">
      <div className="flex items-center gap-8 mb-6">
        {[1, 2].map((turbo) => (
          <div key={turbo} className="relative">
            <div
              className="w-20 h-20 rounded-full border-4 flex items-center justify-center transition-all duration-200"
              style={{
                borderColor: isSpooling ? accentColor : 'rgba(255,255,255,0.2)',
                backgroundColor: `rgba(${accentRgb}, ${(boostPsi / maxBoostPsi) * 0.3})`,
                boxShadow: isSpooling ? `0 0 ${10 + percentage * 0.3}px rgba(${accentRgb}, ${0.2 + percentage * 0.005})` : 'none',
              }}
            >
              <svg
                width="32"
                height="32"
                viewBox="0 0 32 32"
                style={{
                  opacity: isSpooling ? 0.3 + (percentage / 100) * 0.7 : 0.2,
                  animation: spinSpeed > 0 ? `spin ${spinSpeed}s linear infinite` : 'none',
                }}
              >
                {/* 6-blade turbine */}
                {[0, 60, 120, 180, 240, 300].map((angle) => (
                  <path
                    key={angle}
                    d="M16 16 L16 4 Q20 8 16 16"
                    fill={accentColor}
                    transform={`rotate(${angle} 16 16)`}
                  />
                ))}
                <circle cx="16" cy="16" r="3" fill={accentColor} />
              </svg>
            </div>
            <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-gray-500">
              T{turbo}
            </span>
          </div>
        ))}
      </div>

      <div className="w-full max-w-[200px]">
        <div className="flex justify-between text-xs text-gray-500 mb-2">
          <span>0</span>
          <span style={{ color: accentColor }}>{maxBoostPsi} PSI</span>
        </div>
        <div className="h-4 bg-white/5 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-100"
            style={{
              width: `${percentage}%`,
              background: `linear-gradient(90deg, ${accentColor}, #ff6b00)`,
              boxShadow: isSpooling ? `0 0 15px ${accentColor}` : 'none',
            }}
          />
        </div>
        <div className="text-center mt-4">
          <span
            className="text-4xl font-mono font-light tabular-nums"
            style={{
              color: accentColor,
              textShadow: isSpooling ? `0 0 20px rgba(${accentRgb}, 0.5)` : 'none',
            }}
          >
            {boostPsi.toFixed(1)}
          </span>
          <span className="text-lg text-gray-500 ml-2">PSI</span>
        </div>
      </div>
    </div>
  );
});

export const PowertrainPage = memo(function PowertrainPage({ vehicle, simulation, accentColor, accentRgb }) {
  const { state, setThrottle } = simulation;
  const [isVisible, setIsVisible] = useState(false);
  const torqueCurve = vehicle.id === 'porsche918' ? porsche918TorqueCurve : bmwM5TorqueCurve;

  useEffect(() => {
    setIsVisible(true);
  }, []);

  // M5: torque=orange, HP=red. 918: torque=cyan, HP=orange
  const hpColor = vehicle.id === 'porsche918' ? '#ff6b00' : '#ff3366';

  const chartData = useMemo(() => torqueCurve.map((point) => ({
    rpm: point.rpm,
    torque: Math.round(point.torque * vehicle.engine.maxTorque),
    hp: Math.round(point.hp * vehicle.engine.maxHorsepower),
  })), [torqueCurve, vehicle.engine.maxTorque, vehicle.engine.maxHorsepower]);

  return (
    <div className={`h-full overflow-hidden p-6 flex gap-6 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
      {/* Main chart area - 70% of screen */}
      <div className="flex-[7] flex flex-col gap-4">
        <div
          className="flex-1 rounded-2xl p-6 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.03)',
            borderColor: 'rgba(255,255,255,0.08)',
          }}
        >
          <div className="flex items-center justify-between mb-6">
            <SectionHeader title="Power & Torque Curves" icon={Activity} accentColor={accentColor} />
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: accentColor, boxShadow: `0 0 10px ${accentColor}` }}
                />
                <span className="text-xs text-gray-400 font-light">Torque (Nm)</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: hpColor, boxShadow: `0 0 10px ${hpColor}` }}
                />
                <span className="text-xs text-gray-400 font-light">Power (HP)</span>
              </div>
            </div>
          </div>

          <div className="h-[calc(100%-4rem)]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 20, right: 40, left: 20, bottom: 30 }}>
                <defs>
                  <linearGradient id={`pt-torqueGrad-${vehicle.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={accentColor} stopOpacity={0.4} />
                    <stop offset="95%" stopColor={accentColor} stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />

                <XAxis
                  dataKey="rpm"
                  tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12, fontFamily: 'monospace' }}
                  tickFormatter={(v) => `${v / 1000}k`}
                  axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  tickLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                />

                <YAxis
                  yAxisId="torque"
                  tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12, fontFamily: 'monospace' }}
                  axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  tickLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  domain={[0, vehicle.engine.maxTorque * 1.1]}
                />

                <YAxis
                  yAxisId="hp"
                  orientation="right"
                  tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12, fontFamily: 'monospace' }}
                  axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  tickLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  domain={[0, vehicle.engine.maxHorsepower * 1.1]}
                />

                <Tooltip content={<CustomTooltip accentColor={accentColor} hpColor={hpColor} />} />

                <ReferenceLine
                  x={vehicle.engine.redline}
                  yAxisId="torque"
                  stroke="#ff3333"
                  strokeDasharray="5 5"
                  strokeWidth={2}
                />

                <ReferenceLine
                  x={state.rpm}
                  yAxisId="torque"
                  stroke={accentColor}
                  strokeWidth={3}
                  style={{ filter: `drop-shadow(0 0 10px ${accentColor})` }}
                />

                <Area
                  yAxisId="torque"
                  type="monotone"
                  dataKey="torque"
                  stroke={accentColor}
                  fill={`url(#pt-torqueGrad-${vehicle.id})`}
                  strokeWidth={3}
                  isAnimationActive={false}
                  style={{ filter: `drop-shadow(0 0 6px ${accentColor})` }}
                />

                <Line
                  yAxisId="hp"
                  type="monotone"
                  dataKey="hp"
                  stroke={hpColor}
                  strokeWidth={3}
                  dot={false}
                  isAnimationActive={false}
                  style={{ filter: `drop-shadow(0 0 6px ${hpColor})` }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <ThrottleSlider
          value={state.throttle}
          onChange={setThrottle}
          accentColor={accentColor}
        />
      </div>

      {/* Right sidebar - 30% */}
      <div className="flex-[3] flex flex-col gap-4">
        <div
          className="rounded-2xl p-6 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.03)',
            borderColor: 'rgba(255,255,255,0.08)',
          }}
        >
          <SectionHeader title="Current Output" icon={Zap} accentColor={accentColor} />

          <div className="grid grid-cols-2 gap-4">
            <div
              className="text-center p-5 rounded-xl border"
              style={{
                backgroundColor: `rgba(${accentRgb}, 0.08)`,
                borderColor: `rgba(${accentRgb}, 0.2)`,
              }}
            >
              <div
                className="text-4xl font-mono font-light"
                style={{ color: accentColor, textShadow: `0 0 25px rgba(${accentRgb}, 0.5)` }}
              >
                {Math.round(state.torque)}
              </div>
              <div className="text-sm text-gray-500 font-light mt-2">Nm</div>
            </div>
            <div
              className="text-center p-5 rounded-xl border"
              style={{
                backgroundColor: `${hpColor}14`,
                borderColor: `${hpColor}33`,
              }}
            >
              <div
                className="text-4xl font-mono font-light"
                style={{ color: hpColor, textShadow: `0 0 25px ${hpColor}80` }}
              >
                {Math.round(state.horsepower)}
              </div>
              <div className="text-sm text-gray-500 font-light mt-2">HP</div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-white/5">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Engine RPM</span>
              <span
                className="text-2xl font-mono"
                style={{ color: state.rpm > vehicle.engine.redline * 0.9 ? '#ff3333' : accentColor }}
              >
                {Math.round(state.rpm).toLocaleString()}
              </span>
            </div>
            <div className="h-2 bg-white/5 rounded-full mt-2 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-100"
                style={{
                  width: `${(state.rpm / vehicle.engine.redline) * 100}%`,
                  background: state.rpm > vehicle.engine.redline * 0.9
                    ? 'linear-gradient(90deg, #ff6b00, #ff3333)'
                    : `linear-gradient(90deg, ${accentColor}, ${accentColor})`,
                  boxShadow: `0 0 10px ${accentColor}`,
                }}
              />
            </div>
          </div>
        </div>

        <div
          className="rounded-2xl p-6 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.03)',
            borderColor: 'rgba(255,255,255,0.08)',
          }}
        >
          <SectionHeader title="Engine Specs" icon={Cpu} accentColor={accentColor} />

          <div className="space-y-3">
            {[
              { label: 'Configuration', value: vehicle.engine.type },
              { label: 'Displacement', value: `${vehicle.engine.displacement}L` },
              { label: 'Peak Power', value: `${vehicle.engine.maxHorsepower} HP`, accent: true },
              { label: 'Peak Torque', value: `${vehicle.engine.maxTorque} Nm`, accent: true },
              { label: 'Redline', value: `${vehicle.engine.redline.toLocaleString()} RPM`, color: '#ff3333' },
            ].map((item) => (
              <div key={item.label} className="flex justify-between items-center">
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

        <div
          className="flex-1 rounded-2xl p-6 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.03)',
            borderColor: 'rgba(255,255,255,0.08)',
          }}
        >
          {vehicle.id === 'porsche918' ? (
            <>
              <SectionHeader title="Hybrid Energy Flow" icon={Battery} accentColor={accentColor} />
              <HybridEnergyFlow
                batteryCharge={state.batteryCharge}
                electricPower={state.electricPower}
                throttle={state.throttle}
                rpm={state.rpm}
                accentColor={accentColor}
                accentRgb={accentRgb}
              />
            </>
          ) : (
            <>
              <SectionHeader title="Twin Turbo System" icon={Gauge} accentColor={accentColor} />
              <TurboVisualization
                boostPsi={state.boostPsi}
                maxBoostPsi={vehicle.engine.maxBoostPsi}
                throttle={state.throttle}
                accentColor={accentColor}
                accentRgb={accentRgb}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
});
