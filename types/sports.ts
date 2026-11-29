export type SportType = "football" | "basketball" | "f1" | "lol";

export type MatchStatus = "UPCOMING" | "LIVE" | "FINISHED";

export interface TeamInfo {
  name: string;
  shortName?: string;
  logo?: string;
  score?: number | string | null;
}

export interface UnifiedMatch {
  id: string;
  sport: SportType;
  league: string;
  round?: string;
  startTime: string;
  status: MatchStatus;
  homeTeam: TeamInfo;
  awayTeam?: TeamInfo;
  venue?: string;
}

export interface UnifiedStanding {
  position: number;
  name: string;
  logo?: string;
  subtitle?: string;
  nationality?: string;
  season?: string;
  played: number;
  won: number;
  draw?: number;
  lost?: number;
  goalsFor?: number;
  goalsAgainst?: number;
  diff?: string | number;
  points: number;
  form?: string[];
  nextOpponent?: {
    name: string;
    logo?: string;
  };
}
