import { ThemeProvider } from '@emotion/react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { eventosService } from '../../services/eventosService';
import { theme } from '../../theme/theme';
import { AdminEventDetailPage } from '../AdminEventDetailPage';

jest.mock('../../config/env', () => ({
  ENV: { API_URL: 'http://localhost:5000/api' },
}));

jest.mock('../../services/eventosService', () => ({
  eventosService: {
    list: jest.fn(),
    getById: jest.fn(),
    getEnrolled: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  },
}));

const SAMPLE_EVENT = {
  id: 1,
  nombre: 'Inteligencia artificial en la educación superior',
  tipo: 'CONFERENCIA',
  fecha: '2026-03-14T00:00:00.000Z',
  hora: '10:00',
  lugar: 'Auditorio Central',
  cupos: 128,
  inscritos: 92,
  cuposDisponibles: 36,
};

const SAMPLE_ENROLLED = [
  {
    inscripcionId: 10,
    fechaInscripcion: '2026-03-02T00:00:00.000Z',
    usuario: {
      id: 2,
      nombre: 'Ana Torres',
      codigo: 'U2024001',
      correo: 'ana.torres@universidad.edu',
    },
  },
  {
    inscripcionId: 11,
    fechaInscripcion: '2026-03-03T00:00:00.000Z',
    usuario: {
      id: 3,
      nombre: 'Luis Ramos',
      codigo: 'U2024014',
      correo: 'luis.ramos@universidad.edu',
    },
  },
];

const renderDetail = () =>
  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter initialEntries={['/admin/eventos/1']}>
        <Routes>
          <Route path="/admin/eventos/:id" element={<AdminEventDetailPage />} />
          <Route path="/admin/eventos" element={<h1>Listado Admin</h1>} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>
  );

describe('AdminEventDetailPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('muestra la información del evento y la tabla de inscritos', async () => {
    eventosService.getById.mockResolvedValue(SAMPLE_EVENT);
    eventosService.getEnrolled.mockResolvedValue(SAMPLE_ENROLLED);

    renderDetail();

    expect(
      await screen.findByRole('heading', {
        name: 'Inteligencia artificial en la educación superior',
      })
    ).toBeInTheDocument();
    expect(screen.getByText('92 de 128 ocupados')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Inscribir participante' })
    ).toHaveAttribute('href', '/admin/inscribir?eventoId=1');

    expect(screen.getByText('Ana Torres')).toBeInTheDocument();
    expect(screen.getByText('U2024001')).toBeInTheDocument();
    expect(screen.getByText('ana.torres@universidad.edu')).toBeInTheDocument();
    expect(screen.getByText('Luis Ramos')).toBeInTheDocument();
  });

  it('muestra estado vacío cuando no hay inscritos y permite eliminar con confirmación', async () => {
    eventosService.getById.mockResolvedValue({
      ...SAMPLE_EVENT,
      inscritos: 0,
      cuposDisponibles: 128,
    });
    eventosService.getEnrolled.mockResolvedValue([]);
    eventosService.remove.mockResolvedValue({ mensaje: 'Eliminado' });

    renderDetail();

    expect(
      await screen.findByText('Aún no hay participantes inscritos')
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));
    expect(
      await screen.findByText('Confirmar eliminación', {
        selector: '.modal-title',
      })
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Confirmar eliminación' })
    );

    await waitFor(() => {
      expect(eventosService.remove).toHaveBeenCalledWith(1);
    });
    expect(await screen.findByText('Listado Admin')).toBeInTheDocument();
  });
});
