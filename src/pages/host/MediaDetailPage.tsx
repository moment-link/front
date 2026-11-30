import React, { useState } from 'react';
import styled from 'styled-components';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Badge, Button, Icon, Toast } from '../../components/common';
import { HostLayout } from '../../components/host/HostLayout';
import { ErrorBlock, LoadingBlock } from '../../components/host/PageState';
import { useHostMediaDetail } from '../../hooks/useHostMedia';
import { useToast } from '../../hooks/useToast';
import { changePublication } from '../../services/hostMediaApi';
import type { PublicationStatus } from '../../types/hostMedia';
import { getErrorMessage } from '../../utils/apiError';
import { formatDateTime } from '../../utils/formatDate';
import { formatFileSize } from '../../utils/formatFile';
import { HOST_ROUTES } from '../../utils/hostRoutes';
import { PUBLICATION_BADGE, PUBLICATION_LABEL } from '../../utils/mediaStatus';
import { typography } from '../../styles/typography';

const Viewer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 240px;
  margin: -16px -16px 16px;
  background-color: #000000;

  img,
  video {
    display: block;
    width: 100%;
    max-height: 60dvh;
    object-fit: contain;
  }
`;

const ViewerMessage = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 32px 16px;
  text-align: center;
  ${typography.caption}
  color: ${({ theme }) => theme.colors.text3};
`;

const Info = styled.dl`
  display: grid;
  grid-template-columns: 88px 1fr;
  row-gap: 12px;
  padding: 16px;
  border-radius: 12px;
  background-color: ${({ theme }) => theme.colors.surface};

  dt {
    ${typography.label}
    color: ${({ theme }) => theme.colors.text3};
  }

  dd {
    ${typography.body}
    color: ${({ theme }) => theme.colors.text};
    word-break: break-all;
  }
`;

/**
 * O-08. 미디어 상세 화면
 * - 원본 사진과 영상 보기 (열람 주소는 유효기간이 있어, 못 불러오면 새 주소를 다시 받는다)
 * - 승인, 반려 (현재 상태 버튼은 비활성)
 */
export const MediaDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const eventId = Number(params.eventId);
  const mediaId = Number(params.mediaId);

  const { data: media, isLoading, error, refetch, setData } = useHostMediaDetail(eventId, mediaId);
  const [viewError, setViewError] = useState(false);
  const [isChanging, setIsChanging] = useState(false);
  const { toast, showToast } = useToast();

  // 갤러리에서 들어왔으면 뒤로 가기(보던 필터 유지), 주소로 바로 들어왔으면 갤러리로
  const goBack = () => {
    if (location.key !== 'default') navigate(-1);
    else navigate(HOST_ROUTES.eventMedia(eventId));
  };

  const reloadMedia = () => {
    setViewError(false);
    refetch();
  };

  const change = async (next: PublicationStatus) => {
    if (!media || isChanging) return;
    setIsChanging(true);
    try {
      await changePublication(eventId, mediaId, next);
      setData((prev) => (prev ? { ...prev, publicationStatus: next } : prev));
      showToast(next === 'APPROVED' ? '승인했어요. 참가자 앨범에 보여요.' : '반려했어요.');
    } catch (e) {
      showToast(getErrorMessage(e, '상태를 바꾸지 못했어요.'), true);
    } finally {
      setIsChanging(false);
    }
  };

  const status = media?.publicationStatus;

  return (
    <HostLayout
      title="사진 상세"
      onBack={goBack}
      footer={
        media ? (
          <>
            <Button type="button" $variant="secondary" $size="large" disabled={isChanging || status === 'REJECTED'} onClick={() => change('REJECTED')}>
              반려
            </Button>
            <Button type="button" $size="large" disabled={isChanging || status === 'APPROVED'} onClick={() => change('APPROVED')}>
              승인
            </Button>
          </>
        ) : undefined
      }
    >
      {isLoading && <LoadingBlock count={2} height="200px" />}
      {!isLoading && error && <ErrorBlock message="사진을 불러오지 못했어요" onRetry={refetch} />}

      {media && (
        <>
          <Viewer>
            {viewError || !media.mediaUrl ? (
              <ViewerMessage>
                <Icon icon="ImageBroken" $size={40} $color="text3" aria-hidden="true" />
                {media.mediaUrl ? '원본을 불러오지 못했어요.' : '원본 미리보기가 없어요.'}
                <Button type="button" $variant="secondary" $size="medium" onClick={reloadMedia}>
                  다시 불러오기
                </Button>
              </ViewerMessage>
            ) : media.mediaType === 'VIDEO' ? (
              <video
                src={media.mediaUrl}
                poster={media.thumbnailUrl ?? undefined}
                controls
                playsInline
                onError={() => setViewError(true)}
              />
            ) : (
              <img src={media.mediaUrl} alt={`${media.uploaderDisplayName}님이 올린 사진`} onError={() => setViewError(true)} />
            )}
          </Viewer>

          <Info>
            <dt>상태</dt>
            <dd>
              <Badge status={PUBLICATION_BADGE[media.publicationStatus]} label={PUBLICATION_LABEL[media.publicationStatus]} />
            </dd>
            <dt>올린 사람</dt>
            <dd>{media.uploaderDisplayName || '-'}</dd>
            <dt>촬영</dt>
            <dd>{formatDateTime(media.capturedAt)}</dd>
            <dt>업로드</dt>
            <dd>{formatDateTime(media.uploadedAt)}</dd>
            <dt>파일</dt>
            <dd>
              {media.fileName} ({formatFileSize(media.sizeBytes)})
            </dd>
          </Info>
        </>
      )}

      {toast && <Toast message={toast.message} isError={toast.isError} />}
    </HostLayout>
  );
};
