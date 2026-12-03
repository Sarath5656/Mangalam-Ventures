"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/* ───────────────────────── Shared wave model (GLSL + JS kept in sync) ───────────────────────── */

const AMP = 0.55; // overall sea state for the voyage scene
const WAVES: [number, number, number, number, number][] = [
  // dirX, dirZ, freq, speed, amp
  [1.0, 0.35, 0.22, 0.9, 0.55],
  [-0.6, 1.0, 0.38, 1.2, 0.28],
  [0.25, -1.0, 0.75, 1.7, 0.12],
  [1.0, 1.0, 1.4, 2.3, 0.05],
];
const norm = WAVES.map(([x, z]) => {
  const l = Math.hypot(x, z);
  return [x / l, z / l];
});
function waveHeight(x: number, z: number, t: number) {
  let h = 0;
  for (let i = 0; i < WAVES.length; i++) {
    const [, , f, s, a] = WAVES[i];
    h += Math.sin((x * norm[i][0] + z * norm[i][1]) * f + t * s) * a;
  }
  return h * AMP;
}
const f = (n: number) => n.toFixed(3);
const GLSL_WAVE = /* glsl */ `
  uniform float uTime;
  float w(vec2 p, vec2 d, float fr, float s, float a) { return sin(dot(p, normalize(d)) * fr + uTime * s) * a; }
  float waveH(vec2 p) {
    float h = ${WAVES.map((v) => `w(p, vec2(${f(v[0])}, ${f(v[1])}), ${f(v[2])}, ${f(v[3])}, ${f(v[4])})`).join(" + ")};
    return h * ${f(AMP)};
  }
`;

/* ───────────────────────── Ocean: solid surface + glowing point field ───────────────────────── */

function Ocean({ centerRef, dawn }: { centerRef: React.RefObject<THREE.Vector3>; dawn: React.RefObject<number> }) {
  const surf = useRef<THREE.ShaderMaterial>(null);
  const pts = useRef<THREE.ShaderMaterial>(null);
  const surfMesh = useRef<THREE.Mesh>(null);
  const ptsMesh = useRef<THREE.Points>(null);
  const { size } = useThree();
  const SIZE = 110;

  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uDawn: { value: 0 } }), []);
  const ptsGeo = useMemo(() => {
    const n = size.width < 768 ? 110 : 170;
    const pos = new Float32Array(n * n * 3);
    let i = 0;
    for (let z = 0; z < n; z++)
      for (let x = 0; x < n; x++) {
        pos[i++] = (x / (n - 1) - 0.5) * SIZE;
        pos[i++] = 0;
        pos[i++] = (z / (n - 1) - 0.5) * SIZE;
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [size.width]);
  const surfGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(SIZE, SIZE, 140, 140);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);

  useFrame((_, dt) => {
    uniforms.uTime.value += Math.min(dt, 0.05);
    uniforms.uDawn.value = dawn.current ?? 0;
    // Ocean grid follows the ship (snapped) so the sea is endless; waves stay in world space.
    const c = centerRef.current!;
    const sx = Math.round(c.x / 2) * 2, sz = Math.round(c.z / 2) * 2;
    surfMesh.current?.position.set(sx, 0, sz);
    ptsMesh.current?.position.set(sx, 0, sz);
  });

  return (
    <>
      <mesh ref={surfMesh} geometry={surfGeo} renderOrder={0}>
        <shaderMaterial
          ref={surf}
          uniforms={uniforms}
          vertexShader={/* glsl */ `
            ${GLSL_WAVE}
            varying float vH; varying float vDepth; varying vec3 vWorld;
            void main() {
              vec4 wp = modelMatrix * vec4(position, 1.0);
              float h = waveH(wp.xz) - 0.08;
              wp.y += h; vH = h; vWorld = wp.xyz;
              vec4 mv = viewMatrix * wp; vDepth = -mv.z;
              gl_Position = projectionMatrix * mv;
            }`}
          fragmentShader={/* glsl */ `
            uniform float uDawn;
            varying float vH; varying float vDepth; varying vec3 vWorld;
            void main() {
              vec3 deep = mix(vec3(0.015, 0.05, 0.11), vec3(0.04, 0.10, 0.20), uDawn);
              vec3 crest = mix(vec3(0.05, 0.22, 0.42), vec3(0.35, 0.42, 0.55), uDawn);
              vec3 col = mix(deep, crest, smoothstep(-0.35, 0.55, vH));
              vec3 fogc = mix(vec3(0.016, 0.043, 0.094), vec3(0.55, 0.36, 0.30), uDawn);
              float fog = smoothstep(18.0, 60.0, vDepth);
              gl_FragColor = vec4(mix(col, fogc, fog), 1.0);
            }`}
        />
      </mesh>
      <points ref={ptsMesh} geometry={ptsGeo} renderOrder={2}>
        <shaderMaterial
          ref={pts}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexShader={/* glsl */ `
            ${GLSL_WAVE}
            varying float vH; varying float vDepth;
            void main() {
              vec4 wp = modelMatrix * vec4(position, 1.0);
              float h = waveH(wp.xz);
              wp.y += h; vH = h;
              vec4 mv = viewMatrix * wp; vDepth = -mv.z;
              gl_Position = projectionMatrix * mv;
              gl_PointSize = (2.2 + h * 1.2) * (30.0 / vDepth);
            }`}
          fragmentShader={/* glsl */ `
            uniform float uDawn;
            varying float vH; varying float vDepth;
            void main() {
              float r = length(gl_PointCoord - 0.5);
              if (r > 0.5) discard;
              vec3 c = mix(vec3(0.10, 0.45, 0.85), vec3(0.6, 0.95, 1.0), smoothstep(-0.3, 0.6, vH));
              c = mix(c, vec3(1.0, 0.82, 0.62), uDawn * 0.35);
              float fade = smoothstep(55.0, 6.0, vDepth);
              gl_FragColor = vec4(c, smoothstep(0.5, 0.0, r) * fade * 0.65);
            }`}
        />
      </points>
    </>
  );
}

