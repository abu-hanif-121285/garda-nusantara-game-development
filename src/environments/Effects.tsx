import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { playerState } from "../systems/input";
import { softTexture } from "../utils/geo";

export function Rain({ count }: { count: number }) {
  const ref = useRef<THREE.LineSegments>(null);
  const geo = useMemo(() => {
    const a = new Float32Array(count * 6);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 40, y = Math.random() * 18, z = (Math.random() - 0.5) * 40;
      a.set([x, y, z, x + 0.05, y + 0.55, z], i * 6);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(a, 3));
    return g;
  }, [count]);
  useFrame(({ camera }, dt) => {
    const p = geo.attributes.position as THREE.BufferAttribute;
    const a = p.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const o = i * 6;
      a[o + 1] -= dt * 22;
      a[o + 4] -= dt * 22;
      if (a[o + 1] < 0) { a[o + 1] += 18; a[o + 4] += 18; }
    }
    p.needsUpdate = true;
    ref.current?.position.set(camera.position.x, 0, camera.position.z - 8);
  });
  return (
    <lineSegments ref={ref} geometry={geo} frustumCulled={false}>
      <lineBasicMaterial color="#dbeeff" transparent opacity={0.55} />
    </lineSegments>
  );
}

/** Partikel lembut: abu vulkanik, debu, atau asap tipis di sekitar pemain. */
export function Drift({ count, color, size, speed, opacity }: { count: number; color: string; size: number; speed: number; opacity: number }) {
  const ref = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) a.set([(Math.random() - 0.5) * 44, Math.random() * 12, (Math.random() - 0.5) * 44], i * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(a, 3));
    return g;
  }, [count]);
  useFrame(({ camera, clock }, dt) => {
    const p = geo.attributes.position as THREE.BufferAttribute;
    const a = p.array as Float32Array;
    for (let i = 0; i < count; i++) {
      a[i * 3 + 1] += speed * dt;
      a[i * 3] += Math.sin(clock.elapsedTime + i) * dt * 0.3;
      if (a[i * 3 + 1] < 0) a[i * 3 + 1] += 12;
      if (a[i * 3 + 1] > 12) a[i * 3 + 1] -= 12;
    }
    p.needsUpdate = true;
    ref.current?.position.set(camera.position.x, 0, camera.position.z - 10);
  });
  return (
    <points ref={ref} geometry={geo} frustumCulled={false}>
      <pointsMaterial map={softTexture()} color={color} size={size} transparent opacity={opacity} depthWrite={false} />
    </points>
  );
}

const flameGeo = new THREE.ConeGeometry(0.5, 1.4, 7);
flameGeo.translate(0, 0.7, 0);
const outer = new THREE.MeshBasicMaterial({ color: "#ff5a12", transparent: true, opacity: 0.85, fog: false });
const inner = new THREE.MeshBasicMaterial({ color: "#ffd23a", fog: false });

export function Flame({ scale = 1, smoke = true }: { scale?: number; smoke?: boolean }) {
  const g = useRef<THREE.Group>(null);
  const s = useRef<THREE.Group>(null);
  const seed = useMemo(() => Math.random() * 10, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 7 + seed;
    g.current?.children.forEach((c, i) => c.scale.set(1, 0.8 + Math.sin(t + i * 2) * 0.25, 1));
    s.current?.children.forEach((c, i) => {
      const k = (clock.elapsedTime * 0.25 + i / 4 + seed) % 1;
      c.position.set(k * 1.2, 1.2 + k * 4, 0);
      c.scale.setScalar(0.6 + k * 2);
      ((c as THREE.Sprite).material as THREE.SpriteMaterial).opacity = 0.55 * (1 - k);
    });
  });
  return (
    <group scale={scale}>
      <group ref={g}>
        <mesh geometry={flameGeo} material={outer} />
        <mesh geometry={flameGeo} material={outer} position={[0.35, 0, 0.15]} />
        <mesh geometry={flameGeo} material={outer} position={[-0.35, 0, -0.1]} />
        <mesh geometry={flameGeo} material={inner} position={[0, 0.05, 0.25]} />
      </group>
      {smoke && (
        <group ref={s}>
          {[0, 1, 2, 3].map((i) => (
            <sprite key={i}>
              <spriteMaterial map={softTexture()} color="#4a4442" transparent depthWrite={false} />
            </sprite>
          ))}
        </group>
      )}
    </group>
  );
}

