import axiosInstance from './axiosInstance';

const authAPI = {
  login: (email, password) => axiosInstance.post('/api/auth/login', { email, password }),
  register: (data) => axiosInstance.post('/api/auth/register', data),
  logout: () => axiosInstance.post('/api/auth/logout'),
};

export default authAPI;
