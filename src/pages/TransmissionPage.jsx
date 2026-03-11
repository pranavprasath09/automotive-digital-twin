import { useEffect, useRef } from 'react';
import { ThrottleSlider } from '../components/ThrottleSlider';
import { Settings, Gauge, ArrowUp, ArrowDown } from 'lucide-react';

function AnimatedGearbox({ currentGear, totalGears, rpm, redline, accentColor, accentRgb }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;

    ctx.clearRect(0, 0, width, height);

    // Draw gearbox housing
    ctx.fillStyle = '#1a1a24';
    ctx.strokeStyle = `rgba(${accentRgb}, 0.3)`;
    ctx.lineWidth = 2;

    // Main housing
    const housingWidth = 320;
    const housingHeight = 200;
    ctx.beginPath();
    ctx.roundRect(centerX - housingWidth / 2, centerY - housingHeight / 2, housingWidth, housingHeight, 20);
    ctx.fill();
    ctx.stroke();

    // Draw gears
    const gearSpacing = housingWidth / (totalGears + 1);
    const gearRadius = 25;

    for (let i = 1; i <= totalGears; i++) {
      const gearX = centerX - housingWidth / 2 + gearSpacing * i;
      const gearY = centerY;
      const isActive = i === currentGear;

      // Gear teeth
      const teethCount = 12;
      const innerRadius = gearRadius - 8;

      ctx.beginPath();
      for (let t = 0; t < teethCount; t++) {
        const angle = (t / teethCount) * Math.PI * 2 + (Date.now() / 1000) * (isActive ? rpm / 1000 : 0.5);
        const outerX = gearX + Math.cos(angle) * gearRadius;
        const outerY = gearY + Math.sin(angle) * gearRadius;
        const innerX = gearX + Math.cos(angle + Math.PI / teethCount) * innerRadius;
        const innerY = gearY + Math.sin(angle + Math.PI / teethCount) * innerRadius;

        if (t === 0) {
          ctx.moveTo(outerX, outerY);
        } else {
          ctx.lineTo(outerX, outerY);
        }
        ctx.lineTo(innerX, innerY);
      }
      ctx.closePath();

      if (isActive) {
        ctx.fillStyle = accentColor;
        ctx.shadowColor = accentColor;
        ctx.shadowBlur = 20;
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.shadowBlur = 0;
      }
      ctx.fill();
      ctx.shadowBlur = 0;

      // Center hole
      ctx.beginPath();
      ctx.arc(gearX, gearY, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#0a0a0f';
      ctx.fill();

      // Gear number
      ctx.font = 'bold 14px Inter, system-ui';
      ctx.fillStyle = isActive ? '#0a0a0f' : 'rgba(255,255,255,0.4)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(i.toString(), gearX, gearY + 50);
    }

    // Selector fork
    const activeGearX = centerX - housingWidth / 2 + gearSpacing * currentGear;
    ctx.beginPath();
    ctx.moveTo(activeGearX - 20, centerY - housingHeight / 2 + 20);
    ctx.lineTo(activeGearX + 20, centerY - housingHeight / 2 + 20);
    ctx.lineTo(activeGearX + 15, centerY - 40);
    ctx.lineTo(activeGearX - 15, centerY - 40);
    ctx.closePath();
    ctx.fillStyle = accentColor;
    ctx.fill();

  }, [currentGear, totalGears, rpm, redline, accentColor, accentRgb]);

  return <canvas ref={canvasRef} width={400} height={300} className="mx-auto" />;
}

