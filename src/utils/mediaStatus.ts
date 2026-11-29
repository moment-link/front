// src/utils/mediaStatus.ts
// 공개 상태를 화면 문구와 팀 Badge 색으로 바꾼다.

import type { StatusType } from '../components/common';
import type { PublicationStatus } from '../types/hostMedia';

/** 상태별 화면 문구 */
export const PUBLICATION_LABEL: Record<PublicationStatus, string> = {
  PENDING_REVIEW: '승인 대기',
  APPROVED: '승인됨',
  REJECTED: '반려',
  HIDDEN: '숨김',
};

/** 상태별 Badge 색 (팀 Badge는 open과 pending이 강조색, closed와 processed가 차분한 색) */
export const PUBLICATION_BADGE: Record<PublicationStatus, StatusType> = {
  PENDING_REVIEW: 'pending',
  APPROVED: 'open',
  REJECTED: 'closed',
  HIDDEN: 'processed',
};
