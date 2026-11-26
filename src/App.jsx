import { useState } from 'react';
import { MotionConfig, useReducedMotion } from 'framer-motion';
import MotionLayer from './components/MotionLayer';
import Nav from './components/Nav';
import Hero from './components/Hero';
import About from './components/About';
import Projects from './components/Projects';
import Skills from './components/Skills';
import EducationCerts from './components/EducationCerts';
import Contact from './components/Contact';
import Footer from './components/Footer';
import MusicPlayer from './components/MusicPlayer';
import { useDailyPalette } from './hooks/useDailyPalette';

export default function App() {
  const theme = useDailyPalette();
  const reducedMotion = useReducedMotion();
  const [motionPaused, setMotionPaused] = useState(false);
  const motionEnabled = !reducedMotion && !motionPaused;
  return (
    <MotionConfig reducedMotion={motionEnabled ? "never" : "always"}>
      <MotionLayer reducedMotion={reducedMotion} enabled={motionEnabled} onToggle={() => setMotionPaused(value => !value)} />
      <a className="skip-link" href="#main">Skip to content</a>
      <Nav theme={theme} />
      <main id="main">
        <Hero motionEnabled={motionEnabled} palette={theme.palette} />
        <Projects motionEnabled={motionEnabled} />
        <About />
        <Skills motionEnabled={motionEnabled} />
        <EducationCerts />
        <Contact />
      </main>
      <Footer />
      <MusicPlayer />
    </MotionConfig>
  );
}
