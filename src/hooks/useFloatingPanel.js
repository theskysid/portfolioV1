import { useEffect, useRef, useState } from 'react';
import { clampPosition } from '../lib/floatingPosition';

export function useFloatingPanel() {
  const panelRef = useRef(null);
  const dragRef = useRef(null);
  const positionRef = useRef(null);
  const [position, setPosition] = useState(null);
  const [dragging, setDragging] = useState(false);

  function move(next) {
    const panel = panelRef.current;
    if (!panel) return;
    const bounded = clampPosition(next, panel.getBoundingClientRect(), { width: document.documentElement.clientWidth, height: window.innerHeight });
    positionRef.current = bounded;
    setPosition(bounded);
  }

  useEffect(() => {
    const panel = panelRef.current;
    function keepVisible() {
      if (!positionRef.current || !panel) return;
      const next = clampPosition(positionRef.current, panel.getBoundingClientRect(), { width: document.documentElement.clientWidth, height: window.innerHeight });
      positionRef.current = next;
      setPosition(previous => previous && previous.x === next.x && previous.y === next.y ? previous : next);
    }
    const observer = new ResizeObserver(keepVisible);
    if (panel) observer.observe(panel);
    window.addEventListener('resize', keepVisible);
    return () => { observer.disconnect(); window.removeEventListener('resize', keepVisible); };
  }, []);

  const handleProps = {
    onPointerDown(event) {
      if (event.button !== 0) return;
      const bounds = panelRef.current.getBoundingClientRect();
      dragRef.current = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    },
    onPointerMove(event) {
      if (!dragRef.current) return;
      move({ x: event.clientX - dragRef.current.x, y: event.clientY - dragRef.current.y });
    },
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
    onLostPointerCapture: endDrag,
    onKeyDown(event) {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].includes(event.key)) return;
      event.preventDefault();
      if (event.key === 'Home') { reset(); return; }
      const bounds = panelRef.current.getBoundingClientRect();
      const step = event.shiftKey ? 40 : 12;
      move({ x: bounds.left + (event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0), y: bounds.top + (event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0) });
    },
  };

  function endDrag(event) {
    dragRef.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }
  function reset() {
    positionRef.current = null;
    setPosition(null);
  }

  return { panelRef, handleProps, dragging, moved: position !== null, reset, style: position ? { left: position.x, top: position.y, right: 'auto', bottom: 'auto' } : undefined };
}
