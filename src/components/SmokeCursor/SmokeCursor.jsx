import React, { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import FluidSimulation from './FluidSimulation';
import './SmokeCursor.css';

const BackgroundOptions = [
  { id: 'white', name: 'White', color: '#ffffff' },
  { id: 'black', name: 'Black', color: '#050505' },
  { id: 'dark-blue', name: 'Dark Blue', color: '#0a192f' },
  { id: 'purple', name: 'Purple', color: '#2d1b4e' },
  { id: 'pink', name: 'Pink', color: '#4e1b3d' },
  { id: 'orange', name: 'Orange', color: '#4e2f1b' },
  { id: 'teal', name: 'Teal', color: '#1b4e4e' },
  { id: 'grey', name: 'Grey', color: '#2a2a2a' },
  { id: 'gradient-dark', name: 'Gradient Dark', color: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)' },
  { id: 'gradient-light', name: 'Gradient Light', color: 'linear-gradient(135deg, #e0eafc, #cfdef3)' }
];

const SmokeCursor = ({ 
  initialBackground = 'black', 
  enableSmoke = true, 
  particleDensity = 'medium',
  children
}) => {
  const [activeBg, setActiveBg] = useState(initialBackground);
  const mouse = useRef({ x: 0, y: 0 });
  const cursorRef = useRef(null);

  // Smoke color mapping logic
  const getSmokeColor = (bg) => {
    if (['white', 'gradient-light'].includes(bg)) return 'black';
    if (['black', 'dark-blue', 'grey', 'gradient-dark'].includes(bg)) return 'grey';
    if (['orange', 'pink', 'purple'].includes(bg)) return 'red';
    if (['teal'].includes(bg)) return 'orange';
    return 'grey';
  };

  const smokeColor = getSmokeColor(activeBg);

  useEffect(() => {
    const handleMouseMove = (e) => {
      // Normalize mouse coords for Three.js (-1 to 1)
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;

      // GSAP for smooth cursor follower
      if (cursorRef.current) {
        gsap.to(cursorRef.current, {
          x: e.clientX,
          y: e.clientY,
          duration: 0.2, // smoothing
          ease: 'power2.out'
        });
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className={`smoke-cursor-container bg-${activeBg}`}>
      {/* Default Cursor Replacement */}
      <div 
        ref={cursorRef} 
        className="custom-cursor-follower"
        style={{
          transform: `translate(-50%, -50%)`,
          backgroundColor: smokeColor === 'black' ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.8)',
          boxShadow: smokeColor === 'black' ? '0 0 20px rgba(0,0,0,0.2)' : '0 0 20px rgba(255,255,255,0.4)'
        }}
      />

      <div className="smoke-cursor-canvas">
        {enableSmoke && (
          <FluidSimulation smokeColor={smokeColor} />
        )}
      </div>

      {/* Render page content here */}
      {children}

      {/* Background Selector UI */}
      <div className="ui-overlay">
        <h3 className="ui-title">Curated Aesthetics</h3>
        <div className="bg-selector">
          {BackgroundOptions.map((opt) => (
            <button
              key={opt.id}
              className={`bg-option bg-${opt.id} ${activeBg === opt.id ? 'active' : ''}`}
              title={opt.name}
              onClick={() => setActiveBg(opt.id)}
            />
          ))}
        </div>
      </div>

      <style>{`
        body {
          margin: 0;
          padding: 0;
          cursor: none; /* Hide default cursor */
          background: #000;
          overflow: hidden;
        }
        * {
          cursor: none !important;
        }
      `}</style>
    </div>
  );
};

export default SmokeCursor;
