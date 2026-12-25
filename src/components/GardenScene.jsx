import { useState } from 'react';
import { Droplets, Flower2, Leaf, Sparkles, Undo2 } from 'lucide-react';

const SPECIES = [
  { name: 'Dawnbell', petals: 6, petal: '#D99BA8', center: '#D4AD65', leaf: '#7E9270' },
  { name: 'Velvet Poppy', petals: 5, petal: '#9D526C', center: '#E4C27D', leaf: '#758768' },
  { name: 'Moon Lily', petals: 8, petal: '#F2E8D9', center: '#C99C55', leaf: '#71886D' },
  { name: 'Ember Tulip', petals: 6, petal: '#C77A68', center: '#6E3047', leaf: '#80916F' },
  { name: 'Starflower', petals: 10, petal: '#E6C0C9', center: '#B77B49', leaf: '#71866B' },
  { name: 'Honey Aster', petals: 12, petal: '#E0B96D', center: '#744050', leaf: '#89916F' },
  { name: 'Cloud Orchid', petals: 5, petal: '#B8A6CB', center: '#E5C47D', leaf: '#6E887B' },
  { name: 'Wild Rose', petals: 7, petal: '#C9798E', center: '#D5B16E', leaf: '#758D70' },
  { name: 'Fernbell', petals: 6, petal: '#A9B88D', center: '#D7B36D', leaf: '#607B63' },
  { name: 'Copper Bloom', petals: 8, petal: '#C88761', center: '#70404C', leaf: '#84916F' },
  { name: 'Frost Peony', petals: 12, petal: '#D9D3E7', center: '#C89B5C', leaf: '#758A7A' },
  { name: 'Roselight', petals: 9, petal: '#E5A5B2', center: '#9C654B', leaf: '#84916F' },
];

function FlowerArt({ species, stage }) {
  const petals = Array.from({ length: species.petals }, (_, index) => index);
  return (
    <svg viewBox="0 0 100 116" className="h-28 w-24 drop-shadow-sm" role="img" aria-label={`${species.name}, growth stage ${stage + 1}`}>
      <ellipse cx="50" cy="103" rx="27" ry="7" fill="#344D3A" opacity=".14" />
      <path d="M50 100C50 82 49 66 50 48" stroke={species.leaf} strokeWidth="4" strokeLinecap="round" fill="none" />
      {stage >= 1 && <>
        <path d="M49 83C34 68 24 76 31 88C37 94 44 89 49 83Z" fill={species.leaf} />
        <path d="M51 72C65 57 77 64 70 77C64 84 57 79 51 72Z" fill={species.leaf} />
      </>}
      {stage === 0 && <g><ellipse cx="50" cy="94" rx="10" ry="7" fill="#98724E" /><path d="M45 91Q50 86 55 91" stroke="#D5B16E" strokeWidth="2" fill="none" /></g>}
      {stage === 1 && <g><path d="M50 51C38 46 34 34 43 34C49 35 51 42 50 51Z" fill={species.leaf} /><path d="M50 48C62 36 71 40 66 49C62 54 55 53 50 48Z" fill={species.leaf} /></g>}
      {stage === 2 && <g><path d="M50 52C39 44 41 29 50 25C59 30 61 44 50 52Z" fill={species.petal} /><path d="M50 47V29" stroke="#F5E8D4" strokeWidth="1.5" opacity=".7" /></g>}
      {stage >= 3 && <g transform="translate(50 34)">
        {petals.map((petal) => <ellipse key={petal} cx="0" cy="-13" rx={species.petals > 9 ? 4 : 5.2} ry="13" fill={species.petal} stroke="#FFFFFF" strokeOpacity=".22" strokeWidth="1" transform={`rotate(${petal * 360 / species.petals} 0 0)`} />)}
        <circle r="7.5" fill={species.center} />
        <circle cx="-2" cy="-2" r="2" fill="#FFF4D7" opacity=".75" />
        {stage >= 4 && <circle r="21" fill="none" stroke={species.petal} strokeOpacity=".3" strokeDasharray="2 5" />}
      </g>}
      {stage >= 2 && <path d="M50 99C50 88 54 82 62 78" stroke={species.leaf} strokeWidth="2" fill="none" opacity=".65" />}
    </svg>
  );
}

