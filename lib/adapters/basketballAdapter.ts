import { UnifiedMatch } from "@/types/sports";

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
