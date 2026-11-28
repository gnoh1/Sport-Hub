import { NextRequest, NextResponse } from "next/server";
import {
  adaptFootballMatches,
  adaptFootballStandings,
} from "@/lib/adapters/footballAdapter";
import { adaptBasketballMatches } from "@/lib/adapters/basketballAdapter";
import { adaptF1Races, adaptF1Standings } from "@/lib/adapters/f1Adapter";
import { adaptLolMatches } from "@/lib/adapters/lolAdapter";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ sport: string }> },
) {
  const { sport } = await context.params;
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") ?? "matches";
  const league = searchParams.get("league") ?? "PL";

  try {
    // 1. BÓNG ĐÁ
    if (sport === "football") {
      const headers = { "X-Auth-Token": process.env.FOOTBALL_API_KEY ?? "" };

      if (type === "standings") {
        const [standRes, matchRes] = await Promise.all([
          fetch(
            `${process.env.FOOTBALL_BASE_URL}/competitions/${league}/standings`,
            {
              headers,
              next: { revalidate: 300 },
            },
          ),
          fetch(
            `${process.env.FOOTBALL_BASE_URL}/competitions/${league}/matches?status=SCHEDULED`,
            {
              headers,
              next: { revalidate: 300 },
            },
          ),
        ]);

        const standData = await standRes.json();
        const matchData = await matchRes.json();
        return NextResponse.json({
          data: adaptFootballStandings(standData, matchData),
        });
      }

      const res = await fetch(
        `${process.env.FOOTBALL_BASE_URL}/competitions/${league}/matches`,
        {
          headers,
          next: { revalidate: 300 },
        },
      );
      const data = await res.json();
      return NextResponse.json({ data: adaptFootballMatches(data) });
    }

    // 2. BÓNG RỔ
    if (sport === "basketball") {
      const res = await fetch(
        `${process.env.BASKETBALL_BASE_URL}/games?per_page=25`,
        {
          headers: { Authorization: process.env.BASKETBALL_API_KEY ?? "" },
          next: { revalidate: 300 },
        },
      );
      const data = await res.json();
      return NextResponse.json({ data: adaptBasketballMatches(data) });
    }

    // 3. F1
    if (sport === "f1") {
      const endpoint =
        type === "standings"
          ? `${process.env.F1_BASE_URL}/current/driverStandings.json`
          : `${process.env.F1_BASE_URL}/current.json`;

      const res = await fetch(endpoint, { next: { revalidate: 300 } });
      const data = await res.json();
      const formatted =
        type === "standings" ? adaptF1Standings(data) : adaptF1Races(data);
      return NextResponse.json({ data: formatted });
    }

    // 4. LIÊN MINH HUYỀN THOẠI
    if (sport === "lol") {
      const res = await fetch(
        `${process.env.LOL_BASE_URL}/matches/upcoming?per_page=25`,
        {
          headers: { Authorization: `Bearer ${process.env.LOL_API_KEY ?? ""}` },
          next: { revalidate: 300 },
        },
      );
      const data = await res.json();
      return NextResponse.json({ data: adaptLolMatches(data) });
    }

    return NextResponse.json(
      { error: "Môn thể thao không hợp lệ" },
      { status: 400 },
    );
  } catch (error) {
    console.error(`Lỗi API [${sport}]:`, error);
    return NextResponse.json(
      { error: "Không thể tải dữ liệu từ máy chủ" },
      { status: 500 },
    );
  }
}
