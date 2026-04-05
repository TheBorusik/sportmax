"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { TessellateModifier } from "three/examples/jsm/modifiers/TessellateModifier.js";

const GRAY = "#6b7280";
const BLUE_LIGHT = "#2196f3";
const BLUE_GLOW = "#64b5f6";

const MODEL_PATH = "/models/body/scene.gltf";

// Зоны мышц: позиция и фаза анимации (0–2π)
const MUSCLE_ZONES = [
  { pos: [0, 0.48, 0.05] as [number, number, number], phase: 0 },       // голова/шея
  { pos: [0, 0.35, 0.08] as [number, number, number], phase: 0.8 },    // грудь
  { pos: [-0.18, 0.36, 0.02] as [number, number, number], phase: 1.6 }, // левое плечо
  { pos: [0.18, 0.36, 0.02] as [number, number, number], phase: 2.4 },  // правое плечо
  { pos: [0, 0.12, 0.06] as [number, number, number], phase: 3.2 },    // пресс
  { pos: [-0.1, -0.08, 0.04] as [number, number, number], phase: 4 },  // левое бедро
  { pos: [0.1, -0.08, 0.04] as [number, number, number], phase: 4.8 }, // правое бедро
];

function GltfBody() {
  const groupRef = useRef<THREE.Group>(null);
  const lightsRef = useRef<THREE.PointLight[]>([]);
  const { scene } = useGLTF(MODEL_PATH, false);

  const clonedScene = useMemo(() => {
    const clone = scene.clone();
    const material = new THREE.MeshStandardMaterial({
      color: GRAY,
      emissive: GRAY,
      emissiveIntensity: 0.15,
      transparent: true,
      opacity: 0.55,
      metalness: 0.2,
      roughness: 0.5,
      side: THREE.DoubleSide,
    });
    const tessellate = new TessellateModifier(0.08, 5);
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const geom = child.geometry;
        if (geom) {
          const subdivided = tessellate.modify(geom.clone());
          subdivided.computeVertexNormals();
          child.geometry = subdivided;
        }
        child.material = material;
      }
    });
    return clone;
  }, [scene]);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.4;
    }
    const t = state.clock.elapsedTime * 0.6;
    lightsRef.current.forEach((light, i) => {
      if (light) {
        const phase = MUSCLE_ZONES[i].phase;
        const wave = Math.max(0, Math.sin(t - phase) * 0.7 + 0.5);
        light.intensity = 0.8 + wave * 2.2;
      }
    });
  });

  const box = useMemo(() => {
    const b = new THREE.Box3().setFromObject(clonedScene);
    const center = b.getCenter(new THREE.Vector3());
    const size = b.getSize(new THREE.Vector3());
    return { center, size };
  }, [clonedScene]);

  const scale = 2.5 / Math.max(box.size.x, box.size.y, box.size.z);
  const pos = [-box.center.x, -box.center.y, -box.center.z];

  return (
    <group ref={groupRef} position={[0, -0.4, 0]}>
      <primitive
        object={clonedScene}
        position={pos}
        scale={scale}
      />
      {/* Подсветка мышц в разных зонах тела */}
      {MUSCLE_ZONES.map((zone, i) => (
        <pointLight
          key={i}
          ref={(el) => { if (el) lightsRef.current[i] = el; }}
          color={BLUE_GLOW}
          intensity={1.2}
          distance={1.2}
          decay={2}
          position={zone.pos}
        />
      ))}
    </group>
  );
}

type BodyModel3DProps = {
  gender?: "male" | "female";
};

export function BodyModel3D({ gender = "male" }: BodyModel3DProps) {
  void gender;
  return (
    <>
      <color attach="background" args={["#0d0e14"]} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 5, 5]} intensity={0.8} />
      <pointLight position={[0, 2, 2]} color={BLUE_LIGHT} intensity={0.5} />
      <pointLight position={[0, 1, 0]} color={BLUE_GLOW} intensity={0.3} />

      <GltfBody />
    </>
  );
}

useGLTF.preload(MODEL_PATH, false);
