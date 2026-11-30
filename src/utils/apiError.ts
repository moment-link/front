// src/utils/apiError.ts
// 서버 오류를 화면에 보여 줄 문장으로 바꾼다.

import axios from 'axios';

/**
 * 서버가 준 안내 문구(message)가 있으면 그것을, 없으면 기본 문구를 돌려준다.
 * @example showError(getErrorMessage(e, '행사를 만들지 못했어요.'))
 */
export const getErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    const message = (error.response?.data as { message?: unknown } | undefined)?.message;
    return typeof message === 'string' && message ? message : fallback;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};
