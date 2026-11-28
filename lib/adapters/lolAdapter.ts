import { UnifiedMatch, UnifiedStanding, MatchStatus } from "@/types/sports";

function mapLolStatus(status: string): MatchStatus {
  if (status === "running") return "LIVE";
  if (status === "finished") return "FINISHED";
  return "UPCOMING";
}

export function adaptLolMatches(raw: any): UnifiedMatch[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((m: any) => {
    const team1 = m.opponents?.[0]?.opponent;
    const team2 = m.opponents?.[1]?.opponent;
    const score1 =
      m.results?.find((r: any) => r.team_id === team1?.id)?.score ?? null;
    const score2 =
      m.results?.find((r: any) => r.team_id === team2?.id)?.score ?? null;

    return {
      id: String(m.id),
      sport: "lol",
      league: m.league?.name ?? "LoL Esports",
      round: `BO${m.number_of_games ?? 1}`,
      startTime: m.begin_at ?? m.scheduled_at,
      status: mapLolStatus(m.status),
      homeTeam: {
        name: team1?.name ?? "TBD",
        shortName: team1?.acronym,
        logo: team1?.image_url ?? m.league?.image_url,
        score: score1,
      },
      awayTeam: {
        name: team2?.name ?? "TBD",
        shortName: team2?.acronym,
        logo: team2?.image_url ?? m.league?.image_url,
        score: score2,
      },
    };
  });
}

export function adaptLolStandings(raw: any): UnifiedStanding[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item: any, index: number) => {
    const wins = item.wins ?? 0;
    const losses = item.losses ?? 0;

    return {
      position: item.rank ?? index + 1,
      name: item.team?.name ?? "Unknown Team",
      logo: item.team?.image_url,
      played: item.total ?? wins + losses,
      won: wins,
      lost: losses,
      points: wins * 3,
    };
  });
}
