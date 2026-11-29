// src/services/mock/hostMedia.mock.ts
// 목업 사진 검토 API — 행사마다 가짜 사진 30장을 만들어 둔다. (새로고침하면 처음 상태로 돌아간다)

import type { PageResult } from '../../types/common';
import type {
  HostMediaDetail,
  HostMediaItem,
  HostMediaQuery,
  PublicationStatus,
} from '../../types/hostMedia';

const PAGE_SIZE = 20;
const UPLOADERS = ['민지', '서준', '하은', '도윤', '지우', '예린', '시우', '수아'];

/** 색만 다른 가짜 사진 (SVG를 data URL로) */
const fakeImage = (seed: number, size: number): string => {
  const hue = (seed * 47) % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},55%,55%)"/><stop offset="1" stop-color="hsl(${(hue + 60) % 360},55%,35%)"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/><circle cx="72" cy="30" r="10" fill="rgba(255,255,255,.55)"/><path d="M0 80 L30 50 L55 72 L75 58 L100 80 L100 100 L0 100Z" fill="rgba(0,0,0,.25)"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

/** 앞 12장 승인 대기, 12장 승인, 4장 반려, 2장 숨김. 7장마다 영상. */
const statusOf = (i: number): PublicationStatus =>
  i < 12 ? 'PENDING_REVIEW' : i < 24 ? 'APPROVED' : i < 28 ? 'REJECTED' : 'HIDDEN';

const store = new Map<number, HostMediaDetail[]>();

const mediaOf = (eventId: number): HostMediaDetail[] => {
  if (!store.has(eventId)) {
    const base = Date.UTC(2026, 10, 20, 9, 30);
    store.set(
      eventId,
      Array.from({ length: 30 }, (_, i) => {
        const id = eventId * 1000 + i + 1;
        const isVideo = i % 7 === 3;
        const uploadedAt = new Date(base - i * 6 * 60 * 1000).toISOString();
        return {
          mediaId: id,
          fileName: isVideo ? `VID_${id}.mp4` : `IMG_${id}.jpg`,
          mediaType: isVideo ? 'VIDEO' : 'IMAGE',
          thumbnailUrl: fakeImage(id, 240),
          uploadStatus: 'UPLOADED',
          publicationStatus: statusOf(i),
          uploaderDisplayName: UPLOADERS[i % UPLOADERS.length],
          capturedAt: new Date(base - i * 6 * 60 * 1000 - 2 * 60 * 1000).toISOString(),
          uploadedAt,
          mimeType: isVideo ? 'video/mp4' : 'image/jpeg',
          sizeBytes: isVideo ? 18_400_000 + i * 1000 : 2_300_000 + i * 50_000,
          mediaUrl: isVideo ? null : fakeImage(id, 1080), // 목업 영상은 재생할 파일이 없다.
          urlExpiresAt: null,
        };
      }),
    );
  }
  return store.get(eventId)!;
};

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const toItem = (m: HostMediaDetail): HostMediaItem => ({
  mediaId: m.mediaId,
  fileName: m.fileName,
  mediaType: m.mediaType,
  thumbnailUrl: m.thumbnailUrl,
  uploadStatus: m.uploadStatus,
  publicationStatus: m.publicationStatus,
  uploaderDisplayName: m.uploaderDisplayName,
  capturedAt: m.capturedAt,
  uploadedAt: m.uploadedAt,
});

export const mockMediaApi = {
  async list(query: HostMediaQuery, page: number): Promise<PageResult<HostMediaItem>> {
    await wait(500);
    const filtered = mediaOf(query.eventId).filter(
      (m) => query.status === 'ALL' || m.publicationStatus === query.status,
    );
    const sorted = query.sort === 'OLDEST' ? [...filtered].reverse() : filtered;
    const start = page * PAGE_SIZE;
    const hasNext = start + PAGE_SIZE < sorted.length;
    return { items: sorted.slice(start, start + PAGE_SIZE).map(toItem), nextPage: hasNext ? page + 1 : null, hasNext };
  },

  async get(eventId: number, mediaId: number): Promise<HostMediaDetail> {
    await wait(300);
    const media = mediaOf(eventId).find((m) => m.mediaId === mediaId);
    if (!media) throw new Error('사진을 찾을 수 없어요.');
    return { ...media };
  },

  async change(eventId: number, mediaId: number, status: PublicationStatus): Promise<void> {
    await wait(250);
    const media = mediaOf(eventId).find((m) => m.mediaId === mediaId);
    if (!media) throw new Error('사진을 찾을 수 없어요.');
    media.publicationStatus = status;
  },
};
