'use client';

import { useEffect, useRef } from 'react';

export function InteractiveSphere() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let width = 0;
    let height = 0;
    let radius = 0;
    const numPoints = 140;
    const points = [];

    const seedPoints = () => {
      points.length = 0;
      for (let i = 0; i < numPoints; i++) {
        const phi = Math.acos(-1 + (2 * i) / numPoints);
        const theta = Math.sqrt(numPoints * Math.PI) * phi;
        const x = radius * Math.cos(theta) * Math.sin(phi);
        const y = radius * Math.sin(theta) * Math.sin(phi);
        const z = radius * Math.cos(phi);
        points.push({ x, y, z });
      }
    };

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const nextWidth = Math.max(1, canvas.offsetWidth * dpr);
      const nextHeight = Math.max(1, canvas.offsetHeight * dpr);
      if (nextWidth === width && nextHeight === height) return;
      width = canvas.width = nextWidth;
      height = canvas.height = nextHeight;
      radius = Math.min(width, height) * 0.42;
      seedPoints();
    };

    resize();

    let angleX = 0.002;
    let angleY = 0.003;
    let targetAngleX = 0.002;
    let targetAngleY = 0.003;

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      targetAngleY = (x / rect.width) * 0.015;
      targetAngleX = -(y / rect.height) * 0.015;
    };

    window.addEventListener('mousemove', handleMouseMove);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      angleX += (targetAngleX - angleX) * 0.05;
      angleY += (targetAngleY - angleY) * 0.05;

      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);

      // Rotate points
      for (let i = 0; i < points.length; i++) {
        const p = points[i];

        // Rotate Y
        let x1 = p.x * cosY - p.z * sinY;
        let z1 = p.z * cosY + p.x * sinY;

        // Rotate X
        let y2 = p.y * cosX - z1 * sinX;
        let z2 = z1 * cosX + p.y * sinX;

        p.x = x1;
        p.y = y2;
        p.z = z2;
      }

      const cx = width / 2;
      const cy = height / 2;

      // Determine if dark mode is active
      const isDark = document.documentElement.classList.contains('dark');

      // Draw connecting filaments for close nodes
      ctx.lineWidth = isDark ? 0.8 : 0.9;
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const dx = points[i].x - points[j].x;
          const dy = points[i].y - points[j].y;
          const dz = points[i].z - points[j].z;
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

          if (dist < radius * 0.44) {
            const rawAlpha = 1 - dist / (radius * 0.44);
            const avgZ = (points[i].z + points[j].z) / (2 * radius); // -0.5 to 0.5

            if (isDark) {
              // Dark mode: subtle glowing filaments
              const alpha = Math.min(0.35, Math.max(0.06, rawAlpha * (0.2 + avgZ * 0.15)));
              ctx.strokeStyle = `rgba(245, 158, 11, ${alpha.toFixed(3)})`;
            } else {
              // Light mode: delicate warm bronze lines
              const alpha = Math.min(0.32, Math.max(0.08, rawAlpha * (0.22 + avgZ * 0.12)));
              ctx.strokeStyle = `rgba(180, 83, 9, ${alpha.toFixed(3)})`;
            }

            ctx.beginPath();
            ctx.moveTo(cx + points[i].x, cy + points[i].y);
            ctx.lineTo(cx + points[j].x, cy + points[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw particle nodes — bold, crisp
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const depth = (p.z + radius) / (2 * radius); // 0 (far) to 1 (near)
        // Large, prominent nodes
        const size = Math.max(2.5, depth * 5.8);

        if (isDark) {
          const alpha = Math.max(0.45, depth * 1.0);
          ctx.fillStyle = depth > 0.5
            ? `rgba(251, 191, 36, ${alpha.toFixed(3)})`
            : `rgba(217, 119, 6, ${(alpha * 0.85).toFixed(3)})`;
        } else {
          const alpha = Math.max(0.6, depth * 1.0);
          ctx.fillStyle = depth > 0.5
            ? `rgba(180, 83, 9, ${alpha.toFixed(3)})`
            : `rgba(120, 53, 15, ${(alpha * 0.9).toFixed(3)})`;
        }

        ctx.beginPath();
        ctx.arc(cx + p.x, cy + p.y, size, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{
        width: '100%',
        height: '100%',
        maskImage: 'radial-gradient(circle at center, #000 38%, transparent 72%)',
        WebkitMaskImage: 'radial-gradient(circle at center, #000 38%, transparent 72%)',
      }}
    />
  );
}
