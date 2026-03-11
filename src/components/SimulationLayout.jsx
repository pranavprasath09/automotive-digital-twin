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
} from 'lucide-react';
import { useSimulation } from '../physics/useSimulation';
import { DashboardPage } from '../pages/DashboardPage';
import { PowertrainPage } from '../pages/PowertrainPage';
import { TransmissionPage } from '../pages/TransmissionPage';
import { SuspensionPage } from '../pages/SuspensionPage';
import { TelemetryPage } from '../pages/TelemetryPage';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'powertrain', label: 'Powertrain', icon: Gauge },
  { id: 'transmission', label: 'Transmission', icon: Settings },
  { id: 'suspension', label: 'Suspension', icon: Activity },
  { id: 'telemetry', label: 'Telemetry', icon: LineChart },
];

export function SimulationLayout({ vehicle, onBack }) {
  const [activePage, setActivePage] = useState('dashboard');
  const simulation = useSimulation(vehicle);

  const accentColor = vehicle.accentColor || '#00f5ff';
  const accentRgb = accentColor === '#00f5ff' ? '0, 245, 255' : '255, 107, 0';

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
      default:
        return <DashboardPage {...pageProps} />;
    }
  };

  return (
    <div className="h-screen w-screen bg-[#0a0a0f] flex overflow-hidden">
      {/* Sidebar */}
      <aside className="w-20 bg-[#0d0d14] border-r border-white/5 flex flex-col">
        {/* Back button */}
        <div className="p-4">
          <button
            onClick={onBack}
            className="w-12 h-12 rounded-xl bg-white/5 hover:bg-white/10 transition-colors flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4">
          <ul className="space-y-2 px-4">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;

              return (
                <li key={item.id}>
                  <button
                    onClick={() => setActivePage(item.id)}
                    className="w-12 h-12 rounded-xl flex items-center justify-center transition-all relative group"
                    style={{
                      backgroundColor: isActive
                        ? `rgba(${accentRgb}, 0.15)`
                        : 'transparent',
                    }}
                  >
                    <Icon
                      className="w-5 h-5 transition-colors"
                      style={{
                        color: isActive ? accentColor : 'rgba(255,255,255,0.4)',
                      }}
                    />

                    {/* Active indicator */}
                    {isActive && (
                      <div
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full"
                        style={{ backgroundColor: accentColor }}
                      />
                    )}

                    {/* Tooltip */}
                    <div className="absolute left-full ml-3 px-3 py-1.5 bg-[#1a1a24] rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                      <span className="text-sm text-white">{item.label}</span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Simulation controls */}
        <div className="p-4 space-y-2">
          <button
            onClick={simulation.reset}
            className="w-12 h-12 rounded-xl bg-white/5 hover:bg-white/10 transition-colors flex items-center justify-center"
          >
            <RotateCcw className="w-4 h-4 text-gray-400" />
          </button>

          <button
            onClick={simulation.toggleRunning}
            className="w-12 h-12 rounded-xl flex items-center justify-center transition-colors"
            style={{
              backgroundColor: `rgba(${accentRgb}, 0.2)`,
            }}
          >
            {simulation.isRunning ? (
              <Pause className="w-4 h-4" style={{ color: accentColor }} />
            ) : (
              <Play className="w-4 h-4" style={{ color: accentColor }} />
            )}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top header */}
        <header className="h-14 bg-[#0d0d14] border-b border-white/5 flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-bold text-white">{vehicle.name}</h1>
            <span className="text-xs text-gray-500 uppercase tracking-wider">
              {NAV_ITEMS.find((n) => n.id === activePage)?.label}
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Throttle quick display */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">THR</span>
              <div className="w-24 h-2 bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-75"
                  style={{
                    width: `${simulation.state.throttle}%`,
                    backgroundColor: accentColor,
                  }}
                />
              </div>
              <span className="text-xs text-white tabular-nums w-8">
                {simulation.state.throttle}%
              </span>
            </div>

            {/* RPM display */}
            <div
              className="px-3 py-1.5 rounded-lg flex items-center gap-2"
              style={{ backgroundColor: `rgba(${accentRgb}, 0.1)` }}
            >
              <div
                className={`w-2 h-2 rounded-full ${simulation.isRunning ? 'animate-pulse' : ''}`}
                style={{
                  backgroundColor: simulation.isRunning ? '#22c55e' : '#ff3333',
                }}
              />
              <span className="text-sm font-mono text-white">
                {Math.round(simulation.state.rpm).toLocaleString()} RPM
              </span>
            </div>

            {/* Gear display */}
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center text-xl font-bold"
              style={{
                backgroundColor: `rgba(${accentRgb}, 0.15)`,
                color: accentColor,
              }}
            >
              {simulation.state.gear}
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 overflow-hidden">{renderPage()}</div>
      </main>
    </div>
  );
}
