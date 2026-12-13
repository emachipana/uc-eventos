import { ThemeProvider } from '@emotion/react';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { participantesService } from '../../services/participantesService';
import { theme } from '../../theme/theme';
import { AdminParticipantsPage } from '../AdminParticipantsPage';

jest.mock('../../config/env', () => ({
  ENV: { API_URL: 'http://localhost:5000/api' },
}));

jest.mock('../../services/participantesService', () => ({
  participantesService: {
    list: jest.fn(),
    create: jest.fn(),
  },
}));

const SAMPLE_PARTICIPANTS = [
  {
    id: 2,
    nombre: 'Ana Torres',
    codigo: 'U2024001',
    correo: 'ana.torres@universidad.edu',
    eventosInscritos: 2,
  },
  {
    id: 3,
    nombre: 'Luis Ramos',
    codigo: 'U2024014',
    correo: 'luis.ramos@universidad.edu',
    eventosInscritos: 1,
  },
];

const renderParticipants = () =>
  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter>
        <AdminParticipantsPage />
      </MemoryRouter>
    </ThemeProvider>
  );

describe('AdminParticipantsPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renderiza la tabla de participantes y permite buscar con debounce', async () => {
    jest.useFakeTimers();
    participantesService.list.mockResolvedValue(SAMPLE_PARTICIPANTS);

    renderParticipants();

    expect(await screen.findByText('Ana Torres')).toBeInTheDocument();
    expect(screen.getByText('U2024001')).toBeInTheDocument();
    expect(screen.getByText('ana.torres@universidad.edu')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('Luis Ramos')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Buscar participante'), {
      target: { value: 'Ana' },
    });

    await act(async () => {
      jest.advanceTimersByTime(400);
    });

    await waitFor(() => {
      expect(participantesService.list).toHaveBeenCalledWith({ search: 'Ana' });
    });
  });

  it('registra un participante nuevo, limpia el formulario y refresca el listado', async () => {
    participantesService.list
      .mockResolvedValueOnce(SAMPLE_PARTICIPANTS)
      .mockResolvedValueOnce([
        ...SAMPLE_PARTICIPANTS,
        {
          id: 6,
          nombre: 'Carlos Vega',
          codigo: 'U2026055',
          correo: 'carlos.vega@universidad.edu',
          eventosInscritos: 0,
        },
      ]);
    participantesService.create.mockResolvedValue({
      id: 6,
      nombre: 'Carlos Vega',
      codigo: 'U2026055',
      correo: 'carlos.vega@universidad.edu',
      eventosInscritos: 0,
    });

    renderParticipants();

    await screen.findByText('Ana Torres');

    fireEvent.change(screen.getByLabelText('Nombre'), {
      target: { value: 'Carlos Vega' },
    });
    fireEvent.change(screen.getByLabelText('Código'), {
      target: { value: 'U2026055' },
    });
    fireEvent.change(screen.getByLabelText('Correo institucional'), {
      target: { value: 'carlos.vega@universidad.edu' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: 'Guardar participante' })
    );

    await waitFor(() => {
      expect(participantesService.create).toHaveBeenCalledWith({
        nombre: 'Carlos Vega',
        codigo: 'U2026055',
        correo: 'carlos.vega@universidad.edu',
      });
    });

    expect(await screen.findByText('Carlos Vega')).toBeInTheDocument();
    expect(screen.getByLabelText('Nombre')).toHaveValue('');
    expect(screen.getByLabelText('Código')).toHaveValue('');
    expect(screen.getByLabelText('Correo institucional')).toHaveValue('');
  });

  it('muestra validaciones en cliente y el error 409 del backend si correo o código ya existen', async () => {
    participantesService.list.mockResolvedValue(SAMPLE_PARTICIPANTS);
    participantesService.create.mockRejectedValue({
      response: {
        status: 409,
        data: { error: 'Ya existe un usuario registrado con ese código' },
      },
    });

    renderParticipants();

    await screen.findByText('Ana Torres');

    fireEvent.click(
      screen.getByRole('button', { name: 'Guardar participante' })
    );

    expect(
      await screen.findByText('El nombre es obligatorio')
    ).toBeInTheDocument();
    expect(screen.getByText('El código es obligatorio')).toBeInTheDocument();
    expect(
      screen.getByText('Ingresa un correo institucional válido')
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Nombre'), {
      target: { value: 'Duplicado' },
    });
    fireEvent.change(screen.getByLabelText('Código'), {
      target: { value: 'U2024001' },
    });
    fireEvent.change(screen.getByLabelText('Correo institucional'), {
      target: { value: 'duplicado@universidad.edu' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: 'Guardar participante' })
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Ya existe un usuario registrado con ese código'
    );
  });
});
