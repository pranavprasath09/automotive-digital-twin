import { useState } from 'react';
import { Activity, Cpu, TrendingUp } from 'lucide-react';
import { VehicleCard } from './components/VehicleCard';
import { SimulationDashboard } from './components/SimulationDashboard';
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

  // Show simulation dashboard when vehicle is selected
  if (selectedVehicle) {
    return <SimulationDashboard vehicle={selectedVehicle} onBack={handleBack} />;
  }

  // Show landing page
  return (
    <div className="min-h-screen bg-[#0a0a0f] relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
          }}
        />

        {/* Cyan glow top-left */}
        <div
          className="absolute -top-40 -left-40 w-96 h-96 rounded-full blur-3xl opacity-20"
          style={{ backgroundColor: '#00f5ff' }}
        />

        {/* Orange glow bottom-right */}
        <div
          className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full blur-3xl opacity-20"
          style={{ backgroundColor: '#ff6b00' }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
        <header className="py-8 px-8">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-[#00f5ff] to-[#ff6b00] rounded-lg">
                <Activity className="w-6 h-6 text-black" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white tracking-tight">Digital Twin</h1>
                <p className="text-xs text-gray-500 uppercase tracking-widest">Automotive Simulation</p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 text-gray-500">
                <Cpu className="w-4 h-4" />
                <span className="text-xs uppercase tracking-wider">Physics Engine v1.0</span>
              </div>
              <div className="flex items-center gap-2 text-gray-500">
                <TrendingUp className="w-4 h-4" />
                <span className="text-xs uppercase tracking-wider">Real-time Telemetry</span>
              </div>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 flex items-center justify-center px-8 py-12">
          <div className="max-w-6xl w-full">
            {/* Title section */}
            <div className="text-center mb-16">
              <h2 className="text-5xl font-bold text-white mb-4 tracking-tight">
                Select Your Vehicle
              </h2>
              <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                Choose a high-performance vehicle to begin the digital twin simulation.
                Experience real-time powertrain, transmission, and suspension physics.
              </p>
            </div>

            {/* Vehicle cards */}
            <div className="grid md:grid-cols-2 gap-8">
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

            {/* Features */}
            <div className="mt-16 grid grid-cols-4 gap-6">
              {[
                { label: 'Powertrain', desc: 'Torque & HP curves' },
                { label: 'Transmission', desc: 'Gear simulation' },
                { label: 'Suspension', desc: 'Weight transfer' },
                { label: 'Telemetry', desc: 'Real-time data' },
              ].map((feature, i) => (
                <div
                  key={feature.label}
                  className="text-center p-4 rounded-xl bg-white/[0.02] border border-white/5"
                >
                  <p className="text-white font-medium mb-1">{feature.label}</p>
                  <p className="text-xs text-gray-500">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="py-6 px-8 border-t border-white/5">
          <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-gray-600">
            <p>Automotive Digital Twin Simulation Platform</p>
            <p>Built with React + Vite</p>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
