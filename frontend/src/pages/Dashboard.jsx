import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { getTransactions } from '../api/transactions';
import { getMonthlyReport, getCategoryReport, getSummaryReport } from '../api/reports';
import { formatCurrency } from '../utils/currency';
import { formatMonthYear, getCurrentMonthRange } from '../utils/date';
import StatCard from '../components/StatCard';
import TransactionItem from '../components/TransactionItem';
import LoadingSpinner from '../components/LoadingSpinner';

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

export default function Dashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [monthlyData, setMonthlyData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const currency = user?.preferred_currency || 'USD';

  useEffect(() => {
    const { start, end } = getCurrentMonthRange();
    Promise.all([
      getSummaryReport({ start_date: start, end_date: end }),
      getMonthlyReport(),
      getCategoryReport({ start_date: start, end_date: end, type: 'expense' }),
      getTransactions(),
    ])
      .then(([summaryRes, monthlyRes, categoryRes, transactionsRes]) => {
        setSummary(summaryRes.data);
        setMonthlyData(
          (monthlyRes.data || []).slice(-6).map((m) => ({
            name: formatMonthYear(m.year, m.month),
            Income: m.income,
            Expenses: m.expenses,
          }))
        );
        setCategoryData(categoryRes.data || []);
        setRecentTransactions((transactionsRes.data || []).slice(0, 5));
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Welcome back, {user?.name}!</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Income"
          value={formatCurrency(summary?.total_income || 0, currency)}
          icon={TrendingUp}
          colorClass="text-green-600"
          bgClass="bg-green-50 dark:bg-green-900/20"
          subtitle="This month"
        />
        <StatCard
          title="Total Expenses"
          value={formatCurrency(summary?.total_expenses || 0, currency)}
          icon={TrendingDown}
          colorClass="text-red-600"
          bgClass="bg-red-50 dark:bg-red-900/20"
          subtitle="This month"
        />
        <StatCard
          title="Net Savings"
          value={formatCurrency(summary?.net_savings || 0, currency)}
          icon={DollarSign}
          colorClass={(summary?.net_savings || 0) >= 0 ? 'text-indigo-600' : 'text-red-600'}
          bgClass="bg-indigo-50 dark:bg-indigo-900/20"
          subtitle="This month"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Income vs Expenses (Last 6 Months)</h2>
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6b7280' }} />
                <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} />
                <Tooltip
                  formatter={(v) => formatCurrency(v, currency)}
                  contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#f9fafb' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No data available</div>
          )}
        </div>

        <div className="card p-5">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Spending by Category</h2>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="total"
                  nameKey="category_name"
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) => formatCurrency(v, currency)}
                  contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#f9fafb' }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No expense data for this month</div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">Recent Transactions</h2>
          <Link to="/transactions" className="flex items-center gap-1 text-sm text-indigo-600 dark:text-indigo-400 hover:underline">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
          {recentTransactions.length > 0 ? (
            recentTransactions.map((t) => (
              <TransactionItem key={t.id} transaction={t} />
            ))
          ) : (
            <div className="py-10 text-center text-gray-400 text-sm">No transactions yet</div>
          )}
        </div>
      </div>
    </div>
  );
}
