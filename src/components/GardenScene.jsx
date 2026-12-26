import { useMemo, useState } from 'react';
import { Droplets, Flower2, Leaf, Sparkles, Undo2 } from 'lucide-react';

const SPECIES = [
  { name: 'Dawnbell', petals: 6, petal: '#D6B77A', center: '#D4AD65', leaf: '#718B63' },
  { name: 'Velvet Poppy', petals: 5, petal: '#9D7657', center: '#E4C27D', leaf: '#718B63' },
  { name: 'Moon Lily', petals: 8, petal: '#E9E8D8', center: '#C99C55', leaf: '#718B63' },
  { name: 'Ember Tulip', petals: 6, petal: '#A87555', center: '#6E3047', leaf: '#718B63' },
  { name: 'Starflower', petals: 10, petal: '#D8B66A', center: '#B77B49', leaf: '#71866B' },
  { name: 'Honey Aster', petals: 12, petal: '#D8B66A', center: '#744050', leaf: '#718B63' },
  { name: 'Cloud Orchid', petals: 5, petal: '#A9B98F', center: '#E5C47D', leaf: '#718B63' },
  { name: 'Wild Rose', petals: 7, petal: '#B88A67', center: '#D5B16E', leaf: '#758D70' },
  { name: 'Fernbell', petals: 6, petal: '#B8C49A', center: '#D7B36D', leaf: '#607B63' },
  { name: 'Copper Bloom', petals: 8, petal: '#A87555', center: '#70404C', leaf: '#718B63' },
  { name: 'Frost Peony', petals: 12, petal: '#E9E8D8', center: '#C89B5C', leaf: '#718B63' },
  { name: 'Roselight', petals: 9, petal: '#D8B66A', center: '#9C654B', leaf: '#718B63' },
];
const STAGES = ['Seedling', 'Sprout', 'Leafing', 'Budding', 'In bloom'];
const clampStage = (value) => Math.min(4, Math.max(0, Number(value) || 0));

