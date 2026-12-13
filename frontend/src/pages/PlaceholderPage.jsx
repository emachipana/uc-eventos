import styled from '@emotion/styled';
import { Card, CardBody } from 'reactstrap';

const PlaceholderCard = styled(Card)`
  padding: 1.5rem;
`;

const Title = styled.h1`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.5rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin-bottom: 0.5rem;
`;

const Subtitle = styled.p`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.9375rem;
`;

export function PlaceholderPage({ title }) {
  return (
    <PlaceholderCard>
      <CardBody>
        <Title>{title}</Title>
        <Subtitle>Pantalla en construcción. Se implementará en el siguiente módulo.</Subtitle>
      </CardBody>
    </PlaceholderCard>
  );
}
