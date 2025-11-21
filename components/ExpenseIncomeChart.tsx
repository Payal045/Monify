'use client';
import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';

export default function ExpenseIncomeChart() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'daily' | 'weekly' | 'yearly'>('daily');

  async function load() {
    setLoading(true);
    try {
      const res = await fetch(`/api/expenses/summary?view=${view}`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
      } else {
        setData([]);
      }
    } catch (err) {
      console.error(err);
      setData([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    function refresh() {
      load();
    }
    window.addEventListener('monify:expense:added', refresh as EventListener);
    return () => window.removeEventListener('monify:expense:added', refresh as EventListener);
  }, [view]);

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-medium text-gray-800">Income vs Expenses</h3>
        <div className="flex gap-2 text-sm">
          {['daily', 'weekly', 'yearly'].map((v) => (
            <button
              key={v}
              onClick={() => setView(v as any)}
              className={`px-3 py-1 rounded ${
                view === v ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'
              }`}
            >
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-gray-500">Loading chart...</div>
      ) : data.length === 0 ? (
        <div className="text-sm text-gray-500">No data yet.</div>
      ) : (
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={(v) => `₹${v}`} />
            <Tooltip formatter={(v: number) => `₹${v.toLocaleString('en-IN')}`} />
            <Legend />
            <Line
              type="monotone"
              dataKey="income"
              stroke="#2563eb"
              strokeWidth={2}
              dot={false}
              name="Income"
            />
            <Line
              type="monotone"
              dataKey="expense"
              stroke="#0d9488"
              strokeWidth={2}
              dot={false}
              name="Expense"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
