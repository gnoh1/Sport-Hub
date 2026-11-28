import { UnifiedMatch, UnifiedStanding } from "@/types/sports";

export function adaptF1Races(raw: any): UnifiedMatch[] {
  const races = raw?.MRData?.RaceTable?.Races || [];
  const now = new Date();

  return races.map((r: any) => {
    const isoTime = `${r.date}T${r.time || "14:00:00Z"}`;
    const raceDate = new Date(isoTime);

    return {
      id: `f1-${r.season}-${r.round}`,
      sport: "f1",
      league: `Formula 1 ${r.season}`,
      round: `Chặng ${r.round}`,
      startTime: isoTime,
      status: raceDate < now ? "FINISHED" : "UPCOMING",
      homeTeam: {
        name: r.raceName,
        shortName: r.Circuit?.Location?.country,
      },
      venue: r.Circuit?.circuitName,
    };
  });
}

export function adaptF1Standings(raw: any): UnifiedStanding[] {
  const list =
    raw?.MRData?.StandingsTable?.StandingsLists?.[0]?.DriverStandings || [];
  return list.map((d: any) => ({
    position: Number(d.position),
    name: `${d.Driver?.givenName} ${d.Driver?.familyName}`,
    subtitle: d.Constructors?.[0]?.name || "",
    played: Number(d.wins), // Dùng tạm cột này hiển thị số chặng thắng (Wins)
    won: Number(d.wins),
    points: Number(d.points),
  }));
}
