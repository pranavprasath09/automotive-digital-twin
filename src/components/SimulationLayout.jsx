import { useState } from 'react';
import {
  ArrowLeft,
  LayoutDashboard,
  Gauge,
  Settings,
  Activity,
  LineChart,
  Play,
  Pause,
  RotateCcw,
  Box,
} from 'lucide-react';
import { useSimulation } from '../physics/useSimulation';
import { DashboardPage } from '../pages/DashboardPage';
import { PowertrainPage } from '../pages/PowertrainPage';
import { TransmissionPage } from '../pages/TransmissionPage';
import { SuspensionPage } from '../pages/SuspensionPage';
import { TelemetryPage } from '../pages/TelemetryPage';
import { Porsche918ShowcasePage } from '../pages/Porsche918ShowcasePage';
import { BMWM5ShowcasePage } from '../pages/BMWM5ShowcasePage';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'powertrain', label: 'Powertrain', icon: Gauge },
  { id: 'transmission', label: 'Transmission', icon: Settings },
  { id: 'suspension', label: 'Suspension', icon: Activity },
  { id: 'telemetry', label: 'Telemetry', icon: LineChart },
  { id: 'showcase', label: '3D Showcase', icon: Box },
];

export function SimulationLayout({ vehicle, onBack }) {
  const [activePage, setActivePage] = useState('dashboard');
  const simulation = useSimulation(vehicle);

  const accentColor = vehicle.accentColor || '#00f5ff';
  const accentRgb = accentColor === '#00f5ff' ? '0, 245, 255' : '255, 107, 0';

  const isShowcase = activePage === 'showcase';

  const renderPage = () => {
    const pageProps = { vehicle, simulation, accentColor, accentRgb };

    switch (activePage) {
      case 'dashboard':
        return <DashboardPage {...pageProps} />;
      case 'powertrain':
        return <PowertrainPage {...pageProps} />;
      case 'transmission':
        return <TransmissionPage {...pageProps} />;
      case 'suspension':
        return <SuspensionPage {...pageProps} />;
      case 'telemetry':
        return <TelemetryPage {...pageProps} />;
      case 'showcase':
        return vehicle.id === 'porsche918'
          ? <Porsche918ShowcasePage />
          : <BMWM5ShowcasePage />;
      default:
        return <DashboardPage {...pageProps} />;
    }
  };

  return (
    <div className="h-screen w-screen bg-[#0a0a0f] flex overflow-hidden">
      {/* Sidebar */}
      <aside className="w-24 bg-[#0c0c12] border-r border-white/[0.06] flex flex-col">
        {/* Back button */}
        <div className="p-5">
          <button
            onClick={onBack}
            className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:bg-white/[0.06] hover:border-white/[0.15] transition-all duration-300 flex items-center justify-center group"
          >
            <ArrowLeft className="w-5 h-5 text-gray-500 group-hover:text-white transition-colors" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6">
          <ul className="space-y-3 px-5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;

              return (
                <li key={item.id}>
                  <button
                    onClick={() => setActivePage(item.id)}
                    className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 relative group border"
                    style={{
                      backgroundColor: isActive
                        ? `rgba(${accentRgb}, 0.12)`
                        : 'rgba(255,255,255,0.02)',
                      borderColor: isActive
                        ? `rgba(${accentRgb}, 0.3)`
                        : 'rgba(255,255,255,0.05)',
                      boxShadow: isActive
                        ? `0 0 20px rgba(${accentRgb}, 0.15)`
                        : 'none',
                    }}
                  >
                    <Icon
                      className="w-5 h-5 transition-colors"
                      style={{
                        color: isActive ? accentColor : 'rgba(255,255,255,0.35)',
                      }}
                    />

                    {/* Active indicator */}
                    {isActive && (
                      <div
                        className="absolute -left-5 top-1/2 -translate-y-1/2 w-1.5 h-8 rounded-r-full"
                        style={{
                          backgroundColor: accentColor,
                          boxShadow: `0 0 10px ${accentColor}`,
                        }}
                      />
                    )}

                    {/* Tooltip */}
                    <div
                      className="absolute left-full ml-4 px-4 py-2.5 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none whitespace-nowrap z-50 border"
                      style={{
                        backgroundColor: 'rgba(15,15,20,0.95)',
                        borderColor: 'rgba(255,255,255,0.1)',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
                      }}
                    >
                      <span className="text-sm font-light text-white">{item.label}</span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Simulation controls */}
        <div className="p-5 space-y-3">
          <button
            onClick={simulation.reset}
            className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:bg-white/[0.06] hover:border-white/[0.15] transition-all duration-300 flex items-center justify-center group"
          >
            <RotateCcw className="w-5 h-5 text-gray-500 group-hover:text-white transition-colors" />
          </button>

          <button
            onClick={simulation.toggleRunning}
            className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 border"
            style={{
              backgroundColor: `rgba(${accentRgb}, 0.15)`,
              borderColor: `rgba(${accentRgb}, 0.3)`,
              boxShadow: `0 0 20px rgba(${accentRgb}, 0.2)`,
            }}
          >
            {simulation.isRunning ? (
              <Pause className="w-5 h-5" style={{ color: accentColor }} />
            ) : (
              <Play className="w-5 h-5 ml-0.5" style={{ color: accentColor }} />
            )}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top header — collapsed on showcase page to prevent layout jump */}
        <header
          className={`border-b flex items-center justify-between px-8 transition-all duration-300 overflow-hidden ${isShowcase ? 'h-0 border-transparent' : 'h-16'}`}
          style={{
            backgroundColor: 'rgba(12,12,18,0.8)',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-light text-white tracking-wide">{vehicle.name}</h1>
            <div
              className="px-4 py-1.5 rounded-full"
              style={{ backgroundColor: `rgba(${accentRgb}, 0.1)` }}
            >
              <span
                className="text-xs font-light uppercase tracking-widest"
                style={{ color: accentColor }}
              >
                {NAV_ITEMS.find((n) => n.id === activePage)?.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            {/* Throttle quick display */}
            <div
              className="flex items-center gap-4 px-5 py-3 rounded-2xl border"
              style={{
                backgroundColor: 'rgba(255,255,255,0.02)',
                borderColor: 'rgba(255,255,255,0.06)',
              }}
            >
              <span className="text-xs text-gray-500 font-light tracking-wider">THR</span>
              <div className="w-32 h-1.5 bg-white/[0.08] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-100"
                  style={{
                    width: `${simulation.state.throttle}%`,
                    backgroundColor: accentColor,
                    boxShadow: `0 0 10px ${accentColor}`,
                  }}
                />
              </div>
              <span
                className="text-sm font-mono tabular-nums w-10"
                style={{ color: accentColor }}
              >
                {simulation.state.throttle}%
              </span>
            </div>

            {/* RPM display */}
            <div
              className="px-5 py-3 rounded-2xl flex items-center gap-3 border"
              style={{
                backgroundColor: `rgba(${accentRgb}, 0.08)`,
                borderColor: `rgba(${accentRgb}, 0.2)`,
              }}
            >
              <div
                className={`w-2.5 h-2.5 rounded-full ${simulation.isRunning ? 'animate-pulse' : ''}`}
                style={{
                  backgroundColor: simulation.isRunning ? '#22c55e' : '#ff3333',
                  boxShadow: simulation.isRunning ? '0 0 10px #22c55e' : '0 0 10px #ff3333',
                }}
              />
              <span className="text-base font-mono text-white tracking-wide">
                {Math.round(simulation.state.rpm).toLocaleString()}
              </span>
              <span className="text-xs text-gray-500 font-light">RPM</span>
            </div>

            {/* Gear display */}
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center border"
              style={{
                backgroundColor: `rgba(${accentRgb}, 0.12)`,
                borderColor: `rgba(${accentRgb}, 0.3)`,
                boxShadow: `0 0 20px rgba(${accentRgb}, 0.15)`,
              }}
            >
              <span
                className="text-2xl font-mono"
                style={{ color: accentColor }}
              >
                {simulation.state.gear}
              </span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 overflow-hidden">{renderPage()}</div>
      </main>
    </div>
  );
}
