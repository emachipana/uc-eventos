import { ThemeProvider } from '@emotion/react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { eventosService } from '../../services/eventosService';
import { inscripcionesService } from '../../services/inscripcionesService';
import { theme } from '../../theme/theme';
import { EventDetailPage } from '../EventDetailPage';

jest.mock('../../config/env', () => ({
  ENV: { API_URL: 'http://localhost:5000/api' },
}));

jest.mock('../../services/eventosService', () => ({
  eventosService: {
    list: jest.fn(),
    getById: jest.fn(),
  },
}));

jest.mock('../../services/inscripcionesService', () => ({
  inscripcionesService: {
    enroll: jest.fn(),
  },
}));

const BASE_EVENT = {
  id: 1,
  nombre: 'Inteligencia artificial en la educación superior',
  tipo: 'CONFERENCIA',
  fecha: '2026-03-14T00:00:00.000Z',
  hora: '10:00',
  lugar: 'Auditorio Central',
  cupos: 42,
  inscritos: 6,
  cuposDisponibles: 36,
  inscrito: false,
  descripcion: 'Una jornada para explorar el impacto de la IA en la educación.',
};

const renderDetail = (eventId = '1') =>
  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter initialEntries={[`/eventos/${eventId}`]}>
        <Routes>
          <Route path="/eventos/:id" element={<EventDetailPage />} />
          <Route path="/eventos" element={<h1>Catálogo</h1>} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>
  );

describe('EventDetailPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('muestra el detalle del evento y permite inscribirse actualizando el estado sin recargar', async () => {
    eventosService.getById.mockResolvedValue({ ...BASE_EVENT });
    inscripcionesService.enroll.mockResolvedValue({
      id: 99,
      eventoId: 1,
      usuarioId: 2,
    });

    renderDetail();

    expect(
      await screen.findByRole('heading', {
        name: 'Inteligencia artificial en la educación superior',
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Una jornada para explorar el impacto de la IA en la educación.'
      )
    ).toBeInTheDocument();
    expect(screen.getByText('36 de 42 disponibles')).toBeInTheDocument();

    const enrollBtn = screen.getByRole('button', {
      name: 'Inscribirme al evento',
    });
    fireEvent.click(enrollBtn);

    await waitFor(() => {
      expect(inscripcionesService.enroll).toHaveBeenCalledWith({ eventoId: 1 });
    });

    expect(
      await screen.findByText('Te has inscrito correctamente en este evento.')
    ).toBeInTheDocument();
    expect(screen.getByText('35 de 42 disponibles')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Ya estás inscrito' })
    ).toBeDisabled();
    expect(screen.getByText('Inscrito')).toBeInTheDocument();
  });

  it('muestra el mensaje de error 409 del backend cuando la inscripción falla', async () => {
    eventosService.getById.mockResolvedValue({ ...BASE_EVENT });
    inscripcionesService.enroll.mockRejectedValue({
      response: {
        status: 409,
        data: { error: 'No hay cupos disponibles para este evento' },
      },
    });

    renderDetail();

    const enrollBtn = await screen.findByRole('button', {
      name: 'Inscribirme al evento',
    });
    fireEvent.click(enrollBtn);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No hay cupos disponibles para este evento'
    );
  });

  it('deshabilita el botón cuando no hay cupos disponibles', async () => {
    eventosService.getById.mockResolvedValue({
      ...BASE_EVENT,
      inscritos: 42,
      cuposDisponibles: 0,
    });

    renderDetail();

    const disabledBtn = await screen.findByRole('button', {
      name: 'Sin cupos disponibles',
    });
    expect(disabledBtn).toBeDisabled();
  });
});
