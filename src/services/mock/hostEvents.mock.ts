// src/services/mock/hostEvents.mock.ts
// 목업 행사 API — 서버 없이 화면을 확인하기 위한 가짜 저장소 (새로고침하면 처음 상태로 돌아간다)

import type { PageResult } from '../../types/common';
import type {
  EventAccess,
  EventAccessStatus,
  EventCreateRequest,
  EventCreateResult,
  EventUpdateRequest,
  HostEventDetail,
  HostEventQuery,
  HostEventSummary,
} from '../../types/hostEvent';

/** 서버 기본값(limit=20)과 같게 맞춘다. */
const PAGE_SIZE = 20;

const NAMES = [
  '졸업 축하 파티',
  '동아리 송년회',
  '신입생 환영회',
  '학과 체육대회',
  '가을 MT',
  '졸업작품 전시회',
  '팀 프로젝트 발표회',
  '동문 모임',
];

/** 23개: 앞 5개는 열림, 나머지는 종료. 4일 간격으로 과거로 거슬러 올라간다. */
let events: HostEventSummary[] = Array.from({ length: 23 }, (_, i) => {
  const start = new Date(Date.UTC(2026, 10, 20 - i * 4, 9, 0)); // UTC 09:00 = KST 18:00
  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
  return {
    id: i + 1,
    name: i < NAMES.length ? NAMES[i] : `${NAMES[i % NAMES.length]} ${Math.floor(i / NAMES.length) + 1}`,
    startsAt: start.toISOString(),
    endsAt: end.toISOString(),
    status: i < 5 ? 'OPEN' : 'CLOSED',
  };
});

/** 행사별 공유 정보 */
const accessMap = new Map<number, { status: EventAccessStatus; accessKey: string }>();

const newKey = (): string => Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 12);
const shareUrlOf = (key: string): string => `https://momentlink.org/event/${key}/join`;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const findEvent = (eventId: number): HostEventSummary => {
  const event = events.find((e) => e.id === eventId);
  if (!event) throw new Error('행사를 찾을 수 없어요.');
  return event;
};

const accessOf = (eventId: number) => {
  findEvent(eventId);
  if (!accessMap.has(eventId)) accessMap.set(eventId, { status: 'ACTIVE', accessKey: newKey() });
  return accessMap.get(eventId)!;
};

const toAccess = (a: { status: EventAccessStatus; accessKey: string }): EventAccess => ({
  status: a.status,
  accessKey: a.accessKey,
  shareUrl: shareUrlOf(a.accessKey),
});

/** 실제 API와 같은 모양으로 답하는 가짜 함수 모음 */
export const mockEventApi = {
  async list(query: HostEventQuery, page: number): Promise<PageResult<HostEventSummary>> {
    await wait(500); // 로딩 상태가 눈에 보이도록 일부러 지연
    const filtered = events.filter((e) => query.status === 'ALL' || e.status === query.status);
    const sorted = [...filtered].sort((a, b) => {
      if (query.sort === 'NAME') return a.name.localeCompare(b.name, 'ko');
      const diff = new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime();
      return query.sort === 'OLDEST' ? diff : -diff;
    });
    const start = page * PAGE_SIZE;
    const hasNext = start + PAGE_SIZE < sorted.length;
    return { items: sorted.slice(start, start + PAGE_SIZE), nextPage: hasNext ? page + 1 : null, hasNext };
  },

  async get(eventId: number): Promise<HostEventDetail> {
    await wait(300);
    return { ...findEvent(eventId) };
  },

  async create(body: EventCreateRequest): Promise<EventCreateResult> {
    await wait(500);
    const id = Math.max(0, ...events.map((e) => e.id)) + 1;
    const event: HostEventSummary = { id, ...body, status: 'OPEN' };
    events = [event, ...events];
    const access = accessOf(id);
    return { id, name: body.name, startsAt: body.startsAt, endsAt: body.endsAt, access: { accessKey: access.accessKey, shareUrl: shareUrlOf(access.accessKey) } };
  },

  async update(eventId: number, body: EventUpdateRequest) {
    await wait(400);
    const event = findEvent(eventId);
    if (event.status !== 'OPEN') throw new Error('종료된 행사는 수정할 수 없어요.');
    if ((body.startsAt || body.endsAt) && new Date(event.startsAt).getTime() <= Date.now()) {
      throw new Error('행사가 시작된 뒤에는 일정을 바꿀 수 없어요.');
    }
    Object.assign(event, body);
    return { id: event.id, name: event.name, startsAt: event.startsAt, endsAt: event.endsAt };
  },

  async close(eventId: number): Promise<void> {
    await wait(400);
    findEvent(eventId).status = 'CLOSED';
  },

  async getAccess(eventId: number): Promise<EventAccess> {
    await wait(300);
    return toAccess(accessOf(eventId));
  },

  async setAccess(eventId: number, status: EventAccessStatus): Promise<void> {
    await wait(300);
    accessOf(eventId).status = status;
  },

  async rotate(eventId: number): Promise<EventAccess> {
    await wait(400);
    if (findEvent(eventId).status !== 'OPEN') throw new Error('종료된 행사는 공유 키를 재발급할 수 없어요.');
    const access = accessOf(eventId);
    access.accessKey = newKey();
    return toAccess(access);
  },
};
