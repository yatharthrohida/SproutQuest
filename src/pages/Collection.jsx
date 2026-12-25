import { useCallback,useEffect,useState } from 'react';
import { Flower2, LockKeyhole, Sparkles, Sprout } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import { getLocalDateString,habitsApi } from '../services/api';

const plants=[
 {name:'First Sprout',kind:'Starter plant',points:0,icon:'🌱',description:'Your first sign of growth.'},
 {name:'Daisy Patch',kind:'Wildflower',points:50,icon:'🌼',description:'A little consistency goes a long way.'},
 {name:'Lavender',kind:'Herb',points:150,icon:'🪻',description:'A calm garden grows from steady effort.'},
 {name:'Sunflower',kind:'Blooming plant',points:300,icon:'🌻',description:'Keep reaching for the light.'},
 {name:'Cherry Blossom',kind:'Ornamental tree',points:600,icon:'🌸',description:'A beautiful reward for showing up.'},
 {name:'Golden Oak',kind:'Rare tree',points:1000,icon:'🌳',description:'A mighty milestone in your journey.'},
];
export default function Collection(){
 const [progress,setProgress]=useState({totalGrowthPoints:0,currentStreak:0}),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const load=useCallback(async()=>{setLoading(true);try{const r=await habitsApi.getProgress(getLocalDateString());setProgress(r.progress||{totalGrowthPoints:0,currentStreak:0});setError('');}catch(e){setError(e.message||'Could not load collection.');}finally{setLoading(false);}},[]);
 useEffect(()=>{load();},[load]);
 const points=progress.totalGrowthPoints||0,unlocked=plants.filter(p=>points>=p.points).length;
 return <PageLayout eyebrow="YOUR LITTLE WORLD" title="Plant Collection" description="A growing collection of plants, earned one completed habit at a time."><div className="grid grid-cols-2 gap-3 sm:grid-cols-3"><div className="rounded-2xl border border-[var(--sq-border)] bg-[var(--sq-cream)] p-4"><p className="text-xs text-[var(--sq-text-muted)]">Plants unlocked</p><p className="mt-1 font-display text-3xl font-bold text-[var(--sq-burgundy)]">{loading?'—':unlocked}/{plants.length}</p></div><div className="rounded-2xl border border-[var(--sq-border)] bg-[var(--sq-cream)] p-4"><p className="text-xs text-[var(--sq-text-muted)]">Growth points</p><p className="mt-1 font-display text-3xl font-bold text-[var(--sq-burgundy)]">{loading?'—':points.toLocaleString()}</p></div></div>{error&&<p role="alert" className="text-sm text-[var(--sq-error)]">{error}</p>}
 <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{plants.map((p,i)=>{const open=points>=p.points;const next=plants.find(x=>x.points>points);return <article key={p.name} className={`relative overflow-hidden rounded-3xl border p-5 shadow-[var(--sq-shadow-soft)] ${open?'border-[var(--sq-gold)]/50 bg-[var(--sq-cream)]':'border-[var(--sq-border)] bg-[var(--sq-cream)]/65'}`}><div className="flex items-start justify-between"><div className={`flex h-16 w-16 items-center justify-center rounded-2xl text-4xl ${open?'bg-[var(--sq-sage-soft)]':'bg-[var(--sq-blush)]/30 grayscale'}`}>{open?p.icon:'❔'}</div>{open?<span className="rounded-full bg-[var(--sq-sage-soft)] px-2.5 py-1 text-[10px] font-bold uppercase text-[var(--sq-burgundy)]"><Sparkles className="mr-1 inline h-3 w-3"/>Unlocked</span>:<LockKeyhole className="h-4 w-4 text-[var(--sq-text-muted)]"/>}</div><h2 className="mt-4 font-display text-lg font-bold text-[var(--sq-burgundy)]">{open?p.name:'Mystery plant'}</h2><p className="text-xs text-[var(--sq-text-muted)]">{open?p.kind:'Keep earning to discover this plant'}</p><p className="mt-3 text-sm text-[var(--sq-text-muted)]">{open?p.description:`Unlock at ${p.points.toLocaleString()} growth points`}</p></article>})}</div>
 {next&&<p className="text-center text-xs text-[var(--sq-text-muted)]"><Sprout className="mr-1 inline h-4 w-4"/>Next discovery at {next.points.toLocaleString()} growth points · {Math.max(0,next.points-points)} to go</p>}</PageLayout>;
}
