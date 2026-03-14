import React from 'react';
import SmokeCursor from './components/SmokeCursor/SmokeCursor';
import './App.css';

function App() {
  return (
    <div className="app-wrapper">
      <SmokeCursor 
        initialBackground="black" 
        enableSmoke={true} 
        particleDensity="high" 
      >
        {/* Content overlay is now inside SmokeCursor so it inherits background-aware styles */}
        <div className="content-overlay">
          <h1 className="main-title">Aether</h1>
          <p className="subtitle">Interactive Cursor Fluid Dynamics</p>
          <div className="info-badges">
            <span>WebGL Powered</span>
            <span>GPU Accelerated</span>
            <span>React Three Fiber</span>
          </div>
        </div>
      </SmokeCursor>
    </div>
  );
}

export default App;
