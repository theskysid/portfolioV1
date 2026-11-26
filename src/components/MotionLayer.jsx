import { useEffect } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Pause, Play } from 'lucide-react';

export default function MotionLayer({ enabled, onToggle, reducedMotion }) {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  useEffect(() => {
    document.documentElement.dataset.motion = enabled ? 'on' : 'off';
    const targets = [...document.querySelectorAll('.section-heading, .project, .about-side, .about-copy, .toolkit-grid, .journey-grid, .contact-top, .contact h2, .contact-bottom')];
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    targets.forEach((target, index) => {
      target.classList.add('reveal');
      target.style.setProperty('--reveal-delay', `${index % 2 * 80}ms`);
      observer.observe(target);
    });
    return () => {
      observer.disconnect();
      targets.forEach(target => target.classList.remove('reveal', 'is-revealed'));
      delete document.documentElement.dataset.motion;
    };
  }, [enabled]);

  return <>
    <motion.div className="reading-progress" style={{ scaleX: enabled ? progress : scrollYProgress }} aria-hidden="true" />
    <button className="motion-toggle" onClick={onToggle} disabled={reducedMotion} title={reducedMotion ? "Reduced motion follows your system settings" : undefined} aria-pressed={enabled} aria-label={reducedMotion ? 'Reduced motion follows your system settings' : enabled ? 'Pause ambient animations' : 'Enable ambient animations'}>{enabled ? <Pause size={11} /> : <Play size={11} />}<span>MOTION {enabled ? 'ON' : 'OFF'}</span></button>
  </>;
}
