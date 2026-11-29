import React, { useState } from 'react';
import styled from 'styled-components';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Button, EmptyState, Icon, IconButton, SegmentedTab, Skeleton, Toast } from '../../components/common';
import { HostLayout } from '../../components/host/HostLayout';
import { MediaTile } from '../../components/host/MediaTile';
import { ErrorBlock } from '../../components/host/PageState';
import { useHostMediaList } from '../../hooks/useHostMedia';
import { useToast } from '../../hooks/useToast';
import { changePublication } from '../../services/hostMediaApi';
import type { MediaSort, PublicationFilter, PublicationStatus } from '../../types/hostMedia';
import { runBulk } from '../../utils/bulk';
import { HOST_ROUTES } from '../../utils/hostRoutes';
import { typography } from '../../styles/typography';

const STATUS_TABS: { key: PublicationFilter; label: string }[] = [
  { key: 'PENDING_REVIEW', label: '승인 대기' },
  { key: 'APPROVED', label: '승인됨' },
  { key: 'REJECTED', label: '반려' },
  { key: 'ALL', label: '전체' },
];

const EMPTY_MESSAGE: Record<PublicationFilter, string> = {
  PENDING_REVIEW: '승인을 기다리는 사진이 없어요',
  APPROVED: '승인된 사진이 없어요',
  REJECTED: '반려한 사진이 없어요',
  HIDDEN: '숨긴 사진이 없어요',
  ALL: '아직 올라온 사진이 없어요',
};

const isFilter = (v: string | null): v is PublicationFilter =>
  v !== null && STATUS_TABS.some((t) => t.key === v);

const Toolbar = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const SortSelect = styled.select`
  ${typography.label}
  padding: 6px 8px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  background-color: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text2};
`;

const SelectionInfo = styled.span`
  ${typography.label}
  color: ${({ theme }) => theme.colors.text2};
`;

const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  list-style: none;
`;

const GridSkeleton = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
`;

const Center = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 0;
`;

const NoticeText = styled.p`
  ${typography.caption}
  color: ${({ theme }) => theme.colors.text3};
`;

/** Button은 너비 prop이 없어 감싸는 영역에서 전체 폭으로 늘린다 */
const MoreArea = styled.div`
  padding: 16px 0;

  & > button {
    width: 100%;
  }
