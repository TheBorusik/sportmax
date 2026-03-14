"use client";

import dynamic from "next/dynamic";

type BodyModel3DSceneProps = {
  gender?: "male" | "female";
};

const BodyModelView = dynamic(
  () => import("./BodyModel3DView").then((m) => m.BodyModel3DView),
  {
    ssr: false,
    loading: () => (
      <div className="flex size-full min-h-[350px] items-center justify-center rounded-xl bg-[#0d0e14]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#003F93] border-t-transparent" />
      </div>
    ),
  }
);

export function BodyModel3DScene({ gender = "male" }: BodyModel3DSceneProps) {
  return (
    <div className="relative size-full min-h-[350px] overflow-hidden rounded-xl bg-[#0d0e14] [&_canvas]:block">
      <BodyModelView gender={gender} />
    </div>
  );
}
