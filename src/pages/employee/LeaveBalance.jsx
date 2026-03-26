import { useState, useEffect } from 'react';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

const LeaveBalance = () => {
  const [balance, setBalance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const currentYear = new Date().getFullYear();

  useEffect(() => { fetchBalance(); }, []);

  const fetchBalance = async () => {
    setLoading(true); setError('');
    try {
      const { default: api } = await import('../../api/leaveAPI');
      const res = await api.getLeaveBalance(currentYear);
      if (res.data.success) setBalance(res.data.data);
    } catch { setError('Failed to load balance'); }
    finally { setLoading(false); }
  };

  const cfg = {
    SICK: { gradient: 'from-red-400 to-rose-500', bg: 'bg-red-50', icon: '🏥', ring: 'ring-red-200' },
    CASUAL: { gradient: 'from-amber-400 to-orange-500', bg: 'bg-amber-50', icon: '🌴', ring: 'ring-amber-200' },
    EARNED: { gradient: 'from-emerald-400 to-green-500', bg: 'bg-emerald-50', icon: '💼', ring: 'ring-emerald-200' },
  };

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><LoadingSpinner size="xl" text="Loading balance..." /></div>;

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-neutral-800">Leave Balance</h1>
        <p className="text-neutral-500 mt-1">Your leave balance for {currentYear}</p>
      </div>
      {error && <div className="mb-6 px-4 py-3 rounded-xl bg-danger-50 border border-danger-200/50 text-danger-700 text-sm">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {balance.map((item, idx) => {
          const c = cfg[item.leaveTypeName] || cfg.CASUAL;
          const pct = item.total > 0 ? Math.round((item.used / item.total) * 100) : 0;
          return (
            <div key={idx} className="relative overflow-hidden rounded-2xl bg-white border border-neutral-200/60 shadow-sm hover:shadow-lg transition-all duration-300 group" style={{ animationDelay: `${idx * 120}ms` }}>
              <div className={`h-2 bg-gradient-to-r ${c.gradient}`} />
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className={`w-14 h-14 rounded-2xl ${c.bg} flex items-center justify-center text-3xl group-hover:scale-110 transition-transform duration-300`}>{c.icon}</div>
                  <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">{item.leaveTypeName}</span>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="text-center p-3 rounded-xl bg-neutral-50">
                    <p className="text-2xl font-bold text-neutral-800">{item.total}</p>
                    <p className="text-[10px] font-medium text-neutral-400 uppercase mt-1">Total</p>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-neutral-50">
                    <p className="text-2xl font-bold text-danger-600">{item.used}</p>
                    <p className="text-[10px] font-medium text-neutral-400 uppercase mt-1">Used</p>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-neutral-50">
                    <p className="text-2xl font-bold text-success-600">{item.remaining}</p>
                    <p className="text-[10px] font-medium text-neutral-400 uppercase mt-1">Left</p>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-neutral-400 mb-1.5">
                    <span>{pct}% used</span>
                    <span>{item.used}/{item.total}</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-neutral-100 overflow-hidden">
                    <div className={`h-full rounded-full bg-gradient-to-r ${c.gradient} transition-all duration-700`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {balance.length === 0 && !error && (
        <div className="text-center py-16 text-neutral-400">
          <p className="text-lg font-medium">No balance data available</p>
        </div>
      )}
    </div>
  );
};

export default LeaveBalance;
