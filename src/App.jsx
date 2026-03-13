import { useState, useCallback } from 'react';
import { VehicleCard } from './components/VehicleCard';
import { SimulationLayout } from './components/SimulationLayout';
import { Porsche918ShowcasePage } from './pages/Porsche918ShowcasePage';
import { BMWM5ShowcasePage } from './pages/BMWM5ShowcasePage';
import { porsche918 } from './vehicles/porsche918';
import { bmwM5 } from './vehicles/bmwM5';

function App() {
  // null = landing, { mode: 'sim', vehicle } = simulation, 'showcase-918' | 'showcase-m5' = showcase
  const [appState, setAppState] = useState(null);

  const handleSelectVehicle = useCallback((vehicle) => {
    setAppState({ mode: 'sim', vehicle });
  }, []);

  const handleBack = useCallback(() => {
    setAppState(null);
  }, []);

  const handleShowcase918 = useCallback(() => {
    setAppState('showcase-918');
  }, []);

  const handleShowcaseM5 = useCallback(() => {
    setAppState('showcase-m5');
  }, []);

  // Show showcase pages
  if (appState === 'showcase-918') {
    return (
      <ShowcaseWrapper onBack={handleBack}>
        <Porsche918ShowcasePage />
      </ShowcaseWrapper>
    );
  }

  if (appState === 'showcase-m5') {
    return (
      <ShowcaseWrapper onBack={handleBack}>
        <BMWM5ShowcasePage />
      </ShowcaseWrapper>
    );
  }

  // Show simulation layout when vehicle is selected
  if (appState?.mode === 'sim') {
    return <SimulationLayout vehicle={appState.vehicle} onBack={handleBack} />;
  }

  // Show landing page
  return (
    <div className="h-screen w-screen bg-[#0a0a0f] relative overflow-hidden flex flex-col">
      {/* Scanline texture overlay */}
      <div
        className="absolute inset-0 pointer-events-none z-50 opacity-[0.03]"
        style={{
          backgroundImage: `repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(255,255,255,0.03) 2px,
            rgba(255,255,255,0.03) 4px
          )`,
        }}
      />

      {/* Noise texture overlay */}
      <div
        className="absolute inset-0 pointer-events-none z-40 opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Header */}
      <header className="relative z-30 px-8 py-5">
        <div className="flex items-center justify-center">
          <div className="text-center">
            <p className="text-xs text-gray-600 tracking-[0.4em] uppercase mb-2 font-light">
              Automotive Digital Twin
            </p>
            <h1 className="text-2xl font-light text-white tracking-wide">
              Select Your Vehicle
            </h1>
          </div>
        </div>
      </header>

      {/* Neon divider line */}
      <div className="relative z-30 px-8">
        <div
          className="h-px w-full"
          style={{
            background: 'linear-gradient(90deg, transparent 0%, rgba(0,245,255,0.4) 25%, rgba(255,107,0,0.4) 75%, transparent 100%)',
            boxShadow: '0 0 20px rgba(0,245,255,0.3), 0 0 20px rgba(255,107,0,0.3)',
          }}
        />
      </div>

      {/* Main content - full height cards */}
      <main className="relative z-20 flex-1 flex">
        {/* Left card - Porsche 918 */}
        <div className="w-1/2 h-full">
          <VehicleCard
            vehicle={porsche918}
            accent="cyan"
            position="left"
            onSelect={() => handleSelectVehicle(porsche918)}
            onShowcase={handleShowcase918}
          />
        </div>

        {/* Center divider with glow */}
        <div className="relative z-30 w-px flex-shrink-0">
          <div
            className="absolute inset-0 w-px"
            style={{
              background: 'linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.15) 20%, rgba(255,255,255,0.15) 80%, transparent 100%)',
            }}
          />
          {/* Cyan glow on top half */}
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[100px] h-1/2"
            style={{
              background: 'radial-gradient(ellipse at center, rgba(0,245,255,0.15) 0%, transparent 70%)',
            }}
          />
          {/* Orange glow on bottom half */}
          <div
            className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[100px] h-1/2"
            style={{
              background: 'radial-gradient(ellipse at center, rgba(255,107,0,0.15) 0%, transparent 70%)',
            }}
          />
        </div>

        {/* Right card - BMW M5 */}
        <div className="w-1/2 h-full">
          <VehicleCard
            vehicle={bmwM5}
            accent="orange"
            position="right"
            onSelect={() => handleSelectVehicle(bmwM5)}
            onShowcase={handleShowcaseM5}
          />
        </div>
      </main>
    </div>
  );
}

// ─── Showcase Wrapper with Back Button ───────────────────────────
function ShowcaseWrapper({ onBack, children }) {
  return (
    <div className="h-screen w-screen relative overflow-hidden">
      {children}
      {/* Floating back button */}
      <button
        onClick={onBack}
        className="absolute top-5 left-5 z-50 w-12 h-12 rounded-2xl bg-black/60 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-300 flex items-center justify-center backdrop-blur-md group"
      >
        <svg
          className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
        </svg>
      </button>
    </div>
  );
}

export default App;