/* ───────────────────────── Ship (procedural, original low-poly design) ───────────────────────── */

const L = 11; // hull length (bow points +X)
const W = 1.15; // half beam

function useShipParts() {
  return useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-L / 2, -W);
    shape.lineTo(L / 2 - 2.4, -W);
    shape.quadraticCurveTo(L / 2 - 0.1, -W * 0.7, L / 2 + 0.5, 0);
    shape.quadraticCurveTo(L / 2 - 0.1, W * 0.7, L / 2 - 2.4, W);
    shape.lineTo(-L / 2, W);
    shape.quadraticCurveTo(-L / 2 - 0.45, 0, -L / 2, -W);

    const mk = (depth: number) => {
      const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1, curveSegments: 14 });
      g.rotateX(-Math.PI / 2);
      return g;
    };
    const hull = mk(1.5);
    hull.translate(0, -0.7, 0);
    const stripe = mk(0.1);
    stripe.scale(1.012, 1, 1.03);
    stripe.translate(0, 0.02, 0);
    const deck = mk(0.04);
    deck.scale(0.985, 1, 0.95);
    deck.translate(0, 0.8, 0);

    // Containers (deterministic pseudo-random stacks)
    const palette = ["#12305e", "#1665c4", "#e9eff7", "#4f9cf2", "#0f766e", "#64748b", "#a5f3fc", "#cbd5e1"].map((c) => new THREE.Color(c));
    const boxes: { p: [number, number, number]; c: THREE.Color }[] = [];
    let seed = 7;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let bay = 0; bay < 6; bay++) {
      for (let row = -1; row <= 1; row++) {
        if (bay === 5 && row !== 0) continue; // hull narrows toward the bow
        const tiers = 1 + Math.floor(rnd() * 3.2);
        for (let t = 0; t < Math.max(1, tiers); t++) {
          boxes.push({ p: [-2.75 + bay * 1.22, 0.82 + 0.26 + t * 0.52, row * 0.66], c: palette[Math.floor(rnd() * palette.length)] });
        }
      }
    }
    return { hull, stripe, deck, boxes };
  }, []);
}

