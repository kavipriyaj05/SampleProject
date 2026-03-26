import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Badge from '../../components/shared/Badge';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

const Dashboard = () => {
  const [balance, setBalance] = useState([]);
  const [recentLeaves, setRecentLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const user = JSON.parse(localStorage.getItem('lms_user') || '{}');
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const [leaveAPI, leaveBalanceModule] = await Promise.all([
        import('../../api/leaveAPI'),
        import('../../api/leaveAPI'),
      ]);
      const api = leaveAPI.default;

      const [balanceRes, leavesRes] = await Promise.all([
        api.getLeaveBalance(currentYear),
        api.getMyLeaves(0, 5, 'ALL'),
      ]);

      if (balanceRes.data.success) setBalance(balanceRes.data.data);
      if (leavesRes.data.success) setRecentLeaves(leavesRes.data.data.content || []);
    } catch (err) {
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const leaveTypeConfig = {
    SICK: { gradient: 'from-red-400 to-rose-500', bg: 'bg-red-50', icon: '🏥', textColor: 'text-red-700' },
    CASUAL: { gradient: 'from-amber-400 to-orange-500', bg: 'bg-amber-50', icon: '🌴', textColor: 'text-amber-700' },
    EARNED: { gradient: 'from-emerald-400 to-green-500', bg: 'bg-emerald-50', icon: '💼', textColor: 'text-emerald-700' },
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="xl" text="Loading your dashboard..." />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-neutral-800">
          {getGreeting()}, <span className="bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">{user.fullName || 'User'}</span>
        </h1>
        <p className="text-neutral-500 mt-1">Here&apos;s your leave summary for {currentYear}</p>
      </div>

      {error && (
        <div className="mb-6 px-4 py-3 rounded-xl bg-danger-50 border border-danger-200/50 text-danger-700 text-sm font-medium animate-fade-in">
          {error}
        </div>
      )}

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        {balance.map((item, idx) => {
          const config = leaveTypeConfig[item.leaveTypeName] || leaveTypeConfig.CASUAL;
          const usagePercent = item.total > 0 ? Math.round((item.used / item.total) * 100) : 0;

          return (
            <div
              key={idx}
              className="relative overflow-hidden rounded-2xl bg-white border border-neutral-200/60 shadow-sm hover:shadow-md transition-shadow duration-300 group"
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              {/* Top gradient bar */}
              <div className={`h-1.5 bg-gradient-to-r ${config.gradient}`} />

              <div className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-sm font-medium text-neutral-500">{item.leaveTypeName} Leave</p>
                    <p className="text-3xl font-bold text-neutral-800 mt-1">{item.remaining}</p>
                    <p className="text-xs text-neutral-400 mt-0.5">days remaining</p>
                  </div>
                  <div className={`w-12 h-12 rounded-xl ${config.bg} flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300`}>
                    {config.icon}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs text-neutral-400 mb-1.5">
                    <span>Used: {item.used} days</span>
                    <span>Total: {item.total} days</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-neutral-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${config.gradient} transition-all duration-700 ease-out`}
                      style={{ width: `${usagePercent}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Apply Leave', path: '/apply', icon: '➕', color: 'from-primary-500 to-primary-600' },
          { label: 'View History', path: '/history', icon: '📋', color: 'from-violet-500 to-purple-600' },
          { label: 'Leave Balance', path: '/balance', icon: '📊', color: 'from-cyan-500 to-blue-600' },
          { label: 'Calendar', path: '/calendar', icon: '📅', color: 'from-pink-500 to-rose-600' },
        ].map((action, i) => (
          <Link
            key={i}
            to={action.path}
            id={`dashboard-quick-action-${action.path.replace('/', '')}`}
            className="group flex flex-col items-center gap-2 p-4 rounded-2xl bg-white border border-neutral-200/60 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300"
          >
            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center text-xl shadow-sm group-hover:scale-110 transition-transform duration-300`}>
              {action.icon}
            </div>
            <span className="text-xs font-semibold text-neutral-600 group-hover:text-neutral-800 transition-colors">{action.label}</span>
          </Link>
        ))}
      </div>

      {/* Recent Leaves */}
      <div className="bg-white rounded-2xl border border-neutral-200/60 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100">
          <h2 className="text-lg font-semibold text-neutral-800">Recent Leave Applications</h2>
          <Link to="/history" className="text-xs font-semibold text-primary-600 hover:text-primary-700 transition-colors">
            View All →
          </Link>
        </div>

        {recentLeaves.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-neutral-400">
            <svg className="w-12 h-12 mb-3 text-neutral-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-sm font-medium">No leave applications yet</p>
            <Link to="/apply" className="mt-2 text-xs font-semibold text-primary-600 hover:text-primary-700">
              Apply for your first leave →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-100 bg-neutral-50/80">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">From</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">To</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Days</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {recentLeaves.map((leave) => (
                  <tr key={leave.id} className="hover:bg-primary-50/30 transition-colors duration-150">
                    <td className="px-4 py-3 font-medium text-neutral-800">{leave.leaveType}</td>
                    <td className="px-4 py-3 text-neutral-600">{formatDate(leave.startDate)}</td>
                    <td className="px-4 py-3 text-neutral-600">{formatDate(leave.endDate)}</td>
                    <td className="px-4 py-3 text-neutral-600">{leave.totalDays}</td>
                    <td className="px-4 py-3"><Badge status={leave.status} size="sm" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
