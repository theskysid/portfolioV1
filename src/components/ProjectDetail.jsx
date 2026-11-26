import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import ProjectArtwork from './ProjectArtwork';

export default function ProjectDetail({ project, onDismiss, onNext }) {
  const dialogRef = useRef(null);
  const headingRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    dialogRef.current.scrollTop = 0;
    headingRef.current.focus({ preventScroll: true });
  }, [project.id]);

  function closeBackdrop(event) {
    if (event.target !== event.currentTarget) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialogRef.current.close();
  }

  return createPortal(
    <dialog ref={dialogRef} className="project-dialog" aria-labelledby="project-dialog-title" onClose={() => { if (!dialogRef.current.open) onDismiss(); }} onClick={closeBackdrop}>
      <div className="dialog-topbar"><span className="mono">INSIDE THE BUILD</span><button className="icon-button" onClick={() => dialogRef.current.close()} aria-label="Close project details"><X size={21} /></button></div>
      <div className="dialog-content" key={project.id}>
        <p className="eyebrow">{project.category}</p>
        <h2 id="project-dialog-title" ref={headingRef} tabIndex={-1}>{project.title}</h2>
        <div className={`dialog-artwork project-visual ${project.id === 'echo' ? 'echo-visual' : 'library-visual'}`}><ProjectArtwork project={project} /></div>
        <div className="dialog-intro"><h3>{project.headline}</h3><p>{project.focus}</p></div>
        <div className="decision-list">
          {project.decisions.map((decision, index) => <article className="decision" key={decision.label}>
            <span className="decision-number mono">0{index + 1}</span><div><span className="mono">{decision.label}</span><h4>{decision.title}</h4><p>{decision.description}</p><code>{decision.tech}</code></div>
          </article>)}
        </div>
        <div className="tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
        <div className="dialog-actions">
          <a className="button button-dark" href={project.liveUrl || project.github} target="_blank" rel="noreferrer">{project.liveUrl ? 'Open live project' : 'Visit GitHub profile'}</a>
          <button className="text-link" onClick={onNext}>Next project</button>
        </div>
      </div>
    </dialog>, document.body,
  );
}
