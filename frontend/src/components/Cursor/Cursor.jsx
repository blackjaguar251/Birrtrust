import { useEffect, useRef } from 'react';
import './Cursor.css';

export default function Cursor() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const particles = [];
    let frame = 0;
    let width = 0;
    let height = 0;
    const colors = ['#8b5cf6', '#a78bfa', '#c084fc', '#e9d5ff'];
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const move = (event) => {
      for (let index = 0; index < 3; index += 1) particles.push({ x: event.clientX + (Math.random() - .5) * 18, y: event.clientY + (Math.random() - .5) * 18, size: Math.random() * 2.6 + 1, life: 1, speed: Math.random() * .7 + .25, drift: (Math.random() - .5) * .8, color: colors[Math.floor(Math.random() * colors.length)] });
      if (particles.length > 90) particles.splice(0, particles.length - 90);
      if (!frame) frame = requestAnimationFrame(render);
    };
    const render = () => {
      context.clearRect(0, 0, width, height);
      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index];
        particle.y -= particle.speed;
        particle.x += particle.drift;
        particle.life -= .018;
        if (particle.life <= 0) { particles.splice(index, 1); continue; }
        context.globalAlpha = particle.life;
        context.fillStyle = particle.color;
        context.shadowBlur = 14;
        context.shadowColor = particle.color;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.size * particle.life, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      context.shadowBlur = 0;
      frame = particles.length ? requestAnimationFrame(render) : 0;
    };
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', move, { passive: true });
    return () => { window.removeEventListener('resize', resize); window.removeEventListener('pointermove', move); if (frame) cancelAnimationFrame(frame); };
  }, []);

  return <canvas ref={canvasRef} className="cursor-particles" aria-hidden="true" />;
}