function Ship({ shipRef }: { shipRef: React.RefObject<THREE.Group | null> }) {
  const { hull, stripe, deck, boxes } = useShipParts();
  const inst = useRef<THREE.InstancedMesh>(null);
  const lights = useRef<THREE.Group>(null);

  useEffect(() => {
    const m = new THREE.Matrix4();
    boxes.forEach((b, i) => {
      m.makeTranslation(...b.p);
      inst.current!.setMatrixAt(i, m);
      inst.current!.setColorAt(i, b.c);
    });
    inst.current!.instanceMatrix.needsUpdate = true;
    if (inst.current!.instanceColor) inst.current!.instanceColor.needsUpdate = true;
  }, [boxes]);

  useFrame(({ clock }) => {
    // Blink the mast light
    const on = Math.sin(clock.elapsedTime * 3) > 0.6;
    const m = lights.current?.children[2] as THREE.Mesh | undefined;
    if (m) (m.material as THREE.MeshBasicMaterial).color.setScalar(on ? 1 : 0.25);
  });

  const white = "#e9eff7";
  return (
    <group ref={shipRef}>
      <mesh geometry={hull} castShadow>
        <meshStandardMaterial color="#1a3d75" roughness={0.45} metalness={0.2} />
      </mesh>
      <mesh geometry={stripe}>
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.6} roughness={0.4} />
      </mesh>
      <mesh geometry={deck}>
        <meshStandardMaterial color="#5b6b82" roughness={0.9} />
      </mesh>

      <instancedMesh ref={inst} args={[undefined, undefined, boxes.length]}>
        <boxGeometry args={[1.14, 0.5, 0.62]} />
        <meshStandardMaterial roughness={0.6} metalness={0.1} />
      </instancedMesh>

      {/* Bridge / accommodation block at the stern */}
      <group position={[-4.25, 0.82, 0]}>
        <mesh position={[0, 0.95, 0]}>
          <boxGeometry args={[1.3, 1.9, 1.9]} />
          <meshStandardMaterial color={white} roughness={0.5} />
        </mesh>
        <mesh position={[0.02, 1.62, 0]}>
          <boxGeometry args={[1.32, 0.2, 1.92]} />
          <meshStandardMaterial color="#0a1628" emissive="#67e8f9" emissiveIntensity={0.55} />
        </mesh>
        <mesh position={[0.1, 1.95, 0]}>
          <boxGeometry args={[0.9, 0.08, 2.7]} />
          <meshStandardMaterial color={white} />
        </mesh>
        <mesh position={[-0.55, 2.35, 0]}>
          <cylinderGeometry args={[0.24, 0.3, 0.9, 16]} />
          <meshStandardMaterial color="#0b1f3f" />
        </mesh>
        <mesh position={[-0.55, 2.62, 0]}>
          <cylinderGeometry args={[0.245, 0.245, 0.12, 16]} />
          <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0.2, 2.35, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.7, 6]} />
          <meshStandardMaterial color={white} />
        </mesh>
      </group>

      {/* Fore mast + navigation lights */}
      <mesh position={[4.7, 1.55, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 1.5, 8]} />
        <meshStandardMaterial color={white} />
      </mesh>
      <group ref={lights}>
        <mesh position={[-3.9, 2.75, 1.36]}>
          <sphereGeometry args={[0.07, 8, 8]} />
          <meshBasicMaterial color="#22ff88" />
        </mesh>
        <mesh position={[-3.9, 2.75, -1.36]}>
          <sphereGeometry args={[0.07, 8, 8]} />
          <meshBasicMaterial color="#ff3b3b" />
        </mesh>
        <mesh position={[4.7, 2.35, 0]}>
          <sphereGeometry args={[0.08, 8, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
    </group>
  );
}

/* ───────────────────────── Foam wake ───────────────────────── */

