import { memo, useCallback } from 'react';
import { Fuel } from 'lucide-react';

export const ThrottleSlider = memo(function ThrottleSlider({ value, onChange, accentColor = '#00f5ff' }) {
  const accentRgb = accentColor === '#00f5ff' ? '0, 245, 255' : '255, 107, 0';

  return (
    <div className="bg-[#12121a] rounded-xl p-6 border border-white/5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div
            className="p-2 rounded-lg"
            style={{ backgroundColor: `rgba(${accentRgb}, 0.15)` }}
          >
            <Fuel className="w-4 h-4" style={{ color: accentColor }} />
          </div>
          <span className="text-xs text-gray-400 uppercase tracking-wider">Throttle</span>
        </div>
        <span
          className="text-2xl font-bold tabular-nums"
          style={{ color: value > 80 ? '#ff6b00' : accentColor }}
        >
          {value}%
        </span>
      </div>

      {/* Custom slider */}
      <div className="relative">
        {/* Track background */}
        <div className="h-4 bg-white/5 rounded-full overflow-hidden">
          {/* Active fill */}
          <div
            className="h-full rounded-full transition-all duration-75"
            style={{
              width: `${value}%`,
              background: value > 80
                ? 'linear-gradient(90deg, #ff6b00, #ff3333)'
                : `linear-gradient(90deg, ${accentColor}, ${accentColor})`,
              boxShadow: `0 0 15px ${value > 80 ? '#ff6b00' : accentColor}`,
            }}
          />
        </div>

        {/* Actual range input (invisible but functional) */}
        <input
          type="range"
          min="0"
          max="100"
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />

        {/* Thumb indicator */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-2 pointer-events-none transition-all duration-75"
          style={{
            left: `calc(${value}% - 12px)`,
            backgroundColor: '#12121a',
            borderColor: value > 80 ? '#ff6b00' : accentColor,
            boxShadow: `0 0 10px ${value > 80 ? '#ff6b00' : accentColor}`,
          }}
        />
      </div>

      {/* Markers */}
      <div className="flex justify-between mt-2 text-xs text-gray-500">
        <span>0</span>
        <span>25</span>
        <span>50</span>
        <span>75</span>
        <span>100</span>
      </div>

      {/* Quick buttons */}
      <div className="flex gap-2 mt-4">
        {[0, 25, 50, 75, 100].map((preset) => (
          <button
            key={preset}
            onClick={() => onChange(preset)}
            className="flex-1 py-2 rounded-lg text-xs font-medium transition-all"
            style={{
              backgroundColor: value === preset
                ? `rgba(${accentRgb}, 0.2)`
                : 'rgba(255,255,255,0.05)',
              color: value === preset ? accentColor : 'rgba(255,255,255,0.5)',
              border: value === preset
                ? `1px solid ${accentColor}`
                : '1px solid transparent',
            }}
          >
            {preset}%
          </button>
        ))}
      </div>
    </div>
  );
});
