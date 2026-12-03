# Moment Link Frontend

행사 사진·영상 수집 및 클라우드 통합 관리 서비스 **Moment Link**의 프론트엔드 저장소입니다.

참가자는 별도의 앱 설치나 회원가입 없이 QR 코드로 접속하여 사진과 영상을 촬영·업로드할 수 있으며, 주최자는 수집된 미디어를 실시간으로 검토·승인하고 공유 앨범과 실시간 포토월을 운영할 수 있습니다.

## Domains & Service URLs

- **Frontend Domain (Vercel)**: `https://momentlink.org`
- **Backend API Domain**: `https://api.momentlink.org`

## Tech Stack

| Category | Technology |
| --- | --- |
| Framework | React 19 |
| Build Tool | Vite (`@vitejs/plugin-basic-ssl` 포함) |
| Language | TypeScript |
| Routing | React Router v7 |
| Styling | styled-components |
| HTTP Client | Axios |
| Deployment | Vercel (SPA Rewrite 및 SSL 적용) |
| Package Manager | npm |
| Linter | ESLint |

## Features

### 1학기 구현 완료 범위 (Current Release)

#### Participant (참가자)
- **무설치 QR 입장 및 세션 격리**: QR 코드 및 공유 링크(`shareKey`) 기반 접속, HttpOnly 세션 쿠키(`participant_token`) 발급 및 새 행사 입장 시 이전 행사 세션·닉네임 캐시 자동 초기화
- **닉네임 설정 및 실시간 변경**: 입장 시 닉네임 직접 입력(2~20자) 또는 랜덤 닉네임 자동 배정, 공유 앨범 헤더 내 닉네임 변경 모달(`GET`/`PATCH /me`) 지원
- **인앱 카메라 및 기본 카메라 전환(Two-Track)**: `getUserMedia` 기반 3×3 격자 인앱 뷰파인더(사진 촬영·동영상 녹화 통합), 화면 이탈 시 카메라·마이크 하드웨어 점유 즉시 해제, 지연 터치 보호 가드 및 스마트폰 기본 카메라 전환 지원
- **S3 Direct Upload 파이프라인**: Presigned URL 발급 → S3 직전송(SHA-256 무결성 검증 및 실시간 진행률 표시) → 업로드 완료 검증, 대기열 썸네일 미리보기·개별 삭제 모달 제공
- **공유 앨범 및 실시간 포토월**: 승인된 사진 3열 그리드 조회(최신순/인기순 정렬), 페이지 리로드 없는 수동 새로고침 버튼 및 무한 루프 터치 스와이프 실시간 포토월 연동
- **사진 상세 뷰어 및 반응·저장**: 원본 이미지 조회, 1인 1반응 4종 이모지(❤️, 😂, 🔥, 👏) 토글·취소, 주최자 허용 시 Blob 변환 기반 원본 사진 다운로드 및 초상권·EXIF 법적 고지 모달 안내

#### Host (주최자)
- **Google OAuth 인증**: Google 계정 소셜 로그인, OAuth 콜백 처리 및 메모리 기반 Access Token + Refresh 쿠키 갱신(`AuthProvider`, `RequireAuth`)
- **행사 생성 및 관리**: 내 행사 목록 조회(상태 필터: 전체/열림/종료, 정렬 및 페이지네이션), 새 행사 생성, 행사 정보 수정(시작 후 일정 잠금, 종료 후 수정 불가) 및 행사 종료(참가자 접근 동시 차단 옵션 제공)
- **QR 코드 및 공유 링크 관리**: 행사별 QR 코드 렌더링, 공유 링크 복사, QR 이미지 다운로드, 참가자 접근 허용/차단 토글 및 공유 키 재발급(`rotate`)
- **미디어 검토 및 일괄 승인/반려**: 상태별 탭(승인 대기/승인됨/반려/전체) 필터링, 다중 선택 일괄 공개 승인·반려 처리 및 미디어 상세 원본 조회

### 2학기 고도화 예정 범위 (Roadmap)

