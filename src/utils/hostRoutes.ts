// src/utils/hostRoutes.ts
// 주최자 화면 경로를 한곳에 모아 오타와 중복을 막는다.

type Id = number | string;

export const HOST_ROUTES = {
  login: '/host/login',
  oauthCallback: '/oauth/callback',
  events: '/host/events',
  eventCreate: '/host/events/new',
  eventDetail: (eventId: Id): string => `/host/events/${eventId}`,
  eventEdit: (eventId: Id): string => `/host/events/${eventId}/edit`,
  eventShare: (eventId: Id): string => `/host/events/${eventId}/share`,
  eventMedia: (eventId: Id): string => `/host/events/${eventId}/media`,
  mediaDetail: (eventId: Id, mediaId: Id): string => `/host/events/${eventId}/media/${mediaId}`,
} as const;
