import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useTheme } from '../../contexts/ThemeContext';
import { getChartColors } from '../../constants/themeTokens';

export const LineChartCard = ({ title, data = [], dataKey = 'reach', xAxisKey = 'month', color }) => {
  const { theme } = useTheme();
  const chartColors = getChartColors(theme);
  const strokeColor = color || chartColors.primary;

  return (
    <div className="flex flex-col h-full bg-surface-container border border-outline/20 rounded-xl p-5 shadow-glass backdrop-blur-md">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-mono font-medium uppercase tracking-wider text-on-surface-variant">
          {title}
        </h4>
        <span className="text-xs font-mono text-secondary bg-secondary/10 px-2 py-0.5 rounded-full border border-secondary/20 font-semibold">
          Live Metric
        </span>
      </div>

      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={strokeColor} stopOpacity={0.4} />
                <stop offset="95%" stopColor={strokeColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
            <XAxis dataKey={xAxisKey} stroke={chartColors.text} fontSize={12} tickLine={false} />
            <YAxis stroke={chartColors.text} fontSize={12} tickLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: chartColors.tooltipBg,
                borderColor: chartColors.tooltipBorder,
                borderRadius: '12px',
                color: chartColors.tooltipText,
                boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)',
              }}
            />
            <Area
              type="monotone"
              dataKey={dataKey}
              stroke={strokeColor}
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#chartGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
