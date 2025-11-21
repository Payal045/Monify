import React from 'react';
import MonthlyBarChart from '@/components/MonthlyBarChart';
import SavingsLineChart from '@/components/SavingsLineChart';
import CategoryDonutChart from '@/components/CategoryDonutChart';
import TopExpensesList from '@/components/TopExpensesList';

export default function AnalyticsPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Analytics</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MonthlyBarChart />
        <SavingsLineChart />
        <CategoryDonutChart />
        <TopExpensesList limit={5} />
      </div>
    </div>
  );
}
