import { useCallback, useEffect, useMemo, useState } from 'react';
import { Flower2, Leaf, Move, Plus, RefreshCw, Shovel } from 'lucide-react';
import { flowersApi, gardenApi } from '../services/api';

const FLOWER_ART = { 'Pink Peony': '🌸', 'Violet Iris': '🪻', 'Golden Lily': '🌼', Moonflower: '🌙' };
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export default function CustomGarden() {
  const [inventory, setInventory] = useState([]);
  const [plants, setPlants] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [flowerId, setFlowerId] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [catalog, garden] = await Promise.all([flowersApi.list(), gardenApi.list()]);
      setInventory(Array.isArray(catalog.flowers) ? catalog.flowers : []);
      setPlants(Array.isArray(garden.plants) ? garden.plants : []);
      setError('');
    } catch (err) {
      setError(err.message || 'Could not load your planted flowers.');
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const available = useMemo(() => inventory.filter((flower) => Number(flower.quantity) > 0), [inventory]);
  const selected = plants.find((plant) => plant.id === selectedId) || null;
  useEffect(() => {
    if (!available.some((flower) => flower.id === flowerId)) setFlowerId(available[0]?.id || '');
  }, [available, flowerId]);

  const handlePlant = async () => {
    if (!flowerId || busy) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const index = plants.length;
      const spots = [{x:25,y:35},{x:50,y:25},{x:75,y:38},{x:35,y:65},{x:65,y:68},{x:50,y:48}];
      const spot = spots[index % spots.length];
      const result = await gardenApi.plant(flowerId, spot.x, spot.y);
      const chosenFlower = inventory.find((flower) => flower.id === flowerId);
      setPlants((current) => [...current, { ...result.plant, name: chosenFlower?.name || 'Flower' }]);
      setInventory((current) => current.map((flower) => flower.id === flowerId ? { ...flower, quantity: Math.max(0, Number(flower.quantity) - 1) } : flower));
      setSelectedId(result.plant.id);
      setNotice('Your flower has been planted!');
    } catch (err) {
      setError(err.message || 'Could not plant this flower.');
    } finally { setBusy(false); }
  };

  const moveSelected = async (dx, dy) => {
    if (!selected || busy) return;
    const x = clamp(Number(selected.x) + dx, 5, 95);
    const y = clamp(Number(selected.y) + dy, 10, 90);
    setBusy(true); setError('');
    try {
      const result = await gardenApi.move(selected.id, x, y);
      setPlants((current) => current.map((plant) => plant.id === selected.id ? { ...plant, ...result.plant } : plant));
    } catch (err) { setError(err.message || 'Could not move this flower.'); }
    finally { setBusy(false); }
  };

  const handleUproot = async () => {
    if (!selected || busy) return;
    if (!window.confirm(`Uproot ${selected.name}? It will return to your collection.`)) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await gardenApi.uproot(selected.id);
      setPlants((current) => current.filter((plant) => plant.id !== selected.id));
      setInventory((current) => current.map((flower) => flower.id === selected.flowerId ? { ...flower, quantity: Number(flower.quantity) + 1 } : flower));
      setSelectedId(null);
      setNotice('Flower returned to your collection.');
    } catch (err) { setError(err.message || 'Could not uproot this flower.'); }
    finally { setBusy(false); }
  };

  return <section className="space-y-4 rounded-[28px] border border-[var(--sq-border)] bg-[var(--sq-cream)] p-4 shadow-[var(--sq-shadow-card)] sm:p-6">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><p className="text-[10px] font-bold tracking-[.2em] text-[var(--sq-sage)]">MAKE IT YOURS</p><h2 className="mt-1 font-display text-2xl font-semibold text-[var(--sq-burgundy)]">Your flower garden</h2><p className="mt-1 text-sm text-[var(--sq-text-muted)]">Plant flowers you own, then arrange them in your own little space.</p></div>
      <button type="button" onClick={load} disabled={loading} className="inline-flex items-center gap-2 rounded-full border border-[var(--sq-border)] px-3 py-2 text-xs font-bold text-[var(--sq-burgundy)]"><RefreshCw size={13} className={loading ? 'animate-spin' : ''}/>Refresh</button>
    </div>
    {error && <p role="alert" className="rounded-xl bg-[var(--sq-blush)]/30 px-3 py-2 text-sm text-[var(--sq-error)]">{error}</p>}
    {notice && <p role="status" className="rounded-xl bg-[var(--sq-sage-soft)] px-3 py-2 text-sm text-[var(--sq-burgundy)]">{notice}</p>}
    {loading ? <div className="py-12 text-center text-sm text-[var(--sq-text-muted)]"><Leaf className="mx-auto mb-2 animate-pulse"/>Loading your garden…</div> : <>
      <div className="relative min-h-[310px] overflow-hidden rounded-[26px] border-[8px] border-[#B5A184] bg-[radial-gradient(ellipse_at_center,#9EB28A_0%,#71896F_65%,#566F5B_100%)] shadow-inner sm:min-h-[390px]">
        <div className="pointer-events-none absolute inset-4 rounded-[22px] border border-white/20"/>
        <div className="pointer-events-none absolute left-1/2 top-0 h-full w-px bg-white/10"/>
        <div className="pointer-events-none absolute left-0 top-1/2 h-px w-full bg-white/10"/>
        {plants.map((plant) => <button key={plant.id} type="button" onClick={() => setSelectedId(plant.id)} aria-pressed={selectedId === plant.id} title={plant.name} className={`absolute z-10 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl text-3xl transition hover:scale-110 sm:h-16 sm:w-16 sm:text-4xl ${selectedId === plant.id ? 'bg-white/35 ring-2 ring-[#F6D99B] shadow-xl' : 'bg-white/10 hover:bg-white/25'}`} style={{left:`${plant.x}%`,top:`${plant.y}%`}}>{FLOWER_ART[plant.name] || '🌷'}</button>)}
        {plants.length === 0 && <div className="absolute inset-0 grid place-items-center px-6 text-center text-sm font-semibold text-white/90"><div><Flower2 size={34} className="mx-auto mb-2"/>Your garden is waiting for its first flower.</div></div>}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="flex flex-wrap items-end gap-2">
          <label className="min-w-0 flex-1 text-xs font-semibold text-[var(--sq-text-muted)]">Choose an unplanted flower
            <select value={flowerId} onChange={(event) => setFlowerId(event.target.value)} disabled={!available.length || busy} className="mt-1 block w-full rounded-xl border border-[var(--sq-border)] bg-white px-3 py-3 text-sm text-[var(--sq-burgundy)]">
              {available.length ? available.map((flower) => <option key={flower.id} value={flower.id}>{flower.name} · {flower.quantity} available</option>) : <option value="">No unplanted flowers</option>}
            </select>
          </label>
          <button type="button" onClick={handlePlant} disabled={!flowerId || busy} className="inline-flex items-center gap-2 rounded-xl bg-[var(--sq-burgundy)] px-4 py-3 text-sm font-bold text-[var(--sq-ivory)] disabled:opacity-45"><Plus size={15}/>Plant flower</button>
        </div>
        {selected && <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--sq-border)] p-3">
          <div className="mr-1 min-w-0"><p className="text-[10px] font-bold uppercase tracking-wider text-[var(--sq-text-muted)]">Selected</p><p className="max-w-32 truncate text-sm font-bold text-[var(--sq-burgundy)]">{selected.name}</p></div>
          <div className="grid grid-cols-3 gap-1">
            <span/><button type="button" aria-label="Move up" disabled={busy} onClick={() => moveSelected(0,-10)} className="rounded-lg border p-2 text-xs">↑</button><span/>
            <button type="button" aria-label="Move left" disabled={busy} onClick={() => moveSelected(-10,0)} className="rounded-lg border p-2 text-xs">←</button>
            <button type="button" aria-label="Move down" disabled={busy} onClick={() => moveSelected(0,10)} className="rounded-lg border p-2 text-xs">↓</button>
            <button type="button" aria-label="Move right" disabled={busy} onClick={() => moveSelected(10,0)} className="rounded-lg border p-2 text-xs">→</button>
          </div>
          <button type="button" onClick={handleUproot} disabled={busy} className="inline-flex items-center gap-1 rounded-lg border border-[var(--sq-error)]/30 px-3 py-2 text-xs font-bold text-[var(--sq-error)]"><Shovel size={13}/>Uproot</button>
        </div>}
      </div>
      <p className="flex items-center gap-2 text-xs text-[var(--sq-text-muted)]"><Move size={13}/> Select a flower, then use the arrow controls to arrange it. Uprooting returns it to your unplanted collection.</p>
    </>}
  </section>;
}
