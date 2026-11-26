import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, RefreshCw } from 'lucide-react';
import { palettes } from '../lib/palettes';

export default function PalettePicker({ palette, preference, today, choosePalette }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const trigger = useRef(null);

  useEffect(() => {
    if (!open) return;
    const outside = event => { if (!ref.current?.contains(event.target)) setOpen(false); };
    const escape = event => {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return <div className="palette-picker" ref={ref} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
    <button ref={trigger} className="palette-trigger" aria-label={`Color palette: ${palette.name}${preference === 'daily' ? ', daily rotation' : ''}`} aria-expanded={open} aria-controls="palette-panel" onClick={() => setOpen(value => !value)}>
      <span className="palette-chip" aria-hidden="true" /><span>{palette.name}</span><ChevronDown size={14} />
    </button>
    {open && <section className="palette-panel" id="palette-panel" aria-label="Color palette">
      <div className="palette-panel-heading"><span>A change of tone.</span><span className="mono">COLOR</span></div>
      <button className="palette-daily" aria-pressed={preference === 'daily'} onClick={() => choosePalette('daily')}><RefreshCw size={16} /><span>Change daily<small>Today: {today.name} · your local time</small></span>{preference === 'daily' && <Check size={16} />}</button>
      <div className="palette-options" role="group" aria-label="Choose a fixed palette">
        {palettes.map(item => <button key={item.id} aria-label={`Choose ${item.name} palette`} aria-pressed={preference === item.id} onClick={() => choosePalette(item.id)}>
          <span className="palette-swatch" style={{ background: item.background }} aria-hidden="true"><i style={{ background: item.accent }} /><i style={{ background: item.secondary }} /></span>
          <span>{item.name}<small>{item.description}</small></span>{preference === item.id && <Check size={15} />}
        </button>)}
      </div>
      <p>Your choice stays with you.</p>
    </section>}
    <span className="sr-only" role="status">{palette.name} palette. {preference === 'daily' ? 'Changes daily.' : 'Fixed selection.'}</span>
  </div>;
}
