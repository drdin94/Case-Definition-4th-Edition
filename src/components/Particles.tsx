import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useReducedMotion } from 'motion/react';
import * as THREE from 'three';

// A slowly turning sphere of points, a visual stand-in for the surveillance network.
function Particles({ still, count = 1400 }: { still: boolean; count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = 1.6 + (Math.random() - 0.5) * 0.12;
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, [count]);

  useFrame((_, dt) => {
    if (ref.current && !still) {
      ref.current.rotation.y += dt * 0.12;
      ref.current.rotation.x += dt * 0.03;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.022} color="#2997ff" transparent opacity={0.85} sizeAttenuation />
    </points>
  );
}

export default function Background() {
  // Reduce-motion users get one still frame, and the render loop stops.
  const still = useReducedMotion() ?? false;
  return (
    <Canvas camera={{ position: [0, 0, 4.2], fov: 50 }} dpr={[1, 2]} frameloop={still ? 'demand' : 'always'}>
      <Particles still={still} />
    </Canvas>
  );
}
