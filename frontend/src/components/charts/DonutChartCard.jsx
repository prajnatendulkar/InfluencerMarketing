import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { useTheme } from '../../contexts/ThemeContext';
import { getChartColors } from '../../constants/themeTokens';

export const DonutChartCard = ({ title, data = [] }) => {
  const { theme } = useTheme();
  const chartColors = getChartColors(theme);

  return (
    <div className="flex flex-col h-full bg-surface-container border border-outline/20 rounded-xl p-5 shadow-glass backdrop-blur-md">
      <h4 className="text-sm font-mono font-medium uppercase tracking-wider text-on-surface-variant mb-4">
        {title}
      </h4>

      <div className="w-full h-52 relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color || chartColors.palette[index % chartColors.palette.length]}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: chartColors.tooltipBg,
                borderColor: chartColors.tooltipBorder,
                borderRadius: '12px',
                color: chartColors.tooltipText,
                boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 gap-2 mt-4">
        {data.map((item, idx) => (
          <div key={item.name} className="flex items-center gap-2 text-xs">
            <span
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: item.color || chartColors.palette[idx % chartColors.palette.length] }}
            />
            <span className="text-on-surface-variant truncate">{item.name}</span>
            <span className="font-mono font-semibold text-on-surface ml-auto">{item.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};
