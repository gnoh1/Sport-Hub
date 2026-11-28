export function formatVietnamTime(isoString: string): {
  time: string;
  date: string;
} {
  if (!isoString) return { time: "--:--", date: "Chưa xác định" };

  const dateObj = new Date(isoString);
  if (Number.isNaN(dateObj.getTime())) {
    return { time: "--:--", date: isoString };
  }

  const time = new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(dateObj);

  const date = new Intl.DateTimeFormat("vi-VN", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(dateObj);

  return { time, date };
}