- **브랜딩 및 UI/UX 고도화**: 공식 서비스 로고 적용 및 전반적인 UI/UX 개선
- **Moment 카드 (세션별·태그별 앨범 묶음)**: 주최자의 세션(시간 구간·장소) 또는 수동 태그 생성·관리 및 참가자용 읽기 전용 타임라인 카드 뷰(`MomentViewPage`) 연동
- **행사장 스크린용 실시간 포토월 전용 뷰**: TV·프로젝터 송출용 전체화면 자동 슬라이드쇼 및 노출 기준(주최자 선정 / 참가자 인기 반응) 옵션 제공
- **행사 아카이브 페이지 (`EventArchivePage`)**: 행사 종료 후 기존 QR 링크를 결과 아카이브 페이지로 전환하여 요약 통계, 인기 사진, 전체 다운로드 제공
- **사진 검색·다중 필터 및 Photo Map**: 시간·세션·장소·태그·업로더별 검색 필터링 및 시간대별 사진 클러스터링 지도 뷰
- **운영 편의 기능 확장**: 주최자 갤러리 무한 스크롤·실시간 신규 업로드 배너 및 Google Drive 연동

## Camera & Mobile Technical Specs

- **지원 OS 및 타겟 브라우저**
  - **Android**: Google Chrome
  - **iOS**: Apple Safari
- **카메라 제어 및 미디어 녹화 API**
  - **인앱 뷰파인더**: `navigator.mediaDevices.getUserMedia` (FHD 스틸 캡처) 및 `MediaRecorder` (실시간 동영상 녹화)
  - **네이티브 카메라 연동**: `<input type="file" capture="environment" />` 기반 스마트폰 순정 카메라 즉시 전환 지원
- **로컬 모바일 테스트 환경**: `@vitejs/plugin-basic-ssl`을 통해 로컬 네트워크(`https://192.168.x.x:5173`)에서도 모바일 브라우저 카메라 권한 활성화 지원
- **Fallback 처리**: 카메라 미지원 환경 또는 권한 거절 시 기기 기본 카메라/파일 선택(앨범) 화면으로 자동 전환

## Project Structure

```text
src/
├── assets/                 # 이미지, 아이콘 등 정적 자원
├── components/             # UI 컴포넌트
│   ├── common/             # 주최자·참가자 공통 UI 컴포넌트 (AppBar, Button, Modal, Icon 등)
│   ├── host/               # 주최자 전용 컴포넌트 (AuthProvider, EventCard, EventForm, HostLayout, MediaTile, RequireAuth 등)
│   └── participant/        # 참가자 전용 컴포넌트 (CameraView, PhotoCard, PhotoDetailModal, PhotoWallPreview, UploadQueueList 등)
├── contexts/               # React Context (authContext.ts)
├── hooks/                  # Custom Hooks (useCamera, useS3Upload, useParticipantSession, useAuth, useHostEvents, useHostMedia, usePagedList 등)
├── pages/                  # 라우터 페이지
│   ├── host/               # 주최자 화면 (HostLoginPage, OAuthCallbackPage, HostEventListPage, EventCreatePage, EventDetailPage, EventEditPage, EventSharePage, MediaReviewPage, MediaDetailPage)
│   └── participant/        # 참가자 화면 (EventJoinPage, EventAlbumPage, PhotoUploadPage, MomentViewPage, EventArchivePage)
├── services/               # API 통신 모듈 및 Mock 데이터
│   ├── mock/               # 로컬 오프라인 테스트용 Mock 데이터 (hostEvents.mock.ts, hostMedia.mock.ts)
│   └── ...                 # api.ts, authApi.ts, config.ts, hostClient.ts, hostEventApi.ts, hostMediaApi.ts, participantApi.ts, tokenStore.ts, uploadApi.ts
├── styles/                 # 전역 스타일 및 테마 (theme.ts, typography.ts, placeholder.ts, GlobalStyle.ts)
├── types/                  # TypeScript 타입 정의 (auth.ts, common.ts, hostEvent.ts, hostMedia.ts, participant.ts, upload.ts, album.ts)
├── utils/                  # 유틸리티 함수 (apiError.ts, bulk.ts, dateInput.ts, fileValidation.ts, formatDate.ts, formatFile.ts, hostRoutes.ts, mediaStatus.ts)
├── App.tsx                 # 최상위 애플리케이션 컴포넌트 및 라우터 설정
└── main.tsx                # 애플리케이션 진입점
```

## Getting Started

### 1. Clone

