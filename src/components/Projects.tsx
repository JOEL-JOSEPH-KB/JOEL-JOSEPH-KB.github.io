import { motion, useInView } from 'framer-motion';
import { useRef, useState } from 'react';

const projects = [
  {
    title: 'Nebula Dashboard',
    description: 'A real-time analytics dashboard with 3D data visualizations, live WebSocket feeds, and predictive AI insights.',
    tech: ['React', 'Three.js', 'D3.js', 'WebSocket'],
    color: '#6c63ff',
    emoji: '🌌',
    link: '#',
  },
  {
    title: 'SynthWave Audio',
    description: 'Web-based audio synthesizer with real-time waveform visualization, MIDI support, and shareable preset system.',
    tech: ['Web Audio API', 'Canvas', 'TypeScript', 'Node.js'],
    color: '#00d4ff',
    emoji: '🎵',
    link: '#',
  },
  {
    title: 'CryptoFlow',
    description: 'Cryptocurrency portfolio tracker with AI-powered predictions, animated charts, and cross-chain analytics.',
    tech: ['Next.js', 'Python', 'TensorFlow', 'PostgreSQL'],
    color: '#ff6b9d',
    emoji: '📈',
    link: '#',
  },
  {
    title: 'ArtifactAR',
    description: 'Augmented reality museum guide that overlays historical information on artifacts using device cameras.',
    tech: ['React Native', 'ARKit', 'Firebase', 'ML Kit'],
    color: '#ffd700',
    emoji: '🏛️',
    link: '#',
  },
  {
    title: 'DevConnect',
    description: 'Developer collaboration platform with real-time code editing, video calls, and integrated project management.',
    tech: ['React', 'Socket.io', 'WebRTC', 'MongoDB'],
    color: '#00ff88',
    emoji: '👨‍💻',
    link: '#',
  },
  {
    title: 'EcoTracker',
    description: 'Carbon footprint calculator with gamification, community challenges, and personalized sustainability tips.',
    tech: ['Vue.js', 'Express', 'Chart.js', 'Redis'],
    color: '#ff8c00',
    emoji: '🌱',
    link: '#',
  },
];

function ProjectCard({ project, index }: { project: typeof projects[0]; index: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 60 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay: index * 0.12 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative glass rounded-2xl overflow-hidden card-hover cursor-pointer"
    >
      {/* Top gradient accent bar */}
      <div
        className="h-1 w-full"
        style={{ background: `linear-gradient(90deg, ${project.color}, ${project.color}66)` }}
      />

      {/* Hover glow */}
      <motion.div
        animate={{ opacity: hovered ? 0.15 : 0 }}
        className="absolute inset-0 pointer-events-none"
        style={{ background: `radial-gradient(circle at 50% 50%, ${project.color}, transparent 70%)` }}
      />

      <div className="p-8 relative z-10">
        <div className="flex items-start justify-between mb-6">
          <span className="text-5xl">{project.emoji}</span>
          <motion.div
            animate={{ rotate: hovered ? 45 : 0 }}
            className="text-gray-500 group-hover:text-white transition-colors"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M7 17L17 7M17 7H7M17 7V17" />
            </svg>
          </motion.div>
        </div>

        <h3 className="text-xl font-bold text-white mb-3 group-hover:gradient-text transition-all">
          {project.title}
        </h3>
        <p className="text-gray-400 text-sm leading-relaxed mb-6">
          {project.description}
        </p>

        <div className="flex flex-wrap gap-2">
          {project.tech.map((t) => (
            <span
              key={t}
              className="px-3 py-1 rounded-full text-xs font-mono border transition-colors"
              style={{
                color: project.color,
                borderColor: `${project.color}33`,
                backgroundColor: `${project.color}08`,
              }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default function Projects() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section id="projects" className="relative py-32 px-6">
      <div className="max-w-7xl mx-auto" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
        >
          <div className="flex items-center gap-4 mb-4">
            <span className="text-primary font-mono text-sm">03.</span>
            <h2 className="text-4xl md:text-5xl font-bold text-white">Featured Projects</h2>
            <div className="hidden md:block flex-1 h-px bg-dark-border" />
          </div>
          <p className="text-gray-500 text-lg max-w-2xl mt-4 mb-16">
            A selection of projects that showcase my skills in full-stack development,
            creative coding, and problem-solving.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project, i) => (
            <ProjectCard key={project.title} project={project} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
