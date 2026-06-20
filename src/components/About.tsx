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
    degree: '5th Year Integrated M.Sc. (Biological Sciences)',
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
                I am a highly motivated researcher driven by the need to address the growing global challenge of{' '}
                <span className="text-primary font-semibold">antimicrobial resistance and persistence</span>. I strongly
                believe that it's high time we explore and develop alternative therapeutic strategies, such as{' '}
                <span className="text-accent font-semibold">quorum-sensing inhibition</span>,{' '}
                <span className="text-accent font-semibold">phage therapy</span>, and{' '}
                <span className="text-accent font-semibold">recombinant probiotics</span>, which complement or substitute
                traditional antimicrobial drugs.
              </p>
            </AnimatedSection>
            <AnimatedSection delay={0.25}>
              <p className="text-gray-300 text-base md:text-lg leading-relaxed">
                Additionally, I am deeply interested in leveraging{' '}
                <span className="text-accent2 font-semibold">computational tools and machine learning algorithms</span>{' '}
                to study protein structure, interactions, and functions, which are central to virtually all biological
                processes. I am eager to apply my knowledge and skills in both areas to contribute to groundbreaking
                research that offers <span className="text-primary font-semibold">sustainable solutions</span> to pressing
                challenges in medical science.
              </p>
            </AnimatedSection>

            {/* Quick info cards */}
            <AnimatedSection delay={0.35}>
              <div className="grid sm:grid-cols-3 gap-4 mt-8">
                {[
                  { icon: '📧', label: 'Email', value: 'joeljosephkb@gmail.com', href: 'mailto:joeljosephkb@gmail.com' },
                  { icon: '📧', label: 'Institutional', value: 'joeljoseph.kb@niser.ac.in', href: 'mailto:joeljoseph.kb@niser.ac.in' },
                  { icon: '📱', label: 'Phone', value: '+91-8137089981', href: 'tel:+918137089981' },
                ].map((info) => (
                  <a
                    key={info.label}
                    href={info.href}
                    className="glass rounded-xl p-4 card-hover block group"
                  >
                    <span className="text-xl mb-2 block">{info.icon}</span>
                    <span className="text-xs text-gray-500 block">{info.label}</span>
                    <span className="text-xs text-gray-300 group-hover:text-primary transition-colors break-all">{info.value}</span>
                  </a>
                ))}
              </div>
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
