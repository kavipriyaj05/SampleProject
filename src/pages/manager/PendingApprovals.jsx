import { useState, useEffect } from 'react';
import Badge from '../../components/shared/Badge';
import Button from '../../components/shared/Button';
import Modal from '../../components/shared/Modal';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Pagination from '../../components/shared/Pagination';

const PendingApprovals = () => {
  const [leaves, setLeaves] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionModal, setActionModal] = useState({ open: false, type: '', leaveId: null });
  const [remarks, setRemarks] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => { fetchPending(); }, [page]);

  const fetchPending = async () => {
    setLoading(true); setError('');
    try {
      const { default: api } = await import('../../api/managerAPI');
      const res = await api.getPendingLeaves(page, 10);
      if (res.data.success) {
        const d = res.data.data;
        setLeaves(d.content || []);
        setTotalPages(d.totalPages || 0);
      }
    } catch { setError('Failed to load pending leaves'); }
    finally { setLoading(false); }
  };

  const handleAction = async () => {
    if (actionModal.type === 'reject' && !remarks.trim()) {
      setError('Remarks are required when rejecting');
      return;
    }
    setActionLoading(true); setError('');
    try {
      const { default: api } = await import('../../api/managerAPI');
      const res = actionModal.type === 'approve'
        ? await api.approveLeave(actionModal.leaveId, remarks)
        : await api.rejectLeave(actionModal.leaveId, remarks);
      if (res.data.success) {
        setActionModal({ open: false, type: '', leaveId: null });
        setRemarks('');
        fetchPending();
      } else setError(res.data.message || 'Action failed');
    } catch (err) { setError(err.response?.data?.message || 'Action failed'); }
    finally { setActionLoading(false); }
  };

  const openModal = (type, id) => { setActionModal({ open: true, type, leaveId: id }); setRemarks(''); setError(''); };
  const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '';

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><LoadingSpinner size="lg" text="Loading pending approvals..." /></div>;

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-neutral-800">Pending Approvals</h1>
        <p className="text-neutral-500 mt-1">Review and approve or reject team leave requests</p>
      </div>
      {error && <div className="mb-6 px-4 py-3 rounded-xl bg-danger-50 border border-danger-200/50 text-danger-700 text-sm">{error}</div>}

      {leaves.length === 0 ? (
        <div className="bg-white rounded-2xl border border-neutral-200/60 shadow-sm flex flex-col items-center py-16 text-neutral-400">
          <svg className="w-16 h-16 mb-4 text-neutral-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          <p className="text-lg font-medium">No pending approvals</p>
          <p className="text-sm mt-1">All caught up! 🎉</p>
        </div>
      ) : (
        <div className="space-y-4">
          {leaves.map((leave) => (
            <div key={leave.id} className="bg-white rounded-2xl border border-neutral-200/60 shadow-sm p-5 hover:shadow-md transition-shadow animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm">
                      {leave.applicantName?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </div>
                    <div>
                      <p className="font-semibold text-neutral-800">{leave.applicantName}</p>
                      <p className="text-xs text-neutral-400">{leave.applicantEmployeeId}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
                    <div><p className="text-[10px] uppercase text-neutral-400 font-semibold">Type</p><p className="text-sm font-medium text-neutral-700">{leave.leaveType}</p></div>
                    <div><p className="text-[10px] uppercase text-neutral-400 font-semibold">From</p><p className="text-sm font-medium text-neutral-700">{fmtDate(leave.startDate)}</p></div>
                    <div><p className="text-[10px] uppercase text-neutral-400 font-semibold">To</p><p className="text-sm font-medium text-neutral-700">{fmtDate(leave.endDate)}</p></div>
                    <div><p className="text-[10px] uppercase text-neutral-400 font-semibold">Days</p><p className="text-sm font-medium text-neutral-700">{leave.totalDays}</p></div>
                  </div>
                  {leave.reason && <p className="mt-3 text-sm text-neutral-500 bg-neutral-50 rounded-lg px-3 py-2"><span className="font-medium text-neutral-600">Reason:</span> {leave.reason}</p>}
                </div>
                <div className="flex items-center gap-2 sm:flex-col">
                  <Button id={`approve-${leave.id}`} variant="success" size="sm" onClick={() => openModal('approve', leave.id)}>Approve</Button>
                  <Button id={`reject-${leave.id}`} variant="danger" size="sm" onClick={() => openModal('reject', leave.id)}>Reject</Button>
                </div>
              </div>
            </div>
          ))}

          {totalPages > 1 && (
            <div className="mt-4"><Pagination page={page} totalPages={totalPages} onPageChange={setPage} /></div>
          )}
        </div>
      )}

      {/* Action Modal */}
      <Modal isOpen={actionModal.open} onClose={() => setActionModal({ open: false, type: '', leaveId: null })}
        title={actionModal.type === 'approve' ? 'Approve Leave' : 'Reject Leave'}
        footer={<>
          <Button variant="secondary" onClick={() => setActionModal({ open: false, type: '', leaveId: null })}>Cancel</Button>
          <Button id="confirm-action-btn" variant={actionModal.type === 'approve' ? 'success' : 'danger'} loading={actionLoading} onClick={handleAction}>
            {actionModal.type === 'approve' ? 'Approve' : 'Reject'}
          </Button>
        </>}>
        <div className="space-y-4">
          <p className="text-neutral-600">
            {actionModal.type === 'approve' ? 'Are you sure you want to approve this leave request?' : 'Please provide a reason for rejecting this leave request.'}
          </p>
          <div>
            <label htmlFor="action-remarks" className="block text-sm font-medium text-neutral-700 mb-1.5">
              Remarks {actionModal.type === 'reject' && <span className="text-danger-500">*</span>}
            </label>
            <textarea id="action-remarks" rows={3} value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Add remarks..."
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm text-neutral-800 placeholder:text-neutral-400 outline-none focus:ring-2 focus:ring-offset-1 focus:border-primary-400 focus:ring-primary-500/20 resize-none" />
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default PendingApprovals;
