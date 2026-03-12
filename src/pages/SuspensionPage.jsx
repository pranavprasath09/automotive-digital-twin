import { useEffect, useRef, useState, useMemo } from 'react';
import { ThrottleSlider } from '../components/ThrottleSlider';
import { SectionHeader } from '../components/SectionHeader';
import { Activity, ArrowDownUp, Move, Gauge } from 'lucide-react';

// Physics-based suspension calculations
function useSuspensionPhysics(vehicle, state) {
  return useMemo(() => {
    // Static weight distribution (#20)
    // Porsche 918: mid-engine AWD → 43/57 front/rear
    // BMW M5: front-engine RWD → 53/47 front/rear
    const staticFront = vehicle.id === 'porsche918' ? 0.43 : 0.53;
    const staticRear = 1 - staticFront;

    // Weight transfer from acceleration
    const acceleration = (state.throttle / 100) * (state.torque / vehicle.engine.maxTorque);
    const braking = state.throttle === 0 && state.speed > 5 ? 0.3 : 0;

    // Longitudinal weight transfer (accel shifts rear, braking shifts front)
    const longTransfer = (acceleration * 0.15) - (braking * 0.2);
    const frontWeight = Math.max(20, Math.min(80, (staticFront - longTransfer) * 100));
    const rearWeight = 100 - frontWeight;

    // Pitch angle: positive = nose up (acceleration), negative = nose down (braking)
    const pitch = (acceleration * 3.5) - (braking * 5.0);

    // Roll angle: derived from lateral acceleration estimate (#17)
    const speedFactor = state.speed / vehicle.maxSpeed;
    const lateralG = speedFactor * Math.sin(Date.now() / 3000) * 0.8;
    const roll = lateralG * 4.0;

    // Yaw rate: derived from speed and simulated steering input (#17)
    const yawRate = lateralG * (state.speed / 100) * 15;

    // Spring compression per corner (mm) — actually varies (#19)
    const baseCompression = 10;
    const accelCompression = acceleration * 20;

    const fl = baseCompression + (braking * 15) - (accelCompression * 0.3) + (lateralG > 0 ? Math.abs(lateralG) * 10 : 0);
    const fr = baseCompression + (braking * 15) - (accelCompression * 0.3) + (lateralG < 0 ? Math.abs(lateralG) * 10 : 0);
    const rl = baseCompression - (braking * 5) + (accelCompression * 0.5) + (lateralG > 0 ? Math.abs(lateralG) * 8 : 0);
    const rr = baseCompression - (braking * 5) + (accelCompression * 0.5) + (lateralG < 0 ? Math.abs(lateralG) * 8 : 0);

    return {
      frontWeight: Math.round(frontWeight),
      rearWeight: Math.round(rearWeight),
      pitch,
      roll,
      yawRate,
      springs: {
        fl: Math.max(2, fl),
        fr: Math.max(2, fr),
        rl: Math.max(2, rl),
        rr: Math.max(2, rr),
      },
      lateralG,
    };
  }, [vehicle, state.throttle, state.torque, state.speed]);
}

