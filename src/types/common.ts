// src/types/common.ts
// 백엔드 공통 응답 형식과 페이지 번호 방식 목록 응답

/**
 * 모든 API 응답을 감싸는 공통 봉투
 * @property code 오류 코드 (성공 시 null일 수 있다)
 * @property data 실제 응답 본문
 */
export interface ApiResponse<T> {
  success: boolean;
  code: string | null;
  message: string;
  timestamp: string;
  data: T;
}

/**
 * 페이지 번호 방식 목록 응답 (page는 0부터 시작)
 * @property items 이번 페이지 항목
 * @property nextPage 다음 페이지 번호 (마지막 페이지면 null일 수 있다)
 * @property hasNext 다음 페이지가 있는지
 */
export interface PageResult<T> {
  items: T[];
  nextPage: number | null;
  hasNext: boolean;
}
