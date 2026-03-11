import { Gauge, Zap, Cog, ChevronRight, Play } from 'lucide-react';

export function VehicleCard({ vehicle, accent, onSelect }) {
  const accentColor = accent === 'cyan' ? '#00f5ff' : '#ff6b00';
  const accentColorRgb = accent === 'cyan' ? '0, 245, 255' : '255, 107, 0';

  return (
    <div
      onClick={onSelect}
      className="group relative cursor-pointer h-full"
    >
      {/* Glow effect */}
      <div
        className="absolute -inset-2 rounded-3xl opacity-0 group-hover:opacity-100 transition-all duration-700 blur-2xl"
        style={{ backgroundColor: `rgba(${accentColorRgb}, 0.4)` }}
      />

      {/* Card */}
      <div
        className="relative h-full bg-[#0d0d14] border-2 rounded-3xl p-12 transition-all duration-500 overflow-hidden flex flex-col"
        style={{
          borderColor: `rgba(${accentColorRgb}, 0.3)`,
        }}
      >
        {/* Background gradient */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
          style={{
            background: `radial-gradient(circle at 50% 120%, rgba(${accentColorRgb}, 0.12) 0%, transparent 60%)`,
          }}
        />

        {/* Content */}
        <div className="relative z-10 h-full flex flex-col">
          {/* Header */}
          <div className="mb-auto">
            <div
              className="inline-block px-5 py-2.5 rounded-full text-sm font-normal tracking-wide mb-8"
              style={{
                backgroundColor: `rgba(${accentColorRgb}, 0.1)`,
                color: accentColor,
              }}
            >
              {vehicle.year} · {vehicle.drivetrain}
            </div>

            <h2
              className="text-5xl font-medium mb-4 tracking-tight"
              style={{ color: accentColor }}
            >
              {vehicle.shortName || vehicle.name}
            </h2>
            <p className="text-xl text-gray-500 font-light tracking-wide">
              {vehicle.engine.type}
            </p>
          </div>

          {/* Stats section - centered */}
          <div className="py-12">
            {/* Primary stats */}
            <div className="grid grid-cols-2 gap-16 mb-12">
              {/* Horsepower */}
              <div>
                <p
                  className="text-7xl font-light tracking-tight"
                  style={{ color: accentColor }}
                >
                  {vehicle.engine.maxHorsepower}
                </p>
                <p className="text-base text-gray-500 mt-3 font-light tracking-widest uppercase">
                  Horsepower
                </p>
              </div>

              {/* Torque */}
              <div>
                <p className="text-7xl font-light tracking-tight text-white">
                  {vehicle.engine.maxTorque}
                </p>
                <p className="text-base text-gray-500 mt-3 font-light tracking-widest uppercase">
                  Nm Torque
                </p>
              </div>
            </div>

            {/* Secondary stats */}
            <div className="grid grid-cols-3 gap-8">
              <div
                className="p-6 rounded-2xl"
                style={{ backgroundColor: `rgba(${accentColorRgb}, 0.06)` }}
              >
                <Cog className="w-5 h-5 mb-4 opacity-60" style={{ color: accentColor }} />
                <p className="text-2xl font-light text-white">{vehicle.transmission.gears}-Speed</p>
                <p className="text-sm text-gray-600 mt-2 font-light">
                  {vehicle.transmission.type.includes('PDK') ? 'PDK' : 'DCT'}
                </p>
              </div>

              <div
                className="p-6 rounded-2xl"
                style={{ backgroundColor: `rgba(${accentColorRgb}, 0.06)` }}
              >
                <Gauge className="w-5 h-5 mb-4 opacity-60" style={{ color: accentColor }} />
                <p className="text-2xl font-light text-white">{(vehicle.engine.redline / 1000).toFixed(1)}k</p>
                <p className="text-sm text-gray-600 mt-2 font-light">Redline</p>
              </div>

              <div
                className="p-6 rounded-2xl"
                style={{ backgroundColor: `rgba(${accentColorRgb}, 0.06)` }}
              >
                <Zap className="w-5 h-5 mb-4 opacity-60" style={{ color: accentColor }} />
                <p className="text-2xl font-light text-white">{vehicle.weight}</p>
                <p className="text-sm text-gray-600 mt-2 font-light">kg</p>
              </div>
            </div>
          </div>

          {/* CTA Button */}
          <div
            className="mt-auto flex items-center justify-between p-6 rounded-2xl border transition-all duration-300 group-hover:scale-[1.01]"
            style={{
              backgroundColor: `rgba(${accentColorRgb}, 0.08)`,
              borderColor: `rgba(${accentColorRgb}, 0.2)`,
            }}
          >
            <div className="flex items-center gap-5">
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: accentColor }}
              >
                <Play className="w-6 h-6 text-black ml-0.5" />
              </div>
              <div>
                <p className="text-xl font-normal text-white">Launch Simulation</p>
                <p className="text-sm text-gray-500 font-light mt-0.5">Start real-time physics</p>
              </div>
            </div>
            <ChevronRight
              className="w-7 h-7 transition-transform duration-300 group-hover:translate-x-2"
              style={{ color: accentColor }}
            />
          </div>
        </div>

        {/* Corner accent */}
        <div
          className="absolute top-0 right-0 w-80 h-80 opacity-20"
          style={{
            background: `radial-gradient(circle at 100% 0%, ${accentColor} 0%, transparent 60%)`,
          }}
        />
      </div>
    </div>
  );
}
