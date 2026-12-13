import { ThemeProvider } from '@emotion/react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { eventosService } from '../../services/eventosService';
import { theme } from '../../theme/theme';
import { EventsCatalogPage } from '../EventsCatalogPage';

jest.mock('../../config/env', () => ({
  ENV: { API_URL: 'http://localhost:5000/api' },
}));

jest.mock('../../services/eventosService', () => ({
  eventosService: {
    list: jest.fn(),
    getById: jest.fn(),
  },
}));

const SAMPLE_EVENTS = [
  {
    id: 1,
    nombre: 'Inteligencia artificial en la educación superior',
    tipo: 'CONFERENCIA',
    fecha: '2026-03-14T00:00:00.000Z',
    hora: '10:00',
    lugar: 'Auditorio Central',
    cupos: 42,
    inscritos: 6,
    cuposDisponibles: 36,
    inscrito: true,
  },
  {
    id: 2,
    nombre: 'Taller de React para principiantes',
    tipo: 'TALLER',
    fecha: '2026-03-16T00:00:00.000Z',
    hora: '15:00',
    lugar: 'Aula 202',
    cupos: 20,
    inscritos: 16,
    cuposDisponibles: 4,
    inscrito: false,
  },
];

const renderCatalog = () =>
  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter>
        <EventsCatalogPage />
      </MemoryRouter>
    </ThemeProvider>
  );

describe('EventsCatalogPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renderiza el catálogo de eventos con tarjetas, chips y cupos disponibles', async () => {
    eventosService.list.mockResolvedValue(SAMPLE_EVENTS);

    renderCatalog();

    expect(
      await screen.findByText('Inteligencia artificial en la educación superior')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Taller de React para principiantes')
    ).toBeInTheDocument();
    expect(screen.getByText('Inscrito')).toBeInTheDocument();
    expect(screen.getByText('36 cupos disponibles')).toBeInTheDocument();
    expect(screen.getByText('4 cupos disponibles')).toBeInTheDocument();

    const detailLinks = screen.getAllByRole('link', { name: 'Ver detalle' });
    expect(detailLinks).toHaveLength(2);
    expect(detailLinks[0]).toHaveAttribute('href', '/eventos/1');
  });

  it('filtra por búsqueda con debounce y por tipo mediante los chips', async () => {
    jest.useFakeTimers();
    eventosService.list.mockResolvedValue(SAMPLE_EVENTS);

    renderCatalog();

    expect(
      await screen.findByText('Inteligencia artificial en la educación superior')
    ).toBeInTheDocument();

    expect(eventosService.list).toHaveBeenCalledWith({
      search: '',
      tipo: '',
    });

    fireEvent.change(screen.getByLabelText('Buscar evento'), {
      target: { value: 'React' },
    });

    await act(async () => {
      jest.advanceTimersByTime(400);
    });

    await waitFor(() => {
      expect(eventosService.list).toHaveBeenCalledWith({
        search: 'React',
        tipo: '',
      });
    });

    fireEvent.click(screen.getByRole('button', { name: 'Talleres' }));

    expect(
      await screen.findByText('Taller de React para principiantes')
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(eventosService.list).toHaveBeenCalledWith({
        search: 'React',
        tipo: 'TALLER',
      });
    });
  });

  it('muestra estado vacío cuando no hay eventos y permite limpiar filtros', async () => {
    eventosService.list.mockResolvedValue([]);

    renderCatalog();

    expect(
      await screen.findByText('No se encontraron eventos')
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Conferencias' }));

    const clearButton = await screen.findByRole('button', {
      name: 'Limpiar filtros',
    });
    fireEvent.click(clearButton);

    await waitFor(() => {
      expect(eventosService.list).toHaveBeenLastCalledWith({
        search: '',
        tipo: '',
      });
    });
  });

  it('muestra alerta de error si falla la carga del catálogo', async () => {
    eventosService.list.mockRejectedValue({
      response: { data: { error: 'Error al obtener eventos' } },
    });

    renderCatalog();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Error al obtener eventos'
    );
  });
});
