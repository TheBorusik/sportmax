"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { CabinetLoginCard } from "./CabinetLoginCard";
import { useAuthStore } from "@/stores/authStore";

export function CabinetPageClient() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/cabinet/dashboard");
    }
  }, [isAuthenticated, router]);

  return <CabinetLoginCard />;
}
