import { useEffect, useRef, useMemo, useState } from 'react';
import { ThrottleSlider } from '../components/ThrottleSlider';
import { Activity, ArrowUp, RotateCw, Move3D, Gauge } from 'lucide-react';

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

function AnimatedCarVisualization({ throttle, speed, suspensionData, accentColor, accentRgb }) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    canvas.width = canvas.offsetWidth * dpr;
    canvas.height = canvas.offsetHeight * dpr;
    ctx.scale(dpr, dpr);

    const width = canvas.offsetWidth;
    const height = canvas.offsetHeight;

    const animate = () => {
      timeRef.current += 0.016;
      ctx.clearRect(0, 0, width, height);

      // Car dimensions - much larger
      const carWidth = width * 0.35;
      const carHeight = height * 0.7;
      const carX = width / 2 - carWidth / 2;
      const carY = height / 2 - carHeight / 2;

      // Background glow
      const bgGradient = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, height / 2);
      bgGradient.addColorStop(0, `rgba(${accentRgb}, 0.05)`);
      bgGradient.addColorStop(1, 'transparent');
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, width, height);

      // Draw car body outline
      ctx.strokeStyle = `rgba(${accentRgb}, 0.3)`;
      ctx.lineWidth = 2;
      ctx.fillStyle = 'rgba(255,255,255,0.02)';

      // Main body
      ctx.beginPath();
      ctx.roundRect(carX, carY, carWidth, carHeight, 30);
      ctx.fill();
      ctx.stroke();

      // Cockpit area
      const cockpitY = carY + carHeight * 0.35;
      const cockpitHeight = carHeight * 0.25;
      ctx.beginPath();
      ctx.roundRect(carX + carWidth * 0.15, cockpitY, carWidth * 0.7, cockpitHeight, 15);
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fill();
      ctx.strokeStyle = `rgba(${accentRgb}, 0.15)`;
      ctx.stroke();

      // Front grille lines
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(carX + carWidth * 0.2, carY + 25 + i * 12);
        ctx.lineTo(carX + carWidth * 0.8, carY + 25 + i * 12);
        ctx.strokeStyle = `rgba(${accentRgb}, 0.2)`;
        ctx.stroke();
      }

      // Calculate spring bounce based on load
      const bounceAmplitude = throttle * 0.03;
      const bouncePhase = timeRef.current * 8;

      // Wheel configurations
      const wheelWidth = carWidth * 0.22;
      const wheelHeight = carHeight * 0.12;
      const springHeight = carHeight * 0.18;

      const corners = [
        {
          x: carX - wheelWidth * 0.3,
          y: carY + carHeight * 0.08,
          load: suspensionData.frontLeft.load,
          compression: suspensionData.frontLeft.compression,
          label: 'FL',
          bounce: Math.sin(bouncePhase) * bounceAmplitude * (1 - throttle / 200)
        },
        {
          x: carX + carWidth - wheelWidth * 0.7,
          y: carY + carHeight * 0.08,
          load: suspensionData.frontRight.load,
          compression: suspensionData.frontRight.compression,
          label: 'FR',
          bounce: Math.sin(bouncePhase + 0.2) * bounceAmplitude * (1 - throttle / 200)
        },
        {
          x: carX - wheelWidth * 0.3,
          y: carY + carHeight - wheelHeight - carHeight * 0.08,
          load: suspensionData.rearLeft.load,
          compression: suspensionData.rearLeft.compression,
          label: 'RL',
          bounce: Math.sin(bouncePhase + 0.4) * bounceAmplitude * (1 + throttle / 200)
        },
        {
          x: carX + carWidth - wheelWidth * 0.7,
          y: carY + carHeight - wheelHeight - carHeight * 0.08,
          load: suspensionData.rearRight.load,
          compression: suspensionData.rearRight.compression,
          label: 'RR',
          bounce: Math.sin(bouncePhase + 0.6) * bounceAmplitude * (1 + throttle / 200)
        },
      ];

      // Draw springs and wheels
      corners.forEach((corner, i) => {
        const isRear = i >= 2;
        const loadIntensity = corner.load / (suspensionData.frontLeft.load + suspensionData.rearLeft.load) * 2;
        const springCompress = corner.compression / 100;

        // Animated spring
        const springX = corner.x + wheelWidth / 2;
        const springTop = corner.y - springHeight - 10 + corner.bounce * 10;
        const springBottom = corner.y + corner.bounce * 5;
        const actualSpringHeight = springBottom - springTop;
        const coils = 5;

        ctx.beginPath();
        ctx.moveTo(springX - 8, springTop);
        for (let c = 0; c <= coils; c++) {
          const progress = c / coils;
          const y = springTop + progress * actualSpringHeight;
          const xOffset = (c % 2 === 0 ? -1 : 1) * (8 + springCompress * 4);
          if (c === 0) {
            ctx.lineTo(springX + xOffset, y);
          } else {
            ctx.lineTo(springX + xOffset, y);
          }
        }
        ctx.lineTo(springX, springBottom);
        ctx.strokeStyle = loadIntensity > 0.55 ? '#ff6b00' : accentColor;
        ctx.lineWidth = 3;
        ctx.stroke();

        // Spring glow
        if (loadIntensity > 0.5) {
          ctx.shadowColor = loadIntensity > 0.55 ? '#ff6b00' : accentColor;
          ctx.shadowBlur = 15;
          ctx.stroke();
          ctx.shadowBlur = 0;
        }

        // Wheel with animated position
        const wheelY = corner.y + corner.bounce * 8;
        ctx.fillStyle = `rgba(${accentRgb}, ${0.2 + loadIntensity * 0.3})`;
        ctx.strokeStyle = loadIntensity > 0.55 ? '#ff6b00' : accentColor;
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.roundRect(corner.x, wheelY, wheelWidth, wheelHeight, 8);
        ctx.fill();
        ctx.shadowColor = loadIntensity > 0.55 ? '#ff6b00' : accentColor;
        ctx.shadowBlur = 10 + loadIntensity * 15;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Load percentage on wheel
        ctx.font = 'bold 14px Inter, system-ui';
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.fillText(`${Math.round(corner.compression)}%`, corner.x + wheelWidth / 2, wheelY + wheelHeight / 2 + 5);
      });

      // Draw force vectors (weight transfer arrows)
      if (throttle > 5) {
        const arrowLength = throttle * 0.8;
        const centerX = width / 2;
        const centerY = height / 2;

        // Draw weight transfer arrow (rear)
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(centerX, centerY + arrowLength);
        ctx.strokeStyle = '#ff6b00';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#ff6b00';
        ctx.shadowBlur = 10;
        ctx.stroke();

        // Arrow head
        ctx.beginPath();
        ctx.moveTo(centerX, centerY + arrowLength + 10);
        ctx.lineTo(centerX - 8, centerY + arrowLength - 5);
        ctx.lineTo(centerX + 8, centerY + arrowLength - 5);
        ctx.closePath();
        ctx.fillStyle = '#ff6b00';
        ctx.fill();
        ctx.shadowBlur = 0;

        // Label
        ctx.font = '12px Inter, system-ui';
        ctx.fillStyle = '#ff6b00';
        ctx.textAlign = 'center';
        ctx.fillText('WEIGHT TRANSFER', centerX, centerY + arrowLength + 30);
      }

      // Center of gravity
      const cogX = width / 2;
      const cogY = height / 2 + (throttle / 100) * 30;

      ctx.beginPath();
      ctx.arc(cogX, cogY, 12, 0, Math.PI * 2);
      ctx.fillStyle = accentColor;
      ctx.shadowColor = accentColor;
      ctx.shadowBlur = 20;
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.font = 'bold 8px Inter, system-ui';
      ctx.fillStyle = '#0a0a0f';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('CoG', cogX, cogY);

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [throttle, speed, suspensionData, accentColor, accentRgb]);

  return <canvas ref={canvasRef} className="w-full h-full" />;
}

