// src/types/hostEvent.ts
// 주최자 행사 관련 타입 (Swagger event-controller 기준)

/** 행사 상태: 열림 / 종료 */
export type HostEventStatus = 'OPEN' | 'CLOSED';

/** 목록 상태 필터: 전체 / 열림 / 종료. 'ALL'은 화면 전용 값이라 서버에는 보내지 않는다. */
export type HostEventStatusFilter = 'ALL' | HostEventStatus;

/** 목록 정렬: 최신순 / 오래된순 / 이름순 */
export type HostEventSort = 'LATEST' | 'OLDEST' | 'NAME';

/**
 * 행사 기본 정보 (목록 한 줄과 상세 조회 응답 필드가 같아서 하나의 타입 사용)
 * @property startsAt 행사 시작 시각 (ISO8601)
 * @property endsAt 행사 종료 예정 시각 (ISO8601)
 */
export interface HostEventSummary {
  id: number;
  name: string;
  startsAt: string;
  endsAt: string;
  status: HostEventStatus;
}

/** 행사 상세 (GET /api/v1/events/{eventId}) */
export type HostEventDetail = HostEventSummary;

/** 목록 조회 조건 — 바뀌면 서버에서 첫 페이지부터 다시 가져온다. */
export interface HostEventQuery {
  status: HostEventStatusFilter;
  sort: HostEventSort;
}

/** 행사 생성 요청 (POST /api/v1/events) */
export interface EventCreateRequest {
  name: string;
  startsAt: string;
  endsAt: string;
}

/**
 * 행사 생성 응답 — 공유 키와 참가자 링크가 함께 발급된다.
 * @property access.shareUrl 참가자가 들어오는 링크 (QR에 넣는 값)
 */
export interface EventCreateResult {
  id: number;
  name: string;
  startsAt: string;
  endsAt: string;
  access: {
    accessKey: string;
    shareUrl: string;
  };
}

/**
 * 행사 기본 정보 변경 요청 (PATCH /api/v1/events/{eventId})
 * - 바꿀 필드만 보낸다. 일정은 행사 시작 전에만 바꿀 수 있다.
 */
export interface EventUpdateRequest {
  name?: string;
  startsAt?: string;
  endsAt?: string;
}

/** 공개 접근 상태: 참가자 접속 가능 / 차단 */
export type EventAccessStatus = 'ACTIVE' | 'DISABLED';

/**
 * 공유 정보 (GET /api/v1/events/{eventId}/access)
 * @property accessKey 참가자 접근 키
 * @property shareUrl 참가자 링크 (QR에 넣는 값)
 */
export interface EventAccess {
  status: EventAccessStatus;
  accessKey: string;
  shareUrl: string;
}
