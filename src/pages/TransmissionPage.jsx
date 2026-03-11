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
    <div className="h-full p-6 flex gap-6">
      {/* Left - Gearbox visualization */}
      <div className="flex-1 flex flex-col gap-4">
        <div className="flex-1 bg-[#12121a] rounded-xl p-6 border border-white/5 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div
              className="p-2 rounded-lg"
              style={{ backgroundColor: `rgba(${accentRgb}, 0.15)` }}
            >
              <Settings className="w-5 h-5" style={{ color: accentColor }} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Transmission</h2>
              <p className="text-xs text-gray-500">{vehicle.transmission.type}</p>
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
          <div className="flex items-center justify-center gap-8 mt-6">
            <div className="text-center">
              <div className="text-xs text-gray-500 mb-2">CURRENT GEAR</div>
              <div
                className="text-6xl font-bold"
                style={{
                  color: accentColor,
                  textShadow: `0 0 30px rgba(${accentRgb}, 0.5)`,
                }}
              >
                {state.gear}
              </div>
            </div>
            <div className="h-20 w-px bg-white/10" />
            <div className="text-center">
              <div className="text-xs text-gray-500 mb-2">GEAR RATIO</div>
              <div className="text-4xl font-bold text-white">
                {vehicle.transmission.ratios[state.gear - 1].toFixed(2)}
              </div>
            </div>
            <div className="h-20 w-px bg-white/10" />
            <div className="text-center">
              <div className="text-xs text-gray-500 mb-2">FINAL DRIVE</div>
              <div className="text-4xl font-bold text-white">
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
      <div className="w-80 flex flex-col gap-4">
        {/* Shift indicator */}
        <div className="bg-[#12121a] rounded-xl p-4 border border-white/5">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-4">
            Shift Indicator
          </div>

          <div className="relative h-8 bg-white/5 rounded-full overflow-hidden mb-4">
            <div
              className="absolute inset-y-0 left-0 rounded-full transition-all duration-100"
              style={{
                width: `${(state.rpm / vehicle.engine.redline) * 100}%`,
                background:
                  state.rpm > vehicle.engine.redline * 0.9
                    ? 'linear-gradient(90deg, #ff6b00, #ff3333)'
                    : `linear-gradient(90deg, ${accentColor}, ${accentColor})`,
              }}
            />
            {/* Shift point marker */}
            <div
              className="absolute top-0 bottom-0 w-1 bg-green-400"
              style={{ left: '85%' }}
            />
          </div>

          {state.rpm > vehicle.engine.redline * 0.9 && state.gear < vehicle.transmission.gears && (
            <div className="flex items-center justify-center gap-2 p-3 rounded-lg bg-green-500/20 animate-pulse">
              <ArrowUp className="w-5 h-5 text-green-400" />
              <span className="text-green-400 font-bold">UPSHIFT</span>
            </div>
          )}

          {state.rpm < vehicle.engine.idleRpm * 1.5 && state.gear > 1 && state.throttle < 20 && (
            <div className="flex items-center justify-center gap-2 p-3 rounded-lg bg-orange-500/20">
              <ArrowDown className="w-5 h-5 text-orange-400" />
              <span className="text-orange-400 font-bold">DOWNSHIFT</span>
            </div>
          )}
        </div>

        {/* Gear ratios */}
        <div className="flex-1 bg-[#12121a] rounded-xl p-4 border border-white/5">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-4">
            Gear Ratios
          </div>

          <div className="space-y-2">
            {vehicle.transmission.ratios.map((ratio, index) => {
              const gear = index + 1;
              const isActive = gear === state.gear;

              return (
                <div
                  key={gear}
                  className="flex items-center justify-between p-3 rounded-lg transition-all"
                  style={{
                    backgroundColor: isActive
                      ? `rgba(${accentRgb}, 0.15)`
                      : 'rgba(255,255,255,0.02)',
                    border: isActive
                      ? `1px solid rgba(${accentRgb}, 0.3)`
                      : '1px solid transparent',
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center font-bold"
                      style={{
                        backgroundColor: isActive
                          ? accentColor
                          : 'rgba(255,255,255,0.1)',
                        color: isActive ? '#0a0a0f' : 'rgba(255,255,255,0.5)',
                      }}
                    >
                      {gear}
                    </div>
                    <span className="text-sm text-gray-400">Gear {gear}</span>
                  </div>
                  <span
                    className="text-lg font-mono"
                    style={{ color: isActive ? accentColor : 'white' }}
                  >
                    {ratio.toFixed(2)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-4 border-t border-white/5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Final Drive</span>
              <span className="text-lg font-mono text-white">
                {vehicle.transmission.finalDrive.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Output speed */}
        <div className="bg-[#12121a] rounded-xl p-4 border border-white/5">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-2">
            Output Speed
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold" style={{ color: accentColor }}>
              {Math.round(state.speed)}
            </span>
            <span className="text-lg text-gray-500">km/h</span>
          </div>
        </div>
      </div>
    </div>
  );
}
