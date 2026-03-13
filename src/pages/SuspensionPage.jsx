import { useEffect, useRef, useState, useCallback, memo } from 'react';
import { ThrottleSlider } from '../components/ThrottleSlider';
import { SectionHeader } from '../components/SectionHeader';
import { Activity, ArrowDownUp, Move, Gauge } from 'lucide-react';

// Full-panel bird's eye car diagram with helix coil springs
// Own RAF loop — reads latest values from refs, runs every frame
const AnimatedCarVisualization = memo(function AnimatedCarVisualization({ vehicle, state, suspension, accentColor, accentRgb }) {
  const canvasRef = useRef(null);
  const sizeRef = useRef({ width: 0, height: 0 });
  const animationRef = useRef(null);

  // Refs for latest values — RAF loop reads these, never in deps
  const stateRef = useRef(state);
  const suspensionRef = useRef(suspension);
  const vehicleRef = useRef(vehicle);
  const accentColorRef = useRef(accentColor);
  const accentRgbRef = useRef(accentRgb);

  // Keep refs in sync with props
  stateRef.current = state;
  suspensionRef.current = suspension;
  vehicleRef.current = vehicle;
  accentColorRef.current = accentColor;
  accentRgbRef.current = accentRgb;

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

    const resizeObserver = new ResizeObserver(() => setupCanvas());
    resizeObserver.observe(canvas);

    return () => resizeObserver.disconnect();
  }, []);

  // Continuous RAF animation loop — empty deps, runs forever
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const animate = () => {
      const { width, height } = sizeRef.current;
      if (!width || !height) {
        animationRef.current = requestAnimationFrame(animate);
        return;
      }

      const st = stateRef.current;
      const v = vehicleRef.current;
      const accent = accentColorRef.current;
      const rgb = accentRgbRef.current;

      // ── Compute live suspension physics inside RAF (uses Date.now for lateral G) ──
      const staticFront = v.id === 'porsche918' ? 0.43 : 0.53;
      const acceleration = (st.throttle / 100) * (st.torque / v.engine.maxTorque);
      const braking = st.throttle === 0 && st.speed > 5 ? 0.3 : 0;
      const longTransfer = (acceleration * 0.15) - (braking * 0.2);
      const frontWeight = Math.max(20, Math.min(80, (staticFront - longTransfer) * 100));
      const rearWeight = 100 - frontWeight;

      const pitch = (acceleration * 5.0) - (braking * 7.0); // more dramatic
      const speedFactor = st.speed / (v.maxSpeed || 340);
      const lateralG = speedFactor * Math.sin(Date.now() / 2500) * 1.0; // live, continuous
      const roll = lateralG * 6.0; // more dramatic

      const baseCompression = 10;
      const accelCompression = acceleration * 30; // more dramatic
      const fl = Math.max(2, baseCompression + (braking * 20) - (accelCompression * 0.4) + (lateralG > 0 ? Math.abs(lateralG) * 15 : 0));
      const fr = Math.max(2, baseCompression + (braking * 20) - (accelCompression * 0.4) + (lateralG < 0 ? Math.abs(lateralG) * 15 : 0));
      const rl = Math.max(2, baseCompression - (braking * 8) + (accelCompression * 0.7) + (lateralG > 0 ? Math.abs(lateralG) * 12 : 0));
      const rr = Math.max(2, baseCompression - (braking * 8) + (accelCompression * 0.7) + (lateralG < 0 ? Math.abs(lateralG) * 12 : 0));

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;

      // Car fills panel
      const carW = width * 0.38;
      const carH = height * 0.6;
      const frontW = carW * 0.82;
      const rearW = carW;
      const cornerR = carW * 0.12;

      // Wheel dimensions
      const wheelW = carW * 0.13;
      const wheelH = carH * 0.13;
      const wheelR = wheelW * 0.2;
      const wheelInset = carW * 0.06;
      const wheelYInset = carH * 0.06;

      // ── Draw car body with pitch + roll rotation ──
      ctx.save();
      ctx.translate(cx, cy);
      // Combine pitch (front-back tilt) and roll (side tilt)
      const rollRad = (roll * Math.PI) / 180 * 0.25;
      ctx.rotate(rollRad);

      const halfRear = rearW / 2;
      const halfFront = frontW / 2;
      const halfH = carH / 2;

      // Pitch visual: shift car body up/down slightly
      const pitchOffset = pitch * 2.5;
      ctx.translate(0, -pitchOffset);

      // Main body shape — tapered front
      ctx.beginPath();
      ctx.moveTo(-halfRear + cornerR, halfH);
      ctx.lineTo(halfRear - cornerR, halfH);
      ctx.arcTo(halfRear, halfH, halfRear, halfH - cornerR, cornerR);
      ctx.lineTo(halfFront, -halfH + cornerR * 1.5);
      ctx.arcTo(halfFront, -halfH, halfFront - cornerR * 1.5, -halfH, cornerR * 1.5);
      ctx.lineTo(-halfFront + cornerR * 1.5, -halfH);
      ctx.arcTo(-halfFront, -halfH, -halfFront, -halfH + cornerR * 1.5, cornerR * 1.5);
      ctx.lineTo(-halfRear, halfH - cornerR);
      ctx.arcTo(-halfRear, halfH, -halfRear + cornerR, halfH, cornerR);
      ctx.closePath();

      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.strokeStyle = `rgba(${rgb}, 0.35)`;
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();

      // Windshield (front)
      const windshieldY = -halfH * 0.55;
      const windshieldHalfW = halfFront * 0.75;
      ctx.beginPath();
      ctx.moveTo(-windshieldHalfW, windshieldY);
      ctx.quadraticCurveTo(0, windshieldY - carH * 0.04, windshieldHalfW, windshieldY);
      ctx.strokeStyle = `rgba(${rgb}, 0.5)`;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Rear windshield
      const rearWindY = halfH * 0.4;
      const rearWindHalfW = halfRear * 0.6;
      ctx.beginPath();
      ctx.moveTo(-rearWindHalfW, rearWindY);
      ctx.quadraticCurveTo(0, rearWindY + carH * 0.03, rearWindHalfW, rearWindY);
      ctx.strokeStyle = `rgba(${rgb}, 0.25)`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Center spine dashed line
      ctx.beginPath();
      ctx.moveTo(0, -halfH * 0.3);
      ctx.lineTo(0, halfH * 0.3);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // ── Center of gravity dot — moves with weight transfer ──
      const cgOffsetY = ((rearWeight - frontWeight) / 100) * halfH * 0.5;
      const cgOffsetX = (roll / 6) * halfRear * 0.25;
      ctx.beginPath();
      ctx.arc(cgOffsetX, cgOffsetY, 7, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 18;
      ctx.fill();
      ctx.shadowBlur = 0;
      // CG ring
      ctx.beginPath();
      ctx.arc(cgOffsetX, cgOffsetY, 11, 0, Math.PI * 2);
      ctx.strokeStyle = `${accent}50`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.font = '9px system-ui';
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.textAlign = 'center';
      ctx.fillText('CG', cgOffsetX, cgOffsetY + 22);

      // ── 4 wheels as rounded rectangles — with vertical offset per corner ──
      const springs = { fl, fr, rl, rr };
      const maxComp = 40;
      const wheelDefs = [
        { key: 'fl', lx: -halfFront + wheelInset, ly: -halfH + wheelYInset },
        { key: 'fr', lx: halfFront - wheelInset - wheelW, ly: -halfH + wheelYInset },
        { key: 'rl', lx: -halfRear + wheelInset, ly: halfH - wheelYInset - wheelH },
        { key: 'rr', lx: halfRear - wheelInset - wheelW, ly: halfH - wheelYInset - wheelH },
      ];

      wheelDefs.forEach(wp => {
        const comp = springs[wp.key];
        const compressionNorm = Math.min(1, comp / maxComp);
        const wheelColor = compressionNorm > 0.7 ? '#ff6b00' : compressionNorm > 0.4 ? '#ffcc00' : accent;
        // Vertical offset — wheel moves outward with compression
        const wheelOffset = compressionNorm * 6;
        const yDir = wp.ly < 0 ? -1 : 1;

        ctx.save();
        ctx.translate(0, yDir * wheelOffset);

        ctx.beginPath();
        ctx.roundRect(wp.lx, wp.ly, wheelW, wheelH, wheelR);
        ctx.fillStyle = `rgba(${rgb}, 0.15)`;
        ctx.strokeStyle = wheelColor;
        ctx.lineWidth = 2.5;
        ctx.shadowColor = wheelColor;
        ctx.shadowBlur = compressionNorm > 0.5 ? 8 : 0;
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Tread lines
        for (let t = 1; t <= 3; t++) {
          const ty = wp.ly + (wheelH / 4) * t;
          ctx.beginPath();
          ctx.moveTo(wp.lx + 3, ty);
          ctx.lineTo(wp.lx + wheelW - 3, ty);
          ctx.strokeStyle = `rgba(${rgb}, 0.25)`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        ctx.restore();
      });

      // FRONT / REAR labels
      ctx.font = '10px system-ui';
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.textAlign = 'center';
      ctx.fillText('FRONT', 0, -halfH * 0.28);
      ctx.fillText('REAR', 0, halfH * 0.32);

      ctx.restore(); // end car body transform

      // ── Draw helix coil springs at each corner ──
      const springCorners = [
        { label: 'FL', sx: cx - carW * 0.62, sy: cy - carH * 0.38, comp: fl },
        { label: 'FR', sx: cx + carW * 0.62, sy: cy - carH * 0.38, comp: fr },
        { label: 'RL', sx: cx - carW * 0.62, sy: cy + carH * 0.38, comp: rl },
        { label: 'RR', sx: cx + carW * 0.62, sy: cy + carH * 0.38, comp: rr },
      ];

      springCorners.forEach(sp => {
        const compressionNorm = Math.min(1, sp.comp / maxComp);
        const springColor = compressionNorm > 0.7 ? '#ff6b00' : compressionNorm > 0.4 ? '#ffcc00' : accent;

        // Connection line from spring to car body
        const bodyEdgeX = sp.sx < cx ? cx - carW * 0.36 : cx + carW * 0.36;
        ctx.beginPath();
        ctx.moveTo(sp.sx, sp.sy);
        ctx.lineTo(bodyEdgeX, sp.sy);
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 3]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw helix spring — stacked ellipses
        const numCoils = 7;
        const maxSpringH = Math.max(60, carH * 0.22);
        const minSpringH = Math.max(25, carH * 0.08);
        const springH = maxSpringH - compressionNorm * (maxSpringH - minSpringH);
        const coilSpacing = springH / numCoils;
        const coilRadiusX = Math.max(14, carW * 0.065);
        const coilRadiusY = coilSpacing * 0.45;
        const topY = sp.sy - springH / 2;

        // Mount plates
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(sp.sx - coilRadiusX * 0.7, topY - 5);
        ctx.lineTo(sp.sx + coilRadiusX * 0.7, topY - 5);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(sp.sx - coilRadiusX * 0.7, topY + springH + 5);
        ctx.lineTo(sp.sx + coilRadiusX * 0.7, topY + springH + 5);
        ctx.stroke();

        // Coils — back halves first (dimmer), then front halves (brighter)
        for (let pass = 0; pass < 2; pass++) {
          for (let i = 0; i < numCoils; i++) {
            const coilCenterY = topY + coilSpacing * (i + 0.5);
            ctx.beginPath();
            if (pass === 0) {
              ctx.ellipse(sp.sx, coilCenterY, coilRadiusX, coilRadiusY, 0, Math.PI, 0);
              ctx.strokeStyle = `${springColor}40`;
              ctx.lineWidth = 2;
            } else {
              ctx.ellipse(sp.sx, coilCenterY, coilRadiusX, coilRadiusY, 0, 0, Math.PI);
              ctx.strokeStyle = springColor;
              ctx.lineWidth = 2.5;
              ctx.shadowColor = springColor;
              ctx.shadowBlur = 8;
            }
            ctx.stroke();
            ctx.shadowBlur = 0;
          }
        }

        // Corner label
        ctx.font = 'bold 11px system-ui';
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.textAlign = 'center';
        ctx.fillText(sp.label, sp.sx, topY - 14);

        // Compression value
        ctx.font = 'bold 13px monospace';
        ctx.fillStyle = springColor;
        ctx.fillText(`${sp.comp.toFixed(0)}mm`, sp.sx, topY + springH + 22);
      });

      // ── Weight transfer arrow ──
      const arrowLen = carH * 0.08;
      if (st.throttle > 20) {
        const ay = cy + carH * 0.38;
        ctx.beginPath();
        ctx.moveTo(cx, ay);
        ctx.lineTo(cx - arrowLen * 0.6, ay - arrowLen);
        ctx.lineTo(cx + arrowLen * 0.6, ay - arrowLen);
        ctx.closePath();
        ctx.fillStyle = accent;
        ctx.shadowColor = accent;
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.font = '9px system-ui';
        ctx.fillStyle = accent;
        ctx.textAlign = 'center';
        ctx.fillText('WEIGHT \u2192', cx, ay + 14);
      } else if (st.throttle === 0 && st.speed > 5) {
        const brakeColor = accent === '#00f5ff' ? '#ff6b00' : '#ff3366';
        const ay = cy - carH * 0.38;
        ctx.beginPath();
        ctx.moveTo(cx, ay);
        ctx.lineTo(cx - arrowLen * 0.6, ay + arrowLen);
        ctx.lineTo(cx + arrowLen * 0.6, ay + arrowLen);
        ctx.closePath();
        ctx.fillStyle = brakeColor;
        ctx.shadowColor = brakeColor;
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.font = '9px system-ui';
        ctx.fillStyle = brakeColor;
        ctx.textAlign = 'center';
        ctx.fillText('\u2190 WEIGHT', cx, ay - 10);
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationRef.current);
  }, []); // empty deps — loop runs forever

  return <canvas ref={canvasRef} className="w-full h-full" />;
});

