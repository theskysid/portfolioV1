import { BookOpen, MessageCircle, ShieldCheck } from 'lucide-react';

export default function ProjectArtwork({ project }) {
  if (project.id === 'echo') {
    return <>
      <div className="visual-caption mono"><span><MessageCircle size={14} /> ECHO MESSAGING</span></div>
      <div className="echo-window"><div className="window-bar"><span /><span /><span /><p>echo.messaging</p></div><img src={project.image} alt="Echo Messaging application interface" loading="lazy" /></div>
      <span className="visual-footnote mono">A LITTLE LESS DISTANCE. A LOT MORE CONNECTION.</span>
    </>;
  }
  return <>
    <div className="visual-caption mono"><span><BookOpen size={14} /> LIBRARY MANAGEMENT</span></div>
    <div className="book-composition" aria-hidden="true">
      <div className="book book-one"><span>VOLUME 01</span><strong>A place<br />for every<br /><em>story.</em></strong><BookOpen size={38} strokeWidth={1} /><span>LIBRARY MANAGEMENT SYSTEM</span></div>
      <div className="book book-two"><span>ORDER BY DESIGN</span><strong>THE<br />CATALOG</strong><span>JAVA / SPRING BOOT</span></div>
      <div className="library-label"><ShieldCheck size={15} /> SECURE BY DESIGN</div>
    </div>
    <span className="visual-footnote mono">GOOD SYSTEMS MAKE ROOM FOR GREAT STORIES.</span>
  </>;
}