export function TransmissionPage({ vehicle, simulation, accentColor, accentRgb }) {
  const { state, setThrottle } = simulation;

  const getShiftPoint = (gear) => {
    const ratio = vehicle.transmission.ratios[gear - 1];
    const nextRatio = vehicle.transmission.ratios[gear] || ratio;
    return Math.round(vehicle.engine.redline * 0.95);
  };

  return (
    <div className="h-full p-8 flex gap-8">
      {/* Left - Gearbox visualization */}
      <div className="flex-1 flex flex-col gap-6">
        <div
          className="flex-1 rounded-2xl p-8 border flex flex-col"
          style={{
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <div className="flex items-center gap-4 mb-8">
            <div
              className="p-3 rounded-xl border"
              style={{
                backgroundColor: `rgba(${accentRgb}, 0.1)`,
                borderColor: `rgba(${accentRgb}, 0.2)`,
              }}
            >
              <Settings className="w-5 h-5" style={{ color: accentColor }} />
            </div>
            <div>
              <h2 className="text-xl font-light text-white tracking-wide">Transmission</h2>
              <p className="text-sm text-gray-500 font-light mt-1">{vehicle.transmission.type}</p>
            </div>
          </div>

          {/* Animated gearbox */}
          <div className="flex-1 flex items-center justify-center">
            <AnimatedGearbox
              currentGear={state.gear}
              totalGears={vehicle.transmission.gears}
              rpm={state.rpm}
              redline={vehicle.engine.redline}
              accentColor={accentColor}
              accentRgb={accentRgb}
            />
          </div>

          {/* Current gear display */}
          <div className="flex items-center justify-center gap-12 mt-8">
            <div className="text-center">
              <div className="text-xs text-gray-500 uppercase tracking-widest font-light mb-3">Current Gear</div>
              <div
                className="text-7xl font-mono font-light"
                style={{
                  color: accentColor,
                  textShadow: `0 0 40px rgba(${accentRgb}, 0.5)`,
                }}
              >
                {state.gear}
              </div>
            </div>
            <div className="h-24 w-px bg-white/[0.08]" />
            <div className="text-center">
              <div className="text-xs text-gray-500 uppercase tracking-widest font-light mb-3">Gear Ratio</div>
              <div className="text-5xl font-mono font-light text-white">
                {vehicle.transmission.ratios[state.gear - 1].toFixed(2)}
              </div>
            </div>
            <div className="h-24 w-px bg-white/[0.08]" />
            <div className="text-center">
              <div className="text-xs text-gray-500 uppercase tracking-widest font-light mb-3">Final Drive</div>
              <div className="text-5xl font-mono font-light text-white">
                {vehicle.transmission.finalDrive.toFixed(2)}
              </div>
            </div>
          </div>
        </div>

        {/* Throttle */}
        <ThrottleSlider
          value={state.throttle}
          onChange={setThrottle}
          accentColor={accentColor}
        />
      </div>

      {/* Right - Gear ratios and shift info */}
      <div className="w-[360px] flex flex-col gap-6">
        {/* Shift indicator */}
        <div
          className="rounded-2xl p-6 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <div className="text-xs text-gray-500 uppercase tracking-widest font-light mb-5">
            Shift Indicator
          </div>

          <div className="relative h-3 bg-white/[0.06] rounded-full overflow-hidden mb-5">
            <div
              className="absolute inset-y-0 left-0 rounded-full transition-all duration-100"
              style={{
                width: `${(state.rpm / vehicle.engine.redline) * 100}%`,
                background:
                  state.rpm > vehicle.engine.redline * 0.9
                    ? 'linear-gradient(90deg, #ff6b00, #ff3333)'
                    : `linear-gradient(90deg, ${accentColor}, ${accentColor})`,
                boxShadow: `0 0 10px ${state.rpm > vehicle.engine.redline * 0.9 ? '#ff6b00' : accentColor}`,
              }}
            />
            {/* Shift point marker */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-green-400"
              style={{ left: '85%', boxShadow: '0 0 8px #22c55e' }}
            />
          </div>

          {state.rpm > vehicle.engine.redline * 0.9 && state.gear < vehicle.transmission.gears && (
            <div className="flex items-center justify-center gap-3 p-4 rounded-xl bg-green-500/10 border border-green-500/20 animate-pulse">
              <ArrowUp className="w-5 h-5 text-green-400" />
              <span className="text-green-400 font-light tracking-wide">UPSHIFT</span>
            </div>
          )}

          {state.rpm < vehicle.engine.idleRpm * 1.5 && state.gear > 1 && state.throttle < 20 && (
            <div className="flex items-center justify-center gap-3 p-4 rounded-xl bg-orange-500/10 border border-orange-500/20">
              <ArrowDown className="w-5 h-5 text-orange-400" />
              <span className="text-orange-400 font-light tracking-wide">DOWNSHIFT</span>
            </div>
          )}
        </div>

        {/* Gear ratios */}
        <div
          className="flex-1 rounded-2xl p-6 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <div className="text-xs text-gray-500 uppercase tracking-widest font-light mb-5">
            Gear Ratios
          </div>

          <div className="space-y-3">
            {vehicle.transmission.ratios.map((ratio, index) => {
              const gear = index + 1;
              const isActive = gear === state.gear;

              return (
                <div
                  key={gear}
                  className="flex items-center justify-between p-4 rounded-xl transition-all duration-200"
                  style={{
                    backgroundColor: isActive
                      ? `rgba(${accentRgb}, 0.12)`
                      : 'rgba(255,255,255,0.02)',
                    border: `1px solid ${isActive ? `rgba(${accentRgb}, 0.25)` : 'rgba(255,255,255,0.04)'}`,
                    boxShadow: isActive ? `0 0 20px rgba(${accentRgb}, 0.1)` : 'none',
                  }}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center font-mono font-light transition-all"
                      style={{
                        backgroundColor: isActive
                          ? accentColor
                          : 'rgba(255,255,255,0.06)',
                        color: isActive ? '#0a0a0f' : 'rgba(255,255,255,0.4)',
                        boxShadow: isActive ? `0 0 15px ${accentColor}` : 'none',
                      }}
                    >
                      {gear}
                    </div>
                    <span className="text-sm text-gray-500 font-light">Gear {gear}</span>
                  </div>
                  <span
                    className="text-lg font-mono font-light"
                    style={{ color: isActive ? accentColor : 'rgba(255,255,255,0.8)' }}
                  >
                    {ratio.toFixed(2)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-5 pt-5 border-t border-white/[0.06]">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 font-light">Final Drive</span>
              <span className="text-lg font-mono font-light text-white">
                {vehicle.transmission.finalDrive.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Output speed */}
        <div
          className="rounded-2xl p-6 border"
          style={{
            backgroundColor: `rgba(${accentRgb}, 0.06)`,
            borderColor: `rgba(${accentRgb}, 0.15)`,
          }}
        >
          <div className="text-xs text-gray-500 uppercase tracking-widest font-light mb-3">
            Output Speed
          </div>
          <div className="flex items-baseline gap-3">
            <span
              className="text-5xl font-mono font-light"
              style={{ color: accentColor, textShadow: `0 0 25px rgba(${accentRgb}, 0.4)` }}
            >
              {Math.round(state.speed)}
            </span>
            <span className="text-lg text-gray-500 font-light">km/h</span>
          </div>
        </div>
      </div>
    </div>
  );
}
