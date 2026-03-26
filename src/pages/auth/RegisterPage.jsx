import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/shared/Button';

const RegisterPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'EMPLOYEE',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [success, setSuccess] = useState(false);

  const validate = () => {
    const errs = {};
    if (!formData.fullName.trim()) errs.fullName = 'Full name is required';
    else if (formData.fullName.trim().length < 2) errs.fullName = 'Name must be at least 2 characters';
    if (!formData.email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errs.email = 'Invalid email address';
    if (!formData.password) errs.password = 'Password is required';
    else if (formData.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (formData.password !== formData.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (apiError) setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setLoading(true);
    setApiError('');

    try {
      const { default: authAPI } = await import('../../api/authAPI');
      const response = await authAPI.register({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      });

      if (response.data.success) {
        setSuccess(true);
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setApiError(response.data.message || 'Registration failed');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to connect to server. Please try again.';
      setApiError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50 p-6">
        <div className="text-center animate-scale-in">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-success-50 flex items-center justify-center">
            <svg className="w-10 h-10 text-success-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-neutral-800 mb-2">Account Created!</h2>
          <p className="text-neutral-500">Redirecting to login page...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Panel – Decorative */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-700 via-primary-800 to-primary-950 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-32 right-20 w-80 h-80 bg-primary-400/15 rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-16 w-64 h-64 bg-primary-300/10 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 flex flex-col justify-center px-16">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
              <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="text-2xl font-bold text-white">LMS</span>
          </div>

          <h1 className="text-4xl font-extrabold text-white leading-tight mb-4">
            Join Your
            <br />
            <span className="text-primary-300">Team Today</span>
          </h1>
          <p className="text-primary-200/80 text-lg max-w-md leading-relaxed">
            Create your account and start managing your leave applications in seconds.
          </p>

          <div className="mt-12 grid grid-cols-2 gap-4">
            {[
              { label: 'Employees', value: '500+' },
              { label: 'Leaves Managed', value: '10K+' },
              { label: 'Teams', value: '50+' },
              { label: 'Uptime', value: '99.9%' },
            ].map((stat, i) => (
              <div key={i} className="px-4 py-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="text-xs text-primary-200/60 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel – Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-neutral-50">
        <div className="w-full max-w-md animate-fade-in">
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/25">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="text-xl font-bold text-neutral-800">LMS</span>
          </div>

          <h2 className="text-2xl font-bold text-neutral-800 mb-1">Create Account</h2>
          <p className="text-neutral-500 mb-8">Fill in your details to get started</p>

          {apiError && (
            <div className="mb-6 px-4 py-3 rounded-xl bg-danger-50 border border-danger-200/50 text-danger-700 text-sm font-medium flex items-center gap-2 animate-fade-in">
              <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label htmlFor="register-fullname" className="block text-sm font-medium text-neutral-700 mb-1.5">
                Full Name
              </label>
              <input
                id="register-fullname"
                name="fullName"
                type="text"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="John Doe"
                className={`w-full px-4 py-2.5 rounded-xl border bg-white text-sm text-neutral-800 placeholder:text-neutral-400 transition-all duration-200 outline-none focus:ring-2 focus:ring-offset-1 ${
                  errors.fullName ? 'border-danger-300 focus:ring-danger-500/30' : 'border-neutral-200 focus:border-primary-400 focus:ring-primary-500/20'
                }`}
              />
              {errors.fullName && <p className="mt-1.5 text-xs text-danger-600 font-medium">{errors.fullName}</p>}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="register-email" className="block text-sm font-medium text-neutral-700 mb-1.5">
                Email Address
              </label>
              <input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="name@company.com"
                className={`w-full px-4 py-2.5 rounded-xl border bg-white text-sm text-neutral-800 placeholder:text-neutral-400 transition-all duration-200 outline-none focus:ring-2 focus:ring-offset-1 ${
                  errors.email ? 'border-danger-300 focus:ring-danger-500/30' : 'border-neutral-200 focus:border-primary-400 focus:ring-primary-500/20'
                }`}
              />
              {errors.email && <p className="mt-1.5 text-xs text-danger-600 font-medium">{errors.email}</p>}
            </div>

            {/* Role */}
            <div>
              <label htmlFor="register-role" className="block text-sm font-medium text-neutral-700 mb-1.5">
                Role
              </label>
              <select
                id="register-role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm text-neutral-800 transition-all duration-200 outline-none focus:ring-2 focus:ring-offset-1 focus:border-primary-400 focus:ring-primary-500/20 cursor-pointer"
              >
                <option value="EMPLOYEE">Employee</option>
                <option value="MANAGER">Manager</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="register-password" className="block text-sm font-medium text-neutral-700 mb-1.5">
                Password
              </label>
              <input
                id="register-password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className={`w-full px-4 py-2.5 rounded-xl border bg-white text-sm text-neutral-800 placeholder:text-neutral-400 transition-all duration-200 outline-none focus:ring-2 focus:ring-offset-1 ${
                  errors.password ? 'border-danger-300 focus:ring-danger-500/30' : 'border-neutral-200 focus:border-primary-400 focus:ring-primary-500/20'
                }`}
              />
              {errors.password && <p className="mt-1.5 text-xs text-danger-600 font-medium">{errors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="register-confirm-password" className="block text-sm font-medium text-neutral-700 mb-1.5">
                Confirm Password
              </label>
              <input
                id="register-confirm-password"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                className={`w-full px-4 py-2.5 rounded-xl border bg-white text-sm text-neutral-800 placeholder:text-neutral-400 transition-all duration-200 outline-none focus:ring-2 focus:ring-offset-1 ${
                  errors.confirmPassword ? 'border-danger-300 focus:ring-danger-500/30' : 'border-neutral-200 focus:border-primary-400 focus:ring-primary-500/20'
                }`}
              />
              {errors.confirmPassword && <p className="mt-1.5 text-xs text-danger-600 font-medium">{errors.confirmPassword}</p>}
            </div>

            <Button
              id="register-submit-btn"
              type="submit"
              fullWidth
              loading={loading}
              size="lg"
            >
              Create Account
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-neutral-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700 transition-colors">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
