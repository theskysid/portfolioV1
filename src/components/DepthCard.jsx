import { motion, useReducedMotion } from 'framer-motion';
import { useTilt } from '../hooks/useTilt';

export default function DepthCard({ children, className = '', motionEnabled }) {
  const tilt = useTilt({ max: 13 });
  const reduced = useReducedMotion();
  const enabled = motionEnabled && !reduced;
  return (
    <div className="depth-scene">
      <motion.div ref={tilt.ref} className={`depth-card ${className}`} {...(enabled ? tilt.handlers : {})} style={enabled ? { rotateX: tilt.rotateX, rotateY: tilt.rotateY } : { rotateX: 0, rotateY: 0 }}>
        {children}
        <motion.div className="depth-sheen" aria-hidden="true" style={{ background: enabled ? tilt.sheen : 'none' }} />
        <span className="depth-hint mono" aria-hidden="true">MOVE TO EXPLORE ↗</span>
      </motion.div>
    </div>
  );
}