// Animated car with springs that compress/expand (#19), proper RAF cleanup (#18)
function AnimatedCarVisualization({ vehicle, state, suspension, accentColor, accentRgb }) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    const displayWidth = canvas.offsetWidth;
    const displayHeight = canvas.offsetHeight;
    canvas.width = displayWidth * dpr;
    canvas.height = displayHeight * dpr;
    ctx.scale(dpr, dpr);

    const width = displayWidth;
    const height = displayHeight;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const carCenterX = width / 2;
      const carCenterY = height / 2;
      const carWidth = Math.min(width * 0.5, 260);
      const carHeight = carWidth * 0.55;

      // Draw car body with pitch tilt
      ctx.save();
      ctx.translate(carCenterX, carCenterY);
      ctx.rotate((suspension.pitch * Math.PI) / 180 * 0.3);

      // Car body
      ctx.beginPath();
      ctx.roundRect(-carWidth / 2, -carHeight / 2, carWidth, carHeight, 15);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.strokeStyle = `rgba(${accentRgb}, 0.3)`;
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();

      // Cockpit
      ctx.beginPath();
      ctx.roundRect(-carWidth * 0.25, -carHeight * 0.3, carWidth * 0.5, carHeight * 0.6, 8);
      ctx.fillStyle = `rgba(${accentRgb}, 0.08)`;
      ctx.fill();

      // Grille lines
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(carWidth / 2 - 10, -carHeight * 0.25 + i * 10);
        ctx.lineTo(carWidth / 2 + 5, -carHeight * 0.25 + i * 10);
        ctx.strokeStyle = `rgba(${accentRgb}, 0.3)`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.restore();

      // Corner positions
      const corners = [
        { label: 'FL', x: carCenterX - carWidth / 2 - 40, y: carCenterY - carHeight / 2 - 20, spring: suspension.springs.fl },
        { label: 'FR', x: carCenterX + carWidth / 2 + 40, y: carCenterY - carHeight / 2 - 20, spring: suspension.springs.fr },
        { label: 'RL', x: carCenterX - carWidth / 2 - 40, y: carCenterY + carHeight / 2 + 20, spring: suspension.springs.rl },
        { label: 'RR', x: carCenterX + carWidth / 2 + 40, y: carCenterY + carHeight / 2 + 20, spring: suspension.springs.rr },
      ];

      // Draw springs that compress/expand (#19)
      corners.forEach(corner => {
        const maxCompression = 40;
        const compressionNorm = Math.min(1, corner.spring / maxCompression);
        const springHeight = 50 - compressionNorm * 25;
        const coils = 5;
        const coilSpacing = springHeight / coils;

        // Connection line
        ctx.beginPath();
        ctx.moveTo(corner.x, corner.y);
        ctx.lineTo(corner.x > carCenterX ? carCenterX + carWidth / 2 : carCenterX - carWidth / 2, corner.y);
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Zigzag coils
        ctx.beginPath();
        const springStartY = corner.y - springHeight / 2;
        const zigzagWidth = 12;
        ctx.moveTo(corner.x, springStartY);
        for (let i = 0; i < coils; i++) {
          const y1 = springStartY + i * coilSpacing + coilSpacing * 0.5;
          const y2 = springStartY + (i + 1) * coilSpacing;
          const direction = i % 2 === 0 ? 1 : -1;
          ctx.lineTo(corner.x + zigzagWidth * direction, y1);
          ctx.lineTo(corner.x, y2);
        }
        const springColor = compressionNorm > 0.7 ? '#ff6b00' : compressionNorm > 0.4 ? '#ffcc00' : accentColor;
        ctx.strokeStyle = springColor;
        ctx.lineWidth = 2.5;
        ctx.shadowColor = springColor;
        ctx.shadowBlur = 8;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Value
        ctx.font = 'bold 14px monospace';
        ctx.fillStyle = springColor;
        ctx.textAlign = 'center';
        ctx.fillText(`${corner.spring.toFixed(0)}mm`, corner.x, corner.y + springHeight / 2 + 20);

        // Label
        ctx.font = '11px system-ui';
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.fillText(corner.label, corner.x, corner.y - springHeight / 2 - 10);

        // Wheel
        ctx.beginPath();
        ctx.arc(corner.x, corner.y, 16, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.strokeStyle = `rgba(${accentRgb}, 0.3)`;
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();
      });

      // Weight transfer arrows
      const arrowSize = 15;
      if (state.throttle > 20) {
        ctx.beginPath();
        ctx.moveTo(carCenterX, carCenterY + carHeight / 2 + 35);
        ctx.lineTo(carCenterX - arrowSize, carCenterY + carHeight / 2 + 25);
        ctx.lineTo(carCenterX + arrowSize, carCenterY + carHeight / 2 + 25);
        ctx.closePath();
        ctx.fillStyle = accentColor;
        ctx.shadowColor = accentColor;
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.shadowBlur = 0;
      } else if (state.throttle === 0 && state.speed > 5) {
        ctx.beginPath();
        ctx.moveTo(carCenterX, carCenterY - carHeight / 2 - 35);
        ctx.lineTo(carCenterX - arrowSize, carCenterY - carHeight / 2 - 25);
        ctx.lineTo(carCenterX + arrowSize, carCenterY - carHeight / 2 - 25);
        ctx.closePath();
        ctx.fillStyle = '#ff6b00';
        ctx.shadowColor = '#ff6b00';
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    animationRef.current = requestAnimationFrame(draw);

    // Proper cleanup on every re-render (#18)
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [vehicle, state, suspension, accentColor, accentRgb]);

  return <canvas ref={canvasRef} className="w-full h-full" />;
}

