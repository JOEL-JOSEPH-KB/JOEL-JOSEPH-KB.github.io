import { useEffect, useRef, useState } from 'react';

const names = ['Double helix', 'Ligand docking', 'Bacterial capsule', 'DNA cleavage', 'Fluorescent protein & ML', 'Quorum sensing'];

export function usePlayground(disabled: boolean) {
  const [project, setProject] = useState(0);
  const [scene, setScene] = useState<number | null>(null);
  const camera = useRef({ x: 0, y: 0, zoom: 1 });
  const field = useRef({ x: 0, y: 0, tool: 0, pulse: 0, paused: false });
  const active = scene !== null;
  const change = (direction: number) => setScene(previous =>
    previous === null ? null : (previous + direction + names.length) % names.length);

  useEffect(() => {
    if (disabled) {
      setScene(null);
      return;
    }
    const highlight = (event: Event) => {
      if (event instanceof PointerEvent && event.pointerType === 'touch') return;
      const card = event.target instanceof Element && event.target.closest<HTMLElement>('[data-scene]');
      setProject(card ? Number(card.dataset.scene) : 0);
    };
    const clear = () => setProject(0);
    const keys = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (active && event.key === 'Escape') {
        setScene(null);
      } else if (active && ['ArrowLeft','ArrowRight'].includes(event.key)) {
        event.preventDefault();
        change(event.key === 'ArrowLeft' ? -1 : 1);
      } else if (event.code === 'Space' && !event.repeat && !event.shiftKey) {
        if (event.target instanceof Element && event.target.closest('button,a,input,textarea,select,[contenteditable]')) return;
        event.preventDefault();
        setScene(active ? null : project);
      }
    };
    document.addEventListener('pointerover', highlight);
    document.addEventListener('focusin', highlight);
    document.addEventListener('focusout', clear);
    document.documentElement.addEventListener('pointerleave', clear);
    window.addEventListener('keydown', keys);
    return () => {
      document.removeEventListener('pointerover', highlight);
      document.removeEventListener('focusin', highlight);
      document.removeEventListener('focusout', clear);
      document.documentElement.removeEventListener('pointerleave', clear);
      window.removeEventListener('keydown', keys);
    };
  }, [active, disabled, project]);

  return { active, scene, project, camera, field, change, open: () => setScene(0), close: () => setScene(null) };
}

export type Explorer = ReturnType<typeof usePlayground>;

const tools = ['Rotate', 'Attract', 'Vortex', 'Burst'];
const hints = ['Drag to rotate or tap to send a shockwave', 'Hold and drag to gather particles', 'Hold and drag to twist the structure', 'Tap anywhere to send a shockwave'];

function SignalHunt({ pulse, end }: { pulse: (x: number, y: number) => void; end: () => void }) {
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => {
    try { return Number(localStorage.getItem('signal-best')) || 0; } catch { return 0; }
  });
  const [seconds, setSeconds] = useState(20);
  const [round, setRound] = useState(0);
  const [spot, setSpot] = useState([50, 50]);
  const deadline = useRef(0);
  useEffect(() => {
    deadline.current = performance.now() + 20000;
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline.current - performance.now()) / 1000));
      setSeconds(left);
      if (!left) clearInterval(timer);
    }, 100);
    return () => clearInterval(timer);
  }, [round]);
  return (
    <div className="hunt">
      {seconds > 0 ? <>
        <div className="hunt-score">Catch the gold signal <b>{score} hits</b> {seconds}s</div>
        <div className="hunt-area">
          <button className="signal" aria-label="Catch signal" style={{ left: spot[0]+'%', top: spot[1]+'%' }}
            onClick={event => {
              if (performance.now() >= deadline.current) return;
              const box = event.currentTarget.getBoundingClientRect();
              pulse(box.left+box.width/2, box.top+box.height/2);
              const next = score + 1;
              setScore(next);
              if (next > best) {
                setBest(next);
                try { localStorage.setItem('signal-best', String(next)); } catch { /* Session only */ }
              }
              setSpot([spot[0] >= 50 ? 9+Math.random()*33 : 58+Math.random()*33, 10+Math.random()*80]);
            }} />
        </div>
      </> : <div className="hunt-result">
        <p>Signal hunt &middot; Personal best {best}</p>
        <strong>{score} hits</strong>
        <button onClick={() => { setScore(0); setSeconds(20); setRound(round+1); }}>Play again</button>
      </div>}
      <button className="hunt-end" onClick={end}>Back to free play</button>
    </div>
  );
}

