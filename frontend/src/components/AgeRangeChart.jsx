import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  const d = payload[0]?.payload;
  if (!d) return null;

  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip-title">Age Range</p>
      <p className="chart-tooltip-value">{d.minAge} – {d.maxAge} years</p>
      <p className="chart-tooltip-value chart-tooltip-value--sub">Predicted: {d.predictedAge} years</p>
    </div>
  );
}

export default function AgeRangeChart({ minAge, predictedAge, maxAge }) {
  const range = maxAge - minAge;
  const padding = Math.max(4, Math.round(range * 0.45));
  const domainMin = Math.max(0, minAge - padding);
  const domainMax = maxAge + padding;

  const data = [{
    name: 'range',
    minAge,
    predictedAge,
    maxAge,
    offset: domainMin,
    span: maxAge - minAge,
  }];

  return (
    <div className="chart-wrapper">
      <div className="chart-header">
        <div>
          <p className="panel-label">Estimated Age Range</p>
          <h3 className="section-title section-title--small">Estimated Age Range</h3>
        </div>
      </div>
      <p className="chart-subtitle">Predicted age compared with the estimated range</p>

      <ResponsiveContainer width="100%" height={110}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 12, right: 20, left: 10, bottom: 10 }}
        >
          <defs>
            <linearGradient id="ageRangeGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.7} />
              <stop offset="50%" stopColor="#818cf8" stopOpacity={0.95} />
              <stop offset="100%" stopColor="#22c55e" stopOpacity={0.7} />
            </linearGradient>
          </defs>

          <CartesianGrid stroke="#233049" strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            domain={[domainMin, domainMax]}
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            axisLine={{ stroke: '#233049' }}
            tickLine={false}
          />
          <YAxis type="category" dataKey="name" hide />
          <Tooltip content={<CustomTooltip />} cursor={false} />

          <Bar dataKey="offset" stackId="age" fill="transparent" isAnimationActive={false} />
          <Bar
            dataKey="span"
            stackId="age"
            fill="url(#ageRangeGradient)"
            radius={[6, 6, 6, 6]}
            isAnimationActive={false}
          />
          <ReferenceLine
            x={predictedAge}
            stroke="#a78bfa"
            strokeWidth={2.5}
            strokeDasharray="0"
            ifOverflow="extendDomain"
          />
        </BarChart>
      </ResponsiveContainer>

      <div className="chart-label-row">
        <span>{minAge}</span>
        <span className="chart-predicted-label">{predictedAge}</span>
        <span>{maxAge}</span>
      </div>

      <div className="chart-legend">
        <span className="legend-item">
          <span className="legend-dot legend-dot--range" /> Estimated range
        </span>
        <span className="legend-item">
          <span className="legend-dot legend-dot--predicted" /> Predicted age
        </span>
      </div>
    </div>
  );
}
