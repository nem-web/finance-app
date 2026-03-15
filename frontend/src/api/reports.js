import api from './axios';

export const getMonthlyReport = () =>
  api.get('/api/reports/monthly');

export const getCategoryReport = (params = {}) =>
  api.get('/api/reports/category', { params });

export const getSummaryReport = (params = {}) =>
  api.get('/api/reports/summary', { params });
