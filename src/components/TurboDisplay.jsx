import { Wind, Gauge } from 'lucide-react';
import { useEffect, useRef } from 'react';

export function TurboDisplay({ boostPsi, maxBoostPsi, throttle, accentColor = '#ff6b00' }) {
  const accentRgb = '255, 107, 0';
  const canvasRef = useRef(null);
  const animatedBoost = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 15;

    // Smooth animation
    const diff = boostPsi - animatedBoost.current;
    animatedBoost.current += diff * 0.1;

    ctx.clearRect(0, 0, width, height);

    // Background arc
    const startAngle = Math.PI * 0.75;
    const endAngle = Math.PI * 2.25;

    // Draw background arc
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, startAngle, endAngle);
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Draw boost arc
    const boostAngle = startAngle + (animatedBoost.current / maxBoostPsi) * (endAngle - startAngle);

    // Gradient for boost
    const gradient = ctx.createLinearGradient(0, height, width, 0);
    gradient.addColorStop(0, '#ff6b00');
    gradient.addColorStop(0.5, '#ff8533');
    gradient.addColorStop(1, animatedBoost.current > maxBoostPsi * 0.8 ? '#ff3333' : '#ffaa00');

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, startAngle, boostAngle);
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Glow effect
    ctx.shadowColor = accentColor;
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, boostAngle - 0.1, boostAngle);
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Center text
    ctx.font = 'bold 28px Inter, system-ui';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(animatedBoost.current.toFixed(1), centerX, centerY - 5);

    ctx.font = '12px Inter, system-ui';
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillText('PSI', centerX, centerY + 18);

  }, [boostPsi, maxBoostPsi, accentColor]);

  const boostPercentage = (boostPsi / maxBoostPsi) * 100;

  return (
    <div className="bg-[#12121a] rounded-xl p-4 border border-white/5">
      <div className="flex items-center gap-2 mb-4">
        <div
          className="p-1.5 rounded-lg"
          style={{ backgroundColor: `rgba(${accentRgb}, 0.15)` }}
        >
          <Wind className="w-4 h-4" style={{ color: accentColor }} />
        </div>
        <span className="text-xs text-gray-400 uppercase tracking-wider">Twin Turbo System</span>
      </div>

      {/* Turbo gauge */}
      <div className="flex justify-center">
        <canvas ref={canvasRef} width={140} height={140} />
      </div>

      {/* Turbo status */}
      <div className="grid grid-cols-2 gap-3 mt-4">
        <div className="bg-white/5 rounded-lg p-3 text-center">
          <div className="flex items-center justify-center gap-1 mb-1">
            <div
              className="w-2 h-2 rounded-full animate-pulse"
              style={{
                backgroundColor: throttle > 20 ? accentColor : 'rgba(255,255,255,0.3)',
              }}
            />
            <span className="text-xs text-gray-500">TURBO 1</span>
          </div>
          <span
            className="text-sm font-bold"
            style={{ color: throttle > 20 ? accentColor : 'rgba(255,255,255,0.4)' }}
          >
            {throttle > 20 ? 'SPOOLING' : 'IDLE'}
          </span>
        </div>

        <div className="bg-white/5 rounded-lg p-3 text-center">
          <div className="flex items-center justify-center gap-1 mb-1">
            <div
              className="w-2 h-2 rounded-full animate-pulse"
              style={{
                backgroundColor: throttle > 20 ? accentColor : 'rgba(255,255,255,0.3)',
                animationDelay: '0.2s',
              }}
            />
            <span className="text-xs text-gray-500">TURBO 2</span>
          </div>
          <span
            className="text-sm font-bold"
            style={{ color: throttle > 20 ? accentColor : 'rgba(255,255,255,0.4)' }}
          >
            {throttle > 20 ? 'SPOOLING' : 'IDLE'}
          </span>
        </div>
      </div>

      {/* Boost bar */}
      <div className="mt-4 pt-4 border-t border-white/5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-400">Boost Pressure</span>
          <span
            className="text-xs font-medium"
            style={{
              color: boostPercentage > 90 ? '#ff3333' : boostPercentage > 70 ? accentColor : 'rgba(255,255,255,0.5)',
            }}
          >
            {boostPercentage > 90 ? 'MAX BOOST' : boostPercentage > 70 ? 'HIGH' : 'BUILDING'}
          </span>
        </div>
        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-150"
            style={{
              width: `${boostPercentage}%`,
              background: boostPercentage > 90
                ? 'linear-gradient(90deg, #ff6b00, #ff3333)'
                : `linear-gradient(90deg, ${accentColor}, #ffaa00)`,
              boxShadow: `0 0 10px ${accentColor}`,
            }}
          />
        </div>
        <div className="flex justify-between mt-1 text-xs text-gray-500">
          <span>0</span>
          <span>{maxBoostPsi.toFixed(1)} PSI</span>
        </div>
      </div>
    </div>
  );
}
