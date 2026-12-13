import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, CardBody } from 'reactstrap';
import { formatShortDate } from '../utils/dateFormat';
import { CapacityBar } from './CapacityBar';
import { EventTypeChip } from './EventTypeChip';

const TYPE_TO_THEME_KEY = {
  CONFERENCIA: 'conferencia',
  TALLER: 'taller',
  SEMINARIO: 'seminario',
};

const StyledCard = styled(Card)`
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 100%;
  transition: transform 0.15s ease, box-shadow 0.15s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 24px rgba(20, 40, 75, 0.06);
  }
`;

const CardBanner = styled('div', {
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})`
  height: 112px;
  width: 100%;
  background-color: ${({ theme, $typeKey }) =>
    theme.colors.evento[$typeKey]?.bg || theme.colors.navySoft};
`;

const StyledCardBody = styled(CardBody)`
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 0.75rem;
`;

const BadgesRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
`;

const EnrolledBadge = styled(Badge)`
  background-color: ${({ theme }) => theme.colors.evento.taller.bg} !important;
  color: ${({ theme }) => theme.colors.success} !important;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.35rem 0.75rem;
  border-radius: ${({ theme }) => theme.radii.pill};
`;

const EventTitle = styled.h2`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.125rem;
  font-weight: 700;
  line-height: 1.3;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin: 0;
`;

const EventMeta = styled.p`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.textMuted};
  margin: 0;
`;

const FooterSection = styled.div`
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
`;

const DetailButton = styled(Button)`
  width: 100%;
  height: 40px;
  font-size: 0.9375rem;
  border-color: ${({ theme }) => theme.colors.borderInput};
  color: ${({ theme }) => theme.colors.textPrimary};
  background-color: ${({ theme }) => theme.colors.surface};

  &:hover {
    background-color: ${({ theme }) => theme.colors.background};
    border-color: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.primary};
  }
`;

export function EventCard({ event, variant = 'catalog' }) {
  const typeKey =
    TYPE_TO_THEME_KEY[String(event.tipo || '').toUpperCase()] || 'conferencia';

  const isEnrolled = variant === 'enrolled' || Boolean(event.inscrito);
  const cuposDisponibles = Number(event.cuposDisponibles ?? 0);
  const cuposLabel =
    cuposDisponibles === 0
      ? 'Sin cupos disponibles'
      : cuposDisponibles === 1
      ? '1 cupo disponible'
      : `${cuposDisponibles} cupos disponibles`;

  return (
    <StyledCard>
      <CardBanner $typeKey={typeKey} aria-hidden="true" />
      <StyledCardBody>
        <BadgesRow>
          <EventTypeChip type={event.tipo} />
          {isEnrolled ? <EnrolledBadge pill>Inscrito</EnrolledBadge> : null}
        </BadgesRow>

        <EventTitle>{event.nombre}</EventTitle>

        <EventMeta>
          {formatShortDate(event.fecha)} - {event.hora} - {event.lugar}
        </EventMeta>

        <FooterSection>
          <CapacityBar
            occupied={event.inscritos}
            total={event.cupos}
            label={cuposLabel}
          />
          <DetailButton outline tag={Link} to={`/eventos/${event.id}`}>
            Ver detalle
          </DetailButton>
        </FooterSection>
      </StyledCardBody>
    </StyledCard>
  );
}
