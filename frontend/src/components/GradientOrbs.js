import React from 'react';

const GradientOrbs = () => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Large gradient orbs */}
      <div
        className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-20 blur-3xl animate-float"
        style={{
          background: 'radial-gradient(circle, rgba(15, 118, 110, 0.4) 0%, transparent 70%)',
          animation: 'float 20s ease-in-out infinite'
        }}
      />
      
      <div
        className="absolute top-1/3 -left-32 w-80 h-80 rounded-full opacity-15 blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(14, 165, 233, 0.3) 0%, transparent 70%)',
          animation: 'float 25s ease-in-out infinite reverse'
        }}
      />
      
      <div
        className="absolute bottom-20 right-1/4 w-72 h-72 rounded-full opacity-10 blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.3) 0%, transparent 70%)',
          animation: 'float 30s ease-in-out infinite'
        }}
      />

      {/* Smaller accent orbs */}
      <div
        className="absolute top-1/2 right-1/3 w-40 h-40 rounded-full opacity-20 blur-2xl"
        style={{
          background: 'radial-gradient(circle, rgba(15, 118, 110, 0.5) 0%, transparent 70%)',
          animation: 'float 15s ease-in-out infinite'
        }}
      />
      
      <div
        className="absolute bottom-1/4 left-1/3 w-56 h-56 rounded-full opacity-15 blur-2xl"
        style={{
          background: 'radial-gradient(circle, rgba(14, 165, 233, 0.4) 0%, transparent 70%)',
          animation: 'float 22s ease-in-out infinite reverse'
        }}
      />

      {/* Animated gradient mesh */}
      <div className="absolute inset-0 opacity-30">
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(ellipse at 20% 30%, rgba(15, 118, 110, 0.15) 0%, transparent 50%),
              radial-gradient(ellipse at 80% 70%, rgba(14, 165, 233, 0.15) 0%, transparent 50%),
              radial-gradient(ellipse at 50% 50%, rgba(16, 185, 129, 0.1) 0%, transparent 50%)
            `
          }}
        />
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          33% {
            transform: translate(30px, -30px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }
      `}</style>
    </div>
  );
};

export default GradientOrbs;