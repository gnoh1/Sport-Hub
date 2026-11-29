import { UnifiedStanding, SportType } from "@/types/sports";

interface Props {
  standings: UnifiedStanding[];
  sport: SportType;
}

// Màu nhận diện & ký hiệu viết tắt cho huy hiệu tròn của các đội đua F1
function getF1TeamBadge(teamName?: string): {
  bg: string;
  text: string;
  short: string;
} {
  const name = (teamName ?? "").toLowerCase();

  if (name.includes("mercedes"))
    return { bg: "bg-teal-400", text: "text-slate-950", short: "M" };
  if (name.includes("red bull"))
    return { bg: "bg-blue-600", text: "text-white", short: "RB" };
  if (name.includes("ferrari"))
    return { bg: "bg-red-600", text: "text-white", short: "SF" };
  if (name.includes("mclaren"))
    return { bg: "bg-orange-500", text: "text-slate-950", short: "MC" };
  if (name.includes("aston martin"))
    return { bg: "bg-emerald-600", text: "text-white", short: "AM" };
  if (name.includes("alpine"))
    return { bg: "bg-pink-500", text: "text-white", short: "AP" };
  if (name.includes("williams"))
    return { bg: "bg-sky-500", text: "text-slate-950", short: "W" };
  if (name.includes("rb") ? true : name.includes("racing bulls")) {
    return { bg: "bg-indigo-500", text: "text-white", short: "VC" };
  }
  if (name.includes("haas"))
    return { bg: "bg-slate-200", text: "text-slate-950", short: "H" };
  if (name.includes("sauber") ? true : name.includes("audi")) {
    return { bg: "bg-lime-500", text: "text-slate-950", short: "S" };
  }

  return {
    bg: "bg-slate-700",
    text: "text-slate-100",
    short: (teamName ?? "F1").slice(0, 2).toUpperCase(),
  };
}

