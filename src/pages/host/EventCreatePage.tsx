import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Toast } from '../../components/common';
import { EventForm, type EventFormValues } from '../../components/host/EventForm';
import { HostLayout } from '../../components/host/HostLayout';
import { useToast } from '../../hooks/useToast';
import { createHostEvent } from '../../services/hostEventApi';
import { getErrorMessage } from '../../utils/apiError';
import { fromDateTimeLocal, toDateTimeLocal } from '../../utils/dateInput';
import { HOST_ROUTES } from '../../utils/hostRoutes';

const FORM_ID = 'event-create-form';

/** 기본 일정: 다음 정시에 시작해서 3시간 */
const defaultValues = (): EventFormValues => {
  const start = new Date();
  start.setHours(start.getHours() + 1, 0, 0, 0);
  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
  return { name: '', startsAt: toDateTimeLocal(start.toISOString()), endsAt: toDateTimeLocal(end.toISOString()) };
};

/**
 * O-03. 행사 생성 화면
 * - 행사 이름과 일정만 받는다. (API가 받는 값: name, startsAt, endsAt)
 * - 만들면 공유 링크가 함께 발급되므로, 바로 QR 공유 화면으로 보낸다.
 */
export const EventCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const [initialValues] = useState(defaultValues);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast, showToast } = useToast();

  const handleSubmit = async (values: EventFormValues) => {
    if (isSubmitting) return; // 두 번 눌러 행사가 두 개 생기지 않게
    setIsSubmitting(true);
    try {
      const created = await createHostEvent({
        name: values.name,
        startsAt: fromDateTimeLocal(values.startsAt) ?? '',
        endsAt: fromDateTimeLocal(values.endsAt) ?? '',
      });
      // 뒤로 가기를 눌러도 생성 화면으로 돌아오지 않게 replace
      navigate(HOST_ROUTES.eventShare(created.id), { replace: true, state: { created: true } });
    } catch (e) {
      showToast(getErrorMessage(e, '행사를 만들지 못했어요. 잠시 후 다시 시도해 주세요.'), true);
      setIsSubmitting(false);
    }
  };

  return (
    <HostLayout
      title="새 행사"
      onClose={() => navigate(HOST_ROUTES.events)}
      footer={
        <Button type="submit" form={FORM_ID} $size="large" disabled={isSubmitting}>
          {isSubmitting ? '만드는 중…' : '행사 만들기'}
        </Button>
      }
    >
      <EventForm formId={FORM_ID} initialValues={initialValues} onSubmit={handleSubmit} />
      {toast && <Toast message={toast.message} isError={toast.isError} />}
    </HostLayout>
  );
};