function BotanicalFlower({ species, stage, x, y, selected, onSelect, title, habitId }) {
  const petals = Array.from({ length: species.petals }, (_, i) => i);
  const spread = Math.min(105, 18 + stage * 19);
  return (
    <g transform={`translate(${x} ${y})`} role="button" tabIndex={0} aria-label={`${title}, ${species.name}, ${STAGES[stage]}`} aria-pressed={selected} onClick={() => onSelect(habitId)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(habitId); } }} className="cursor-pointer">
      {selected && <ellipse cx="0" cy="5" rx="48" ry="18" fill="#F4D99E" opacity=".32" />}
      <path d={`M0 0 C-4 -${24 + stage * 6} -2 -${48 + stage * 7} 0 -${74 + stage * 8}`} stroke={species.leaf} strokeWidth="5" strokeLinecap="round" fill="none" />
      {stage >= 1 && <>
        <path d={`M-2 -22 Q-${spread} -${48 + stage * 3} -${spread + 10} -28 Q-${spread + 7} -12 -2 -22Z`} fill={species.leaf} stroke="#405A43" strokeOpacity=".3" strokeWidth="1.5"/>
        <path d={`M2 -35 Q${spread} -${65 + stage * 2} ${spread + 12} -43 Q${spread + 8} -27 2 -35Z`} fill={species.leaf} stroke="#405A43" strokeOpacity=".3" strokeWidth="1.5"/>
        <path d={`M-4 -23 Q-${spread} -35 -${spread + 4} -30 M3 -36 Q${spread} -52 ${spread + 5} -45`} fill="none" stroke="#D6D9B6" strokeOpacity=".7" strokeWidth="1.2"/>
      </>}
      {stage >= 2 && <>
        <path d={`M0 -16 Q-${spread + 22} -3 -${spread + 34} 4`} stroke={species.leaf} strokeWidth="2.5" fill="none" />
        <path d={`M0 -16 Q${spread + 18} -4 ${spread + 32} 3`} stroke={species.leaf} strokeWidth="2.5" fill="none" />
        <ellipse cx={-spread - 30} cy="3" rx="8" ry="3.5" transform={`rotate(18 ${-spread - 30} 3)`} fill={species.leaf}/>
        <ellipse cx={spread + 29} cy="2" rx="8" ry="3.5" transform={`rotate(-18 ${spread + 29} 2)`} fill={species.leaf}/>
      </>}
      {stage === 0 && <ellipse cy="-3" rx="8" ry="5" fill="#98724E" stroke="#D5B16E" strokeWidth="1.5"/>}
      {stage === 1 && <path d="M0 -78 Q-14 -91 0 -103 Q14 -91 0 -78Z" fill={species.petal} stroke="#F8E9D8" strokeWidth="1.5"/>}
      {stage === 2 && <g transform="translate(0 -83)"><path d="M0 10 C-16 0 -11 -15 0 -18 C11 -15 16 0 0 10Z" fill={species.petal}/><path d="M0 5V-13" stroke="#FFF4E3" strokeWidth="1.5"/></g>}
      {stage >= 3 && <g transform="translate(0 -86)">
        {petals.map((petal) => <ellipse key={petal} cx="0" cy="-12" rx={species.petals > 9 ? 4.2 : 5.5} ry="14" fill={species.petal} stroke="#FFF7ED" strokeOpacity=".55" strokeWidth="1.2" transform={`rotate(${petal * 360 / species.petals})`}/>)}
        <circle r="7.5" fill={species.center}/><circle cx="-2" cy="-2" r="2.2" fill="#FFF4D7" opacity=".85"/>
        {stage >= 4 && <circle r="23" fill="none" stroke={species.petal} strokeWidth="1.5" strokeDasharray="2 6" opacity=".8"/>}
      </g>}
      {selected && <circle cy="-88" r="36" fill="none" stroke="#D8B66A" strokeWidth="1.5" strokeDasharray="3 5" opacity=".9"/>}
      <ellipse cy="7" rx="19" ry="5" fill="#2F3B2D" opacity=".16"/>
    </g>
  );
}

