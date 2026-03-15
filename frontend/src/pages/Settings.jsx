import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { User, Globe, Lock, Check } from 'lucide-react';
import { updateProfile, changePassword } from '../api/users';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CURRENCIES } from '../utils/currency';
import LoadingSpinner from '../components/LoadingSpinner';

function ProfileTab({ user, updateUser, addToast }) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { name: user?.name || '', email: user?.email || '' }
  });

  useEffect(() => {
    reset({ name: user?.name || '', email: user?.email || '' });
  }, [user]);

  const onSubmit = async (data) => {
    try {
      const res = await updateProfile(data);
      updateUser(res.data);
      addToast('Profile updated successfully', 'success');
    } catch (err) {
      addToast(err.response?.data?.detail || 'Failed to update profile', 'error');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-md">
      <div>
        <label className="label">Full Name</label>
        <input
          type="text"
          className="input-field"
          {...register('name', { required: 'Name is required' })}
        />
        {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
      </div>
      <div>
        <label className="label">Email</label>
        <input
          type="email"
          className="input-field"
          {...register('email', { required: 'Email is required' })}
        />
        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
      </div>
      <button type="submit" disabled={isSubmitting} className="btn-primary flex items-center gap-2">
        {isSubmitting ? <LoadingSpinner size="sm" /> : <Check className="w-4 h-4" />}
        {isSubmitting ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  );
}

function CurrencyTab({ user, updateUser, addToast }) {
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm({
    defaultValues: { preferred_currency: user?.preferred_currency || 'USD' }
  });

  useEffect(() => {
    reset({ preferred_currency: user?.preferred_currency || 'USD' });
  }, [user]);

  const onSubmit = async (data) => {
    try {
      const res = await updateProfile(data);
      updateUser(res.data);
      addToast('Currency preference updated', 'success');
    } catch (err) {
      addToast(err.response?.data?.detail || 'Failed to update currency', 'error');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-md">
      <div>
        <label className="label">Preferred Currency</label>
        <select className="input-field" {...register('preferred_currency', { required: true })}>
          {Object.entries(CURRENCIES).map(([code, { symbol, name }]) => (
            <option key={code} value={code}>{code} ({symbol}) — {name}</option>
          ))}
        </select>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        This is the default currency used for display and new transactions.
      </p>
      <button type="submit" disabled={isSubmitting} className="btn-primary flex items-center gap-2">
        {isSubmitting ? <LoadingSpinner size="sm" /> : <Check className="w-4 h-4" />}
        {isSubmitting ? 'Saving...' : 'Update Currency'}
      </button>
    </form>
  );
}

function SecurityTab({ addToast }) {
  const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    try {
      await changePassword({ current_password: data.current_password, new_password: data.new_password });
      addToast('Password changed successfully', 'success');
      reset();
    } catch (err) {
      addToast(err.response?.data?.detail || 'Failed to change password', 'error');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-md">
      <div>
        <label className="label">Current Password</label>
        <input
          type="password"
          className="input-field"
          {...register('current_password', { required: 'Required' })}
        />
        {errors.current_password && <p className="text-red-500 text-xs mt-1">{errors.current_password.message}</p>}
      </div>
      <div>
        <label className="label">New Password</label>
        <input
          type="password"
          className="input-field"
          {...register('new_password', { required: 'Required', minLength: { value: 8, message: 'At least 8 characters' } })}
        />
        {errors.new_password && <p className="text-red-500 text-xs mt-1">{errors.new_password.message}</p>}
      </div>
      <div>
        <label className="label">Confirm New Password</label>
        <input
          type="password"
          className="input-field"
          {...register('confirm_password', {
            required: 'Required',
            validate: (v) => v === watch('new_password') || 'Passwords do not match',
          })}
        />
        {errors.confirm_password && <p className="text-red-500 text-xs mt-1">{errors.confirm_password.message}</p>}
      </div>
      <button type="submit" disabled={isSubmitting} className="btn-primary flex items-center gap-2">
        {isSubmitting ? <LoadingSpinner size="sm" /> : <Lock className="w-4 h-4" />}
        {isSubmitting ? 'Changing...' : 'Change Password'}
      </button>
    </form>
  );
}

export default function Settings() {
  const { user, updateUser } = useAuth();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('profile');

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'currency', label: 'Currency', icon: Globe },
    { id: 'security', label: 'Security', icon: Lock },
  ];

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage your account preferences</p>
      </div>

      <div className="card p-4 flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-indigo-600 flex items-center justify-center text-white text-2xl font-bold">
          {user?.name?.[0]?.toUpperCase() || 'U'}
        </div>
        <div>
          <p className="font-semibold text-gray-900 dark:text-white">{user?.name}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
          <p className="text-xs text-indigo-500 mt-0.5">{user?.preferred_currency}</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium border-b-2 transition-colors ${
                activeTab === id
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
        <div className="p-6">
          {activeTab === 'profile' && <ProfileTab user={user} updateUser={updateUser} addToast={addToast} />}
          {activeTab === 'currency' && <CurrencyTab user={user} updateUser={updateUser} addToast={addToast} />}
          {activeTab === 'security' && <SecurityTab addToast={addToast} />}
        </div>
      </div>
    </div>
  );
}
