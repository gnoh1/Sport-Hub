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
  matchesRaw?: any,
): UnifiedStanding[] {
  const table = raw?.standings?.[0]?.table ?? [];
  const allMatches = matchesRaw?.matches ?? [];

  // Lọc và sắp xếp các trận đã kết thúc theo thời gian tăng dần
  const finishedMatches = allMatches
    .filter((m: any) => m.status === "FINISHED")
    .sort(
      (a: any, b: any) =>
        new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime(),
    );

  // Lọc và sắp xếp các trận sắp diễn ra theo thời gian tăng dần
  const upcomingMatches = allMatches
    .filter((m: any) =>
      m.status === "SCHEDULED" ? true : m.status === "TIMED",
    )
    .sort(
      (a: any, b: any) =>
        new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime(),
    );

  return table.map((row: any) => {
    const teamId = row.team?.id;

    // 1. Lấy Form từ API nếu có, nếu null thì tự tính từ 5 trận đã đấu gần nhất
    let formList: string[] = [];
    if (typeof row.form === "string" && row.form.trim().length > 0) {
      formList = row.form
        .split(",")
        .map((item: string) => item.trim())
        .filter(Boolean)
        .slice(-5);
    } else if (teamId) {
      const teamRecent = finishedMatches
        .filter((m: any) =>
          m.homeTeam?.id === teamId ? true : m.awayTeam?.id === teamId,
        )
        .slice(-5);

      formList = teamRecent.map((m: any) => {
        const isHome = m.homeTeam?.id === teamId;
        const homeGoals = m.score?.fullTime?.home ?? 0;
        const awayGoals = m.score?.fullTime?.away ?? 0;

        if (homeGoals === awayGoals) return "D";
        if (isHome) return homeGoals > awayGoals ? "W" : "L";
        return awayGoals > homeGoals ? "W" : "L";
      });
    }

    // 2. Tìm đối thủ kế tiếp gần nhất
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
