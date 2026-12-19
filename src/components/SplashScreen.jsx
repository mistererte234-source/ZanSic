import { useEffect, useState } from 'react';

export default function SplashScreen({ onDone }) {
  const [phase, setPhase] = useState('in'); // in -> hold -> out

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('hold'), 400);
    const t2 = setTimeout(() => setPhase('out'), 1700);
    const t3 = setTimeout(() => onDone?.(), 2400);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onDone]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse at center, #0a0d18 0%, #05070f 70%)',
        opacity: phase === 'out' ? 0 : 1,
        transition: 'opacity 600ms ease-out',
        pointerEvents: phase === 'out' ? 'none' : 'auto',
      }}
    >
      {/* Mesh glow bg */}
      <div className="absolute inset-0 overflow-hidden opacity-40">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vmin] h-[60vmin] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(250,45,72,0.4) 0%, transparent 60%)',
            filter: 'blur(60px)',
            animation: 'splashPulse 2s ease-in-out infinite',
          }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vmin] h-[80vmin] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(120,119,198,0.25) 0%, transparent 60%)',
            filter: 'blur(80px)',
            animation: 'splashPulse 2.5s ease-in-out infinite 0.3s',
          }}
        />
      </div>

      {/* Logo Z */}
      <div
        className="relative z-10 flex flex-col items-center"
        style={{
          transform: phase === 'in' ? 'scale(0.85)' : 'scale(1)',
          opacity: phase === 'in' ? 0.5 : 1,
          transition: 'transform 700ms cubic-bezier(0.16, 1, 0.3, 1), opacity 700ms ease-out',
        }}
      >
        {/* Glow ring */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(250,45,72,0.3) 0%, transparent 70%)',
            filter: 'blur(30px)',
          }}
        />

        {/* Logo image */}
        <img
          src="/logo-mark.png"
          alt="ZanSic"
          className="relative w-32 h-32 object-contain"
          style={{
            filter: 'drop-shadow(0 0 30px rgba(250,45,72,0.5)) drop-shadow(0 0 60px rgba(120,119,198,0.3))',
            animation: 'splashGlow 1.5s ease-in-out infinite',
          }}
        />

        {/* Brand text */}
        <div className="mt-6 text-center">
          <div
            className="text-white font-bold text-3xl tracking-[0.3em]"
            style={{
              textShadow: '0 0 20px rgba(250,45,72,0.5), 0 0 40px rgba(120,119,198,0.3)',
              animation: 'splashGlow 1.5s ease-in-out infinite',
            }}
          >
            ZANSIC
          </div>
          <div className="mt-2 text-white/40 text-xs tracking-[0.4em] uppercase">
            Ultra Premium · iOS Flow
          </div>
        </div>
      </div>

      <style>{`
        @keyframes splashPulse {
          0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.4; }
          50% { transform: translate(-50%, -50%) scale(1.1); opacity: 0.6; }
        }
        @keyframes splashGlow {
          0%, 100% { filter: drop-shadow(0 0 30px rgba(250,45,72,0.5)) drop-shadow(0 0 60px rgba(120,119,198,0.3)); }
          50% { filter: drop-shadow(0 0 40px rgba(250,45,72,0.8)) drop-shadow(0 0 80px rgba(120,119,198,0.5)); }
        }
      `}</style>
    </div>
  );
}
