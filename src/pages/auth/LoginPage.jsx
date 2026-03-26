import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/shared/Button';

const LoginPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const validate = () => {
    const errs = {};
    if (!formData.email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errs.email = 'Invalid email address';
    if (!formData.password) errs.password = 'Password is required';
    else if (formData.password.length < 6) errs.password = 'Password must be at least 6 characters';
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
      // Dynamic import to avoid circular dependency issues
      const { default: authAPI } = await import('../../api/authAPI');
      const response = await authAPI.login(formData.email, formData.password);

      if (response.data.success) {
        const { token, role, userId, fullName, employeeId } = response.data.data;
        localStorage.setItem('lms_token', token);
        localStorage.setItem('lms_role', role);
        localStorage.setItem(
          'lms_user',
          JSON.stringify({ id: userId, fullName, employeeId, role })
        );
        navigate(role === 'MANAGER' ? '/manager' : '/dashboard');
      } else {
        setApiError(response.data.message || 'Login failed');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to connect to server. Please try again.';
      setApiError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel – Decorative */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 relative overflow-hidden">
        {/* Decorative shapes */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-72 h-72 bg-primary-400/20 rounded-full blur-3xl" />
          <div className="absolute bottom-32 right-16 w-96 h-96 bg-primary-300/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/3 w-48 h-48 bg-white/5 rounded-full blur-2xl" />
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
            Leave Management
            <br />
            <span className="text-primary-200">Made Simple</span>
          </h1>
          <p className="text-primary-200/80 text-lg max-w-md leading-relaxed">
            Track, apply, and manage leaves effortlessly. Built for teams that value transparency and efficiency.
          </p>

          {/* Feature cards */}
          <div className="mt-12 space-y-4">
            {[
              { icon: '⚡', text: 'Instant leave applications' },
              { icon: '📊', text: 'Real-time balance tracking' },
              { icon: '🔔', text: 'Smart notifications' },
            ].map((feature, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10"
              >
                <span className="text-xl">{feature.icon}</span>
                <span className="text-sm font-medium text-white/90">{feature.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel – Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-neutral-50">
        <div className="w-full max-w-md animate-fade-in">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/25">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="text-xl font-bold text-neutral-800">LMS</span>
          </div>

          <h2 className="text-2xl font-bold text-neutral-800 mb-1">Welcome back</h2>
          <p className="text-neutral-500 mb-8">Sign in to your account to continue</p>

          {apiError && (
            <div className="mb-6 px-4 py-3 rounded-xl bg-danger-50 border border-danger-200/50 text-danger-700 text-sm font-medium flex items-center gap-2 animate-fade-in">
              <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-neutral-700 mb-1.5">
                Email Address
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="name@company.com"
                className={`w-full px-4 py-2.5 rounded-xl border bg-white text-sm text-neutral-800 placeholder:text-neutral-400 transition-all duration-200 outline-none focus:ring-2 focus:ring-offset-1 ${
                  errors.email
                    ? 'border-danger-300 focus:ring-danger-500/30'
                    : 'border-neutral-200 focus:border-primary-400 focus:ring-primary-500/20'
                }`}
              />
              {errors.email && <p className="mt-1.5 text-xs text-danger-600 font-medium">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-neutral-700 mb-1.5">
                Password
              </label>
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className={`w-full px-4 py-2.5 rounded-xl border bg-white text-sm text-neutral-800 placeholder:text-neutral-400 transition-all duration-200 outline-none focus:ring-2 focus:ring-offset-1 ${
                  errors.password
                    ? 'border-danger-300 focus:ring-danger-500/30'
                    : 'border-neutral-200 focus:border-primary-400 focus:ring-primary-500/20'
                }`}
              />
              {errors.password && <p className="mt-1.5 text-xs text-danger-600 font-medium">{errors.password}</p>}
            </div>

            <Button
              id="login-submit-btn"
              type="submit"
              fullWidth
              loading={loading}
              size="lg"
            >
              Sign In
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-neutral-500">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-primary-600 hover:text-primary-700 transition-colors">
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
