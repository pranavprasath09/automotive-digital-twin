import { Gauge, Zap, Settings, ChevronRight } from 'lucide-react';

export function VehicleCard({ vehicle, accent, onSelect }) {
  const accentColor = accent === 'cyan' ? '#00f5ff' : '#ff6b00';
  const accentColorRgb = accent === 'cyan' ? '0, 245, 255' : '255, 107, 0';

  return (
    <div
      onClick={onSelect}
      className="group relative cursor-pointer"
    >
      {/* Glow effect */}
      <div
        className="absolute -inset-1 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl"
        style={{ backgroundColor: `rgba(${accentColorRgb}, 0.3)` }}
      />

      {/* Card */}
      <div
        className="relative bg-[#12121a] border border-white/10 rounded-2xl p-8 transition-all duration-500 group-hover:border-opacity-50 overflow-hidden"
        style={{
          '--accent': accentColor,
          borderColor: `rgba(${accentColorRgb}, 0.2)`,
        }}
      >
        {/* Background gradient */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background: `radial-gradient(circle at 50% 100%, rgba(${accentColorRgb}, 0.1) 0%, transparent 70%)`,
          }}
        />

        {/* Content */}
        <div className="relative z-10">
          {/* Vehicle name */}
          <h2
            className="text-3xl font-bold mb-2 transition-colors duration-300"
            style={{ color: accentColor }}
          >
            {vehicle.name}
          </h2>
          <p className="text-gray-500 text-sm mb-8 uppercase tracking-widest">
            {vehicle.year} • {vehicle.drivetrain}
          </p>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-6 mb-8">
            <div className="flex items-start gap-3">
              <div
                className="p-2 rounded-lg"
                style={{ backgroundColor: `rgba(${accentColorRgb}, 0.1)` }}
              >
                <Gauge className="w-5 h-5" style={{ color: accentColor }} />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{vehicle.engine.maxHorsepower}</p>
                <p className="text-xs text-gray-500 uppercase tracking-wider">Horsepower</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div
                className="p-2 rounded-lg"
                style={{ backgroundColor: `rgba(${accentColorRgb}, 0.1)` }}
              >
                <Zap className="w-5 h-5" style={{ color: accentColor }} />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{vehicle.engine.maxTorque}</p>
                <p className="text-xs text-gray-500 uppercase tracking-wider">Nm Torque</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div
                className="p-2 rounded-lg"
                style={{ backgroundColor: `rgba(${accentColorRgb}, 0.1)` }}
              >
                <Settings className="w-5 h-5" style={{ color: accentColor }} />
              </div>
              <div>
                <p className="text-lg font-bold text-white">{vehicle.transmission.type}</p>
                <p className="text-xs text-gray-500 uppercase tracking-wider">Transmission</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div
                className="p-2 rounded-lg"
                style={{ backgroundColor: `rgba(${accentColorRgb}, 0.1)` }}
              >
                <Gauge className="w-5 h-5" style={{ color: accentColor }} />
              </div>
              <div>
                <p className="text-lg font-bold text-white">{vehicle.engine.type}</p>
                <p className="text-xs text-gray-500 uppercase tracking-wider">Engine</p>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div
            className="flex items-center justify-between p-4 rounded-xl transition-all duration-300 group-hover:translate-x-1"
            style={{ backgroundColor: `rgba(${accentColorRgb}, 0.1)` }}
          >
            <span className="text-sm font-medium text-gray-300">Launch Simulation</span>
            <ChevronRight
              className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1"
              style={{ color: accentColor }}
            />
          </div>
        </div>

        {/* Corner accent */}
        <div
          className="absolute top-0 right-0 w-32 h-32 opacity-20"
          style={{
            background: `radial-gradient(circle at 100% 0%, ${accentColor} 0%, transparent 70%)`,
          }}
        />
      </div>
    </div>
  );
}
