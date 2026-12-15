import { motion, useInView } from 'framer-motion';
import { useRef, useState } from 'react';

const projects = [
  {
    title: 'Targeting MarA-Driven Multidrug Resistance through Repurposed Small-Molecule Inhibitors',
    period: '2025–Present',
    color: '#ef4444',
    emoji: '💊',
    details: [
      'Master’s thesis project combining virtual screening with experimental evaluation of candidate MarA inhibitors in Enterobacter cloacae.',
      'Supervised by Dr. Harapriya Mohapatra at NISER.',
    ],
    tags: ['Drug Repurposing', 'Molecular Dynamics', 'MarA'],
  },
  {
    title: 'Exploring Gene Deletion Strategies in Clinical Isolates of Klebsiella pneumoniae',
    period: '2024–2026',
    color: '#f59e0b',
    emoji: '🔬',
    details: [
      'Master’s thesis project on gene deletion in clinical isolates of Klebsiella pneumoniae.',
      'Supervised by Dr. Harapriya Mohapatra at NISER.',
    ],
    tags: ['Clinical Isolates', 'Microbial Genetics', 'Master’s Thesis'],
  },
  {
    title: 'Cloning, Purification, and Characterization of a Novel Nuclease from Uropathogenic Klebsiella pneumoniae',
    period: '2024',
    color: '#06b6d4',
    emoji: '🧬',
    details: [
      'Characterized a novel nuclease from uropathogenic Klebsiella pneumoniae.',
      'Completed at CSIR-IMTECH through the IASc–INSA–NASI Summer Research Fellowship Programme under Dr. Easa Naga Malleswari.',
    ],
    tags: ['Protein Purification', 'Klebsiella pneumoniae', 'Nuclease'],
  },
  {
    title: 'Predicting Fluorescent Protein Oligomeric State Using Machine Learning',
    period: '2024',
    color: '#8b5cf6',
    emoji: '🤖',
    details: [
      'Developed a Mamba-based model to predict fluorescent protein oligomeric states from amino acid sequences.',
      'Co-first author and oral and poster presenter at the 2025 Northern Lights Deep Learning Conference in Norway.',
      'Supervised by Dr. Subhanker Mishra at NISER.',
    ],
    tags: ['Machine Learning', 'Mamba Architecture', 'Protein Prediction'],
  },
  {
    title: 'Quorum Sensing as a Therapeutic Approach for Cholera',
    period: '2022',
    color: '#10b981',
    emoji: '🧫',
    details: [
      'Demonstrated proof of concept for dispersing Vibrio cholerae biofilms through quorum sensing.',
      'Supervised by Dr. Harapriya Mohapatra and Dr. Ramanujam Srinivasan at NISER.',
      'Won the Best Poster Award at the 2024 International Conference on Biofilms and Biofouling Control.',
    ],
    tags: ['Quorum Sensing', 'Vibrio cholerae', 'Biofilms'],
  },
];

function ProjectCard({ project, index }: { project: typeof projects[0]; index: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
      animate={isInView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.7, delay: index * 0.1 }}
      className="relative"
    >
      {/* Timeline connector */}
      <div className="absolute left-0 md:left-1/2 top-0 bottom-0 w-px hidden md:block">
        <div className="w-full h-full timeline-line opacity-20" />
      </div>

      <div className={`md:grid md:grid-cols-2 gap-8 items-start ${index % 2 === 0 ? '' : 'md:direction-rtl'}`}>
        {/* Timeline dot */}
        <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 top-6 z-10">
          <div
            className="w-4 h-4 rounded-full border-2"
            style={{ borderColor: project.color, backgroundColor: `${project.color}33` }}
          />
        </div>

        {/* Card */}
        <div className={`${index % 2 === 0 ? 'md:col-start-1 md:pr-12' : 'md:col-start-2 md:pl-12'} col-span-1`}>
          <div
            className="glass rounded-2xl overflow-hidden card-hover cursor-pointer group"
            data-scene={index + 1}
            onClick={() => setExpanded(!expanded)}
            style={{ direction: 'ltr' }}
          >
            {/* Top accent */}
            <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, ${project.color}, ${project.color}44)` }} />

            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <span className="text-3xl">{project.emoji}</span>
                <span
                  className="text-xs font-mono px-3 py-1 rounded-full"
                  style={{ color: `color-mix(in srgb, ${project.color} var(--label-accent-weight), var(--label-ink))`, backgroundColor: `${project.color}15`, border: `1px solid ${project.color}30` }}
                >
                  {project.period}
                </span>
              </div>

              <h3 className="text-base font-bold text-white mb-4 leading-snug group-hover:text-primary transition-colors">
                {project.title}
              </h3>

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mb-4">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-full text-[10px] font-mono"
                    style={{ color: `color-mix(in srgb, ${project.color} var(--label-accent-weight), var(--label-ink))`, borderColor: `${project.color}25`, border: '1px solid', backgroundColor: `${project.color}08` }}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Expandable details */}
              <motion.div
                aria-hidden={!expanded}
                initial={false}
                animate={{ height: expanded ? 'auto' : 0, opacity: expanded ? 1 : 0 }}
                transition={{ duration: 0.4 }}
                className="overflow-hidden"
              >
                <ul className="space-y-2 mb-4">
                  {project.details.map((detail, i) => (
                    <li key={i} className="text-gray-400 text-sm leading-relaxed flex gap-2">
                      <span className="text-primary mt-1 flex-shrink-0">▸</span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>

              <button
                aria-expanded={expanded}
                className="text-xs font-medium flex items-center gap-1 transition-colors"
                style={{ color: `color-mix(in srgb, ${project.color} var(--label-accent-weight), var(--label-ink))` }}
              >
                {expanded ? 'Show Less' : 'Read More'}
                <motion.span animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.3 }}>
                  ▾
                </motion.span>
              </button>
            </div>
          </div>
        </div>

        {/* Spacer for alternating layout */}
        <div className={`hidden md:block ${index % 2 === 0 ? 'md:col-start-2' : 'md:col-start-1'}`} />
      </div>
    </motion.div>
  );
}

export default function Research() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section id="research" className="relative py-28 px-6">
      <div className="max-w-6xl mx-auto" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
        >
          <div className="flex items-center gap-4 mb-4">
            <span className="text-primary font-mono text-sm">02.</span>
            <h2 className="text-3xl md:text-5xl font-bold text-white">Research Projects</h2>
            <div className="hidden md:block flex-1 h-px bg-dark-border" />
          </div>
          <p className="text-gray-500 text-base md:text-lg max-w-3xl mt-4 mb-16">
            From quorum sensing therapeutics to machine learning for protein prediction — my research
            spans both wet lab and computational biology.
          </p>
        </motion.div>

        <div className="space-y-8 relative">
          {projects.map((project, i) => (
            <ProjectCard key={project.title} project={project} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
