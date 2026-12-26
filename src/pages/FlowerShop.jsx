import { useCallback, useEffect, useState } from 'react';
import { Coins, Flower2, Leaf, ShoppingBag, Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import { flowersApi, walletApi } from '../services/api';

const FLOWER_ART = { 'Pink Peony': '🌸', 'Violet Iris': '🪻', 'Golden Lily': '🌼', Moonflower: '🌙', Bluebell: '🔹', Lavender: '💜', 'Cherry Blossom': '🌸', 'Firefly Orchid': '🪷', 'Starlight Lotus': '✨', 'Frost Fern': '❄️', Sunpetal: '🌻', 'Aurora Rose': '🌹' };

export default function FlowerShop() {
  const [flowers, setFlowers] = useState([]);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [buyingId, setBuyingId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadShop = useCallback(async () => {
    setLoading(true);
    try {
      const [catalog, wallet] = await Promise.all([flowersApi.list(), walletApi.get()]);
      setFlowers(Array.isArray(catalog.flowers) ? catalog.flowers : []);
      setBalance(Number(wallet.balance) || 0);
      setError('');
    } catch (err) {
      setError(err.message || 'Could not load the Flower Shop.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadShop(); }, [loadShop]);

  const handlePurchase = async (flower) => {
    if (buyingId) return;
    if (balance < Number(flower.price)) {
      setError('You do not have enough coins for this flower yet.');
      setMessage('');
      return;
    }
    if (!window.confirm(`Purchase ${flower.name} for ${flower.price} coins?`)) return;
    setBuyingId(flower.id);
    setError('');
    setMessage('');
    try {
      const result = await flowersApi.purchase(flower.id);
      setBalance(Number(result.balance) || 0);
      setFlowers((current) => current.map((item) => item.id === flower.id ? { ...item, quantity: result.quantity } : item));
      setMessage(`${flower.name} added to your collection!`);
    } catch (err) {
      setError(err.message || 'Purchase failed. Please try again.');
    } finally {
      setBuyingId(null);
    }
  };

  return (
    <PageLayout eyebrow="THE LITTLE MARKET" title="Flower Shop" description="Spend the coins you earn from showing up. Every purchase is saved to your collection."
      action={<div className="inline-flex items-center gap-2 rounded-full border border-[var(--sq-gold)]/50 bg-[var(--sq-gold-soft)] px-4 py-2.5 text-sm font-bold text-[var(--sq-burgundy)]"><Coins size={16} />{balance.toLocaleString()} coins</div>}>
      {error && <div role="alert" className="rounded-xl border border-[var(--sq-error)]/30 bg-[var(--sq-cream)] px-4 py-3 text-sm text-[var(--sq-error)]">{error}</div>}
      {message && <div role="status" className="rounded-xl border border-[var(--sq-sage)]/30 bg-[var(--sq-sage-soft)] px-4 py-3 text-sm font-semibold text-[var(--sq-burgundy)]">{message} <Link to="/collection" className="ml-1 underline">View collection</Link></div>}
      {loading ? <div className="rounded-3xl border border-[var(--sq-border)] bg-[var(--sq-cream)] p-14 text-center text-sm text-[var(--sq-text-muted)]"><Sprout className="mx-auto mb-3 animate-pulse" size={28} />Opening the flower shop…</div> :
        flowers.length === 0 ? <div className="rounded-3xl border border-[var(--sq-border)] bg-[var(--sq-cream)] p-10 text-center text-sm text-[var(--sq-text-muted)]">No flowers are available right now.</div> :
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{flowers.map((flower) => { const canAfford = balance >= Number(flower.price); return <article key={flower.id} className="flex flex-col rounded-3xl border border-[var(--sq-border)] bg-[var(--sq-cream)] p-5 shadow-[var(--sq-shadow-soft)]"><div className="flex items-start justify-between gap-2"><div className="grid h-20 w-20 place-items-center rounded-2xl bg-[var(--sq-sage-soft)] text-5xl">{FLOWER_ART[flower.name] || '🌷'}</div><span className="rounded-full bg-[var(--sq-blush)]/40 px-2.5 py-1 text-[10px] font-bold uppercase text-[var(--sq-burgundy)]">{flower.rarity}</span></div><h2 className="mt-4 font-display text-lg font-bold text-[var(--sq-burgundy)]">{flower.name}</h2><p className="mt-1 min-h-10 text-xs leading-5 text-[var(--sq-text-muted)]">{flower.description}</p><div className="mt-4 flex items-center justify-between text-sm"><span className="inline-flex items-center gap-1.5 font-bold text-[var(--sq-burgundy)]"><Coins size={15} />{Number(flower.price).toLocaleString()}</span><span className="text-xs text-[var(--sq-text-muted)]">Owned: {flower.quantity || 0}</span></div><button type="button" onClick={() => handlePurchase(flower)} disabled={Boolean(buyingId) || !canAfford} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--sq-burgundy)] px-4 py-3 text-sm font-bold text-[var(--sq-ivory)] transition hover:bg-[var(--sq-dark-wine)] disabled:cursor-not-allowed disabled:opacity-45"><ShoppingBag size={15} />{buyingId === flower.id ? 'Purchasing…' : canAfford ? 'Purchase flower' : 'Not enough coins'}</button></article>; })}</div>}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--sq-border)] bg-[var(--sq-cream)] px-4 py-4"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--sq-sage-soft)] text-[var(--sq-sage)]"><Leaf size={19} /></div><div><p className="text-sm font-bold text-[var(--sq-burgundy)]">Your growing collection</p><p className="text-xs text-[var(--sq-text-muted)]">Purchased flowers stay yours.</p></div></div><Link to="/collection" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--sq-burgundy)] hover:underline"><Flower2 size={16} />View collection</Link></div>
    </PageLayout>
  );
}
