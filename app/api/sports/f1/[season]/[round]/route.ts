import { NextRequest, NextResponse } from "next/server";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchF1Safe(url: string) {
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const text = await res.text();
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ season: string; round: string }> },
) {
  const { season, round } = await context.params;
  const baseUrl = (
    process.env.F1_BASE_URL ?? "https://api.jolpi.ca/ergast/f1"
  ).replace(/\/$/, "");

  try {
    // 1. Lấy thông tin lịch trình chặng đua trước
    const raceJson = await fetchF1Safe(`${baseUrl}/${season}/${round}.json`);
    const race = raceJson?.MRData?.RaceTable?.Races?.[0];

    if (!race) {
      return NextResponse.json(
        {
          error:
            "Máy chủ F1 đang bận hoặc không có dữ liệu chặng này. Vui lòng thử lại sau vài giây.",
        },
        { status: 404 },
      );
    }

    // 2. Giãn nhịp 250ms trước khi lấy kết quả Phân hạng & Đua chính để tránh lỗi 429
    await sleep(250);
    const qualiJson = await fetchF1Safe(
      `${baseUrl}/${season}/${round}/qualifying.json`,
    );
    await sleep(250);
    const resultJson = await fetchF1Safe(
      `${baseUrl}/${season}/${round}/results.json`,
    );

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
