import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

const awards = [
  {
    title: 'Qualified for UGC-JRF with AIR 69 in the Joint CSIR-UGC NET, June 2025',
    icon: '🏆',
    color: '#f59e0b',
    category: 'National Exam',
  },
  {
    title: 'DISHA Fellowship, Department of Atomic Energy, 2021–2026',
    icon: '🎖️',
    color: '#10b981',
    category: 'Fellowship',
  },
  {
    title: 'AIR-166 in NEST (National Entrance Screening Test) 2021',
    icon: '🥇',
    color: '#06b6d4',
    category: 'National Exam',
  },
  {
    title: 'AIR-2058 in IAT (IISER Aptitude Test) 2021',
    icon: '🎯',
    color: '#8b5cf6',
    category: 'National Exam',
  },
  {
    title: 'IASc–INSA–NASI Summer Research Fellowship Programme, 2024',
    icon: '🔬',
    color: '#10b981',
    category: 'Fellowship',
  },
  {
    title: 'Best Poster Award — International Conference on Biofilms and Biofouling Control (BBC-2024), BARC IGCAR-Kalpakkam',
    icon: '🏅',
    color: '#f59e0b',
    category: 'Conference Award',
  },
  {
    title: 'Qualified GATE-XL 2025',
    icon: '✅',
    color: '#06b6d4',
    category: 'National Exam',
  },
];

export default function Awards() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section id="awards" className="relative py-28 px-6">
      <div className="max-w-6xl mx-auto" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
        >
          <div className="flex items-center gap-4 mb-4">
            <span className="text-primary font-mono text-sm">05.</span>
            <h2 className="text-3xl md:text-5xl font-bold text-white">Honours & Awards</h2>
            <div className="hidden md:block flex-1 h-px bg-dark-border" />
          </div>
          <p className="text-gray-500 text-base md:text-lg max-w-2xl mt-4 mb-14">
            Recognitions, fellowships, and academic achievements.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {awards.map((award, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
              transition={{ duration: 0.6, delay: 0.15 + i * 0.08 }}
              className="glass rounded-2xl p-6 card-hover group relative overflow-hidden"
            >
              {/* Subtle top accent */}
              <div
                className="absolute top-0 left-0 right-0 h-px"
                style={{ background: `linear-gradient(90deg, transparent, ${award.color}60, transparent)` }}
              />

              {/* Hover glow */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-[0.04] transition-opacity duration-500"
                style={{ background: `radial-gradient(circle at 50% 0%, ${award.color}, transparent 70%)` }}
              />

              <div className="relative z-10">
                <div className="flex items-start gap-3 mb-3">
                  <span className="text-2xl flex-shrink-0">{award.icon}</span>
                  <span
                    className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full mt-1"
                    style={{
                      color: `color-mix(in srgb, ${award.color} var(--label-accent-weight), var(--label-ink))`,
                      backgroundColor: `${award.color}12`,
                      border: `1px solid ${award.color}25`,
                    }}
                  >
                    {award.category}
                  </span>
                </div>
                <p className="text-sm text-gray-300 leading-relaxed group-hover:text-white transition-colors">
                  {award.title}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
