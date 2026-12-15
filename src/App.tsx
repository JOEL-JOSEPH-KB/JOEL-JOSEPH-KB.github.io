import { Suspense, lazy, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Research from './components/Research';
import Skills from './components/Skills';
import Publications from './components/Publications';
import Awards from './components/Awards';
import Footer from './components/Footer';
import SectionDivider from './components/SectionDivider';
import CursorGlow from './components/CursorGlow';
import { Playground, usePlayground } from './components/Playground';

const ParticleBackground = lazy(() => import('./components/ParticleBackground'));

export default function App() {
  const reduceMotion = useReducedMotion();
  const explorer = usePlayground(!!reduceMotion);
  const [lightTheme, setLightTheme] = useState(() => document.documentElement.dataset.theme === 'light');

  const toggleTheme = () => {
    const theme = lightTheme ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    setLightTheme(!lightTheme);
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch {
      // The toggle also works in browsers that block storage.
    }
  };

  return (
    <div className="relative noise-bg">
      {/* Three.js Background */}
      {!reduceMotion && (
        <Suspense fallback={null}>
          <ParticleBackground explorer={explorer} />
        </Suspense>
      )}

      {/* Cursor follower */}
      {explorer.active ? <Playground explorer={explorer} /> : <CursorGlow />}

      {/* Main Content */}
      <div inert={explorer.active} className="relative z-10 portfolio-content" data-away={explorer.active}>
        <Navbar lightTheme={lightTheme} onToggleTheme={toggleTheme} />
        <Hero />
        <SectionDivider />
        <About />
        <SectionDivider />
        <Research />
        <SectionDivider />
        <Skills />
        <SectionDivider />
        <Publications />
        <SectionDivider />
        <Awards />
        <SectionDivider />
        <Footer open={reduceMotion ? undefined : explorer.open} />
      </div>
    </div>
  );
}
