import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Area,
  ComposedChart,
} from 'recharts';

export function TorqueChart({ torqueCurve, currentRpm, maxTorque, maxHp, redline, accentColor = '#00f5ff' }) {
  const accentRgb = accentColor === '#00f5ff' ? '0, 245, 255' : '255, 107, 0';

  // Prepare data with actual values
  const chartData = torqueCurve.map(point => ({
    rpm: point.rpm,
    torque: Math.round(point.torque * maxTorque),
    hp: Math.round(point.hp * maxHp),
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#1a1a24] border border-white/10 rounded-lg p-3 shadow-xl">
          <p className="text-xs text-gray-400 mb-2">{label?.toLocaleString()} RPM</p>
          <p className="text-sm" style={{ color: accentColor }}>
            Torque: <span className="font-bold">{payload[0]?.value} Nm</span>
          </p>
          <p className="text-sm text-orange-400">
            Power: <span className="font-bold">{payload[1]?.value} HP</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-[#12121a] rounded-xl p-4 border border-white/5">
      <div className="text-xs text-gray-400 uppercase tracking-wider mb-4">
        Torque & Power Curves
      </div>

      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
            <defs>
              <linearGradient id={`torqueGradient-${accentColor}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={accentColor} stopOpacity={0.3} />
                <stop offset="95%" stopColor={accentColor} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="hpGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ff6b00" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#ff6b00" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />

            <XAxis
              dataKey="rpm"
              tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }}
              tickFormatter={(v) => `${v / 1000}k`}
              axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              tickLine={{ stroke: 'rgba(255,255,255,0.1)' }}
            />

            <YAxis
              yAxisId="torque"
              tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }}
              axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              tickLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              domain={[0, maxTorque * 1.1]}
            />

            <YAxis
              yAxisId="hp"
              orientation="right"
              tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }}
              axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              tickLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              domain={[0, maxHp * 1.1]}
            />

            <Tooltip content={<CustomTooltip />} />

            {/* Redline indicator */}
            <ReferenceLine
              x={redline}
              yAxisId="torque"
              stroke="#ff3333"
              strokeDasharray="5 5"
              strokeWidth={1}
            />

            {/* Current RPM indicator */}
            <ReferenceLine
              x={currentRpm}
              yAxisId="torque"
              stroke={accentColor}
              strokeWidth={2}
            />

            <Area
              yAxisId="torque"
              type="monotone"
              dataKey="torque"
              stroke={accentColor}
              fill={`url(#torqueGradient-${accentColor})`}
              strokeWidth={2}
            />

            <Line
              yAxisId="hp"
              type="monotone"
              dataKey="hp"
              stroke="#ff6b00"
              strokeWidth={2}
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-6 mt-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: accentColor }} />
          <span className="text-xs text-gray-400">Torque (Nm)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-orange-500" />
          <span className="text-xs text-gray-400">Power (HP)</span>
        </div>
      </div>
    </div>
  );
}
