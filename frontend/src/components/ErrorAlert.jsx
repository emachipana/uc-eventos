import styled from '@emotion/styled';
import { Alert } from 'reactstrap';

const StyledAlert = styled(Alert)`
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.danger};
  color: ${({ theme }) => theme.colors.danger};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: 0.9375rem;
  font-weight: 500;
  margin-bottom: 1rem;
`;

export function ErrorAlert({ message, onDismiss, className }) {
  if (!message) {
    return null;
  }

  return (
    <StyledAlert
      color="danger"
      role="alert"
      toggle={onDismiss}
      className={className}
    >
      {message}
    </StyledAlert>
  );
}
