import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Flower2, Leaf, LockKeyhole, Sprout, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import { flowersApi } from '../services/api';

const FLOWER_ART = {
  'Pink Peony': '🌸', 'Violet Iris': '🪻', 'Golden Lily': '🌼', Moonflower: '🌙',
  Bluebell: '🔹', Lavender: '💜', 'Cherry Blossom': '🌸', 'Firefly Orchid': '🪷',
  'Starlight Lotus': '✨', 'Frost Fern': '❄️', Sunpetal: '🌻', 'Aurora Rose': '🌹',
};
const RARITY_ORDER = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4 };

export default function Collection() {
  const navigate = useNavigate();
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

  useEffect(() => {
    loadCollection();
  }, [loadCollection]);

  const owned = flowers.filter((flower) => Number(flower.quantity) > 0);
  const totalPlants = owned.reduce((sum, flower) => sum + Number(flower.quantity), 0);
  const rarest = [...owned].sort((a, b) => (
    (RARITY_ORDER[String(b.rarity).toLowerCase()] ?? 0)
    - (RARITY_ORDER[String(a.rarity).toLowerCase()] ?? 0)
  ))[0];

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
      return (RARITY_ORDER[String(b.rarity).toLowerCase()] ?? 0)
        - (RARITY_ORDER[String(a.rarity).toLowerCase()] ?? 0);
    }), [flowers, filter, query]);

  const filters = [
    ['all', 'All varieties'],
    ['owned', 'Collected'],
    ['missing', 'Not yet found'],
  ];

  return (
    <PageLayout
      eyebrow="Your collection"
      title="Flower collection"
      description="Every flower you collect is a reminder of the habits you have kept. See what you own and what you can discover next."
      action={(
        <Button onClick={() => navigate('/shop')}>
          <Flower2 size={16} aria-hidden="true" />
          Visit flower shop
          <ArrowUpRight size={15} aria-hidden="true" />
        </Button>
      )}
    >
      <Card padding="lg">
        <h2 className="font-display text-xl font-bold text-[var(--sq-text)]">Your conservatory</h2>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--sq-muted)]">
          Your collection keeps every flower safe. Keep tending your habits, collect coins, and add new varieties over time.
        </p>
      </Card>

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-3" aria-label="Collection summary">
        <Card padding="sm">
          <div className="flex items-center gap-2 text-sm font-medium text-[var(--sq-muted)]">
            <Flower2 size={17} className="text-[var(--sq-accent)]" aria-hidden="true" />
            Varieties collected
          </div>
          <p className="mt-3 font-display text-2xl font-bold text-[var(--sq-text)]">
            {loading ? '—' : owned.length}
            <span className="ml-1 text-sm font-medium text-[var(--sq-muted)]">/ {flowers.length}</span>
          </p>
        </Card>
        <Card padding="sm">
          <div className="flex items-center gap-2 text-sm font-medium text-[var(--sq-muted)]">
            <Sprout size={17} className="text-[var(--sq-accent)]" aria-hidden="true" />
            Total blooms
          </div>
          <p className="mt-3 font-display text-2xl font-bold text-[var(--sq-text)]">{loading ? '—' : totalPlants}</p>
        </Card>
        <Card padding="sm" className="col-span-2 xl:col-span-1">
          <div className="flex items-center gap-2 text-sm font-medium text-[var(--sq-muted)]">
            <Leaf size={17} className="text-[var(--sq-accent)]" aria-hidden="true" />
            Rarest bloom
          </div>
          <p className="mt-3 truncate font-display text-lg font-bold text-[var(--sq-text)]">
            {loading ? '—' : rarest?.name || 'Not discovered yet'}
          </p>
          <p className="mt-1 text-sm text-[var(--sq-muted)]">
            {rarest ? String(rarest.rarity) + ' · Your rarest flower' : 'Your next discovery is waiting.'}
          </p>
        </Card>
      </section>

      {error && (
        <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3 border-[var(--sq-error)]/35">
          <p role="alert" className="text-sm text-[var(--sq-error)]">{error}</p>
          <Button variant="secondary" size="sm" onClick={loadCollection}>
            <RefreshCw size={15} aria-hidden="true" />
            Try again
          </Button>
        </Card>
      )}

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--sq-text)]">Flower cabinet</h2>
            <p className="mt-1 text-sm text-[var(--sq-muted)]">
              {owned.length} discovered · {flowers.length - owned.length} still waiting
            </p>
          </div>
          <Input
            wrapperClassName="w-full sm:max-w-xs"
            label="Search flowers"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Find a flower…"
          />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter flowers">
          {filters.map(([value, label]) => (
            <Button
              key={value}
              variant={filter === value ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setFilter(value)}
              aria-pressed={filter === value}
            >
              {label}
            </Button>
          ))}
        </div>

        {loading ? (
          <Card className="py-12 text-center" aria-live="polite">
            <p className="text-sm text-[var(--sq-muted)]">Loading your collection…</p>
          </Card>
        ) : visibleFlowers.length === 0 ? (
          <Card className="px-6 py-12 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]">
              <Leaf size={24} aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-display text-lg font-bold text-[var(--sq-text)]">
              {query ? 'No matching flowers' : 'Nothing in this view yet'}
            </h3>
            <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-[var(--sq-muted)]">
              {query
                ? 'Try another flower name or clear your search.'
                : 'Keep tending your habits and visit the flower shop when you are ready to collect something new.'}
            </p>
            {query && (
              <Button variant="secondary" className="mt-4" onClick={() => setQuery('')}>
                Clear search
              </Button>
            )}
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visibleFlowers.map((flower) => {
              const hasFlower = Number(flower.quantity) > 0;
              const rarity = String(flower.rarity || 'Common');
              return (
                <Card key={flower.id} padding="md" className="flex min-w-0 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={[
                        'grid h-16 w-16 shrink-0 place-items-center rounded-xl border text-4xl',
                        hasFlower
                          ? 'border-[var(--sq-border)] bg-[var(--sq-surface-subtle)]'
                          : 'border-[var(--sq-border)] bg-[var(--sq-bg)] grayscale',
                      ].join(' ')}
                      aria-hidden="true"
                    >
                      {FLOWER_ART[flower.name] || '🌷'}
                    </div>
                    <span className="rounded-lg border border-[var(--sq-border)] bg-[var(--sq-surface-subtle)] px-2.5 py-1 text-sm font-medium capitalize text-[var(--sq-muted)]">
                      {rarity}
                    </span>
                  </div>

                  <div className="mt-4 min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate font-display text-lg font-bold text-[var(--sq-text)]">{flower.name}</h3>
                      {!hasFlower && <LockKeyhole size={16} className="shrink-0 text-[var(--sq-muted)]" aria-label="Not collected" />}
                    </div>
                    <p className="mt-1 min-h-10 text-sm leading-5 text-[var(--sq-muted)]">
                      {hasFlower ? flower.description : 'A new addition for another day in the garden.'}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--sq-border)] pt-3">
                    <span className="text-sm font-medium text-[var(--sq-muted)]">
                      {hasFlower ? 'Collected · ' + flower.quantity : 'Not collected'}
                    </span>
                    {!hasFlower && (
                      <Button variant="ghost" size="sm" onClick={() => navigate('/shop')}>
                        Visit shop
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </PageLayout>
  );
}
