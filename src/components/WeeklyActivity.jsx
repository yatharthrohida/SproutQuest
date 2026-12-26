import { CalendarDays, Sprout } from 'lucide-react';

const EMPTY_WEEK = [
  { day: 'Mon', completed: 0, total: 0, isToday: false },
  { day: 'Tue', completed: 0, total: 0, isToday: false },
  { day: 'Wed', completed: 0, total: 0, isToday: false },
  { day: 'Thu', completed: 0, total: 0, isToday: false },
  { day: 'Fri', completed: 0, total: 0, isToday: false },
  { day: 'Sat', completed: 0, total: 0, isToday: false },
  { day: 'Sun', completed: 0, total: 0, isToday: false },
];

export default function WeeklyActivity({ weeklyActivity = EMPTY_WEEK }) {
  const days = Array.isArray(weeklyActivity) && weeklyActivity.length === 7 ? weeklyActivity : EMPTY_WEEK;
  const totalCompleted = days.reduce((sum, day) => sum + day.completed, 0);
  const totalPossible = days.reduce((sum, day) => sum + day.total, 0);
  const weeklyPercent = totalPossible > 0 ? Math.min(100, Math.round((totalCompleted / totalPossible) * 100)) : 0;

  return (
    <section aria-label="Weekly Activity" className="relative overflow-hidden rounded-[25px] border border-[#CBD5C0] bg-[linear-gradient(135deg,#FBF4E8_0%,#F1E5D3_100%)] p-4 shadow-[0_12px_32px_-24px_rgba(68,43,33,.4)] sm:p-5">
      <svg viewBox="0 0 260 90" className="pointer-events-none absolute -right-2 -top-2 w-52 opacity-20" aria-hidden="true"><path d="M260 0C210 25 238 50 188 62S128 40 98 82" fill="none" stroke="#647C54" strokeWidth="4"/><path d="M221 28q-27-25-34-4q14 18 34 4M176 58q-24-19-31-1q13 15 31 1M122 67q-22-20-30-2q14 15 30 2" fill="#7F9368"/></svg>
      <div className="relative z-10 mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D8C6A9] bg-[#E8DDC9] text-[#365B43]"><CalendarDays className="h-4 w-4"/></div>
          <div><h2 className="font-display text-base font-semibold leading-tight text-[#183D30] sm:text-lg">A week of tending</h2><p className="text-xs font-medium text-[#687665]">Every little effort takes root</p></div>
        </div>
        <div className="text-right"><span className="font-display text-lg font-bold text-[#183D30] sm:text-xl">{weeklyPercent}%</span><span className="block text-[11px] font-medium text-[#687665]">This week</span></div>
      </div>
      <div className="relative z-10 grid grid-cols-7 gap-1.5 sm:gap-3">
        {days.map((entry) => {
          const ratio = entry.total > 0 ? Math.min(1, entry.completed / entry.total) : 0;
          const height = entry.completed === 0 ? 12 : Math.max(18, Math.round(ratio * 62));
          const isFull = entry.completed >= entry.total && entry.total > 0;
          return <div key={entry.day} className={`flex min-w-0 flex-col items-center rounded-2xl border px-1 pb-2 pt-2 transition-colors ${entry.isToday ? 'border-[#D8B66A] bg-[#F5EEDB]' : 'border-[#D9E2D1]/70 bg-[#FBFAF2]/60'}`}>
            <div className="relative flex h-[76px] w-full items-end justify-center">
              <div className="absolute bottom-1 h-2.5 w-9 rounded-[50%] bg-[#A17A5A] shadow-[inset_0_2px_2px_rgba(255,255,255,.25)]"/>
              <div className="absolute bottom-2 w-[3px] rounded-full bg-[#365B43] transition-all" style={{height:`${height}%`}}/>
              {entry.completed > 0 && <svg viewBox="0 0 42 76" className="absolute bottom-2 h-[76px] w-full overflow-visible" aria-hidden="true">
                <path d={`M21 68Q${entry.completed%2?8:34} 46 21 ${76-height}`} stroke="#365B43" strokeWidth="2.5" fill="none"/>
                <path d={`M21 ${48-height/3}Q5 ${36-height/3} 5 ${48-height/3}Q12 ${60-height/3} 21 ${48-height/3}Z`} fill={isFull?'#718B63':'#B8C49A'}/>
                <path d={`M21 ${62-height/2}Q36 ${50-height/2} 37 ${62-height/2}Q29 ${72-height/2} 21 ${62-height/2}Z`} fill="#6F895F"/>
                {isFull && <circle cx="21" cy={Math.max(8,76-height)} r="5" fill="#D8B66A" stroke="#F8E8D8" strokeWidth="1.5"/>}
              </svg>}
              {entry.completed === 0 && <div className="absolute bottom-3 h-2 w-2 rounded-full bg-[#C5B49A]"/>}
            </div>
            <span className={`mt-1 text-[11px] font-bold ${entry.isToday?'text-[#254B38]':'text-[#687665]'}`}>{entry.day}</span>
            <span className="mt-0.5 text-[9px] font-medium text-[#687665]">{entry.completed}/{entry.total}</span>
          </div>;
        })}
      </div>
      <p className="relative z-10 mt-3 flex items-center gap-1.5 text-[10px] font-medium text-[#687665]"><Sprout size={12}/> {totalCompleted} completed habits this week</p>
    </section>
  );
}
