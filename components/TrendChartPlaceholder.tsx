import React from 'react';

export default function TrendChartPlaceholder() {
  // simple SVG sparkline-like placeholder — replace with chart lib for real data
  return (
    <div className="p-4 bg-white rounded-lg shadow-sm">
      <h4 className="font-medium mb-4">Monthly Spending Trend</h4>
      <div className="h-48 flex items-center">
        <svg viewBox="0 0 300 80" className="w-full h-full">
          <defs>
            <linearGradient id="g" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#3b82f6" stopOpacity="0.12" />
              <stop offset="1" stopColor="#3b82f6" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polyline fill="url(#g)" stroke="#1d4ed8" strokeWidth="2" points="0,60 40,50 80,55 120,40 160,30 200,55 240,10 300,60" />
        </svg>
      </div>
    </div>
  );
}
