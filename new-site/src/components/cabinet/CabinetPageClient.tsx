"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { CabinetLoginCard } from "./CabinetLoginCard";
import { useWebSocket } from "@theborusik/ws-react";

export function CabinetPageClient() {
  const router = useRouter();
  const { isAuthenticated } = useWebSocket();

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/cabinet/dashboard");
    }
  }, [isAuthenticated, router]);

  return <CabinetLoginCard />;
}
