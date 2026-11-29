import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ season: string; round: string }> },
) {
  const { season, round } = await context.params;
  const baseUrl = process.env.F1_BASE_URL ?? "https://api.jolpi.ca/ergast/f1";

  try {
    const [raceRes, qualiRes, resultRes] = await Promise.all([
      fetch(`${baseUrl}/${season}/${round}.json`, {
        next: { revalidate: 300 },
      }),
      fetch(`${baseUrl}/${season}/${round}/qualifying.json`, {
        next: { revalidate: 300 },
      }),
      fetch(`${baseUrl}/${season}/${round}/results.json`, {
        next: { revalidate: 300 },
      }),
    ]);

    const raceJson = await raceRes.json();
    const qualiJson = qualiRes.ok ? await qualiRes.json() : null;
    const resultJson = resultRes.ok ? await resultRes.json() : null;

    const race = raceJson?.MRData?.RaceTable?.Races?.[0];
    if (!race) {
      return NextResponse.json(
        { error: "Không tìm thấy thông tin chặng đua" },
        { status: 404 },
      );
    }

    const qualiResults =
      qualiJson?.MRData?.RaceTable?.Races?.[0]?.QualifyingResults ?? [];
    const raceResults =
      resultJson?.MRData?.RaceTable?.Races?.[0]?.Results ?? [];

    return NextResponse.json({
      data: {
        race,
        qualiResults,
        raceResults,
      },
    });
  } catch (error) {
    console.error("Lỗi tải chi tiết chặng đua F1:", error);
    return NextResponse.json(
      { error: "Không thể kết nối đến máy chủ F1" },
      { status: 500 },
    );
  }
}
