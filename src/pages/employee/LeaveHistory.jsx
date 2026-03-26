import { useState, useEffect } from 'react';
import Badge from '../../components/shared/Badge';
import Button from '../../components/shared/Button';
import Table from '../../components/shared/Table';
import Modal from '../../components/shared/Modal';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

const LeaveHistory = () => {
  const [leaves, setLeaves] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [cancelId, setCancelId] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { fetchLeaves(); }, [page, statusFilter]);

  const fetchLeaves = async () => {
    setLoading(true); setError('');
    try {
      const { default: api } = await import('../../api/leaveAPI');
      const res = await api.getMyLeaves(page, 10, statusFilter);
      if (res.data.success) {
        const d = res.data.data;
        setLeaves(d.content || []);
        setTotalPages(d.totalPages || 0);
      }
    } catch { setError('Failed to load leave history'); }
    finally { setLoading(false); }
  };

  const handleCancel = async () => {
    if (!cancelId) return;
    setCancelling(true);
    try {
      const { default: api } = await import('../../api/leaveAPI');
      const res = await api.cancelLeave(cancelId);
      if (res.data.success) { setCancelId(null); fetchLeaves(); }
      else setError(res.data.message || 'Failed to cancel');
    } catch (err) { setError(err.response?.data?.message || 'Failed to cancel leave'); }
    finally { setCancelling(false); }
  };

  const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '';

  const statuses = ['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'];

  const columns = [
    { header: 'Type', render: (r) => <span className="font-medium text-neutral-800">{r.leaveType}</span> },
    { header: 'From', render: (r) => fmtDate(r.startDate) },
    { header: 'To', render: (r) => fmtDate(r.endDate) },
    { header: 'Days', accessor: 'totalDays' },
    { header: 'Status', render: (r) => <Badge status={r.status} size="sm" /> },
    { header: 'Applied', render: (r) => fmtDate(r.appliedAt) },
    {
      header: 'Action',
      render: (r) => r.status === 'PENDING' ? (
        <Button id={`cancel-leave-${r.id}`} variant="danger" size="sm" onClick={() => setCancelId(r.id)}>Cancel</Button>
      ) : <span className="text-neutral-400 text-xs">—</span>,
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-neutral-800">Leave History</h1>
        <p className="text-neutral-500 mt-1">View and manage all your leave applications</p>
      </div>
      {error && <div className="mb-6 px-4 py-3 rounded-xl bg-danger-50 border border-danger-200/50 text-danger-700 text-sm font-medium">{error}</div>}

      {/* Status Filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        {statuses.map(s => (
          <button key={s} id={`filter-${s.toLowerCase()}`} onClick={() => { setStatusFilter(s); setPage(0); }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
              statusFilter === s ? 'bg-primary-500 text-white shadow-sm shadow-primary-500/25' : 'bg-white text-neutral-600 ring-1 ring-neutral-200 hover:bg-neutral-50'
            }`}>{s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}</button>
        ))}
      </div>

      <Table columns={columns} data={leaves} loading={loading} emptyMessage="No leave applications found"
        pagination={{ page, totalPages }} onPageChange={setPage} />

      {/* Cancel Modal */}
      <Modal isOpen={!!cancelId} onClose={() => setCancelId(null)} title="Cancel Leave Application"
        footer={<>
          <Button variant="secondary" onClick={() => setCancelId(null)}>No, Keep</Button>
          <Button id="confirm-cancel-btn" variant="danger" loading={cancelling} onClick={handleCancel}>Yes, Cancel Leave</Button>
        </>}>
        <p className="text-neutral-600">Are you sure you want to cancel this leave application? This action cannot be undone.</p>
      </Modal>
    </div>
  );
};

export default LeaveHistory;
