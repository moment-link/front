// src/services/hostMediaApi.ts
// 주최자 사진 검토 API (Swagger host-media-controller 기준)

import type { ApiResponse, PageResult } from '../types/common';
import type {
  HostMediaDetail,
  HostMediaItem,
  HostMediaQuery,
  PublicationStatus,
} from '../types/hostMedia';
import { USE_MOCK } from './config';
import { hostClient } from './hostClient';
import { mockMediaApi } from './mock/hostMedia.mock';

/**
 * 행사 사진과 영상 목록 한 페이지 (GET /api/v1/events/{eventId}/media)
 * - 업로드가 끝난 것(UPLOADED)만 가져온다. 올리는 중이거나 취소된 건 검토 대상이 아니다.
 */
export const fetchHostMedia = async (
  query: HostMediaQuery,
  page: number,
): Promise<PageResult<HostMediaItem>> => {
  if (USE_MOCK) return mockMediaApi.list(query, page);

  const res = await hostClient.get<ApiResponse<PageResult<HostMediaItem>>>(
    `/api/v1/events/${query.eventId}/media`,
    {
      params: {
        publicationStatus: query.status === 'ALL' ? undefined : query.status,
        uploadStatus: 'UPLOADED',
        sort: query.sort,
        page,
      },
    },
  );
  return res.data.data;
};

/** 사진과 영상 상세 (GET /api/v1/events/{eventId}/media/{mediaId}) — 원본 열람 주소는 유효기간이 있다. */
export const fetchHostMediaDetail = async (eventId: number, mediaId: number): Promise<HostMediaDetail> => {
  if (USE_MOCK) return mockMediaApi.get(eventId, mediaId);
  const res = await hostClient.get<ApiResponse<HostMediaDetail>>(`/api/v1/events/${eventId}/media/${mediaId}`);
  return res.data.data;
};

/**
 * 공개 상태 변경 (PATCH .../media/{mediaId}/publication) — 승인&반려 등
 * - 일괄 승인 API가 없어서, 여러 장은 utils/bulk.ts의 runBulk로 묶어 부른다.
 */
export const changePublication = async (
  eventId: number,
  mediaId: number,
  publicationStatus: PublicationStatus,
): Promise<void> => {
  if (USE_MOCK) return mockMediaApi.change(eventId, mediaId, publicationStatus);
  await hostClient.patch(`/api/v1/events/${eventId}/media/${mediaId}/publication`, { publicationStatus });
};
