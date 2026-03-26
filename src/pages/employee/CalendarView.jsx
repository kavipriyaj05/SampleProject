import { useState, useEffect } from 'react';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

const CalendarView = () => {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchLeaves(); }, [month, year]);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const { default: api } = await import('../../api/leaveAPI');
      const res = await api.getMyLeaves(0, 100, 'APPROVED');
      if (res.data.success) setLeaves(res.data.data.content || []);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  const getDaysInMonth = (m, y) => new Date(y, m + 1, 0).getDate();
  const getFirstDay = (m, y) => new Date(y, m, 1).getDay();

  const isLeaveDay = (day) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return leaves.some(l => dateStr >= l.startDate && dateStr <= l.endDate);
  };

  const getLeaveType = (day) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const leave = leaves.find(l => dateStr >= l.startDate && dateStr <= l.endDate);
    return leave?.leaveType || '';
  };

  const prevMonth = () => { if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1); };
  const nextMonth = () => { if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1); };

  const daysInMonth = getDaysInMonth(month, year);
  const firstDay = getFirstDay(month, year);
  const today = now.getDate();
  const isCurrentMonth = month === now.getMonth() && year === now.getFullYear();

  const typeColors = {
    SICK: 'bg-red-100 text-red-700 ring-red-200',
    CASUAL: 'bg-amber-100 text-amber-700 ring-amber-200',
    EARNED: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
  };

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><LoadingSpinner size="lg" text="Loading calendar..." /></div>;

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-neutral-800">My Calendar</h1>
        <p className="text-neutral-500 mt-1">View your approved leaves on the calendar</p>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200/60 shadow-sm overflow-hidden">
        {/* Month nav */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100">
          <button id="cal-prev-month" onClick={prevMonth} className="p-2 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer">
            <svg className="w-5 h-5 text-neutral-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <h2 className="text-lg font-bold text-neutral-800">{MONTHS[month]} {year}</h2>
          <button id="cal-next-month" onClick={nextMonth} className="p-2 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer">
            <svg className="w-5 h-5 text-neutral-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-neutral-100">
          {DAYS.map(d => <div key={d} className="py-3 text-center text-xs font-semibold text-neutral-400 uppercase">{d}</div>)}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7">
          {Array.from({ length: firstDay }, (_, i) => <div key={`e${i}`} className="h-20 border-b border-r border-neutral-50" />)}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1;
            const hasLeave = isLeaveDay(day);
            const leaveType = hasLeave ? getLeaveType(day) : '';
            const isToday = isCurrentMonth && day === today;
            return (
              <div key={day} className={`h-20 p-1.5 border-b border-r border-neutral-50 transition-colors ${hasLeave ? 'bg-primary-50/40' : 'hover:bg-neutral-50'}`}>
                <div className="flex flex-col items-start h-full">
                  <span className={`w-7 h-7 flex items-center justify-center rounded-lg text-sm font-medium ${isToday ? 'bg-primary-500 text-white shadow-sm' : 'text-neutral-700'}`}>{day}</span>
                  {hasLeave && (
                    <span className={`mt-1 px-1.5 py-0.5 rounded text-[10px] font-semibold ring-1 ${typeColors[leaveType] || 'bg-primary-100 text-primary-700 ring-primary-200'}`}>{leaveType}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mt-4">
        {Object.entries(typeColors).map(([type, cls]) => (
          <div key={type} className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded ${cls.split(' ')[0]}`} />
            <span className="text-xs font-medium text-neutral-500">{type}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CalendarView;
