import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

export const DonutChartCard = ({ title, data = [] }) => {
  return (
    <div className="flex flex-col h-full bg-surface-container/60 border border-outline/20 rounded-xl p-5 shadow-glass backdrop-blur-md">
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
                <Cell key={`cell-${index}`} fill={entry.color || '#c0c1ff'} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#171f33',
                borderColor: '#464554',
                borderRadius: '8px',
                color: '#dae2fd',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 gap-2 mt-4">
        {data.map((item) => (
          <div key={item.name} className="flex items-center gap-2 text-xs">
            <span
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-on-surface-variant truncate">{item.name}</span>
            <span className="font-mono font-semibold text-on-surface ml-auto">{item.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};
