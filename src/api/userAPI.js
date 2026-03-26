import axiosInstance from './axiosInstance';

const userAPI = {
  getMe: () => axiosInstance.get('/api/users/me'),
  updateMe: (data) => axiosInstance.put('/api/users/me', data),
  getAllUsers: (page = 0, size = 10) =>
    axiosInstance.get('/api/users', { params: { page, size } }),
  getUserById: (id) => axiosInstance.get(`/api/users/${id}`),
};

export default userAPI;
