import { useEffect, useRef, useState } from 'react';

const names = ['Double helix', 'Ligand docking', 'Bacterial capsule', 'DNA cleavage', 'Fluorescent protein & ML', 'Quorum sensing'];

export function usePlayground(disabled: boolean) {
  const [project, setProject] = useState(0);
  const [scene, setScene] = useState<number | null>(null);
  const camera = useRef({ x: 0, y: 0, zoom: 1 });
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

  return { active, scene, project, camera, change, close: () => setScene(null) };
}

export type Explorer = ReturnType<typeof usePlayground>;

export function Playground({ explorer }: { explorer: Explorer }) {
  const { scene, camera, change, close } = explorer;
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = panel.current!;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = 'hidden';
    node.focus({ preventScroll: true });
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      event.preventDefault();
      camera.current.zoom = Math.max(0.45, Math.min(2.3, camera.current.zoom * Math.exp(-event.deltaY * 0.001)));
    };
    node.addEventListener('wheel', wheel, { passive: false });
    return () => {
      root.style.overflow = overflow;
      node.removeEventListener('wheel', wheel);
      camera.current = { x: 0, y: 0, zoom: 1 };
    };
  }, [camera]);

  return (
    <div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Molecular playground"
      className="fixed inset-0 z-50 touch-none select-none cursor-grab active:cursor-grabbing outline-none"
      onPointerDown={event => {
        if (event.target === event.currentTarget) event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={event => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
        camera.current.x += event.movementY * 0.008;
        camera.current.y += event.movementX * 0.008;
      }}>
      <div className="pointer-events-none absolute inset-x-0 top-8 text-center">
        <div className="font-mono uppercase text-xs tracking-widest text-primary">Molecular playground</div>
        <h2 aria-live="polite" className="text-white text-2xl mt-2">{names[scene ?? 0]}</h2>
      </div>
      <div className="absolute bottom-8 inset-x-0 text-center cursor-default">
        <div className="text-sm mb-3">Drag to rotate · Scroll to zoom · Esc to exit</div>
        <div className="inline-flex glass-bright rounded-full items-center [&>button]:px-5 [&>button]:py-3 [&>button]:cursor-pointer [&>button:hover]:text-primary">
          <button aria-label="Previous structure" onClick={() => change(-1)}>←</button>
          <span className="font-mono text-xs">{(scene ?? 0)+1} / {names.length}</span>
          <button aria-label="Next structure" onClick={() => change(1)}>→</button>
          <button onClick={() => { camera.current = { x: 0, y: 0, zoom: 1 }; }}>Reset</button>
          <button onClick={close}>Exit</button>
        </div>
      </div>
    </div>
  );
}
