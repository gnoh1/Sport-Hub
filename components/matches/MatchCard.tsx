import Link from "next/link";
import { UnifiedMatch } from "@/types/sports";
import { formatVietnamTime } from "@/lib/utils";
import { Calendar, Clock, MapPin, ChevronRight } from "lucide-react";

export default function MatchCard({ match }: { match: UnifiedMatch }) {
  const { time, date } = formatVietnamTime(match.startTime);

  const statusConfig = {
    LIVE: {
      label: "ĐANG DIỄN RA",
      style: "bg-red-500/20 text-red-400 border-red-500/40 animate-pulse",
    },
    FINISHED: {
      label: "KẾT THÚC",
      style: "bg-slate-700/60 text-slate-400 border-slate-600",
    },
    UPCOMING: {
      label: "SẮP DIỄN RA",
      style: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    },
  };

  const badge = statusConfig[match.status];

  const cardInner = (
    <div
      className={`bg-slate-900 border border-slate-800 rounded-xl p-4 transition-all shadow-sm ${
        match.sport === "f1"
          ? "hover:border-sky-500/60 hover:bg-slate-900/80 cursor-pointer group"
          : "hover:border-slate-700"
      }`}
    >
      {/* Header thẻ: Tên giải, vòng đấu & Trạng thái */}
      <div className="flex items-center justify-between text-xs text-slate-400 mb-3 pb-2 border-b border-slate-800/80">
        <div className="flex items-center gap-2 font-medium text-slate-300">
          <span>{match.league}</span>
          {match.round ? (
            <span className="text-slate-500">• {match.round}</span>
          ) : null}
        </div>
        <span
          className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${badge.style}`}
        >
          {badge.label}
        </span>
      </div>

      {/* Nội dung chính: Phân nhánh F1 và các môn đối kháng */}
      {match.sport === "f1" ? (
        <div className="py-2 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-white group-hover:text-sky-400 transition-colors">
              {match.homeTeam.name}
            </h3>
            <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-slate-400">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
                {match.venue ?? match.homeTeam.shortName}
              </span>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-sky-400 group-hover:translate-x-0.5 transition-all shrink-0" />
        </div>
      ) : (
        <div className="grid grid-cols-11 items-center gap-2 py-2">
          {/* Đội nhà / Đội 1 */}
          <div className="col-span-4 flex items-center justify-end gap-3 text-right">
            <span className="font-semibold text-sm sm:text-base text-slate-100 line-clamp-2">
              {match.homeTeam.name}
            </span>
            {match.homeTeam.logo ? (
              <img
                src={match.homeTeam.logo}
                alt={match.homeTeam.name}
                className="w-8 h-8 object-contain shrink-0 bg-slate-800/50 rounded-full p-1"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-300 shrink-0">
                {match.homeTeam.shortName ?? "H"}
              </div>
            )}
          </div>

          {/* Tỉ số hoặc VS */}
          <div className="col-span-3 flex flex-col items-center justify-center">
            {match.status === "UPCOMING" ? (
              <span className="px-3 py-1 rounded-lg bg-slate-800 text-slate-300 font-bold text-sm">
                VS
              </span>
            ) : (
              <div className="flex items-center gap-2 text-xl sm:text-2xl font-extrabold text-white">
                <span>{match.homeTeam.score ?? 0}</span>
                <span className="text-slate-600">-</span>
                <span>{match.awayTeam?.score ?? 0}</span>
              </div>
            )}
          </div>

          {/* Đội khách / Đội 2 */}
          <div className="col-span-4 flex items-center justify-start gap-3 text-left">
            {match.awayTeam?.logo ? (
              <img
                src={match.awayTeam.logo}
                alt={match.awayTeam.name}
                className="w-8 h-8 object-contain shrink-0 bg-slate-800/50 rounded-full p-1"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-300 shrink-0">
                {match.awayTeam?.shortName ?? "A"}
              </div>
            )}
            <span className="font-semibold text-sm sm:text-base text-slate-100 line-clamp-2">
              {match.awayTeam?.name ?? "TBD"}
            </span>
          </div>
        </div>
      )}

      {/* Footer: Ngày & Giờ Việt Nam */}
      <div className="flex items-center justify-between text-xs text-slate-400 mt-3 pt-2 border-t border-slate-800/80">
        <span className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-slate-500" />
          {date}
        </span>
        <span className="flex items-center gap-1.5 font-medium text-sky-400">
          <Clock className="w-3.5 h-3.5" />
          {time} (Giờ VN)
        </span>
      </div>
    </div>
  );

  if (match.sport === "f1") {
    const parts = match.id.split("-");
    const season = parts[1] ?? "2026";
    const round = parts[2] ?? "1";

    return (
      <Link href={`/f1/${season}/${round}`} className="block">
        {cardInner}
      </Link>
    );
  }

  return cardInner;
}
