import React from 'react';

interface PieChartProps {
  data: { label: string; value: number; color: string }[];
}

const PieChartSlice: React.FC<{
  color: string;
  startAngle: number;
  endAngle: number;
  radius: number;
}> = React.memo(({ color, startAngle, endAngle, radius }) => {
  const x1 = radius + radius * Math.cos(startAngle);
  const y1 = radius + radius * Math.sin(startAngle);
  const x2 = radius + radius * Math.cos(endAngle);
  const y2 = radius + radius * Math.sin(endAngle);
  const largeArcFlag = endAngle - startAngle > Math.PI ? 1 : 0;

  const d = `M ${radius},${radius} L ${x1},${y1} A ${radius},${radius} 0 ${largeArcFlag} 1 ${x2},${y2} Z`;

  return <path d={d} fill={color} className="donut-chart-slice" />;
});

export const PieChart: React.FC<PieChartProps> = React.memo(({ data }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let currentAngle = -Math.PI / 2;

  if (total === 0) return null;

  const radius = 80;
  const innerRadius = 55;

  return (
    <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-8">
      <div className="relative">
        <svg viewBox="0 0 160 160" width="160" height="160" className="transform -rotate-90">
            <circle cx="80" cy="80" r={radius} fill="hsl(var(--muted))" />
            {data.map((item) => {
                const angle = (item.value / total) * 2 * Math.PI;
                const startAngle = currentAngle;
                currentAngle += angle;
                return (
                <PieChartSlice
                    key={item.label}
                    color={item.color}
                    startAngle={startAngle}
                    endAngle={currentAngle}
                    radius={radius}
                />
                );
            })}
            <circle cx="80" cy="80" r={innerRadius} fill="hsl(var(--card))" />
            <text x="50%" y="50%" textAnchor="middle" dy=".3em" className="donut-chart-text font-bold text-3xl fill-foreground transform rotate-90 origin-center">
                {total}
            </text>
            <text x="50%" y="50%" textAnchor="middle" dy="2.1em" className="donut-chart-label text-xs fill-muted-foreground transform rotate-90 origin-center">
                Completed
            </text>
        </svg>
      </div>
      <div className="space-y-2 w-full max-w-[150px]">
        {data.map((item) => (
          <div key={item.label} className="flex items-center gap-2 text-sm">
            <div
              className="h-2 w-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: item.color }}
            ></div>
            <span className="font-medium text-foreground truncate">{item.label}</span>
            <span className="text-muted-foreground ml-auto">
              {Math.round((item.value / total) * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
});
