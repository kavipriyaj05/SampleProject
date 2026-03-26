import axiosInstance from './axiosInstance';

const leaveAPI = {
  applyLeave: (data) => axiosInstance.post('/api/leaves', data),
  getMyLeaves: (page = 0, size = 10, status = 'ALL') =>
    axiosInstance.get('/api/leaves/my', { params: { page, size, status } }),
  getLeaveById: (id) => axiosInstance.get(`/api/leaves/${id}`),
  cancelLeave: (id) => axiosInstance.put(`/api/leaves/${id}/cancel`),
  getLeaveBalance: (year) =>
    axiosInstance.get('/api/leaves/balance', { params: { year } }),
  getLeaveTypes: () => axiosInstance.get('/api/leave-types'),
};

export default leaveAPI;
