import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import KineticSculpture from './KineticSculpture';

export default function Hero({ motionEnabled, palette }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const rotate = useTransform(scrollYProgress, [0, 1], [0, -12]);

  return (
    <section ref={ref} id="hero" className="hero section-shell">
      <div className="hero-topline"><span>Backend engineer & full-stack developer</span><span>Based in India</span></div>
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="eyebrow hero-intro">Hello, I’m</p>
          <h1 aria-label="Siddhant Rastogi.">
            {['Siddhant', 'Rastogi.'].map((line, index) => <span className={`hero-line line-${index}`} key={line}><motion.span initial={motionEnabled ? { y: '110%', rotate: 5 } : false} animate={{ y: 0, rotate: 0 }} transition={{ delay: 0.12 + index * 0.13, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>{line}</motion.span></span>)}
          </h1>
          <p className="hero-description">I build the parts you don’t see.<br />APIs, real-time connections, and the systems that hold an application together.</p>
          <div className="hero-actions"><a className="button button-dark" href="#projects">Explore my work</a><a className="text-link" href="https://drive.google.com/file/d/1ahDzUN4isIRaYIpV6RzpSayDVl3Rn9IP/view" target="_blank" rel="noreferrer">Read my résumé</a></div>
        </div>
        <motion.div className="hero-object" style={motionEnabled ? { y, rotate } : undefined}>
          <KineticSculpture motionEnabled={motionEnabled} palette={palette} />
        </motion.div>
      </div>
      <div className="hero-bottom"><span>Java & Spring Boot <span className="muted">/ React / PostgreSQL</span></span><span>Open to opportunities</span></div>
    </section>
  );
}
