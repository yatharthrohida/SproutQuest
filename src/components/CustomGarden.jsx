import { useCallback, useEffect, useMemo, useState } from 'react';
import { Flower2, Leaf, Move, Plus, RefreshCw, Shovel } from 'lucide-react';
import { flowersApi, gardenApi } from '../services/api';

const FLOWER_STYLES = {
  'Pink Peony': { petals: 10, color: '#D8B66A', center: '#D7AE5E' },
  'Violet Iris': { petals: 6, color: '#A9B98F', center: '#E8C66F' },
  'Golden Lily': { petals: 6, color: '#D8B66A', center: '#7C4C3B' },
  Moonflower: { petals: 8, color: '#E9E8D8', center: '#D7B86C' },
};
function FlowerGlyph({ name }) {
  const style = FLOWER_STYLES[name] || { petals: 7, color: '#B8C49A', center: '#D7B86C' };
  return <svg viewBox="0 0 64 64" className="sq-flower-glyph h-12 w-12 overflow-visible drop-shadow-[0_3px_3px_rgba(0,0,0,.55)] sm:h-14 sm:w-14" aria-hidden="true">
    <path d="M31 40Q16 48 11 39Q22 31 31 40M34 42Q47 29 54 38Q45 49 34 42" fill="#718B63" stroke="#365B43" strokeWidth="1.5"/>
    {Array.from({ length: style.petals }, (_, index) => <ellipse key={index} cx="32" cy="17" rx="7" ry="13" fill={style.color} stroke="#FFF3E2" strokeOpacity=".7" strokeWidth="1.2" transform={`rotate(${index * 360 / style.petals} 32 32)`}/>)}
    <circle cx="32" cy="32" r="7" fill={style.center}/><circle cx="29.5" cy="29.5" r="2" fill="#FFF7E6" opacity=".8"/>
  </svg>;
}
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export default function CustomGarden({ growthPoints = 0 }) {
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

  return <section className="sq-custom-garden space-y-4 rounded-[28px] border border-[#CBD5C0] bg-[linear-gradient(145deg,#F4F4E9_0%,#E6EBDD_100%)] p-4 shadow-[0_14px_34px_-22px_rgba(61,42,31,.42)] sm:p-6">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><p className="text-[10px] font-bold tracking-[.2em] text-[#75815D]">MAKE IT YOURS</p><h2 className="mt-1 font-display text-2xl font-semibold text-[#183D30]">Your flower garden</h2><p className="mt-1 text-sm text-[#687665]">A little patch of earth for the flowers you have collected.</p></div>
      <button type="button" onClick={load} disabled={loading} className="inline-flex items-center gap-2 rounded-full border border-[var(--sq-border)] px-3 py-2 text-xs font-bold text-[var(--sq-burgundy)]"><RefreshCw size={13} className={loading ? 'animate-spin' : ''}/>Refresh</button>
    </div>
    {error && <p role="alert" className="rounded-xl bg-[var(--sq-blush)]/30 px-3 py-2 text-sm text-[var(--sq-error)]">{error}</p>}
    {notice && <p role="status" className="rounded-xl bg-[var(--sq-sage-soft)] px-3 py-2 text-sm text-[var(--sq-burgundy)]">{notice}</p>}
    {loading ? <div className="py-12 text-center text-sm text-[var(--sq-text-muted)]"><Leaf className="mx-auto mb-2 animate-pulse"/>Loading your garden…</div> : <>
      <div className="sq-flower-meadow relative min-h-[310px] overflow-hidden rounded-[26px] border-[7px] border-[#536B4B] bg-[radial-gradient(ellipse_at_22%_20%,#A8B88D_0%,transparent_24%),radial-gradient(ellipse_at_78%_75%,#718B63_0%,transparent_27%),linear-gradient(135deg,#536B4B_0%,#496B4C_48%,#344E3C_100%)] shadow-[inset_0_3px_12px_rgba(39,29,21,.35),0_7px_0_#344E3C] sm:min-h-[390px]">
        <svg viewBox="0 0 1000 420" preserveAspectRatio="none" className="sq-flower-meadow-art pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          <defs>
            <pattern id="sq-topsoil" width="46" height="38" patternUnits="userSpaceOnUse"><circle cx="8" cy="9" r="2" fill="#D6BD91" opacity=".26"/><circle cx="31" cy="26" r="1.5" fill="#342D23" opacity=".32"/><path d="M18 32l5-2M37 6l4 2" stroke="#E0C89D" strokeOpacity=".22" strokeWidth="2"/></pattern>
            <linearGradient id="sq-path" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#B8C49A"/><stop offset="1" stopColor="#718B63"/></linearGradient>
          </defs>
          <rect width="1000" height="420" fill="url(#sq-topsoil)" opacity=".9"/>
          <path d="M-40 345C150 260 230 370 390 290S630 190 740 275S900 340 1040 210" fill="none" stroke="#344E3C" strokeWidth="104" opacity=".45"/>
          <path d="M-40 337C150 252 230 362 390 282S630 182 740 267S900 332 1040 202" fill="none" stroke="url(#sq-path)" strokeWidth="78" opacity=".9"/>
          <path d="M-40 337C150 252 230 362 390 282S630 182 740 267S900 332 1040 202" fill="none" stroke="#DCE5D1" strokeWidth="2" strokeDasharray="3 13" opacity=".5"/>
          <g fill="none" strokeLinecap="round">
            <path d="M0 38C110 80 58 126 145 145S205 205 145 245M1000 22C900 72 948 120 860 145S805 205 865 248" stroke="#365B43" strokeWidth="11"/>
            <path d="M0 38C110 80 58 126 145 145S205 205 145 245M1000 22C900 72 948 120 860 145S805 205 865 248" stroke="#B8C49A" strokeWidth="3"/>
            <path d="M145 145Q260 110 310 185T450 210M865 145Q750 110 690 185T550 210" stroke="#496B4C" strokeWidth="5"/>
          </g>
          <g fill="#718B63" stroke="#4F6748" strokeWidth="2">
            <path d="M45 70q-45-42-52-7q21 33 52 7M95 112q43-41 51-7q-21 33-51 7M148 177q-42-35-48-2q23 29 48 2M950 70q45-42 52-7q-21 33-52 7M905 112q-43-41-51-7q21 33 51 7M852 177q42-35 48-2q-23 29-48 2"/>
          </g>
          <g fill="#C6A981" stroke="#536B4B" strokeWidth="2" opacity=".9"><ellipse cx="90" cy="300" rx="24" ry="12" transform="rotate(-20 90 300)"/><ellipse cx="905" cy="340" rx="30" ry="13" transform="rotate(15 905 340)"/><ellipse cx="765" cy="85" rx="19" ry="9"/><ellipse cx="250" cy="370" rx="18" ry="8"/></g>
          <g fill="#E9E8D8" opacity=".55"><circle cx="84" cy="296" r="3"/><circle cx="901" cy="336" r="3"/><circle cx="765" cy="82" r="2"/></g>
          <g fill="#718B63"><path d="M30 390q-15-30-23-7q7 21 23 7M50 398q11-34 22-14q-5 22-22 14M965 390q15-30 23-7q-7 21-23 7M945 398q-11-34-22-14q5 22 22 14"/></g>
        </svg>
        <svg viewBox="0 0 1000 420" preserveAspectRatio="none" className="sq-flower-meadow-growth pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          <g fill="none" stroke="#365B43" strokeLinecap="round" strokeWidth={Math.min(7, 2.5 + Math.floor(growthPoints / 40))} opacity=".95">
            {plants.map((plant) => {
              const x = Number(plant.x) * 10;
              const y = Number(plant.y) * 4.2;
              const spread = Math.min(145, 22 + Math.floor(growthPoints / 20) * 9);
              return <g key={plant.id}>
                <path d={`M${x} ${y} C${x-spread*.35} ${y-18} ${x-spread*.8} ${y+8} ${Math.max(20,x-spread)} ${y-12} M${x} ${y} C${x+spread*.35} ${y-24} ${x+spread*.8} ${y+6} ${Math.min(980,x+spread)} ${y-14}`}/>
                {growthPoints >= 20 && <g fill="#B8C49A" stroke="#365B43" strokeWidth="1.5">
                  <path d={`M${x-spread*.55} ${y-8}q-18-24-30-8q12 20 30 8M${x+spread*.55} ${y-10}q18-24 30-8q-12 20-30 8`}/>
                </g>}
                {growthPoints >= 60 && <g fill="#718B5F" stroke="#365B43" strokeWidth="1.5">
                  <path d={`M${x-spread*.9} ${y-12}q-17-22-27-7q11 18 27 7M${x+spread*.9} ${y-14}q17-22 27-7q-11 18-27 7`}/>
                </g>}
              </g>;
            })}
          </g>
        </svg>
        {plants.map((plant) => <button key={plant.id} type="button" onClick={() => setSelectedId(plant.id)} aria-pressed={selectedId === plant.id} title={plant.name} className={`absolute z-10 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border text-3xl transition hover:scale-110 sm:h-[68px] sm:w-[68px] sm:text-4xl ${selectedId === plant.id ? 'border-[#D8B66A] bg-[#F5EEDB]/75 shadow-[0_0_0_5px_rgba(242,211,151,.25),0_8px_16px_rgba(42,32,24,.3)]' : 'border-[#CBD5C0]/45 bg-[#E2E9D8]/35 shadow-[0_5px_12px_rgba(42,32,24,.2)] hover:bg-[#F5EEDB]/65'}`} style={{left:`${plant.x}%`,top:`${plant.y}%`}}><FlowerGlyph name={plant.name}/></button>)}
        {plants.length === 0 && <div className="absolute inset-0 grid place-items-center px-6 text-center text-sm font-semibold text-[#FFF3DB]"><div><Flower2 size={34} className="mx-auto mb-2"/>Your garden is waiting for its first flower.</div></div>}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="flex flex-wrap items-end gap-2">
          <label className="min-w-0 flex-1 text-xs font-semibold text-[#687665]">Choose an unplanted flower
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
      <p className="flex items-center gap-2 text-xs text-[#687665]"><Move size={13}/> Select a flower, then use the arrow controls to arrange it. Uprooting returns it to your unplanted collection.</p>
    </>}
  </section>;
}
