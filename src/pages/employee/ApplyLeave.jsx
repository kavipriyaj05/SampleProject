import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/shared/Button';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

const ApplyLeave = () => {
  const navigate = useNavigate();
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [formData, setFormData] = useState({ leaveTypeId: '', startDate: '', endDate: '', reason: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => { fetchLeaveTypes(); }, []);

  const fetchLeaveTypes = async () => {
    try {
      const { default: api } = await import('../../api/leaveAPI');
      const res = await api.getLeaveTypes();
      if (res.data.success) {
        setLeaveTypes(res.data.data);
        if (res.data.data.length > 0) setFormData(p => ({ ...p, leaveTypeId: String(res.data.data[0].id) }));
      }
    } catch { setApiError('Failed to load leave types'); }
    finally { setPageLoading(false); }
  };

  const getTodayStr = () => new Date().toISOString().split('T')[0];

  const calcDays = () => {
    if (!formData.startDate || !formData.endDate) return 0;
    const s = new Date(formData.startDate), e = new Date(formData.endDate);
    return e < s ? 0 : Math.floor((e - s) / 86400000) + 1;
  };

  const validate = () => {
    const e = {};
    if (!formData.leaveTypeId) e.leaveTypeId = 'Required';
    if (!formData.startDate) e.startDate = 'Required';
    else if (formData.startDate < getTodayStr()) e.startDate = 'Must not be in the past';
    if (!formData.endDate) e.endDate = 'Required';
    else if (formData.endDate < formData.startDate) e.endDate = 'Must be after start';
    if (!formData.reason.trim()) e.reason = 'Required';
    else if (formData.reason.trim().length < 10) e.reason = 'At least 10 characters';
    return e;
  };

  const handleChange = (ev) => {
    const { name, value } = ev.target;
    setFormData(p => ({ ...p, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }));
    if (apiError) setApiError('');
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true); setApiError('');
    try {
      const { default: api } = await import('../../api/leaveAPI');
      const res = await api.applyLeave({ leaveTypeId: parseInt(formData.leaveTypeId), startDate: formData.startDate, endDate: formData.endDate, reason: formData.reason });
      if (res.data.success) { setSuccess(true); setTimeout(() => navigate('/history'), 2000); }
      else setApiError(res.data.message || 'Failed');
    } catch (err) { setApiError(err.response?.data?.message || 'Failed to apply leave.'); }
    finally { setLoading(false); }
  };

  if (pageLoading) return <div className="flex items-center justify-center min-h-[60vh]"><LoadingSpinner size="lg" text="Loading..." /></div>;

  if (success) return (
    <div className="flex items-center justify-center min-h-[60vh] animate-scale-in">
      <div className="text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-success-50 flex items-center justify-center">
          <svg className="w-10 h-10 text-success-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        </div>
        <h2 className="text-2xl font-bold text-neutral-800 mb-2">Leave Applied!</h2>
        <p className="text-neutral-500">Redirecting to leave history...</p>
      </div>
    </div>
  );

  const totalDays = calcDays();
  const inputCls = (field) => `w-full px-4 py-2.5 rounded-xl border bg-white text-sm text-neutral-800 placeholder:text-neutral-400 transition-all duration-200 outline-none focus:ring-2 focus:ring-offset-1 ${errors[field] ? 'border-danger-300 focus:ring-danger-500/30' : 'border-neutral-200 focus:border-primary-400 focus:ring-primary-500/20'}`;

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-neutral-800">Apply for Leave</h1>
        <p className="text-neutral-500 mt-1">Fill in the details below to submit your leave application</p>
      </div>
      {apiError && <div className="mb-6 px-4 py-3 rounded-xl bg-danger-50 border border-danger-200/50 text-danger-700 text-sm font-medium animate-fade-in">{apiError}</div>}
      <div className="bg-white rounded-2xl border border-neutral-200/60 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-100 bg-gradient-to-r from-primary-50/50 to-transparent">
          <h2 className="text-lg font-semibold text-neutral-800">Leave Application Form</h2>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label htmlFor="apply-leave-type" className="block text-sm font-medium text-neutral-700 mb-1.5">Leave Type</label>
            <select id="apply-leave-type" name="leaveTypeId" value={formData.leaveTypeId} onChange={handleChange} className={`${inputCls('leaveTypeId')} cursor-pointer`}>
              {leaveTypes.map(lt => <option key={lt.id} value={lt.id}>{lt.name} ({lt.maxDaysPerYear} days/yr)</option>)}
            </select>
            {errors.leaveTypeId && <p className="mt-1 text-xs text-danger-600">{errors.leaveTypeId}</p>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="apply-start-date" className="block text-sm font-medium text-neutral-700 mb-1.5">Start Date</label>
              <input id="apply-start-date" name="startDate" type="date" value={formData.startDate} min={getTodayStr()} onChange={handleChange} className={inputCls('startDate')} />
              {errors.startDate && <p className="mt-1 text-xs text-danger-600">{errors.startDate}</p>}
            </div>
            <div>
              <label htmlFor="apply-end-date" className="block text-sm font-medium text-neutral-700 mb-1.5">End Date</label>
              <input id="apply-end-date" name="endDate" type="date" value={formData.endDate} min={formData.startDate || getTodayStr()} onChange={handleChange} className={inputCls('endDate')} />
              {errors.endDate && <p className="mt-1 text-xs text-danger-600">{errors.endDate}</p>}
            </div>
          </div>
          {totalDays > 0 && <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-primary-50 border border-primary-100 animate-fade-in"><p className="text-sm font-medium text-primary-700">Total: <span className="font-bold">{totalDays}</span> {totalDays === 1 ? 'day' : 'days'}</p></div>}
          <div>
            <label htmlFor="apply-reason" className="block text-sm font-medium text-neutral-700 mb-1.5">Reason</label>
            <textarea id="apply-reason" name="reason" rows={4} value={formData.reason} onChange={handleChange} placeholder="Describe the reason..." className={`${inputCls('reason')} resize-none`} />
            {errors.reason && <p className="mt-1 text-xs text-danger-600">{errors.reason}</p>}
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button id="apply-cancel-btn" variant="ghost" onClick={() => navigate('/dashboard')}>Cancel</Button>
            <Button id="apply-submit-btn" type="submit" loading={loading}>Submit Application</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApplyLeave;
