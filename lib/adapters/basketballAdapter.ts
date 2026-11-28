import { UnifiedMatch, UnifiedStanding } from "@/types/sports";

export function adaptBasketballMatches(raw: any): UnifiedMatch[] {
  if (!raw?.data) return [];
  return raw.data.map((g: any) => {
    const isFinished = g.status === "Final";
    const isLive = g.period > 0 && !isFinished;

    return {
      id: String(g.id),
      sport: "basketball",
      league: "NBA",
      round: g.postseason ? "Playoffs" : "Regular Season",
      startTime: g.datetime || g.date,
      status: isLive ? "LIVE" : isFinished ? "FINISHED" : "UPCOMING",
      homeTeam: {
        name: g.home_team?.full_name,
        shortName: g.home_team?.abbreviation,
        score: isFinished || isLive ? g.home_team_score : null,
      },
      awayTeam: {
        name: g.visitor_team?.full_name,
        shortName: g.visitor_team?.abbreviation,
        score: isFinished || isLive ? g.visitor_team_score : null,
      },
    };
  });
}
export function adaptBasketballStandings(raw: any): UnifiedStanding[] {
  const conferences = raw?.children ?? [];
  const allEntries: any[] = [];

  conferences.forEach((conf: any) => {
    const entries = conf?.standings?.entries ?? [];
    entries.forEach((entry: any) => {
      allEntries.push({ ...entry, confName: conf.abbreviation ?? "NBA" });
    });
  });

  // Sắp xếp theo tỉ lệ thắng giảm dần
  allEntries.sort((a, b) => {
    const winPctA =
      a.stats?.find((s: any) => s.name === "winPercent")?.value ?? 0;
    const winPctB =
      b.stats?.find((s: any) => s.name === "winPercent")?.value ?? 0;
    return winPctB - winPctA;
  });

  return allEntries.map((item: any, index: number) => {
    const getStat = (name: string) =>
      item.stats?.find((s: any) => s.name === name)?.value ?? 0;
    const wins = getStat("wins");
    const losses = getStat("losses");
    const diff = getStat("differential");

    return {
      position: index + 1,
      name: item.team?.displayName ?? "Unknown",
      logo: item.team?.logos?.[0]?.href,
      subtitle: item.confName,
      played: wins + losses,
      won: wins,
      lost: losses,
      diff: diff > 0 ? `+${diff}` : diff,
      points: Math.round(getStat("winPercent") * 100), // Hiển thị % thắng
    };
  });
}
