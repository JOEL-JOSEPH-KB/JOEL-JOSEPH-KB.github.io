import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

const skillCategories = [
  {
    title: 'Wet Lab Skills',
    icon: '🧪',
    color: '#10b981',
    skills: [
      'Molecular Cloning',
      'RNA Isolation & qRT-PCR',
      'Primer Designing',
      'Biofilm Assays',
      'Whole Cell Biosensor Assays',
      'Biphasic Killing Curve for Persister Identification',
      'Ni-NTA Protein Purification',
      'Basic Microbiology Techniques',
    ],
  },
  {
    title: 'Computational Skills',
    icon: '💻',
    color: '#8b5cf6',
    skills: [
      'Python',
      'Machine Learning',
      'AutoDock',
      'Molecular Dynamics Simulations',
      'High-Performance Computing',
      'FIJI ImageJ',
      'PyMOL',
      'Bioinformatics Tools',
      '3D Parametric Modelling (Fusion 360)',
    ],
  },
  {
    title: 'Languages',
    icon: '🌐',
    color: '#06b6d4',
    skills: ['English', 'Malayalam', 'Hindi'],
  },
];

const coursework = [
  'Microbiology', 'Biochemistry', 'Molecular Biology', 'Cell Biology', 'Ecology',
  'Animal Physiology', 'Plant Physiology', 'Theory of Computation', 'Discrete Structures in Computation',
  'Design and Analysis of Algorithms', 'Machine Learning', 'Evolutionary Biology', 'Genetics',
  'Immunology', 'Complexity Theory', 'Biotechniques', 'Biophysics', 'Developmental Biology',
  'Quantitative and Systems Biology', 'Bioinformatics', 'Enzymology', 'Virology', 'Parametric Algorithms',
];

const interests = [
  { icon: '💻', label: 'Coding' },
  { icon: '🏸', label: 'Badminton' },
  { icon: '🎬', label: 'Movies' },
];

export default function Skills() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section id="skills" className="relative py-28 px-6">
      <div className="max-w-7xl mx-auto" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
        >
          <div className="flex items-center gap-4 mb-4">
            <span className="text-primary font-mono text-sm">03.</span>
            <h2 className="text-3xl md:text-5xl font-bold text-white">Skills & Expertise</h2>
            <div className="hidden md:block flex-1 h-px bg-dark-border" />
          </div>
          <p className="text-gray-500 text-base md:text-lg max-w-2xl mt-4 mb-14">
            A multidisciplinary toolkit spanning wet-lab biology, computational methods, and programming.
          </p>
        </motion.div>

        {/* Main Skill Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-14">
          {skillCategories.map((cat, catIndex) => (
            <motion.div
              key={cat.title}
              initial={{ opacity: 0, y: 50 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 + catIndex * 0.12 }}
              className="glass rounded-2xl p-7 card-hover group relative overflow-hidden"
            >
              {/* Background glow on hover */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-[0.03] transition-opacity duration-500"
                style={{ background: `radial-gradient(circle at 50% 0%, ${cat.color}, transparent 70%)` }}
              />

              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-3xl">{cat.icon}</span>
                  <h3 className="text-lg font-bold text-white">{cat.title}</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {cat.skills.map((skill, i) => (
                    <motion.span
                      key={skill}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={isInView ? { opacity: 1, scale: 1 } : {}}
                      transition={{ delay: 0.4 + catIndex * 0.1 + i * 0.05 }}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-300 hover:scale-105 cursor-default"
                      style={{
                        color: `color-mix(in srgb, ${cat.color} var(--label-accent-weight), var(--label-ink))`,
                        borderColor: `${cat.color}25`,
                        backgroundColor: `${cat.color}08`,
                      }}
                    >
                      {skill}
                    </motion.span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Relevant Coursework */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="glass rounded-2xl p-7 mb-8"
        >
          <h3 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
            <span className="text-2xl">📖</span> Relevant Coursework
          </h3>
          <div className="flex flex-wrap gap-2">
            {coursework.map((course, i) => (
              <motion.span
                key={course}
                initial={{ opacity: 0 }}
                animate={isInView ? { opacity: 1 } : {}}
                transition={{ delay: 0.6 + i * 0.02 }}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-400 bg-dark-lighter border border-dark-border hover:border-primary/30 hover:text-primary transition-all duration-300 cursor-default"
              >
                {course}
              </motion.span>
            ))}
          </div>
        </motion.div>

        {/* Interests */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.6 }}
          className="flex flex-wrap items-center gap-4"
        >
          <span className="text-sm text-gray-500 font-medium">Interests:</span>
          {interests.map((interest) => (
            <span
              key={interest.label}
              className="flex items-center gap-2 px-4 py-2 glass rounded-xl text-sm text-gray-300"
            >
              <span className="text-lg">{interest.icon}</span>
              {interest.label}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
