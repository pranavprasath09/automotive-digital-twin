import { Battery, Zap, Car } from 'lucide-react';

export function HybridDisplay({ batteryCharge, electricPower, throttle, accentColor = '#00f5ff' }) {
  const accentRgb = '0, 245, 255';
  const isRegenerating = throttle === 0 && batteryCharge < 100;
  const isPowering = electricPower > 0;

  return (
    <div className="bg-[#12121a] rounded-xl p-4 border border-white/5">
      <div className="flex items-center gap-2 mb-4">
        <div
          className="p-1.5 rounded-lg"
          style={{ backgroundColor: `rgba(${accentRgb}, 0.15)` }}
        >
          <Zap className="w-4 h-4" style={{ color: accentColor }} />
        </div>
        <span className="text-xs text-gray-400 uppercase tracking-wider">Hybrid System</span>
      </div>

      {/* Energy flow visualization */}
      <div className="relative py-6">
        <div className="flex items-center justify-between">
          {/* Battery */}
          <div className="flex flex-col items-center">
            <div
              className="relative w-16 h-24 rounded-lg border-2 overflow-hidden"
              style={{ borderColor: `rgba(${accentRgb}, 0.5)` }}
            >
              {/* Battery level */}
              <div
                className="absolute bottom-0 left-0 right-0 transition-all duration-300"
                style={{
                  height: `${batteryCharge}%`,
                  background: batteryCharge > 20
                    ? `linear-gradient(to top, ${accentColor}, rgba(${accentRgb}, 0.5))`
                    : 'linear-gradient(to top, #ff3333, #ff6b00)',
                  boxShadow: `0 0 15px ${batteryCharge > 20 ? accentColor : '#ff3333'}`,
                }}
              />
              {/* Battery icon */}
              <div className="absolute inset-0 flex items-center justify-center">
                <Battery
                  className="w-6 h-6"
                  style={{ color: batteryCharge > 50 ? '#0a0a0f' : 'rgba(255,255,255,0.5)' }}
                />
              </div>
            </div>
            <span className="text-lg font-bold mt-2" style={{ color: accentColor }}>
              {batteryCharge.toFixed(0)}%
            </span>
            <span className="text-xs text-gray-500">Battery</span>
          </div>

          {/* Energy flow arrows */}
          <div className="flex-1 mx-4 relative h-8">
            {/* Flow line */}
            <div className="absolute inset-y-0 left-0 right-0 flex items-center">
              <div className="w-full h-0.5 bg-white/10 relative overflow-hidden">
                {/* Animated flow */}
                {(isPowering || isRegenerating) && (
                  <div
                    className="absolute inset-y-0 w-8 animate-pulse"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`,
                      animation: isPowering
                        ? 'flowRight 1s linear infinite'
                        : 'flowLeft 1s linear infinite',
                    }}
                  />
                )}
              </div>
            </div>

            {/* Flow indicator */}
            <div className="absolute inset-0 flex items-center justify-center">
              <span
                className="text-xs px-2 py-1 rounded-full"
                style={{
                  backgroundColor: `rgba(${accentRgb}, 0.2)`,
                  color: accentColor,
                }}
              >
                {isPowering ? '→ BOOST' : isRegenerating ? '← REGEN' : '○ IDLE'}
              </span>
            </div>
          </div>

          {/* Motors */}
          <div className="flex flex-col items-center">
            <div
              className="w-16 h-24 rounded-lg border-2 flex items-center justify-center"
              style={{
                borderColor: isPowering ? accentColor : 'rgba(255,255,255,0.2)',
                backgroundColor: isPowering ? `rgba(${accentRgb}, 0.1)` : 'transparent',
                boxShadow: isPowering ? `0 0 20px rgba(${accentRgb}, 0.3)` : 'none',
              }}
            >
              <Car
                className="w-8 h-8"
                style={{ color: isPowering ? accentColor : 'rgba(255,255,255,0.4)' }}
              />
            </div>
            <span
              className="text-lg font-bold mt-2"
              style={{ color: isPowering ? accentColor : 'rgba(255,255,255,0.4)' }}
            >
              {Math.round(electricPower)}
            </span>
            <span className="text-xs text-gray-500">kW Output</span>
          </div>
        </div>
      </div>

      {/* Power split bar */}
      <div className="mt-4 pt-4 border-t border-white/5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-400">V8 Engine</span>
          <span className="text-xs text-gray-400">Electric Motors</span>
        </div>
        <div className="h-3 bg-white/5 rounded-full flex overflow-hidden">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${Math.max(30, 100 - (electricPower / 400) * 70)}%`,
              background: 'linear-gradient(90deg, #ff6b00, #ff8533)',
            }}
          />
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${Math.min(70, (electricPower / 400) * 70)}%`,
              background: `linear-gradient(90deg, ${accentColor}, #00c8ff)`,
            }}
          />
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-xs text-orange-400">608 HP</span>
          <span className="text-xs" style={{ color: accentColor }}>281 HP</span>
        </div>
      </div>

      <style>{`
        @keyframes flowRight {
          0% { left: -32px; }
          100% { left: 100%; }
        }
        @keyframes flowLeft {
          0% { right: -32px; left: auto; }
          100% { right: 100%; left: auto; }
        }
      `}</style>
    </div>
  );
}
