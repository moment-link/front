// src/hooks/useToast.ts
// 팀 Toast 컴포넌트를 잠깐 띄웠다가 자동으로 닫는 훅

import { useCallback, useEffect, useRef, useState } from 'react';

export interface ToastState {
  message: string;
  isError: boolean;
}

/**
 * @param initialMessage 화면에 들어오자마자 보여 줄 문구 (이전 화면에서 넘겨받은 "저장했어요" 등)
 * @param duration 표시 시간(ms)
 * @example
 * const { toast, showToast } = useToast();
 * showToast('승인했어요.');
 * {toast && <Toast message={toast.message} isError={toast.isError} />}
 */
export const useToast = (initialMessage?: string, duration = 2500) => {
  const [toast, setToast] = useState<ToastState | null>(
    initialMessage ? { message: initialMessage, isError: false } : null,
  );
  const timerRef = useRef<number | undefined>(undefined);

  const showToast = useCallback(
    (message: string, isError = false) => {
      window.clearTimeout(timerRef.current);
      setToast({ message, isError });
      timerRef.current = window.setTimeout(() => setToast(null), duration);
    },
    [duration],
  );

  // 처음 받은 문구도 시간이 지나면 닫는다. 화면이 사라지면 타이머를 정리한다.
  useEffect(() => {
    if (initialMessage) timerRef.current = window.setTimeout(() => setToast(null), duration);
    return () => window.clearTimeout(timerRef.current);
    // 처음 한 번만 실행한다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { toast, showToast };
};
