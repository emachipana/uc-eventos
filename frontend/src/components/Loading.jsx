import styled from '@emotion/styled';
import { Spinner } from 'reactstrap';

const LoadingWrapper = styled('div', {
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: ${({ $centered }) => ($centered ? '3rem 1rem' : '1rem')};
  width: 100%;
`;

const StyledSpinner = styled(Spinner)`
  color: ${({ theme }) => theme.colors.primary};
`;

const LoadingText = styled.span`
  font-size: 0.9375rem;
  color: ${({ theme }) => theme.colors.textMuted};
  font-weight: 500;
`;

export function Loading({ message = 'Cargando...', centered = true, className }) {
  return (
    <LoadingWrapper $centered={centered} aria-live="polite" className={className}>
      <StyledSpinner />
      <LoadingText>{message}</LoadingText>
    </LoadingWrapper>
  );
}
