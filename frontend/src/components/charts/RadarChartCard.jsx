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
import { useTheme } from '../../contexts/ThemeContext';
import { getChartColors } from '../../constants/themeTokens';

export const RadarChartCard = ({ title, subtitle = 'Normalized Relative Scores (0–100)', data = [], influencers = [] }) => {
  const { theme } = useTheme();
  const chartColors = getChartColors(theme);

  return (
    <div className="flex flex-col h-full bg-surface-container border border-outline/20 rounded-xl p-5 shadow-glass backdrop-blur-md">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-mono font-medium uppercase tracking-wider text-on-surface-variant">
          {title}
        </h4>
        {subtitle && (
          <span className="text-[10px] font-mono text-primary bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">
            {subtitle}
          </span>
        )}
      </div>

      <div className="w-full h-72">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
            <PolarGrid stroke={chartColors.grid} />
            <PolarAngleAxis dataKey="metric" stroke={chartColors.text} fontSize={11} />
            <PolarRadiusAxis angle={30} domain={[0, 100]} stroke={chartColors.text} fontSize={10} />
            {influencers.map((inf, idx) => {
              const name = inf.name || inf.channelName || `Creator ${idx + 1}`;
              const key = inf._id || inf.id || inf.channelId || name;
              return (
                <Radar
                  key={key}
                  name={name}
                  dataKey={name}
                  stroke={chartColors.palette[idx % chartColors.palette.length]}
                  fill={chartColors.palette[idx % chartColors.palette.length]}
                  fillOpacity={0.25}
                />
              );
            })}
            <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '12px', color: chartColors.text }} />
            <Tooltip
              contentStyle={{
                backgroundColor: chartColors.tooltipBg,
                borderColor: chartColors.tooltipBorder,
                borderRadius: '12px',
                color: chartColors.tooltipText,
                boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)',
              }}
              formatter={(val) => [`${val} / 100`, 'Normalized Score']}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
