import api from './axios';

export const getCurrencies = () =>
  api.get('/api/currencies');
