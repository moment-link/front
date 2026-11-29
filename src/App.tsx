import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { theme } from './styles/theme';
import { GlobalStyle } from './styles/GlobalStyle';

import { EventJoinPage } from './pages/participant/EventJoinPage';
import { EventAlbumPage } from './pages/participant/EventAlbumPage';
import { PhotoUploadPage } from './pages/participant/PhotoUploadPage';
import { MomentViewPage } from './pages/participant/MomentViewPage';
import { HostLoginPage } from './pages/host/HostLoginPage';

import { AuthProvider } from './components/host/AuthProvider';
import { RequireAuth } from './components/host/RequireAuth';
import { OAuthCallbackPage } from './pages/host/OAuthCallbackPage';
import { HostEventListPage } from './pages/host/HostEventListPage';
import { EventCreatePage } from './pages/host/EventCreatePage';
import { EventDetailPage } from './pages/host/EventDetailPage';
import { EventEditPage } from './pages/host/EventEditPage';
import { EventSharePage } from './pages/host/EventSharePage';
import { MediaReviewPage } from './pages/host/MediaReviewPage';
import { MediaDetailPage } from './pages/host/MediaDetailPage';

export const App: React.FC = () => {
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <Router>
        <Routes>
          {/* 기본 루트 진입 시 시연용 이벤트 입장 페이지로 리다이렉트 */}
          <Route path="/" element={<Navigate to="/event/fkYi8kQ8T53UzB7X7TLQKsUohTktW9gKSJxhrKHIm-E/join" replace />} />

          {/* P-01. 참가자 행사 입장 (QR/공유링크 진입 - accessKey 사용) */}
          <Route path="/event/:shareKey/join" element={<EventJoinPage />} />

          {/* P-02. 공유 앨범 메인 뷰 (eventId 기반 접근) */}
          <Route path="/event/:eventId/album" element={<EventAlbumPage />} />

          {/* P-05. Moment 카드 타임라인 뷰 (eventId 기반 접근) */}
          <Route path="/event/:eventId/moments" element={<MomentViewPage />} />

          {/* P-03 / P-04. 업로드 및 카메라 촬영 페이지 */}
          <Route path="/upload" element={<PhotoUploadPage />} />
          <Route path="/event/:eventId/upload" element={<PhotoUploadPage />} />

          {/* O-01. 주최자 로그인 */}
          <Route path="/host/login" element={<HostLoginPage />} />

          {/* 주최자 인증 영역: 이 안의 화면만 시작 시 로그인 복구(갱신)를 시도한다 */}
          <Route element={<AuthProvider />}>
            {/* 구글 로그인 후 돌아오는 화면 */}
            <Route path="/oauth/callback" element={<OAuthCallbackPage />} />

            {/* 로그인한 주최자만 접근 */}
            <Route element={<RequireAuth />}>
              {/* O-02. 내 행사 목록 */}
              <Route path="/host/events" element={<HostEventListPage />} />

              {/* O-03. 행사 생성 */}
              <Route path="/host/events/new" element={<EventCreatePage />} />

              {/* O-05. 행사 상세 */}
              <Route path="/host/events/:eventId" element={<EventDetailPage />} />

              {/* O-04. 행사 기본 정보 수정 */}
              <Route path="/host/events/:eventId/edit" element={<EventEditPage />} />

              {/* O-06. QR 공유 */}
              <Route path="/host/events/:eventId/share" element={<EventSharePage />} />

              {/* O-07. 사진 검토(갤러리) */}
              <Route path="/host/events/:eventId/media" element={<MediaReviewPage />} />

              {/* O-08. 미디어 상세 */}
              <Route path="/host/events/:eventId/media/:mediaId" element={<MediaDetailPage />} />
            </Route>
          </Route>
          
          {/* 와일드카드 처리 */}
          <Route path="*" element={<Navigate to="/event/fkYi8kQ8T53UzB7X7TLQKsUohTktW9gKSJxhrKHIm-E/join" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
};

export default App;
