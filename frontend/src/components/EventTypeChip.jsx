import styled from '@emotion/styled';
import { Badge } from 'reactstrap';

const EVENT_TYPE_CONFIG = {
  CONFERENCIA: { key: 'conferencia', label: 'Conferencia' },
  TALLER: { key: 'taller', label: 'Taller' },
  SEMINARIO: { key: 'seminario', label: 'Seminario' },
};

const StyledBadge = styled(Badge, {
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})`
  background-color: ${({ theme, $typeKey }) =>
    theme.colors.evento[$typeKey]?.bg || theme.colors.navySoft} !important;
  color: ${({ theme, $typeKey }) =>
    theme.colors.evento[$typeKey]?.text || theme.colors.textPrimary} !important;
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.35rem 0.75rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  display: inline-flex;
  align-items: center;
  letter-spacing: 0.01em;
`;

export function EventTypeChip({ type, className }) {
  const normalized = String(type || '').toUpperCase();
  const config = EVENT_TYPE_CONFIG[normalized] || {
    key: 'conferencia',
    label: type || 'Evento',
  };

  return (
    <StyledBadge pill $typeKey={config.key} className={className}>
      {config.label}
    </StyledBadge>
  );
}
