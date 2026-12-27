import { useMemo, useState } from 'react';
import { Droplets, Flower2, Leaf, Sparkles, Undo2 } from 'lucide-react';

const SPECIES = [
  { name: 'Dawnbell', petals: 6, petal: '#D6B77A', center: '#D4AD65', leaf: '#718B63' },
  { name: 'Velvet Poppy', petals: 5, petal: '#A87555', center: '#E4C27D', leaf: '#718B63' },
  { name: 'Moon Lily', petals: 8, petal: '#E9E8D8', center: '#C99C55', leaf: '#718B63' },
  { name: 'Ember Tulip', petals: 6, petal: '#C58B62', center: '#6E3047', leaf: '#718B63' },
  { name: 'Starflower', petals: 10, petal: '#D8B66A', center: '#B77B49', leaf: '#718B63' },
  { name: 'Honey Aster', petals: 12, petal: '#E2C77F', center: '#744050', leaf: '#718B63' },
  { name: 'Cloud Orchid', petals: 5, petal: '#B8C49A', center: '#E5C47D', leaf: '#718B63' },
  { name: 'Wild Rose', petals: 7, petal: '#B88A67', center: '#D5B16E', leaf: '#758D70' },
  { name: 'Fernbell', petals: 6, petal: '#B8C49A', center: '#D7B36D', leaf: '#607B63' },
  { name: 'Copper Bloom', petals: 8, petal: '#A87555', center: '#70404C', leaf: '#718B63' },
  { name: 'Frost Peony', petals: 12, petal: '#E9E8D8', center: '#C89B5C', leaf: '#718B63' },
  { name: 'Roselight', petals: 9, petal: '#D8B66A', center: '#9C654B', leaf: '#718B63' },
];

const STAGES = ['Seedling', 'Sprout', 'Leafing', 'Budding', 'In bloom'];
const clampStage = (value) => Math.min(4, Math.max(0, Number(value) || 0));

function WoodlandTree({ x, y, scale = 1, tone = '#365B43' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="10" rx="43" ry="12" fill="#183D30" opacity=".2" />
      <path d="M-5 8L-2-58L9-58L12 8Z" fill="#795B43" />
      <path d="M1-25L-22-49M6-38L25-62" fill="none" stroke="#795B43" strokeWidth="7" strokeLinecap="round" />
      <circle cx="-19" cy="-62" r="29" fill={tone} />
      <circle cx="17" cy="-70" r="34" fill={tone} />
      <circle cx="-1" cy="-91" r="31" fill="#718B63" />
      <circle cx="-13" cy="-70" r="10" fill="#B8C49A" opacity=".28" />
      <circle cx="23" cy="-83" r="9" fill="#D8B66A" opacity=".22" />
    </g>
  );
}

function Lantern({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0V-35" stroke="#795B43" strokeWidth="3" />
      <path d="M-9-35H9L7-13H-7Z" fill="#795B43" stroke="#D8B66A" strokeWidth="2" />
      <path d="M-5-31H5V-17H-5Z" fill="#F5D99D" opacity=".95" />
      <circle cy="-24" r="16" fill="#F5D99D" opacity=".14" />
      <path d="M-6-38Q0-45 6-38" fill="none" stroke="#795B43" strokeWidth="2" />
    </g>
  );
}

