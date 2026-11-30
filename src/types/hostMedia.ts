// src/types/hostMedia.ts
// 주최자 사진 검토 관련 타입 (Swagger host-media-controller 기준)

/** 미디어 종류: 사진 / 영상 */
export type MediaType = 'IMAGE' | 'VIDEO';

/** 업로드 진행 상태 — 갤러리에는 업로드 완료(UPLOADED)만 보여 준다. */
export type UploadStatus = 'PENDING' | 'UPLOADED' | 'EXPIRED' | 'CANCELED';

/** 공개 상태: 승인 대기 / 승인 / 반려 / 숨김 */
export type PublicationStatus = 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED' | 'HIDDEN';

/** 갤러리 상태 필터. 'ALL'은 화면 전용 값이라 서버에는 보내지 않는다. */
export type PublicationFilter = 'ALL' | PublicationStatus;

/** 갤러리 정렬: 최신순 / 오래된순 */
export type MediaSort = 'LATEST' | 'OLDEST';

/**
 * 갤러리 한 칸 (GET /api/v1/events/{eventId}/media)
 * @property thumbnailUrl 썸네일 주소 (아직 만들어지지 않았으면 null)
 * @property uploaderDisplayName 올린 참가자 이름
 */
export interface HostMediaItem {
  mediaId: number;
  fileName: string;
  mediaType: MediaType;
  thumbnailUrl: string | null;
  uploadStatus: UploadStatus;
  publicationStatus: PublicationStatus;
  uploaderDisplayName: string;
  capturedAt: string | null;
  uploadedAt: string | null;
}

/**
 * 미디어 상세 (GET /api/v1/events/{eventId}/media/{mediaId})
 * @property mediaUrl 원본 열람 주소 (유효기간 있음, 업로드 완료 전에는 null)
 * @property urlExpiresAt 열람 주소 만료 시각
 */
export interface HostMediaDetail extends HostMediaItem {
  mimeType: string;
  sizeBytes: number;
  mediaUrl: string | null;
  urlExpiresAt: string | null;
}

/** 갤러리 조회 조건 */
export interface HostMediaQuery {
  eventId: number;
  status: PublicationFilter;
  sort: MediaSort;
}
