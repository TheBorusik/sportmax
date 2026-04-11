"use client";

import Link from "next/link";
import { useState } from "react";
import * as XLSX from "xlsx";
import { useAdminApi } from "@/lib/admin-api-provider";

export function ImportPageClient() {
  const adminApi = useAdminApi();
  const [step, setStep] = useState(1);
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ count: number; skipped: number } | null>(null);
  const [err, setErr] = useState("");

  function onFile(f: File | null) {
    if (!f) return;
    setErr("");
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: "array" });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
        if (!json.length) {
          setErr("Пустой файл");
          return;
        }
        const cols = Object.keys(json[0] ?? {});
        setColumns(cols);
        setRows(json);
        setStep(2);
      } catch {
        setErr("Не удалось прочитать Excel");
      }
    };
    reader.readAsArrayBuffer(f);
  }

  async function runImport() {
    setBusy(true);
    setErr("");
    try {
      const users = rows.map((r) => {
        const o: Record<string, unknown> = {};
        for (const c of columns) {
          o[c] = r[c];
        }
        return o;
      });
      const res = await adminApi.bulkImportUsers(users);
      setDone({ count: res.count, skipped: res.skipped ?? 0 });
      setStep(4);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Ошибка импорта");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <Link href="/clients" className="text-sm text-[#003F93] hover:underline">
        ← К клиентам
      </Link>
      <h1 className="page__title">Импорт клиентов из Excel</h1>

      {step === 1 ? (
        <div className="page__main max-w-xl space-y-4 rounded-2xl border border-white/10 bg-white/5 p-8">
          <p className="page__desc">Выберите файл .xlsx / .xls</p>
          <input
            type="file"
            accept=".xlsx,.xls"
            onChange={(e) => onFile(e.target.files?.[0] ?? null)}
            className="text-sm"
          />
          {err ? <p className="text-sm text-red-600">{err}</p> : null}
        </div>
      ) : null}

      {step === 2 ? (
        <div className="page__main w-full max-w-none space-y-4">
          <p className="text-sm opacity-80">Строк: {rows.length}. Первые 5 строк:</p>
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  {columns.map((c) => (
                    <th key={c} className="p-2 font-medium">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 5).map((r, i) => (
                  <tr key={i} className="border-b border-white/5 hover:bg-white/5">
                    {columns.map((c) => (
                      <td key={c} className="p-2">
                        {String(r[c] ?? "")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex gap-2">
            <button type="button" className="rounded-xl border border-white/15 px-4 py-2 text-sm text-gray-200 hover:bg-white/10" onClick={() => setStep(1)}>
              Назад
            </button>
            <button type="button" className="rounded-xl bg-[#003F93] px-4 py-2 text-sm text-white" onClick={() => setStep(3)}>
              Далее
            </button>
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="page__main max-w-xl space-y-4">
          <p className="page__desc">Отправить {rows.length} строк в bulkImportUsers (мок)</p>
          {err ? <p className="text-sm text-red-600">{err}</p> : null}
          <div className="flex gap-2">
            <button type="button" className="rounded-xl border border-white/15 px-4 py-2 text-sm text-gray-200 hover:bg-white/10 disabled:opacity-50" onClick={() => setStep(2)} disabled={busy}>
              Назад
            </button>
            <button
              type="button"
              className="rounded-xl bg-[#003F93] px-4 py-2 text-sm text-white disabled:opacity-50"
              disabled={busy}
              onClick={() => void runImport()}
            >
              {busy ? "Импорт…" : "Импортировать"}
            </button>
          </div>
        </div>
      ) : null}

      {step === 4 && done ? (
        <div className="page__main max-w-xl rounded-2xl border border-white/10 bg-white/5 p-8">
          <p className="font-medium">Готово</p>
          <p className="mt-2 text-sm opacity-80">
            Импортировано: {done.count}, пропущено: {done.skipped}
          </p>
          <Link href="/clients" className="mt-4 inline-block text-[#003F93] underline">
            К списку клиентов
          </Link>
        </div>
      ) : null}
    </div>
  );
}
