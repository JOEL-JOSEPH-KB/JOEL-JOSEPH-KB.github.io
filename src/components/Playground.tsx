import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { games } from './Games';
import './arcade.css';

export function usePlayground(disabled: boolean) {
  const [project, setProject] = useState(0);
  const [active, setActive] = useState(false);
  const previous = useRef<HTMLElement | null>(null);
  function open() {
    previous.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setActive(true);
  }
  function close() {
    setActive(false);
    requestAnimationFrame(()=>previous.current?.focus({preventScroll:true}));
  }
  useEffect(() => {
    if(active) return;
    const highlight = (event: Event) => {
      if (disabled || (event instanceof PointerEvent && event.pointerType === 'touch')) return;
      const card = event.target instanceof Element && event.target.closest<HTMLElement>('[data-scene]');
      setProject(card ? Number(card.dataset.scene) : 0);
    };
    const clear = () => setProject(0);
    const touchProject = (event: PointerEvent) => {
      if (disabled || event.pointerType !== 'touch') return;
      const card = event.target instanceof Element && event.target.closest<HTMLElement>('[data-scene]');
      setProject(card ? Number(card.dataset.scene) : 0);
    };
    const keys = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat) return;
      if (event.code !== 'Space') return;
      if (event.target instanceof Element && event.target.closest('button,a,input,textarea,select,[contenteditable]')) return;
      event.preventDefault();
      open();
    };
    document.addEventListener('pointerover', highlight);
    document.addEventListener('pointerdown', touchProject);
    document.addEventListener('pointercancel', clear);
    document.addEventListener('focusin', highlight);
    document.addEventListener('focusout', clear);
    document.documentElement.addEventListener('pointerleave', clear);
    window.addEventListener('keydown', keys);
    return () => {
      document.removeEventListener('pointerover', highlight);
      document.removeEventListener('pointerdown', touchProject);
      document.removeEventListener('pointercancel', clear);
      document.removeEventListener('focusin', highlight);
      document.removeEventListener('focusout', clear);
      document.documentElement.removeEventListener('pointerleave', clear);
      window.removeEventListener('keydown', keys);
    };
  }, [active,disabled]);
  return { active, project, open, close };
}

export type Explorer = ReturnType<typeof usePlayground>;

function Emblem({id}:{id:string}) {
  return <svg viewBox="0 0 96 64" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {id==='signal' && <>
      {[9,18,28].map(r=><circle key={r} cx="48" cy="32" r={r} opacity={8/r}/>)}
      <circle cx="48" cy="32" r="5" fill="currentColor"/><circle cx="68" cy="13" r="3" fill="currentColor"/>
      <path d="M12 32h14m44 0h14M48 4v6m0 44v6"/>
    </>}
    {id==='bases' && <g transform="rotate(-24 48 32)">
      <path d="M10 16C38 16 58 48 86 48M10 48C38 48 58 16 86 16" strokeWidth="3"/>
      {[15,23,31,39,57,65,73,81].map(x=><path key={x} d={'M'+x+' '+(32-Math.abs(x-48)*.42)+'v'+Math.abs(x-48)*.84} opacity=".65"/>)}
    </g>}
    {id==='run' && <>
      <path d="M16 50H31V18H54V40H67" strokeDasharray="1 7" strokeWidth="6"/>
      <rect x="57" y="33" width="19" height="13" rx="6" fill="currentColor"/>
      <path d="M77 6l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="currentColor"/>
    </>}
    {id==='echo' && [0,1,2,3].map(i=><g key={i} transform={'translate('+(32+32*(i%2))+' '+(17+30*Math.floor(i/2))+') rotate(-35)'}>
      <rect x="-12" y="-6" width="24" height="12" rx="6" fill="currentColor" fillOpacity={i===1?1:.12}/><circle cx="5" cy="0" r="1"/></g>)}
    {id==='fit' && <><path d="M17 15v38h62V15H65v23H54V26H41v12H30V15z" fill="currentColor" fillOpacity=".14"/>
      <path d="M36 4h24v11H49v6H36z" fill="currentColor"/></>}
    {id==='match' && [-1,1].map(n=><g key={n} transform={'translate('+(48+n*16)+' 32) rotate('+n*13+')'}>
      <rect x="-14" y="-20" width="28" height="40" rx="5" fill="currentColor" fillOpacity=".1"/>
      <path d="M0-10L3-3 9 0 3 3 0 10-3 3-9 0-3-3z" fill="currentColor"/></g>)}
  </svg>;
}

