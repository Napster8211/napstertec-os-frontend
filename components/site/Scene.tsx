"use client";
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

const letter = (pts: number[][]) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
const N = letter([[-2.3, -1.3], [-2.3, 1.3], [-1.7, 1.3], [-.55, -.25], [-.55, 1.3], [.05, 1.3], [.05, -1.3], [-.5, -1.3], [-1.7, .35], [-1.7, -1.3]]);
const T = letter([[.3, 1.3], [2.5, 1.3], [2.3, .75], [1.55, .75], [1.55, -1.3], [.9, -1.3], [.9, .75], [.3, .75]]);

// Circuit traces running out from the monogram, each carrying a light pulse
const TRACES = [-1, 1].flatMap(side => [-.9, -.3, .3, .9].map((y, i) => {
  const bend = (i < 2 ? -1 : 1) * .6;
  return [[2.7, y], [3.5, y], [4.1, y + bend], [5.6 + (i % 2), y + bend]].map(([x, py]) => new THREE.Vector3(x * side, py, -.5));
}));

function Traces() {
  const pulses = useRef<THREE.Group>(null);
  const paths = useMemo(() => TRACES.map(p => {
    const path = new THREE.CurvePath<THREE.Vector3>();
    p.slice(1).forEach((b, i) => path.add(new THREE.LineCurve3(p[i], b)));
    return { path, geo: new THREE.TubeGeometry(path, 40, .012, 5) };
  }), []);
  useFrame(({ clock }) => pulses.current?.children.forEach((m, i) => paths[i].path.getPointAt((clock.elapsedTime * .3 + i * .17) % 1, m.position)));
  return <>
    {paths.map((p, i) => <mesh key={i} geometry={p.geo}><meshBasicMaterial color="#1E90FF" transparent opacity={.45} /></mesh>)}
    <group ref={pulses}>{paths.map((_, i) => <mesh key={i}><sphereGeometry args={[.07, 10, 10]} /><meshBasicMaterial color="#5CE1FF" /></mesh>)}</group>
  </>;
}

function Monogram({ still }: { still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const opts = { depth: .5, bevelEnabled: true, bevelSize: .06, bevelThickness: .08, bevelSegments: 3 };
  useFrame(({ pointer, clock, viewport }, dt) => {
    const g = group.current; if (!g) return;
    g.scale.setScalar(Math.min(1, viewport.width / 6));
    if (still) return;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, pointer.x * .5 + Math.sin(clock.elapsedTime * .5) * .15, 3, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -pointer.y * .25, 3, dt);
  });
  return <group ref={group}>
    {[N, T].map((s, i) => <mesh key={i} position={[0, 0, -.25]}>
      <extrudeGeometry args={[s, opts]} />
      <meshStandardMaterial color="#D9E2EC" metalness={.75} roughness={.25} />
    </mesh>)}
    <Traces />
  </group>;
}

export default function Scene() {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);
  return <div ref={box} className="h-full w-full" aria-hidden>
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 9], fov: 40 }} frameloop={still || !visible ? 'demand' : 'always'} eventSource={typeof document !== 'undefined' ? document.body : undefined} eventPrefix="client">
      <ambientLight intensity={.6} />
      <directionalLight position={[3, 4, 5]} intensity={2.5} />
      <pointLight position={[-4, -1, 3]} color="#1E90FF" intensity={60} />
      <pointLight position={[4, 2, 1]} color="#5CE1FF" intensity={30} />
      <Monogram still={still} />
    </Canvas>
  </div>;
}
