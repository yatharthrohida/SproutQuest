import { useCallback, useEffect, useState } from 'react';
import { Coins, Flower2, Leaf, ShoppingBag, Sprout, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import Button from '../components/Button';
import Card from '../components/Card';
import { flowersApi, walletApi } from '../services/api';

const FLOWER_ART = {
  'Pink Peony': '🌸', 'Violet Iris': '🪻', 'Golden Lily': '🌼', Moonflower: '🌙',
  Bluebell: '🔹', Lavender: '💜', 'Cherry Blossom': '🌸', 'Firefly Orchid': '🪷',
  'Starlight Lotus': '✨', 'Frost Fern': '❄️', Sunpetal: '🌻', 'Aurora Rose': '🌹',
};

export default function FlowerShop() {
  const navigate = useNavigate();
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

  useEffect(() => {
    loadShop();
  }, [loadShop]);

  const handlePurchase = async (flower) => {
    if (buyingId) return;
    if (balance < Number(flower.price)) {
      setError('You do not have enough coins for this flower yet.');
      setMessage('');
      return;
    }
    if (!window.confirm('Purchase ' + flower.name + ' for ' + flower.price + ' coins?')) return;

    setBuyingId(flower.id);
    setError('');
    setMessage('');
    try {
      const result = await flowersApi.purchase(flower.id);
      setBalance(Number(result.balance) || 0);
      setFlowers((current) => current.map((item) => (
        item.id === flower.id ? { ...item, quantity: result.quantity } : item
      )));
      setMessage(flower.name + ' added to your collection!');
    } catch (err) {
      setError(err.message || 'Purchase failed. Please try again.');
    } finally {
      setBuyingId(null);
    }
  };

  return (
    <PageLayout
      eyebrow="Spend your coins"
      title="Flower shop"
      description="Use the coins you earn from completing habits. Every purchase is added to your collection."
      action={(
        <Card padding="sm" className="flex items-center gap-2">
          <Coins size={17} className="text-[var(--sq-coins)]" aria-hidden="true" />
          <span className="text-sm font-semibold tabular-nums text-[var(--sq-text)]">{balance.toLocaleString()} coins</span>
        </Card>
      )}
    >
      {error && (
        <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3 border-[var(--sq-error)]/35">
          <p role="alert" className="text-sm text-[var(--sq-error)]">{error}</p>
          <Button variant="secondary" size="sm" onClick={loadShop}>
            <RefreshCw size={15} aria-hidden="true" />
            Try again
          </Button>
        </Card>
      )}

      {message && (
        <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3 border-[var(--sq-accent)]/35">
          <p role="status" className="text-sm font-medium text-[var(--sq-accent)]">{message}</p>
          <Button variant="secondary" size="sm" onClick={() => navigate('/collection')}>
            View collection
            <Flower2 size={15} aria-hidden="true" />
          </Button>
        </Card>
      )}

      {loading ? (
        <Card className="py-14 text-center" aria-live="polite">
          <p className="text-sm text-[var(--sq-muted)]">Opening the flower shop…</p>
        </Card>
      ) : flowers.length === 0 ? (
        <Card className="px-6 py-12 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]">
            <Sprout size={24} aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-display text-lg font-bold text-[var(--sq-text)]">No flowers available yet</h2>
          <p className="mt-1 text-sm text-[var(--sq-muted)]">Check back later for new additions to the shop.</p>
        </Card>
      ) : (
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-label="Available flowers">
          {flowers.map((flower) => {
            const canAfford = balance >= Number(flower.price);
            const isBuying = buyingId === flower.id;
            return (
              <Card key={flower.id} padding="md" className="flex min-w-0 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="grid h-16 w-16 place-items-center rounded-xl border border-[var(--sq-border)] bg-[var(--sq-surface-subtle)] text-4xl" aria-hidden="true">
                    {FLOWER_ART[flower.name] || '🌷'}
                  </div>
                  <span className="rounded-lg border border-[var(--sq-border)] bg-[var(--sq-surface-subtle)] px-2.5 py-1 text-sm font-medium capitalize text-[var(--sq-muted)]">
                    {flower.rarity}
                  </span>
                </div>

                <h2 className="mt-4 font-display text-lg font-bold text-[var(--sq-text)]">{flower.name}</h2>
                <p className="mt-1 min-h-10 text-sm leading-5 text-[var(--sq-muted)]">{flower.description}</p>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--sq-border)] pt-3 text-sm">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--sq-text)]">
                    <Coins size={15} className="text-[var(--sq-coins)]" aria-hidden="true" />
                    {Number(flower.price).toLocaleString()} coins
                  </span>
                  <span className="text-sm text-[var(--sq-muted)]">Owned: {flower.quantity || 0}</span>
                </div>

                <Button
                  onClick={() => handlePurchase(flower)}
                  disabled={Boolean(buyingId) || !canAfford}
                  className="mt-4 w-full"
                >
                  <ShoppingBag size={15} aria-hidden="true" />
                  {isBuying ? 'Purchasing…' : canAfford ? 'Purchase flower' : 'Not enough coins'}
                </Button>
              </Card>
            );
          })}
        </section>
      )}

      <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]">
            <Leaf size={19} aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[var(--sq-text)]">Your collection is always yours</p>
            <p className="text-sm text-[var(--sq-muted)]">Purchased flowers stay in your collection.</p>
          </div>
        </div>
        <Button variant="secondary" onClick={() => navigate('/collection')}>
          <Flower2 size={16} aria-hidden="true" />
          View collection
        </Button>
      </Card>
    </PageLayout>
  );
}
