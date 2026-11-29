import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Badge, Button, Modal, Toast, ToggleRow } from '../../components/common';
import { HostLayout } from '../../components/host/HostLayout';
import { MenuRow } from '../../components/host/MenuRow';
import { ErrorBlock, LoadingBlock } from '../../components/host/PageState';
import { useHostEvent } from '../../hooks/useHostEvent';
import { useToast } from '../../hooks/useToast';
import { closeHostEvent, disableEventAccess } from '../../services/hostEventApi';
import { getErrorMessage } from '../../utils/apiError';
import { formatEventPeriod } from '../../utils/formatDate';
import { HOST_ROUTES } from '../../utils/hostRoutes';
import { typography } from '../../styles/typography';

const Summary = styled.section`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 24px;
  padding: 20px 16px;
  border-radius: 12px;
  background-color: ${({ theme }) => theme.colors.surface};
`;

const NameRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
`;

const Name = styled.h2`
  ${typography.page}
  color: ${({ theme }) => theme.colors.text};
  word-break: keep-all;
`;

const Period = styled.p`
  ${typography.body}
  color: ${({ theme }) => theme.colors.text2};
`;

const SectionTitle = styled.h3`
  ${typography.label}
  margin: 0 0 8px 4px;
  color: ${({ theme }) => theme.colors.text3};
`;

const Menu = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 24px;
`;

/** Button은 너비 prop이 없어 감싸는 영역에서 전체 폭으로 늘린다 */
const FullWidth = styled.div`
  & > button {
    width: 100%;
  }
`;

const ModalText = styled.p`
  ${typography.body}
  margin-bottom: 16px;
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

const ClosedNote = styled.p`
  ${typography.caption}
  padding: 0 4px;
  color: ${({ theme }) => theme.colors.text3};
`;

interface DetailLocationState {
  toast?: string;
}

/**
 * O-05. 행사 상세 화면
 * - 개요(이름, 상태, 일정)와 사진 검토, QR 공유, 정보 수정 메뉴
 * - 운영: 행사 종료. 종료해도 참가자 접근은 자동으로 막히지 않아서, 막을지 함께 고르게 한다.
 */
export const EventDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const eventId = Number(useParams().eventId);
  const { data: event, isLoading, error, refetch, setData } = useHostEvent(eventId);

  // 수정 화면 등에서 넘겨준 안내 문구 ("저장했어요")를 한 번 보여 준다.
  const { toast, showToast } = useToast((location.state as DetailLocationState | null)?.toast);
  useEffect(() => {
    // 새로고침했을 때 같은 안내가 또 뜨지 않게 기록을 지운다.
    if (location.state) navigate('.', { replace: true, state: null });
  }, [location.state, navigate]);

  const [isCloseOpen, setIsCloseOpen] = useState(false);
  const [blockAccess, setBlockAccess] = useState(true);
  const [isClosing, setIsClosing] = useState(false);

  const handleClose = async () => {
    if (isClosing) return;
    setIsClosing(true);
    try {
      await closeHostEvent(eventId);
      setData((prev) => (prev ? { ...prev, status: 'CLOSED' } : prev));
    } catch (e) {
      showToast(getErrorMessage(e, '행사를 종료하지 못했어요.'), true);
      setIsClosing(false);
      return;
    }

    if (blockAccess) {
      try {
        await disableEventAccess(eventId);
        showToast('행사를 종료하고 참가자 접근을 막았어요.');
      } catch {
        showToast('행사는 종료됐지만 참가자 접근을 막지 못했어요. QR 공유에서 다시 시도해 주세요.', true);
      }
    } else {
      showToast('행사를 종료했어요.');
    }
    setIsClosing(false);
    setIsCloseOpen(false);
  };

  const isOpen = event?.status === 'OPEN';

  return (
    <HostLayout title="행사 상세" onBack={() => navigate(HOST_ROUTES.events)}>
      {isLoading && <LoadingBlock count={4} height="72px" />}
      {!isLoading && error && <ErrorBlock message="행사를 불러오지 못했어요" onRetry={refetch} />}

      {event && (
        <>
          <Summary>
            <NameRow>
              <Name>{event.name}</Name>
              <Badge status={isOpen ? 'open' : 'closed'} label={isOpen ? '열림' : '종료'} />
            </NameRow>
            <Period>{formatEventPeriod(event.startsAt, event.endsAt)}</Period>
          </Summary>

          <SectionTitle>관리</SectionTitle>
          <Menu>
            <MenuRow
              icon="Images"
              title="사진 검토"
              description="참가자가 올린 사진을 승인하거나 반려해요"
              onClick={() => navigate(HOST_ROUTES.eventMedia(eventId))}
            />
            <MenuRow
              icon="QrCode"
              title="QR 공유"
              description="참가자 입장 QR과 링크, 접근 허용 설정"
              onClick={() => navigate(HOST_ROUTES.eventShare(eventId))}
            />
            <MenuRow
              icon="PencilSimple"
              title="기본 정보 수정"
              description={isOpen ? '행사 이름과 일정' : '종료된 행사는 수정할 수 없어요'}
              disabled={!isOpen}
              onClick={() => navigate(HOST_ROUTES.eventEdit(eventId))}
            />
          </Menu>

          <SectionTitle>운영</SectionTitle>
          {isOpen ? (
            <FullWidth>
              <Button type="button" $variant="secondary" $size="large" onClick={() => setIsCloseOpen(true)}>
                행사 종료
              </Button>
            </FullWidth>
          ) : (
            <ClosedNote>종료된 행사예요. 사진 검토는 계속할 수 있어요.</ClosedNote>
          )}
        </>
      )}

      <Modal isOpen={isCloseOpen} title="행사를 종료할까요?" onClose={() => !isClosing && setIsCloseOpen(false)}>
        <ModalText>종료하면 행사 정보를 수정할 수 없어요. 올라온 사진은 그대로 남아요.</ModalText>
        <ToggleRow
          label="참가자 접근도 막기"
          subText="QR과 링크로 더 이상 들어오거나 올릴 수 없어요"
          checked={blockAccess}
          onChange={setBlockAccess}
        />
        <ModalActions>
          <Button type="button" $variant="secondary" $size="medium" onClick={() => setIsCloseOpen(false)} disabled={isClosing}>
            취소
          </Button>
          <Button type="button" $size="medium" onClick={handleClose} disabled={isClosing}>
            {isClosing ? '종료하는 중…' : '종료'}
          </Button>
        </ModalActions>
      </Modal>

      {toast && <Toast message={toast.message} isError={toast.isError} />}
    </HostLayout>
  );
};
