import React, { useEffect, useRef } from 'react';

/**
 * High-performance 3D Constellation & Particle Network
 * Uses 3D perspective projection (X, Y, Z space) with interactive mouse attraction,
 * glowing nodes, and dynamically weighted connecting lines.
 */
export default function ParticleNetwork3D({ isDark = true }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Mouse tracking in 3D canvas coordinates
    const mouse = {
      x: null,
      y: null,
      radius: 180,
      active: false
    };

    // Resize handler
    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };

    const handleMouseLeave = () => {
      mouse.active = false;
      mouse.x = null;
      mouse.y = null;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    // Number of particles adapted to screen size
    const particleCount = Math.min(Math.floor((width * height) / 12000), 100);
    const particles = [];
    const focalLength = 350;

    class Particle3D {
      constructor() {
        this.reset(true);
      }

      reset(init = false) {
        this.x = (Math.random() - 0.5) * width * 1.5;
        this.y = (Math.random() - 0.5) * height * 1.5;
        this.z = init ? Math.random() * 800 + 100 : 900;
        
        // Velocity in 3D
        this.vx = (Math.random() - 0.5) * 0.45;
        this.vy = (Math.random() - 0.5) * 0.45;
        this.vz = -(Math.random() * 0.6 + 0.2); // drifting forward towards camera

        this.baseRadius = Math.random() * 1.8 + 1.2;
        this.hueShift = Math.random() * 40; // slight color variation between violet and magenta
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.z += this.vz;

        // Wrap around 3D depth
        if (this.z < 80) {
          this.reset();
        }

        // Screen boundary wrapping
        const maxSpanX = width * 0.9;
        const maxSpanY = height * 0.9;
        if (Math.abs(this.x) > maxSpanX) this.vx *= -1;
        if (Math.abs(this.y) > maxSpanY) this.vy *= -1;

        // Project 3D to 2D
        this.scale = focalLength / this.z;
        this.projX = this.x * this.scale + width / 2;
        this.projY = this.y * this.scale + height / 2;
        this.projRadius = Math.max(0.8, this.baseRadius * this.scale * 1.2);

        // Mouse interaction
        if (mouse.active && mouse.x !== null) {
          const dx = mouse.x - this.projX;
          const dy = mouse.y - this.projY;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            this.x += (dx * force * 0.02) / this.scale;
            this.y += (dy * force * 0.02) / this.scale;
          }
        }
      }

      draw(ctx) {
        // Opacity depends on depth
        const depthAlpha = Math.min(1, Math.max(0.1, (1000 - this.z) / 800));
        const alpha = depthAlpha * (isDark ? 0.85 : 0.65);

        ctx.save();
        ctx.beginPath();
        ctx.arc(this.projX, this.projY, this.projRadius, 0, Math.PI * 2);

        if (isDark) {
          // Glowing purple/fuchsia in dark mode
          ctx.fillStyle = `rgba(180, 110, 255, ${alpha})`;
          ctx.shadowColor = 'rgba(168, 85, 247, 0.8)';
          ctx.shadowBlur = this.projRadius * 4;
        } else {
          // Elegant violet in light mode
          ctx.fillStyle = `rgba(139, 92, 246, ${alpha})`;
          ctx.shadowColor = 'rgba(139, 92, 246, 0.4)';
          ctx.shadowBlur = this.projRadius * 2;
        }
        
        ctx.fill();
        ctx.restore();
      }
    }

    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle3D());
    }

    // Main animation loop
    const connectDistance = 140;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Update and draw all particles
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw(ctx);
      }

      // Draw 3D connecting constellation lines between nearby particles
      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];

        // Also connect to mouse cursor if within range
        if (mouse.active && mouse.x !== null) {
          const dxMouse = mouse.x - p1.projX;
          const dyMouse = mouse.y - p1.projY;
          const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);

          if (distMouse < mouse.radius) {
            const lineAlpha = (1 - distMouse / mouse.radius) * (isDark ? 0.65 : 0.4);
            ctx.beginPath();
            ctx.moveTo(p1.projX, p1.projY);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = isDark
              ? `rgba(217, 70, 239, ${lineAlpha})`
              : `rgba(147, 51, 234, ${lineAlpha})`;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
        }

        // Connect particle pairs
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p1.projX - p2.projX;
          const dy = p1.projY - p2.projY;
          const dist2D = Math.sqrt(dx * dx + dy * dy);

          // Only connect if close in 2D projection AND relatively close in 3D depth Z
          const dz = Math.abs(p1.z - p2.z);
          if (dist2D < connectDistance && dz < 250) {
            const depthFactor = (1000 - (p1.z + p2.z) / 2) / 1000;
            const lineAlpha = (1 - dist2D / connectDistance) * 0.35 * depthFactor * (isDark ? 1 : 0.7);

            if (lineAlpha > 0.02) {
              ctx.beginPath();
              ctx.moveTo(p1.projX, p1.projY);
              ctx.lineTo(p2.projX, p2.projY);
              ctx.strokeStyle = isDark
                ? `rgba(168, 85, 247, ${lineAlpha})`
                : `rgba(126, 34, 206, ${lineAlpha})`;
              ctx.lineWidth = Math.max(0.4, (1 - dist2D / connectDistance) * 1.1);
              ctx.stroke();
            }
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [isDark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-700"
      style={{ opacity: 0.85 }}
    />
  );
}
