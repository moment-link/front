import React, { useRef, useState } from 'react';
import styled from 'styled-components';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import { Button, Icon, Modal, Toast, ToggleRow } from '../../components/common';
import { HostLayout } from '../../components/host/HostLayout';
import { ErrorBlock, LoadingBlock } from '../../components/host/PageState';
import { useEventAccess, useHostEvent } from '../../hooks/useHostEvent';
import { useToast } from '../../hooks/useToast';
import {
  disableEventAccess,
  enableEventAccess,
  rotateEventAccess,
} from '../../services/hostEventApi';
import { getErrorMessage } from '../../utils/apiError';
import { HOST_ROUTES } from '../../utils/hostRoutes';
import { typography } from '../../styles/typography';

const Notice = styled.p`
  ${typography.label}
  margin-bottom: 16px;
  padding: 12px 16px;
  border-radius: 8px;
  background-color: ${({ theme }) => theme.colors.accentTint};
  color: ${({ theme }) => theme.colors.accentText};
`;

const Card = styled.section`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
  padding: 24px 16px;
  border-radius: 12px;
  background-color: ${({ theme }) => theme.colors.surface};
`;

const EventName = styled.h2`
  ${typography.section}
  text-align: center;
  color: ${({ theme }) => theme.colors.text};
`;

/** QR은 흰 바탕이어야 잘 읽힌다. */
const QrBox = styled.div<{ $disabled: boolean }>`
  position: relative;
  padding: 12px;
  border-radius: 12px;
  background-color: #ffffff;
  line-height: 0;

  canvas {
    opacity: ${({ $disabled }) => ($disabled ? 0.15 : 1)};
  }
`;

const QrOverlay = styled.p`
  ${typography.label}
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  line-height: 1.4;
  text-align: center;
  color: #161826;
`;

const Link = styled.p`
  ${typography.caption}
  width: 100%;
  padding: 10px 12px;
  border-radius: 8px;
  background-color: ${({ theme }) => theme.colors.bg};
  color: ${({ theme }) => theme.colors.text2};
  word-break: break-all;
`;

const Actions = styled.div`
  display: flex;
  gap: 8px;
  width: 100%;

  & > button {
    flex: 1;
  }
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
`;

const Note = styled.p`
  ${typography.caption}
  padding: 0 4px;
  color: ${({ theme }) => theme.colors.text3};
`;

const ModalText = styled.p`
  ${typography.body}
  color: ${({ theme }) => theme.colors.text2};
`;

const ModalActions = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 20px;

  & > button {
    flex: 1;
  }