const WAKE_N = 520;
function Wake({ shipRef }: { shipRef: React.RefObject<THREE.Group | null> }) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(WAKE_N * 3), 3));
    g.setAttribute("aLife", new THREE.BufferAttribute(new Float32Array(WAKE_N), 1));
    return g;
  }, []);
  const vel = useMemo(() => new Float32Array(WAKE_N * 3), []);
  const cursor = useRef(0);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const elapsed = useRef(0);

  useFrame((_, dt) => {
    const ship = shipRef.current;
    if (!ship) return;
    dt = Math.min(dt, 0.05);
    elapsed.current += dt;
    const pos = geo.attributes.position.array as Float32Array;
    const life = geo.attributes.aLife.array as Float32Array;
    // Spawn at stern corners and bow
    for (let k = 0; k < 6; k++) {
      const i = cursor.current;
      cursor.current = (cursor.current + 1) % WAKE_N;
      const side = k % 2 ? 1 : -1;
      const atBow = k >= 4;
      tmp.set(atBow ? L / 2 + 0.2 : -L / 2 - 0.2, 0, side * (atBow ? 0.3 : 0.9) + (Math.random() - 0.5) * 0.3).applyMatrix4(ship.matrixWorld);
      pos[i * 3] = tmp.x;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = tmp.z;
      const spread = atBow ? 1.6 : 0.7;
      vel[i * 3] = (Math.random() - 0.5) * 0.3;
      vel[i * 3 + 2] = side * (0.4 + Math.random() * spread);
      life[i] = 1;
    }
    for (let i = 0; i < WAKE_N; i++) {
      if (life[i] <= 0) continue;
      life[i] -= dt * 0.32;
      pos[i * 3] += vel[i * 3] * dt;
      pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
      vel[i * 3 + 2] *= 0.985;
      pos[i * 3 + 1] = waveHeight(pos[i * 3], pos[i * 3 + 2], elapsed.current) + 0.04;
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.aLife.needsUpdate = true;
  });

  return (
    <points geometry={geo} frustumCulled={false} renderOrder={3}>
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexShader={/* glsl */ `
          attribute float aLife; varying float vLife;
          void main() {
            vLife = aLife;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = max(0.0, (1.0 - aLife) * 7.0 + 2.0) * (22.0 / -mv.z) * step(0.0, aLife);
          }`}
        fragmentShader={/* glsl */ `
          varying float vLife;
          void main() {
            float r = length(gl_PointCoord - 0.5);
            if (r > 0.5 || vLife <= 0.0) discard;
            gl_FragColor = vec4(vec3(0.85, 0.97, 1.0), smoothstep(0.5, 0.0, r) * vLife * 0.55);
          }`}
      />
    </points>
  );
}

/* ───────────────────────── Director: ship motion + scroll-driven camera ───────────────────────── */

// Camera offsets relative to the ship along the voyage (0 → 1)
const CAM_PATH = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-16, 9, 16), //  01 high stern three-quarter
  new THREE.Vector3(-3, 4.5, 20), //    side tracking
  new THREE.Vector3(12, 3, 13), //   02 low bow three-quarter
  new THREE.Vector3(10, 7, -16), //     sweeping across the bow
  new THREE.Vector3(-25, 5.5, -4), // 03 low behind the stern, sailing into the dawn
]);

