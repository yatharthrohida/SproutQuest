import { CalendarDays, Coins, Flame, Sprout } from 'lucide-react';

function formatDate(dateString) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long', month: 'long', day: 'numeric',
  }).format(new Date(dateString + 'T12:00:00'));
}

function Plant({ habit, index, width }) {
  const x = 86 + index * 108;
  const bloom = Boolean(habit.completed);
  const petal = bloom ? '#F4C95D' : '#A9C0AE';
  const petals = Array.from({ length: 6 }, (_, petalIndex) => petalIndex);
  return (
    <g transform={`translate(${x} 0)`} aria-label={`${habit.title}: ${bloom ? 'blooming' : 'growing'}`}>
      <path d="M0 174 Q-4 154 0 137" fill="none" stroke="#7FD08A" strokeWidth="3" strokeLinecap="round" />
      <path d="M0 158 Q-20 144 -25 155 Q-15 166 0 158 M0 151 Q18 135 25 147 Q17 160 0 151" fill="#7FD08A" />
      {bloom ? (
        <g transform="translate(0 132)">
          {petals.map((petalIndex) => <ellipse key={petalIndex} cx="0" cy="-8" rx="4.5" ry="9" fill={petal} transform={`rotate(${petalIndex * 60})`} />)}
          <circle r="4.5" fill="#F1F5E9" />
        </g>
      ) : (
        <path d="M0 139 Q-9 128 0 119 Q9 128 0 139Z" fill="#7FD08A" />
      )}
      <text x="0" y="187" fill="#F1F5E9" fontSize="10" textAnchor="middle" opacity=".96">{habit.title.length > 13 ? `${habit.title.slice(0, 12)}…` : habit.title}</text>
    </g>
  );
}

export default function ForestDashboardBanner({
  habits = [], todayDate, completedCount = 0, totalCount = 0,
  currentStreak = 0, coinBalance = 0, growthPoints = 0,
}) {
  const sceneWidth = Math.max(960, 172 + habits.length * 108);
  const percentage = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;
  return (
    <section className="relative mb-4 h-[190px] overflow-hidden rounded-[18px] border border-[var(--sq-border)] bg-[#10251B] shadow-[var(--sq-shadow-card)]" aria-label="Your night forest">
      <div className="absolute inset-0 overflow-x-auto overflow-y-hidden">
        <svg width={sceneWidth} height="190" viewBox={`0 0 ${sceneWidth} 190`} preserveAspectRatio="none" className="block h-[190px] max-w-none" role="img" aria-label="Moonlit pine forest with a plant for every habit">
          <defs>
            <linearGradient id="sq-night-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#10251B" />
              <stop offset="1" stopColor="#1B3B2A" />
            </linearGradient>
            <radialGradient id="sq-moon-glow">
              <stop offset="0" stopColor="#F4C95D" stopOpacity=".3" />
              <stop offset="1" stopColor="#F4C95D" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width={sceneWidth} height="190" fill="url(#sq-night-sky)" />
          <circle cx={sceneWidth - 120} cy="48" r="55" fill="url(#sq-moon-glow)" />
          <circle cx={sceneWidth - 120} cy="48" r="22" fill="#F4C95D" />
          <circle cx={sceneWidth - 128} cy="40" r="20" fill="#183426" />
          <g fill="#F1F5E9" opacity=".68">
            {Array.from({ length: Math.max(18, Math.ceil(sceneWidth / 48)) }, (_, i) => <circle key={i} cx={(i * 83 + 29) % sceneWidth} cy={18 + ((i * 37) % 65)} r={i % 4 === 0 ? 1.8 : 1} />)}
          </g>
          <g fill="#173426">
            {Array.from({ length: Math.ceil(sceneWidth / 150) + 2 }, (_, i) => {
              const x = i * 150 - 40;
              return <path key={i} d={`M${x} 154 L${x + 44} 47 L${x + 88} 154Z M${x + 27} 154 L${x + 77} 25 L${x + 127} 154Z`} />;
            })}
          </g>
          <g fill="#214832">
            {Array.from({ length: Math.ceil(sceneWidth / 190) + 2 }, (_, i) => {
              const x = i * 190 - 75;
              return <path key={i} d={`M${x} 164 L${x + 52} 63 L${x + 104} 164Z M${x + 76} 164 L${x + 124} 79 L${x + 172} 164Z`} />;
            })}
          </g>
          <path d={`M0 164 Q${sceneWidth * .22} 148 ${sceneWidth * .42} 166 T${sceneWidth * .76} 160 T${sceneWidth} 166 V190 H0Z`} fill="#0C1A14" opacity=".88" />
          <g fill="#F4C95D">
            {Array.from({ length: Math.max(12, Math.ceil(sceneWidth / 80)) }, (_, i) => <circle key={i} cx={(i * 71 + 44) % sceneWidth} cy={88 + ((i * 29) % 58)} r={i % 3 === 0 ? 2.2 : 1.4} opacity={i % 2 ? ".85" : ".5"} />)}
          </g>
          {habits.map((habit, index) => <Plant key={habit.id} habit={habit} index={index} width={sceneWidth} />)}
        </svg>
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0C1A14]/95 via-[#0C1A14]/75 to-transparent" />
      <div className="relative z-10 flex h-full flex-col justify-between p-3.5 sm:p-4">
        <div className="max-w-[min(100%,660px)]">
          <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#F4C95D]"><CalendarDays size={13} />{formatDate(todayDate)}</p>
          <h1 className="mt-1 font-display text-xl font-bold leading-tight text-[#F1F5E9] sm:text-2xl">Your forest, growing daily.</h1>
          <p className="mt-1 text-xs font-medium text-[#E0EADF] sm:text-sm">{completedCount} of {totalCount} habits complete · {percentage}% progress</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0C1A14]/80 px-2.5 py-1 text-xs font-semibold text-[#F1F5E9]"><Flame size={13} className="text-[#F4C95D]" />{currentStreak} day streak</div>
          <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0C1A14]/80 px-2.5 py-1 text-xs font-semibold text-[#F1F5E9]"><Coins size={13} className="text-[#F4C95D]" />{coinBalance.toLocaleString()} coins</div>
          <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0C1A14]/80 px-2.5 py-1 text-xs font-semibold text-[#F1F5E9]"><Sprout size={13} className="text-[#7FD08A]" />{growthPoints.toLocaleString()} growth</div>
        </div>
      </div>
    </section>
  );
}
