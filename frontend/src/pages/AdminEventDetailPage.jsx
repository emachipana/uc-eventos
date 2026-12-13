import { useEffect, useState } from 'react';
import styled from '@emotion/styled';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Breadcrumb,
  BreadcrumbItem,
  Button,
  Card,
  CardBody,
  Table,
} from 'reactstrap';
import { CapacityBar } from '../components/CapacityBar';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { EmptyState } from '../components/EmptyState';
import { ErrorAlert } from '../components/ErrorAlert';
import { EventTypeChip } from '../components/EventTypeChip';
import { Loading } from '../components/Loading';
import { extractErrorMessage } from '../services/api';
import { eventosService } from '../services/eventosService';
import { formatLongDate, formatShortDate } from '../utils/dateFormat';

const StyledBreadcrumb = styled(Breadcrumb)`
  margin-bottom: 1rem;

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

const HeaderRow = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

const TitleBlock = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.65rem;
`;

const PageTitle = styled.h1`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.875rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin: 0;
`;

const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.65rem;
`;

const SummaryCard = styled(Card)`
  margin-bottom: 2rem;
`;

const SummaryBody = styled(CardBody)`
  padding: 1.5rem 2rem;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.5rem;
  align-items: center;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    padding: 1.25rem;
  }
`;

const MetaBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
`;

const MetaLabel = styled.span`
  font-size: 0.8125rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const MetaValue = styled.span`
  font-size: 1rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1rem;
`;

const SectionTitle = styled.h2`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.375rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin: 0;
`;

const TableCard = styled(Card)`
  overflow: hidden;
`;

const StyledTable = styled(Table)`
  margin-bottom: 0;

  thead th {
    font-size: 0.85rem;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.textMuted};
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    background-color: ${({ theme }) => theme.colors.surface};
    padding: 1rem 1.25rem;
    white-space: nowrap;
  }

  tbody td {
    padding: 1rem 1.25rem;
    vertical-align: middle;
    border-color: ${({ theme }) => theme.colors.border};
    color: ${({ theme }) => theme.colors.textPrimary};
    font-size: 0.9375rem;
  }
`;

const NameCell = styled.td`
  font-weight: 600;
`;

const SuccessAlert = styled(Alert)`
  background-color: ${({ theme }) => theme.colors.evento.taller.bg};
  border: 1px solid ${({ theme }) => theme.colors.success};
  color: ${({ theme }) => theme.colors.success};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: 0.9375rem;
  font-weight: 500;
  margin-bottom: 1rem;
`;

export function AdminEventDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [enrolled, setEnrolled] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState(
    () => location.state?.successMessage || ''
  );

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      setIsLoading(true);
      setError('');
      try {
        const [eventData, enrolledData] = await Promise.all([
          eventosService.getById(id),
          eventosService.getEnrolled(id),
        ]);
        if (active) {
          setEvent(eventData);
          setEnrolled(enrolledData);
        }
      } catch (err) {
        if (active) {
          setError(
            extractErrorMessage(err, 'No se pudo cargar el detalle del evento.')
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    loadData();

    return () => {
      active = false;
    };
  }, [id]);

  const handleConfirmDelete = async () => {
    if (!event) return;
    setIsDeleting(true);
    setError('');
    try {
      await eventosService.remove(event.id);
      navigate('/admin/eventos', {
        replace: true,
        state: {
          successMessage: `El evento "${event.nombre}" fue eliminado correctamente.`,
        },
      });
    } catch (err) {
      setError(extractErrorMessage(err, 'No se pudo eliminar el evento.'));
      setIsDeleteOpen(false);
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return <Loading message="Cargando detalle del evento..." />;
  }

  if (!event) {
    return (
      <section>
        <ErrorAlert message={error || 'Evento no encontrado.'} />
        <Button outline tag={Link} to="/admin/eventos">
          Volver a eventos
        </Button>
      </section>
    );
  }

  return (
    <section>
      <StyledBreadcrumb>
        <BreadcrumbItem>
          <Link to="/admin/eventos">Eventos</Link>
        </BreadcrumbItem>
        <BreadcrumbItem active>{event.nombre}</BreadcrumbItem>
      </StyledBreadcrumb>

      {successMessage ? (
        <SuccessAlert
          color="success"
          toggle={() => setSuccessMessage('')}
        >
          {successMessage}
        </SuccessAlert>
      ) : null}

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      <HeaderRow>
        <TitleBlock>
          <EventTypeChip type={event.tipo} />
          <PageTitle>{event.nombre}</PageTitle>
        </TitleBlock>

        <HeaderActions>
          <Button outline tag={Link} to={`/admin/eventos/${event.id}/editar`}>
            Editar
          </Button>
          <Button
            outline
            color="danger"
            type="button"
            onClick={() => setIsDeleteOpen(true)}
          >
            Eliminar
          </Button>
        </HeaderActions>
      </HeaderRow>

      <SummaryCard>
        <SummaryBody>
          <MetaBlock>
            <MetaLabel>Fecha y hora</MetaLabel>
            <MetaValue>
              {formatLongDate(event.fecha)} - {event.hora}
            </MetaValue>
          </MetaBlock>

          <MetaBlock>
            <MetaLabel>Lugar</MetaLabel>
            <MetaValue>{event.lugar}</MetaValue>
          </MetaBlock>

          <MetaBlock>
            <MetaLabel>Cupos</MetaLabel>
            <MetaValue>
              {event.inscritos} de {event.cupos} ocupados
            </MetaValue>
            <CapacityBar occupied={event.inscritos} total={event.cupos} />
          </MetaBlock>
        </SummaryBody>
      </SummaryCard>

      <SectionHeader>
        <SectionTitle>Inscritos</SectionTitle>
        <Button
          color="primary"
          tag={Link}
          to={`/admin/inscribir?eventoId=${event.id}`}
        >
          Inscribir participante
        </Button>
      </SectionHeader>

      {enrolled.length === 0 ? (
        <EmptyState
          title="Aún no hay participantes inscritos"
          message="Inscribe participantes en este evento para verlos listados aquí."
          action={
            <Button
              color="primary"
              tag={Link}
              to={`/admin/inscribir?eventoId=${event.id}`}
            >
              Inscribir participante
            </Button>
          }
        />
      ) : (
        <TableCard>
          <StyledTable responsive hover>
            <thead>
              <tr>
                <th>Participante</th>
                <th>Código</th>
                <th>Correo institucional</th>
                <th>Fecha de inscripción</th>
              </tr>
            </thead>
            <tbody>
              {enrolled.map((item) => (
                <tr key={item.inscripcionId}>
                  <NameCell>{item.usuario.nombre}</NameCell>
                  <td>{item.usuario.codigo}</td>
                  <td>{item.usuario.correo}</td>
                  <td>{formatShortDate(item.fechaInscripcion)}</td>
                </tr>
              ))}
            </tbody>
          </StyledTable>
        </TableCard>
      )}

      <ConfirmDeleteModal
        isOpen={isDeleteOpen}
        eventName={event.nombre}
        isDeleting={isDeleting}
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
