import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, AlertTriangle } from 'lucide-react';
import { getBudgetStatus, createBudget, updateBudget, deleteBudget } from '../api/budgets';
import { getCategories } from '../api/categories';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CURRENCIES } from '../utils/currency';
import Modal from '../components/Modal';
import BudgetCard from '../components/BudgetCard';
import LoadingSpinner from '../components/LoadingSpinner';

function BudgetForm({ onSubmit, defaultValues, categories, isSubmitting }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ defaultValues });
  useEffect(() => { reset(defaultValues); }, [defaultValues]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="label">Category</label>
        <select className="input-field" {...register('category_id', { required: 'Required' })}>
          <option value="">Select category</option>
          {categories.filter((c) => c.type === 'expense').map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        {errors.category_id && <p className="text-red-500 text-xs mt-1">{errors.category_id.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Budget Limit</label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            className="input-field"
            placeholder="0.00"
            {...register('limit_amount', { required: 'Required', min: { value: 0.01, message: 'Must be positive' } })}
          />
          {errors.limit_amount && <p className="text-red-500 text-xs mt-1">{errors.limit_amount.message}</p>}
        </div>
        <div>
          <label className="label">Currency</label>
          <select className="input-field" {...register('currency', { required: 'Required' })}>
            {Object.entries(CURRENCIES).map(([code, { symbol }]) => (
              <option key={code} value={code}>{code} ({symbol})</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Month</label>
          <select className="input-field" {...register('month', { required: 'Required' })}>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                {new Date(2024, m - 1).toLocaleString('default', { month: 'long' })}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Year</label>
          <input
            type="number"
            className="input-field"
            {...register('year', { required: 'Required' })}
          />
        </div>
      </div>

      <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
        {isSubmitting ? 'Saving...' : defaultValues?.id ? 'Save Changes' : 'Create Budget'}
      </button>
    </form>
  );
}

export default function Budgets() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const currency = user?.preferred_currency || 'USD';

  const fetchBudgets = async () => {
    setLoading(true);
    try {
      const [budgetRes, catRes] = await Promise.all([
        getBudgetStatus({ month, year }),
        getCategories(),
      ]);
      setBudgets(budgetRes.data || []);
      setCategories(catRes.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBudgets(); }, [month, year]);

  const handleSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const payload = {
        ...data,
        limit_amount: parseFloat(data.limit_amount),
        category_id: parseInt(data.category_id),
        month: parseInt(data.month),
        year: parseInt(data.year),
      };
      if (editItem?.id) {
        await updateBudget(editItem.id, payload);
        addToast('Budget updated', 'success');
      } else {
        await createBudget(payload);
        addToast('Budget created', 'success');
      }
      setModalOpen(false);
      fetchBudgets();
    } catch (err) {
      addToast(err.response?.data?.detail || 'Failed to save budget', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteBudget(deleteConfirm.id);
      addToast('Budget deleted', 'success');
      setDeleteConfirm(null);
      fetchBudgets();
    } catch {
      addToast('Failed to delete budget', 'error');
    }
  };

  const openEdit = (b) => {
    setEditItem({
      id: b.id,
      category_id: b.category_id?.toString(),
      limit_amount: b.limit_amount,
      currency: b.currency,
      month: b.month,
      year: b.year,
    });
    setModalOpen(true);
  };

  const overBudgetCount = budgets.filter((b) => b.is_over_budget).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Budgets</h1>
          {overBudgetCount > 0 && (
            <p className="text-sm text-red-500 mt-1">⚠ {overBudgetCount} budget{overBudgetCount > 1 ? 's' : ''} over limit</p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <select
            value={month}
            onChange={(e) => setMonth(parseInt(e.target.value))}
            className="input-field w-auto"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                {new Date(2024, m - 1).toLocaleString('default', { month: 'long' })}
              </option>
            ))}
          </select>
          <input
            type="number"
            value={year}
            onChange={(e) => setYear(parseInt(e.target.value))}
            className="input-field w-24"
          />
          <button
            onClick={() => { setEditItem(null); setModalOpen(true); }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Budget
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner /></div>
      ) : budgets.length === 0 ? (
        <div className="card py-16 text-center">
          <p className="text-gray-400">No budgets for this month</p>
          <button onClick={() => { setEditItem(null); setModalOpen(true); }} className="mt-3 text-indigo-600 text-sm hover:underline">
            Create a budget
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {budgets.map((b) => (
            <BudgetCard
              key={b.id}
              budget={b}
              onEdit={() => openEdit(b)}
              onDelete={() => setDeleteConfirm(b)}
            />
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit Budget' : 'Create Budget'}>
        <BudgetForm
          onSubmit={handleSubmit}
          defaultValues={editItem || { month, year, currency }}
          categories={categories}
          isSubmitting={isSubmitting}
        />
      </Modal>

      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Budget" size="sm">
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Delete budget for "{deleteConfirm?.category?.name}"? This cannot be undone.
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
