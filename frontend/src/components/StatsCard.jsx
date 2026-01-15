import React from 'react';

const StatsCard = ({ icon, title, value, subtitle, trend, delay }) => {
  return (
    <div className={`stat-card bg-white rounded-2xl p-7 shadow-lg border border-white/80 animate-fade-in-up stagger-${delay}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="stat-icon w-16 h-16 rounded-2xl flex items-center justify-center text-3xl bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg">
          {icon}
        </div>
        <span className={`text-sm font-semibold px-3 py-1 rounded-full ${
          trend >= 0 
            ? 'text-green-600 bg-green-100' 
            : 'text-red-600 bg-red-100'
        }`}>
          {trend >= 0 ? '+' : ''}{trend}%
        </span>
      </div>
      <h3 className="text-gray-500 text-sm font-medium mb-2">{title}</h3>
      <p className="text-4xl font-bold text-gray-900 mb-2">{value}</p>
      <p className="text-sm text-gray-400">{subtitle}</p>
    </div>
  );
};

export default StatsCard;
