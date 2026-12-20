import { motion } from 'framer-motion';
import { letterboxdUrl } from '../profiles';

export default function Footer({ open }: { open?: () => void }) {
  return (
    <footer className="relative py-10 px-6 border-t border-dark-border">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <motion.a
            href="#home"
            className="text-xl font-bold gradient-text-bio font-serif"
            whileHover={{ scale: 1.05 }}
          >
            Joel Joseph K B
          </motion.a>

          <p className="text-gray-600 text-sm text-center">
            🧬 Researcher · Biologist · Computational Enthusiast · {new Date().getFullYear()}
          </p>

          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
            {[
              { label: 'GitHub', url: 'https://github.com/JOEL-JOSEPH-KB' },
              { label: 'Google Scholar', url: 'https://scholar.google.com/citations?hl=en&user=-YT_RSQAAAAJ' },
              { label: 'Letterboxd', url: letterboxdUrl },
              { label: 'Email', url: 'mailto:joeljosephkb@gmail.com' },
            ].map((link) => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="text-gray-600 hover:text-primary text-sm transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
      {open && (
        <button type="button" className="play-hint" onClick={open}>
          <span aria-hidden="true">&#10023;</span> Play science mini-games <kbd>Space</kbd>
        </button>
      )}
    </footer>
  );
}
