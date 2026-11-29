// src/utils/dateInput.ts
// <input type="datetime-local"> 값과 서버 시각(ISO8601) 사이 변환

const pad = (n: number): string => String(n).padStart(2, '0');

/**
 * 서버 시각 -> 입력칸 값 ("2026-11-20T18:00", 내 컴퓨터 시간대 기준)
 * @example toDateTimeLocal('2026-11-20T09:00:00Z') // "2026-11-20T18:00" (한국)
 */
export const toDateTimeLocal = (iso: string): string => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/**
 * 입력칸 값 -> 서버 시각(ISO8601, UTC)
 * @returns 값이 비었거나 잘못되면 null
 */
export const fromDateTimeLocal = (value: string): string | null => {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
};