// SVG Dial for pitch/roll/yaw (#17)
function DynamicsDial({ value, maxValue, label, unit, accentColor, accentRgb }) {
  const normalizedAngle = (value / maxValue) * 90;
  const radius = 45;

  return (
    <div
      className="rounded-2xl border p-4 flex flex-col items-center"
      style={{
        backgroundColor: 'rgba(255,255,255,0.03)',
        borderColor: 'rgba(255,255,255,0.08)',
      }}
    >
      <span className="text-xs text-gray-500 uppercase tracking-widest font-light mb-3">{label}</span>
      <svg width="100" height="100" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
        <line x1="15" y1="50" x2="85" y2="50" stroke="rgba(255,255,255,0.1)" strokeWidth="1" strokeDasharray="4 4" />
        <g transform={`rotate(${normalizedAngle}, 50, 50)`}>
          <line
            x1="50"
            y1="50"
            x2="50"
            y2="10"
            stroke={Math.abs(value) > maxValue * 0.6 ? '#ff6b00' : accentColor}
            strokeWidth="3"
            strokeLinecap="round"
            style={{
              filter: `drop-shadow(0 0 4px ${Math.abs(value) > maxValue * 0.6 ? '#ff6b00' : accentColor})`,
              transition: 'all 0.15s ease-out',
            }}
          />
        </g>
        <circle cx="50" cy="50" r="4" fill={accentColor} />
      </svg>
      <div className="flex items-center gap-1 mt-2">
        <span
          className="text-lg font-mono font-light"
          style={{
            color: Math.abs(value) > maxValue * 0.6 ? '#ff6b00' : accentColor,
            textShadow: `0 0 10px rgba(${accentRgb}, 0.4)`,
          }}
        >
          {value.toFixed(1)}
        </span>
        <span className="text-xs text-gray-500">{unit}</span>
      </div>
    </div>
  );
}

