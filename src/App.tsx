import { Suspense, lazy } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Research from './components/Research';
import Skills from './components/Skills';
import Publications from './components/Publications';
import Awards from './components/Awards';
import Contact from './components/Contact';
import Footer from './components/Footer';
import SectionDivider from './components/SectionDivider';
import CursorGlow from './components/CursorGlow';

const ParticleBackground = lazy(() => import('./components/ParticleBackground'));

function LoadingFallback() {
  return (
    <div className="fixed inset-0 z-0 bg-[#040d0a] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="text-primary/60 text-sm font-mono">Loading 3D Environment...</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div className="relative noise-bg">
      {/* Three.js Background */}
      <Suspense fallback={<LoadingFallback />}>
        <ParticleBackground />
      </Suspense>

      {/* Cursor follower */}
      <CursorGlow />

      {/* Main Content */}
      <div className="relative z-10">
        <Navbar />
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
        <Contact />
        <Footer />
      </div>
    </div>
  );
}
