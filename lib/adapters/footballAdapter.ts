import { UnifiedMatch, UnifiedStanding, MatchStatus } from "@/types/sports";

function mapFootballStatus(status: string): MatchStatus {
  if (status === "IN_PLAY" || status === "PAUSED") return "LIVE";
  if (status === "FINISHED") return "FINISHED";
  return "UPCOMING";
}

export function adaptFootballMatches(raw: any): UnifiedMatch[] {
  if (!raw?.matches) return [];

  const now = Date.now();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

  return raw.matches
    .filter((m: any) => {
      const matchTime = new Date(m.utcDate).getTime();
      // Giữ lại các trận trong khoảng 7 ngày trước đến 30 ngày tới
      return matchTime >= now - sevenDaysMs && matchTime <= now + thirtyDaysMs;
    })
    .map((m: any) => ({
      id: String(m.id),
      sport: "football",
      league: raw.competition?.name ?? "Premier League",
      round: `Vòng ${m.matchday}`,
      startTime: m.utcDate,
      status: mapFootballStatus(m.status),
      homeTeam: {
        name: m.homeTeam?.shortName ?? m.homeTeam?.name,
        logo: m.homeTeam?.crest,
        score: m.score?.fullTime?.home ?? null,
      },
      awayTeam: {
        name: m.awayTeam?.shortName ?? m.awayTeam?.name,
        logo: m.awayTeam?.crest,
        score: m.score?.fullTime?.away ?? null,
      },
    }));
}

export function adaptFootballStandings(raw: any): UnifiedStanding[] {
  const table = raw?.standings?.[0]?.table ?? [];
  return table.map((row: any) => ({
    position: row.position,
    name: row.team?.shortName ?? row.team?.name,
    logo: row.team?.crest,
    played: row.playedGames,
    won: row.won,
    draw: row.draw,
    lost: row.lost,
    diff:
      row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference,
    points: row.points,
  }));
}
