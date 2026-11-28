import { UnifiedStanding, SportType } from "@/types/sports";

interface Props {
  standings: UnifiedStanding[];
  sport: SportType;
}

export default function StandingsTable({ standings, sport }: Props) {
  if (!standings.length) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-400">
        Hiện chưa hỗ trợ bảng xếp hạng tự động cho môn này từ nguồn API miễn
        phí.
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-300">
          <thead className="text-xs uppercase bg-slate-800/80 text-slate-400 border-b border-slate-800">
            <tr>
              <th className="px-4 py-3 w-12 text-center">#</th>
              <th className="px-4 py-3">
                {sport === "f1" ? "Tay đua" : "Câu lạc bộ"}
              </th>
              {sport === "f1" ? (
                <>
                  <th className="px-4 py-3">Đội đua</th>
                  <th className="px-4 py-3 text-center">Chặng thắng</th>
                </>
              ) : (
                <>
                  <th className="px-4 py-3 text-center">Trận</th>
                  <th className="px-4 py-3 text-center">T</th>
                  <th className="px-4 py-3 text-center">H</th>
                  <th className="px-4 py-3 text-center">B</th>
                  <th className="px-4 py-3 text-center">HS</th>
                </>
              )}
              <th className="px-4 py-3 text-center font-bold text-white">
                Điểm
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {standings.map((row) => (
              <tr
                key={row.position}
                className="hover:bg-slate-800/40 transition-colors"
              >
                <td className="px-4 py-3 text-center font-bold text-slate-400">
                  {row.position}
                </td>
                <td className="px-4 py-3 font-medium text-white flex items-center gap-3">
                  {row.logo ? (
                    <img
                      src={row.logo}
                      alt={row.name}
                      className="w-6 h-6 object-contain"
                    />
                  ) : null}
                  <span>{row.name}</span>
                </td>
                {sport === "f1" ? (
                  <>
                    <td className="px-4 py-3 text-slate-400">{row.subtitle}</td>
                    <td className="px-4 py-3 text-center">{row.won}</td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-3 text-center">{row.played}</td>
                    <td className="px-4 py-3 text-center text-emerald-400">
                      {row.won}
                    </td>
                    <td className="px-4 py-3 text-center">{row.draw}</td>
                    <td className="px-4 py-3 text-center text-rose-400">
                      {row.lost}
                    </td>
                    <td className="px-4 py-3 text-center">{row.diff}</td>
                  </>
                )}
                <td className="px-4 py-3 text-center font-extrabold text-sky-400">
                  {row.points}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
