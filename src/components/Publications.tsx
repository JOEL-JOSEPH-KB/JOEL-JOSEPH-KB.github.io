import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

const publications = [
  {
    authors: 'Rajeev AK, Joseph J K B, Mishra S.',
    title: 'Predicting oligomeric states of fluorescent proteins using Mamba.',
    journal: 'Proceedings of the 6th Northern Lights Deep Learning Conference (NLDL). PMLR 265:204-212, 2025.',
    url: 'https://proceedings.mlr.press/v265/rajeev25a.html',
    highlight: true,
    tags: ['Co-first Author', 'Deep Learning', 'Protein Prediction'],
  },
];

export default function Publications() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section id="publications" className="relative py-28 px-6">
      <div className="max-w-6xl mx-auto" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
        >
          <div className="flex items-center gap-4 mb-4">
            <span className="text-primary font-mono text-sm">04.</span>
            <h2 className="text-3xl md:text-5xl font-bold text-white">Publications</h2>
            <div className="hidden md:block flex-1 h-px bg-dark-border" />
          </div>
          <p className="text-gray-500 text-base md:text-lg max-w-2xl mt-4 mb-14">
            Peer-reviewed publications and conference proceedings.
          </p>
        </motion.div>

        <div className="space-y-6">
          {publications.map((pub, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.2 + i * 0.15 }}
            >
              <a
                href={pub.url}
                target="_blank"
                rel="noreferrer"
                className="block glass rounded-2xl p-8 card-hover group relative overflow-hidden"
              >
                {/* Highlight accent */}
                {pub.highlight && (
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-accent to-accent2" />
                )}

                <div className="flex items-start gap-5">
                  <div className="flex-shrink-0 mt-1">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-2xl">
                      📄
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap gap-2 mb-3">
                      {pub.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold text-primary bg-primary/10 border border-primary/20"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <p className="text-gray-300 text-sm md:text-base leading-relaxed mb-2">
                      <span className="text-gray-500">{pub.authors}</span>{' '}
                      <span className="text-white font-semibold group-hover:text-primary transition-colors">
                        {pub.title}
                      </span>{' '}
                      <span className="text-gray-400 italic">{pub.journal}</span>
                    </p>
                    <div className="flex items-center gap-2 text-accent text-xs font-mono group-hover:underline">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                        <polyline points="15 3 21 3 21 9" />
                        <line x1="10" y1="14" x2="21" y2="3" />
                      </svg>
                      View Paper
                    </div>
                  </div>
                </div>
              </a>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
