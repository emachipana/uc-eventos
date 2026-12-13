import { ThemeProvider } from '@emotion/react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { inscripcionesService } from '../../services/inscripcionesService';
import { theme } from '../../theme/theme';
import { MyEventsPage } from '../MyEventsPage';

jest.mock('../../config/env', () => ({
  ENV: { API_URL: 'http://localhost:5000/api' },
}));

jest.mock('../../services/inscripcionesService', () => ({
  inscripcionesService: {
    enroll: jest.fn(),
    getMine: jest.fn(),
  },
}));

const SAMPLE_ENROLLMENTS = [
  {
    inscripcionId: 10,
    fechaInscripcion: '2026-03-02T12:00:00.000Z',
    evento: {
      id: 1,
      nombre: 'Inteligencia artificial en la educación superior',
      tipo: 'CONFERENCIA',
      fecha: '2026-03-14T00:00:00.000Z',
      hora: '10:00',
      lugar: 'Auditorio Central',
      cupos: 42,
      inscritos: 6,
      cuposDisponibles: 36,
    },
  },
  {
    inscripcionId: 11,
    fechaInscripcion: '2026-03-03T15:00:00.000Z',
    evento: {
      id: 3,
      nombre: 'Seminario de investigación científica de computadoras',
      tipo: 'SEMINARIO',
      fecha: '2026-03-19T00:00:00.000Z',
      hora: '09:00',
      lugar: 'Auditorio Central',
      cupos: 80,
      inscritos: 20,
      cuposDisponibles: 60,
    },
  },
];

const renderMyEvents = () =>
  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter>
        <MyEventsPage />
      </MemoryRouter>
    </ThemeProvider>
  );

describe('MyEventsPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('muestra la lista de eventos inscritos con chip Inscrito y enlace al detalle', async () => {
    inscripcionesService.getMine.mockResolvedValue(SAMPLE_ENROLLMENTS);

    renderMyEvents();

    expect(
      await screen.findByRole('heading', { name: 'Mis eventos' })
    ).toBeInTheDocument();
    expect(
      screen.getByText('Eventos en los que estás inscrito')
    ).toBeInTheDocument();

    expect(
      await screen.findByText('Inteligencia artificial en la educación superior')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Seminario de investigación científica de computadoras')
    ).toBeInTheDocument();

    expect(screen.getAllByText('Inscrito')).toHaveLength(2);
    expect(screen.getByText('Conferencia')).toBeInTheDocument();
    expect(screen.getByText('Seminario')).toBeInTheDocument();

    const detailLinks = screen.getAllByRole('link', { name: 'Ver detalle' });
    expect(detailLinks[0]).toHaveAttribute('href', '/eventos/1');
    expect(detailLinks[1]).toHaveAttribute('href', '/eventos/3');
  });

  it('muestra estado vacío con botón que enlaza a /eventos', async () => {
    inscripcionesService.getMine.mockResolvedValue([]);

    renderMyEvents();

    expect(
      await screen.findByText('Aún no estás inscrito en ningún evento')
    ).toBeInTheDocument();

    const exploreLink = screen.getByRole('link', { name: 'Explorar eventos' });
    expect(exploreLink).toHaveAttribute('href', '/eventos');
  });

  it('muestra alerta de error ante un fallo de red', async () => {
    inscripcionesService.getMine.mockRejectedValue({
      message: 'Network Error',
    });

    renderMyEvents();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo conectar con el servidor'
    );
  });
});
