import { useEffect, useState } from 'react';
import styled from '@emotion/styled';
import { Button, Input } from 'reactstrap';
import { EmptyState } from '../components/EmptyState';
import { ErrorAlert } from '../components/ErrorAlert';
import { EventCard } from '../components/EventCard';
import { EventsGrid } from '../components/EventsGrid';
import { EventTypeFilterChips } from '../components/EventTypeFilterChips';
import { Loading } from '../components/Loading';
import { useDebounce } from '../hooks/useDebounce';
import { extractErrorMessage } from '../services/api';
import { eventosService } from '../services/eventosService';

const PageHeader = styled.div`
  margin-bottom: 1.5rem;
`;

const PageTitle = styled.h1`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.75rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin-bottom: 0.25rem;
`;

const PageSubtitle = styled.p`
  font-size: 0.95rem;
  color: ${({ theme }) => theme.colors.textMuted};
  margin: 0;
`;

const FiltersToolbar = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.85rem;
  margin-bottom: 1.75rem;
`;

const SearchWrapper = styled.div`
  flex: 1 1 280px;
  max-width: 340px;
`;

const SearchInput = styled(Input)`
  background-color: ${({ theme }) => theme.colors.surface};
`;

export function EventsCatalogPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 400);

  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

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

  const hasFilters = Boolean(searchTerm.trim() || selectedType);

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedType('');
  };

  return (
    <section>
      <PageHeader>
        <PageTitle>Eventos disponibles</PageTitle>
        <PageSubtitle>
          Elige un evento para ver el detalle e inscribirte.
        </PageSubtitle>
      </PageHeader>

      <FiltersToolbar>
        <SearchWrapper>
          <SearchInput
            type="search"
            placeholder="Buscar evento"
            aria-label="Buscar evento"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </SearchWrapper>

        <EventTypeFilterChips
          selectedType={selectedType}
          onChange={setSelectedType}
        />
      </FiltersToolbar>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {isLoading ? (
        <Loading message="Cargando eventos..." />
      ) : events.length === 0 ? (
        <EmptyState
          title="No se encontraron eventos"
          message={
            hasFilters
              ? 'No hay eventos que coincidan con tu búsqueda o filtro seleccionado.'
              : 'Aún no hay eventos disponibles registrados en la plataforma.'
          }
          action={
            hasFilters ? (
              <Button outline type="button" onClick={handleClearFilters}>
                Limpiar filtros
              </Button>
            ) : null
          }
        />
      ) : (
        <EventsGrid>
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </EventsGrid>
      )}
    </section>
  );
}