```bash
git clone [https://github.com/moment-link/front.git](https://github.com/moment-link/front.git)
cd front
```

### 2. Install

```bash
npm install
```

### 3. Environment Setup

- **로컬 개발 환경 (`.env.development` / `.env.development.local`)**: Git 추적 파일인 `.env.development` 대신 개인 로컬 전용 `.env.development.local`에서 실서버(`false`) 및 목업(`true`) 모드를 전환하여 테스트할 수 있습니다. (Vite Proxy를 통해 `/api` 요청이 `https://api.momentlink.org`로 전달됩니다.)

```env
VITE_USE_MOCK=false
VITE_API_BASE_URL=
```

- **운영 배포 환경 (`.env.production` & `vercel.json`)**: Vercel 프로덕션 빌드 시 백엔드 실서버를 직접 호출하며, `vercel.json`의 rewrite 규칙을 통해 SPA 하위 경로 직접 접속 및 새로고침을 지원합니다.

```env
VITE_USE_MOCK=false
VITE_API_BASE_URL=[https://api.momentlink.org](https://api.momentlink.org)
```

### 4. Run

```bash
npm run dev
```

브라우저 또는 동일 와이파이에 연결된 스마트폰에서 아래 HTTPS 주소로 접속합니다.

```text
Local:   https://localhost:5173
Network: [https://192.168.](https://192.168.)x.x:5173
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | HTTPS 로컬 및 네트워크 개발 서버 실행 |
| `npm run build` | TypeScript 검사 및 프로덕션 빌드 |
| `npm run lint` | ESLint 코드 검사 |
| `npm run preview` | 빌드 결과 미리보기 |

## Branch Strategy

```text
main                         # 운영 배포 안정 버전
develop                      # 개발 통합 브랜치
feature/participant-*        # 참가자 기능 개발
feature/host-*               # 주최자 기능 개발
fix/*                        # 버그 수정
chore/*                      # 배포·빌드 설정 및 UI 정리
```

### Branch Examples

```text
feature/participant-album-feed
feature/participant-camera-upload
fix/participant-camera-and-album-sync
chore/deploy-vercel
chore/hide-moment-card-ui
```

## Commit Convention

| Type | Description | Example |
| --- | --- | --- |
| `feat` | 새로운 기능 추가 | `feat(participant): 인앱 카메라 및 업로드 미리보기 UX 고도화` |
| `fix` | 버그 수정 | `fix(upload): S3 업로드 중복 요청 예외 처리` |
| `style` | UI 스타일 및 레이아웃 수정 (코드 로직 변경 없음) | `style(album): 참가자 공유 앨범 3열 Grid 레이아웃 수정` |
| `refactor` | 코드 구조 개선 (기능 변경 없음) | `refactor(api): 참가자 API 모듈 participantApi로 통합` |
| `docs` | 문서 수정 | `docs: README 및 개발 컨벤션 업데이트` |
| `chore` | 빌드 설정, 패키지, 폴더 구조 등 기타 작업 | `chore(participant): 1학기 시연 범위 외 Moment 카드 UI 숨김 처리` |

## Code & Development Rules

- **Naming Convention**
  - **Component / Page**: `PascalCase` (예: `CameraView.tsx`, `EventJoinPage.tsx`)
  - **Custom Hooks**: `camelCase` + `use` 접두사 (예: `useCamera.ts`, `useS3Upload.ts`)
  - **Utilities / Services**: `camelCase` (예: `fileValidation.ts`, `participantApi.ts`)
- **TypeScript**: 모든 API 응답, 컴포넌트 Props, 세션 데이터는 `src/types/` 내 인터페이스 명시 필수

## Team Scope

| Area | Scope |
| --- | --- |
| Participant Frontend | QR 입장·세션 발급·캐시 격리, 닉네임 동기화·변경, 인앱/기본 카메라·S3 업로드, 공유 앨범(수동 새로고침·포토월), 리액션, 사진 저장 *(2학기: Moment 카드, 아카이브 페이지)* |
| Host Frontend | Google OAuth 로그인, 행사 생성·수정·상세·종료, QR 공유·접근 제어, 사진 일괄 승인/반려·상세 *(2학기: Moment 카드 관리, 실시간 포토월 송출, Google Drive 연동)* |
