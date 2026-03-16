import api from './axios';

export const getProfile = () =>
  api.get('/api/users/me');

export const updateProfile = (data) =>
  api.put('/api/users/me', data);

export const changePassword = (data) =>
  api.put('/api/users/me/password', data);
