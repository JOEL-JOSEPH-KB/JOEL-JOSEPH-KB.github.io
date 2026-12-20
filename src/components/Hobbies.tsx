import { useEffect, useRef, useState } from 'react';
import RecentWatches from './RecentWatches';
import GitHubProjects from './GitHubProjects';

const hobbies = [
  { name: 'Coding', action: 'Explore my GitHub', icon: '💻' },
  { name: 'Movies', action: 'View my movie diary', icon: '🎬' },
] as const;

export default function Hobbies() {
  const dialog = useRef<HTMLDialogElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<'Coding' | 'Movies' | null>(null);

  useEffect(() => {
    if (['#movies', '#hobbies'].includes(window.location.hash)) {
      row.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  }, []);

  useEffect(() => {
    if (active) dialog.current?.showModal();
  }, [active]);

  return (
    <div ref={row} id="hobbies" className="flex flex-wrap items-center gap-3">
      <h3 className="mr-1 text-sm font-medium text-gray-400">Interests</h3>
      {hobbies.map(({ name, action, icon }) => (
        <button key={name} type="button" aria-haspopup="dialog"
          onClick={() => setActive(name)}
          className="group flex cursor-pointer items-center gap-3 rounded-xl border border-primary/40 bg-primary/5 px-4 py-2.5 text-left transition-colors hover:border-primary hover:bg-primary/15 focus-visible:outline-primary focus-visible:outline-offset-4">
          <span aria-hidden="true" className="text-xl">{icon}</span>
          <span>
            <span className="block text-sm font-semibold text-white">{name}</span>
            <span className="block text-xs font-medium text-primary group-hover:underline">{action} →</span>
          </span>
        </button>
      ))}
      <span className="glass flex items-center gap-2 rounded-xl px-4 py-2 text-sm text-gray-300">
        <span aria-hidden="true" className="text-lg">🏸</span> Badminton
      </span>
      <dialog ref={dialog} aria-labelledby="hobby-title" className="hobby-dialog m-auto max-h-[88dvh] w-[94vw] max-w-5xl overflow-y-auto overscroll-contain rounded-2xl border border-dark-border bg-dark text-gray-300 shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
        onClose={() => setActive(null)}
        onKeyDown={event => event.stopPropagation()}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div>
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-dark-border bg-dark px-5 py-3 md:px-7">
            <h3 id="hobby-title" className="text-xl font-bold text-white">
              {active === 'Movies' ? 'My movie diary' : 'My GitHub projects'}
            </h3>
            <button type="button" aria-label="Close" onClick={() => dialog.current?.close()}
              className="size-10 cursor-pointer rounded-full bg-dark-lighter text-2xl hover:text-primary focus-visible:outline-primary">×</button>
          </div>
          <div className="p-5 md:p-7">
            {active === 'Movies' && <RecentWatches />}
            {active === 'Coding' && <GitHubProjects />}
          </div>
        </div>
      </dialog>
    </div>
  );
}
