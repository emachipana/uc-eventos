import { useEffect, useState } from 'react';
import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import { Button } from 'reactstrap';
import { EmptyState } from '../components/EmptyState';
import { ErrorAlert } from '../components/ErrorAlert';
import { EventCard } from '../components/EventCard';
import { EventsGrid } from '../components/EventsGrid';
import { Loading } from '../components/Loading';
import { extractErrorMessage } from '../services/api';
import { inscripcionesService } from '../services/inscripcionesService';

const PageHeader = styled.div`
  margin-bottom: 1.75rem;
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

export function MyEventsPage() {
  const [enrollments, setEnrollments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadMyEvents = async () => {
      setIsLoading(true);
      setError('');
      try {
        const data = await inscripcionesService.getMine();
        if (active) {
          setEnrollments(data);
        }
      } catch (err) {
        if (active) {
          setError(
            extractErrorMessage(err, 'No se pudieron cargar tus eventos.')
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    loadMyEvents();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section>
      <PageHeader>
        <PageTitle>Mis eventos</PageTitle>
        <PageSubtitle>Eventos en los que estás inscrito</PageSubtitle>
      </PageHeader>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {isLoading ? (
        <Loading message="Cargando mis eventos..." />
      ) : enrollments.length === 0 && !error ? (
        <EmptyState
          title="Aún no estás inscrito en ningún evento"
          message="Explora el catálogo para encontrar conferencias, talleres y seminarios disponibles."
          action={
            <Button color="primary" tag={Link} to="/eventos">
              Explorar eventos
            </Button>
          }
        />
      ) : (
        <EventsGrid>
          {enrollments.map((item) => (
            <EventCard
              key={item.inscripcionId || item.evento.id}
              event={item.evento}
              variant="enrolled"
            />
          ))}
        </EventsGrid>
      )}
    </section>
  );
}