function GardenBackdrop() {
  return <>
    <defs>
      <linearGradient id="sq-sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#DCE8D5"/><stop offset=".62" stopColor="#C9D9BE"/><stop offset="1" stopColor="#AFC49D"/></linearGradient>
      <linearGradient id="sq-earth" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#6F805A"/><stop offset=".35" stopColor="#536B4B"/><stop offset="1" stopColor="#344E3C"/></linearGradient>
      <linearGradient id="sq-moss" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#A6B58A"/><stop offset="1" stopColor="#496B4C"/></linearGradient>
      <pattern id="sq-grain" width="34" height="28" patternUnits="userSpaceOnUse"><circle cx="5" cy="7" r="1.5" fill="#E7CDA9" opacity=".28"/><circle cx="24" cy="17" r="1" fill="#2F382D" opacity=".22"/><path d="M13 23l4-2" stroke="#E7CDA9" strokeOpacity=".2" strokeWidth="1.2"/></pattern>
      <pattern id="sq-leaf-speckle" width="42" height="38" patternUnits="userSpaceOnUse"><path d="M7 26q5-12 11-4q-3 9-11 4M30 8q5-8 9-1q-3 7-9 1" fill="#D9D8AE" opacity=".22"/></pattern>
    </defs>
    <rect width="1000" height="470" fill="url(#sq-sky)"/>
    <circle cx="820" cy="72" r="58" fill="#E7C88F" opacity=".35"/><circle cx="820" cy="72" r="37" fill="#F8E6BF" opacity=".55"/>
    <path d="M0 180Q130 108 260 167T520 150T780 164T1000 130V300H0Z" fill="#B8C49A" opacity=".38"/>
    <path d="M0 222Q140 168 280 207T560 192T820 210T1000 180V325H0Z" fill="#718B63" opacity=".34"/>
    <path d="M0 265Q160 214 315 255T640 236T1000 250V470H0Z" fill="#607B58" opacity=".3"/>
    <path d="M0 316Q180 290 350 315T700 302T1000 320V470H0Z" fill="url(#sq-earth)"/>
    <path d="M0 316Q180 290 350 315T700 302T1000 320V470H0Z" fill="url(#sq-grain)"/>
    <path d="M0 315Q170 292 350 314T700 302T1000 319" fill="none" stroke="#9BAE7D" strokeWidth="10" opacity=".9"/>
    <path d="M0 326Q170 302 350 325T700 313T1000 330" fill="none" stroke="#C9D8B5" strokeWidth="2" opacity=".7"/>
    <path d="M0 386Q180 366 355 390T710 377T1000 391" fill="none" stroke="#8C9B70" strokeWidth="2" opacity=".42"/>
    <path d="M0 428Q180 405 355 430T710 418T1000 430" fill="none" stroke="#A7B58B" strokeWidth="1.5" opacity=".32"/>
    <path d="M0 316Q180 290 350 315T700 302T1000 320V470H0Z" fill="url(#sq-leaf-speckle)" opacity=".55"/>
    <path d="M0 316Q45 268 95 293T190 296M1000 315Q950 268 905 292T810 293" fill="none" stroke="#365B43" strokeWidth="14" strokeLinecap="round"/>
    <path d="M0 316Q45 268 95 293T190 296M1000 315Q950 268 905 292T810 293" fill="none" stroke="#B8C49A" strokeWidth="4" strokeLinecap="round"/>
    <g fill="#B8A47A" opacity=".9"><ellipse cx="92" cy="345" rx="17" ry="7" transform="rotate(-18 92 345)"/><ellipse cx="920" cy="360" rx="22" ry="8" transform="rotate(16 920 360)"/><ellipse cx="730" cy="337" rx="12" ry="5"/></g>
    <g fill="#E9E8D8" opacity=".65"><circle cx="92" cy="342" r="2"/><circle cx="920" cy="357" r="2"/><circle cx="730" cy="335" r="1.5"/></g>
  </>;
}

function DecorativeVines() {
  return <svg viewBox="0 0 1000 470" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
    <g fill="none" strokeLinecap="round">
      <path d="M0 10C40 40 16 84 62 104S104 148 75 180" stroke="#365B43" strokeWidth="7"/>
      <path d="M1000 0C955 42 987 80 936 111S898 153 928 187" stroke="#365B43" strokeWidth="7"/>
      <path d="M0 10C40 40 16 84 62 104S104 148 75 180" stroke="#B8C49A" strokeWidth="2.5"/>
      <path d="M1000 0C955 42 987 80 936 111S898 153 928 187" stroke="#B8C49A" strokeWidth="2.5"/>
    </g>
    <g fill="#718B63" stroke="#365B43" strokeWidth="1">
      <path d="M30 48q-27-28-26-3q12 18 26 3M49 85q28-28 31-4q-13 19-31 4M72 126q-30-22-29 2q16 17 29-2M970 45q27-28 26-3q-12 18-26 3M950 85q-28-28-31-4q13 19 31 4M928 126q30-22 29 2q-16 17-29-2"/>
    </g>
    <g fill="#D8B66A"><circle cx="34" cy="64" r="4"/><circle cx="966" cy="62" r="4"/></g>
  </svg>;
}

