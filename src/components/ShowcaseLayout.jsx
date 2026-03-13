import React, { useState, useEffect, useMemo, useCallback, Suspense } from 'react';

// ─── Loading Screen ──────────────────────────────────────────────
const LoadingScreen = React.memo(function LoadingScreen({ vehicleName, accentColor, accentRgb }) {
  const [dots, setDots] = useState('');

  useEffect(() => {
    const iv = setInterval(() => {
      setDots((d) => (d.length >= 3 ? '' : d + '.'));
    }, 400);
    return () => clearInterval(iv);
  }, []);

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: '#0a0a0f' }}>
      {/* Grid background */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />
      <div className="text-center relative z-10">
        {/* Spinner */}
        <div
          className="w-16 h-16 mx-auto mb-8 rounded-full border-2 border-transparent"
          style={{
            borderTopColor: accentColor,
            borderRightColor: `rgba(${accentRgb}, 0.3)`,
            animation: 'spin 1s linear infinite',
            boxShadow: `0 0 30px rgba(${accentRgb}, 0.3)`,
          }}
        />
        <p className="text-xs tracking-[0.4em] uppercase font-light" style={{ color: accentColor }}>
          Loading {vehicleName} Model{dots}
        </p>
      </div>
    </div>
  );
});

// ─── Corner Brackets ─────────────────────────────────────────────
const CornerBrackets = React.memo(function CornerBrackets({ accentColor, position }) {
  const size = 12;
  const styles = useMemo(() => {
    const base = { position: 'absolute', width: size, height: size };
    switch (position) {
      case 'tl': return { ...base, top: -1, left: -1, borderTop: `1px solid ${accentColor}`, borderLeft: `1px solid ${accentColor}` };
      case 'tr': return { ...base, top: -1, right: -1, borderTop: `1px solid ${accentColor}`, borderRight: `1px solid ${accentColor}` };
      case 'bl': return { ...base, bottom: -1, left: -1, borderBottom: `1px solid ${accentColor}`, borderLeft: `1px solid ${accentColor}` };
      case 'br': return { ...base, bottom: -1, right: -1, borderBottom: `1px solid ${accentColor}`, borderRight: `1px solid ${accentColor}` };
      default: return base;
    }
  }, [accentColor, position]);

  return <div style={styles} />;
});

