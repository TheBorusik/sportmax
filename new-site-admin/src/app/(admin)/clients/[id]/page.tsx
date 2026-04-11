import { Suspense } from "react";
import { ClientDetailClient } from "./client-detail-client";

export default function ClientDetailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-gray-400">Загрузка…</div>}>
      <ClientDetailClient />
    </Suspense>
  );
}
