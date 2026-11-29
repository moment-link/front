// src/services/hostEventApi.ts
// 주최자 행사 API (Swagger event-controller 기준)

import type { ApiResponse, PageResult } from '../types/common';
import type {
  EventAccess,
  EventCreateRequest,
  EventCreateResult,
  EventUpdateRequest,
  HostEventDetail,
  HostEventQuery,
  HostEventSummary,
} from '../types/hostEvent';
import { USE_MOCK } from './config';
import { hostClient } from './hostClient';
import { mockEventApi } from './mock/hostEvents.mock';

/**
 * 내 행사 목록 한 페이지 조회 (GET /api/v1/events)
 * @param query 상태 필터와 정렬 (서버가 처리)
 * @param page 0부터 시작하는 페이지 번호
 */
export const fetchHostEvents = async (
  query: HostEventQuery,
  page: number,
): Promise<PageResult<HostEventSummary>> => {
  if (USE_MOCK) return mockEventApi.list(query, page);

  const res = await hostClient.get<ApiResponse<PageResult<HostEventSummary>>>('/api/v1/events', {
    params: {
      status: query.status === 'ALL' ? undefined : query.status, // 전체면 status를 아예 보내지 않는다.
      sort: query.sort,
      page,
    },
  });
  return res.data.data;
};

/** 행사 상세 조회 (GET /api/v1/events/{eventId}) */
export const fetchHostEvent = async (eventId: number): Promise<HostEventDetail> => {
  if (USE_MOCK) return mockEventApi.get(eventId);
  const res = await hostClient.get<ApiResponse<HostEventDetail>>(`/api/v1/events/${eventId}`);
  return res.data.data;
};

/** 행사 생성 (POST /api/v1/events) — 공유 링크가 함께 발급된다. */
export const createHostEvent = async (body: EventCreateRequest): Promise<EventCreateResult> => {
  if (USE_MOCK) return mockEventApi.create(body);
  const res = await hostClient.post<ApiResponse<EventCreateResult>>('/api/v1/events', body);
  return res.data.data;
};

/**
 * 행사 기본 정보 변경 (PATCH /api/v1/events/{eventId})
 * - 열린 행사만 가능, 일정은 시작 전에만 바꿀 수 있다. 바꿀 필드만 보낸다.
 */
export const updateHostEvent = async (
  eventId: number,
  body: EventUpdateRequest,
): Promise<Omit<HostEventDetail, 'status'>> => {
  if (USE_MOCK) return mockEventApi.update(eventId, body);
  const res = await hostClient.patch<ApiResponse<Omit<HostEventDetail, 'status'>>>(
    `/api/v1/events/${eventId}`,
    body,
  );
  return res.data.data;
};

/**
 * 행사 종료 (POST /api/v1/events/{eventId}/close)
 * - 참가자 접근은 자동으로 막히지 않는다. 막으려면 disableEventAccess를 따로 부른다.
 */
export const closeHostEvent = async (eventId: number): Promise<void> => {
  if (USE_MOCK) return mockEventApi.close(eventId);
  await hostClient.post(`/api/v1/events/${eventId}/close`);
};

/** 공유 정보 조회 (GET /api/v1/events/{eventId}/access) */
export const fetchEventAccess = async (eventId: number): Promise<EventAccess> => {
  if (USE_MOCK) return mockEventApi.getAccess(eventId);
  const res = await hostClient.get<ApiResponse<EventAccess>>(`/api/v1/events/${eventId}/access`);
  return res.data.data;
};

/** 참가자 접근 허용 (POST .../access/enable) — 공유 키는 그대로다. */
export const enableEventAccess = async (eventId: number): Promise<void> => {
  if (USE_MOCK) return mockEventApi.setAccess(eventId, 'ACTIVE');
  await hostClient.post(`/api/v1/events/${eventId}/access/enable`);
};

/** 참가자 접근 차단 (POST .../access/disable) — 공유 키는 그대로다. */
export const disableEventAccess = async (eventId: number): Promise<void> => {
  if (USE_MOCK) return mockEventApi.setAccess(eventId, 'DISABLED');
  await hostClient.post(`/api/v1/events/${eventId}/access/disable`);
};

/**
 * 공유 키 재발급 (POST .../access/rotate) — 열린 행사만 가능
 * - 이전 링크와 QR은 더 이상 쓸 수 없다. 이미 들어온 참가자는 그대로 유지된다.
 */
export const rotateEventAccess = async (eventId: number): Promise<EventAccess> => {
  if (USE_MOCK) return mockEventApi.rotate(eventId);
  const res = await hostClient.post<ApiResponse<EventAccess>>(`/api/v1/events/${eventId}/access/rotate`);
  return res.data.data;
};
