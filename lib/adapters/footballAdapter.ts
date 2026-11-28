import { UnifiedMatch, UnifiedStanding, MatchStatus } from "@/types/sports";

function mapFootballStatus(status: string): MatchStatus {
  if (status === "IN_PLAY") return "LIVE";
  if (status === "PAUSED") return "LIVE";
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

export function adaptFootballStandings(
  raw: any,
  upcomingRaw?: any,
): UnifiedStanding[] {
  const table = raw?.standings?.[0]?.table ?? [];
  const upcomingMatches = upcomingRaw?.matches ?? [];

  return table.map((row: any) => {
    const teamId = row.team?.id;

    // Tách chuỗi phong độ "W,W,D,L,W" thành mảng ['W', 'W', 'D', 'L', 'W']
    const formList =
      typeof row.form === "string"
        ? row.form
            .split(",")
            .map((item: string) => item.trim())
            .filter(Boolean)
            .slice(-5)
        : [];

    // Tìm trận đấu kế tiếp của câu lạc bộ này
    const nextMatch = upcomingMatches.find((m: any) =>
      m.homeTeam?.id === teamId ? true : m.awayTeam?.id === teamId,
    );

    let nextOpponent = undefined;
    if (nextMatch) {
      const isHome = nextMatch.homeTeam?.id === teamId;
      const opp = isHome ? nextMatch.awayTeam : nextMatch.homeTeam;
      if (opp) {
        nextOpponent = {
          name: opp.shortName ?? opp.name ?? "TBD",
          logo: opp.crest,
        };
      }
    }

    return {
      position: row.position,
      name: row.team?.name ?? row.team?.shortName,
      logo: row.team?.crest,
      played: row.playedGames,
      won: row.won,
      draw: row.draw,
      lost: row.lost,
      goalsFor: row.goalsFor,
      goalsAgainst: row.goalsAgainst,
      diff: row.goalDifference,
      points: row.points,
      form: formList,
      nextOpponent,
    };
  });
}
