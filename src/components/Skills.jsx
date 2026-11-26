import SystemPlayground from './SystemPlayground';
import { useState } from 'react';
import { Braces, Database, Cloud, PanelsTopLeft, Workflow, Radio } from 'lucide-react';
const categories = [
  { title: 'Backend engineering', Icon: Braces, note: 'The foundation of a good product.', tools: ['Java', 'Spring Boot', 'Spring Security', 'JPA / Hibernate'], detail: 'Clean service boundaries, secure authentication, and maintainable business logic.' },
  { title: 'APIs & real-time', Icon: Radio, note: 'Keeping everything connected.', tools: ['REST APIs', 'WebSockets', 'JWT', 'API versioning'], detail: 'Thoughtful interfaces and real-time connections between people, products, and services.' },
  { title: 'Databases', Icon: Database, note: 'A little structure goes a long way.', tools: ['PostgreSQL', 'MySQL', 'SQL', 'Schema design'], detail: 'Well-structured data, efficient queries, and a reliable foundation for every feature.' },
  { title: 'Cloud & DevOps', Icon: Cloud, note: 'From my machine to the real world.', tools: ['AWS · EC2, S3, IAM, Lambda', 'Docker', 'GitHub Actions', 'Linux'], detail: 'Containerised applications and repeatable CI/CD pipelines that make shipping easier.' },
  { title: 'System architecture', Icon: Workflow, note: 'Making the pieces work together.', tools: ['Microservices', 'Clean architecture', 'Design patterns', 'Scalability'], detail: 'Clear responsibilities and practical design decisions that leave room to grow.' },
  { title: 'Frontend foundations', Icon: PanelsTopLeft, note: 'Giving the backend a human face.', tools: ['React', 'JavaScript', 'HTML & CSS', 'Tailwind CSS'], detail: 'Responsive, approachable interfaces that connect the system to the person using it.' },
];
export default function Skills({ motionEnabled }) {
  const [selected, setSelected] = useState(0);
  const active = categories[selected];
  return (
    <section id="skills" className="skills section-shell"><div className="section-heading"><div><p className="eyebrow">TOOLS & PRACTICE</p><h2>What I<br /><span className="serif">work with.</span></h2></div><p>Mostly Java and Spring.<br />Whatever the problem needs.</p></div><div className="toolkit-grid"><div className="skill-list" aria-label="Explore skills">{categories.map(({ title }, index) => <button key={title} className={selected === index ? 'selected' : ''} onClick={() => setSelected(index)} aria-pressed={selected === index} aria-controls="skill-detail"><span className="skill-marker" aria-hidden="true">·</span><span>{title}</span></button>)}</div><div className="skill-detail" key={selected} id="skill-detail" aria-live="polite"><div className="skill-detail-top"><span className="mono">{active.title}</span><active.Icon size={30} strokeWidth={1.3} /></div><h3>{active.note}</h3><p>{active.detail}</p><div className="skill-tools">{active.tools.map(tool => <span key={tool}>{tool}</span>)}</div></div></div><SystemPlayground motionEnabled={motionEnabled} /></section>
  );
}
