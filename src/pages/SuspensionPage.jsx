import { useEffect, useRef, useMemo } from 'react';
import { ThrottleSlider } from '../components/ThrottleSlider';
import { Activity, ArrowUp, ArrowDown, RotateCw } from 'lucide-react';

function WeightTransferVisualization({ throttle, speed, traction, accentColor, accentRgb }) {
  const canvasRef = useRef(null);

  // Calculate weight transfer based on throttle and speed
  const weightTransfer = useMemo(() => {
    const acceleration = throttle / 100;
    const frontWeight = 50 - acceleration * 15; // Weight shifts rear under acceleration
    const rearWeight = 50 + acceleration * 15;
    return { front: frontWeight, rear: rearWeight };
  }, [throttle]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Car outline (top-down view)
    const carWidth = 120;
    const carHeight = 280;
    const carX = width / 2 - carWidth / 2;
    const carY = height / 2 - carHeight / 2;

    // Draw car body
    ctx.fillStyle = '#1a1a24';
    ctx.strokeStyle = `rgba(${accentRgb}, 0.5)`;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.roundRect(carX, carY, carWidth, carHeight, 20);
    ctx.fill();
    ctx.stroke();

    // Draw wheels with weight indication
    const wheelWidth = 25;
    const wheelHeight = 50;
    const wheelInset = 10;

    const wheels = [
      { x: carX - wheelWidth + wheelInset, y: carY + 30, weight: weightTransfer.front * 0.5 },
      { x: carX + carWidth - wheelInset, y: carY + 30, weight: weightTransfer.front * 0.5 },
      { x: carX - wheelWidth + wheelInset, y: carY + carHeight - 80, weight: weightTransfer.rear * 0.5 },
      { x: carX + carWidth - wheelInset, y: carY + carHeight - 80, weight: weightTransfer.rear * 0.5 },
    ];

    wheels.forEach((wheel, i) => {
      const intensity = wheel.weight / 50;

      // Wheel shadow (weight indicator)
      ctx.shadowColor = accentColor;
      ctx.shadowBlur = intensity * 20;

      ctx.fillStyle = `rgba(${accentRgb}, ${0.3 + intensity * 0.5})`;
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.roundRect(wheel.x, wheel.y, wheelWidth, wheelHeight, 5);
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 0;

      // Weight percentage
      ctx.font = 'bold 10px Inter, system-ui';
      ctx.fillStyle = 'white';
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.round(wheel.weight)}%`, wheel.x + wheelWidth / 2, wheel.y + wheelHeight / 2 + 4);
    });

    // Center of gravity indicator
    const cogY = carY + carHeight / 2 + (weightTransfer.rear - 50) * 2;

    ctx.beginPath();
    ctx.arc(width / 2, cogY, 8, 0, Math.PI * 2);
    ctx.fillStyle = accentColor;
    ctx.shadowColor = accentColor;
    ctx.shadowBlur = 15;
    ctx.fill();
    ctx.shadowBlur = 0;

    // CoG label
    ctx.font = '10px Inter, system-ui';
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.textAlign = 'center';
    ctx.fillText('CoG', width / 2, cogY + 25);

    // Direction indicator
    if (throttle > 10) {
      ctx.beginPath();
      ctx.moveTo(width / 2, carY - 20);
      ctx.lineTo(width / 2 - 10, carY - 5);
      ctx.lineTo(width / 2 + 10, carY - 5);
      ctx.closePath();
      ctx.fillStyle = accentColor;
      ctx.fill();
    }

  }, [throttle, speed, traction, accentColor, accentRgb, weightTransfer]);

  return <canvas ref={canvasRef} width={300} height={400} className="mx-auto" />;
}

function SuspensionCorner({ label, compression, load, accentColor, accentRgb }) {
  return (
    <div
      className="rounded-xl p-5 border"
      style={{
        backgroundColor: 'rgba(255,255,255,0.02)',
        borderColor: 'rgba(255,255,255,0.06)',
      }}
    >
      <div className="text-xs text-gray-500 uppercase tracking-widest font-light mb-4">{label}</div>

      {/* Spring visualization */}
      <div className="flex items-center gap-4">
        <div className="relative w-10 h-28 bg-white/[0.04] rounded-xl overflow-hidden">
          <div
            className="absolute bottom-0 left-0 right-0 transition-all duration-150 rounded-lg"
            style={{
              height: `${compression}%`,
              backgroundColor: compression > 70 ? '#ff6b00' : accentColor,
              boxShadow: `0 0 15px ${compression > 70 ? '#ff6b00' : accentColor}`,
            }}
          />
          {/* Spring lines */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 40 112">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <path
                key={i}
                d={`M 6 ${20 + i * 14} Q 20 ${12 + i * 14}, 34 ${20 + i * 14} Q 20 ${28 + i * 14}, 6 ${20 + i * 14}`}
                fill="none"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="1.5"
              />
            ))}
          </svg>
        </div>

        <div className="flex-1 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500 font-light">Compression</span>
            <span className="text-sm font-mono font-light" style={{ color: accentColor }}>
              {compression.toFixed(1)}%
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500 font-light">Load</span>
            <span className="text-sm font-mono font-light text-white">{load.toFixed(0)} kg</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SuspensionPage({ vehicle, simulation, accentColor, accentRgb }) {
  const { state, setThrottle } = simulation;

  // Calculate suspension dynamics
  const suspensionData = useMemo(() => {
    const acceleration = state.throttle / 100;
    const baseWeight = vehicle.weight / 4;

    // Weight transfer calculations
    const longitudinalTransfer = acceleration * vehicle.weight * 0.15;

    const frontLeft = {
      load: baseWeight - longitudinalTransfer / 2,
      compression: 30 + (1 - acceleration) * 20,
    };
    const frontRight = {
      load: baseWeight - longitudinalTransfer / 2,
      compression: 30 + (1 - acceleration) * 20,
    };
    const rearLeft = {
      load: baseWeight + longitudinalTransfer / 2,
      compression: 30 + acceleration * 40,
    };
    const rearRight = {
      load: baseWeight + longitudinalTransfer / 2,
      compression: 30 + acceleration * 40,
    };

    // Vehicle dynamics
    const pitch = -acceleration * 5; // Nose up under acceleration
    const roll = 0; // Would need lateral input
    const yaw = 0;

    return {
      frontLeft,
      frontRight,
      rearLeft,
      rearRight,
      pitch,
      roll,
      yaw,
    };
  }, [state.throttle, vehicle.weight]);

  return (
    <div className="h-full p-8 flex gap-8">
      {/* Left - Weight transfer visualization */}
      <div className="flex-1 flex flex-col gap-6">
        <div
          className="flex-1 rounded-2xl p-8 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <div className="flex items-center gap-4 mb-8">
            <div
              className="p-3 rounded-xl border"
              style={{
                backgroundColor: `rgba(${accentRgb}, 0.1)`,
                borderColor: `rgba(${accentRgb}, 0.2)`,
              }}
            >
              <Activity className="w-5 h-5" style={{ color: accentColor }} />
            </div>
            <div>
              <h2 className="text-xl font-light text-white tracking-wide">Weight Transfer</h2>
              <p className="text-sm text-gray-500 font-light mt-1">Real-time load distribution</p>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center">
            <WeightTransferVisualization
              throttle={state.throttle}
              speed={state.speed}
              traction={state.traction}
              accentColor={accentColor}
              accentRgb={accentRgb}
            />
          </div>

          {/* Weight distribution bar */}
          <div className="mt-8">
            <div className="flex justify-between text-xs text-gray-500 font-light tracking-wide mb-3">
              <span>Front</span>
              <span>Rear</span>
            </div>
            <div className="h-3 bg-white/[0.06] rounded-full flex overflow-hidden">
              <div
                className="h-full transition-all duration-150"
                style={{
                  width: `${50 - state.throttle * 0.15}%`,
                  backgroundColor: accentColor,
                  boxShadow: `0 0 10px ${accentColor}`,
                }}
              />
              <div
                className="h-full transition-all duration-150"
                style={{
                  width: `${50 + state.throttle * 0.15}%`,
                  backgroundColor: '#ff6b00',
                  boxShadow: '0 0 10px #ff6b00',
                }}
              />
            </div>
            <div className="flex justify-between text-sm font-mono font-light mt-3">
              <span style={{ color: accentColor }}>
                {(50 - state.throttle * 0.15).toFixed(1)}%
              </span>
              <span className="text-orange-400">
                {(50 + state.throttle * 0.15).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        <ThrottleSlider
          value={state.throttle}
          onChange={setThrottle}
          accentColor={accentColor}
        />
      </div>

      {/* Center - Vehicle dynamics */}
      <div className="w-72 flex flex-col gap-6">
        {/* Pitch indicator */}
        <div
          className="rounded-2xl p-6 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs text-gray-500 uppercase tracking-widest font-light">Pitch</span>
            <ArrowUp className="w-4 h-4 text-gray-600" />
          </div>
          <div className="flex items-center justify-center h-24">
            <div
              className="w-36 h-10 rounded-xl transition-all duration-150"
              style={{
                backgroundColor: `rgba(${accentRgb}, 0.15)`,
                border: `2px solid ${accentColor}`,
                transform: `rotate(${suspensionData.pitch}deg)`,
                boxShadow: `0 0 15px rgba(${accentRgb}, 0.2)`,
              }}
            >
              <div className="w-full h-full flex items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-full bg-white" style={{ boxShadow: '0 0 8px white' }} />
              </div>
            </div>
          </div>
          <div className="text-center mt-2">
            <span
              className="text-3xl font-mono font-light"
              style={{ color: accentColor, textShadow: `0 0 15px rgba(${accentRgb}, 0.4)` }}
            >
              {suspensionData.pitch.toFixed(1)}°
            </span>
          </div>
        </div>

        {/* Roll indicator */}
        <div
          className="rounded-2xl p-6 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs text-gray-500 uppercase tracking-widest font-light">Roll</span>
            <RotateCw className="w-4 h-4 text-gray-600" />
          </div>
          <div className="flex items-center justify-center h-24">
            <div
              className="w-24 h-24 rounded-full border-2 relative"
              style={{ borderColor: `rgba(${accentRgb}, 0.25)` }}
            >
              <div
                className="absolute top-1/2 left-1/2 w-18 h-1 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  width: '4.5rem',
                  backgroundColor: accentColor,
                  transform: `translate(-50%, -50%) rotate(${suspensionData.roll}deg)`,
                  boxShadow: `0 0 10px ${accentColor}`,
                }}
              />
              <div className="absolute top-1/2 left-1/2 w-3.5 h-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" style={{ boxShadow: '0 0 8px white' }} />
            </div>
          </div>
          <div className="text-center mt-2">
            <span
              className="text-3xl font-mono font-light"
              style={{ color: accentColor, textShadow: `0 0 15px rgba(${accentRgb}, 0.4)` }}
            >
              {suspensionData.roll.toFixed(1)}°
            </span>
          </div>
        </div>

        {/* Yaw indicator */}
        <div
          className="rounded-2xl p-6 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs text-gray-500 uppercase tracking-widest font-light">Yaw</span>
            <ArrowDown className="w-4 h-4 text-gray-600" />
          </div>
          <div className="flex items-center justify-center h-24">
            <div
              className="w-24 h-24 rounded-full border-2 relative"
              style={{ borderColor: `rgba(${accentRgb}, 0.25)` }}
            >
              <div
                className="absolute top-2 left-1/2 w-1 h-10 -translate-x-1/2 rounded-full"
                style={{
                  backgroundColor: accentColor,
                  transformOrigin: 'bottom center',
                  transform: `rotate(${suspensionData.yaw}deg)`,
                  boxShadow: `0 0 10px ${accentColor}`,
                }}
              />
            </div>
          </div>
          <div className="text-center mt-2">
            <span
              className="text-3xl font-mono font-light"
              style={{ color: accentColor, textShadow: `0 0 15px rgba(${accentRgb}, 0.4)` }}
            >
              {suspensionData.yaw.toFixed(1)}°
            </span>
          </div>
        </div>
      </div>

      {/* Right - Individual corners */}
      <div className="w-80 flex flex-col gap-6">
        <div className="text-xs text-gray-500 uppercase tracking-widest font-light px-1">
          Spring Compression
        </div>

        <div className="grid grid-cols-2 gap-4">
          <SuspensionCorner
            label="Front Left"
            compression={suspensionData.frontLeft.compression}
            load={suspensionData.frontLeft.load}
            accentColor={accentColor}
            accentRgb={accentRgb}
          />
          <SuspensionCorner
            label="Front Right"
            compression={suspensionData.frontRight.compression}
            load={suspensionData.frontRight.load}
            accentColor={accentColor}
            accentRgb={accentRgb}
          />
          <SuspensionCorner
            label="Rear Left"
            compression={suspensionData.rearLeft.compression}
            load={suspensionData.rearLeft.load}
            accentColor={accentColor}
            accentRgb={accentRgb}
          />
          <SuspensionCorner
            label="Rear Right"
            compression={suspensionData.rearRight.compression}
            load={suspensionData.rearRight.load}
            accentColor={accentColor}
            accentRgb={accentRgb}
          />
        </div>

        {/* Traction */}
        <div
          className="flex-1 rounded-2xl p-6 border"
          style={{
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <div className="text-xs text-gray-500 uppercase tracking-widest font-light mb-4">
            Traction Status
          </div>
          <div className="flex items-center justify-center h-24">
            <div
              className="text-6xl font-mono font-light"
              style={{
                color:
                  state.traction < 75
                    ? '#ff3333'
                    : state.traction < 90
                    ? '#ff6b00'
                    : '#22c55e',
                textShadow: `0 0 25px ${state.traction < 75 ? 'rgba(255,51,51,0.4)' : state.traction < 90 ? 'rgba(255,107,0,0.4)' : 'rgba(34,197,94,0.4)'}`,
              }}
            >
              {state.traction.toFixed(0)}%
            </div>
          </div>
          <div className="h-2.5 bg-white/[0.06] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-150"
              style={{
                width: `${state.traction}%`,
                backgroundColor:
                  state.traction < 75
                    ? '#ff3333'
                    : state.traction < 90
                    ? '#ff6b00'
                    : '#22c55e',
                boxShadow: `0 0 10px ${state.traction < 75 ? '#ff3333' : state.traction < 90 ? '#ff6b00' : '#22c55e'}`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
