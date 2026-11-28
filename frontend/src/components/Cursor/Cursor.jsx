import { useEffect, useRef } from 'react';
import './Cursor.css';

export default function Cursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return undefined;
    let frame = 0;
    let x = -100;
    let y = -100;
    let ringX = x;
    let ringY = y;
    const render = () => {
      ringX += (x - ringX) * 0.16;
      ringY += (y - ringY) * 0.16;
      if (dotRef.current) dotRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (ringRef.current) ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      frame = Math.abs(x - ringX) + Math.abs(y - ringY) > 0.5 ? requestAnimationFrame(render) : 0;
    };
    const move = (event) => { x = event.clientX; y = event.clientY; if (!frame) frame = requestAnimationFrame(render); };
    const over = (event) => { if (event.target.closest('a, button, input, textarea, select')) document.body.classList.add('cursor-hover'); };
    const out = (event) => { if (!event.relatedTarget?.closest?.('a, button, input, textarea, select')) document.body.classList.remove('cursor-hover'); };
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerover', over);
    document.addEventListener('pointerout', out);
    return () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerover', over); document.removeEventListener('pointerout', out); if (frame) cancelAnimationFrame(frame); };
  }, []);

  return <><span ref={ringRef} className="cursor-ring" aria-hidden="true" /><span ref={dotRef} className="cursor-dot" aria-hidden="true" /></>;
}