`;

/**
 * O-07. 사진 검토(갤러리) 화면
 * - 상태 필터(승인 대기, 승인됨, 반려, 전체)와 정렬은 주소(?status=…&sort=…)에 저장한다.
 *   그래서 미디어 상세에 들어갔다가 돌아와도 보던 필터가 유지된다.
 * - "선택"을 누르면 여러 장을 골라 한 번에 승인하거나 반려한다. 일괄 API가 없어 건별 요청을 묶어 보내고,
 *   일부만 실패하면 실패한 사진은 선택된 채로 남겨 다시 시도할 수 있게 한다.
 */
export const MediaReviewPage: React.FC = () => {
  const navigate = useNavigate();
  const eventId = Number(useParams().eventId);
  const [searchParams, setSearchParams] = useSearchParams();
  const rawStatus = searchParams.get('status');
  const status: PublicationFilter = isFilter(rawStatus) ? rawStatus : 'PENDING_REVIEW';
  const sort: MediaSort = searchParams.get('sort') === 'OLDEST' ? 'OLDEST' : 'LATEST';

  const { items, isLoading, isLoadingMore, error, hasMore, loadMore, retry, refresh, mutate } =
    useHostMediaList(eventId, status, sort);

  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [isApplying, setIsApplying] = useState(false);
  const { toast, showToast } = useToast();

  const setParam = (key: 'status' | 'sort', value: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set(key, value);
        return next;
      },
      { replace: true },
    );
    setSelected(new Set()); // 다른 목록으로 바뀌면 선택을 비운다.
  };

  const exitSelecting = () => {
    setSelecting(false);
    setSelected(new Set());
  };

  const handleTileClick = (mediaId: number) => {
    if (!selecting) {
      navigate(HOST_ROUTES.mediaDetail(eventId, mediaId));
      return;
    }
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(mediaId)) next.delete(mediaId);
      else next.add(mediaId);
      return next;
    });
  };

  const allSelected = items.length > 0 && items.every((m) => selected.has(m.mediaId));
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(items.map((m) => m.mediaId)));

  const applyBulk = async (next: PublicationStatus) => {
    const ids = [...selected];
    if (ids.length === 0 || isApplying) return;
    setIsApplying(true);

    const result = await runBulk(ids, (id) => changePublication(eventId, id, next));
    const done = new Set(result.succeeded);

    // 보고 있는 필터에 더 이상 맞지 않으면 목록에서 빼고, 아니면 상태만 바꾼다.
    const leavesFilter = status !== 'ALL' && status !== next;
    mutate((prev) =>
      leavesFilter
        ? prev.filter((m) => !done.has(m.mediaId))
        : prev.map((m) => (done.has(m.mediaId) ? { ...m, publicationStatus: next } : m)),
    );

    const verb = next === 'APPROVED' ? '승인' : '반려';
    if (result.failed.length === 0) {
      showToast(`${result.succeeded.length}장을 ${verb}했어요.`);
      exitSelecting();
    } else {
      setSelected(new Set(result.failed)); // 실패한 것만 선택된 채로 남긴다.
      showToast(`${result.succeeded.length}장 ${verb}, ${result.failed.length}장은 실패했어요. 다시 시도해 주세요.`, true);
    }
    setIsApplying(false);
  };

  const showFirstError = !isLoading && error && items.length === 0;
  const showEmpty = !isLoading && !error && items.length === 0;
  const count = selected.size;

  return (
    <HostLayout
      title="사진 검토"
      onBack={() => navigate(HOST_ROUTES.eventDetail(eventId))}
      rightAction={
        <IconButton onClick={refresh} aria-label="새로고침">
          <Icon icon="ArrowClockwise" />
        </IconButton>
      }
      footer={
        selecting ? (
          <>
            <Button type="button" $variant="secondary" $size="large" disabled={count === 0 || isApplying} onClick={() => applyBulk('REJECTED')}>
              반려
            </Button>
            <Button type="button" $size="large" disabled={count === 0 || isApplying} onClick={() => applyBulk('APPROVED')}>
              {isApplying ? '처리 중…' : `승인${count > 0 ? ` ${count}장` : ''}`}
            </Button>
          </>
        ) : undefined
      }
    >
      <Toolbar>
        <SegmentedTab
          options={STATUS_TABS}
          activeKey={status}
          onChange={(key) => setParam('status', key)}
        />
        <Row>
          {selecting ? (
            <>
              <SelectionInfo>{count}장 선택</SelectionInfo>
              <Row>
                <Button type="button" $variant="ghost" $size="medium" onClick={toggleAll} disabled={items.length === 0}>
                  {allSelected ? '선택 해제' : '전체 선택'}
                </Button>
                <Button type="button" $variant="secondary" $size="medium" onClick={exitSelecting}>
                  취소
                </Button>
              </Row>
            </>
          ) : (
            <>
              <SortSelect aria-label="정렬" value={sort} onChange={(e) => setParam('sort', e.target.value)}>
                <option value="LATEST">최신순</option>
                <option value="OLDEST">오래된순</option>
              </SortSelect>
              <Button type="button" $variant="secondary" $size="medium" onClick={() => setSelecting(true)} disabled={items.length === 0}>
                선택
              </Button>
            </>
          )}
        </Row>
      </Toolbar>

      {isLoading && (
        <GridSkeleton aria-busy="true" aria-label="사진 불러오는 중">
          {Array.from({ length: 9 }, (_, i) => (
            <Skeleton key={i} $height="auto" $radius="8px" style={{ aspectRatio: '1 / 1' }} />
          ))}
        </GridSkeleton>
      )}

      {showFirstError && <ErrorBlock message="사진을 불러오지 못했어요" onRetry={retry} />}
      {showEmpty && <EmptyState message={EMPTY_MESSAGE[status]} iconName="Images" />}

      {items.length > 0 && (
        <Grid>
          {items.map((media) => (
            <li key={media.mediaId}>
              <MediaTile
                media={media}
                selecting={selecting}
                selected={selected.has(media.mediaId)}
                showStatus={status === 'ALL'}
                onClick={handleTileClick}
              />
            </li>
          ))}
        </Grid>
      )}

      {items.length > 0 && error && (
        <Center role="alert">
          <NoticeText>더 불러오지 못했어요.</NoticeText>
          <Button type="button" $variant="secondary" $size="medium" onClick={retry}>
            다시 시도
          </Button>
        </Center>
      )}

      {items.length > 0 && hasMore && !error && (
        <MoreArea>
          <Button type="button" $variant="secondary" $size="medium" onClick={loadMore} disabled={isLoadingMore}>
            {isLoadingMore ? '불러오는 중…' : '더 보기'}
          </Button>
        </MoreArea>
      )}

      {toast && <Toast message={toast.message} isError={toast.isError} />}
    </HostLayout>
  );
};