// ─── Info Panel ──────────────────────────────────────────────────
const InfoPanel = React.memo(function InfoPanel({ title, items, accentColor, accentRgb, delay, corner }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  const positionClasses = useMemo(() => {
    switch (corner) {
      case 'tl': return 'top-4 left-4';
      case 'tr': return 'top-4 right-4';
      case 'bl': return 'bottom-20 left-4';
      case 'br': return 'bottom-20 right-4';
      default: return '';
    }
  }, [corner]);

  const translateFrom = useMemo(() => {
    switch (corner) {
      case 'tl': return 'translate-x-[-30px] translate-y-[-30px]';
      case 'tr': return 'translate-x-[30px] translate-y-[-30px]';
      case 'bl': return 'translate-x-[-30px] translate-y-[30px]';
      case 'br': return 'translate-x-[30px] translate-y-[30px]';
      default: return '';
    }
  }, [corner]);

  return (
    <div
      className={`absolute ${positionClasses} max-w-[280px] z-30 transition-all duration-700 ${
        visible ? 'opacity-100 translate-x-0 translate-y-0' : `opacity-0 ${translateFrom}`
      }`}
    >
      <div
        className="relative rounded-2xl p-6 group/panel transition-all duration-300 hover:brightness-110"
        style={{
          background: 'rgba(0,0,0,0.6)',
          border: `1px solid rgba(${accentRgb}, 0.2)`,
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = `rgba(${accentRgb}, 0.4)`;
          e.currentTarget.style.boxShadow = `0 0 30px rgba(${accentRgb}, 0.1)`;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = `rgba(${accentRgb}, 0.2)`;
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        {/* Corner brackets */}
        <CornerBrackets accentColor={accentColor} position="tl" />
        <CornerBrackets accentColor={accentColor} position="tr" />
        <CornerBrackets accentColor={accentColor} position="bl" />
        <CornerBrackets accentColor={accentColor} position="br" />

        {/* Breathing glow border animation */}
        <div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            boxShadow: `inset 0 0 20px rgba(${accentRgb}, 0.05)`,
            animation: 'pulse 4s ease-in-out infinite',
          }}
        />

        <h3
          className="text-xs font-light tracking-[0.25em] uppercase mb-4"
          style={{ color: accentColor }}
        >
          {title}
        </h3>
        <div className="space-y-2.5">
          {items.map((item, i) => (
            <p key={i} className="text-xs text-gray-400 font-light leading-relaxed">
              <span className="font-mono" style={{ color: 'rgba(255,255,255,0.7)' }}>{'>'} </span>
              {item}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
});

// ─── Bottom Spec Bar ─────────────────────────────────────────────
const SpecBar = React.memo(function SpecBar({ specs, accentColor, accentRgb }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className={`absolute bottom-0 left-0 right-0 z-30 transition-all duration-700 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}
    >
      <div
        className="flex items-center justify-center gap-1 px-8 py-4"
        style={{
          background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.4) 60%, transparent 100%)',
        }}
      >
        {specs.map((spec, i) => (
          <React.Fragment key={i}>
            <div className="flex items-center gap-2 px-4">
              <span className="text-xs text-gray-500 font-light tracking-wider uppercase">{spec.label}</span>
              <span className="text-sm font-mono font-light" style={{ color: accentColor }}>
                {spec.value}
              </span>
            </div>
            {i < specs.length - 1 && (
              <div className="w-px h-4" style={{ backgroundColor: `rgba(${accentRgb}, 0.2)` }} />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
});

// ─── Vehicle Header ──────────────────────────────────────────────
const VehicleHeader = React.memo(function VehicleHeader({ brand, model, accentColor, accentRgb }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 200);
    return () => clearTimeout(timer);
  }, []);

  const spacedBrand = useMemo(() => brand.split('').join(' ').toUpperCase(), [brand]);

  return (
    <div
      className={`absolute top-0 left-0 right-0 z-30 text-center pt-6 pb-4 transition-all duration-700 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-6'
      }`}
      style={{
        background: 'linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 60%, transparent 100%)',
      }}
    >
      <p
        className="text-xs font-light tracking-[0.5em] mb-2"
        style={{ color: `rgba(${accentRgb}, 0.6)` }}
      >
        {spacedBrand}
      </p>
      <h1
        className="text-5xl font-bold tracking-tight"
        style={{
          color: accentColor,
          textShadow: `0 0 60px rgba(${accentRgb}, 0.4)`,
        }}
      >
        {model}
      </h1>
      {/* Neon divider */}
      <div className="flex justify-center mt-4">
        <div
          className="h-px w-48"
          style={{
            background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`,
            boxShadow: `0 0 15px rgba(${accentRgb}, 0.5)`,
          }}
        />
      </div>
    </div>
  );
});

// ─── Main Showcase Layout ────────────────────────────────────────
export const ShowcaseLayout = React.memo(function ShowcaseLayout({
  brand,
  model,
  accentColor,
  accentRgb,
  panels,
  specs,
  children, // 3D scene
}) {
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    // Give the 3D scene a moment to load
    const timer = setTimeout(() => setSceneReady(true), 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="h-full w-full relative overflow-hidden" style={{ backgroundColor: '#0a0a0f' }}>
      {/* Scanline overlay */}
      <div
        className="absolute inset-0 pointer-events-none z-40 opacity-[0.02]"
        style={{
          backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)`,
        }}
      />

      {/* Subtle vignette */}
      <div
        className="absolute inset-0 pointer-events-none z-20"
        style={{
          background: 'radial-gradient(ellipse 80% 80% at 50% 50%, transparent 40%, rgba(0,0,0,0.6) 100%)',
        }}
      />

      {/* 3D Scene container */}
      <div className="absolute inset-0 z-10">
        <Suspense fallback={<LoadingScreen vehicleName={model} accentColor={accentColor} accentRgb={accentRgb} />}>
          {children}
        </Suspense>
      </div>

      {/* Header */}
      <VehicleHeader brand={brand} model={model} accentColor={accentColor} accentRgb={accentRgb} />

      {/* Four corner panels */}
      {panels.topLeft && (
        <InfoPanel
          title={panels.topLeft.title}
          items={panels.topLeft.items}
          accentColor={accentColor}
          accentRgb={accentRgb}
          delay={400}
          corner="tl"
        />
      )}
      {panels.topRight && (
        <InfoPanel
          title={panels.topRight.title}
          items={panels.topRight.items}
          accentColor={accentColor}
          accentRgb={accentRgb}
          delay={600}
          corner="tr"
        />
      )}
      {panels.bottomLeft && (
        <InfoPanel
          title={panels.bottomLeft.title}
          items={panels.bottomLeft.items}
          accentColor={accentColor}
          accentRgb={accentRgb}
          delay={800}
          corner="bl"
        />
      )}
      {panels.bottomRight && (
        <InfoPanel
          title={panels.bottomRight.title}
          items={panels.bottomRight.items}
          accentColor={accentColor}
          accentRgb={accentRgb}
          delay={1000}
          corner="br"
        />
      )}

      {/* Bottom spec bar */}
      <SpecBar specs={specs} accentColor={accentColor} accentRgb={accentRgb} />
    </div>
  );
});
