"use client";

import { Canvas } from "@react-three/fiber";
import { BodyModel3D } from "./BodyModel3D";
import { Suspense } from "react";

type BodyModel3DViewProps = {
  gender?: "male" | "female";
};

export function BodyModel3DView({ gender = "male" }: BodyModel3DViewProps) {
  return (
    <div className="absolute inset-0">
      <Suspense
        fallback={
          <div className="flex size-full items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#003F93] border-t-transparent" />
          </div>
        }
      >
        <Canvas
          camera={{ position: [0, 0.5, 3.6], fov: 42 }}
          gl={{ antialias: true, alpha: true }}
          style={{ width: "100%", height: "100%", display: "block" }}
        >
          <BodyModel3D gender={gender} />
        </Canvas>
      </Suspense>
    </div>
  );
}