function IsoPlant({ habit, index, x, y, selected, onSelect }) {
  const species = SPECIES[index % SPECIES.length];
  const stage = clampStage(habit.completionCount);
  const petalCount = species.petals;
  const bloomY = -65 - stage * 3;
  const petals = Array.from({ length: petalCount }, (_, petal) => petal);

  return (
    <g
      transform={`translate(${x} ${y})`}
      role="button"
      tabIndex={0}
      aria-label={`${habit.title}, ${species.name}, ${STAGES[stage]}`}
      aria-pressed={selected}
      onClick={() => onSelect(habit.id)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelect(habit.id);
        }
      }}
      className="cursor-pointer outline-none"
    >
      <ellipse cx="0" cy="7" rx="34" ry="13" fill={selected ? '#F5D99D' : '#183D30'} opacity={selected ? '.55' : '.16'} />
      <path d="M-28 2L0-12L28 2L0 16Z" fill={selected ? '#D8B66A' : '#A8B88D'} opacity={selected ? '.7' : '.3'} />
      {selected && <path d="M-40 2L0-19L40 2L0 23Z" fill="none" stroke="#F5D99D" strokeWidth="2" strokeDasharray="4 5" />}
      <path d={`M0 2Q-3-25 0 ${bloomY}`} fill="none" stroke="#365B43" strokeWidth="5" strokeLinecap="round" />
      {stage >= 1 && <>
        <path d="M-1-22Q-34-44-38-20Q-22-8-1-22Z" fill={species.leaf} stroke="#365B43" strokeWidth="1.5" />
        <path d="M1-35Q33-57 39-33Q23-18 1-35Z" fill="#8EA477" stroke="#365B43" strokeWidth="1.5" />
        <path d="M-2-22L-31-22M2-35L32-35" stroke="#DCE5D1" strokeWidth="1" opacity=".7" />
      </>}
      {stage >= 2 && <>
        <path d="M0-16Q-26-9-31 2M0-14Q25-7 32 2" fill="none" stroke="#365B43" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="-31" cy="2" rx="9" ry="4" transform="rotate(18 -31 2)" fill="#718B63" />
        <ellipse cx="32" cy="2" rx="9" ry="4" transform="rotate(-18 32 2)" fill="#718B63" />
      </>}
      {stage === 0 && <ellipse cy="-4" rx="8" ry="6" fill="#98724E" stroke="#D8B66A" strokeWidth="1.5" />}
      {stage === 1 && <path d={`M0 ${bloomY + 8}Q-12 ${bloomY - 8} 0 ${bloomY - 17}Q12 ${bloomY - 8} 0 ${bloomY + 8}Z`} fill={species.petal} stroke="#F8E9D8" strokeWidth="1.5" />}
      {stage >= 2 && <g transform={`translate(0 ${bloomY})`}>
        {petals.map((petal) => <ellipse key={petal} cx="0" cy="-10" rx={petalCount > 9 ? 4 : 5.5} ry="12" fill={species.petal} stroke="#FFF7ED" strokeOpacity=".55" strokeWidth="1" transform={`rotate(${petal * 360 / petalCount})`} />)}
        <circle r="6.5" fill={species.center} />
        <circle cx="-2" cy="-2" r="2" fill="#FFF4D7" opacity=".85" />
        {stage === 4 && <circle r="22" fill="none" stroke="#F5D99D" strokeWidth="1.5" strokeDasharray="2 5" opacity=".9" />}
      </g>}
      {selected && <circle cx="0" cy={bloomY} r="31" fill="none" stroke="#F5D99D" strokeWidth="1.5" strokeDasharray="3 5" />}
      <circle cx="-12" cy="-5" r="2" fill="#D8B66A" opacity=".8" />
    </g>
  );
}