function DynamicsDial({ label, value, max, unit, icon: Icon, accentColor, accentRgb }) {
  const normalizedValue = Math.abs(value) / max;
  const rotation = value;

  return (
    <div className="flex flex-col items-center">
      <div className="text-xs text-gray-500 uppercase tracking-widest font-light mb-3 flex items-center gap-2">
        <Icon className="w-3.5 h-3.5 opacity-60" style={{ color: accentColor }} />
        {label}
      </div>

      {/* Large dial */}
      <div className="relative">
        <svg width="140" height="140" viewBox="0 0 140 140">
          {/* Background circle */}
          <circle
            cx="70"
            cy="70"
            r="60"
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="4"
          />

          {/* Tick marks */}
          {[-60, -30, 0, 30, 60].map((angle) => (
            <line
              key={angle}
              x1={70 + Math.cos((angle - 90) * Math.PI / 180) * 48}
              y1={70 + Math.sin((angle - 90) * Math.PI / 180) * 48}
              x2={70 + Math.cos((angle - 90) * Math.PI / 180) * 56}
              y2={70 + Math.sin((angle - 90) * Math.PI / 180) * 56}
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="2"
            />
          ))}

          {/* Horizon line */}
          <line
            x1="20"
            y1="70"
            x2="120"
            y2="70"
            stroke={`rgba(${accentRgb}, 0.3)`}
            strokeWidth="1"
            strokeDasharray="4,4"
          />

          {/* Moving indicator bar */}
          <g transform={`rotate(${rotation}, 70, 70)`}>
            <rect
              x="25"
              y="68"
              width="90"
              height="4"
              rx="2"
              fill={accentColor}
              filter={`drop-shadow(0 0 8px ${accentColor})`}
            />
            <circle
              cx="70"
              cy="70"
              r="8"
              fill={accentColor}
              filter={`drop-shadow(0 0 10px ${accentColor})`}
            />
          </g>
        </svg>

        {/* Value display */}
        <div className="absolute inset-0 flex items-center justify-center pt-16">
          <div className="text-center">
            <span
              className="text-3xl font-mono font-light"
              style={{ color: accentColor, textShadow: `0 0 20px rgba(${accentRgb}, 0.5)` }}
            >
              {value.toFixed(1)}
            </span>
            <span className="text-sm text-gray-500 ml-1">{unit}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function SpringCompression({ corner, label, accentColor, accentRgb }) {
  const { compression, load } = corner;
  const isHighLoad = compression > 60;

  return (
    <div
      className="rounded-xl p-4 border flex flex-col"
      style={{
        backgroundColor: 'rgba(255,255,255,0.02)',
        borderColor: isHighLoad ? 'rgba(255,107,0,0.3)' : 'rgba(255,255,255,0.06)',
      }}
    >
      <div className="text-[10px] text-gray-500 uppercase tracking-widest font-light mb-2">{label}</div>

      {/* Vertical spring visualization */}
      <div className="flex-1 flex items-center gap-3">
        <div className="relative w-8 h-full min-h-[80px] bg-white/[0.03] rounded-lg overflow-hidden">
          {/* Compression fill */}
          <div
            className="absolute bottom-0 left-0 right-0 rounded-lg transition-all duration-150"
            style={{
              height: `${compression}%`,
              backgroundColor: isHighLoad ? '#ff6b00' : accentColor,
              boxShadow: `0 0 15px ${isHighLoad ? '#ff6b00' : accentColor}`,
            }}
          />

          {/* Spring coil lines */}
          <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
            {[0, 1, 2, 3, 4].map((i) => (
              <path
                key={i}
                d={`M 4 ${20 + i * 15}% Q 16 ${15 + i * 15}%, 28 ${20 + i * 15}%`}
                fill="none"
                stroke="rgba(255,255,255,0.15)"
                strokeWidth="1.5"
              />
            ))}
          </svg>
        </div>

        <div className="flex-1 space-y-2">
          <div>
            <div className="text-xs text-gray-600">Compress</div>
            <div
              className="text-lg font-mono font-light"
              style={{ color: isHighLoad ? '#ff6b00' : accentColor }}
            >
              {compression.toFixed(0)}%
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-600">Load</div>
            <div className="text-lg font-mono font-light text-white">
              {load.toFixed(0)} kg
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SuspensionPage({ vehicle, simulation, accentColor, accentRgb }) {
  const { state, setThrottle } = simulation;
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Calculate suspension dynamics
  const suspensionData = useMemo(() => {
    const acceleration = state.throttle / 100;
    const baseWeight = vehicle.weight / 4;

    const longitudinalTransfer = acceleration * vehicle.weight * 0.15;

    const frontLeft = {
      load: baseWeight - longitudinalTransfer / 2,
      compression: 30 + (1 - acceleration) * 20,
    };
    const frontRight = {
      load: baseWeight - longitudinalTransfer / 2,
      compression: 30 + (1 - acceleration) * 20,
    };
    const rearLeft = {
      load: baseWeight + longitudinalTransfer / 2,
      compression: 30 + acceleration * 40,
    };
    const rearRight = {
      load: baseWeight + longitudinalTransfer / 2,
      compression: 30 + acceleration * 40,
    };

    const pitch = -acceleration * 5;
    const roll = 0;
    const yaw = 0;

    return { frontLeft, frontRight, rearLeft, rearRight, pitch, roll, yaw };
  }, [state.throttle, vehicle.weight]);

  const frontWeight = (50 - state.throttle * 0.15);
  const rearWeight = (50 + state.throttle * 0.15);

  return (
    <div className="h-full flex flex-col p-6 gap-4">
      {/* Main row */}
      <div className="flex-1 flex gap-4">
        {/* Left - Large car visualization */}
        <div
          className={`flex-[5] rounded-2xl border overflow-hidden transition-all duration-700 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
          style={{
            backgroundColor: 'rgba(255,255,255,0.03)',
            borderColor: 'rgba(255,255,255,0.08)',
            transitionDelay: '0ms',
          }}
        >
          <div className="h-full flex flex-col p-6">
            <SectionHeader title="Weight Transfer Visualization" icon={Activity} accentColor={accentColor} accentRgb={accentRgb} />

            <div className="flex-1">
              <AnimatedCarVisualization
                throttle={state.throttle}
                speed={state.speed}
                suspensionData={suspensionData}
                accentColor={accentColor}
                accentRgb={accentRgb}
              />
            </div>

            {/* Weight distribution bar */}
            <div className="mt-4">
              <div className="flex justify-between text-xs text-gray-500 font-light tracking-wide mb-2">
                <span>Front {frontWeight.toFixed(1)}%</span>
                <span>Rear {rearWeight.toFixed(1)}%</span>
              </div>
              <div className="h-3 bg-white/[0.06] rounded-full flex overflow-hidden">
                <div
                  className="h-full transition-all duration-150"
                  style={{
                    width: `${frontWeight}%`,
                    backgroundColor: accentColor,
                    boxShadow: `0 0 10px ${accentColor}`,
                  }}
                />
                <div
                  className="h-full transition-all duration-150"
                  style={{
                    width: `${rearWeight}%`,
                    backgroundColor: '#ff6b00',
                    boxShadow: '0 0 10px #ff6b00',
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Center - Dynamics dials */}
        <div
          className={`w-[200px] flex flex-col gap-4 transition-all duration-700 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
          style={{ transitionDelay: '100ms' }}
        >
          {/* Pitch */}
          <div
            className="flex-1 rounded-2xl border p-4 flex items-center justify-center"
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              borderColor: 'rgba(255,255,255,0.08)',
            }}
          >
            <DynamicsDial
              label="Pitch"
              value={suspensionData.pitch}
              max={10}
              unit="deg"
              icon={ArrowUp}
              accentColor={accentColor}
              accentRgb={accentRgb}
            />
          </div>

          {/* Roll */}
          <div
            className="flex-1 rounded-2xl border p-4 flex items-center justify-center"
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              borderColor: 'rgba(255,255,255,0.08)',
            }}
          >
            <DynamicsDial
              label="Roll"
              value={suspensionData.roll}
              max={10}
              unit="deg"
              icon={RotateCw}
              accentColor={accentColor}
              accentRgb={accentRgb}
            />
          </div>

          {/* Yaw */}
          <div
            className="flex-1 rounded-2xl border p-4 flex items-center justify-center"
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              borderColor: 'rgba(255,255,255,0.08)',
            }}
          >
            <DynamicsDial
              label="Yaw"
              value={suspensionData.yaw}
              max={10}
              unit="deg"
              icon={Move3D}
              accentColor={accentColor}
              accentRgb={accentRgb}
            />
          </div>
        </div>

        {/* Right - Spring compressions */}
        <div
          className={`flex-[3] flex flex-col gap-4 transition-all duration-700 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
          style={{ transitionDelay: '200ms' }}
        >
          <SectionHeader title="Spring Compression" icon={Gauge} accentColor={accentColor} accentRgb={accentRgb} />

          <div className="grid grid-cols-2 gap-3 flex-1">
            <SpringCompression
              corner={suspensionData.frontLeft}
              label="Front Left"
              accentColor={accentColor}
              accentRgb={accentRgb}
            />
            <SpringCompression
              corner={suspensionData.frontRight}
              label="Front Right"
              accentColor={accentColor}
              accentRgb={accentRgb}
            />
            <SpringCompression
              corner={suspensionData.rearLeft}
              label="Rear Left"
              accentColor={accentColor}
              accentRgb={accentRgb}
            />
            <SpringCompression
              corner={suspensionData.rearRight}
              label="Rear Right"
              accentColor={accentColor}
              accentRgb={accentRgb}
            />
          </div>

          {/* Traction */}
          <div
            className="rounded-2xl border p-4"
            style={{
              backgroundColor: `rgba(${state.traction < 75 ? '255,51,51' : state.traction < 90 ? '255,107,0' : '34,197,94'}, 0.06)`,
              borderColor: `rgba(${state.traction < 75 ? '255,51,51' : state.traction < 90 ? '255,107,0' : '34,197,94'}, 0.15)`,
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-gray-500 uppercase tracking-widest font-light mb-1">Traction</div>
                <div className="h-2 w-24 bg-white/[0.06] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-150"
                    style={{
                      width: `${state.traction}%`,
                      backgroundColor: state.traction < 75 ? '#ff3333' : state.traction < 90 ? '#ff6b00' : '#22c55e',
                      boxShadow: `0 0 10px ${state.traction < 75 ? '#ff3333' : state.traction < 90 ? '#ff6b00' : '#22c55e'}`,
                    }}
                  />
                </div>
              </div>
              <div
                className="text-4xl font-mono font-light"
                style={{
                  color: state.traction < 75 ? '#ff3333' : state.traction < 90 ? '#ff6b00' : '#22c55e',
                  textShadow: `0 0 20px ${state.traction < 75 ? 'rgba(255,51,51,0.4)' : state.traction < 90 ? 'rgba(255,107,0,0.4)' : 'rgba(34,197,94,0.4)'}`,
                }}
              >
                {state.traction.toFixed(0)}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Throttle slider */}
      <div
        className={`transition-all duration-700 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
        style={{ transitionDelay: '300ms' }}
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
