import { useEffect, useState, useRef, memo, useMemo } from 'react';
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
const CustomTooltip = memo(function CustomTooltip({ active, payload, label, accentColor }) {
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
        <p className="text-lg font-mono text-orange-400">
          {payload[1]?.value} <span className="text-xs text-gray-500">HP</span>
        </p>
      </div>
    );
  }
  return null;
});

// Animated energy flow with proper animation loop (#10) and DPI scaling (#11)
function HybridEnergyFlow({ batteryCharge, electricPower, throttle, rpm, accentColor, accentRgb }) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    // DPI-aware sizing (#11)
    const displayWidth = canvas.offsetWidth;
    const displayHeight = canvas.offsetHeight;
    canvas.width = displayWidth * dpr;
    canvas.height = displayHeight * dpr;
    ctx.scale(dpr, dpr);

    const width = displayWidth;
    const height = displayHeight;

    const battery = { x: 60, y: height / 2, radius: 35 };
    const v8 = { x: width / 2, y: 50, radius: 40 };
    const frontMotor = { x: width - 60, y: 80, radius: 25 };
    const rearMotor = { x: width - 60, y: height - 80, radius: 25 };
    const wheels = { x: width / 2, y: height - 40, radius: 20 };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const drawFlow = (from, to, active, color) => {
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.strokeStyle = active ? color : 'rgba(255,255,255,0.1)';
        ctx.lineWidth = active ? 3 : 1;
        if (active) {
          ctx.shadowColor = color;
          ctx.shadowBlur = 15;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Animated particles with real animation loop (#10)
        if (active && throttle > 0) {
          const now = performance.now();
          const progress = (now % 1500) / 1500;
          const progress2 = ((now + 750) % 1500) / 1500;

          [progress, progress2].forEach(p => {
            const particleX = from.x + (to.x - from.x) * p;
            const particleY = from.y + (to.y - from.y) * p;
            ctx.beginPath();
            ctx.arc(particleX, particleY, 4, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0;
          });
        }
      };

      const drawComponent = (comp, label, color, active) => {
        ctx.beginPath();
        ctx.arc(comp.x, comp.y, comp.radius, 0, Math.PI * 2);
        ctx.fillStyle = active ? `${color}30` : 'rgba(255,255,255,0.05)';
        ctx.strokeStyle = active ? color : 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 2;
        if (active) {
          ctx.shadowColor = color;
          ctx.shadowBlur = 20;
        }
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.font = '10px system-ui';
        ctx.fillStyle = active ? color : 'rgba(255,255,255,0.5)';
        ctx.textAlign = 'center';
        ctx.fillText(label, comp.x, comp.y + comp.radius + 15);
      };

      const isCharging = throttle === 0 && rpm > 1000;
      const isDischarging = throttle > 20 && batteryCharge > 10;
      const v8Active = throttle > 10;

      drawFlow(battery, v8, isDischarging, accentColor);
      drawFlow(v8, battery, isCharging, '#22c55e');
      drawFlow(battery, frontMotor, isDischarging && electricPower > 50, accentColor);
      drawFlow(battery, rearMotor, isDischarging && electricPower > 50, accentColor);
      drawFlow(v8, wheels, v8Active, '#ff6b00');
      drawFlow(frontMotor, wheels, isDischarging, accentColor);
      drawFlow(rearMotor, wheels, isDischarging, accentColor);

      drawComponent(battery, 'BATTERY', accentColor, batteryCharge > 20);
      drawComponent(v8, 'V8 ENGINE', '#ff6b00', v8Active);
      drawComponent(frontMotor, 'FRONT', accentColor, isDischarging);
      drawComponent(rearMotor, 'REAR', accentColor, isDischarging);
      drawComponent(wheels, 'WHEELS', '#22c55e', throttle > 0);

      ctx.font = 'bold 14px monospace';
      ctx.fillStyle = accentColor;
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.round(batteryCharge)}%`, battery.x, battery.y + 5);

      animationRef.current = requestAnimationFrame(draw);
    };

    animationRef.current = requestAnimationFrame(draw);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [batteryCharge, electricPower, throttle, rpm, accentColor, accentRgb]);

  return (
    <canvas ref={canvasRef} className="w-full h-full" />
  );
}

// Turbo boost visualization with working spin (#12)
function TurboVisualization({ boostPsi, maxBoostPsi, throttle, accentColor, accentRgb }) {
  const percentage = Math.min(100, (boostPsi / maxBoostPsi) * 100);
  const spinSpeed = boostPsi > 10 ? Math.max(0.1, 1 - (boostPsi / maxBoostPsi) * 0.8) : 0;

  return (
    <div className="h-full flex flex-col items-center justify-center">
      <div className="flex items-center gap-8 mb-6">
        {[1, 2].map((turbo) => (
          <div key={turbo} className="relative">
            <div
              className="w-20 h-20 rounded-full border-4 flex items-center justify-center"
              style={{
                borderColor: boostPsi > 5 ? accentColor : 'rgba(255,255,255,0.2)',
                backgroundColor: `rgba(${accentRgb}, ${boostPsi / maxBoostPsi * 0.3})`,
                boxShadow: boostPsi > 5 ? `0 0 30px rgba(${accentRgb}, 0.5)` : 'none',
              }}
            >
              <div
                className="w-8 h-8 rounded-full"
                style={{
                  backgroundColor: accentColor,
                  opacity: boostPsi > 5 ? 1 : 0.3,
                  animation: spinSpeed > 0 ? `spin ${spinSpeed}s linear infinite` : 'none',
                }}
              />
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
          <span className="text-orange-400">{maxBoostPsi} PSI</span>
        </div>
        <div className="h-4 bg-white/5 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-100"
            style={{
              width: `${percentage}%`,
              background: `linear-gradient(90deg, ${accentColor}, #ff6b00)`,
              boxShadow: `0 0 15px ${accentColor}`,
            }}
          />
        </div>
        <div className="text-center mt-4">
          <span
            className="text-4xl font-mono font-light"
            style={{
              color: accentColor,
              textShadow: `0 0 20px rgba(${accentRgb}, 0.5)`,
            }}
          >
            {boostPsi.toFixed(1)}
          </span>
          <span className="text-lg text-gray-500 ml-2">PSI</span>
        </div>
      </div>
    </div>
  );
}

export function PowertrainPage({ vehicle, simulation, accentColor, accentRgb }) {
  const { state, setThrottle } = simulation;
  const [isVisible, setIsVisible] = useState(false);
  const torqueCurve = vehicle.id === 'porsche918' ? porsche918TorqueCurve : bmwM5TorqueCurve;

  useEffect(() => {
    setIsVisible(true);
  }, []);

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
                  className="w-3 h-3 rounded-full bg-orange-500"
                  style={{ boxShadow: '0 0 10px #ff6b00' }}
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

                <Tooltip content={<CustomTooltip accentColor={accentColor} />} />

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
                  style={{ filter: `drop-shadow(0 0 6px ${accentColor})` }}
                />

                <Line
                  yAxisId="hp"
                  type="monotone"
                  dataKey="hp"
                  stroke="#ff6b00"
                  strokeWidth={3}
                  dot={false}
                  style={{ filter: 'drop-shadow(0 0 6px #ff6b00)' }}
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
                backgroundColor: 'rgba(255,107,0,0.08)',
                borderColor: 'rgba(255,107,0,0.2)',
              }}
            >
              <div
                className="text-4xl font-mono font-light text-orange-400"
                style={{ textShadow: '0 0 25px rgba(255,107,0,0.5)' }}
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
}