export function Water({ y, x, z, w, d, color, wade }: { y: number; x: number; z: number; w: number; d: number; color: string; wade: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, d, 40, 24);
    g.rotateX(-Math.PI / 2);
    return g;
  }, [w, d]);
  useFrame(({ clock }) => {
    const p = geo.attributes.position as THREE.BufferAttribute;
    const t = clock.elapsedTime;
    for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 0.7 + t * 1.6) * 0.03 + Math.cos(p.getZ(i) * 0.9 + t * 1.2) * 0.03);
    p.needsUpdate = true;
  });
  return (
    <mesh ref={ref} geometry={geo} position={[x, y, z]}>
      <meshPhongMaterial color={color} transparent opacity={wade ? 0.78 : 0.95} shininess={90} specular="#ffffff" depthWrite={!wade} />
    </mesh>
  );
}

const ripGeo = new THREE.RingGeometry(0.42, 0.52, 24);

/** Riak & percikan air di sekitar kaki saat pemain melintasi genangan banjir. */
export function Ripples({ y }: { y: number }) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const o = g.current!;
    o.visible = playerState.y < y;
    o.position.set(playerState.x, y + 0.08, playerState.z);
    const moving = playerState.anim === "walk" || playerState.anim === "run";
    o.children.forEach((c, i) => {
      const k = (clock.elapsedTime * (moving ? 1.6 : 0.5) + i / 3) % 1;
      if (i < 3) {
        c.scale.setScalar(0.7 + k * 1.8);
        ((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.7 * (1 - k);
      } else {
        const d = (clock.elapsedTime * 2.4 + i * 0.27) % 1;
        c.visible = moving;
        c.position.set(Math.cos(i * 2.1) * (0.2 + d * 0.5), Math.sin(d * Math.PI) * 0.45, Math.sin(i * 2.1) * (0.2 + d * 0.5));
      }
    });
  });
  return (
    <group ref={g}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} geometry={ripGeo} rotation-x={-Math.PI / 2}>
          <meshBasicMaterial color="#ffffff" transparent depthWrite={false} />
        </mesh>
      ))}
      {[3, 4, 5, 6, 7, 8].map((i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.045, 6, 4]} />
          <meshBasicMaterial color="#e6f6ff" />
        </mesh>
      ))}
    </group>
  );
}

const waveShape = new THREE.Shape();
waveShape.moveTo(-1.4, 0);
waveShape.quadraticCurveTo(-0.4, 0.1, 0.1, 1);
waveShape.quadraticCurveTo(0.5, 1.45, 0.95, 1.05);
waveShape.quadraticCurveTo(0.45, 1.05, 0.5, 0.65);
waveShape.quadraticCurveTo(0.55, 0.2, 1.1, 0);
waveShape.closePath();
const waveGeo = new THREE.ExtrudeGeometry(waveShape, { depth: 1, bevelEnabled: false, curveSegments: 10 });
waveGeo.translate(0, 0, -0.5);
const waveMat = new THREE.MeshPhongMaterial({ color: "#1f9fd0", shininess: 80, specular: "#ffffff" });

/** Bentuk gelombang melengkung; puncaknya mengarah ke sumbu +x. */
export function Wave({ length, height = 1, width = 1 }: { length: number; height?: number; width?: number }) {
  return <mesh geometry={waveGeo} material={waveMat} scale={[width, height, length]} />;
}
