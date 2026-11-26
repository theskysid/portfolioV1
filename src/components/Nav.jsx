import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import PalettePicker from './PalettePicker';

const links = [['Work', 'projects'], ['About', 'about'], ['Toolkit', 'skills']];
export default function Nav({ theme }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) setActive(entry.target.id); });
    }, { rootMargin: '-15% 0px -55% 0px' });
    document.querySelectorAll('main > section[id]').forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const close = event => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);
  return (
    <header className="site-header">
      <a href="#hero" className="wordmark" aria-label="Siddhant Rastogi, home" onClick={() => setOpen(false)}>sr<span>.</span><span className="wordmark-caption">SIDDHANT RASTOGI</span></a>
      <nav className={`nav-links ${open ? 'is-open' : ''}`} id="main-navigation" aria-label="Main navigation">
        {links.map(([label, id]) => <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined} onClick={() => setOpen(false)}>{label}</a>)}
        <a href="#contact" className="nav-contact" onClick={() => setOpen(false)}>Contact</a>
      </nav>
      <div className="header-controls"><PalettePicker {...theme} /><button className="menu-toggle icon-button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button></div>
    </header>
  );
}
