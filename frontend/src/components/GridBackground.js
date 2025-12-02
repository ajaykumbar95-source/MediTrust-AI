import React, { useEffect, useRef } from 'react';

const GridBackground = () => {
  const gridRef = useRef(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!gridRef.current) return;
      
      const { clientX, clientY } = e;
      const { innerWidth, innerHeight } = window;
      
      const xPercent = (clientX / innerWidth - 0.5) * 20;
      const yPercent = (clientY / innerHeight - 0.5) * 20;
      
      gridRef.current.style.transform = `translate(${xPercent}px, ${yPercent}px)`;
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      <div
        ref={gridRef}
        className="absolute inset-0 transition-transform duration-200 ease-out"
        style={{
          backgroundImage: `
            linear-gradient(rgba(15, 118, 110, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(15, 118, 110, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
          transform: 'perspective(1000px) rotateX(60deg) scale(2)',
          transformOrigin: 'center center'
        }}
      />
      
      {/* Radial gradient overlay for depth */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 0%, rgba(248, 250, 252, 0.8) 100%)'
        }}
      />
    </div>
  );
};

export default GridBackground;