export default function GardenScene({ habits = [], growthPoints = 0, statusMessage = '', rewards = [], allCompleted = false, onToggleHabit, busyHabitId = null }) {
  const [selectedId, setSelectedId] = useState(null);
  const selectedIndex = habits.findIndex((habit) => habit.id === selectedId);
  const selected = selectedIndex >= 0 ? habits[selectedIndex] : habits[0];
  const species = selected ? SPECIES[habits.findIndex((habit) => habit.id === selected.id) % SPECIES.length] : SPECIES[0];
  const stage = clampStage(selected?.completionCount);
  const busy = selected && busyHabitId === selected.id;
  const positions = useMemo(() => habits.map((habit, index) => {
    const columns = Math.min(4, Math.max(1, habits.length));
    const row = Math.floor(index / columns);
    const col = index % columns;
    const count = Math.min(columns, habits.length - row * columns);
    const x = count === 1 ? 500 : 125 + col * (750 / (count - 1));
    return { habit, index, x, y: 295 - row * 52 };
  }), [habits]);

  return (
    <section className="overflow-hidden rounded-[30px] border border-[#C8B69D] bg-[#E9DDC9] shadow-[0_18px_45px_-25px_rgba(49,34,27,.48)]">
      <div className="relative overflow-hidden bg-[linear-gradient(180deg,#E9E8D8_0%,#DCE5D1_100%)] px-4 pb-5 pt-5 sm:px-7 sm:pt-6">
        <g fill="none" strokeLinecap="round"><path d="M0 18Q55 58 44 105T90 170M1000 8Q945 50 960 102T910 170" stroke="#365B43" strokeWidth="7"/><path d="M0 18Q55 58 44 105T90 170M1000 8Q945 50 960 102T910 170" stroke="#B8C49A" strokeWidth="2.5"/></g><g fill="#718B63"><path d="M34 55q-27-28-26-3q12 18 26 3M60 105q28-28 31-4q-13 19-31 4M966 52q27-28 26-3q-12 18-26 3M940 105q-28-28-31-4q13 19 31 4"/></g>
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-extrabold tracking-[.24em] text-[#365B43]">YOUR PERSONAL HABIT ECOSYSTEM</p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[#183D30] sm:text-3xl">The growing grove</h2>
            <p className="mt-1 max-w-xl text-xs leading-5 text-[#687665] sm:text-sm">{allCompleted ? 'Every promise kept today sends new life through the grove.' : statusMessage || 'Keep showing up. Watch your little world spread and bloom.'}</p>
          </div>
          <div className="relative z-10 flex items-center gap-2 rounded-full border border-[#CBD5C0] bg-[#FBFAF2]/85 px-3 py-2 text-xs font-bold text-[#365B43] shadow-sm">
            <Sparkles size={15} className="text-[#B88B4D]"/>{growthPoints.toLocaleString()} growth
          </div>
        </div>
      </div>
      <div className="relative isolate overflow-hidden">
        <svg viewBox="0 0 1000 470" className="block h-auto min-h-[300px] w-full" role="img" aria-label="A textured garden where each habit grows its own flower, spreading leaves and roots as you build consistency">
          <GardenBackdrop/>
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {positions.map(({habit,index,x,y}) => {
              const count = clampStage(habit.completionCount);
              const spread = Math.min(150, 28 + count * 24);
              return <g key={habit.id}>
                <path d={`M${x} ${y+8} C${x-20} ${y+48} ${x+18} ${y+72} ${x-8} 454 M${x} ${y+18} C${x+28} ${y+58} ${x+38} ${y+82} ${x+70} 433 M${x-2} ${y+30} C${x-42} ${y+62} ${x-54} ${y+92} ${x-84} 440`} stroke="#A87555" strokeWidth={2+count*.7} opacity=".75"/>
                <path d={`M${x} ${y-4} C${x-spread*.45} ${y-32-count*2} ${x-spread} ${y-8} ${x-spread} ${y-27} M${x} ${y-8} C${x+spread*.45} ${y-38-count*2} ${x+spread} ${y-7} ${x+spread} ${y-25}`} stroke="#486B4C" strokeWidth={2+count*.5} opacity=".9"/>
                {count >= 2 && <path d={`M${x-spread*.55} ${y-17}q-20-23-31-8q12 18 31 8M${x+spread*.6} ${y-18}q20-23 31-8q-12 18-31 8`} fill="#81966B" stroke="#526F4D" strokeWidth="1.5"/>}
                {count >= 3 && <path d={`M${x-spread*.8} ${y-24}q-18-25-30-11q10 19 30 11M${x+spread*.82} ${y-25}q18-25 30-11q-10 19-30 11`} fill="#9CAB7A" stroke="#526F4D" strokeWidth="1.5"/>}
              </g>;
            })}
          </g>
          <g>
            {positions.map(({habit,index,x,y}) => <BotanicalFlower key={habit.id} species={SPECIES[index % SPECIES.length]} stage={clampStage(habit.completionCount)} x={x} y={y} selected={selected?.id===habit.id} onSelect={setSelectedId} title={habit.title} habitId={habit.id}/>)}
          </g>
          <g fill="none" strokeLinecap="round"><path d="M0 18Q55 58 44 105T90 170M1000 8Q945 50 960 102T910 170" stroke="#365B43" strokeWidth="7"/><path d="M0 18Q55 58 44 105T90 170M1000 8Q945 50 960 102T910 170" stroke="#B8C49A" strokeWidth="2.5"/></g><g fill="#718B63"><path d="M34 55q-27-28-26-3q12 18 26 3M60 105q28-28 31-4q-13 19-31 4M966 52q27-28 26-3q-12 18-26 3M940 105q-28-28-31-4q13 19 31 4"/></g>
        </svg>
        {rewards.map((reward) => <span key={reward.id} className="pointer-events-none absolute z-20 animate-bounce rounded-full border border-[#F5D99D] bg-[#FFF2CC] px-3 py-1.5 text-xs font-extrabold text-[#65432D] shadow-lg" style={{left:`${reward.x}%`,top:`${reward.y}%`}}>+{reward.amount} growth ✦</span>)}
        {habits.length === 0 && <div className="absolute inset-0 grid place-items-center bg-[#E9E8D8]/65 p-6 text-center"><div><Leaf size={32} className="mx-auto mb-2 text-[#647A54]"/><p className="font-display text-xl font-semibold text-[#183D30]">A seed is waiting for you</p><p className="mt-1 text-sm text-[#687665]">Add your first habit and watch a new plant take root.</p></div></div>}
      </div>
      <div className="relative border-t border-[#CDB99E] bg-[#F0F2E8] p-4 sm:px-7 sm:py-5">
        <div className="pointer-events-none absolute bottom-0 left-0 h-16 w-40 opacity-35"><svg viewBox="0 0 160 64" className="h-full w-full"><path d="M0 60Q45 30 80 48T160 20" fill="none" stroke="#66815B" strokeWidth="4"/><path d="M35 45q-8-22-24-12q8 17 24 12M89 42q8-22 24-12q-8 17-24 12" fill="#84966D"/></svg></div>
        {selected ? <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[#CBD5C0] bg-[#E2E9D8] text-[#637A55]"><Flower2 size={21}/></div>
            <div className="min-w-0"><p className="text-[10px] font-extrabold tracking-[.16em] text-[#687665]">TEND THIS PLANT · {species.name.toUpperCase()}</p><h3 className="truncate font-display text-xl font-semibold text-[#183D30]">{selected.title}</h3><p className="text-xs text-[#687665]">{selected.target} · {selected.completionCount || 0} days of care · {selected.completed ? 'Watered today' : 'Ready for today’s care'}</p></div>
          </div>
          {onToggleHabit ? <button type="button" disabled={busy} onClick={() => onToggleHabit(selected.id)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#5D4538] bg-[#5B3A40] px-5 py-3 text-sm font-bold text-[#FFF7EB] shadow-[0_4px_0_#3D292B] transition hover:-translate-y-0.5 hover:bg-[#704650] disabled:cursor-wait disabled:opacity-55">
            {selected.completed ? <Undo2 size={16}/> : <Droplets size={16} />}{busy ? 'Tending…' : selected.completed ? 'Undo today’s care' : 'Water this plant'}
          </button> : <p className="text-xs font-medium text-[#687665]">Your first day in the grove is just ahead.</p>}
        </div> : <div className="relative flex items-center gap-3 text-sm text-[#687665]"><Leaf size={18}/>Your first seed is waiting to be planted.</div>}
      </div>
    </section>
  );
}
