import React from 'react';
import styled from 'styled-components';
import { Icon, ImageWrapper } from '../common';
import type { HostMediaItem } from '../../types/hostMedia';
import { PUBLICATION_LABEL } from '../../utils/mediaStatus';
import { typography } from '../../styles/typography';

const Tile = styled.button<{ $selected: boolean }>`
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  padding: 0;
  border: 2px solid ${({ theme, $selected }) => ($selected ? theme.colors.accentLine : 'transparent')};
  border-radius: 8px;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.surface};
  cursor: pointer;
`;

const Placeholder = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
`;

/** 영상 표시 (오른쪽 위) */
const VideoMark = styled.span`
  position: absolute;
  top: 6px;
  right: 6px;
  display: inline-flex;
  padding: 4px;
  border-radius: 999px;
  background-color: rgba(0, 0, 0, 0.55);
`;

/** 선택 체크 (왼쪽 위) */
const Check = styled.span<{ $on: boolean }>`
  position: absolute;
  top: 6px;
  left: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: 2px solid ${({ theme }) => theme.colors.text};
  border-radius: 999px;
  background-color: ${({ theme, $on }) => ($on ? theme.colors.accentLine : 'rgba(0, 0, 0, 0.35)')};
`;

/** 상태 표시 (왼쪽 아래, "전체" 필터에서만) */
const StatusTag = styled.span`
  ${typography.micro}
  position: absolute;
  left: 6px;
  bottom: 6px;
  padding: 2px 6px;
  border-radius: 4px;
  background-color: rgba(0, 0, 0, 0.6);
  color: ${({ theme }) => theme.colors.text};
`;

/**
 * MediaTile 컴포넌트 Props 인터페이스
 * @property selecting 선택 모드 여부 (체크 표시)
 * @property selected 선택됐는지
 * @property showStatus 상태 표시를 할지 ("전체" 필터일 때)
 */
export interface MediaTileProps {
  media: HostMediaItem;
  selecting: boolean;
  selected: boolean;
  showStatus: boolean;
  onClick: (mediaId: number) => void;
}

/**
 * 사진 검토 그리드의 한 칸 (썸네일, 영상 표시, 선택 체크)
 * @example <MediaTile media={m} selecting={false} selected={false} showStatus onClick={open} />
 */
export const MediaTile: React.FC<MediaTileProps> = ({ media, selecting, selected, showStatus, onClick }) => {
  const kind = media.mediaType === 'VIDEO' ? '영상' : '사진';
  return (
    <Tile
      type="button"
      $selected={selected}
      onClick={() => onClick(media.mediaId)}
      aria-pressed={selecting ? selected : undefined}
      aria-label={`${media.uploaderDisplayName}님의 ${kind}, ${PUBLICATION_LABEL[media.publicationStatus]}`}
    >
      <ImageWrapper>
        {media.thumbnailUrl ? (
          <img src={media.thumbnailUrl} alt="" loading="lazy" />
        ) : (
          <Placeholder>
            <Icon icon="ImageBroken" $size={22} $color="text3" aria-hidden="true" />
          </Placeholder>
        )}
      </ImageWrapper>
      {media.mediaType === 'VIDEO' && (
        <VideoMark>
          <Icon icon="Play" $size={12} weight="fill" aria-hidden="true" />
        </VideoMark>
      )}
      {showStatus && <StatusTag>{PUBLICATION_LABEL[media.publicationStatus]}</StatusTag>}
      {selecting && (
        <Check $on={selected} aria-hidden="true">
          {selected && <Icon icon="Check" $size={13} weight="bold" />}
        </Check>
      )}
    </Tile>
  );
};
