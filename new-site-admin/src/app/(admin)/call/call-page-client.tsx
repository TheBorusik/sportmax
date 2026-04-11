"use client";

import { useCallback, useEffect, useState } from "react";
import { useAdminApi } from "@/lib/admin-api-provider";

interface CallRow {
  recordingId: string;
  start: number;
  finish: number;
  fromNumber: string;
  toNumber: string;
  duration: number;
  direction: "in" | "out";
}

function defaultFrom() {
  const y = new Date();
  y.setDate(y.getDate() - 1);
  return y.toISOString().split("T")[0];
}

function formatDateTime(timestamp: number): string {
  return new Date(timestamp * 1000).toLocaleString("ru-RU", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function formatPhoneNumber(phone: string): string {
  if (!phone) return "—";
  if (phone.includes("@")) {
    const sipUser = phone.split("@")[0] ?? "";
    if (sipUser.includes("user1")) return "Ресепшен";
    if (sipUser.includes("user2")) return "Менеджер";
    return sipUser || phone;
  }
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.length === 11 && cleaned.startsWith("7")) {
    return `+7 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7, 9)}-${cleaned.slice(9)}`;
  }
  if (cleaned.length === 10) {
    return `+7 (${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6, 8)}-${cleaned.slice(8)}`;
  }
  return phone;
}

function formatDuration(seconds?: number): string {
  if (!seconds || seconds === 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

const glass = "rounded-2xl border border-white/10 bg-white/5 shadow-lg backdrop-blur-md";

export function CallPageClient() {
  const adminApi = useAdminApi();
  const [dateFrom, setDateFrom] = useState(defaultFrom);
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().split("T")[0]);
  const [calls, setCalls] = useState<CallRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [transcriptText, setTranscriptText] = useState("");
  const [reportOpen, setReportOpen] = useState(false);
  const [reportText, setReportText] = useState("");
  const [currentRec, setCurrentRec] = useState<string | null>(null);
  const [busyTr, setBusyTr] = useState(false);
  const [busyRep, setBusyRep] = useState(false);
  const [loadingRecording, setLoadingRecording] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ dateFrom, dateTo });
      const res = (await adminApi.getMangoCalls(params.toString())) as {
        success: boolean;
        calls: CallRow[];
      };
      if (!res.success) throw new Error("Не удалось получить данные о звонках");
      setCalls(res.calls ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка загрузки звонков");
    } finally {
      setLoading(false);
    }
  }, [adminApi, dateFrom, dateTo]);

  useEffect(() => {
    void load();
  }, [load]);

  async function playRecording(recordingId: string) {
    setLoadingRecording(recordingId);
    try {
      const response = await adminApi.mangoRecording({ recordingId, action: "download" });
      if (response.success && response.url) {
        window.open(response.url, "_blank", "noopener,noreferrer");
        return;
      }
      if (response.success && response.blob && response.data) {
        const binaryString = atob(response.data as string);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
        const blob = new Blob([bytes], { type: (response.contentType as string) || "audio/mpeg" });
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setPlayingId(recordingId);
        return;
      }
      alert("Мок: запись недоступна (нет URL / blob).");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Ошибка загрузки записи");
    } finally {
      setLoadingRecording(null);
    }
  }

  function stopPlaying() {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setPlayingId(null);
  }

  async function transcribe(recordingId: string) {
    setCurrentRec(recordingId);
    setTranscriptOpen(true);
    setTranscriptText("");
    setBusyTr(true);
    try {
      const r = await adminApi.mangoTranscribe({ recordingId });
      setTranscriptText((r as { text?: string }).text ?? "");
    } finally {
      setBusyTr(false);
    }
  }

  async function report() {
    if (!currentRec || !transcriptText) return;
    setBusyRep(true);
    try {
      const r = await adminApi.mangoCallReport({
        recordingId: currentRec,
        transcriptionText: transcriptText,
      });
      if (r.success && r.report) {
        setReportText(r.report);
        setReportOpen(true);
        setTranscriptOpen(false);
      }
    } finally {
      setBusyRep(false);
    }
  }

  const showInitialLoading = loading && calls.length === 0 && !error;
  const showEmpty = !loading && calls.length === 0 && !error;

  return (
    <div className="page__main flex w-full max-w-none flex-col gap-6 pb-10">
      {/* Шапка как в call.vue: слева заголовок + Обновить, справа С: / По: */}
      <header className={`${glass} flex flex-wrap items-center justify-between gap-4 p-6`}>
        <div className="flex flex-wrap items-center gap-4">
          <h1 className="text-2xl font-semibold text-white">Звонки</h1>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
            onClick={() => void load()}
            disabled={loading}
          >
            <span className="text-base" aria-hidden>
              {loading ? "⏳" : "🔄"}
            </span>
            {loading ? "Загрузка..." : "Обновить"}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-white/70">
            <label htmlFor="call-date-from" className="text-sm">
              С:
            </label>
            <input
              id="call-date-from"
              type="date"
              className="rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-sm text-gray-100 [color-scheme:dark] focus:border-[#7ab0ff] focus:outline-none"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 text-white/70">
            <label htmlFor="call-date-to" className="text-sm">
              По:
            </label>
            <input
              id="call-date-to"
              type="date"
              className="rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-sm text-gray-100 [color-scheme:dark] focus:border-[#7ab0ff] focus:outline-none"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
        </div>
      </header>

      {error ? (
        <div className={`${glass} flex flex-col items-center justify-center gap-4 p-12 text-center`}>
          <div className="flex items-center gap-2 text-lg text-white/80">
            <span aria-hidden>⚠️</span>
            {error}
          </div>
          <button
            type="button"
            className="rounded-xl border border-transparent bg-[#003F93] px-4 py-2 text-sm font-medium text-white hover:bg-[#055ED5]"
            onClick={() => void load()}
          >
            Попробовать снова
          </button>
        </div>
      ) : null}

      {showInitialLoading ? (
        <div className={`${glass} flex flex-col items-center justify-center gap-4 p-12`}>
          <div className="size-12 animate-spin rounded-full border-4 border-white/20 border-t-[#003F93]" />
          <p className="text-sm text-white/70">Загрузка звонков...</p>
        </div>
      ) : null}

      {showEmpty ? (
        <div className={`${glass} flex flex-col items-center justify-center gap-4 p-12 text-center`}>
          <div className="flex flex-col items-center gap-3 text-lg text-white/80">
            <span className="text-4xl text-pink-400/90" aria-hidden>
              📞
            </span>
            <span>Нет данных о звонках за выбранный период</span>
          </div>
        </div>
      ) : null}

      {calls.length > 0 ? (
        <div className={`${glass} overflow-hidden`}>
          <div className="relative overflow-x-auto">
            {loading ? (
              <div className="absolute right-4 top-3 z-10 flex items-center gap-2 text-xs text-white/60">
                <span className="size-3 animate-spin rounded-full border-2 border-white/30 border-t-[#003F93]" />
                Обновление…
              </div>
            ) : null}
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-white/20 bg-white/10">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white/70">
                    Дата/Время
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white/70">
                    От кого
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white/70">
                    Кому
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white/70">
                    Направление
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white/70">
                    Статус
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white/70">
                    Длительность
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white/70">
                    Запись
                  </th>
                </tr>
              </thead>
              <tbody>
                {calls.map((c) => (
                  <tr key={c.recordingId || String(c.start)} className="border-b border-white/10 transition hover:bg-white/5">
                    <td className="px-4 py-3 text-sm text-white/80">{formatDateTime(c.start)}</td>
                    <td className="px-4 py-3 text-sm font-medium text-white">{formatPhoneNumber(c.fromNumber)}</td>
                    <td className="px-4 py-3 text-sm font-medium text-white">{formatPhoneNumber(c.toNumber)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-md px-2 py-1 text-xs font-medium ${
                          c.direction === "in" ? "bg-green-500/20 text-green-200" : "bg-blue-500/20 text-blue-200"
                        }`}
                      >
                        {c.direction === "in" ? "Входящий" : "Исходящий"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-md bg-gray-500/20 px-2 py-1 text-xs font-medium text-gray-300">
                        Завершен
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-white/80">{formatDuration(c.duration)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {c.recordingId ? (
                          <>
                            <button
                              type="button"
                              className="rounded-lg bg-[#003F93]/25 px-3 py-1.5 text-sm text-white transition hover:bg-[#003F93]/40 disabled:cursor-not-allowed disabled:opacity-50"
                              disabled={loadingRecording === c.recordingId}
                              title="Воспроизвести"
                              onClick={() => void playRecording(c.recordingId)}
                            >
                              {loadingRecording === c.recordingId ? "⏳" : "▶️"}
                            </button>
                            <button
                              type="button"
                              className="rounded-lg bg-[#003F93]/25 px-3 py-1.5 text-sm text-white transition hover:bg-[#003F93]/40 disabled:cursor-not-allowed disabled:opacity-50"
                              title="Транскрипт"
                              onClick={() => void transcribe(c.recordingId)}
                            >
                              📝
                            </button>
                          </>
                        ) : (
                          <span className="text-white/40">—</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {audioUrl && playingId ? (
        <div className={`${glass} p-4`}>
          <div className="mb-3 flex items-center justify-between">
            <span className="font-medium text-white">Воспроизведение записи</span>
            <button type="button" className="rounded px-2 py-1 text-white/70 hover:bg-white/10 hover:text-white" onClick={stopPlaying}>
              ✕
            </button>
          </div>
          <audio src={audioUrl} controls className="w-full" autoPlay />
        </div>
      ) : null}

      {transcriptOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal
          onClick={() => !busyTr && setTranscriptOpen(false)}
        >
          <div
            className="flex max-h-[80vh] w-full max-w-3xl flex-col rounded-xl border border-white/10 bg-[#1a1b22] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 p-6">
              <h3 className="text-xl font-semibold text-white">Транскрипция записи</h3>
              <button
                type="button"
                className="rounded-lg px-3 py-1 text-white/70 hover:bg-white/10 hover:text-white"
                onClick={() => setTranscriptOpen(false)}
              >
                ✕
              </button>
            </div>
            <div className="overflow-y-auto p-6">
              {busyTr ? (
                <p className="text-sm text-white/70">Обработка аудио...</p>
              ) : transcriptText ? (
                <p className="whitespace-pre-wrap leading-relaxed text-white/90">{transcriptText}</p>
              ) : (
                <p className="py-8 text-center text-white/50">Нет данных</p>
              )}
            </div>
            {transcriptText && !busyTr ? (
              <div className="flex justify-end border-t border-white/10 px-6 py-4">
                <button
                  type="button"
                  className="rounded-lg bg-[#003F93]/25 px-4 py-2 text-sm font-medium text-white hover:bg-[#003F93]/40 disabled:opacity-50"
                  disabled={busyRep}
                  onClick={() => void report()}
                >
                  {busyRep ? "⏳ Генерация отчета..." : "📊 Отчет по звонку"}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {reportOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal
          onClick={() => setReportOpen(false)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-xl border border-white/10 bg-[#1a1b22] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 p-6">
              <h3 className="text-xl font-semibold text-white">Отчет по звонку</h3>
              <button
                type="button"
                className="rounded-lg px-3 py-1 text-white/70 hover:bg-white/10 hover:text-white"
                onClick={() => setReportOpen(false)}
              >
                ✕
              </button>
            </div>
            <div className="overflow-y-auto p-6">
              <p className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-white/90">{reportText}</p>
            </div>
            <div className="border-t border-white/10 px-6 py-4">
              <button
                type="button"
                className="rounded-xl border border-white/15 px-4 py-2 text-sm text-white/80 hover:bg-white/10"
                onClick={() => setReportOpen(false)}
              >
                Закрыть
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
