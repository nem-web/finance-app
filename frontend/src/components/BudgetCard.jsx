import { formatCurrency } from '../utils/currency';

export default function BudgetCard({ budget, onEdit, onDelete }) {
  const { category, limit_amount, spent, remaining, is_over_budget, currency } = budget;
  const percentage = limit_amount > 0 ? Math.min((spent / limit_amount) * 100, 100) : 0;

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="font-semibold text-gray-900 dark:text-white">{category?.name}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{category?.type}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={onEdit} className="text-indigo-500 hover:text-indigo-700 text-xs font-medium">Edit</button>
          <button onClick={onDelete} className="text-red-500 hover:text-red-700 text-xs font-medium">Delete</button>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600 dark:text-gray-400">
            Spent: <span className={is_over_budget ? 'text-red-500 font-semibold' : 'text-gray-900 dark:text-white font-semibold'}>
              {formatCurrency(spent || 0, currency)}
            </span>
          </span>
          <span className="text-gray-600 dark:text-gray-400">
            Limit: <span className="text-gray-900 dark:text-white font-semibold">{formatCurrency(limit_amount, currency)}</span>
          </span>
        </div>

        <div className="relative h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className={`absolute left-0 top-0 h-full rounded-full transition-all duration-500 ${
              is_over_budget ? 'bg-red-500' : percentage > 75 ? 'bg-yellow-500' : 'bg-green-500'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>{percentage.toFixed(0)}% used</span>
          <span className={remaining < 0 ? 'text-red-500' : 'text-green-600 dark:text-green-400'}>
            {remaining < 0 ? `${formatCurrency(Math.abs(remaining), currency)} over` : `${formatCurrency(remaining, currency)} left`}
          </span>
        </div>
      </div>

      {is_over_budget && (
        <p className="mt-2 text-xs text-red-500 font-medium">⚠ Over budget!</p>
      )}
    </div>
  );
}
