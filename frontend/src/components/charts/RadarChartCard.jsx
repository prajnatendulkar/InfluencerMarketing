import React from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  Tooltip,
} from 'recharts';

export const RadarChartCard = ({ title, data = [], influencers = [] }) => {
  const colors = ['#c0c1ff', '#4cd7f6', '#4edea3', '#ffb4ab'];

  return (
    <div className="flex flex-col h-full bg-surface-container/60 border border-outline/20 rounded-xl p-5 shadow-glass backdrop-blur-md">
      <h4 className="text-sm font-mono font-medium uppercase tracking-wider text-on-surface-variant mb-4">
        {title}
      </h4>

      <div className="w-full h-72">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
            <PolarGrid stroke="#2d3449" />
            <PolarAngleAxis dataKey="metric" stroke="#908fa0" fontSize={11} />
            <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#464554" fontSize={10} />
            {influencers.map((inf, idx) => (
              <Radar
                key={inf.id || inf.name}
                name={inf.name}
                dataKey={inf.name}
                stroke={colors[idx % colors.length]}
                fill={colors[idx % colors.length]}
                fillOpacity={0.25}
              />
            ))}
            <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '12px' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#171f33',
                borderColor: '#464554',
                borderRadius: '8px',
                color: '#dae2fd',
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
