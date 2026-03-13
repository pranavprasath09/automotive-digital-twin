import { useEffect, useRef, useState, memo, useMemo } from 'react';
import { ThrottleSlider } from '../components/ThrottleSlider';
import { SectionHeader } from '../components/SectionHeader';
import { Settings, Gauge, ArrowUp, ArrowDown, Zap, RotateCw } from 'lucide-react';

function MechanicalGear({ x, y, radius, teeth, rotation, isActive, accentColor, accentRgb, ctx }) {
  const innerRadius = radius * 0.7;
  const toothWidth = (Math.PI * 2) / (teeth * 2.5);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);

  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const angle = (i / teeth) * Math.PI * 2;

    const ox = Math.cos(angle) * radius;
    const oy = Math.sin(angle) * radius;

    const ix1 = Math.cos(angle - toothWidth) * innerRadius;
    const iy1 = Math.sin(angle - toothWidth) * innerRadius;
    const ix2 = Math.cos(angle + toothWidth) * innerRadius;
    const iy2 = Math.sin(angle + toothWidth) * innerRadius;

    if (i === 0) {
      ctx.moveTo(ix1, iy1);
    }
    ctx.lineTo(ox, oy);
    ctx.lineTo(ix2, iy2);
  }
  ctx.closePath();

  if (isActive) {
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    gradient.addColorStop(0, accentColor);
    gradient.addColorStop(0.7, accentColor);
    gradient.addColorStop(1, `rgba(${accentRgb}, 0.6)`);
    ctx.fillStyle = gradient;
    ctx.shadowColor = accentColor;
    ctx.shadowBlur = 30;
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.shadowBlur = 0;
  }
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, innerRadius * 0.6, 0, Math.PI * 2);
  ctx.fillStyle = '#0a0a0f';
  ctx.shadowBlur = 0;
  ctx.fill();

  ctx.strokeStyle = isActive ? `rgba(${accentRgb}, 0.4)` : 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * (innerRadius * 0.3), Math.sin(angle) * (innerRadius * 0.3));
    ctx.lineTo(Math.cos(angle) * (innerRadius * 0.55), Math.sin(angle) * (innerRadius * 0.55));
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(0, 0, innerRadius * 0.25, 0, Math.PI * 2);
  ctx.fillStyle = isActive ? accentColor : 'rgba(255,255,255,0.2)';
  if (isActive) {
    ctx.shadowColor = accentColor;
    ctx.shadowBlur = 15;
  }
  ctx.fill();

  ctx.restore();
}

// Continuous RAF loop — always renders even when simulation is paused
const AnimatedGearbox = memo(function AnimatedGearbox({ currentGear, totalGears, rpm, redline, accentColor, accentRgb }) {
  const canvasRef = useRef(null);
  const sizeRef = useRef({ width: 0, height: 0 });
  const animRef = useRef(null);
  const propsRef = useRef({ currentGear, totalGears, rpm, redline, accentColor, accentRgb });
  propsRef.current = { currentGear, totalGears, rpm, redline, accentColor, accentRgb };

  // One-time setup: DPI scaling + ResizeObserver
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

  // Continuous RAF draw loop — empty deps, never stops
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

      const bgGradient = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width / 2);
      bgGradient.addColorStop(0, `rgba(${p.accentRgb}, 0.05)`);
      bgGradient.addColorStop(1, 'transparent');
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, width, height);

      const now = performance.now() / 1000;
      const rotationSpeed = (p.rpm / p.redline) * 3;
      const rotation = now * rotationSpeed;

      const maxGearRadius = Math.min(width / (p.totalGears * 2.4), height * 0.2);
      const mainGearRadius = Math.max(20, maxGearRadius);
      const spacing = mainGearRadius * 2.2;
      const totalWidth = (p.totalGears - 1) * spacing;
      const startX = width / 2 - totalWidth / 2;
      // Center vertically: account for gear labels below + indicator above
      const centerY = height / 2;

      const gearConfigs = [];
      for (let i = 0; i < p.totalGears; i++) {
        const isActive = i + 1 === p.currentGear;
        const sizeMultiplier = 1 - (i * 0.05);
        const radius = mainGearRadius * sizeMultiplier;
        const teeth = Math.floor(12 + i * 2);

        gearConfigs.push({
          x: startX + i * spacing,
          y: centerY,
          radius,
          teeth,
          rotation: isActive ? rotation : rotation * 0.3,
          isActive,
          gear: i + 1,
        });
      }

      // Draw connecting shaft
      ctx.beginPath();
      ctx.moveTo(gearConfigs[0].x - mainGearRadius, centerY);
      ctx.lineTo(gearConfigs[p.totalGears - 1].x + mainGearRadius, centerY);
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 8;
      ctx.stroke();

      gearConfigs.forEach(config => {
        MechanicalGear({ ...config, accentColor: p.accentColor, accentRgb: p.accentRgb, ctx });
      });

      ctx.font = `bold ${Math.min(24, mainGearRadius * 0.6)}px Inter, system-ui`;
      ctx.textAlign = 'center';
      gearConfigs.forEach(config => {
        ctx.fillStyle = config.isActive ? p.accentColor : 'rgba(255,255,255,0.3)';
        if (config.isActive) { ctx.shadowColor = p.accentColor; ctx.shadowBlur = 15; }
        else { ctx.shadowBlur = 0; }
        ctx.fillText(config.gear.toString(), config.x, config.y + mainGearRadius + 30);
      });

      const activeConfig = gearConfigs[p.currentGear - 1];
      if (activeConfig) {
        ctx.beginPath();
        ctx.moveTo(activeConfig.x, activeConfig.y - mainGearRadius - 15);
        ctx.lineTo(activeConfig.x - 12, activeConfig.y - mainGearRadius - 30);
        ctx.lineTo(activeConfig.x + 12, activeConfig.y - mainGearRadius - 30);
        ctx.closePath();
        ctx.fillStyle = p.accentColor;
        ctx.shadowColor = p.accentColor;
        ctx.shadowBlur = 20;
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    };

    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full"
      style={{ minHeight: '300px' }}
    />
  );
});