export function SuspensionPage({ vehicle, simulation, accentColor, accentRgb }) {
  const { state, setThrottle } = simulation;
  const [isVisible, setIsVisible] = useState(false);
  const suspension = useSuspensionPhysics(vehicle, state);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div className="h-full overflow-hidden flex flex-col p-6 gap-4">
      <div className="flex-1 flex gap-4">
        {/* Main car visualization */}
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
            <SectionHeader title="Suspension & Weight Transfer" icon={Activity} accentColor={accentColor} />
            <div className="flex-1">
              <AnimatedCarVisualization
                vehicle={vehicle}
                state={state}
                suspension={suspension}
                accentColor={accentColor}
                accentRgb={accentRgb}
              />
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div className="flex-[4] flex flex-col gap-4">
          {/* Weight distribution (#20) */}
          <div
            className={`rounded-2xl border p-6 transition-all duration-700 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              borderColor: 'rgba(255,255,255,0.08)',
              transitionDelay: '100ms',
            }}
          >
            <SectionHeader title="Weight Distribution" icon={ArrowDownUp} accentColor={accentColor} />

            <div className="flex items-center gap-4">
              <div className="flex-1 text-center">
                <div
                  className="text-4xl font-mono font-light"
                  style={{ color: accentColor, textShadow: `0 0 20px rgba(${accentRgb}, 0.4)` }}
                >
                  {suspension.frontWeight}%
                </div>
                <div className="text-xs text-gray-500 mt-2 uppercase tracking-widest">Front</div>
              </div>

              <div className="flex-[2]">
                <div className="h-4 bg-white/5 rounded-full overflow-hidden flex">
                  <div
                    className="h-full rounded-l-full transition-all duration-300"
                    style={{
                      width: `${suspension.frontWeight}%`,
                      background: `linear-gradient(90deg, ${accentColor}, rgba(${accentRgb}, 0.6))`,
                      boxShadow: `0 0 10px ${accentColor}`,
                    }}
                  />
                  <div
                    className="h-full rounded-r-full transition-all duration-300"
                    style={{
                      width: `${suspension.rearWeight}%`,
                      background: 'linear-gradient(90deg, rgba(255,107,0,0.6), #ff6b00)',
                      boxShadow: '0 0 10px #ff6b00',
                    }}
                  />
                </div>
              </div>

              <div className="flex-1 text-center">
                <div
                  className="text-4xl font-mono font-light text-orange-400"
                  style={{ textShadow: '0 0 20px rgba(255,107,0,0.4)' }}
                >
                  {suspension.rearWeight}%
                </div>
                <div className="text-xs text-gray-500 mt-2 uppercase tracking-widest">Rear</div>
              </div>
            </div>
          </div>

          {/* Dynamics dials (#17) */}
          <div
            className={`flex-1 transition-all duration-700 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
            style={{ transitionDelay: '200ms' }}
          >
            <div className="grid grid-cols-3 gap-4 h-full">
              <DynamicsDial
                value={suspension.pitch}
                maxValue={8}
                label="Pitch"
                unit="deg"
                accentColor={accentColor}
                accentRgb={accentRgb}
              />
              <DynamicsDial
                value={suspension.roll}
                maxValue={5}
                label="Roll"
                unit="deg"
                accentColor={accentColor}
                accentRgb={accentRgb}
              />
              <DynamicsDial
                value={suspension.yawRate}
                maxValue={20}
                label="Yaw"
                unit="deg/s"
                accentColor={accentColor}
                accentRgb={accentRgb}
              />
            </div>
          </div>

          {/* Spring compression */}
          <div
            className={`rounded-2xl border p-6 transition-all duration-700 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              borderColor: 'rgba(255,255,255,0.08)',
              transitionDelay: '300ms',
            }}
          >
            <SectionHeader title="Spring Compression" icon={Gauge} accentColor={accentColor} />

            <div className="grid grid-cols-4 gap-4">
              {[
                { label: 'FL', value: suspension.springs.fl },
                { label: 'FR', value: suspension.springs.fr },
                { label: 'RL', value: suspension.springs.rl },
                { label: 'RR', value: suspension.springs.rr },
              ].map(corner => {
                const maxComp = 40;
                const pct = Math.min(100, (corner.value / maxComp) * 100);
                const color = pct > 70 ? '#ff6b00' : pct > 40 ? '#ffcc00' : accentColor;
                return (
                  <div key={corner.label} className="text-center">
                    <span className="text-xs text-gray-500 uppercase">{corner.label}</span>
                    <div className="h-20 mt-2 bg-white/5 rounded-lg overflow-hidden flex flex-col-reverse">
                      <div
                        className="w-full rounded-t-lg transition-all duration-200"
                        style={{
                          height: `${pct}%`,
                          backgroundColor: color,
                          boxShadow: `0 0 10px ${color}`,
                        }}
                      />
                    </div>
                    <span
                      className="text-sm font-mono mt-2 inline-block"
                      style={{ color }}
                    >
                      {corner.value.toFixed(0)}mm
                    </span>
                  </div>
                );
              })}
            </div>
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
}