function Director({ progressRef, shipRef, centerRef, dawn }: {
  progressRef: React.RefObject<number>;
  shipRef: React.RefObject<THREE.Group | null>;
  centerRef: React.RefObject<THREE.Vector3>;
  dawn: React.RefObject<number>;
}) {
  const { camera, size, scene } = useThree();
  const p = useRef(0);
  const mouse = useRef(new THREE.Vector2());
  const mouseT = useRef(new THREE.Vector2());
  const t = useRef(0);
  const key = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const look = useMemo(() => new THREE.Vector3(), []);
  const off = useMemo(() => new THREE.Vector3(), []);
  const night = useMemo(() => new THREE.Color("#9cc9ff"), []);
  const sunrise = useMemo(() => new THREE.Color("#ffc58f"), []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => mouseT.current.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    addEventListener("pointermove", onMove, { passive: true });
    return () => removeEventListener("pointermove", onMove);
  }, []);

  useFrame((_, dt) => {
    dt = Math.min(dt, 0.05);
    t.current += dt;
    p.current += ((progressRef.current ?? 0) - p.current) * Math.min(1, dt * 4); // smoothed scroll
    mouse.current.lerp(mouseT.current, Math.min(1, dt * 3));
    const pr = p.current;
    dawn.current = THREE.MathUtils.smoothstep(pr, 0.45, 1);

    // Ship sails along +X: scroll drives distance, plus a slow idle drift.
    const ship = shipRef.current!;
    const x = pr * 70 + t.current * 0.6;
    const z = Math.sin(pr * Math.PI) * 6;
    const now = t.current;
    const bow = waveHeight(x + 4.5, z, now), stern = waveHeight(x - 4.5, z, now);
    const port = waveHeight(x, z - 1.1, now), stbd = waveHeight(x, z + 1.1, now);
    ship.position.set(x, (bow + stern + port + stbd) / 4 + 0.02, z);
    ship.rotation.set((port - stbd) * 0.35, -Math.cos(pr * Math.PI) * 0.18, Math.atan2(bow - stern, 9) * 0.9);
    centerRef.current!.set(x, 0, z);

    // Camera follows its path around the ship; mouse adds an orbit nudge.
    CAM_PATH.getPoint(THREE.MathUtils.clamp(pr, 0, 1), off);
    off.applyAxisAngle(THREE.Object3D.DEFAULT_UP, -mouse.current.x * 0.35);
    off.y += -mouse.current.y * 1.5;
    const portrait = size.width < size.height;
    if (portrait) off.multiplyScalar(1.75);
    camera.position.set(x + off.x, Math.max(1.2, off.y), z + off.z);
    // Look further ahead as dawn arrives so the horizon glow comes into frame.
    // On portrait screens keep the ship in the upper half, clear of the chapter text.
    if (portrait) look.set(x + 1.5 + dawn.current * 5, -2.4 - dawn.current * 1.4, z);
    else look.set(x + 1.5 + dawn.current * 14, 0.9 + dawn.current * 1.2, z);
    camera.lookAt(look);
    const cam = camera as THREE.PerspectiveCamera;
    const fov = portrait ? 58 : 40;
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }

    // Night → dawn lighting
    if (key.current) {
      key.current.color.copy(night).lerp(sunrise, dawn.current);
      key.current.intensity = 2 + dawn.current * 1.2;
      key.current.position.set(x + 20, 14 - dawn.current * 9, z + 18 - dawn.current * 18);
      key.current.target.position.set(x, 0, z);
      key.current.target.updateMatrixWorld();
    }
    if (hemi.current) hemi.current.intensity = 1.1 + dawn.current * 0.5;
    (scene.fog as THREE.Fog | null)?.color.setRGB(0.016 + dawn.current * 0.5, 0.043 + dawn.current * 0.3, 0.094 + dawn.current * 0.2);
  });

  return (
    <>
      <hemisphereLight ref={hemi} args={["#bcdcff", "#0b1f3f", 1.1]} />
      <directionalLight ref={key} intensity={1.4} />
      <directionalLight position={[-20, 6, 20]} intensity={0.6} color="#22d3ee" />
    </>
  );
}

/* ───────────────────────── Canvas ───────────────────────── */

export default function ShipScene({ progressRef, onDawn }: { progressRef: React.RefObject<number>; onDawn?: (v: number) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const shipRef = useRef<THREE.Group>(null);
  const centerRef = useRef(new THREE.Vector3());
  const dawn = useRef(0);
  const [visible, setVisible] = useState(false);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    setReduce(matchMedia("(prefers-reduced-motion: reduce)").matches);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    if (wrap.current) io.observe(wrap.current);
    let raf = 0;
    const loop = () => {
      onDawn?.(dawn.current);
      raf = requestAnimationFrame(loop);
    };
    if (onDawn) raf = requestAnimationFrame(loop);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [onDawn]);

  return (
    <div ref={wrap} className="absolute inset-0" aria-hidden="true">
      <Canvas
        dpr={[1, 1.6]}
        camera={{ position: [-15, 9, 15], fov: 40, near: 0.1, far: 200 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        frameloop={reduce ? "demand" : visible ? "always" : "never"}
        onCreated={({ scene }) => (scene.fog = new THREE.Fog("#040b18", 30, 85))}
      >
        <Director progressRef={progressRef} shipRef={shipRef} centerRef={centerRef} dawn={dawn} />
        <Ocean centerRef={centerRef} dawn={dawn} />
        <Ship shipRef={shipRef} />
        <Wake shipRef={shipRef} />
      </Canvas>
    </div>
  );
}
