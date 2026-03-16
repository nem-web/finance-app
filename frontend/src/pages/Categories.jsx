import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Pencil, Trash2, Tag, AlertTriangle } from 'lucide-react';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../api/categories';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';

function CategoryForm({ onSubmit, defaultValues, isSubmitting }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ defaultValues });
  useEffect(() => { reset(defaultValues); }, [defaultValues]);
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="label">Name</label>
        <input
          type="text"
          className="input-field"
          placeholder="e.g. Groceries"
          {...register('name', { required: 'Name is required' })}
        />
        {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
      </div>
      <div>
        <label className="label">Type</label>
        <select className="input-field" {...register('type', { required: 'Type is required' })}>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type.message}</p>}
      </div>
      <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
        {isSubmitting ? 'Saving...' : defaultValues?.id ? 'Save Changes' : 'Add Category'}
      </button>
    </form>
  );
}

export default function Categories() {
  const { addToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await getCategories();
      setCategories(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      if (editItem?.id) {
        await updateCategory(editItem.id, data);
        addToast('Category updated', 'success');
      } else {
        await createCategory(data);
        addToast('Category created', 'success');
      }
      setModalOpen(false);
      fetchCategories();
    } catch (err) {
      addToast(err.response?.data?.detail || 'Failed to save category', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteCategory(deleteConfirm.id);
      addToast('Category deleted', 'success');
      setDeleteConfirm(null);
      fetchCategories();
    } catch (err) {
      addToast(err.response?.data?.detail || 'Failed to delete category', 'error');
    }
  };

  const income = categories.filter((c) => c.type === 'income');
  const expense = categories.filter((c) => c.type === 'expense');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Categories</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{categories.length} categories</p>
        </div>
        <button onClick={() => { setEditItem(null); setModalOpen(true); }} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner /></div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-200 dark:border-gray-700">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <h2 className="font-semibold text-gray-900 dark:text-white">Expense Categories ({expense.length})</h2>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
              {expense.length === 0 && <p className="px-5 py-8 text-center text-gray-400 text-sm">No expense categories</p>}
              {expense.map((c) => (
                <div key={c.id} className="flex items-center justify-between px-5 py-3">
                  <div className="flex items-center gap-3">
                    <Tag className="w-4 h-4 text-red-400" />
                    <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{c.name}</span>
                    {c.is_default && <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 px-2 py-0.5 rounded-full">default</span>}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => { setEditItem(c); setModalOpen(true); }} className="text-indigo-500 hover:text-indigo-700 p-1">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => setDeleteConfirm(c)} className="text-red-500 hover:text-red-700 p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-200 dark:border-gray-700">
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <h2 className="font-semibold text-gray-900 dark:text-white">Income Categories ({income.length})</h2>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
              {income.length === 0 && <p className="px-5 py-8 text-center text-gray-400 text-sm">No income categories</p>}
              {income.map((c) => (
                <div key={c.id} className="flex items-center justify-between px-5 py-3">
                  <div className="flex items-center gap-3">
                    <Tag className="w-4 h-4 text-green-400" />
                    <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{c.name}</span>
                    {c.is_default && <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 px-2 py-0.5 rounded-full">default</span>}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => { setEditItem(c); setModalOpen(true); }} className="text-indigo-500 hover:text-indigo-700 p-1">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => setDeleteConfirm(c)} className="text-red-500 hover:text-red-700 p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit Category' : 'Add Category'} size="sm">
        <CategoryForm
          onSubmit={handleSubmit}
          defaultValues={editItem || { type: 'expense' }}
          isSubmitting={isSubmitting}
        />
      </Modal>

      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Category" size="sm">
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Delete "{deleteConfirm?.name}"? This may affect existing transactions.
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