const GearRatioBarChart = memo(function GearRatioBarChart({ ratios, currentGear, accentColor, accentRgb }) {
  const maxRatio = Math.max(...ratios);

  return (
    <div className="flex items-end gap-3 h-full">
      {ratios.map((ratio, index) => {
        const gear = index + 1;
        const isActive = gear === currentGear;
        const heightPercent = (ratio / maxRatio) * 100;

        return (
          <div key={gear} className="flex-1 flex flex-col items-center gap-2 h-full">
            <span
              className="text-xs font-mono font-light transition-all duration-300"
              style={{
                color: isActive ? accentColor : 'rgba(255,255,255,0.4)',
                textShadow: isActive ? `0 0 10px ${accentColor}` : 'none',
              }}
            >
              {ratio.toFixed(2)}
            </span>
            <div className="flex-1 w-full flex items-end">
              <div
                className="w-full rounded-t-lg transition-all duration-500 relative overflow-hidden"
                style={{
                  height: `${heightPercent}%`,
                  minHeight: '20px',
                  backgroundColor: isActive ? accentColor : 'rgba(255,255,255,0.15)',
                  boxShadow: isActive ? `0 0 20px ${accentColor}, inset 0 0 20px rgba(255,255,255,0.2)` : 'none',
                }}
              >
                {isActive && (
                  <div
                    className="absolute inset-0 opacity-30"
                    style={{
                      background: 'linear-gradient(180deg, rgba(255,255,255,0.4) 0%, transparent 100%)',
                    }}
                  />
                )}
              </div>
            </div>
            <span
              className="text-sm font-mono font-light transition-all duration-300"
              style={{
                color: isActive ? accentColor : 'rgba(255,255,255,0.5)',
              }}
            >
              {gear}
            </span>
          </div>
        );
      })}
    </div>
  );
});

