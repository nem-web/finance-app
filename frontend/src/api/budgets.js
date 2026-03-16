import api from './axios';

export const getBudgets = (params = {}) =>
  api.get('/api/budgets', { params });

export const getBudgetStatus = (params = {}) =>
  api.get('/api/budgets/status', { params });

export const createBudget = (data) =>
  api.post('/api/budgets', data);

export const updateBudget = (id, data) =>
  api.put(`/api/budgets/${id}`, data);

export const deleteBudget = (id) =>
  api.delete(`/api/budgets/${id}`);
