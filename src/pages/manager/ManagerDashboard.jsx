import { useState, useEffect } from 'react';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

const ManagerDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const user = JSON.parse(localStorage.getItem('lms_user') || '{}');

  useEffect(() => { fetchDashboard(); }, []);

  const fetchDashboard = async () => {
    setLoading(true); setError('');
    try {
      const { default: api } = await import('../../api/managerAPI');
      const res = await api.getDashboard();
      if (res.data.success) setDashboard(res.data.data);
    } catch { setError('Failed to load dashboard'); }
    finally { setLoading(false); }
  };

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><LoadingSpinner size="xl" text="Loading dashboard..." /></div>;

  const stats = [
    { label: 'Pending', value: dashboard?.totalPending || 0, color: 'from-amber-400 to-orange-500', bg: 'bg-amber-50', icon: '⏳' },
    { label: 'Approved', value: dashboard?.totalApproved || 0, color: 'from-emerald-400 to-green-500', bg: 'bg-emerald-50', icon: '✅' },
    { label: 'Rejected', value: dashboard?.totalRejected || 0, color: 'from-red-400 to-rose-500', bg: 'bg-red-50', icon: '❌' },
  ];

  const leaveByType = dashboard?.leaveByType || {};
  const leaveByMonth = dashboard?.leaveByMonth || {};
  const maxByType = Math.max(...Object.values(leaveByType), 1);
  const maxByMonth = Math.max(...Object.values(leaveByMonth), 1);

  const typeBarColors = { SICK: 'bg-red-400', CASUAL: 'bg-amber-400', EARNED: 'bg-emerald-400' };
  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-neutral-800">
          Manager Dashboard
        </h1>
        <p className="text-neutral-500 mt-1">Welcome back, {user.fullName || 'Manager'}</p>
      </div>
      {error && <div className="mb-6 px-4 py-3 rounded-xl bg-danger-50 border border-danger-200/50 text-danger-700 text-sm">{error}</div>}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        {stats.map((s, i) => (
          <div key={i} className="relative overflow-hidden rounded-2xl bg-white border border-neutral-200/60 shadow-sm hover:shadow-md transition-shadow group">
            <div className={`h-1.5 bg-gradient-to-r ${s.color}`} />
            <div className="p-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-500">{s.label}</p>
                <p className="text-3xl font-bold text-neutral-800 mt-1">{s.value}</p>
              </div>
              <div className={`w-14 h-14 rounded-2xl ${s.bg} flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300`}>{s.icon}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leave by Type */}
        <div className="bg-white rounded-2xl border border-neutral-200/60 shadow-sm p-6">
          <h3 className="text-lg font-semibold text-neutral-800 mb-6">Leaves by Type</h3>
          <div className="space-y-5">
            {Object.entries(leaveByType).map(([type, count]) => (
              <div key={type}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-medium text-neutral-700">{type}</span>
                  <span className="font-bold text-neutral-800">{count}</span>
                </div>
                <div className="w-full h-3 rounded-full bg-neutral-100 overflow-hidden">
                  <div className={`h-full rounded-full ${typeBarColors[type] || 'bg-primary-400'} transition-all duration-700`} style={{ width: `${(count / maxByType) * 100}%` }} />
                </div>
              </div>
            ))}
            {Object.keys(leaveByType).length === 0 && <p className="text-sm text-neutral-400 text-center py-4">No data available</p>}
          </div>
        </div>

        {/* Leave by Month */}
        <div className="bg-white rounded-2xl border border-neutral-200/60 shadow-sm p-6">
          <h3 className="text-lg font-semibold text-neutral-800 mb-6">Leaves by Month</h3>
          <div className="flex items-end gap-2 h-48">
            {Object.entries(leaveByMonth).map(([key, count]) => {
              const mIdx = parseInt(key.split('-')[1]) - 1;
              const pct = (count / maxByMonth) * 100;
              return (
                <div key={key} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs font-bold text-neutral-800">{count}</span>
                  <div className="w-full bg-neutral-100 rounded-t-lg overflow-hidden" style={{ height: '140px' }}>
                    <div className="w-full bg-gradient-to-t from-primary-500 to-primary-400 rounded-t-lg transition-all duration-700 mt-auto" style={{ height: `${Math.max(pct, 4)}%`, marginTop: `${100 - Math.max(pct, 4)}%` }} />
                  </div>
                  <span className="text-[10px] font-medium text-neutral-400">{monthNames[mIdx] || key}</span>
                </div>
              );
            })}
            {Object.keys(leaveByMonth).length === 0 && <p className="text-sm text-neutral-400 text-center py-4 w-full">No data available</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManagerDashboard;