const TorqueMultiplication = memo(function TorqueMultiplication({ inputTorque, ratio, finalDrive, accentColor, accentRgb }) {
  const outputTorque = Math.round(inputTorque * ratio * finalDrive);
  const multiplication = ratio * finalDrive;
  // Pulse intensity based on torque output — 0 at idle, 1 at high torque
  const intensity = Math.min(1, inputTorque / 400);

  return (
    <div className="w-full flex items-center justify-center gap-6">
      <div className="text-center min-w-[100px]">
        <div className="text-xs text-gray-500 uppercase tracking-widest font-light mb-2">Input</div>
        <div
          className="text-3xl font-mono font-light tabular-nums transition-colors duration-150"
          style={{
            color: intensity > 0.1 ? 'white' : 'rgba(255,255,255,0.4)',
            textShadow: intensity > 0.1 ? `0 0 ${10 + intensity * 15}px rgba(255,255,255,0.3)` : 'none',
          }}
        >
          {Math.round(inputTorque)}
          <span className="text-sm text-gray-500 ml-1">Nm</span>
        </div>
      </div>

      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-2">
          <div
            className="w-12 h-px transition-all duration-150"
            style={{
              backgroundColor: `rgba(${accentRgb}, ${0.15 + intensity * 0.5})`,
              boxShadow: intensity > 0.2 ? `0 0 ${intensity * 8}px rgba(${accentRgb}, ${intensity * 0.4})` : 'none',
            }}
          />
          <div
            className="px-3 py-1.5 rounded-lg border transition-all duration-150"
            style={{
              backgroundColor: `rgba(${accentRgb}, ${0.05 + intensity * 0.15})`,
              borderColor: `rgba(${accentRgb}, ${0.2 + intensity * 0.4})`,
              boxShadow: intensity > 0.2 ? `0 0 ${intensity * 12}px rgba(${accentRgb}, ${intensity * 0.2})` : 'none',
            }}
          >
            <span
              className="text-sm font-mono tabular-nums"
              style={{ color: accentColor }}
            >
              ×{multiplication.toFixed(2)}
            </span>
          </div>
          <div
            className="w-12 h-px transition-all duration-150"
            style={{
              backgroundColor: `rgba(${accentRgb}, ${0.15 + intensity * 0.5})`,
              boxShadow: intensity > 0.2 ? `0 0 ${intensity * 8}px rgba(${accentRgb}, ${intensity * 0.4})` : 'none',
            }}
          />
          <div
            className="w-0 h-0 border-t-4 border-b-4 border-l-8 transition-all duration-150"
            style={{
              borderTopColor: 'transparent',
              borderBottomColor: 'transparent',
              borderLeftColor: accentColor,
              filter: intensity > 0.2 ? `drop-shadow(0 0 ${intensity * 6}px ${accentColor})` : 'none',
            }}
          />
        </div>
        <span className="text-xs text-gray-600">Ratio × Final</span>
      </div>

      <div className="text-center min-w-[100px]">
        <div className="text-xs text-gray-500 uppercase tracking-widest font-light mb-2">Output</div>
        <div
          className="text-3xl font-mono font-light tabular-nums transition-all duration-150"
          style={{
            color: accentColor,
            textShadow: `0 0 ${12 + intensity * 25}px rgba(${accentRgb}, ${0.3 + intensity * 0.4})`,
          }}
        >
          {outputTorque}
          <span className="text-sm text-gray-500 ml-1">Nm</span>
        </div>
      </div>
    </div>
  );
});

