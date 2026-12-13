import { ThemeProvider } from '@emotion/react';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { eventosService } from '../../services/eventosService';
import { theme } from '../../theme/theme';
import { AdminEventsPage } from '../AdminEventsPage';

jest.mock('../../config/env', () => ({
  ENV: { API_URL: 'http://localhost:5000/api' },
}));

jest.mock('../../services/eventosService', () => ({
  eventosService: {
    list: jest.fn(),
    getById: jest.fn(),
    remove: jest.fn(),
  },
}));

const SAMPLE_EVENTS = [
  {
    id: 1,
    nombre: 'IA en la educación',
    tipo: 'CONFERENCIA',
    fecha: '2026-03-14T00:00:00.000Z',
    hora: '10:00',
    lugar: 'Auditorio Central',
    cupos: 128,
    inscritos: 92,
    cuposDisponibles: 36,
  },
  {
    id: 2,
    nombre: 'Taller de React',
    tipo: 'TALLER',
    fecha: '2026-03-16T00:00:00.000Z',
    hora: '15:00',
    lugar: 'Laboratorio 3',
    cupos: 40,
    inscritos: 36,
    cuposDisponibles: 4,
  },
];

const renderAdminEvents = () =>
  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter>
        <AdminEventsPage />
      </MemoryRouter>
    </ThemeProvider>
  );

describe('AdminEventsPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renderiza la tabla de eventos con columnas, inscritos y enlaces de acción', async () => {
    eventosService.list.mockResolvedValue(SAMPLE_EVENTS);

    renderAdminEvents();

    expect(
      await screen.findByText('IA en la educación')
    ).toBeInTheDocument();
    expect(screen.getByText('Taller de React')).toBeInTheDocument();
    expect(screen.getByText('92 / 128')).toBeInTheDocument();
    expect(screen.getByText('36 / 40')).toBeInTheDocument();

    expect(
      screen.getByRole('link', { name: 'Registrar evento' })
    ).toHaveAttribute('href', '/admin/eventos/nuevo');

    const inscritosLinks = screen.getAllByRole('link', {
      name: 'Ver inscritos',
    });
    expect(inscritosLinks[0]).toHaveAttribute('href', '/admin/eventos/1');

    const editLinks = screen.getAllByRole('link', { name: 'Editar' });
    expect(editLinks[0]).toHaveAttribute('href', '/admin/eventos/1/editar');
  });

  it('busca eventos con debounce y filtra por tipo', async () => {
    jest.useFakeTimers();
    eventosService.list.mockResolvedValue(SAMPLE_EVENTS);

    renderAdminEvents();

    expect(
      await screen.findByText('IA en la educación')
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Buscar evento por nombre'), {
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

    await waitFor(() => {
      expect(eventosService.list).toHaveBeenCalledWith({
        search: 'React',
        tipo: 'TALLER',
      });
    });

    expect(await screen.findByText('Taller de React')).toBeInTheDocument();
  });

  it('abre modal de confirmación al eliminar y quita la fila tras confirmar', async () => {
    eventosService.list.mockResolvedValue(SAMPLE_EVENTS);
    eventosService.remove.mockResolvedValue({
      mensaje: 'Evento eliminado correctamente',
    });

    renderAdminEvents();

    expect(
      await screen.findByText('IA en la educación')
    ).toBeInTheDocument();

    const deleteButtons = screen.getAllByRole('button', { name: 'Eliminar' });
    fireEvent.click(deleteButtons[0]);

    expect(
      await screen.findByText('Confirmar eliminación', { selector: '.modal-title' })
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Confirmar eliminación' })
    );

    await waitFor(() => {
      expect(eventosService.remove).toHaveBeenCalledWith(1);
    });

    await waitFor(() => {
      expect(screen.queryByText('IA en la educación')).not.toBeInTheDocument();
    });

    expect(
      await screen.findByText(
        'El evento "IA en la educación" fue eliminado correctamente.'
      )
    ).toBeInTheDocument();
  });

  it('muestra estado vacío y error del backend correctamente', async () => {
    eventosService.list.mockRejectedValueOnce({
      response: { data: { error: 'Error al listar eventos' } },
    });

    renderAdminEvents();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Error al listar eventos'
    );
    expect(screen.getByText('No hay eventos para mostrar')).toBeInTheDocument();
  });
});
