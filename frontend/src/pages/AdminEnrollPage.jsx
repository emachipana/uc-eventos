import { useEffect, useState } from 'react';
import styled from '@emotion/styled';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Button,
  Card,
  CardBody,
  Form,
  FormFeedback,
  FormGroup,
  Input,
  Label,
  Spinner,
} from 'reactstrap';
import { CapacityBar } from '../components/CapacityBar';
import { ErrorAlert } from '../components/ErrorAlert';
import { EventTypeChip } from '../components/EventTypeChip';
import { Loading } from '../components/Loading';
import { extractErrorMessage } from '../services/api';
import { eventosService } from '../services/eventosService';
import { inscripcionesService } from '../services/inscripcionesService';
import { participantesService } from '../services/participantesService';
import { formatLongDate } from '../utils/dateFormat';

const PageTitle = styled.h1`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.75rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin-bottom: 1.5rem;
`;

const LayoutGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(260px, 1fr);
  gap: 1.5rem;
  align-items: start;

  @media (max-width: 991px) {
    grid-template-columns: 1fr;
  }
`;

const StyledCardBody = styled(CardBody)`
  padding: 1.75rem;
`;

const FieldLabel = styled(Label)`
  font-size: 0.875rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin-bottom: 0.45rem;
`;

const ActionsRow = styled.div`
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 0.85rem;
  margin-top: 1.5rem;
`;

const EventPreviewBody = styled(CardBody)`
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
`;

const PreviewTitle = styled.h2`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.125rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin: 0;
`;

const PreviewMeta = styled.p`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.textMuted};
  margin: 0;
`;

const SpotsText = styled.p`
  font-size: 0.95rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin: 0;
`;

export function AdminEnrollPage() {
  const [searchParams] = useSearchParams();
  const initialEventId = searchParams.get('eventoId') || '';
  const navigate = useNavigate();

  const [participants, setParticipants] = useState([]);
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedEventId, setSelectedEventId] = useState(initialEventId);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    const loadOptions = async () => {
      setIsLoading(true);
      setLoadError('');
      try {
        const [participantsData, eventsData] = await Promise.all([
          participantesService.list(),
          eventosService.list(),
        ]);
        if (active) {
          setParticipants(participantsData);
          setEvents(eventsData);
        }
      } catch (err) {
        if (active) {
          setLoadError(
            extractErrorMessage(
              err,
              'No se pudieron cargar participantes y eventos.'
            )
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    loadOptions();

    return () => {
      active = false;
    };
  }, []);

  const selectedEvent = events.find(
    (ev) => String(ev.id) === String(selectedEventId)
  );

  const cancelPath = initialEventId
    ? `/admin/eventos/${initialEventId}`
    : '/admin/eventos';

  const validate = () => {
    const errors = {};
    if (!selectedUserId) {
      errors.usuarioId = 'Selecciona un participante';
    }
    if (!selectedEventId) {
      errors.eventoId = 'Selecciona un evento';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await inscripcionesService.enroll({
        usuarioId: Number(selectedUserId),
        eventoId: Number(selectedEventId),
      });
      navigate(`/admin/eventos/${selectedEventId}`, {
        replace: true,
        state: {
          successMessage: 'Participante inscrito correctamente en el evento.',
        },
      });
    } catch (err) {
      setServerError(
        extractErrorMessage(err, 'No se pudo realizar la inscripción.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <Loading message="Cargando participantes y eventos..." />;
  }

  if (loadError) {
    return (
      <section>
        <ErrorAlert message={loadError} />
        <Button outline tag={Link} to={cancelPath}>
          Volver
        </Button>
      </section>
    );
  }

  return (
    <section>
      <PageTitle>Inscribir participante en evento</PageTitle>

      <LayoutGrid>
        <Card>
          <StyledCardBody>
            <ErrorAlert
              message={serverError}
              onDismiss={() => setServerError('')}
            />

            <Form onSubmit={handleSubmit} noValidate>
              <FormGroup>
                <FieldLabel for="enroll-usuario">Participante</FieldLabel>
                <Input
                  id="enroll-usuario"
                  name="usuarioId"
                  type="select"
                  value={selectedUserId}
                  invalid={Boolean(fieldErrors.usuarioId)}
                  onChange={(e) => {
                    setSelectedUserId(e.target.value);
                    if (fieldErrors.usuarioId) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        usuarioId: undefined,
                      }));
                    }
                  }}
                >
                  <option value="">Selecciona un participante</option>
                  {participants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre} ({p.codigo}) - {p.correo}
                    </option>
                  ))}
                </Input>
                {fieldErrors.usuarioId ? (
                  <FormFeedback>{fieldErrors.usuarioId}</FormFeedback>
                ) : null}
              </FormGroup>

              <FormGroup>
                <FieldLabel for="enroll-evento">Evento</FieldLabel>
                <Input
                  id="enroll-evento"
                  name="eventoId"
                  type="select"
                  value={selectedEventId}
                  invalid={Boolean(fieldErrors.eventoId)}
                  onChange={(e) => {
                    setSelectedEventId(e.target.value);
                    if (fieldErrors.eventoId) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        eventoId: undefined,
                      }));
                    }
                  }}
                >
                  <option value="">Selecciona un evento</option>
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.nombre} ({ev.cuposDisponibles} disponibles)
                    </option>
                  ))}
                </Input>
                {fieldErrors.eventoId ? (
                  <FormFeedback>{fieldErrors.eventoId}</FormFeedback>
                ) : null}
              </FormGroup>

              <ActionsRow>
                <Button outline tag={Link} to={cancelPath}>
                  Cancelar
                </Button>
                <Button color="primary" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Spinner size="sm" aria-hidden="true" />
                      <span>Inscribiendo...</span>
                    </>
                  ) : (
                    'Inscribir'
                  )}
                </Button>
              </ActionsRow>
            </Form>
          </StyledCardBody>
        </Card>

        {selectedEvent ? (
          <Card>
            <EventPreviewBody>
              <div>
                <EventTypeChip type={selectedEvent.tipo} />
              </div>
              <PreviewTitle>{selectedEvent.nombre}</PreviewTitle>
              <PreviewMeta>
                {formatLongDate(selectedEvent.fecha)} - {selectedEvent.hora} ·{' '}
                {selectedEvent.lugar}
              </PreviewMeta>
              <SpotsText>
                {selectedEvent.cuposDisponibles} de {selectedEvent.cupos} cupos
                disponibles
              </SpotsText>
              <CapacityBar
                occupied={selectedEvent.inscritos}
                total={selectedEvent.cupos}
              />
            </EventPreviewBody>
          </Card>
        ) : null}
      </LayoutGrid>
    </section>
  );
}
