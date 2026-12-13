import { useEffect, useState } from 'react';
import styled from '@emotion/styled';
import { Link, useParams } from 'react-router-dom';
import {
  Alert,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  Button,
  Card,
  CardBody,
  Spinner,
} from 'reactstrap';
import { CapacityBar } from '../components/CapacityBar';
import { ErrorAlert } from '../components/ErrorAlert';
import { EventTypeChip } from '../components/EventTypeChip';
import { Loading } from '../components/Loading';
import { extractErrorMessage } from '../services/api';
import { eventosService } from '../services/eventosService';
import { inscripcionesService } from '../services/inscripcionesService';
import { formatLongDate } from '../utils/dateFormat';

const TYPE_TO_THEME_KEY = {
  CONFERENCIA: 'conferencia',
  TALLER: 'taller',
  SEMINARIO: 'seminario',
};

const StyledBreadcrumb = styled(Breadcrumb)`
  margin-bottom: 1.25rem;

  .breadcrumb {
    background: transparent;
    padding: 0;
    margin: 0;
    font-size: 0.9rem;
  }

  a {
    color: ${({ theme }) => theme.colors.primary};
    font-weight: 500;
  }

  .breadcrumb-item.active {
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

const DetailGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr);
  gap: 2rem;
  align-items: start;

  @media (max-width: 991px) {
    grid-template-columns: 1fr;
  }
`;

const MainColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
`;

const HeroBanner = styled('div', {
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})`
  height: 220px;
  width: 100%;
  border-radius: ${({ theme }) => theme.radii.lg};
  background-color: ${({ theme, $typeKey }) =>
    theme.colors.evento[$typeKey]?.bg || theme.colors.navySoft};
`;

const BadgesRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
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

const EventTitle = styled.h1`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.875rem;
  font-weight: 700;
  line-height: 1.2;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin: 0;
`;

const EventDescription = styled.p`
  font-size: 1rem;
  line-height: 1.65;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0;
`;

const ProgramSection = styled.div`
  margin-top: 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const ProgramHeading = styled.h2`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.125rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin: 0;
`;

const ProgramItem = styled(Card)`
  padding: 0.85rem 1.15rem;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 1.25rem;
`;

const ProgramTime = styled.span`
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textPrimary};
  min-width: 52px;
`;

const ProgramTitle = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const SidebarCard = styled(Card)`
  position: sticky;
  top: 96px;
`;

const SidebarBody = styled(CardBody)`
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
`;

const MetaGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
`;

const MetaLabel = styled.span`
  font-size: 0.8125rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const MetaValue = styled.span`
  font-size: 0.95rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const EnrollButton = styled(Button)`
  width: 100%;
`;

const HelperText = styled.p`
  font-size: 0.8125rem;
  color: ${({ theme }) => theme.colors.textMuted};
  text-align: center;
  margin: 0;
`;

const SuccessAlert = styled(Alert)`
  background-color: ${({ theme }) => theme.colors.evento.taller.bg};
  border: 1px solid ${({ theme }) => theme.colors.success};
  color: ${({ theme }) => theme.colors.success};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: 0.9rem;
  font-weight: 600;
  margin-bottom: 0;
