import { useEffect, useState } from 'react';
import styled from '@emotion/styled';
import { Link, useLocation } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Input,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Spinner,
  Table,
} from 'reactstrap';
import { EmptyState } from '../components/EmptyState';
import { ErrorAlert } from '../components/ErrorAlert';
import { EventTypeChip } from '../components/EventTypeChip';
import { EventTypeFilterChips } from '../components/EventTypeFilterChips';
import { Loading } from '../components/Loading';
import { useDebounce } from '../hooks/useDebounce';
import { extractErrorMessage } from '../services/api';
import { eventosService } from '../services/eventosService';
import { formatShortDate } from '../utils/dateFormat';

const PageTitle = styled.h1`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.75rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin-bottom: 1.25rem;
`;

const Toolbar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

const FiltersGroup = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.85rem;
  flex: 1 1 auto;
`;

const SearchWrapper = styled.div`
  flex: 1 1 240px;
  max-width: 300px;
`;

const SearchInput = styled(Input)`
  background-color: ${({ theme }) => theme.colors.surface};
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

const EventNameCell = styled.td`
  font-weight: 600;
`;

const ActionsCell = styled.td`
  white-space: nowrap;
`;

const ActionsGroup = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
`;

const ActionButton = styled(Button)`
  height: 34px;
  padding: 0 0.75rem;
  font-size: 0.8125rem;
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

export function AdminEventsPage() {
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 400);

  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState(
    () => location.state?.successMessage || ''
  );

  const [eventToDelete, setEventToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    const loadEvents = async () => {
      setIsLoading(true);
      setError('');
      try {
        const data = await eventosService.list({
          search: debouncedSearch,
          tipo: selectedType,
        });
        if (active) {
          setEvents(data);
        }
      } catch (err) {
        if (active) {
          setError(
            extractErrorMessage(err, 'No se pudieron cargar los eventos.')
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    loadEvents();

    return () => {
      active = false;
    };
  }, [debouncedSearch, selectedType]);

  const handleConfirmDelete = async () => {
    if (!eventToDelete) return;
    setIsDeleting(true);
    setError('');
    setSuccessMessage('');

    try {
      await eventosService.remove(eventToDelete.id);
      setEvents((prev) => prev.filter((item) => item.id !== eventToDelete.id));
      setSuccessMessage(
        `El evento "${eventToDelete.nombre}" fue eliminado correctamente.`
      );
      setEventToDelete(null);
    } catch (err) {
      setError(extractErrorMessage(err, 'No se pudo eliminar el evento.'));
      setEventToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const hasFilters = Boolean(searchTerm.trim() || selectedType);

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedType('');
  };

  return (
    <section>
      <PageTitle>Eventos</PageTitle>

      <Toolbar>
        <FiltersGroup>
          <SearchWrapper>
            <SearchInput
              type="search"
              placeholder="Buscar evento por nombre"
              aria-label="Buscar evento por nombre"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchWrapper>

          <EventTypeFilterChips
            selectedType={selectedType}
            onChange={setSelectedType}
          />
        </FiltersGroup>

        <Button color="primary" tag={Link} to="/admin/eventos/nuevo">
          Registrar evento
        </Button>
      </Toolbar>

      {successMessage ? (
        <SuccessAlert
          color="success"
          role="status"
          toggle={() => setSuccessMessage('')}
        >
          {successMessage}
        </SuccessAlert>
      ) : null}

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {isLoading ? (
        <Loading message="Cargando eventos..." />
      ) : events.length === 0 ? (
        <EmptyState
          title="No hay eventos para mostrar"
          message={
            hasFilters
              ? 'No se encontraron eventos con los criterios de búsqueda actuales.'
              : 'Registra el primer evento universitario para comenzar.'
          }
          action={
            hasFilters ? (
              <Button outline type="button" onClick={handleClearFilters}>
                Limpiar filtros
              </Button>
            ) : (
              <Button color="primary" tag={Link} to="/admin/eventos/nuevo">
                Registrar evento
              </Button>
            )
          }
        />
      ) : (
        <TableCard>
          <StyledTable responsive hover>
            <thead>
              <tr>
                <th>Evento</th>
                <th>Fecha</th>
                <th>Lugar</th>
                <th>Tipo</th>
                <th>Inscritos</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id}>
                  <EventNameCell>{event.nombre}</EventNameCell>
                  <td>{formatShortDate(event.fecha)}</td>
                  <td>{event.lugar}</td>
                  <td>
                    <EventTypeChip type={event.tipo} />
                  </td>
                  <td>
                    {event.inscritos} / {event.cupos}
                  </td>
                  <ActionsCell>
                    <ActionsGroup>
                      <ActionButton
                        outline
                        size="sm"
                        tag={Link}
                        to={`/admin/eventos/${event.id}`}
                      >
                        Ver inscritos
                      </ActionButton>
                      <ActionButton
                        outline
                        size="sm"
                        tag={Link}
                        to={`/admin/eventos/${event.id}/editar`}
                      >
                        Editar
                      </ActionButton>
                      <ActionButton
                        outline
                        color="danger"
                        size="sm"
                        type="button"
                        onClick={() => setEventToDelete(event)}
                      >
                        Eliminar
                      </ActionButton>
                    </ActionsGroup>
                  </ActionsCell>
                </tr>
              ))}
            </tbody>
          </StyledTable>
        </TableCard>
      )}

      <Modal
        isOpen={Boolean(eventToDelete)}
        toggle={() => !isDeleting && setEventToDelete(null)}
        centered
      >
        <ModalHeader toggle={() => !isDeleting && setEventToDelete(null)}>
          Confirmar eliminación
        </ModalHeader>
        <ModalBody>
          ¿Estás seguro de que deseas eliminar el evento{' '}
          <strong>{eventToDelete?.nombre}</strong>? Esta acción no se puede
          deshacer.
        </ModalBody>
        <ModalFooter>
          <Button
            outline
            type="button"
            disabled={isDeleting}
            onClick={() => setEventToDelete(null)}
          >
            Cancelar
          </Button>
          <Button
            color="danger"
            type="button"
            disabled={isDeleting}
            onClick={handleConfirmDelete}
          >
            {isDeleting ? (
              <>
                <Spinner size="sm" aria-hidden="true" />
                <span>Eliminando...</span>
              </>
            ) : (
              'Confirmar eliminación'
            )}
          </Button>
        </ModalFooter>
      </Modal>
    </section>
  );
}
