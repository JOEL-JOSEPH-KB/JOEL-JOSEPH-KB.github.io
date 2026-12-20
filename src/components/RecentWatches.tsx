/// <reference types="vite/client" />
import { useEffect, useState } from 'react';
import snapshot from '../watches.json';
import { letterboxdUrl } from '../profiles';

type Film = {
  title: string;
  year: string | null;
  link: string;
  watched: string;
  rating: number | null;
  poster: string | null;
};

const diary = 'https://raw.githubusercontent.com/JOEL-JOSEPH-KB/JOEL-JOSEPH-KB.github.io/main/src/watches.json';
const date = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});

export default function RecentWatches() {
  const [films, setFilms] = useState<Film[]>(snapshot);

  useEffect(() => {
    if (import.meta.env.DEV) return;
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch(diary, { signal: controller.signal });
        if (!response.ok) return;
        const entries: Film[] = await response.json();
        if (Array.isArray(entries) && entries.length && entries.every(film =>
          film.link.startsWith(letterboxdUrl + 'film/') && Number.isFinite(Date.parse(film.watched))
        )) setFilms(entries.slice(0, 6));
      } catch {
        // The bundled diary remains available offline.
      }
    }
    void refresh();
    const timer = window.setInterval(refresh, 3600000);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, []);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h3 id="movies-heading" className="text-lg font-bold text-white">Recently watched</h3>
        <a href={letterboxdUrl + 'films/diary/'} target="_blank" rel="noreferrer"
          className="text-sm font-medium text-primary hover:underline">Letterboxd diary ↗</a>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
        {films.map(film => (
          <a key={film.link} href={film.link} target="_blank" rel="noreferrer"
            className="group min-w-0 rounded-lg focus-visible:outline-primary focus-visible:outline-offset-4">
            <div className="relative mb-3 aspect-[2/3] overflow-hidden rounded-lg bg-dark-lighter ring-1 ring-dark-border group-hover:ring-primary">
              <span aria-hidden="true" className="absolute inset-0 grid place-items-center text-3xl">🎬</span>
              {film.poster && <img src={film.poster} alt="" loading="lazy" referrerPolicy="no-referrer"
                className="relative size-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
                onError={event => { event.currentTarget.hidden = true; }} />}
            </div>
            <div className="flex items-center justify-between gap-1 text-xs text-gray-400">
              <span className="text-sm font-bold tracking-wide text-primary"
                aria-label={film.rating ? film.rating + ' out of 5 stars' : 'Unrated'}>
                {film.rating ? '★'.repeat(Math.floor(film.rating)) + (film.rating % 1 ? '½' : '') : 'Unrated'}
              </span>
              {film.year}
            </div>
            <div className="mt-1 text-sm font-semibold text-white group-hover:text-primary">{film.title}</div>
            <time className="text-xs text-gray-400" dateTime={film.watched}>{date.format(new Date(film.watched))}</time>
          </a>
        ))}
      </div>
    </>
  );
}