export default function StandingsTable({ standings, sport }: Props) {
  if (!standings.length) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-400">
        Hiện chưa có dữ liệu bảng xếp hạng cho giải đấu này.
      </div>
    );
  }

  // GIAO DIỆN RIÊNG CHO F1 THEO MẪU DRIVERS' STANDINGS
  if (sport === "f1") {
    const seasonYear = standings[0]?.season ?? "2026";

    return (
      <div className="space-y-5">
        <h2 className="text-2xl sm:text-3xl font-black tracking-wide text-white uppercase">
          {seasonYear} DRIVERS' STANDINGS
        </h2>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="text-xs font-semibold tracking-wider text-slate-400 uppercase border-b border-slate-800">
                  <th className="py-4 pl-6 pr-3 w-24">POS.</th>
                  <th className="py-4 px-4 min-w-50">DRIVER</th>
                  <th className="py-4 px-4 w-36">NATIONALITY</th>
                  <th className="py-4 px-4 min-w-47.5">TEAM</th>
                  <th className="py-4 pl-4 pr-6 text-right w-24">PTS.</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800/70">
                {standings.map((row) => {
                  const badge = getF1TeamBadge(row.subtitle);

                  return (
                    <tr
                      key={`${row.position}-${row.name}`}
                      className="hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-4 pl-6 pr-3 font-bold text-slate-100">
                        {row.position}
                      </td>
                      <td className="py-4 px-4 font-bold text-white">
                        {row.name}
                      </td>
                      <td className="py-4 px-4 font-semibold text-slate-300 tracking-wide">
                        {row.nationality ?? "---"}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-6 h-6 rounded-full inline-flex items-center justify-center text-[10px] font-black shrink-0 ${badge.bg} ${badge.text}`}
                          >
                            {badge.short}
                          </span>
                          <span className="font-semibold text-slate-100">
                            {row.subtitle}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 pl-4 pr-6 text-right font-extrabold text-white text-base">
                        {row.points}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // GIAO DIỆN CHO BÓNG ĐÁ, BÓNG RỔ, LMHT (GIỮ NGUYÊN)
  const totalRows = standings.length;

  const getZoneBarColor = (pos: number) => {
    if (sport === "football") {
      if (pos <= 4) return "bg-sky-400";
      if (pos <= 6) return "bg-amber-400";
      if (totalRows >= 15 && pos > totalRows - 3) return "bg-rose-500";
      return "bg-transparent";
    }
    if (pos <= 3) return "bg-sky-400";
    return "bg-transparent";
  };

  const renderFormBadge = (result: string, idx: number) => {
    const code = result.toUpperCase();
    let badgeStyle = "bg-slate-700 text-slate-200";
    if (code === "W") badgeStyle = "bg-emerald-500 text-slate-950";
    if (code === "L") badgeStyle = "bg-rose-500 text-white";

    return (
      <span
        key={idx}
        className={`w-6 h-6 rounded-full inline-flex items-center justify-center text-[11px] font-bold ${badgeStyle}`}
      >
        {code}
      </span>
    );
  };

  const getEntityHeader = () => {
    if (sport === "lol") return "Đội tuyển";
    return "Team";
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="text-xs font-medium text-slate-400 border-b border-slate-800/90">
              <th className="py-4 pl-5 pr-2 w-16">Pos</th>
              <th className="py-4 px-3 min-w-52.5">{getEntityHeader()}</th>

              {sport === "football" ? (
                <>
                  <th className="py-4 px-3 text-center w-12">Pl</th>
                  <th className="py-4 px-3 text-center w-12">W</th>
                  <th className="py-4 px-3 text-center w-12">D</th>
                  <th className="py-4 px-3 text-center w-12">L</th>
                  <th className="py-4 px-3 text-center w-12">GF</th>
                  <th className="py-4 px-3 text-center w-12">GA</th>
                  <th className="py-4 px-3 text-center w-12">GD</th>
                  <th className="py-4 px-4 text-center w-14 text-slate-200 font-semibold">
                    Pts
                  </th>
                  <th className="py-4 px-4 text-center min-w-41.25">Form</th>
                  <th className="py-4 pl-3 pr-5 text-center w-16">Next</th>
                </>
              ) : (
                <>
                  <th className="py-4 px-3 text-center w-14">Pl</th>
                  <th className="py-4 px-3 text-center w-14">W</th>
                  <th className="py-4 px-3 text-center w-14">L</th>
                  {sport === "basketball" ? (
                    <th className="py-4 px-3 text-center w-16">Diff</th>
                  ) : null}
                  <th className="py-4 pl-3 pr-5 text-center w-20 text-slate-200 font-semibold">
                    {sport === "basketball" ? "Win %" : "Pts"}
                  </th>
                </>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-800/60">
            {standings.map((row) => (
              <tr
                key={`${row.position}-${row.name}`}
                className="relative hover:bg-slate-800/40 transition-colors group"
              >
                <td className="py-3.5 pl-5 pr-2 relative">
                  <span
                    className={`absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r ${getZoneBarColor(
                      row.position,
                    )}`}
                  />
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-slate-100 w-5 text-center">
                      {row.position}
                    </span>
                    <span className="text-slate-600 text-xs select-none">
                      –
                    </span>
                  </div>
                </td>

                <td className="py-3.5 px-3">
                  <div className="flex items-center gap-3.5">
                    {row.logo ? (
                      <img
                        src={row.logo}
                        alt={row.name}
                        className="w-7 h-7 object-contain shrink-0"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-400 shrink-0">
                        {row.name.charAt(0)}
                      </div>
                    )}
                    <span className="font-semibold text-slate-100 group-hover:text-white transition-colors">
                      {row.name}
                    </span>
                    {row.subtitle && sport === "basketball" ? (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                        {row.subtitle}
                      </span>
                    ) : null}
                  </div>
                </td>

                {sport === "football" ? (
                  <>
                    <td className="py-3.5 px-3 text-center text-slate-300">
                      {row.played}
                    </td>
                    <td className="py-3.5 px-3 text-center text-slate-300">
                      {row.won}
                    </td>
                    <td className="py-3.5 px-3 text-center text-slate-300">
                      {row.draw}
                    </td>
                    <td className="py-3.5 px-3 text-center text-slate-300">
                      {row.lost}
                    </td>
                    <td className="py-3.5 px-3 text-center text-slate-300">
                      {row.goalsFor ?? 0}
                    </td>
                    <td className="py-3.5 px-3 text-center text-slate-300">
                      {row.goalsAgainst ?? 0}
                    </td>
                    <td className="py-3.5 px-3 text-center text-slate-300">
                      {row.diff}
                    </td>
                    <td className="py-3.5 px-4 text-center font-extrabold text-white text-base">
                      {row.points}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-center gap-1.5">
                        {row.form && row.form.length > 0 ? (
                          row.form.map((res, i) => renderFormBadge(res, i))
                        ) : (
                          <span className="text-xs text-slate-600">—</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 pl-3 pr-5">
                      <div className="flex items-center justify-center">
                        {row.nextOpponent?.logo ? (
                          <img
                            src={row.nextOpponent.logo}
                            alt={row.nextOpponent.name}
                            title={`Đối thủ tiếp theo: ${row.nextOpponent.name}`}
                            className="w-6 h-6 object-contain"
                          />
                        ) : (
                          <span className="text-xs text-slate-600">—</span>
                        )}
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="py-3.5 px-3 text-center text-slate-300">
                      {row.played}
                    </td>
                    <td className="py-3.5 px-3 text-center text-slate-300">
                      {row.won}
                    </td>
                    <td className="py-3.5 px-3 text-center text-slate-300">
                      {row.lost}
                    </td>
                    {sport === "basketball" ? (
                      <td className="py-3.5 px-3 text-center text-slate-300">
                        {row.diff}
                      </td>
                    ) : null}
                    <td className="py-3.5 pl-3 pr-5 text-center font-extrabold text-white text-base">
                      {sport === "basketball" ? `${row.points}%` : row.points}
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {sport === "football" ? (
        <div className="px-5 py-4 bg-slate-950/60 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm bg-sky-400 shrink-0" />
              <span>Vòng bảng Champions League (C1)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 shrink-0" />
              <span>Vòng bảng Europa League (C2)</span>
            </div>
            {totalRows >= 15 ? (
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-sm bg-rose-500 shrink-0" />
                <span>Nhóm xuống hạng</span>
              </div>
            ) : null}
          </div>

          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <span className="w-4 h-4 rounded-full bg-emerald-500 text-slate-950 font-bold inline-flex items-center justify-center text-[9px]">
                W
              </span>
              Thắng
            </span>
            <span className="flex items-center gap-1">
              <span className="w-4 h-4 rounded-full bg-slate-700 text-slate-200 font-bold inline-flex items-center justify-center text-[9px]">
                D
              </span>
              Hòa
            </span>
            <span className="flex items-center gap-1">
              <span className="w-4 h-4 rounded-full bg-rose-500 text-white font-bold inline-flex items-center justify-center text-[9px]">
                L
              </span>
              Bại
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
