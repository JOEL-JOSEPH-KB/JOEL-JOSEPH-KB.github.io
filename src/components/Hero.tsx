import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

function TypingText({ texts }: { texts: string[] }) {
  const [textIndex, setTextIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const currentText = texts[textIndex];
    const timeout = setTimeout(
      () => {
        if (!deleting) {
          if (charIndex < currentText.length) {
            setCharIndex(charIndex + 1);
          } else {
            setTimeout(() => setDeleting(true), 2500);
          }
        } else {
          if (charIndex > 0) {
            setCharIndex(charIndex - 1);
          } else {
            setDeleting(false);
            setTextIndex((textIndex + 1) % texts.length);
          }
        }
      },
      deleting ? 35 : 70
    );
    return () => clearTimeout(timeout);
  }, [charIndex, deleting, textIndex, texts]);

  return (
    <span className="text-bio-cyan">
      {texts[textIndex].substring(0, charIndex)}
      <span className="animate-pulse text-primary">|</span>
    </span>
  );
}

export default function Hero() {
  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center px-6">
      <div className="relative z-10 max-w-6xl mx-auto w-full">
        <div className="grid md:grid-cols-5 gap-12 items-center">
          {/* Text Content */}
          <div className="md:col-span-3 text-center md:text-left">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="mb-5"
            >
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-mono text-primary border border-primary/30 bg-primary/5">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                🔬 Researcher &amp; Biologist
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.15 }}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-5"
            >
              <span className="text-white">Joel Joseph</span>
              <br />
              <span className="gradient-text-bio">K B</span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="text-lg md:text-xl font-light text-gray-400 mb-3 min-h-[2rem]"
            >
              <TypingText
                texts={[
                  'Antimicrobial Resistance Researcher',
                  'Quorum Sensing & Phage Therapy',
                  'Computational Biology Enthusiast',
                  'Machine Learning for Proteins',
                ]}
              />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.45 }}
              className="text-gray-500 text-base md:text-lg max-w-xl mb-4"
            >
              5th Year Integrated M.Sc. · School of Biological Sciences
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="text-gray-500 text-sm md:text-base max-w-xl mb-8"
            >
              National Institute of Science Education and Research, Bhubaneswar
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start"
            >
              <motion.a
                href="#research"
                whileHover={{ scale: 1.05, boxShadow: '0 0 40px rgba(16, 185, 129, 0.3)' }}
                whileTap={{ scale: 0.95 }}
                className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-semibold text-base"
              >
                View Research →
              </motion.a>
              <motion.a
                href="#contact"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-7 py-3.5 rounded-xl border border-dark-border text-white font-semibold text-base hover:border-primary/50 transition-colors gradient-border"
              >
                Contact Me
              </motion.a>
            </motion.div>

            {/* Quick links */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
              className="flex gap-4 mt-8 justify-center md:justify-start"
            >
              {[
                { label: 'GitHub', url: 'https://github.com/JOEL-JOSEPH-KB', icon: '🐙' },
                { label: 'Scholar', url: '#', icon: '🎓' },
                { label: 'OpenReview', url: '#', icon: '📄' },
              ].map((link) => (
                <a
                  key={link.label}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 text-gray-500 hover:text-primary text-sm transition-colors"
                >
                  <span>{link.icon}</span>
                  {link.label}
                </a>
              ))}
            </motion.div>
          </div>

          {/* Portrait / Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="md:col-span-2 flex justify-center"
          >
            <div className="relative">
              {/* Animated rings */}
              <div className="absolute inset-0 -m-6">
                <div className="w-full h-full rounded-full border border-primary/10 animate-[spin_20s_linear_infinite]" />
              </div>
              <div className="absolute inset-0 -m-12">
                <div className="w-full h-full rounded-full border border-accent/8 animate-[spin_30s_linear_infinite_reverse]" />
              </div>
              {/* Glow */}
              <div className="absolute inset-0 -m-8 bg-primary/5 rounded-full blur-3xl" />
              {/* Image */}
              <div className="relative w-56 h-56 md:w-72 md:h-72 rounded-full overflow-hidden gradient-border">
                <img
                  src="/images/joel-portrait.jpg"
                  alt="Joel Joseph K B"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark/60 to-transparent" />
              </div>
              {/* Floating badges */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute -top-4 -right-4 glass-bright px-3 py-2 rounded-xl text-xs font-mono text-primary"
              >
                🧬 NISER
              </motion.div>
              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute -bottom-2 -left-4 glass-bright px-3 py-2 rounded-xl text-xs font-mono text-accent"
              >
                🔬 Roll No. 2111149
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-6 h-10 rounded-full border-2 border-gray-700 flex justify-center pt-2"
          >
            <div className="w-1 h-2 rounded-full bg-primary" />
          </motion.div>
        </motion.div>
      </div>

      {/* Ambient gradient orbs */}
      <div className="absolute top-1/4 left-1/6 w-80 h-80 bg-primary/8 rounded-full blur-[128px] animate-float" />
      <div className="absolute bottom-1/3 right-1/6 w-64 h-64 bg-accent/8 rounded-full blur-[128px] animate-float-delayed" />
    </section>
  );
}
