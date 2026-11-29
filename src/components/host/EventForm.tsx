import React, { useState } from 'react';
import styled from 'styled-components';
import { TextField } from '../common';
import { typography } from '../../styles/typography';

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const FieldError = styled.p`
  ${typography.caption}
  color: ${({ theme }) => theme.feedback.errorMessage};
`;

const Hint = styled.p`
  ${typography.caption}
  color: ${({ theme }) => theme.colors.text3};
`;

/** 행사 이름 최대 길이 */
const NAME_MAX = 50;

/**
 * 폼 값 — 일정은 <input type="datetime-local"> 값 그대로 ("2026-11-20T18:00")
 * 서버로 보낼 때는 utils/dateInput.ts의 fromDateTimeLocal로 바꾼다.
 */
export interface EventFormValues {
  name: string;
  startsAt: string;
  endsAt: string;
}

type FormErrors = Partial<Record<keyof EventFormValues, string>>;

/**
 * EventForm 컴포넌트 Props 인터페이스
 * @property formId 하단 고정 버튼과 연결할 form id (<Button type="submit" form={formId}>)
 * @property initialValues 처음 값 (생성: 기본 일정, 수정: 기존 값)
 * @property lockSchedule true면 일정 칸을 잠근다 (이미 시작한 행사)
 * @property onSubmit 검사를 통과한 값 (이름은 앞뒤 공백 제거)
 */
export interface EventFormProps {
  formId: string;
  initialValues: EventFormValues;
  lockSchedule?: boolean;
  onSubmit: (values: EventFormValues) => void;
}

const validate = (values: EventFormValues, lockSchedule: boolean): FormErrors => {
  const errors: FormErrors = {};
  const name = values.name.trim();
  if (!name) errors.name = '행사 이름을 입력해 주세요.';
  else if (name.length > NAME_MAX) errors.name = `${NAME_MAX}자 이내로 입력해 주세요.`;

  if (!lockSchedule) {
    if (!values.startsAt) errors.startsAt = '시작 일시를 선택해 주세요.';
    if (!values.endsAt) errors.endsAt = '종료 일시를 선택해 주세요.';
    else if (values.startsAt && values.endsAt <= values.startsAt) {
      errors.endsAt = '종료 일시는 시작 일시보다 뒤여야 해요.';
    }
  }
  return errors;
};

/**
 * 행사 생성과 수정 공용 입력 폼
 * - 팀 TextField의 label은 입력칸과 연결되어 있지 않아, 화면 읽기용 aria-label을 같이 넘긴다. (행사 이름, 시작 일시, 종료 일시)
 * - 제출 버튼은 화면 하단 고정 영역에 두고 formId로 연결한다.
 * @example
 * <EventForm formId="event-form" initialValues={values} onSubmit={handleSubmit} />
 * <Button type="submit" form="event-form">행사 만들기</Button>
 */
export const EventForm: React.FC<EventFormProps> = ({
  formId,
  initialValues,
  lockSchedule = false,
  onSubmit,
}) => {
  const [values, setValues] = useState<EventFormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});

  const change = (key: keyof EventFormValues) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((prev) => ({ ...prev, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined })); // 고치기 시작하면 그 칸의 오류는 지운다.
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validate(values, lockSchedule);
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;
    onSubmit({ ...values, name: values.name.trim() });
  };

  return (
    <Form id={formId} onSubmit={handleSubmit} noValidate>
      <Field>
        <TextField
          label="행사 이름"
          aria-label="행사 이름"
          placeholder="예) 2026 졸업 축하 파티"
          value={values.name}
          onChange={change('name')}
          maxLength={NAME_MAX}
          aria-invalid={Boolean(errors.name)}
        />
        {errors.name && <FieldError role="alert">{errors.name}</FieldError>}
      </Field>

      <Field>
        <TextField
          label="시작 일시"
          aria-label="시작 일시"
          type="datetime-local"
          value={values.startsAt}
          onChange={change('startsAt')}
          disabled={lockSchedule}
          aria-invalid={Boolean(errors.startsAt)}
        />
        {errors.startsAt && <FieldError role="alert">{errors.startsAt}</FieldError>}
      </Field>

      <Field>
        <TextField
          label="종료 일시"
          aria-label="종료 일시"
          type="datetime-local"
          value={values.endsAt}
          onChange={change('endsAt')}
          disabled={lockSchedule}
          aria-invalid={Boolean(errors.endsAt)}
        />
        {errors.endsAt && <FieldError role="alert">{errors.endsAt}</FieldError>}
        {lockSchedule && <Hint>행사가 시작된 뒤에는 일정을 바꿀 수 없어요.</Hint>}
      </Field>
    </Form>
  );
};
