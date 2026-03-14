import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const vertexShader = `
  varying vec2 vUv;
  varying float vLife;
  varying vec3 vColor;
  attribute float life;
  attribute float size;
  attribute vec3 color;
  attribute vec3 velocity;
  uniform float uTime;

  void main() {
    vUv = uv;
    vLife = life;
    vColor = color;
    
    // Position is already updated on CPU for simplicity in this implementation
    // or we could do it on GPU. For ink-like movement, let's do small per-frame updates on CPU
    // and use GPU for rendering and fading.
    
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = size * (vLife) * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = `
  varying vec2 vUv;
  varying float vLife;
  varying vec3 vColor;
  
  void main() {
    vec2 centeredCoord = gl_PointCoord - vec2(0.5);
    centeredCoord.y *= 2.0; 
    
    float dist = length(centeredCoord);
    // Sharper edges for a more defined look
    float alpha = smoothstep(0.45, 0.35, dist) * vLife;
    
    if (alpha < 0.01) discard;
    
    gl_FragColor = vec4(vColor, alpha * 0.4);
  }
`;

const SmokeParticles = ({ mouse, smokeColor = 'grey', particleDensity = 'medium' }) => {
  const count = particleDensity === 'high' ? 2000 : particleDensity === 'medium' ? 1000 : 500;
  const mesh = useRef();
  const particles = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const life = new Float32Array(count);
    const size = new Float32Array(count);
    const color = new Float32Array(count * 3);
    const velocity = new Float32Array(count * 3);
    
    for (let i = 0; i < count; i++) {
      life[i] = 0; // inactive
      // size 0.15 = ~9px width at scale 60
      // 1.0 = 60px. Let's aim for 30-60px total.
      size[i] = Math.random() * 0.4 + 0.6; 
    }
    
    return { pos, life, size, color, velocity };
  }, [count]);

  const colorRef = useRef(new THREE.Color('#888888'));
  
  useEffect(() => {
    const colorMap = {
      black: '#000000',
      grey: '#888888',
      red: '#ff4d4d',
      orange: '#ff944d'
    };
    colorRef.current.set(colorMap[smokeColor] || '#888888');
  }, [smokeColor]);

  const { viewport } = useThree();
  const lastMouse = useRef({ x: 0, y: 0 });
  const cursor = useRef(0);

  useFrame((state) => {
    const { pos, life, size, color, velocity } = particles;
    const time = state.clock.getElapsedTime();
    
    // Spawn new particles if mouse moved
    const dx = mouse.current.x - lastMouse.current.x;
    const dy = mouse.current.y - lastMouse.current.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    if (dist > 0.01) {
      const spawnCount = Math.min(5, Math.floor(dist * 40)); // Reduced spawn rate
      for (let i = 0; i < spawnCount; i++) {
        const idx = cursor.current;
        pos[idx * 3] = (mouse.current.x * viewport.width) / 2;
        pos[idx * 3 + 1] = (mouse.current.y * viewport.height) / 2;
        pos[idx * 3 + 2] = 0;
        
        life[idx] = 1.0;
        
        // Random velocity for "diffusion"
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 0.03; // Slightly reduced speed for tighter feel
        velocity[idx * 3] = Math.cos(angle) * speed;
        velocity[idx * 3 + 1] = Math.sin(angle) * speed;
        velocity[idx * 3 + 2] = (Math.random() - 0.5) * 0.01;
        
        // Color randomization
        color[idx * 3] = colorRef.current.r * (0.8 + Math.random() * 0.2);
        color[idx * 3 + 1] = colorRef.current.g * (0.8 + Math.random() * 0.2);
        color[idx * 3 + 2] = colorRef.current.b * (0.8 + Math.random() * 0.2);
        
        cursor.current = (cursor.current + 1) % count;
      }
    }
    
    lastMouse.current = { ...mouse.current };

    // Update existing particles
    for (let i = 0; i < count; i++) {
      if (life[i] > 0) {
        // Move
        pos[i * 3] += velocity[i * 3];
        pos[i * 3 + 1] += velocity[i * 3 + 1];
        
        // Add some noise/wobble
        pos[i * 3] += Math.sin(time * 2 + i) * 0.005;
        pos[i * 3 + 1] += Math.cos(time * 2 + i) * 0.005;
        
        // Age
        life[i] -= 0.06; // Much faster fade
        
        // Growth
        // size[i] += 0.1;
      }
    }
    
    mesh.current.geometry.attributes.position.needsUpdate = true;
    mesh.current.geometry.attributes.life.needsUpdate = true;
    mesh.current.geometry.attributes.color.needsUpdate = true;
  });

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={particles.pos}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-life"
          count={count}
          array={particles.life}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-size"
          count={count}
          array={particles.size}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={particles.color}
          itemSize={3}
        />
      </bufferGeometry>
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{
          uTime: { value: 0 }
        }}
      />
    </points>
  );
};

export default SmokeParticles;
