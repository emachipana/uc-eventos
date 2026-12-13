import { ThemeProvider } from '@emotion/react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { eventosService } from '../../services/eventosService';
import { inscripcionesService } from '../../services/inscripcionesService';
import { participantesService } from '../../services/participantesService';
import { theme } from '../../theme/theme';
import { AdminEnrollPage } from '../AdminEnrollPage';

jest.mock('../../config/env', () => ({
  ENV: { API_URL: 'http://localhost:5000/api' },
}));

jest.mock('../../services/eventosService', () => ({
  eventosService: {
    list: jest.fn(),
  },
}));

jest.mock('../../services/participantesService', () => ({
  participantesService: {
    list: jest.fn(),
  },
}));

jest.mock('../../services/inscripcionesService', () => ({
  inscripcionesService: {
    enroll: jest.fn(),
  },
}));

const SAMPLE_PARTICIPANTS = [
  {
    id: 2,
    nombre: 'Ana Torres',
    codigo: 'U2024001',
    correo: 'ana.torres@universidad.edu',
  },
];

const SAMPLE_EVENTS = [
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

const renderEnroll = (entry = '/admin/inscribir?eventoId=2') =>
  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter initialEntries={[entry]}>
        <Routes>
          <Route path="/admin/inscribir" element={<AdminEnrollPage />} />
          <Route
            path="/admin/eventos/:id"
            element={<h1>Detalle Evento Admin</h1>}
          />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>
  );

describe('AdminEnrollPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    participantesService.list.mockResolvedValue(SAMPLE_PARTICIPANTS);
    eventosService.list.mockResolvedValue(SAMPLE_EVENTS);
  });

  it('preselecciona el evento, muestra cupos disponibles e inscribe volviendo al detalle', async () => {
    inscripcionesService.enroll.mockResolvedValue({ id: 50 });

    renderEnroll('/admin/inscribir?eventoId=2');

    expect(
      await screen.findByText('4 de 40 cupos disponibles')
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Participante'), {
      target: { value: '2' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Inscribir' }));

    await waitFor(() => {
      expect(inscripcionesService.enroll).toHaveBeenCalledWith({
        usuarioId: 2,
        eventoId: 2,
      });
    });

    expect(
      await screen.findByText('Detalle Evento Admin')
    ).toBeInTheDocument();
  });

  it('muestra el error 409 del backend si la inscripción está duplicada o sin cupos', async () => {
    inscripcionesService.enroll.mockRejectedValue({
      response: {
        status: 409,
        data: { error: 'El participante ya está inscrito en este evento' },
      },
    });

    renderEnroll('/admin/inscribir?eventoId=2');

    await screen.findByText('4 de 40 cupos disponibles');

    fireEvent.change(screen.getByLabelText('Participante'), {
      target: { value: '2' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Inscribir' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El participante ya está inscrito en este evento'
    );
  });
});
