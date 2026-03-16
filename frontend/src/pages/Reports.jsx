import { useState, useEffect } from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Calendar } from 'lucide-react';
import { getMonthlyReport, getCategoryReport, getSummaryReport } from '../api/reports';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/currency';
import { formatMonthYear, getCurrentMonthRange } from '../utils/date';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

export default function Reports() {
  const { user } = useAuth();
  const currency = user?.preferred_currency || 'USD';

  const { start: defaultStart, end: defaultEnd } = getCurrentMonthRange();
  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);

  const [monthly, setMonthly] = useState([]);
  const [categoryExpense, setCategoryExpense] = useState([]);
  const [categoryIncome, setCategoryIncome] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const [monthlyRes, catExpRes, catIncRes, summaryRes] = await Promise.all([
        getMonthlyReport(),
        getCategoryReport({ start_date: startDate, end_date: endDate, type: 'expense' }),
        getCategoryReport({ start_date: startDate, end_date: endDate, type: 'income' }),
        getSummaryReport({ start_date: startDate, end_date: endDate }),
      ]);
      setMonthly(
        (monthlyRes.data || []).map((m) => ({
          name: formatMonthYear(m.year, m.month),
          Income: m.income,
          Expenses: m.expenses,
          Net: m.net,
        }))
      );
      setCategoryExpense(catExpRes.data || []);
      setCategoryIncome(catIncRes.data || []);
      setSummary(summaryRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startDate, endDate]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reports</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Financial insights and trends</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <input type="date" className="input-field w-auto text-sm" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <span className="text-gray-400 text-sm">to</span>
          <input type="date" className="input-field w-auto text-sm" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="Total Income"
              value={formatCurrency(summary?.total_income || 0, currency)}
              icon={TrendingUp}
              colorClass="text-green-600"
              bgClass="bg-green-50 dark:bg-green-900/20"
            />
            <StatCard
              title="Total Expenses"
              value={formatCurrency(summary?.total_expenses || 0, currency)}
              icon={TrendingDown}
              colorClass="text-red-600"
              bgClass="bg-red-50 dark:bg-red-900/20"
            />
            <StatCard
              title="Net Savings"
              value={formatCurrency(summary?.net_savings || 0, currency)}
              icon={DollarSign}
              colorClass={(summary?.net_savings || 0) >= 0 ? 'text-indigo-600' : 'text-red-600'}
              bgClass="bg-indigo-50 dark:bg-indigo-900/20"
            />
          </div>

          <div className="card p-5">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Monthly Trend (Last 12 Months)</h2>
            {monthly.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={monthly} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6b7280' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} />
                  <Tooltip
                    formatter={(v) => formatCurrency(v, currency)}
                    contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#f9fafb' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line type="monotone" dataKey="Income" stroke="#10b981" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="Expenses" stroke="#ef4444" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="Net" stroke="#6366f1" strokeWidth={2} dot={false} strokeDasharray="4 2" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No data available</div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-5">
              <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Expenses by Category</h2>
              {categoryExpense.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={categoryExpense} dataKey="total" nameKey="category_name" cx="50%" cy="50%" outerRadius={80}>
                        {categoryExpense.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(v) => formatCurrency(v, currency)}
                        contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#f9fafb' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="mt-3 space-y-2">
                    {categoryExpense.map((c, i) => (
                      <div key={c.category_id} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                          <span className="text-gray-700 dark:text-gray-300">{c.category_name}</span>
                        </div>
                        <span className="font-medium text-gray-900 dark:text-white">{formatCurrency(c.total, currency)}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No expense data</div>
              )}
            </div>

            <div className="card p-5">
              <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Income by Category</h2>
              {categoryIncome.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={categoryIncome} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                      <XAxis dataKey="category_name" tick={{ fontSize: 10, fill: '#6b7280' }} />
                      <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} />
                      <Tooltip
                        formatter={(v) => formatCurrency(v, currency)}
                        contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#f9fafb' }}
                      />
                      <Bar dataKey="total" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                  <div className="mt-3 space-y-2">
                    {categoryIncome.map((c, i) => (
                      <div key={c.category_id} className="flex items-center justify-between text-sm">
                        <span className="text-gray-700 dark:text-gray-300">{c.category_name}</span>
                        <span className="font-medium text-green-600">{formatCurrency(c.total, currency)}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No income data</div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
