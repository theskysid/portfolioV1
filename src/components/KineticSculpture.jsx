import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

import { createGeometry, createFaces, surfaceNormal, morphFactor } from '../lib/sculptureGeometry';

export default function KineticSculpture({ motionEnabled, palette }) {
  const canvasRef = useRef(null);
  const controls = useRef({ shape: 'knot', spin: true, motionEnabled, palette });
  const [shape, setShape] = useState('knot');
  const [spinning, setSpinning] = useState(true);
  const [available, setAvailable] = useState(true);

  useEffect(() => { controls.current.motionEnabled = motionEnabled; }, [motionEnabled]);
  useEffect(() => {
    controls.current.palette = palette;
    canvasRef.current?.dispatchEvent(new Event('scenechange'));
  }, [palette]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d', { alpha: true });
    if (!context) {
      setAvailable(false);
      return;
    }
    const mobile = window.matchMedia('(pointer: coarse)').matches;
    const segments = mobile ? 60 : 88;
    const sides = mobile ? 14 : 18;
    const geometries = Object.fromEntries(
      ['knot', 'orbit', 'core'].map(name => [name, createGeometry(name, segments, sides)])
    );
    const vertices = geometries.knot.map(point => [...point]);
    const faces = createFaces(segments, sides);
    let width = 1;
    let height = 1;
    let frame = 0;
    let lastTime = 0;
    let visible = true;
    let dragging = false;
    let previousX = 0;
    let previousY = 0;
    let rotationX = 0.55;
    let rotationY = -0.35;
    let pointerX = 0;
    let pointerY = 0;
    let hoverX = 0;
    let hoverY = 0;
    let settleUntil = 0;
    let lastShape = 'knot';

    function draw(time) {
      frame = 0;
      if (!visible || document.hidden) return;
      const deltaMs = Math.min(time - lastTime || 16.67, 50);
      const delta = deltaMs / 16.67;
      lastTime = time;
      const settings = controls.current;
      const animate = settings.motionEnabled;
      if (settings.shape !== lastShape) {
        settleUntil = time + 1600;
        lastShape = settings.shape;
      }
      if (animate && settings.spin && !dragging) rotationY += 0.004 * delta;
      const blend = morphFactor(deltaMs, animate);
      hoverX += (pointerX - hoverX) * blend;
      hoverY += (pointerY - hoverY) * blend;
      const ax = rotationX + (animate ? hoverY * 0.15 : 0);
      const ay = rotationY + (animate ? hoverX * 0.22 : 0);
      const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
      const target = geometries[settings.shape];
      const scale = Math.min(width, height) / 360;
      const projected = vertices.map((point, index) => {
        for (let axis = 0; axis < 3; axis++) point[axis] += (target[index][axis] - point[axis]) * blend;
        const x = point[0] * cy - point[2] * sy;
        const z = point[0] * sy + point[2] * cy;
        const y = point[1] * cx - z * sx;
        const depth = point[1] * sx + z * cx;
        const perspective = 640 / (640 - depth);
        return { x: width / 2 + x * scale * perspective, y: height / 2 + y * scale * perspective, z: depth, world: [x, y, depth] };
      });
      context.clearRect(0, 0, width, height);
      const sorted = faces.map(face => ({ face, depth: face.reduce((sum, index) => sum + projected[index].z, 0) / 4 })).sort((a, b) => a.depth - b.depth);
      for (const { face, depth } of sorted) {
        const points = face.map(index => projected[index]);
        const normal = surfaceNormal(points.map(point => point.world));
        const light = Math.min(1, Math.abs(normal[0] * -0.35 + normal[1] * -0.5 + normal[2] * 0.8));
        const specular = Math.pow(light, 9);
        const luminosity = 16 + light * 27 + specular * 48;
        const hue = settings.palette.hue + normal[0] * 12;
        context.beginPath();
        points.forEach((point, index) => index ? context.lineTo(point.x, point.y) : context.moveTo(point.x, point.y));
        context.closePath();
        context.fillStyle = `hsl(${hue} ${settings.palette.saturation + light * 12}% ${luminosity}%)`;
        context.fill();
        context.strokeStyle = `hsl(${hue} 25% 80% / ${0.025 + (depth + 160) / 320 * 0.1})`;
        context.lineWidth = 0.45;
        context.stroke();
      }
      // A static scene sleeps completely; pointer/shape/visibility changes wake it.
      if (animate && (settings.spin || dragging || time < settleUntil)) frame = requestAnimationFrame(draw);
    }
    function wake() {
      settleUntil = performance.now() + 1600;
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
      if (!width || !height) return;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      wake();
    }
    function pointerDown(event) {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      dragging = true;
      previousX = event.clientX;
      previousY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
      wake();
    }
    function pointerMove(event) {
      const rect = canvas.getBoundingClientRect();
      pointerX = (event.clientX - rect.left) / width - 0.5;
      pointerY = (event.clientY - rect.top) / height - 0.5;
      if (dragging) {
        rotationY += (event.clientX - previousX) * 0.008;
        rotationX += (event.clientY - previousY) * 0.008;
        previousX = event.clientX;
        previousY = event.clientY;
      }
      wake();
    }
    function pointerUp(event) {
      dragging = false;
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    }
    function pointerLeave() { pointerX = 0; pointerY = 0; wake(); }
    function keyboard(event) {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
      event.preventDefault();
      rotationY += event.key === 'ArrowLeft' ? -0.15 : event.key === 'ArrowRight' ? 0.15 : 0;
      rotationX += event.key === 'ArrowUp' ? -0.15 : event.key === 'ArrowDown' ? 0.15 : 0;
      wake();
    }
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else { cancelAnimationFrame(frame); frame = 0; }
    });
    visibilityObserver.observe(canvas);
    canvas.addEventListener('pointerdown', pointerDown);
    canvas.addEventListener('pointermove', pointerMove);
    canvas.addEventListener('pointerup', pointerUp);
    canvas.addEventListener('pointercancel', pointerUp);
    canvas.addEventListener('lostpointercapture', pointerUp);
    canvas.addEventListener('pointerleave', pointerLeave);
    canvas.addEventListener('keydown', keyboard);
    canvas.addEventListener('scenechange', wake);
    document.addEventListener('visibilitychange', wake);
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      canvas.removeEventListener('pointerdown', pointerDown);
      canvas.removeEventListener('pointermove', pointerMove);
      canvas.removeEventListener('pointerup', pointerUp);
      canvas.removeEventListener('pointercancel', pointerUp);
      canvas.removeEventListener('lostpointercapture', pointerUp);
      canvas.removeEventListener('pointerleave', pointerLeave);
      canvas.removeEventListener('keydown', keyboard);
      canvas.removeEventListener('scenechange', wake);
      document.removeEventListener('visibilitychange', wake);
    };
  }, []);

  useEffect(() => {
    canvasRef.current?.dispatchEvent(new Event('scenechange'));
  }, [motionEnabled]);

  function changeShape(value) {
    setShape(value);
    controls.current.shape = value;
    canvasRef.current?.dispatchEvent(new Event('scenechange'));
  }
  function toggleSpin() {
    setSpinning(value => !value);
    controls.current.spin = !spinning;
    canvasRef.current?.dispatchEvent(new Event('scenechange'));
  }

  return (
    <div className="sculpture-stage">
      <div className="sculpture-halo" aria-hidden="true" />
      {available ? <canvas ref={canvasRef} className="sculpture-canvas" tabIndex={0} role="img" aria-label={`Interactive 3D ${shape} sculpture. Drag, swipe horizontally, or use arrow keys to rotate.`} /> : <div className="sculpture-fallback" aria-hidden="true">✳</div>}
      <div className="sculpture-caption"><span className="pointer-instruction">A little room to play. Drag to rotate.</span><span className="touch-instruction">A little room to play. Swipe to rotate.</span></div>
      <div className="sculpture-controls" aria-label="Sculpture controls">
        {['knot', 'orbit', 'core'].map(name => <button key={name} disabled={!available} aria-pressed={shape === name} onClick={() => changeShape(name)}>{name}</button>)}
        <button className="spin-toggle" onClick={toggleSpin} aria-label={spinning ? 'Pause sculpture rotation' : 'Resume sculpture rotation'} disabled={!motionEnabled || !available}>{spinning && motionEnabled ? <Pause size={14} /> : <Play size={14} />}</button>
      </div>
    </div>
  );
}
