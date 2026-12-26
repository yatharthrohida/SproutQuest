import { useCallback, useEffect, useState } from 'react';
import { Flower2, Leaf, Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import { flowersApi } from '../services/api';

const FLOWER_ART = { 'Pink Peony': '🌸', 'Violet Iris': '🪻', 'Golden Lily': '🌼', Moonflower: '🌙' };

export default function Collection() {
  const [flowers, setFlowers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  return (
    <PageLayout eyebrow="YOUR LITTLE WORLD" title="Plant Collection" description="Every flower you purchase is yours to keep. Your growing collection lives here."
      action={<Link to="/shop" className="inline-flex items-center gap-2 rounded-full bg-[var(--sq-burgundy)] px-4 py-2.5 text-xs font-bold text-[var(--sq-ivory)] transition hover:bg-[var(--sq-dark-wine)]"><Flower2 size={15} /> Visit Flower Shop</Link>}>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-[var(--sq-border)] bg-[var(--sq-cream)] p-4"><p className="text-xs text-[var(--sq-text-muted)]">Flower varieties</p><p className="mt-1 font-display text-3xl font-bold text-[var(--sq-burgundy)]">{loading ? '—' : owned.length}</p></div>
        <div className="rounded-2xl border border-[var(--sq-border)] bg-[var(--sq-cream)] p-4"><p className="text-xs text-[var(--sq-text-muted)]">Total flowers owned</p><p className="mt-1 font-display text-3xl font-bold text-[var(--sq-burgundy)]">{loading ? '—' : totalPlants}</p></div>
      </div>
      {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--sq-error)]/30 bg-[var(--sq-cream)] px-4 py-3 text-sm text-[var(--sq-error)]"><span>{error}</span><button type="button" onClick={loadCollection} className="font-bold underline">Try again</button></div>}
      {loading ? <div className="rounded-3xl border border-[var(--sq-border)] bg-[var(--sq-cream)] p-14 text-center text-sm text-[var(--sq-text-muted)]"><Sprout className="mx-auto mb-3 animate-pulse" size={28} />Gathering your flowers…</div> :
        owned.length === 0 ? <div className="rounded-3xl border border-dashed border-[var(--sq-border-strong)] bg-[var(--sq-cream)] px-6 py-16 text-center"><Leaf className="mx-auto mb-3 text-[var(--sq-sage)]" size={34} /><h2 className="font-display text-2xl font-semibold text-[var(--sq-burgundy)]">Your collection is waiting</h2><p className="mx-auto mt-2 max-w-md text-sm text-[var(--sq-text-muted)]">Earn coins by completing habits and daily todos, then visit the Flower Shop to bring your first flower home.</p><Link to="/shop" className="mt-5 inline-flex rounded-full bg-[var(--sq-burgundy)] px-5 py-3 text-sm font-bold text-[var(--sq-ivory)] transition hover:bg-[var(--sq-dark-wine)]">Explore the Flower Shop</Link></div> :
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{owned.map((flower) => <article key={flower.id} className="rounded-3xl border border-[var(--sq-border)] bg-[var(--sq-cream)] p-5 shadow-[var(--sq-shadow-soft)]"><div className="flex items-center justify-between"><div className="grid h-16 w-16 place-items-center rounded-2xl bg-[var(--sq-sage-soft)] text-4xl">{FLOWER_ART[flower.name] || '🌷'}</div><span className="rounded-full bg-[var(--sq-gold-soft)] px-3 py-1 text-[10px] font-bold uppercase text-[var(--sq-burgundy)]">{flower.rarity}</span></div><h2 className="mt-4 font-display text-xl font-bold text-[var(--sq-burgundy)]">{flower.name}</h2><p className="mt-1 text-sm text-[var(--sq-text-muted)]">{flower.description}</p><p className="mt-4 text-xs font-bold text-[var(--sq-sage)]">Owned · {flower.quantity}</p></article>)}</div>}
    </PageLayout>
  );
}
