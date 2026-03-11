import { useState } from 'react';
import { Activity, Cpu, Gauge, Settings, Zap, Radio, TrendingUp } from 'lucide-react';
import { VehicleCard } from './components/VehicleCard';
import { SimulationLayout } from './components/SimulationLayout';
import { porsche918 } from './vehicles/porsche918';
import { bmwM5 } from './vehicles/bmwM5';

function App() {
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  const handleSelectVehicle = (vehicle) => {
    setSelectedVehicle(vehicle);
  };

  const handleBack = () => {
    setSelectedVehicle(null);
  };

  // Show simulation layout when vehicle is selected
  if (selectedVehicle) {
    return <SimulationLayout vehicle={selectedVehicle} onBack={handleBack} />;
  }

  // Show landing page
  return (
    <div className="h-screen w-screen bg-[#08080c] relative overflow-hidden flex flex-col">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
            `,
            backgroundSize: '100px 100px',
          }}
        />

        {/* Large cyan glow */}
        <div
          className="absolute -top-[500px] -left-[500px] w-[1000px] h-[1000px] rounded-full blur-3xl opacity-15"
          style={{ backgroundColor: '#00f5ff' }}
        />

        {/* Large orange glow */}
        <div
          className="absolute -bottom-[500px] -right-[500px] w-[1000px] h-[1000px] rounded-full blur-3xl opacity-15"
          style={{ backgroundColor: '#ff6b00' }}
        />
      </div>

      {/* Header */}
      <header className="relative z-10 px-12 py-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="p-4 bg-gradient-to-br from-[#00f5ff] to-[#ff6b00] rounded-2xl">
              <Activity className="w-8 h-8 text-black" />
            </div>
            <div>
              <h1 className="text-2xl font-normal text-white tracking-tight">Digital Twin</h1>
              <p className="text-sm text-gray-600 tracking-widest uppercase mt-1">Automotive Simulation</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3 px-6 py-4 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
              <Cpu className="w-5 h-5 text-cyan-400 opacity-70" />
              <span className="text-sm text-gray-400 font-light">Physics Engine v1.0</span>
            </div>
            <div className="flex items-center gap-3 px-6 py-4 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
              <Radio className="w-5 h-5 text-orange-400 opacity-70" />
              <span className="text-sm text-gray-400 font-light">Real-time Telemetry</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 flex-1 flex flex-col px-12 pb-10">
        {/* Title */}
        <div className="text-center py-8 flex flex-col items-center justify-center">
          <h2 className="text-6xl font-light text-white mb-6 tracking-tight">
            Select Your Vehicle
          </h2>
          <p className="text-xl text-gray-500 font-light max-w-3xl leading-relaxed text-center">
            Experience real-time powertrain, transmission, and suspension physics simulation
          </p>
        </div>

        {/* Vehicle cards - fill remaining space */}
        <div className="flex-1 grid grid-cols-2 gap-12 min-h-0">
          <VehicleCard
            vehicle={porsche918}
            accent="cyan"
            onSelect={() => handleSelectVehicle(porsche918)}
          />
          <VehicleCard
            vehicle={bmwM5}
            accent="orange"
            onSelect={() => handleSelectVehicle(bmwM5)}
          />
        </div>

        {/* Features bar */}
        <div className="mt-10 grid grid-cols-4 gap-8">
          {[
            { icon: Gauge, label: 'Powertrain', desc: 'Torque & HP curves', color: '#00f5ff' },
            { icon: Settings, label: 'Transmission', desc: 'Animated gearbox', color: '#a855f7' },
            { icon: TrendingUp, label: 'Suspension', desc: 'Weight transfer', color: '#22c55e' },
            { icon: Zap, label: 'Telemetry', desc: 'Live data feeds', color: '#ff6b00' },
          ].map((feature) => (
            <div
              key={feature.label}
              className="flex items-center gap-6 p-6 rounded-2xl bg-white/[0.02] border border-white/[0.05]"
            >
              <div
                className="p-4 rounded-xl"
                style={{ backgroundColor: `${feature.color}10` }}
              >
                <feature.icon className="w-6 h-6 opacity-80" style={{ color: feature.color }} />
              </div>
              <div>
                <p className="text-lg font-normal text-white">{feature.label}</p>
                <p className="text-sm text-gray-600 font-light mt-1">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default App;
