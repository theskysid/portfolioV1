import { useState } from 'react';
import { ArrowUpRight, Expand, Github } from 'lucide-react';
import DepthCard from './DepthCard';
import ProjectArtwork from './ProjectArtwork';
import ProjectDetail from './ProjectDetail';
import { projects } from '../data/projects';

export default function Projects({ motionEnabled }) {
  const [opened, setOpened] = useState(null);
  return (
    <section id="projects" className="work section-shell">
      <div className="section-heading">
        <div><p className="eyebrow">SELECTED WORK</p><h2>A few things<br /><span className="serif">I’ve built.</span></h2></div>
        <p>Messaging, data, and the<br />details in between.</p>
      </div>
      {projects.map((project, index) => <article className={`project project-${project.id}`} key={project.id}>
        <DepthCard motionEnabled={motionEnabled} className={`project-visual ${project.id === 'echo' ? 'echo-visual' : 'library-visual'}`}>
          <ProjectArtwork project={project} />
          <button className="artwork-open" onClick={() => setOpened(index)} aria-label={`Open ${project.title} project details`}><Expand size={17} /></button>
        </DepthCard>
        <div className="project-info">
          <p className="eyebrow">{project.category}</p><h3>{project.title}</h3><p>{project.description}</p>
          <div className="tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
          <div className="project-links">
            <button className="text-link project-open-link" onClick={() => setOpened(index)}>Inside the build</button>
            {project.liveUrl && <a className="icon-button" href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={`Open ${project.title} live`}><ArrowUpRight size={20} /></a>}
            <a className="icon-button" href={project.github} target="_blank" rel="noreferrer" aria-label="Visit Siddhant’s GitHub"><Github size={18} /></a>
          </div>
        </div>
      </article>)}
      <a href="https://github.com/theskysid" target="_blank" rel="noreferrer" className="work-end"><span>More code, experiments, and work in progress.</span><span>Find me on GitHub </span></a>
      {opened !== null && <ProjectDetail project={projects[opened]} onDismiss={() => setOpened(null)} onNext={() => setOpened(index => (index + 1) % projects.length)} />}
    </section>
  );
}
