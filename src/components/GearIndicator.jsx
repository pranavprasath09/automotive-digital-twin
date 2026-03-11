export function GearIndicator({ currentGear, totalGears, accentColor = '#00f5ff' }) {
  const accentRgb = accentColor === '#00f5ff' ? '0, 245, 255' : '255, 107, 0';

  return (
    <div className="bg-[#12121a] rounded-xl p-6 border border-white/5">
      <div className="text-xs text-gray-400 uppercase tracking-wider mb-4 text-center">
        Gear
      </div>

      {/* Large gear number */}
      <div className="text-center mb-4">
        <span
          className="text-7xl font-bold tabular-nums"
          style={{
            color: accentColor,
            textShadow: `0 0 30px rgba(${accentRgb}, 0.5)`,
          }}
        >
          {currentGear}
        </span>
      </div>

      {/* Gear indicators */}
      <div className="flex justify-center gap-2">
        {Array.from({ length: totalGears }, (_, i) => i + 1).map((gear) => (
          <div
            key={gear}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold transition-all duration-200"
            style={{
              backgroundColor: gear === currentGear
                ? `rgba(${accentRgb}, 0.2)`
                : 'rgba(255,255,255,0.05)',
              color: gear === currentGear ? accentColor : 'rgba(255,255,255,0.3)',
              border: gear === currentGear
                ? `2px solid ${accentColor}`
                : '2px solid transparent',
              boxShadow: gear === currentGear
                ? `0 0 15px rgba(${accentRgb}, 0.3)`
                : 'none',
            }}
          >
            {gear}
          </div>
        ))}
      </div>
    </div>
  );
}
