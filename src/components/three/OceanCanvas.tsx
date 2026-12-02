"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const vertex = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uScroll;
  varying float vElev;
  varying float vDepth;

  // Sum of directional waves (Gerstner-inspired heights)
  float wave(vec2 p, vec2 dir, float freq, float speed, float amp) {
    return sin(dot(p, normalize(dir)) * freq + uTime * speed) * amp;
  }

  void main() {
    vec3 p = position;
    float h = 0.0;
    h += wave(p.xz, vec2(1.0, 0.35), 0.22, 0.9, 0.55);
    h += wave(p.xz, vec2(-0.6, 1.0), 0.38, 1.2, 0.28);
    h += wave(p.xz, vec2(0.25, -1.0), 0.75, 1.7, 0.12);
    h += wave(p.xz, vec2(1.0, 1.0), 1.4, 2.3, 0.05);
    // gentle swell lifted around the cursor
    float d = distance(p.xz, uMouse * vec2(18.0, 10.0) + vec2(0.0, -2.0));
    h += exp(-d * d * 0.02) * 0.9 * (1.0 - uScroll);
    p.y += h * (1.0 + uScroll * 0.6);
    vElev = h;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (2.6 + h * 0.9) * (26.0 / vDepth);
  }
`;

const fragment = /* glsl */ `
  uniform float uScroll;
  varying float vElev;
  varying float vDepth;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;
    float soft = smoothstep(0.5, 0.0, r);
    vec3 deep = vec3(0.09, 0.40, 0.78);
    vec3 crest = vec3(0.55, 0.93, 0.98);
    vec3 col = mix(deep, crest, smoothstep(-0.5, 1.0, vElev));
    float fog = smoothstep(60.0, 8.0, vDepth);
    gl_FragColor = vec4(col, soft * fog * (0.85 - uScroll * 0.5));
  }
`;

function Ocean({ scrollRef }: { scrollRef: React.RefObject<number> }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const mouse = useRef(new THREE.Vector2(0, 0));
  const target = useRef(new THREE.Vector2(0, 0));
  const { camera, size } = useThree();

  const geometry = useMemo(() => {
    const cols = size.width < 768 ? 120 : 200;
    const rows = size.width < 768 ? 80 : 130;
    const w = 70, d = 46;
    const pos = new Float32Array(cols * rows * 3);
    let i = 0;
    for (let z = 0; z < rows; z++)
      for (let x = 0; x < cols; x++) {
        pos[i++] = (x / (cols - 1) - 0.5) * w;
        pos[i++] = 0;
        pos[i++] = (z / (rows - 1) - 0.85) * d;
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [size.width]);

  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uMouse: { value: new THREE.Vector2() }, uScroll: { value: 0 } }),
    [],
  );

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      target.current.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((_, dt) => {
    if (!mat.current) return;
    const s = scrollRef.current ?? 0;
    mouse.current.lerp(target.current, 0.05);
    mat.current.uniforms.uTime.value += Math.min(dt, 0.05);
    mat.current.uniforms.uMouse.value.copy(mouse.current);
    mat.current.uniforms.uScroll.value = s;
    // Cinematic camera drift + parallax + scroll dive
    camera.position.x = mouse.current.x * 1.6;
    camera.position.y = 3.2 - mouse.current.y * 0.6 + s * 5;
    camera.position.z = 11 - s * 4;
    camera.lookAt(0, s * 1.5, -12);
  });

  return (
    <points geometry={geometry}>
      <shaderMaterial ref={mat} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

/** Renders only while visible; static single frame for reduced-motion users. */
export default function OceanCanvas({ scrollRef, active = true }: { scrollRef: React.RefObject<number>; active?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    setReduce(matchMedia("(prefers-reduced-motion: reduce)").matches);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 3.2, 11], fov: 52, near: 0.1, far: 120 }}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        frameloop={reduce ? "demand" : visible && active ? "always" : "never"}
      >
        <Ocean scrollRef={scrollRef} />
      </Canvas>
    </div>
  );
}
