// src/hooks/useHostMedia.ts
// 사진 검토 목록과 상세를 불러오는 훅

import { useCallback } from 'react';
import { fetchHostMedia, fetchHostMediaDetail } from '../services/hostMediaApi';
import type {
  HostMediaDetail,
  HostMediaItem,
  HostMediaQuery,
  MediaSort,
  PublicationFilter,
} from '../types/hostMedia';
import { useApiQuery, type QueryResult } from './useApiQuery';
import { usePagedList, type ListResult } from './usePagedList';

/**
 * 갤러리 목록 — 상태 필터와 정렬이 바뀌면 첫 페이지부터 다시 가져온다.
 * @example const { items, mutate } = useHostMediaList(eventId, 'PENDING_REVIEW', 'LATEST');
 */
export const useHostMediaList = (
  eventId: number,
  status: PublicationFilter,
  sort: MediaSort,
): ListResult<HostMediaItem> => {
  const query: HostMediaQuery = { eventId, status, sort };
  return usePagedList<HostMediaItem, HostMediaQuery>(fetchHostMedia, query);
};

/** 사진과 영상 상세 */
export const useHostMediaDetail = (eventId: number, mediaId: number): QueryResult<HostMediaDetail> => {
  const fetcher = useCallback(() => fetchHostMediaDetail(eventId, mediaId), [eventId, mediaId]);
  return useApiQuery(fetcher);
};
