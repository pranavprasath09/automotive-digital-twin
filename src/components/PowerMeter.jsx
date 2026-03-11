import { useEffect, useRef } from 'react';

export function PowerMeter({ value, maxValue, label, unit, accentColor = '#00f5ff', icon: Icon }) {
  const animatedValue = useRef(0);
  const barRef = useRef(null);

  useEffect(() => {
    const diff = value - animatedValue.current;
    animatedValue.current += diff * 0.1;
  }, [value]);

  const percentage = Math.min(100, (value / maxValue) * 100);
  const accentRgb = accentColor === '#00f5ff' ? '0, 245, 255' : '255, 107, 0';

  return (
    <div className="bg-[#12121a] rounded-xl p-4 border border-white/5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {Icon && (
            <div
              className="p-1.5 rounded-lg"
              style={{ backgroundColor: `rgba(${accentRgb}, 0.15)` }}
            >
              <Icon className="w-4 h-4" style={{ color: accentColor }} />
            </div>
          )}
          <span className="text-xs text-gray-400 uppercase tracking-wider">{label}</span>
        </div>
        <span className="text-xs text-gray-500">{Math.round(maxValue).toLocaleString()} {unit} max</span>
      </div>

      {/* Value display */}
      <div className="flex items-baseline gap-2 mb-3">
        <span className="text-3xl font-bold text-white tabular-nums">
          {Math.round(value).toLocaleString()}
        </span>
        <span className="text-sm text-gray-500">{unit}</span>
      </div>

      {/* Progress bar */}
      <div className="relative h-2 bg-white/5 rounded-full overflow-hidden">
        <div
          ref={barRef}
          className="absolute inset-y-0 left-0 rounded-full transition-all duration-100"
          style={{
            width: `${percentage}%`,
            background: `linear-gradient(90deg, ${accentColor}, ${percentage > 80 ? '#ff6b00' : accentColor})`,
            boxShadow: `0 0 10px ${accentColor}`,
          }}
        />
      </div>

      {/* Percentage indicator */}
      <div className="flex justify-end mt-2">
        <span
          className="text-xs font-medium"
          style={{ color: percentage > 80 ? '#ff6b00' : accentColor }}
        >
          {percentage.toFixed(1)}%
        </span>
      </div>
    </div>
  );
}