// Suspension physics for the right-side panels (weight distribution, dials, bar charts)
// These are React-driven so useMemo is fine — they update when state changes
function useSuspensionPhysics(vehicle, state) {
  const speedFactor = state.speed / (vehicle.maxSpeed || 340);
  const lateralG = speedFactor * Math.sin(Date.now() / 2500) * 1.0;
  const acceleration = (state.throttle / 100) * (state.torque / vehicle.engine.maxTorque);
  const braking = state.throttle === 0 && state.speed > 5 ? 0.3 : 0;
  const longTransfer = (acceleration * 0.15) - (braking * 0.2);
  const staticFront = vehicle.id === 'porsche918' ? 0.43 : 0.53;
  const frontWeight = Math.max(20, Math.min(80, (staticFront - longTransfer) * 100));
  const rearWeight = 100 - frontWeight;
  const pitch = (acceleration * 5.0) - (braking * 7.0);
  const roll = lateralG * 6.0;
  const yawRate = lateralG * (state.speed / 100) * 15;
  const baseCompression = 10;
  const accelCompression = acceleration * 30;
  const fl = Math.max(2, baseCompression + (braking * 20) - (accelCompression * 0.4) + (lateralG > 0 ? Math.abs(lateralG) * 15 : 0));
  const fr = Math.max(2, baseCompression + (braking * 20) - (accelCompression * 0.4) + (lateralG < 0 ? Math.abs(lateralG) * 15 : 0));
  const rl = Math.max(2, baseCompression - (braking * 8) + (accelCompression * 0.7) + (lateralG > 0 ? Math.abs(lateralG) * 12 : 0));
  const rr = Math.max(2, baseCompression - (braking * 8) + (accelCompression * 0.7) + (lateralG < 0 ? Math.abs(lateralG) * 12 : 0));

  return {
    frontWeight: Math.round(frontWeight),
    rearWeight: Math.round(rearWeight),
    pitch,
    roll,
    yawRate,
    springs: { fl, fr, rl, rr },
    lateralG,
  };
}

