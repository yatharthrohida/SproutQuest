import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Flower2, Leaf, LockKeyhole, Search, Sparkles, Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import { flowersApi } from '../services/api';

const FLOWER_ART = { 'Pink Peony': '🌸', 'Violet Iris': '🪻', 'Golden Lily': '🌼', Moonflower: '🌙', Bluebell: '🔹', Lavender: '💜', 'Cherry Blossom': '🌸', 'Firefly Orchid': '🪷', 'Starlight Lotus': '✨', 'Frost Fern': '❄️', Sunpetal: '🌻', 'Aurora Rose': '🌹' };
const RARITY_ORDER = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4 };
const RARITY_STYLE = {
  common: 'border-[var(--sq-border)] bg-[var(--sq-surface)] text-[var(--sq-muted)]',
  uncommon: 'border-[var(--sq-surface-subtle)] bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]',
  rare: 'border-[var(--sq-accent)] bg-[var(--sq-surface)] text-[var(--sq-muted)]',
  epic: 'border-[var(--sq-accent)] bg-[var(--sq-surface)] text-[var(--sq-muted)]',
  legendary: 'border-[var(--sq-coins)] bg-[var(--sq-surface-subtle)] text-[var(--sq-muted)]',
};

export default function Collection() {
  const [flowers, setFlowers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');

  const loadCollection = useCallback(async () => {
    setLoading(true);
    try {
      const result = await flowersApi.list();
      setFlowers(Array.isArray(result.flowers) ? result.flowers : []);
      setError('');
    } catch (err) {
      setError(err.message || 'Could not load your plant collection.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadCollection(); }, [loadCollection]);

  const owned = flowers.filter((flower) => Number(flower.quantity) > 0);
  const totalPlants = owned.reduce((sum, flower) => sum + Number(flower.quantity), 0);
  const rarest = [...owned].sort((a, b) => (RARITY_ORDER[String(b.rarity).toLowerCase()] ?? 0) - (RARITY_ORDER[String(a.rarity).toLowerCase()] ?? 0))[0];

  const visibleFlowers = useMemo(() => flowers
    .filter((flower) => {
      const hasFlower = Number(flower.quantity) > 0;
      const matchesFilter = filter === 'all' || (filter === 'owned' ? hasFlower : !hasFlower);
      const matchesQuery = flower.name.toLowerCase().includes(query.trim().toLowerCase());
      return matchesFilter && matchesQuery;
    })
    .sort((a, b) => {
      const ownedFirst = Number(b.quantity > 0) - Number(a.quantity > 0);
      if (ownedFirst) return ownedFirst;
      return (RARITY_ORDER[String(b.rarity).toLowerCase()] ?? 0) - (RARITY_ORDER[String(a.rarity).toLowerCase()] ?? 0);
    }), [flowers, filter, query]);

  return (
    <PageLayout
      eyebrow="YOUR LITTLE WORLD"
      title="The Conservatory"
      description="A living record of every bloom you've brought home. Each one is a little reminder of the effort you put in."
      action={<Link to="/shop" className="inline-flex items-center gap-2 rounded-full bg-[var(--sq-text)] px-4 py-2.5 text-xs font-bold text-[var(--sq-accent-contrast)] shadow-[0_4px_0_var(--sq-accent)] transition hover:-translate-y-0.5 hover:bg-[var(--sq-accent)]"><Flower2 size={15} /> Visit Flower Shop <ArrowUpRight size={14} /></Link>}
    >
      <section className="relative overflow-hidden rounded-[28px] border border-[var(--sq-border)] bg-[var(--sq-surface)] p-5 text-[var(--sq-accent-contrast)] shadow-[0_22px_48px_-30px_rgba(16,42,33,.6)] sm:p-7">
        <div className="pointer-events-none absolute -right-10 -top-20 h-56 w-56 rounded-full border border-[var(--sq-surface-subtle)]/20" />
        <div className="relative grid gap-5 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <p className="text-[10px] font-extrabold tracking-[.2em] text-[var(--sq-coins)]">A COLLECTION THAT GROWS WITH YOU</p>
            <h2 className="mt-2 font-display text-2xl font-semibold sm:text-3xl">Little blooms, lasting memories.</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--sq-surface-subtle)]">Your conservatory keeps every flower safe. Keep tending your habits, collect coins, and make this corner of the woodland your own.</p>
          </div>
          <div className="flex items-center gap-2 text-5xl sm:pb-1" aria-hidden="true"><span>🌿</span><span className="text-6xl">🌸</span><span>✨</span></div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
        <article className="rounded-2xl border border-[var(--sq-border)] bg-[var(--sq-surface)] p-4 shadow-[0_8px_24px_-20px_rgba(24,61,48,.3)]">
          <div className="flex items-center gap-2 text-[var(--sq-accent)]"><Flower2 size={16} /><p className="text-xs font-semibold">Varieties collected</p></div>
          <p className="mt-2 font-display text-3xl font-bold text-[var(--sq-text)]">{loading ? '—' : owned.length}<span className="ml-1 text-sm font-medium text-[var(--sq-muted)]">/ {flowers.length}</span></p>
        </article>
        <article className="rounded-2xl border border-[var(--sq-border)] bg-[var(--sq-surface)] p-4 shadow-[0_8px_24px_-20px_rgba(24,61,48,.3)]">
          <div className="flex items-center gap-2 text-[var(--sq-accent)]"><Sprout size={16} /><p className="text-xs font-semibold">Total blooms</p></div>
          <p className="mt-2 font-display text-3xl font-bold text-[var(--sq-text)]">{loading ? '—' : totalPlants}</p>
        </article>
        <article className="col-span-2 rounded-2xl border border-[var(--sq-coins)]/50 bg-[var(--sq-surface)] p-4 xl:col-span-1">
          <div className="flex items-center gap-2 text-[var(--sq-muted)]"><Sparkles size={16} /><p className="text-xs font-semibold">Rarest bloom</p></div>
          <p className="mt-2 truncate font-display text-xl font-bold text-[var(--sq-text)]">{loading ? '—' : rarest?.name || 'Not discovered yet'}</p>
          <p className="mt-0.5 text-xs text-[var(--sq-muted)]">{rarest ? `${rarest.rarity} · Your rarest flower` : 'Your next discovery is waiting.'}</p>
        </article>
      </div>

      {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--sq-error)]/25 bg-[var(--sq-surface)] px-4 py-3 text-sm text-[var(--sq-error)]"><span>{error}</span><button type="button" onClick={loadCollection} className="font-bold underline">Try again</button></div>}

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-[10px] font-extrabold tracking-[.18em] text-[var(--sq-accent)]">YOUR BOTANICAL ARCHIVE</p><h2 className="mt-1 font-display text-2xl font-semibold text-[var(--sq-text)]">Flower cabinet</h2><p className="mt-1 text-xs text-[var(--sq-muted)]">{owned.length} varieties discovered · {flowers.length - owned.length} still waiting</p></div>
          <label className="relative block w-full sm:max-w-xs"><Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--sq-muted)]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a flower…" className="sq-input w-full rounded-xl py-3 pl-10 pr-4 text-sm" /></label>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter flowers">
          {[['all', 'All varieties'], ['owned', 'Collected'], ['missing', 'Not yet found']].map(([value, label]) => <button key={value} type="button" onClick={() => setFilter(value)} aria-pressed={filter === value} className={`rounded-full border px-4 py-2 text-xs font-bold transition ${filter === value ? 'border-[var(--sq-text)] bg-[var(--sq-text)] text-[var(--sq-accent-contrast)]' : 'border-[var(--sq-border)] bg-[var(--sq-surface)] text-[var(--sq-accent)] hover:bg-[var(--sq-surface-subtle)]'}`}>{label}</button>)}
        </div>

        {loading ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[0,1,2].map((item) => <div key={item} className="h-52 animate-pulse rounded-[26px] border border-[var(--sq-border)] bg-[var(--sq-bg)]" />)}</div> :
          visibleFlowers.length === 0 ? <div className="rounded-[26px] border border-dashed border-[var(--sq-accent)] bg-[var(--sq-surface)] px-6 py-12 text-center"><Leaf size={30} className="mx-auto text-[var(--sq-accent)]" /><h3 className="mt-3 font-display text-xl font-semibold text-[var(--sq-text)]">No flowers found</h3><p className="mt-1 text-sm text-[var(--sq-muted)]">{query ? 'Try another flower name or clear your search.' : 'There are no flowers in this view yet.'}</p></div> :
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visibleFlowers.map((flower) => {
              const hasFlower = Number(flower.quantity) > 0;
              const rarity = String(flower.rarity || 'Common').toLowerCase();
              return <article key={flower.id} className={`group relative overflow-hidden rounded-[26px] border p-5 shadow-[0_14px_34px_-26px_rgba(24,61,48,.42)] transition duration-200 hover:-translate-y-1 ${hasFlower ? 'border-[var(--sq-border)] bg-[var(--sq-surface)]' : 'border-[var(--sq-border)] bg-[var(--sq-surface)]/80'}`}>
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[var(--sq-surface-subtle)]/15 blur-2xl transition group-hover:bg-[var(--sq-surface-subtle)]/30" />
                <div className="relative flex items-start justify-between gap-3">
                  <div className={`grid h-20 w-20 place-items-center rounded-[22px] border text-5xl ${hasFlower ? 'border-[var(--sq-border)] bg-[var(--sq-surface-subtle)]' : 'border-[var(--sq-accent)] bg-[var(--sq-accent)] grayscale'}`} aria-hidden="true">{FLOWER_ART[flower.name] || '🌷'}</div>
                  <span className={`rounded-full border px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider ${RARITY_STYLE[rarity] || RARITY_STYLE.common}`}>{flower.rarity || 'Common'}</span>
                </div>
                <div className="relative mt-4 flex items-start justify-between gap-2"><div><h3 className={`font-display text-xl font-bold ${hasFlower ? 'text-[var(--sq-text)]' : 'text-[var(--sq-muted)]'}`}>{flower.name}</h3><p className="mt-1 min-h-10 text-xs leading-5 text-[var(--sq-muted)]">{hasFlower ? flower.description : 'A new addition for another day in the woodland.'}</p></div>{!hasFlower && <LockKeyhole size={17} className="mt-1 shrink-0 text-[var(--sq-muted)]" />}</div>
                <div className="relative mt-4 flex items-center justify-between border-t border-[var(--sq-border)]/70 pt-3"><span className={`text-xs font-bold ${hasFlower ? 'text-[var(--sq-accent)]' : 'text-[var(--sq-muted)]'}`}>{hasFlower ? `In your cabinet · ${flower.quantity}` : 'Not collected'}</span>{!hasFlower && <Link to="/shop" className="inline-flex items-center gap-1 text-xs font-bold text-[var(--sq-accent)] hover:underline">Find in shop <ArrowUpRight size={13} /></Link>}</div>
              </article>;
            })}
          </div>}
      </section>
    </PageLayout>
  );
}
