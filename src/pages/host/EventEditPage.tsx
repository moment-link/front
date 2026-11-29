import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, EmptyState, Toast } from '../../components/common';
import { EventForm, type EventFormValues } from '../../components/host/EventForm';
import { HostLayout } from '../../components/host/HostLayout';
import { ErrorBlock, LoadingBlock } from '../../components/host/PageState';
import { useHostEvent } from '../../hooks/useHostEvent';
import { useToast } from '../../hooks/useToast';
import { updateHostEvent } from '../../services/hostEventApi';
import type { EventUpdateRequest, HostEventDetail } from '../../types/hostEvent';
import { getErrorMessage } from '../../utils/apiError';
import { fromDateTimeLocal, toDateTimeLocal } from '../../utils/dateInput';
import { HOST_ROUTES } from '../../utils/hostRoutes';

const FORM_ID = 'event-edit-form';

const toFormValues = (event: HostEventDetail): EventFormValues => ({
  name: event.name,
  startsAt: toDateTimeLocal(event.startsAt),
  endsAt: toDateTimeLocal(event.endsAt),
});

/**
 * O-04. 행사 기본 정보 수정 화면
 * - 열린 행사만 수정할 수 있고, 일정은 시작 전에만 바꿀 수 있다. (서버 규칙과 같게 화면에서도 막는다)
 * - 바뀐 값만 보낸다.
 */
export const EventEditPage: React.FC = () => {
  const navigate = useNavigate();
  const eventId = Number(useParams().eventId);
  const { data: event, isLoading, error, refetch } = useHostEvent(eventId);
  const [isSubmitting, setIsSubmitting] = useState(false);
  /** 화면을 연 시각 — "이미 시작했는지" 판단 기준 (렌더마다 시각이 바뀌지 않게 고정) */
  const [openedAt] = useState(() => Date.now());
  const { toast, showToast } = useToast();

  const goDetail = (message?: string) =>
    navigate(HOST_ROUTES.eventDetail(eventId), { replace: true, state: message ? { toast: message } : undefined });

  const handleSubmit = async (values: EventFormValues) => {
    if (!event || isSubmitting) return;
    const before = toFormValues(event);
    const body: EventUpdateRequest = {};
    if (values.name !== before.name) body.name = values.name;
    if (values.startsAt !== before.startsAt) body.startsAt = fromDateTimeLocal(values.startsAt) ?? undefined;
    if (values.endsAt !== before.endsAt) body.endsAt = fromDateTimeLocal(values.endsAt) ?? undefined;

    if (Object.keys(body).length === 0) {
      goDetail(); // 바뀐 게 없으면 요청 없이 돌아간다.
      return;
    }

    setIsSubmitting(true);
    try {
      await updateHostEvent(eventId, body);
      goDetail('행사 정보를 저장했어요.');
    } catch (e) {
      showToast(getErrorMessage(e, '저장하지 못했어요. 잠시 후 다시 시도해 주세요.'), true);
      setIsSubmitting(false);
    }
  };

  const isClosed = event?.status === 'CLOSED';
  const hasStarted = event ? new Date(event.startsAt).getTime() <= openedAt : false;

  return (
    <HostLayout
      title="행사 정보 수정"
      onClose={() => goDetail()}
      footer={
        event && !isClosed ? (
          <Button type="submit" form={FORM_ID} $size="large" disabled={isSubmitting}>
            {isSubmitting ? '저장하는 중…' : '저장'}
          </Button>
        ) : undefined
      }
    >
      {isLoading && <LoadingBlock count={3} height="64px" />}
      {!isLoading && error && <ErrorBlock message="행사 정보를 불러오지 못했어요" onRetry={refetch} />}
      {event && isClosed && <EmptyState message="종료된 행사는 수정할 수 없어요" iconName="LockSimple" />}
      {event && !isClosed && (
        <EventForm
          formId={FORM_ID}
          initialValues={toFormValues(event)}
          lockSchedule={hasStarted}
          onSubmit={handleSubmit}
        />
      )}
      {toast && <Toast message={toast.message} isError={toast.isError} />}
    </HostLayout>
  );
};
