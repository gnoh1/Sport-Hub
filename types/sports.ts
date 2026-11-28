export type SportType = "football" | "basketball" | "f1" | "lol";

export type MatchStatus = "UPCOMING" | "LIVE" | "FINISHED";

export interface TeamInfo {
  name: string;
  shortName?: string;
  logo?: string;
  score?: number | string | null;
}

// Chuẩn hóa lịch thi đấu & kết quả cho cả 4 môn
export interface UnifiedMatch {
  id: string;
  sport: SportType;
  league: string;
  round?: string;
  startTime: string; // Chuỗi thời gian ISO UTC
  status: MatchStatus;
  homeTeam: TeamInfo;
  awayTeam?: TeamInfo; // F1 không có đội khách nên để tùy chọn (?)
  venue?: string; // Sân vận động hoặc Trường đua F1
}

// Chuẩn hóa bảng xếp hạng
export interface UnifiedStanding {
  position: number;
  name: string;
  logo?: string;
  subtitle?: string; // Tên đội đua (với F1) hoặc khu vực
  played: number;
  won: number;
  draw?: number;
  lost?: number;
  diff?: string | number; // Hiệu số bàn thắng/điểm
  points: number;
}
