import { UnifiedStanding, SportType } from "@/types/sports";

interface Props {
  standings: UnifiedStanding[];
  sport: SportType;
}

export default function StandingsTable({ standings, sport }: Props) {
  if (!standings.length) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-400">
        Hiện chưa có dữ liệu bảng xếp hạng cho giải đấu này.
      </div>
    );
  }

  const totalRows = standings.length;

  // Vạch màu phân nhóm thứ hạng ở mép trái từng hàng
  const getZoneBarColor = (pos: number) => {
    if (sport === "football") {
      if (pos <= 4) return "bg-sky-400"; // Nhóm dự C1
      if (pos <= 6) return "bg-amber-400"; // Nhóm dự C2
      if (totalRows >= 15 && pos > totalRows - 3) return "bg-rose-500"; // Nhóm xuống hạng
      return "bg-transparent";
    }
    if (pos <= 3) return "bg-sky-400";
    return "bg-transparent";
  };

  // Huy hiệu tròn W / D / L cho cột Form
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
    if (sport === "f1") return "Tay đua";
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
              ) : sport === "f1" ? (
                <>
                  <th className="py-4 px-4">Đội đua</th>
                  <th className="py-4 px-4 text-center">Chặng thắng</th>
                  <th className="py-4 pl-3 pr-5 text-center text-slate-200 font-semibold">
                    Pts
                  </th>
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
                {/* Cột Thứ hạng + Vạch màu phân nhóm */}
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

                {/* Cột Tên đội + Logo */}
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

                {/* Các cột chỉ số theo từng môn */}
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
                ) : sport === "f1" ? (
                  <>
                    <td className="py-3.5 px-4 text-slate-400">
                      {row.subtitle}
                    </td>
                    <td className="py-3.5 px-4 text-center text-slate-300">
                      {row.won}
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-center font-extrabold text-white text-base">
                      {row.points}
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

      {/* Chú thích phân nhóm & phong độ cho Bóng đá */}
      {sport === "football" ? (
        <div className="px-5 py-4 bg-slate-950/60 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-400">
          {/* Chú thích màu phân nhóm */}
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

          {/* Chú thích ký hiệu Form */}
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
