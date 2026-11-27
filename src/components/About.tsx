import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

function AnimatedSection({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
      transition={{ duration: 0.7, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const education = [
  {
    institution: 'National Institute of Science Education and Research, Bhubaneswar',
    degree: 'Integrated M.Sc. in Life Sciences',
    minor: 'Minor in Computer Sciences',
    year: '2021–2026',
    score: 'CGPA: 8.48',
    icon: '🏛️',
  },
  {
    institution: 'Seventh-Day Adventist Higher Secondary School, Kochi',
    degree: 'Indian School Certificate (ISC)',
    year: '2021',
    score: 'Percentage: 91.6%',
    icon: '🎓',
  },
  {
    institution: 'Seventh-Day Adventist Higher Secondary School, Kochi',
    degree: 'Indian Council of Secondary Education (ICSE)',
    year: '2019',
    score: 'Percentage: 91.8%',
    icon: '📚',
  },
];

export default function About() {
  return (
    <section id="about" className="relative py-28 px-6">
      <div className="max-w-7xl mx-auto">
        <AnimatedSection>
          <div className="flex items-center gap-4 mb-4">
            <span className="text-primary font-mono text-sm">01.</span>
            <h2 className="text-3xl md:text-5xl font-bold text-white">About Me</h2>
            <div className="hidden md:block flex-1 h-px bg-dark-border" />
          </div>
        </AnimatedSection>

        <div className="grid lg:grid-cols-5 gap-14 mt-14">
          {/* Bio */}
          <div className="lg:col-span-3 space-y-5">
            <AnimatedSection delay={0.15}>
              <p className="text-gray-300 text-base md:text-lg leading-relaxed">
                My research spans <span className="text-primary font-semibold">antimicrobial resistance</span>,
                bacterial quorum sensing, and computational biology. For my master’s thesis at NISER, I investigated
                MarA inhibitors and studied clinical isolates of <em>Klebsiella pneumoniae</em>.
              </p>
            </AnimatedSection>
            <AnimatedSection delay={0.25}>
              <p className="text-gray-300 text-base md:text-lg leading-relaxed">
                I also use <span className="text-accent2 font-semibold">machine learning</span> to study proteins.
                At the 2025 Northern Lights Deep Learning Conference, I presented co-first-author work on predicting
                fluorescent protein oligomeric states from amino acid sequences.
              </p>
            </AnimatedSection>

          </div>

          {/* Education */}
          <div className="lg:col-span-2">
            <AnimatedSection delay={0.2}>
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <span className="text-2xl">🎓</span> Education
              </h3>
            </AnimatedSection>
            <div className="space-y-4">
              {education.map((edu, i) => (
                <AnimatedSection key={i} delay={0.3 + i * 0.1}>
                  <div className="glass rounded-xl p-5 card-hover relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-primary to-accent" />
                    <div className="pl-3">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <span className="text-lg">{edu.icon}</span>
                        <span className="text-xs font-mono text-primary bg-primary/10 px-2 py-0.5 rounded-full flex-shrink-0">
                          {edu.year}
                        </span>
                      </div>
                      <h4 className="text-sm font-semibold text-white mb-1">{edu.degree}</h4>
                      {edu.minor && <p className="text-xs text-gray-400 mb-1">{edu.minor}</p>}
                      <p className="text-xs text-gray-400 mb-2">{edu.institution}</p>
                      <span className="text-xs font-mono text-bio-cyan font-semibold">{edu.score}</span>
                    </div>
                  </div>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
