export const getToken = () => localStorage.getItem('lms_token');
export const setToken = (token) => localStorage.setItem('lms_token', token);
export const removeToken = () => localStorage.removeItem('lms_token');
export const getRole = () => localStorage.getItem('lms_role');
export const getUser = () => {
  const raw = localStorage.getItem('lms_user');
  return raw ? JSON.parse(raw) : null;
};
