// src/hooks/useApiQuery.ts
// 값 하나를 불러오는 훅 (행사 상세, 공유 정보, 미디어 상세 등)
// 반환 모양은 TanStack Query의 useQuery와 비슷하게 맞춰 두었다.

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * @property data 불러온 값 (아직 없으면 null)
 * @property isLoading 처음 불러오는 중
 * @property error 오류 (없으면 null)
 * @property refetch 다시 불러오기
 * @property setData 서버에 보낸 변경을 화면에 바로 반영 (예: 수정 후 응답으로 교체)
 */
export interface QueryResult<T> {
  data: T | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
  setData: (updater: (prev: T | null) => T | null) => void;
}

const toError = (e: unknown): Error => (e instanceof Error ? e : new Error('요청에 실패했어요.'));

/**
 * @param fetcher 값을 가져오는 함수. useCallback으로 감싸서 넘겨야 매 렌더 다시 요청하지 않는다.
 * @example
 * const fetcher = useCallback(() => fetchHostEvent(eventId), [eventId]);
 * const { data, isLoading } = useApiQuery(fetcher);
 */
export const useApiQuery = <T>(fetcher: () => Promise<T>): QueryResult<T> => {
  const [data, setDataState] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const generationRef = useRef(0);

  // fetcher가 바뀐 그 렌더에서 이전 값을 비운다. (다른 행사의 값이 잠깐 보이지 않게)
  const [loadedFetcher, setLoadedFetcher] = useState(() => fetcher);
  if (loadedFetcher !== fetcher) {
    setLoadedFetcher(() => fetcher);
    setDataState(null);
    setError(null);
    setIsLoading(true);
  }

  useEffect(() => {
    const generation = ++generationRef.current;
    const load = async () => {
      try {
        const value = await fetcher();
        if (generation !== generationRef.current) return;
        setDataState(value);
      } catch (e) {
        if (generation !== generationRef.current) return;
        setError(toError(e));
      } finally {
        if (generation === generationRef.current) setIsLoading(false);
      }
    };
    void load();
    return () => {
      generationRef.current += 1;
    };
  }, [fetcher, reloadToken]);

  const refetch = useCallback(() => {
    setError(null);
    setIsLoading(true);
    setReloadToken((t) => t + 1);
  }, []);

  const setData = useCallback((updater: (prev: T | null) => T | null) => {
    setDataState(updater);
  }, []);

  return { data, isLoading, error, refetch, setData };
};
