"use client";

import { useState, useEffect } from "react";
import { SportType, UnifiedMatch, UnifiedStanding } from "@/types/sports";
import MatchCard from "@/components/matches/MatchCard";
import StandingsTable from "@/components/standings/StandingsTable";
import { Trophy, CalendarDays, AlertCircle } from "lucide-react";

const SPORTS: { id: SportType; label: string; icon: string }[] = [
  { id: "football", label: "Bóng đá", icon: "⚽" },
  { id: "basketball", label: "Bóng rổ (NBA)", icon: "🏀" },
  { id: "f1", label: "Công thức 1", icon: "🏎️" },
  { id: "lol", label: "Liên Minh Huyền Thoại", icon: "🎮" },
];

const FOOTBALL_LEAGUES = [
  { code: "PL", name: "Ngoại hạng Anh (Premier League)" },
  { code: "CL", name: "Cúp C1 (Champions League)" },
  { code: "PD", name: "La Liga (Tây Ban Nha)" },
  { code: "BL1", name: "Bundesliga (Đức)" },
  { code: "SA", name: "Serie A (Ý)" },
];

export default function HomePage() {
  const [selectedSport, setSelectedSport] = useState<SportType>("football");
  const [selectedLeague, setSelectedLeague] = useState<string>("PL");
  const [activeTab, setActiveTab] = useState<"matches" | "standings">(
    "matches",
  );

  const [matches, setMatches] = useState<UnifiedMatch[]>([]);
  const [standings, setStandings] = useState<UnifiedStanding[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSportsData() {
      setLoading(true);
      setError(null);

      try {
        const query = new URLSearchParams({
          type: activeTab,
          league: selectedLeague,
        });

        const res = await fetch(
          `/api/sports/${selectedSport}?${query.toString()}`,
        );
        const json = await res.json();

        if (!res.ok) {
          throw new Error(json.error ?? "Lỗi khi tải dữ liệu");
        }

        if (activeTab === "matches") {
          setMatches(json.data ?? []);
        } else {
          setStandings(json.data ?? []);
        }
      } catch (err: any) {
        setError(err.message ?? "Không thể kết nối đến máy chủ");
      } finally {
        setLoading(false);
      }
    }

    fetchSportsData();
  }, [selectedSport, selectedLeague, activeTab]);

  const handleSelectSport = (sport: SportType) => {
    setSelectedSport(sport);
    // Tự động chuyển về tab Lịch thi đấu nếu chọn Bóng rổ hoặc LMHT
    if (sport === "basketball" || sport === "lol") {
      setActiveTab("matches");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 bg-slate-950/90 backdrop-blur border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black tracking-tight bg-linear-to-r from-sky-400 to-emerald-400 bg-clip-text text-transparent">
              SPORTS HUB
            </span>
            <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-medium">
              LIVE & SCHEDULE
            </span>
          </div>

          {/* Danh mục chọn 4 môn thể thao */}
          <nav className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {SPORTS.map((sport) => {
              const isActive = selectedSport === sport.id;
              return (
                <button
                  key={sport.id}
                  onClick={() => handleSelectSport(sport.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? "bg-sky-500 text-slate-950 shadow-md shadow-sky-500/20"
                      : "bg-slate-900 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  <span>{sport.icon}</span>
                  <span>{sport.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-6">
        {/* Thanh lọc giải đấu & Chuyển Tab Lịch / BXH */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          {/* Dropdown chọn giải đấu (Hiện khi chọn Bóng đá) */}
          <div>
            {selectedSport === "football" ? (
              <select
                value={selectedLeague}
                onChange={(e) => setSelectedLeague(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-slate-100 text-sm rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-sky-500"
              >
                {FOOTBALL_LEAGUES.map((lg) => (
                  <option key={lg.code} value={lg.code}>
                    {lg.name}
                  </option>
                ))}
              </select>
            ) : (
              <h2 className="text-lg font-bold text-white">
                {SPORTS.find((s) => s.id === selectedSport)?.label}
              </h2>
            )}
          </div>

          {/* Tabs: Lịch thi đấu vs Bảng xếp hạng */}
          <div className="flex items-center bg-slate-900 p-1 rounded-lg border border-slate-800 self-start">
            <button
              onClick={() => setActiveTab("matches")}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                activeTab === "matches"
                  ? "bg-slate-800 text-white shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <CalendarDays className="w-4 h-4" />
              Lịch thi đấu
            </button>

            {selectedSport === "football" || selectedSport === "f1" ? (
              <button
                onClick={() => setActiveTab("standings")}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  activeTab === "standings"
                    ? "bg-slate-800 text-white shadow"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Trophy className="w-4 h-4" />
                Bảng xếp hạng
              </button>
            ) : null}
          </div>
        </div>

        {/* Trạng thái Loading (Skeleton) */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-36 bg-slate-900/70 border border-slate-800/80 rounded-xl animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          /* Trạng thái Lỗi */
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 flex items-center gap-3 text-red-400">
            <AlertCircle className="w-6 h-6 shrink-0" />
            <div>
              <p className="font-semibold">Không thể tải dữ liệu</p>
              <p className="text-sm text-red-300/80">{error}</p>
            </div>
          </div>
        ) : activeTab === "matches" ? (
          /* Danh sách Lịch thi đấu */
          matches.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {matches.map((match) => (
                <MatchCard key={match.id} match={match} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 bg-slate-900/50 rounded-xl border border-slate-800">
              Không có trận đấu nào trong thời gian này.
            </div>
          )
        ) : (
          /* Bảng xếp hạng */
          <StandingsTable standings={standings} sport={selectedSport} />
        )}
      </main>
    </div>
  );
}
