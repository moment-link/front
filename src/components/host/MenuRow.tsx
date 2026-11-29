import React from 'react';
import styled from 'styled-components';
import { Icon, type IconProps } from '../common';
import { typography } from '../../styles/typography';

const Row = styled.button`
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 16px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  background-color: ${({ theme }) => theme.colors.surface};
  text-align: left;
  cursor: pointer;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

const Texts = styled.span`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
`;

const Title = styled.span`
  ${typography.section}
  color: ${({ theme }) => theme.colors.text};
`;

const Description = styled.span`
  ${typography.caption}
  color: ${({ theme }) => theme.colors.text3};
`;

/**
 * MenuRow 컴포넌트 Props 인터페이스
 * @property icon 왼쪽 아이콘 (Phosphor 이름)
 * @property title 메뉴 이름
 * @property description 아래 설명 (선택)
 */
export interface MenuRowProps {
  icon: IconProps['icon'];
  title: string;
  description?: string;
  disabled?: boolean;
  onClick: () => void;
}

/**
 * 행사 상세의 메뉴 한 줄 (아이콘, 이름, 설명, 오른쪽 화살표)
 * @example <MenuRow icon="QrCode" title="QR 공유" onClick={() => navigate(...)} />
 */
export const MenuRow: React.FC<MenuRowProps> = ({ icon, title, description, disabled, onClick }) => (
  <Row type="button" onClick={onClick} disabled={disabled}>
    <Icon icon={icon} $size={22} $color="accent" aria-hidden="true" />
    <Texts>
      <Title>{title}</Title>
      {description && <Description>{description}</Description>}
    </Texts>
    <Icon icon="CaretRight" $size={18} $color="text3" aria-hidden="true" />
  </Row>
);
