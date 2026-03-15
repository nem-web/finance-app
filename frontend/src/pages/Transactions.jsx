import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Search, Filter, X, AlertTriangle } from 'lucide-react';
import { getTransactions, createTransaction, updateTransaction, deleteTransaction } from '../api/transactions';
import { getCategories } from '../api/categories';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, CURRENCIES } from '../utils/currency';
import { toInputDate } from '../utils/date';
import TransactionItem from '../components/TransactionItem';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';

function TransactionForm({ onSubmit, defaultValues, categories, currency, isSubmitting }) {
  const { register, handleSubmit, watch, formState: { errors }, reset } = useForm({ defaultValues });

  useEffect(() => { reset(defaultValues); }, [defaultValues]);

  const type = watch('type');

  const filteredCategories = categories.filter(
    (c) => !type || c.type === type
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Type</label>
          <select className="input-field" {...register('type', { required: 'Required' })}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type.message}</p>}
        </div>
        <div>
          <label className="label">Amount</label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            className="input-field"
            placeholder="0.00"
            {...register('amount', { required: 'Required', min: { value: 0.01, message: 'Must be positive' } })}
          />
          {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount.message}</p>}
        </div>
      </div>

      <div>
        <label className="label">Description</label>
        <input
          type="text"
          className="input-field"
          placeholder="What was this for?"
          {...register('description')}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Category</label>
          <select className="input-field" {...register('category_id', { required: 'Required' })}>
            <option value="">Select category</option>
            {filteredCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          {errors.category_id && <p className="text-red-500 text-xs mt-1">{errors.category_id.message}</p>}
        </div>
        <div>
          <label className="label">Currency</label>
          <select className="input-field" {...register('currency', { required: 'Required' })}>
            {Object.entries(CURRENCIES).map(([code, { symbol }]) => (
              <option key={code} value={code}>{code} ({symbol})</option>
            ))}
          </select>
          {errors.currency && <p className="text-red-500 text-xs mt-1">{errors.currency.message}</p>}
        </div>
      </div>

      <div>
        <label className="label">Date</label>
        <input
          type="date"
          className="input-field"
          {...register('date', { required: 'Required' })}
        />
        {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date.message}</p>}
      </div>

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">
          {isSubmitting ? 'Saving...' : defaultValues?.id ? 'Save Changes' : 'Add Transaction'}
        </button>
      </div>
    </form>
  );
}

export default function Transactions() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [filters, setFilters] = useState({ type: '', category_id: '', start_date: '', end_date: '', search: '' });
  const [filtersOpen, setFiltersOpen] = useState(false);

  const currency = user?.preferred_currency || 'USD';

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([_, v]) => v));
      const [txRes, catRes] = await Promise.all([getTransactions(params), getCategories()]);
      setTransactions(txRes.data || []);
      setCategories(catRes.data || []);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openAdd = () => {
    setEditItem(null);
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setEditItem({
      id: t.id,
      type: t.type,
      amount: t.amount,
      description: t.description || '',
      category_id: t.category_id?.toString() || '',
      currency: t.currency,
      date: toInputDate(t.date),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const payload = {
        ...data,
        amount: parseFloat(data.amount),
        category_id: parseInt(data.category_id),
      };
      if (editItem?.id) {
        await updateTransaction(editItem.id, payload);
        addToast('Transaction updated', 'success');
      } else {
        await createTransaction(payload);
        addToast('Transaction added', 'success');
      }
      setModalOpen(false);
      fetchAll();
    } catch (err) {
      addToast(err.response?.data?.detail || 'Failed to save transaction', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteTransaction(deleteConfirm.id);
      addToast('Transaction deleted', 'success');
      setDeleteConfirm(null);
      fetchAll();
    } catch {
      addToast('Failed to delete transaction', 'error');
    }
  };

  const clearFilters = () => setFilters({ type: '', category_id: '', start_date: '', end_date: '', search: '' });

  const hasFilters = Object.values(filters).some(Boolean);

  const totalIncome = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpenses = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Transactions</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{transactions.length} transactions</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="card p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">Income</p>
          <p className="text-lg font-bold text-green-600">{formatCurrency(totalIncome, currency)}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">Expenses</p>
          <p className="text-lg font-bold text-red-600">{formatCurrency(totalExpenses, currency)}</p>
        </div>
      </div>

      <div className="card p-4 space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search transactions..."
              className="input-field pl-9"
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            />
          </div>
          <button
            onClick={() => setFiltersOpen((o) => !o)}
            className={`btn-secondary flex items-center gap-2 ${filtersOpen ? 'ring-2 ring-indigo-500' : ''}`}
          >
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Filters</span>
            {hasFilters && <span className="w-2 h-2 rounded-full bg-indigo-600" />}
          </button>
          {hasFilters && (
            <button onClick={clearFilters} className="btn-secondary flex items-center gap-1 text-xs">
              <X className="w-3 h-3" /> Clear
            </button>
          )}
        </div>

        {filtersOpen && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-gray-200 dark:border-gray-700">
            <div>
              <label className="label">Type</label>
              <select
                className="input-field"
                value={filters.type}
                onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value }))}
              >
                <option value="">All types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
            <div>
              <label className="label">Category</label>
              <select
                className="input-field"
                value={filters.category_id}
                onChange={(e) => setFilters((f) => ({ ...f, category_id: e.target.value }))}
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">From</label>
              <input
                type="date"
                className="input-field"
                value={filters.start_date}
                onChange={(e) => setFilters((f) => ({ ...f, start_date: e.target.value }))}
              />
            </div>
            <div>
              <label className="label">To</label>
              <input
                type="date"
                className="input-field"
                value={filters.end_date}
                onChange={(e) => setFilters((f) => ({ ...f, end_date: e.target.value }))}
              />
            </div>
          </div>
        )}
      </div>

      <div className="card">
        {loading ? (
          <div className="py-16 flex justify-center"><LoadingSpinner /></div>
        ) : transactions.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-gray-400">No transactions found</p>
            {hasFilters && <button onClick={clearFilters} className="mt-2 text-indigo-600 text-sm hover:underline">Clear filters</button>}
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
            {transactions.map((t) => (
              <TransactionItem
                key={t.id}
                transaction={t}
                onEdit={openEdit}
                onDelete={setDeleteConfirm}
              />
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editItem ? 'Edit Transaction' : 'Add Transaction'}
      >
        <TransactionForm
          onSubmit={handleSubmit}
          defaultValues={editItem || { type: 'expense', currency, date: new Date().toISOString().split('T')[0] }}
          categories={categories}
          currency={currency}
          isSubmitting={isSubmitting}
        />
      </Modal>

      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Transaction" size="sm">
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Are you sure you want to delete "{deleteConfirm?.description || 'this transaction'}"? This cannot be undone.
            </p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setDeleteConfirm(null)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleDelete} className="btn-danger flex-1">Delete</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
