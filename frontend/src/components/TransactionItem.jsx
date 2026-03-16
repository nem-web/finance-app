import { ArrowUpCircle, ArrowDownCircle, Pencil, Trash2 } from 'lucide-react';
import { formatCurrency } from '../utils/currency';
import { formatDate } from '../utils/date';

export default function TransactionItem({ transaction, onEdit, onDelete }) {
  const isIncome = transaction.type === 'income';

  return (
    <div className="flex items-center justify-between py-3 px-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors">
      <div className="flex items-center gap-3 min-w-0">
        <div className={`flex-shrink-0 p-1.5 rounded-full ${isIncome ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
          {isIncome
            ? <ArrowUpCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
            : <ArrowDownCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
          }
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
            {transaction.description || 'No description'}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {transaction.category?.name || 'Uncategorized'} · {formatDate(transaction.date)}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3 flex-shrink-0 ml-2">
        <span className={`text-sm font-semibold ${isIncome ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
          {isIncome ? '+' : '-'}{formatCurrency(transaction.amount, transaction.currency)}
        </span>
        {onEdit && (
          <button onClick={() => onEdit(transaction)} className="text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400">
            <Pencil className="w-4 h-4" />
          </button>
        )}
        {onDelete && (
          <button onClick={() => onDelete(transaction)} className="text-gray-400 hover:text-red-600 dark:hover:text-red-400">
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