// SVG Dial for pitch/roll/yaw
const DynamicsDial = memo(function DynamicsDial({ value, maxValue, label, unit, accentColor, accentRgb }) {
  const normalizedAngle = (value / maxValue) * 90;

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
        <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
        <line x1="15" y1="50" x2="85" y2="50" stroke="rgba(255,255,255,0.1)" strokeWidth="1" strokeDasharray="4 4" />
        <g
          transform={`rotate(${normalizedAngle}, 50, 50)`}
          style={{ transition: 'transform 0.1s ease-out' }}
        >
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
});

export const SuspensionPage = memo(function SuspensionPage({ vehicle, simulation, accentColor, accentRgb }) {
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
          {/* Weight distribution */}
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
                      background: accentColor === '#00f5ff'
                        ? 'linear-gradient(90deg, rgba(255,107,0,0.6), #ff6b00)'
                        : 'linear-gradient(90deg, rgba(255,51,102,0.6), #ff3366)',
                      boxShadow: accentColor === '#00f5ff' ? '0 0 10px #ff6b00' : '0 0 10px #ff3366',
                    }}
                  />
                </div>
              </div>

              <div className="flex-1 text-center">
                <div
                  className="text-4xl font-mono font-light"
                  style={{
                    color: accentColor === '#00f5ff' ? '#ff6b00' : '#ff3366',
                    textShadow: accentColor === '#00f5ff' ? '0 0 20px rgba(255,107,0,0.4)' : '0 0 20px rgba(255,51,102,0.4)',
                  }}
                >
                  {suspension.rearWeight}%
                </div>
                <div className="text-xs text-gray-500 mt-2 uppercase tracking-widest">Rear</div>
              </div>
            </div>
          </div>

          {/* Dynamics dials */}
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

          {/* Spring compression bars */}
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
});