function bestFor(id:string) {
  try { return Number(localStorage.getItem(id+'-best'))||0; } catch { return 0; }
}
const accent = (color:string) => ({'--arc':color} as CSSProperties);

export function Playground({ explorer }: { explorer: Explorer }) {
  const panel = useRef<HTMLDivElement>(null);
  const [choice,select]=useState<number|null>(null);
  const [phase,setPhase]=useState<'ready'|'playing'|'result'>('ready');
  const [result,setResult]=useState({score:0,message:''});
  const [records,setRecords]=useState(()=>games.map(g=>bestFor(g.id)));
  const game=choice===null ? null : games[choice];
  function menu() {select(null);setPhase('ready');}
  function finish(score:number,message:string) {
    if(choice===null || !game) return;
    if(score>records[choice]) {
      setRecords(records.map((n,i)=>i===choice?score:n));
      try { localStorage.setItem(game.id+'-best',String(score)); } catch { /* Session only */ }
    }
    setResult({score,message});
    setPhase('result');
  }
  useEffect(()=>{
    const root=document.documentElement;
    const previous=root.style.overflow;
    root.style.overflow='hidden';
    return ()=>{root.style.overflow=previous;};
  },[]);
  useEffect(()=>{
    const node=panel.current!;
    node.scrollTop=0;
    node.focus({preventScroll:true});
  },[choice,phase]);
  return <div ref={panel} className="arcade" role="dialog" aria-modal="true" aria-label="Let’s play some games" tabIndex={-1}
    onKeyDown={event=>{
      if(event.key==='Escape') game?menu():explorer.close();
      if(event.code==='Space' && event.target===panel.current && !event.repeat) {
        event.preventDefault();
        if(!game) explorer.close();
        else if(phase!=='playing') setPhase('playing');
      }
    }}>
    <div className="arc-wrap">
      <div className="arc-nav">
        {game ? <button onClick={menu}>← All games</button> : <span>✧ &nbsp; Molecular playground</span>}
        <button onClick={explorer.close}>Exit ×</button>
      </div>
      {!game ? <div className="arc-menu">
        <h1>Let’s play some games</h1>
        <p>Six mini-games inspired by my research. Pick one to play.</p>
        <div className="arc-grid">
          {games.map((g,i)=><button key={g.id} style={accent(g.color)} onClick={()=>select(i)}>
            <div><small>0{i+1} / {g.tag}</small><span>↗</span></div>
            <Emblem id={g.id}/>
            <strong>{g.name}</strong>
            <p>{g.hint}</p>
            <small>Best · {records[i] || '—'}</small>
          </button>)}
        </div>
      </div> : <div className="arc-game" data-game={game.id} data-phase={phase} style={accent(game.color)}>
        <small>{game.tag} &nbsp; / &nbsp; Best {records[choice!]}</small>
        <h2>{game.name}</h2>
        {phase==='playing' ? <game.Game finish={finish}/> : <div className="arc-intro">
          <Emblem id={game.id}/>
          {phase==='ready'? <p>{game.rules}</p> : <div role="status"><p>{result.message}</p><strong>{result.score}</strong><p>{result.score>0 && result.score===records[choice!]?'Personal best':'Score'}</p></div>}
          <button className="arc-start" onClick={()=>setPhase('playing')}>{phase==='ready'?'Start game':'Play again'} →</button>
        </div>}
      </div>}
    </div>
  </div>;
}