`;

export function EventDetailPage() {
  const { id } = useParams();

  const [event, setEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [isEnrolling, setIsEnrolling] = useState(false);
  const [enrollError, setEnrollError] = useState('');
  const [enrollSuccess, setEnrollSuccess] = useState('');

  useEffect(() => {
    let active = true;

    const loadEvent = async () => {
      setIsLoading(true);
      setLoadError('');
      setEnrollError('');
      setEnrollSuccess('');

      try {
        const data = await eventosService.getById(id);
        if (active) {
          setEvent(data);
        }
      } catch (err) {
        if (active) {
          setLoadError(
            extractErrorMessage(err, 'No se pudo cargar el detalle del evento.')
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    loadEvent();

    return () => {
      active = false;
    };
  }, [id]);

  const handleEnroll = async () => {
    if (!event) return;
    setEnrollError('');
    setEnrollSuccess('');
    setIsEnrolling(true);

    try {
      await inscripcionesService.enroll({ eventoId: event.id });
      setEvent((prev) =>
        prev
          ? {
              ...prev,
              inscrito: true,
              inscritos: Number(prev.inscritos ?? 0) + 1,
              cuposDisponibles: Math.max(0, Number(prev.cuposDisponibles ?? 0) - 1),
            }
          : prev
      );
      setEnrollSuccess('Te has inscrito correctamente en este evento.');
    } catch (err) {
      setEnrollError(
        extractErrorMessage(err, 'No se pudo completar la inscripción.')
      );
    } finally {
      setIsEnrolling(false);
    }
  };

  if (isLoading) {
    return <Loading message="Cargando detalle del evento..." />;
  }

  if (loadError || !event) {
    return (
      <section>
        <ErrorAlert message={loadError || 'Evento no encontrado.'} />
        <Button outline tag={Link} to="/eventos">
          Volver al catálogo
        </Button>
      </section>
    );
  }

  const typeKey =
    TYPE_TO_THEME_KEY[String(event.tipo || '').toUpperCase()] || 'conferencia';
  const hasCapacity = Number(event.cuposDisponibles ?? 0) > 0;
  const isAlreadyEnrolled = Boolean(event.inscrito);
  const isButtonDisabled = isAlreadyEnrolled || !hasCapacity || isEnrolling;

  const buttonLabel = isEnrolling
    ? 'Inscribiendo...'
    : isAlreadyEnrolled
    ? 'Ya estás inscrito'
    : !hasCapacity
    ? 'Sin cupos disponibles'
    : 'Inscribirme al evento';

  return (
    <section>
      <StyledBreadcrumb>
        <BreadcrumbItem>
          <Link to="/eventos">Eventos</Link>
        </BreadcrumbItem>
        <BreadcrumbItem active>{event.nombre}</BreadcrumbItem>
      </StyledBreadcrumb>

      <DetailGrid>
        <MainColumn>
          <HeroBanner $typeKey={typeKey} aria-hidden="true" />

          <BadgesRow>
            <EventTypeChip type={event.tipo} />
            {isAlreadyEnrolled ? (
              <EnrolledBadge pill>Inscrito</EnrolledBadge>
            ) : null}
          </BadgesRow>

          <EventTitle>{event.nombre}</EventTitle>

          <EventDescription>
            {event.descripcion ||
              'Este evento no cuenta con una descripción adicional.'}
          </EventDescription>

          {Array.isArray(event.programa) && event.programa.length > 0 ? (
            <ProgramSection>
              <ProgramHeading>Programa</ProgramHeading>
              {event.programa.map((item, idx) => (
                <ProgramItem key={`${item.hora}-${idx}`}>
                  <ProgramTime>{item.hora}</ProgramTime>
                  <ProgramTitle>{item.titulo}</ProgramTitle>
                </ProgramItem>
              ))}
            </ProgramSection>
          ) : null}
        </MainColumn>

        <SidebarCard>
          <SidebarBody>
            <MetaGroup>
              <MetaLabel>Fecha y hora</MetaLabel>
              <MetaValue>
                {formatLongDate(event.fecha)} - {event.hora}
              </MetaValue>
            </MetaGroup>

            <MetaGroup>
              <MetaLabel>Lugar</MetaLabel>
              <MetaValue>{event.lugar}</MetaValue>
            </MetaGroup>

            <MetaGroup>
              <MetaLabel>Cupos</MetaLabel>
              <MetaValue>
                {event.cuposDisponibles} de {event.cupos} disponibles
              </MetaValue>
              <CapacityBar occupied={event.inscritos} total={event.cupos} />
            </MetaGroup>

            {enrollSuccess ? (
              <SuccessAlert color="success" role="status">
                {enrollSuccess}
              </SuccessAlert>
            ) : null}

            <ErrorAlert
              message={enrollError}
              onDismiss={() => setEnrollError('')}
            />

            <EnrollButton
              color="primary"
              type="button"
              disabled={isButtonDisabled}
              onClick={handleEnroll}
            >
              {isEnrolling ? (
                <>
                  <Spinner size="sm" aria-hidden="true" />
                  <span>{buttonLabel}</span>
                </>
              ) : (
                buttonLabel
              )}
            </EnrollButton>

            <HelperText>
              {isAlreadyEnrolled
                ? 'Este evento ya aparece en "Mis eventos".'
                : 'Al inscribirte, el evento aparecerá en "Mis eventos"'}
            </HelperText>
          </SidebarBody>
        </SidebarCard>
      </DetailGrid>
    </section>
  );
}