function GroveVines() {
  const leaves = [
    [42, 466, -38, 1.05], [83, 414, 28, .9], [56, 350, -32, 1.1],
    [91, 286, 34, .95], [70, 220, -28, 1.05], [111, 154, 34, .9],
    [958, 462, 38, 1.05], [917, 410, -28, .9], [944, 348, 32, 1.1],
    [909, 282, -34, .95], [930, 216, 28, 1.05], [889, 150, -34, .9],
  ];
  return (
    <g className="sq-grove-vines" pointerEvents="none" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <linearGradient id="sq-vine-stem" x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#263F2D"/><stop offset=".55" stopColor="#64845B"/><stop offset="1" stopColor="#9EB47B"/>
        </linearGradient>
        <filter id="sq-vine-glow"><feGaussianBlur stdDeviation="5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <g fill="none" filter="url(#sq-vine-glow)">
        <path d="M18 548C80 500 18 438 76 389S104 316 61 270S42 194 96 151S125 93 101 48" stroke="#1D3828" strokeWidth="23" opacity=".9"/>
        <path d="M18 548C80 500 18 438 76 389S104 316 61 270S42 194 96 151S125 93 101 48" stroke="url(#sq-vine-stem)" strokeWidth="12"/>
        <path d="M982 544C920 496 982 435 924 386S896 314 939 268S958 192 904 149S875 92 899 48" stroke="#1D3828" strokeWidth="23" opacity=".9"/>
        <path d="M982 544C920 496 982 435 924 386S896 314 939 268S958 192 904 149S875 92 899 48" stroke="url(#sq-vine-stem)" strokeWidth="12"/>
      </g>
      <g fill="none" stroke="#6E9564" strokeWidth="7">
        <path d="M62 424Q126 412 144 360M66 273Q128 276 149 226M99 154Q158 159 177 111"/>
        <path d="M938 421Q874 409 856 357M934 271Q872 274 851 224M901 152Q842 157 823 109"/>
      </g>
      {leaves.map(([x,y,angle,scale], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
          <path d="M0 0C-25-38-62-35-65-10C-46 17-19 17 0 0Z" fill="#456B43" stroke="#203D2B" strokeWidth="3"/>
          <path d="M0 0C25-38 62-35 65-10C46 17 19 17 0 0Z" fill="#91AD72" stroke="#294A32" strokeWidth="3"/>
          <path d="M-56-12Q-30-5 0 0Q30-5 56-12" fill="none" stroke="#C2D19A" strokeWidth="2.5" opacity=".85"/>
          <path d="M-30-8L-18-2M30-8L18-2" stroke="#D7E2B8" strokeWidth="1.5" opacity=".8"/>
        </g>
      ))}
      <g fill="#D8B66A" stroke="#3A4E32" strokeWidth="2">
        <circle cx="76" cy="389" r="7"/><circle cx="61" cy="270" r="6"/><circle cx="96" cy="151" r="7"/>
        <circle cx="924" cy="386" r="7"/><circle cx="939" cy="268" r="6"/><circle cx="904" cy="149" r="7"/>
      </g>
      <g fill="#E4C77D" opacity=".9">
        <circle cx="139" cy="355" r="3"/><circle cx="153" cy="221" r="3"/><circle cx="861" cy="352" r="3"/><circle cx="847" cy="219" r="3"/>
      </g>
    </g>
  );
}
function IsometricWorld({ habits, selectedId, onSelect, rewards }) {
  const positions = useMemo(() => {
    const columns = Math.min(5, Math.max(1, Math.ceil(Math.sqrt(habits.length))));
    const rows = Math.ceil(habits.length / columns);
    const spacing = Math.min(88, 300 / Math.max(columns - 1, rows - 1, 1));

    return habits.map((habit, index) => {
      const row = Math.floor(index / columns);
      const col = index % columns;
      const centeredCol = col - (columns - 1) / 2;
      const centeredRow = row - (rows - 1) / 2;
      return {
        habit,
        index,
        x: 500 + (centeredCol - centeredRow) * spacing,
        y: 296 + (centeredCol + centeredRow) * spacing * 0.44,
      };
    });
  }, [habits]);

  return (
    <div className="sq-grove-world relative overflow-hidden">
      <svg viewBox="0 0 1000 570" className="sq-grove-art block h-auto min-h-[330px] w-full" role="group" aria-label="Isometric enchanted woodland garden. Select a plant to see its habit.">
        <defs>
          <linearGradient id="sq-iso-ground" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#8EA477" />
            <stop offset=".55" stopColor="#718B63" />
            <stop offset="1" stopColor="#496B4C" />
          </linearGradient>
          <linearGradient id="sq-iso-side" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#795B43" />
            <stop offset="1" stopColor="#4B3B30" />
          </linearGradient>
          <linearGradient id="sq-iso-path" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#E4D5B5" />
            <stop offset="1" stopColor="#B69A72" />
          </linearGradient>
          <pattern id="sq-iso-grass" width="42" height="34" patternUnits="userSpaceOnUse">
            <path d="M8 24l3-7m0 7l5-5M29 10l2-6m0 6l5-4" stroke="#DCE5D1" strokeOpacity=".22" strokeWidth="2" strokeLinecap="round" />
            <circle cx="20" cy="25" r="1.6" fill="#F5D99D" opacity=".35" />
          </pattern>
          <filter id="sq-iso-glow">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        <circle cx="825" cy="78" r="62" fill="#F5D99D" opacity=".22" />
        <circle cx="825" cy="78" r="35" fill="#FFF2CC" opacity=".42" />
        <path d="M0 300Q140 170 290 248T590 222T1000 210V570H0Z" fill="#9DB18A" opacity=".42" />
        <path d="M0 360Q160 240 330 318T670 278T1000 310V570H0Z" fill="#718B63" opacity=".34" />

        <g opacity=".9">
          <WoodlandTree x={100} y={245} scale={1.08} />
          <WoodlandTree x={900} y={220} scale={1.18} tone="#496B4C" />
          <WoodlandTree x={170} y={390} scale={.72} tone="#607B58" />
          <WoodlandTree x={840} y={410} scale={.78} tone="#607B58" />
        </g>

        <path d="M500 82L920 292L500 510L80 292Z" fill="#183D30" opacity=".22" transform="translate(0 17)" />
        <path d="M80 292L500 510L920 292V326L500 548L80 326Z" fill="url(#sq-iso-side)" stroke="#4B3B30" strokeWidth="2" />
        <path d="M500 82L920 292L500 510L80 292Z" fill="url(#sq-iso-ground)" stroke="#365B43" strokeWidth="4" />
        <path d="M500 82L920 292L500 510L80 292Z" fill="url(#sq-iso-grass)" opacity=".75" />

        <g fill="none" stroke="#DCE5D1" strokeOpacity=".22" strokeWidth="1.5">
          {Array.from({ length: 7 }, (_, i) => <path key={`row-${i}`} d={`M${80 + i * 60} ${292 + i * 31}L${500 + i * 0} ${510 - i * 31}`} />)}
          {Array.from({ length: 7 }, (_, i) => <path key={`col-${i}`} d={`M${920 - i * 60} ${292 + i * 31}L${500} ${510 - i * 31}`} />)}
        </g>

        <path d="M165 310Q245 266 324 302T475 314Q565 320 602 370T780 382" fill="none" stroke="#795B43" strokeWidth="66" strokeLinecap="round" opacity=".35" />
        <path d="M165 300Q245 256 324 292T475 304Q565 310 602 360T780 372" fill="none" stroke="url(#sq-iso-path)" strokeWidth="52" strokeLinecap="round" />
        <path d="M165 300Q245 256 324 292T475 304Q565 310 602 360T780 372" fill="none" stroke="#F3E7CF" strokeWidth="2" strokeDasharray="3 13" strokeLinecap="round" opacity=".7" />

        <path d="M720 185Q785 152 833 188Q868 220 825 251Q777 273 739 237Q711 213 720 185Z" fill="#365B43" opacity=".35" />
        <path d="M720 177Q785 144 833 180Q868 212 825 243Q777 265 739 229Q711 205 720 177Z" fill="#7FA6A0" stroke="#DCE5D1" strokeWidth="3" />
        <path d="M738 190Q785 163 820 188" fill="none" stroke="#E8F1DD" strokeWidth="5" strokeLinecap="round" opacity=".7" />
        <ellipse cx="790" cy="206" rx="15" ry="7" fill="#F5D99D" opacity=".35" />

        <g>
          <Lantern x={280} y={265} />
          <Lantern x={690} y={330} />
          <Lantern x={465} y={430} />
        </g>

        <g fill="#F5D99D" filter="url(#sq-iso-glow)">
          <circle cx="220" cy="205" r="3" /><circle cx="310" cy="180" r="2.5" />
          <circle cx="760" cy="130" r="3" /><circle cx="875" cy="280" r="2.5" />
          <circle cx="625" cy="460" r="3" /><circle cx="390" cy="390" r="2.5" />
        </g>

        {/* Decorative vines removed for a cleaner, quieter scene. */}\n\n        {positions.map(({ habit, index, x, y }) => (
          <IsoPlant
            key={habit.id}
            habit={habit}
            index={index}
            x={x}
            y={y}
            selected={selectedId === habit.id}
            onSelect={onSelect}
          />
        ))}

        {rewards.map((reward) => (
          <g key={reward.id} transform={`translate(${reward.x * 10} ${reward.y * 5.7})`}>
            <circle r="19" fill="#F5D99D" opacity=".24" />
            <text y="5" textAnchor="middle" fontSize="17" fontWeight="800" fill="#FFF2CC">+{reward.amount}</text>
          </g>
        ))}
      </svg>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#183D30]/20 to-transparent" />
      {habits.length === 0 && (
        <div className="absolute inset-0 grid place-items-center bg-[#183D30]/15 p-6 text-center backdrop-blur-[1px]">
          <div className="sq-grove-empty-card rounded-2xl border px-6 py-5 shadow-xl">
            <Leaf size={30} className="mx-auto mb-2 text-[#496B4C]" />
            <p className="font-display text-xl font-semibold text-[var(--grove-text)]">A seed is waiting for you</p>
            <p className="mt-1 text-sm text-[var(--grove-muted)]">Add a habit and watch a new plant take root.</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function IsometricGrove({
  habits = [],
  growthPoints = 0,
  statusMessage = '',
  rewards = [],
  allCompleted = false,
  onToggleHabit,
  busyHabitId = null,
}) {
  const [selectedId, setSelectedId] = useState(null);
  const selected = habits.find((habit) => habit.id === selectedId) || habits[0] || null;
  const selectedIndex = selected ? habits.findIndex((habit) => habit.id === selected.id) : 0;
  const species = selected ? SPECIES[selectedIndex % SPECIES.length] : SPECIES[0];
  const stage = clampStage(selected?.completionCount);
  const busy = selected && busyHabitId === selected.id;

  return (
    <section className="sq-grove overflow-hidden rounded-xl border shadow-[var(--sq-shadow-soft)]">
      <header className="relative overflow-hidden bg-[var(--sq-surface)] px-5 py-5 text-[var(--sq-text)] sm:px-7 sm:py-6">
        <div className="pointer-events-none absolute -right-8 -top-16 h-48 w-48 rounded-full border border-[#B8C49A]/20" />
        <div className="pointer-events-none absolute -right-1 -top-9 h-32 w-32 rounded-full border border-[#B8C49A]/20" />
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-extrabold tracking-[.24em] text-[var(--sq-accent)]">YOUR PERSONAL HABIT ECOSYSTEM</p>
            <h2 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">The growing grove</h2>
            <p className="mt-1 max-w-xl text-xs leading-5 text-[var(--sq-muted)] sm:text-sm">
              {allCompleted ? 'Every promise kept today sends new life through the grove.' : statusMessage || 'A quiet woodland, shaped by the habits you tend each day.'}
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-[#B8C49A]/30 bg-[#102A21]/45 px-3 py-2 text-xs font-bold text-[#F5D99D]">
            <Sparkles size={15} /> {growthPoints.toLocaleString()} growth
          </div>
        </div>
      </header>

      <IsometricWorld habits={habits} selectedId={selected?.id} onSelect={setSelectedId} rewards={rewards} />

      <footer className="sq-grove-footer relative border-t p-4 sm:px-7 sm:py-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.16em] text-[var(--sq-muted)]">
            <span className="h-2 w-2 rounded-full bg-[#718B63]" /> Your grove · {habits.length} {habits.length === 1 ? 'plant' : 'plants'}
          </div>
          <div className="flex items-center gap-3 text-[10px] font-semibold text-[#687665]">
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#A87555]" /> Seedling</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#D8B66A]" /> In bloom</span>
          </div>
        </div>

        {selected ? (
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[var(--grove-border)] bg-[var(--grove-card)] text-[var(--grove-accent)]">
                <Flower2 size={21} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-extrabold tracking-[.16em] text-[var(--grove-accent)]">Tend this plant · {species.name}</p>
                <h3 className="truncate font-display text-xl font-semibold text-[var(--sq-text)]">{selected.title}</h3>
                <p className="text-xs text-[#687665]">
                  {selected.target} · {selected.completionCount || 0} days of care · {selected.completed ? 'Watered today' : 'Ready for today’s care'}
                </p>
              </div>
            </div>
            {onToggleHabit ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => onToggleHabit(selected.id)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--grove-accent)] bg-[var(--grove-button)] px-5 py-3 text-sm font-bold text-[var(--grove-button-text)] shadow-[0_4px_0_var(--grove-button-shadow)] transition hover:-translate-y-0.5 hover:bg-[var(--grove-button-hover)] disabled:cursor-wait disabled:opacity-55"
              >
                {selected.completed ? <Undo2 size={16} /> : <Droplets size={16} />}
                {busy ? 'Tending…' : selected.completed ? 'Undo today’s care' : 'Water this plant'}
              </button>
            ) : <p className="text-xs font-medium text-[#687665]">Your first day in the grove is just ahead.</p>}
          </div>
        ) : (
          <div className="flex items-center gap-3 text-sm text-[#687665]"><Leaf size={18} />Your first seed is waiting to be planted.</div>
        )}
      </footer>
    </section>
  );
}
