import { UnifiedMatch, UnifiedStanding } from "@/types/sports";

const NATIONALITY_CODES: Record<string, string> = {
  Italian: "ITA",
  Dutch: "NED",
  British: "GBR",
  Monegasque: "MON",
  Australian: "AUS",
  Spanish: "ESP",
  French: "FRA",
  German: "GER",
  Canadian: "CAN",
  Japanese: "JPN",
  Mexican: "MEX",
  Thai: "THA",
  Finnish: "FIN",
  Danish: "DEN",
  Chinese: "CHN",
  American: "USA",
  Brazilian: "BRA",
  "New Zealander": "NZL",
  Argentine: "ARG",
  Swiss: "SUI",
  Austrian: "AUT",
  Belgian: "BEL",
  Polish: "POL",
  Swedish: "SWE",
};

function getNationalityCode(nationality?: string): string {
  if (!nationality) return "---";
  return (
    NATIONALITY_CODES[nationality] ?? nationality.slice(0, 3).toUpperCase()
  );
}

export function adaptF1Races(raw: any): UnifiedMatch[] {
  const races = raw?.MRData?.RaceTable?.Races ?? [];
  const now = new Date();

  return races.map((r: any) => {
    const isoTime = `${r.date}T${r.time ?? "14:00:00Z"}`;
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
  const standingsList = raw?.MRData?.StandingsTable?.StandingsLists?.[0];
  const list = standingsList?.DriverStandings ?? [];
  const season = standingsList?.season ?? String(new Date().getFullYear());

  return list.map((d: any) => ({
    position: Number(d.position),
    name: `${d.Driver?.givenName ?? ""} ${d.Driver?.familyName ?? ""}`.trim(),
    nationality: getNationalityCode(d.Driver?.nationality),
    subtitle: d.Constructors?.[0]?.name ?? "Unknown Team",
    season,
    played: Number(d.wins ?? 0),
    won: Number(d.wins ?? 0),
    points: Number(d.points ?? 0),
  }));
}
