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

export const LineChartCard = ({ title, data = [], dataKey = 'reach', xAxisKey = 'month', color = '#c0c1ff' }) => {
  return (
    <div className="flex flex-col h-full bg-surface-container/60 border border-outline/20 rounded-xl p-5 shadow-glass backdrop-blur-md">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-mono font-medium uppercase tracking-wider text-on-surface-variant">
          {title}
        </h4>
        <span className="text-xs font-mono text-secondary bg-secondary/10 px-2 py-0.5 rounded-full border border-secondary/20">
          Live Metric
        </span>
      </div>

      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.4} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#2d3449" vertical={false} />
            <XAxis dataKey={xAxisKey} stroke="#908fa0" fontSize={12} tickLine={false} />
            <YAxis stroke="#908fa0" fontSize={12} tickLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#171f33',
                borderColor: '#464554',
                borderRadius: '8px',
                color: '#dae2fd',
              }}
            />
            <Area
              type="monotone"
              dataKey={dataKey}
              stroke={color}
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
