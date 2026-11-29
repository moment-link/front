// src/hooks/useHostEvent.ts
// 행사 하나와 그 공유 정보를 불러오는 훅

import { useCallback } from 'react';
import { fetchEventAccess, fetchHostEvent } from '../services/hostEventApi';
import type { EventAccess, HostEventDetail } from '../types/hostEvent';
import { useApiQuery, type QueryResult } from './useApiQuery';

/** 행사 상세 (GET /api/v1/events/{eventId}) */
export const useHostEvent = (eventId: number): QueryResult<HostEventDetail> => {
  const fetcher = useCallback(() => fetchHostEvent(eventId), [eventId]);
  return useApiQuery(fetcher);
};

/** 공유 정보 (GET /api/v1/events/{eventId}/access) */
export const useEventAccess = (eventId: number): QueryResult<EventAccess> => {
  const fetcher = useCallback(() => fetchEventAccess(eventId), [eventId]);
  return useApiQuery(fetcher);
};
