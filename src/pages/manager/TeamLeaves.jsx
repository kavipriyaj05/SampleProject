import { useState, useEffect } from 'react';
import Badge from '../../components/shared/Badge';
import Table from '../../components/shared/Table';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

const TeamLeaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { fetchTeamLeaves(); }, [page, statusFilter]);

  const fetchTeamLeaves = async () => {
    setLoading(true); setError('');
    try {
      const { default: api } = await import('../../api/managerAPI');
      const res = await api.getTeamLeaves(page, 10, statusFilter);
      if (res.data.success) {
        const d = res.data.data;
        setLeaves(d.content || []);
        setTotalPages(d.totalPages || 0);
      }
    } catch { setError('Failed to load team leaves'); }
    finally { setLoading(false); }
  };

  const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
  const statuses = ['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'];

  const columns = [
    { header: 'Employee', render: (r) => (
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center text-primary-700 text-xs font-bold">
          {r.applicantName?.split(' ').map(n => n[0]).join('').slice(0, 2)}
        </div>
        <div>
          <p className="font-medium text-neutral-800 text-sm">{r.applicantName}</p>
          <p className="text-[11px] text-neutral-400">{r.applicantEmployeeId}</p>
        </div>
      </div>
    )},
    { header: 'Type', render: (r) => <span className="font-medium">{r.leaveType}</span> },
    { header: 'From', render: (r) => fmtDate(r.startDate) },
    { header: 'To', render: (r) => fmtDate(r.endDate) },
    { header: 'Days', accessor: 'totalDays' },
    { header: 'Status', render: (r) => <Badge status={r.status} size="sm" /> },
    { header: 'Applied', render: (r) => fmtDate(r.appliedAt) },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-neutral-800">Team Leaves</h1>
        <p className="text-neutral-500 mt-1">View all leave applications from your team members</p>
      </div>
      {error && <div className="mb-6 px-4 py-3 rounded-xl bg-danger-50 border border-danger-200/50 text-danger-700 text-sm">{error}</div>}

      <div className="flex flex-wrap gap-2 mb-6">
        {statuses.map(s => (
          <button key={s} id={`team-filter-${s.toLowerCase()}`} onClick={() => { setStatusFilter(s); setPage(0); }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
              statusFilter === s ? 'bg-primary-500 text-white shadow-sm shadow-primary-500/25' : 'bg-white text-neutral-600 ring-1 ring-neutral-200 hover:bg-neutral-50'
            }`}>{s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}</button>
        ))}
      </div>

      <Table columns={columns} data={leaves} loading={loading} emptyMessage="No team leaves found"
        pagination={{ page, totalPages }} onPageChange={setPage} />
    </div>
  );
};

export default TeamLeaves;
