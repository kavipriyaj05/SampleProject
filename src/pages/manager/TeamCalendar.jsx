import { useState, useEffect } from 'react';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

const TeamCalendar = () => {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchCalendar(); }, [month, year]);

  const fetchCalendar = async () => {
    setLoading(true);
    try {
      const { default: api } = await import('../../api/managerAPI');
      const res = await api.getTeamCalendar(month, year);
      if (res.data.success) setEvents(res.data.data || []);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDay = new Date(year, month - 1, 1).getDay();
  const isToday = (day) => {
    const t = new Date();
    return day === t.getDate() && month - 1 === t.getMonth() && year === t.getFullYear();
  };

  const getEventsForDay = (day) => {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.filter(e => dateStr >= e.startDate && dateStr <= e.endDate);
  };

  const prevMonth = () => { if (month === 1) { setMonth(12); setYear(y => y - 1); } else setMonth(m => m - 1); };
  const nextMonth = () => { if (month === 12) { setMonth(1); setYear(y => y + 1); } else setMonth(m => m + 1); };

  const statusColors = {
    APPROVED: 'bg-success-500',
    PENDING: 'bg-warning-500',
  };

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><LoadingSpinner size="lg" text="Loading calendar..." /></div>;

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-neutral-800">Team Calendar</h1>
        <p className="text-neutral-500 mt-1">View your team&apos;s leave schedule at a glance</p>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200/60 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100">
          <button id="tcal-prev" onClick={prevMonth} className="p-2 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer">
            <svg className="w-5 h-5 text-neutral-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <h2 className="text-lg font-bold text-neutral-800">{MONTHS[month - 1]} {year}</h2>
          <button id="tcal-next" onClick={nextMonth} className="p-2 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer">
            <svg className="w-5 h-5 text-neutral-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>

        <div className="grid grid-cols-7 border-b border-neutral-100">
          {DAYS.map(d => <div key={d} className="py-3 text-center text-xs font-semibold text-neutral-400 uppercase">{d}</div>)}
        </div>

        <div className="grid grid-cols-7">
          {Array.from({ length: firstDay }, (_, i) => <div key={`e${i}`} className="min-h-[80px] border-b border-r border-neutral-50" />)}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1;
            const dayEvents = getEventsForDay(day);
            return (
              <div key={day} className={`min-h-[80px] p-1.5 border-b border-r border-neutral-50 ${dayEvents.length > 0 ? 'bg-primary-50/30' : 'hover:bg-neutral-50'} transition-colors`}>
                <span className={`inline-flex w-7 h-7 items-center justify-center rounded-lg text-sm font-medium ${isToday(day) ? 'bg-primary-500 text-white' : 'text-neutral-700'}`}>{day}</span>
                <div className="mt-1 space-y-0.5">
                  {dayEvents.slice(0, 2).map((ev, ei) => (
                    <div key={ei} className="flex items-center gap-1 px-1 py-0.5 rounded text-[9px] font-medium bg-white/80 truncate">
                      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${statusColors[ev.status] || 'bg-neutral-400'}`} />
                      <span className="truncate text-neutral-600">{ev.employeeName?.split(' ')[0]}</span>
                    </div>
                  ))}
                  {dayEvents.length > 2 && <p className="text-[9px] text-neutral-400 px-1">+{dayEvents.length - 2} more</p>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Events list */}
      {events.length > 0 && (
        <div className="mt-6 bg-white rounded-2xl border border-neutral-200/60 shadow-sm p-6">
          <h3 className="text-lg font-semibold text-neutral-800 mb-4">This Month&apos;s Schedule</h3>
          <div className="space-y-3">
            {events.map((ev, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-neutral-50">
                <div className={`w-2 h-8 rounded-full ${statusColors[ev.status] || 'bg-neutral-300'}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-neutral-800">{ev.employeeName}</p>
                  <p className="text-xs text-neutral-400">{ev.leaveType} · {ev.startDate} → {ev.endDate}</p>
                </div>
                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${ev.status === 'APPROVED' ? 'bg-success-50 text-success-700' : 'bg-warning-50 text-warning-700'}`}>
                  {ev.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamCalendar;