export function Playground({ explorer }: { explorer: Explorer }) {
  const { scene, camera, field, change, close } = explorer;
  const panel = useRef<HTMLDivElement>(null);
  const drag = useRef({ x: 0, y: 0, moved: false });
  const [mode, setMode] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hunt, setHunt] = useState(false);
  function point(x: number, y: number) {
    field.current.x = 2*x/window.innerWidth-1;
    field.current.y = 1-2*y/window.innerHeight;
  }
  function pulse(x: number, y: number) {
    point(x,y);
    field.current.pulse++;
  }
  function reset() {
    camera.current = { x: 0, y: 0, zoom: 1 };
    field.current.tool = 0;
    field.current.paused = false;
    setMode(0);
    setPaused(false);
  }
  function zoom(factor: number) {
    camera.current.zoom = Math.max(0.45, Math.min(2.1, camera.current.zoom*factor));
  }
  useEffect(() => {
    const node = panel.current!;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = 'hidden';
    node.focus({ preventScroll: true });
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      event.preventDefault();
      zoom(Math.exp(-event.deltaY * 0.001));
    };
    node.addEventListener('wheel', wheel, { passive: false });
    return () => {
      root.style.overflow = overflow;
      node.removeEventListener('wheel', wheel);
      camera.current = { x: 0, y: 0, zoom: 1 };
      field.current.tool = 0;
      field.current.paused = false;
    };
  }, [camera, field]);

  return (
    <div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Molecular playground"
      className="lab" data-hunt={hunt}>
      <div className="lab-stage" aria-hidden="true"
        style={{cursor: mode ? 'crosshair' : 'grab'}}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          panel.current?.focus({ preventScroll: true });
          event.currentTarget.setPointerCapture(event.pointerId);
          const {clientX:x,clientY:y} = event;
          drag.current = { x, y, moved: false };
          point(x,y);
          if (mode === 3) pulse(x,y);
          else field.current.tool = mode;
        }}
        onPointerMove={event => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
          const d = drag.current;
          const dx = event.clientX-d.x, dy = event.clientY-d.y;
          if (Math.abs(dx)+Math.abs(dy)>2) d.moved = true;
          if (!mode) {
            camera.current.x += dy*0.008;
            camera.current.y += dx*0.008;
          }
          d.x = event.clientX;
          d.y = event.clientY;
          point(d.x,d.y);
        }}
        onPointerUp={event => {
          if (event.isPrimary && !mode && !drag.current.moved) pulse(event.clientX,event.clientY);
        }}
        onLostPointerCapture={() => { field.current.tool = 0; }} />
      <header className="lab-top">
        <span className="lab-brand"><i /> Molecular playground</span>
        <button onClick={close}>Exit <kbd>Esc</kbd></button>
      </header>
      {hunt ? <SignalHunt pulse={pulse} end={() => setHunt(false)} /> : <>
        <div className="lab-title">
          <small>0{(scene ?? 0)+1} / 06</small>
          <h2 aria-live="polite">{names[scene ?? 0]}</h2>
        </div>
        <div className="lab-side">
          <button aria-label="Zoom in" onClick={() => zoom(1.2)}>+</button>
          <button aria-label="Zoom out" onClick={() => zoom(1/1.2)}>&minus;</button>
          <button aria-label="Reset view" title="Reset view" onClick={reset}>&#8634;</button>
        </div>
        <div className="lab-bottom">
          <p>{hints[mode]}</p>
          <div className="lab-tools">
            {tools.map((name, i) => <button key={name} aria-pressed={mode===i} onClick={() => setMode(i)}>{name}</button>)}
          </div>
          <div className="lab-actions">
            <button aria-label="Previous structure" onClick={() => change(-1)}>&larr;</button>
            <button onClick={() => { field.current.paused = !paused; setPaused(!paused); }}>{paused ? 'Resume' : 'Pause'}</button>
            <button className="challenge" onClick={() => { reset(); setHunt(true); }}>Signal hunt &middot; 20s</button>
            <button aria-label="Next structure" onClick={() => change(1)}>&rarr;</button>
          </div>
        </div>
      </>}
    </div>
  );
}
