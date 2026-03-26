import axiosInstance from './axiosInstance';

const managerAPI = {
  getPendingLeaves: (page = 0, size = 10) =>
    axiosInstance.get('/api/manager/leaves/pending', { params: { page, size } }),
  approveLeave: (id, remarks = '') =>
    axiosInstance.put(`/api/manager/leaves/${id}/approve`, { remarks }),
  rejectLeave: (id, remarks) =>
    axiosInstance.put(`/api/manager/leaves/${id}/reject`, { remarks }),
  getTeamLeaves: (page = 0, size = 10, status = 'ALL') =>
    axiosInstance.get('/api/manager/leaves/team', { params: { page, size, status } }),
  getDashboard: () => axiosInstance.get('/api/manager/dashboard'),
  getTeamCalendar: (month, year) =>
    axiosInstance.get('/api/manager/leaves/calendar', { params: { month, year } }),
  getTeamMembers: () => axiosInstance.get('/api/manager/team'),
};

export default managerAPI;