export default function GardenScene({ habits = [], growthPoints = 0, statusMessage = '', rewards = [], allCompleted = false, onToggleHabit, busyHabitId = null }) {
  const [selectedId, setSelectedId] = useState(null);
  const selectedIndex = habits.findIndex((habit) => habit.id === selectedId);
  const selected = selectedIndex >= 0 ? habits[selectedIndex] : habits[0];
  const index = selected ? habits.findIndex((habit) => habit.id === selected.id) : 0;
  const species = SPECIES[index % SPECIES.length];
  const stage = Math.min(4, Math.max(0, Number(selected?.completionCount) || 0));
  const busy = selected && busyHabitId === selected.id;

  return (
    <section className="overflow-hidden rounded-[30px] border border-[var(--sq-border)] bg-[var(--sq-cream)] shadow-[var(--sq-shadow-card)]">
      <div className="relative overflow-hidden bg-[linear-gradient(180deg,#E8F0E9_0%,#F5EBDD_72%,#E4D6C5_100%)] px-4 pb-7 pt-5 sm:px-7 sm:pt-7">
        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-[#F9E7B8]/55 blur-3xl" />
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold tracking-[.22em] text-[#64775F]">THE FLOATING GROVE</p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[#344B3A] sm:text-3xl">A world in bloom</h2>
            <p className="mt-1 max-w-xl text-xs leading-5 text-[#647365] sm:text-sm">{allCompleted ? 'Every promise kept today has brought the grove into bloom.' : statusMessage || 'Every return makes this place a little more alive.'}</p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-white/70 bg-white/65 px-3 py-2 text-xs font-bold text-[#475D48] shadow-sm backdrop-blur">
            <Sparkles size={15} className="text-[#B88B4D]" /> {growthPoints.toLocaleString()} growth
          </div>
        </div>
        <div className="relative mx-auto mt-5 max-w-4xl pb-1">
          {rewards.length > 0 && <div className="pointer-events-none absolute inset-0 z-20">{rewards.map((reward) => <span key={reward.id} className="absolute animate-bounce rounded-full bg-[#F7E4A9] px-3 py-1 text-xs font-extrabold text-[#533D2C] shadow-lg" style={{ left: `${reward.x}%`, top: `${reward.y}%` }}>+{reward.amount} growth</span>)}</div>}
          <div className="pointer-events-none absolute inset-x-[4%] bottom-2 top-12 rounded-[48%] bg-[#71876A] shadow-[0_22px_0_#9C6E53,0_34px_30px_rgba(52,51,39,.2)]" />
          <div className="pointer-events-none absolute inset-x-[7%] bottom-5 top-10 rounded-[48%] border-[8px] border-[#A6B08B]/70" />
          <div className="pointer-events-none absolute left-[12%] top-6 h-10 w-28 rounded-full bg-white/65 blur-[1px]" />
          <div className="pointer-events-none absolute right-[12%] top-10 h-8 w-24 rounded-full bg-white/55 blur-[1px]" />
          <div className="relative z-10 grid grid-cols-2 gap-2 px-3 pb-5 pt-9 sm:grid-cols-3 sm:gap-4 sm:px-10 sm:pb-8">
            {habits.map((habit, habitIndex) => {
              const plant = SPECIES[habitIndex % SPECIES.length];
              const plantStage = Math.min(4, Math.max(0, Number(habit.completionCount) || 0));
              const active = selected?.id === habit.id;
              return (
                <button key={habit.id} type="button" onClick={() => setSelectedId(habit.id)} aria-pressed={active} className={`group flex min-w-0 flex-col items-center rounded-[22px] border px-2 pb-3 pt-2 text-center transition duration-200 hover:-translate-y-1 hover:bg-white/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88B4D] ${active ? 'border-[#F3D99D] bg-white/55 shadow-[0_8px_24px_rgba(44,61,43,.16)]' : 'border-white/25 bg-white/10'}`}>
                  <div className="relative">
                    <FlowerArt species={plant} stage={plantStage} />
                    {habit.completed && <span className="absolute right-0 top-3 grid h-6 w-6 place-items-center rounded-full border border-white bg-[#E6D6A8] text-[#526A4E] shadow-sm"><Droplets size={13} /></span>}
                  </div>
                  <span className="max-w-full truncate text-xs font-bold text-[#263D2D] sm:text-sm">{habit.title}</span>
                  <span className="mt-0.5 text-[10px] font-medium text-[#526B54]">{plant.name} · {['Seed','Sprout','Leafing','Bud','Bloom'][plantStage]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      {selected && (
        <div className="grid gap-4 border-t border-[var(--sq-border)] bg-[var(--sq-cream)] p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:px-7 sm:py-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[var(--sq-sage-soft)] text-[var(--sq-sage)]"><Flower2 size={20} /></div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold tracking-[.16em] text-[var(--sq-text-muted)]">YOUR PLANT · {species.name.toUpperCase()}</p>
              <h3 className="truncate font-display text-xl font-semibold text-[var(--sq-burgundy)]">{selected.title}</h3>
              <p className="text-xs text-[var(--sq-text-muted)]">{selected.target} · {selected.completionCount || 0} recorded waterings · {selected.completed ? 'Watered today' : 'Waiting for today’s care'}</p>
            </div>
          </div>
          {onToggleHabit ? <button type="button" disabled={busy} onClick={() => onToggleHabit(selected.id)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--sq-burgundy)] px-5 py-3 text-sm font-bold text-[var(--sq-ivory)] transition hover:bg-[var(--sq-dark-wine)] disabled:cursor-wait disabled:opacity-55">
            {selected.completed ? <Undo2 size={16} /> : <Droplets size={16} />}
            {busy ? 'Tending…' : selected.completed ? 'Undo today’s watering' : 'Water with today’s habit'}
          </button> : <p className="text-xs font-medium text-[var(--sq-text-muted)]">Your first day in the grove is just ahead.</p>}
        </div>
      )}
      {!selected && <div className="border-t border-[var(--sq-border)] px-6 py-8 text-center text-sm text-[var(--sq-text-muted)]"><Leaf className="mx-auto mb-2" />Your first seed is waiting to be planted.</div>}
    </section>
  );
}