export const TransmissionPage = memo(function TransmissionPage({ vehicle, simulation, accentColor, accentRgb }) {
  const { state, setThrottle } = simulation;
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const currentRatio = vehicle.transmission.ratios[state.gear - 1];
  const upshiftPct = vehicle.id === 'porsche918' ? 0.85 : 0.80;
  const shouldUpshift = state.rpm > vehicle.engine.redline * (upshiftPct - 0.05) && state.gear < vehicle.transmission.gears;
  const shouldDownshift = state.rpm < vehicle.engine.idleRpm * 2.0 && state.gear > 1 && state.throttle < 20;

  return (
    <div className="h-full overflow-hidden flex flex-col p-6 gap-4">
      <div
        className={`flex-[6] rounded-2xl border overflow-hidden transition-all duration-700 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
        style={{
          backgroundColor: 'rgba(255,255,255,0.03)',
          borderColor: 'rgba(255,255,255,0.08)',
          transitionDelay: '0ms',
        }}
      >
        <div className="h-full flex flex-col p-6">
          <SectionHeader title="Gearbox Visualization" icon={Settings} accentColor={accentColor} />

          <div className="flex-1 relative">
            <AnimatedGearbox
              currentGear={state.gear}
              totalGears={vehicle.transmission.gears}
              rpm={state.rpm}
              redline={vehicle.engine.redline}
              accentColor={accentColor}
              accentRgb={accentRgb}
            />
          </div>
        </div>
      </div>

      <div className="flex-[4] flex gap-4">
        <div
          className={`flex-1 rounded-2xl border p-6 flex flex-col transition-all duration-700 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
          style={{
            backgroundColor: 'rgba(255,255,255,0.03)',
            borderColor: 'rgba(255,255,255,0.08)',
            transitionDelay: '100ms',
          }}
        >
          <SectionHeader title="Gear Ratios" icon={Gauge} accentColor={accentColor} />
          <div className="flex-1">
            <GearRatioBarChart
              ratios={vehicle.transmission.ratios}
              currentGear={state.gear}
              accentColor={accentColor}
              accentRgb={accentRgb}
            />
          </div>
        </div>

        <div
          className={`flex-1 rounded-2xl border p-6 flex flex-col transition-all duration-700 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
          style={{
            backgroundColor: 'rgba(255,255,255,0.03)',
            borderColor: 'rgba(255,255,255,0.08)',
            transitionDelay: '200ms',
          }}
        >
          <SectionHeader title="Torque Multiplication" icon={Zap} accentColor={accentColor} />
          <div className="flex-1 flex items-center justify-center">
            <TorqueMultiplication
              inputTorque={state.torque}
              ratio={currentRatio}
              finalDrive={vehicle.transmission.finalDrive}
              accentColor={accentColor}
              accentRgb={accentRgb}
            />
          </div>
        </div>

        <div
          className={`w-[280px] flex flex-col gap-4 transition-all duration-700 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
          style={{ transitionDelay: '300ms' }}
        >
          <div
            className="flex-1 rounded-2xl border p-6 flex flex-col items-center justify-center"
            style={{
              backgroundColor: `rgba(${accentRgb}, 0.06)`,
              borderColor: `rgba(${accentRgb}, 0.15)`,
            }}
          >
            <div className="text-xs text-gray-500 uppercase tracking-widest font-light mb-3">Current Gear</div>
            <div
              className="text-8xl font-mono font-light leading-none"
              style={{
                color: accentColor,
                textShadow: `0 0 60px rgba(${accentRgb}, 0.6), 0 0 100px rgba(${accentRgb}, 0.3)`,
              }}
            >
              {state.gear}
            </div>
            <div className="flex items-center gap-4 mt-4">
              <div className="text-center">
                <div className="text-2xl font-mono font-light text-white">{currentRatio.toFixed(2)}</div>
                <div className="text-xs text-gray-600">Ratio</div>
              </div>
              <div className="w-px h-8 bg-white/10" />
              <div className="text-center">
                <div className="text-2xl font-mono font-light text-white">{Math.round(state.speed)}</div>
                <div className="text-xs text-gray-600">km/h</div>
              </div>
            </div>
          </div>

          <div
            className="rounded-2xl border p-4"
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              borderColor: 'rgba(255,255,255,0.08)',
            }}
          >
            <div className="relative h-3 bg-white/[0.06] rounded-full overflow-hidden mb-3">
              <div
                className="absolute inset-y-0 left-0 rounded-full transition-all duration-100"
                style={{
                  width: `${(state.rpm / vehicle.engine.redline) * 100}%`,
                  background: shouldUpshift
                    ? 'linear-gradient(90deg, #22c55e, #4ade80)'
                    : `linear-gradient(90deg, ${accentColor}, ${accentColor})`,
                  boxShadow: `0 0 10px ${shouldUpshift ? '#22c55e' : accentColor}`,
                }}
              />
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-green-400"
                style={{ left: `${upshiftPct * 100}%`, boxShadow: '0 0 8px #22c55e' }}
              />
            </div>

            {shouldUpshift && (
              <div className="flex items-center justify-center gap-2 py-2 rounded-lg bg-green-500/10 border border-green-500/20 animate-pulse">
                <ArrowUp className="w-4 h-4 text-green-400" />
                <span className="text-sm text-green-400 font-light tracking-wide">UPSHIFT</span>
              </div>
            )}

            {shouldDownshift && (
              <div className="flex items-center justify-center gap-2 py-2 rounded-lg bg-orange-500/10 border border-orange-500/20">
                <ArrowDown className="w-4 h-4 text-orange-400" />
                <span className="text-sm text-orange-400 font-light tracking-wide">DOWNSHIFT</span>
              </div>
            )}

            {!shouldUpshift && !shouldDownshift && (
              <div className="flex items-center justify-center gap-2 py-2 rounded-lg bg-white/[0.02]">
                <RotateCw className="w-4 h-4 text-gray-600" />
                <span className="text-sm text-gray-600 font-light">
                  {Math.round(state.rpm).toLocaleString()} RPM
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div
        className={`transition-all duration-700 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
        style={{ transitionDelay: '400ms' }}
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
