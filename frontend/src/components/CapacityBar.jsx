import styled from '@emotion/styled';
import { Progress } from 'reactstrap';

const BarWrapper = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
`;

const StyledProgress = styled(Progress, {
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})`
  height: 6px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background-color: ${({ theme }) => theme.colors.border};

  .progress-bar {
    background-color: ${({ theme, $isFull }) =>
      $isFull ? theme.colors.danger : theme.colors.primary};
    border-radius: ${({ theme }) => theme.radii.pill};
  }
`;

const CapacityLabel = styled.span`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export function CapacityBar({ occupied = 0, total = 0, label, className }) {
  const percentage =
    total > 0 ? Math.min(100, Math.max(0, Math.round((occupied / total) * 100))) : 0;
  const isFull = total > 0 && occupied >= total;

  return (
    <BarWrapper className={className}>
      <StyledProgress
        value={percentage}
        max={100}
        $isFull={isFull}
        aria-label={label || `${occupied} de ${total} cupos ocupados`}
      />
      {label ? <CapacityLabel>{label}</CapacityLabel> : null}
    </BarWrapper>
  );
}
