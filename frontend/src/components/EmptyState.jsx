import styled from '@emotion/styled';
import { Card, CardBody } from 'reactstrap';

const EmptyCard = styled(Card)`
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
`;

const EmptyBody = styled(CardBody)`
  padding: 2.5rem 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 0.65rem;
`;

const EmptyIcon = styled.div`
  color: ${({ theme }) => theme.colors.navyMuted};
  font-size: 2rem;
  line-height: 1;
`;

const EmptyTitle = styled.h3`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.125rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin: 0;
`;

const EmptyMessage = styled.p`
  font-size: 0.9375rem;
  color: ${({ theme }) => theme.colors.textMuted};
  max-width: 28rem;
  margin: 0;
`;

export function EmptyState({
  title = 'Sin resultados',
  message = 'No hay elementos para mostrar.',
  icon,
  action,
  className,
}) {
  return (
    <EmptyCard className={className}>
      <EmptyBody>
        {icon ? <EmptyIcon aria-hidden="true">{icon}</EmptyIcon> : null}
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyMessage>{message}</EmptyMessage>
        {action || null}
      </EmptyBody>
    </EmptyCard>
  );
}
