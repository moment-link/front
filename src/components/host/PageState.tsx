import React from 'react';
import styled from 'styled-components';
import { Button, EmptyState, Skeleton } from '../common';

const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Center = styled.div`
  display: flex;
  justify-content: center;
`;

/**
 * 화면 전체를 불러오는 동안 보여 주는 자리표시
 * @property count 자리표시 개수
 * @property height 한 칸 높이
 */
export const LoadingBlock: React.FC<{ count?: number; height?: string }> = ({
  count = 3,
  height = '84px',
}) => (
  <Stack aria-busy="true" aria-label="불러오는 중">
    {Array.from({ length: count }, (_, i) => (
      <Skeleton key={i} $height={height} $radius="12px" />
    ))}
  </Stack>
);

/**
 * 불러오기에 실패했을 때 안내와 "다시 시도" 버튼
 * @example <ErrorBlock message="행사를 불러오지 못했어요" onRetry={refetch} />
 */
export const ErrorBlock: React.FC<{ message: string; onRetry: () => void }> = ({ message, onRetry }) => (
  <div role="alert">
    <EmptyState message={message} iconName="WarningCircle" />
    <Center>
      <Button type="button" $variant="secondary" $size="medium" onClick={onRetry}>
        다시 시도
      </Button>
    </Center>
  </div>
);