`;

interface ShareLocationState {
  created?: boolean;
}

/**
 * O-06. QR 공유 화면
 * - 참가자 링크(shareUrl)로 QR을 만들고, 링크 복사, QR 이미지 저장을 제공한다.
 * - 참가자 접근 허용 켜기/끄기, 공유 키 재발급(이전 QR과 링크 무효)
 */
export const EventSharePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const eventId = Number(useParams().eventId);
  const justCreated = Boolean((location.state as ShareLocationState | null)?.created);

  const eventQuery = useHostEvent(eventId);
  const accessQuery = useEventAccess(eventId);
  const event = eventQuery.data;
  const access = accessQuery.data;

  const { toast, showToast } = useToast();
  const qrRef = useRef<HTMLCanvasElement>(null);
  const [isToggling, setIsToggling] = useState(false);
  const [isRotateOpen, setIsRotateOpen] = useState(false);
  const [isRotating, setIsRotating] = useState(false);

  const isLoading = eventQuery.isLoading || accessQuery.isLoading;
  const loadError = eventQuery.error || accessQuery.error;
  const isActive = access?.status === 'ACTIVE';
  const isOpenEvent = event?.status === 'OPEN';
  const hasLink = Boolean(access?.shareUrl);

  const retryAll = () => {
    eventQuery.refetch();
    accessQuery.refetch();
  };

  const handleCopy = async () => {
    if (!access?.shareUrl) return;
    try {
      await navigator.clipboard.writeText(access.shareUrl);
      showToast('링크를 복사했어요.');
    } catch {
      showToast('복사하지 못했어요. 링크를 길게 눌러 복사해 주세요.', true);
    }
  };

  const handleDownload = () => {
    const canvas = qrRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `${event?.name ?? 'moment-link'}-QR.png`;
    a.click();
  };

  /** 접근 허용 토글 — 화면을 먼저 바꾸고, 실패하면 되돌린다. */
  const handleToggle = async (next: boolean) => {
    if (!access || isToggling) return;
    const prevStatus = access.status;
    setIsToggling(true);
    accessQuery.setData((prev) => (prev ? { ...prev, status: next ? 'ACTIVE' : 'DISABLED' } : prev));
    try {
      await (next ? enableEventAccess(eventId) : disableEventAccess(eventId));
      showToast(next ? '참가자가 다시 들어올 수 있어요.' : '참가자 접근을 막았어요.');
    } catch (e) {
      accessQuery.setData((prev) => (prev ? { ...prev, status: prevStatus } : prev));
      showToast(getErrorMessage(e, '설정을 바꾸지 못했어요.'), true);
    } finally {
      setIsToggling(false);
    }
  };

  const handleRotate = async () => {
    if (isRotating) return;
    setIsRotating(true);
    try {
      const next = await rotateEventAccess(eventId);
      accessQuery.setData(() => next);
      showToast('새 QR과 링크를 만들었어요.');
      setIsRotateOpen(false);
    } catch (e) {
      showToast(getErrorMessage(e, '재발급하지 못했어요.'), true);
    } finally {
      setIsRotating(false);
    }
  };

  return (
    <HostLayout title="QR 공유" onBack={() => navigate(HOST_ROUTES.eventDetail(eventId))}>
      {isLoading && <LoadingBlock count={2} height="200px" />}
      {!isLoading && loadError && <ErrorBlock message="공유 정보를 불러오지 못했어요" onRetry={retryAll} />}

      {!isLoading && !loadError && event && access && (
        <>
          {justCreated && <Notice role="status">행사를 만들었어요! 이 QR을 참가자에게 보여 주세요.</Notice>}

          <Card>
            <EventName>{event.name}</EventName>
            {hasLink ? (
              <>
                <QrBox $disabled={!isActive}>
                  <QRCodeCanvas ref={qrRef} value={access.shareUrl} size={200} marginSize={0} />
                  {!isActive && <QrOverlay>참가자 접근이 꺼져 있어요</QrOverlay>}
                </QrBox>
                <Link>{access.shareUrl}</Link>
                <Actions>
                  <Button type="button" $variant="secondary" $size="medium" onClick={handleCopy}>
                    <Icon icon="Copy" $size={18} aria-hidden="true" />
                    링크 복사
                  </Button>
                  <Button type="button" $variant="secondary" $size="medium" onClick={handleDownload}>
                    <Icon icon="DownloadSimple" $size={18} aria-hidden="true" />
                    QR 저장
                  </Button>
                </Actions>
              </>
            ) : (
              <Note>공유 링크가 아직 없어요. 아래에서 재발급해 주세요.</Note>
            )}
          </Card>

          <Section>
            <ToggleRow
              label="참가자 접근 허용"
              subText={isActive ? 'QR과 링크로 들어와 사진을 올릴 수 있어요' : '지금은 참가자가 들어올 수 없어요'}
              checked={isActive}
              onChange={handleToggle}
            />
            {!isOpenEvent && <Note>종료된 행사예요. 접근을 끄면 더 이상 사진이 올라오지 않아요.</Note>}
          </Section>

          <Section>
            <Button
              type="button"
              $variant="ghost"
              $size="medium"
              onClick={() => setIsRotateOpen(true)}
              disabled={!isOpenEvent}
            >
              <Icon icon="ArrowsClockwise" $size={18} $color="text2" aria-hidden="true" />
              공유 키 재발급
            </Button>
            <Note>
              {isOpenEvent
                ? '링크가 퍼져서 막고 싶을 때 써요. 이전 QR과 링크는 더 이상 쓸 수 없어요.'
                : '종료된 행사는 재발급할 수 없어요.'}
            </Note>
          </Section>
        </>
      )}

      <Modal isOpen={isRotateOpen} title="공유 키를 재발급할까요?" onClose={() => !isRotating && setIsRotateOpen(false)}>
        <ModalText>
          이전 QR과 링크는 더 이상 쓸 수 없어요. 이미 들어온 참가자는 그대로 이용할 수 있어요.
        </ModalText>
        <ModalActions>
          <Button type="button" $variant="secondary" $size="medium" onClick={() => setIsRotateOpen(false)} disabled={isRotating}>
            취소
          </Button>
          <Button type="button" $size="medium" onClick={handleRotate} disabled={isRotating}>
            {isRotating ? '만드는 중…' : '재발급'}
          </Button>
        </ModalActions>
      </Modal>

      {toast && <Toast message={toast.message} isError={toast.isError} />}
    </HostLayout>
  );
};
