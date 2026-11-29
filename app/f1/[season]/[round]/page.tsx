"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Flag,
  MapPin,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface SessionItem {
  key: string;
  title: string;
  isoStart: string;
  durationMinutes: number;
  isMainRace?: boolean;
}

function getVietnamSessionParts(isoString: string, durationMinutes: number) {
  const start = new Date(isoString);
  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);

  const day = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(start);

  const month = new Intl.DateTimeFormat("en-US", {
    month: "short",
    timeZone: "Asia/Ho_Chi_Minh",
  })
    .format(start)
    .toUpperCase();

  const startTime = new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(start);

  const endTime = new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(end);

  const isFinished = end.getTime() < Date.now();

  return { day, month, startTime, endTime, isFinished };
}

export default function F1RaceDetailPage() {
  const params = useParams<{ season: string; round: string }>();
  const router = useRouter();

  const [raceData, setRaceData] = useState<any>(null);
  const [qualiResults, setQualiResults] = useState<any[]>([]);
  const [raceResults, setRaceResults] = useState<any[]>([]);
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadDetail() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/sports/f1/${params.season}/${params.round}`,
        );
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error ?? "Lỗi tải dữ liệu chặng đua");
        }
        setRaceData(json.data.race);
        setQualiResults(json.data.qualiResults ?? []);
        setRaceResults(json.data.raceResults ?? []);
      } catch (err: any) {
        setError(err.message ?? "Không thể kết nối đến máy chủ");
      } finally {
        setLoading(false);
      }
    }

    if (params.season && params.round) {
      loadDetail();
    }
  }, [params.season, params.round]);

  // Xây dựng danh sách các phiên chạy trong cuối tuần từ dữ liệu API
  const buildSessions = (race: any): SessionItem[] => {
    if (!race) return [];
    const list: SessionItem[] = [];

    if (race.FirstPractice?.date) {
      list.push({
        key: "fp1",
        title: "PRACTICE 1",
        isoStart: `${race.FirstPractice.date}T${race.FirstPractice.time ?? "10:30:00Z"}`,
        durationMinutes: 60,
      });
    }
    if (race.SecondPractice?.date) {
      list.push({
        key: "fp2",
        title: "PRACTICE 2",
        isoStart: `${race.SecondPractice.date}T${race.SecondPractice.time ?? "14:00:00Z"}`,
        durationMinutes: 60,
      });
    }
    if (race.SprintQualifying?.date) {
      list.push({
        key: "sq",
        title: "SPRINT QUALIFYING",
        isoStart: `${race.SprintQualifying.date}T${race.SprintQualifying.time ?? "14:30:00Z"}`,
        durationMinutes: 45,
      });
    }
    if (race.ThirdPractice?.date) {
      list.push({
        key: "fp3",
        title: "PRACTICE 3",
        isoStart: `${race.ThirdPractice.date}T${race.ThirdPractice.time ?? "11:30:00Z"}`,
        durationMinutes: 60,
      });
    }
    if (race.Sprint?.date) {
      list.push({
        key: "sprint",
        title: "SPRINT",
        isoStart: `${race.Sprint.date}T${race.Sprint.time ?? "11:00:00Z"}`,
        durationMinutes: 60,
      });
    }
    if (race.Qualifying?.date) {
      list.push({
        key: "quali",
        title: "QUALIFYING",
        isoStart: `${race.Qualifying.date}T${race.Qualifying.time ?? "15:00:00Z"}`,
        durationMinutes: 60,
      });
    }
    if (race.date) {
      list.push({
        key: "race",
        title: "RACE",
        isoStart: `${race.date}T${race.time ?? "14:00:00Z"}`,
        durationMinutes: 120,
        isMainRace: true,
      });
    }

    return list.sort(
      (a, b) => new Date(a.isoStart).getTime() - new Date(b.isoStart).getTime(),
    );
  };

  const sessions = buildSessions(raceData);

  const toggleExpand = (key: string) => {
    setExpandedKey((prev) => (prev === key ? null : key));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Thanh điều hướng trên cùng */}
      <header className="sticky top-0 z-20 bg-slate-950/90 backdrop-blur border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-sky-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại Sports Hub</span>
          </Link>

          <span className="text-xs px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-400 font-medium">
            FORMULA 1 • ROUND {params.round}
          </span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {loading ? (
          <div className="space-y-4">
            <div className="h-20 bg-slate-900/80 border border-slate-800 rounded-xl animate-pulse" />
            <div className="h-96 bg-slate-900/80 border border-slate-800 rounded-xl animate-pulse" />
          </div>
        ) : error ? (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 flex items-center gap-3 text-red-400">
            <AlertCircle className="w-6 h-6 shrink-0" />
            <div>
              <p className="font-semibold">Không thể tải thông tin chặng đua</p>
              <p className="text-sm text-red-300/80">{error}</p>
            </div>
          </div>
        ) : raceData ? (
          <div className="space-y-6">
            {/* Tiêu đề chặng đua */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-2">
              <div>
                <p className="text-xs font-bold tracking-widest text-sky-400 uppercase mb-1">
                  FORMULA 1 {raceData.season} • CHẶNG {raceData.round}
                </p>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white uppercase">
                  {raceData.raceName}
                </h1>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
                <span>
                  {raceData.Circuit?.circuitName} (
                  {raceData.Circuit?.Location?.country})
                </span>
              </div>
            </div>

            {/* Khung danh sách các phiên đua (Giống ảnh mẫu) */}
            <div className="bg-slate-900/95 border border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-800/80 shadow-sm">
              {sessions.map((session) => {
                const { day, month, startTime, endTime, isFinished } =
                  getVietnamSessionParts(
                    session.isoStart,
                    session.durationMinutes,
                  );

                const hasResults =
                  (session.key === "quali" && qualiResults.length > 0) ||
                  (session.key === "race" && raceResults.length > 0);
                const isExpanded = expandedKey === session.key;

                return (
                  <div
                    key={session.key}
                    className="transition-colors hover:bg-slate-800/30"
                  >
                    <div className="px-5 sm:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      {/* Cột trái: Ngày tháng + Đường kẻ dọc + Cờ + Tên phiên + Giờ */}
                      <div className="flex items-center gap-5 sm:gap-7">
                        {/* Ngày & Tháng */}
                        <div className="w-12 text-center shrink-0">
                          <div className="text-xl font-black text-white leading-none">
                            {day}
                          </div>
                          <div className="text-xs font-bold text-slate-400 mt-1 tracking-wider">
                            {month}
                          </div>
                        </div>

                        {/* Đường kẻ dọc ngăn cách */}
                        <div className="h-10 w-px bg-slate-800 shrink-0" />

                        {/* Biểu tượng cờ (nếu đã kết thúc) + Tên phiên + Khung giờ */}
                        <div className="flex items-start gap-3">
                          {isFinished ? (
                            <Flag className="w-4 h-4 text-slate-200 mt-1 shrink-0" />
                          ) : null}
                          <div>
                            <div className="text-base sm:text-lg font-extrabold tracking-wide text-white uppercase">
                              {session.title}
                            </div>
                            {!session.isMainRace || isFinished ? (
                              <div className="text-xs font-medium text-slate-400 mt-0.5">
                                {startTime} – {endTime} (Giờ VN)
                              </div>
                            ) : (
                              <div className="text-xs font-medium text-slate-500 mt-0.5">
                                Cuộc đua chính thức (Giờ VN)
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Cột phải: Các nút hành động (nếu đã kết thúc) hoặc Giờ đua chính (nếu sắp diễn ra) */}
                      {isFinished ? (
                        <div className="flex flex-wrap items-center gap-6 sm:gap-10 pl-16 sm:pl-0 text-sm font-semibold">
                          {hasResults ? (
                            <button
                              type="button"
                              onClick={() => toggleExpand(session.key)}
                              className="flex items-center gap-1 text-white underline underline-offset-4 hover:text-sky-400 cursor-pointer transition-colors"
                            >
                              <span>Results</span>
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4" />
                              ) : (
                                <ChevronDown className="w-4 h-4" />
                              )}
                            </button>
                          ) : (
                            <span className="text-slate-400">Completed</span>
                          )}

                          <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-300">
                            Đã kết thúc
                          </span>
                        </div>
                      ) : (
                        <div className="pl-16 sm:pl-0 text-right">
                          <span className="text-base sm:text-lg font-extrabold text-sky-400 tracking-wide">
                            {startTime}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Bảng kết quả mở rộng khi bấm vào Results */}
                    {isExpanded &&
                    session.key === "quali" &&
                    qualiResults.length > 0 ? (
                      <div className="px-5 sm:px-8 pb-6 pt-2 bg-slate-950/60 border-t border-slate-800/60">
                        <div className="text-xs font-bold uppercase tracking-wider text-sky-400 mb-3">
                          Kết quả Phân hạng (Top 10)
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs text-left text-slate-300">
                            <thead className="text-slate-400 border-b border-slate-800">
                              <tr>
                                <th className="py-2 pr-3 w-12">Pos</th>
                                <th className="py-2 px-3">Driver</th>
                                <th className="py-2 px-3">Team</th>
                                <th className="py-2 px-3 text-right">Q1</th>
                                <th className="py-2 px-3 text-right">Q2</th>
                                <th className="py-2 pl-3 text-right">Q3</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/50">
                              {qualiResults.slice(0, 10).map((q: any) => (
                                <tr key={q.position}>
                                  <td className="py-2 pr-3 font-bold text-white">
                                    {q.position}
                                  </td>
                                  <td className="py-2 px-3 font-semibold text-slate-100">
                                    {q.Driver?.givenName} {q.Driver?.familyName}
                                  </td>
                                  <td className="py-2 px-3 text-slate-400">
                                    {q.Constructor?.name}
                                  </td>
                                  <td className="py-2 px-3 text-right">
                                    {q.Q1 ?? "—"}
                                  </td>
                                  <td className="py-2 px-3 text-right">
                                    {q.Q2 ?? "—"}
                                  </td>
                                  <td className="py-2 pl-3 text-right font-bold text-sky-400">
                                    {q.Q3 ?? "—"}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ) : null}

                    {isExpanded &&
                    session.key === "race" &&
                    raceResults.length > 0 ? (
                      <div className="px-5 sm:px-8 pb-6 pt-2 bg-slate-950/60 border-t border-slate-800/60">
                        <div className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-3">
                          Kết quả Cuộc đua chính (Top 10)
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs text-left text-slate-300">
                            <thead className="text-slate-400 border-b border-slate-800">
                              <tr>
                                <th className="py-2 pr-3 w-12">Pos</th>
                                <th className="py-2 px-3">Driver</th>
                                <th className="py-2 px-3">Team</th>
                                <th className="py-2 px-3 text-right">
                                  Time / Status
                                </th>
                                <th className="py-2 pl-3 text-right">Pts</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/50">
                              {raceResults.slice(0, 10).map((r: any) => (
                                <tr key={r.position}>
                                  <td className="py-2 pr-3 font-bold text-white">
                                    {r.position}
                                  </td>
                                  <td className="py-2 px-3 font-semibold text-slate-100">
                                    {r.Driver?.givenName} {r.Driver?.familyName}
                                  </td>
                                  <td className="py-2 px-3 text-slate-400">
                                    {r.Constructor?.name}
                                  </td>
                                  <td className="py-2 px-3 text-right">
                                    {r.Time?.time ?? r.status}
                                  </td>
                                  <td className="py-2 pl-3 text-right font-bold text-emerald-400">
                                    +{r.points}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            {/* Nút Full Schedule ở cuối trang giống ảnh mẫu */}
            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={() => router.push("/")}
                className="px-7 py-2.5 rounded-full border border-slate-600 hover:border-white text-sm font-bold text-white transition-colors cursor-pointer"
              >
                Full Schedule
              </button>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}
