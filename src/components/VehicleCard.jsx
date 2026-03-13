import { useState, useEffect } from 'react';
import { Gauge, Settings, Activity, Zap, Cog, ArrowRight, Play, Box } from 'lucide-react';

const FEATURES = [
  { id: 'powertrain', label: 'Powertrain', desc: 'Torque & HP curves', icon: Gauge },
  { id: 'transmission', label: 'Transmission', desc: 'Animated gearbox', icon: Settings },
  { id: 'suspension', label: 'Suspension', desc: 'Weight transfer', icon: Activity },
  { id: 'telemetry', label: 'Telemetry', desc: 'Live data feeds', icon: Zap },
];

export function VehicleCard({ vehicle, accent, onSelect, onShowcase, position }) {
  const [isVisible, setIsVisible] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  const accentColor = accent === 'cyan' ? '#00f5ff' : '#ff6b00';
  const accentRgb = accent === 'cyan' ? '0, 245, 255' : '255, 107, 0';
  const brandName = vehicle.id === 'porsche918' ? 'Porsche' : 'BMW';

  // Entrance animation
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), position === 'left' ? 100 : 200);
    return () => clearTimeout(timer);
  }, [position]);

  // Track mouse for gradient effect
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className={`group relative h-full overflow-hidden transition-all duration-700 ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'
      }`}
      style={{
        backgroundColor: '#0a0a0f',
      }}
    >
      {/* Animated gradient background */}
      <div
        className="absolute inset-0 opacity-40 transition-opacity duration-500 group-hover:opacity-60"
        style={{
          background: `
            radial-gradient(ellipse 80% 60% at ${mousePos.x}% ${mousePos.y}%, rgba(${accentRgb}, 0.15) 0%, transparent 50%),
            radial-gradient(ellipse 100% 80% at 50% 100%, rgba(${accentRgb}, 0.08) 0%, transparent 50%)
          `,
        }}
      />

      {/* Slow moving ambient gradient */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background: `radial-gradient(ellipse 120% 80% at 30% 80%, rgba(${accentRgb}, 0.12) 0%, transparent 60%)`,
          animation: 'pulse 8s ease-in-out infinite',
        }}
      />

      {/* Large watermark text */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"
        style={{ opacity: 0.03 }}
      >
        <span
          className="text-[20vw] font-black tracking-tighter whitespace-nowrap"
          style={{ color: accentColor }}
        >
          {vehicle.shortName || vehicle.name}
        </span>
      </div>

      {/* Hover brightness overlay */}
      <div
        className="absolute inset-0 bg-white opacity-0 group-hover:opacity-[0.02] transition-opacity duration-500 pointer-events-none"
      />

      {/* Content container */}
      <div className="relative z-10 h-full flex flex-col px-12 py-10">
        {/* Top section - Brand and badges */}
        <div className="flex items-start justify-between mb-6">
          {/* Brand label */}
          <div>
            <p
              className="text-sm font-light tracking-[0.3em] uppercase mb-3"
              style={{ color: accentColor, opacity: 0.8 }}
            >
              {brandName}
            </p>
          </div>

          {/* Year and drivetrain badges */}
          <div className="flex items-center gap-3">
            <span
              className="px-3 py-1.5 rounded-full text-xs font-light tracking-wider"
              style={{
                backgroundColor: `rgba(${accentRgb}, 0.1)`,
                color: accentColor,
                border: `1px solid rgba(${accentRgb}, 0.2)`,
              }}
            >
              {vehicle.year}
            </span>
            <span
              className="px-3 py-1.5 rounded-full text-xs font-light tracking-wider"
              style={{
                backgroundColor: `rgba(${accentRgb}, 0.1)`,
                color: accentColor,
                border: `1px solid rgba(${accentRgb}, 0.2)`,
              }}
            >
              {vehicle.drivetrain}
            </span>
          </div>
        </div>

        {/* Main content - centered */}
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          {/* Massive vehicle name */}
          <h2
            className="text-[5.5rem] leading-none font-bold tracking-tight mb-8"
            style={{
              color: accentColor,
              textShadow: `0 0 80px rgba(${accentRgb}, 0.4)`,
            }}
          >
            {vehicle.shortName || vehicle.name}
          </h2>

          {/* Engine type */}
          <p className="text-lg text-gray-500 font-light tracking-wide mb-10">
            {vehicle.engine.type}
          </p>

          {/* Power stats cards */}
          <div className="flex items-center gap-8 mb-10">
            {/* Horsepower */}
            <div
              className="px-8 py-5 rounded-2xl border text-center"
              style={{
                backgroundColor: `rgba(${accentRgb}, 0.06)`,
                borderColor: `rgba(${accentRgb}, 0.15)`,
              }}
            >
              <p
                className="text-4xl font-light font-mono tracking-tight"
                style={{ color: accentColor }}
              >
                {vehicle.engine.maxHorsepower}
              </p>
              <p className="text-xs text-gray-500 mt-2 font-light tracking-widest uppercase">
                Horsepower
              </p>
            </div>

            {/* Divider */}
            <div
              className="w-px h-16"
              style={{ backgroundColor: `rgba(${accentRgb}, 0.2)` }}
            />

            {/* Torque */}
            <div
              className="px-8 py-5 rounded-2xl border text-center"
              style={{
                backgroundColor: 'rgba(255,255,255,0.02)',
                borderColor: 'rgba(255,255,255,0.08)',
              }}
            >
              <p className="text-4xl font-light font-mono tracking-tight text-white">
                {vehicle.engine.maxTorque}
              </p>
              <p className="text-xs text-gray-500 mt-2 font-light tracking-widest uppercase">
                Nm Torque
              </p>
            </div>
          </div>

          {/* Specs row */}
          <div className="flex items-center justify-center gap-10 mb-10">
            <div className="flex items-center gap-3">
              <Cog className="w-4 h-4 opacity-50" style={{ color: accentColor }} />
              <span className="text-sm text-gray-400 font-light">{vehicle.transmission.gears}-Speed</span>
              <span className="text-sm text-gray-600">
                {vehicle.transmission.type.includes('PDK') ? 'PDK' : 'DCT'}
              </span>
            </div>
            <div className="w-1 h-1 rounded-full bg-gray-700" />
            <div className="flex items-center gap-3">
              <Gauge className="w-4 h-4 opacity-50" style={{ color: accentColor }} />
              <span className="text-sm text-gray-400 font-light">{(vehicle.engine.redline / 1000).toFixed(1)}k</span>
              <span className="text-sm text-gray-600">Redline</span>
            </div>
            <div className="w-1 h-1 rounded-full bg-gray-700" />
            <div className="flex items-center gap-3">
              <Activity className="w-4 h-4 opacity-50" style={{ color: accentColor }} />
              <span className="text-sm text-gray-400 font-light">{vehicle.weight}</span>
              <span className="text-sm text-gray-600">kg</span>
            </div>
          </div>
        </div>

        {/* Bottom section - Feature pills + Launch button */}
        <div className="mt-auto">
          {/* Feature pills 2x2 grid */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.id}
                  className="flex items-center gap-4 px-5 py-4 rounded-xl border transition-all duration-300 hover:scale-[1.02]"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.02)',
                    borderColor: 'rgba(255,255,255,0.06)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = `rgba(${accentRgb}, 0.08)`;
                    e.currentTarget.style.borderColor = `rgba(${accentRgb}, 0.2)`;
                    e.currentTarget.style.boxShadow = `0 0 20px rgba(${accentRgb}, 0.15)`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <Icon className="w-5 h-5 opacity-60" style={{ color: accentColor }} />
                  <div>
                    <p className="text-sm text-white font-light">{feature.label}</p>
                    <p className="text-xs text-gray-600 font-light">{feature.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action buttons */}
          <div className="flex gap-3">
            {/* 3D Showcase button */}
            <button
              onClick={onShowcase}
              className="flex-1 flex items-center justify-center gap-3 py-5 rounded-xl border transition-all duration-300 group/show cursor-pointer"
              style={{
                backgroundColor: 'rgba(255,255,255,0.03)',
                borderColor: 'rgba(255,255,255,0.1)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = `rgba(${accentRgb}, 0.12)`;
                e.currentTarget.style.borderColor = `rgba(${accentRgb}, 0.35)`;
                e.currentTarget.style.boxShadow = `0 0 25px rgba(${accentRgb}, 0.2)`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.03)';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <Box className="w-5 h-5 text-gray-400 group-hover/show:text-white transition-colors" style={{ color: `rgba(${accentRgb}, 0.6)` }} />
              <span className="text-sm font-light tracking-wide text-gray-400 group-hover/show:text-white transition-colors">
                3D Showcase
              </span>
            </button>

            {/* Launch Simulation button */}
            <button
              onClick={onSelect}
              className="flex-[1.5] flex items-center justify-center gap-4 py-5 rounded-xl border transition-all duration-300 group/btn cursor-pointer"
              style={{
                backgroundColor: `rgba(${accentRgb}, 0.1)`,
                borderColor: `rgba(${accentRgb}, 0.25)`,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = `rgba(${accentRgb}, 0.2)`;
                e.currentTarget.style.borderColor = accentColor;
                e.currentTarget.style.boxShadow = `0 0 30px rgba(${accentRgb}, 0.3)`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = `rgba(${accentRgb}, 0.1)`;
                e.currentTarget.style.borderColor = `rgba(${accentRgb}, 0.25)`;
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <Play
                className="w-5 h-5"
                style={{ color: accentColor }}
              />
              <span
                className="text-lg font-light tracking-wide"
                style={{ color: accentColor }}
              >
                Launch Simulation
              </span>
              <ArrowRight
                className="w-5 h-5 transition-transform duration-300 group-hover/btn:translate-x-2"
                style={{ color: accentColor }}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Card outer glow on hover */}
      <div
        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          boxShadow: `inset 0 0 100px rgba(${accentRgb}, 0.05)`,
        }}
      />
    </div>
  );
}
